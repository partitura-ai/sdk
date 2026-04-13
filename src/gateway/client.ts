/**
 * Gateway SDK - Main Client
 * 
 * The primary entry point for the Partitura Gateway SDK.
 */

import type {
  ClientOptions,
  CreditBalance,
  ModelIdentifier,
  ChatOptions,
  ChatResponse,
  ChatStream,
  ResolvedModel,
} from './types.js'
import { Agent, type AgentOptions } from './agent.js'
import type { VoiceOptions } from './voice.js'
import { VoiceSession } from './voice.js'
import {
  AuthenticationError,
  InsufficientCreditsError,
  RateLimitError,
  ModelNotFoundError,
  ValidationError,
  NetworkError,
  parseAPIError,
  PartituraError,
} from './errors.js'

// ── Model Resolution ────────────────────────────────────────────────────────

/** Map of known short names to full model identifiers */
const KNOWN_MODELS: Record<string, { provider: string; name: string }> = {
  // Anthropic
  'claude-3-5-sonnet': { provider: 'anthropic', name: 'claude-sonnet-4-20250514' },
  'claude-3-5-haiku': { provider: 'anthropic', name: 'claude-3-5-haiku-20241022' },
  'claude-3-opus': { provider: 'anthropic', name: 'claude-3-opus-20240229' },
  'claude-3-sonnet': { provider: 'anthropic', name: 'claude-3-sonnet-20240229' },
  'claude-3-haiku': { provider: 'anthropic', name: 'claude-3-haiku-20240307' },
  
  // OpenAI
  'gpt-4o': { provider: 'openai', name: 'gpt-4o-20241113' },
  'gpt-4o-mini': { provider: 'openai', name: 'gpt-4o-mini-20241113' },
  'gpt-4-turbo': { provider: 'openai', name: 'gpt-4-turbo-20240409' },
  'gpt-3.5-turbo': { provider: 'openai', name: 'gpt-3.5-turbo-0125' },
  'o1-preview': { provider: 'openai', name: 'o1-preview-2024-12-17' },
  'o1-mini': { provider: 'openai', name: 'o1-mini-2024-12-17' },
  
  // Google
  'gemini-1.5-pro': { provider: 'google', name: 'gemini-1.5-pro-002' },
  'gemini-1.5-flash': { provider: 'google', name: 'gemini-1.5-flash-002' },
  'gemini-1.5-flash-8b': { provider: 'google', name: 'gemini-1.5-flash-8b-exp-0924' },
  'gemini-2.0-flash': { provider: 'google', name: 'gemini-2.0-flash-exp' },
  'gemini-3.1-flash-live': { provider: 'google', name: 'gemini-3.1-flash-live-preview' },
  
  // Meta
  'llama-3.1-405b': { provider: 'meta', name: 'llama-3.1-405b-instruct' },
  'llama-3.1-70b': { provider: 'meta', name: 'llama-3.1-70b-instruct' },
  'llama-3.1-8b': { provider: 'meta', name: 'llama-3.1-8b-instruct' },
  'llama-3.2-11b': { provider: 'meta', name: 'llama-3.2-11b-vision-instruct' },
  
  // Black Forest (Flux)
  'flux-1-pro': { provider: 'bfl', name: 'flux-1-pro' },
  'flux-1-dev': { provider: 'bfl', name: 'flux-1-dev' },
  'flux-1-schnell': { provider: 'bfl', name: 'flux-1-schnell' },
}

/**
 * Resolve a model identifier to its full form
 */
export function resolveModel(model: ModelIdentifier): ResolvedModel {
  // Already has a prefix
  if (model.includes('/')) {
    const [provider, ...rest] = model.split('/')
    return {
      provider: provider as ResolvedModel['provider'],
      name: rest.join('/'),
      fullName: model,
    }
  }

  // Check known models
  const known = KNOWN_MODELS[model.toLowerCase()]
  if (known) {
    return {
      provider: known.provider as ResolvedModel['provider'],
      name: known.name,
      fullName: `${known.provider}/${known.name}`,
    }
  }

  // Unknown model - assume anthropic as default
  return {
    provider: 'anthropic',
    name: model,
    fullName: `anthropic/${model}`,
  }
}

// ── Main Client ─────────────────────────────────────────────────────────────

/**
 * Partitura Gateway Client
 * 
 * The main entry point for interacting with Partitura's unified API.
 * 
 * @example
 * ```typescript
 * import { Partitura } from '@partitura/sdk/gateway'
 * 
 * const partitura = new Partitura({ token: 'plt_xxx' })
 * const response = await partitura.chat('Hello!')
 * console.log(response.text)
 * ```
 */
export class Partitura {
  private readonly token: string
  private readonly baseUrl: string
  private readonly defaultModel: string
  private readonly defaultSystem?: string
  private readonly timeout: number
  private readonly fetch: typeof globalThis.fetch

  /** Conversation history for memory-enabled agents */
  private conversationHistory: Map<string, Array<{ role: string; content: string }>> = new Map()

  constructor(options: ClientOptions = {}) {
    this.token = options.token || process.env.PARTITURA_TOKEN || ''
    this.baseUrl = options.baseUrl || 'https://www.partitura-ai.com'
    this.defaultModel = options.defaultModel || 'claude-3-5-sonnet'
    this.defaultSystem = options.defaultSystem
    this.timeout = options.timeout || 120000
    this.fetch = options.fetch || globalThis.fetch

    if (!this.token) {
      console.warn(
        '[Partitura] No API token provided. Set PARTITURA_TOKEN environment variable or pass token in constructor.'
      )
    }
  }

  /**
   * Quick chat interface - sends a message and returns the response
   * 
   * @example
   * ```typescript
   * const response = await partitura.chat('What is 2+2?')
   * console.log(response.text)
   * ```
   */
  async chat(
    message: string,
    options: Omit<ChatOptions, 'messages'> = {}
  ): Promise<ChatResponse> {
    const agent = this.agent({
      model: options.model || this.defaultModel,
      system: options.system || this.defaultSystem,
      ...options,
    })

    return agent.chat(message)
  }

  /**
   * Create a streaming chat session
   * 
   * @example
   * ```typescript
   * const stream = await partitura.chatStream('Write a story')
   * for await (const chunk of stream) {
   *   process.stdout.write(chunk.text)
   * }
   * ```
   */
  async chatStream(
    message: string,
    options: Omit<ChatOptions, 'messages'> = {}
  ): Promise<ChatStream> {
    const agent = this.agent({
      model: options.model || this.defaultModel,
      system: options.system || this.defaultSystem,
      ...options,
    })

    return agent.chatStream(message)
  }

  /**
   * Create an agent with specific configuration
   * 
   * @example
   * ```typescript
   * const agent = partitura.agent({
   *   model: 'claude-3-5-sonnet',
   *   system: 'You are a helpful assistant.',
   *   memory: true
   * })
   * 
   * await agent.chat('My name is John')
   * const response = await agent.chat('What is my name?')  // Remembers!
   * ```
   */
  agent(options: Omit<AgentOptions, 'client'> = {}): Agent {
    return new Agent({
      ...options,
      client: this,
    })
  }

  /**
   * Create a real-time voice session
   * 
   * @example
   * ```typescript
   * const voice = partitura.voice({
   *   model: 'gemini-3.1-flash-live',
   *   voice: 'Charon'
   * })
   * 
   * voice.on('speech', (text) => console.log('Agent:', text))
   * voice.on('user-speech', (text) => console.log('User:', text))
   * 
   * await voice.connect()
   * await voice.say('Hello!')
   * await voice.listen()
   * ```
   */
  voice(options: VoiceOptions = {}): VoiceSession {
    return new VoiceSession({
      ...options,
      client: this,
    })
  }

  /**
   * Get current credit balance
   * 
   * @example
   * ```typescript
   * const balance = await partitura.credits()
   * console.log(`You have ${balance.credits} credits ($${balance.usdValue})`)
   * ```
   */
  async credits(): Promise<CreditBalance> {
    const response = await this.request<{ credits: number }>('/api/user/credits', {
      method: 'GET',
    })

    return {
      credits: response.credits || 0,
      usdValue: (response.credits || 0) * 0.05,
      updatedAt: new Date(),
    }
  }

  /**
   * List available models
   */
  async models(): Promise<string[]> {
    const response = await this.request<{ models: string[] }>('/api/gateway/models', {
      method: 'GET',
    })

    return response.models || []
  }

  /**
   * Internal request helper with error handling
   */
  async request<T = unknown>(
    path: string,
    options: {
      method?: string
      body?: unknown
      headers?: Record<string, string>
    } = {}
  ): Promise<T> {
    const { method = 'GET', body, headers = {} } = options

    const url = path.startsWith('http') ? path : `${this.baseUrl}${path}`

    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    }

    // Add auth header
    if (this.token) {
      requestHeaders['Authorization'] = `Bearer ${this.token}`
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.timeout)

      const response = await this.fetch(url, {
        method,
        headers: requestHeaders,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        let errorBody: Record<string, unknown> = {}
        try {
          errorBody = await response.json()
        } catch {
          // Ignore JSON parse errors
        }

        const error = parseAPIError({
          error: errorBody.error as { message?: string; code?: string; type?: string },
          status: response.status,
        })

        throw error
      }

      return await response.json()
    } catch (error) {
      if (error instanceof PartituraError) {
        throw error
      }

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new NetworkError(`Request timed out after ${this.timeout}ms`)
        }
        throw new NetworkError(error.message)
      }

      throw new NetworkError('An unknown error occurred')
    }
  }

  /**
   * Internal method to get the API token
   */
  getToken(): string {
    return this.token
  }

  /**
   * Internal method to get the base URL
   */
  getBaseUrl(): string {
    return this.baseUrl
  }

  /**
   * Internal method to get default model
   */
  getDefaultModel(): string {
    return this.defaultModel
  }

  /**
   * Get conversation history for an agent
   */
  getHistory(agentId: string): Array<{ role: string; content: string }> {
    return this.conversationHistory.get(agentId) || []
  }

  /**
   * Add to conversation history
   */
  addToHistory(agentId: string, role: string, content: string): void {
    const history = this.conversationHistory.get(agentId) || []
    history.push({ role, content })
    this.conversationHistory.set(agentId, history)
  }

  /**
   * Clear conversation history for an agent
   */
  clearHistory(agentId: string): void {
    this.conversationHistory.delete(agentId)
  }
}

export { Partitura as default }
