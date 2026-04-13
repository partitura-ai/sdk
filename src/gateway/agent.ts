/**
 * Gateway SDK - Agent Class
 * 
 * An agent is a configured chat session that can maintain conversation history
 * and provide a natural interface for chat completions.
 */

import type {
  ChatOptions,
  ChatResponse,
  ChatStream,
  Message,
  ModelIdentifier,
  ToolDefinition,
  ToolResult,
  ChatCompletionResponse,
  StreamChunk,
} from './types.js'
import { resolveModel } from './client.js'
import {
  ValidationError,
  ToolExecutionError,
  RateLimitError,
  InsufficientCreditsError,
} from './errors.js'
import type { Partitura } from './client.js'

// ── Event Types ─────────────────────────────────────────────────────────────

export interface AgentEvents {
  'usage': (stats: { inputTokens: number; outputTokens: number; credits: number }) => void
  'chunk': (text: string) => void
  'error': (error: Error) => void
  'tool-call': (tool: { name: string; input: Record<string, unknown> }) => void
}

// ── Agent Options ────────────────────────────────────────────────────────────

export interface AgentOptions {
  /** Unique ID for this agent (auto-generated if not provided) */
  id?: string
  /** The Partitura client instance */
  client: Partitura
  /** Model to use */
  model?: ModelIdentifier
  /** System prompt */
  system?: string
  /** Initial messages */
  messages?: Message[]
  /** Enable automatic conversation memory */
  memory?: boolean
  /** Max tokens in response */
  maxTokens?: number
  /** Temperature (0-2) */
  temperature?: number
  /** Nucleus sampling threshold */
  topP?: number
  /** Stop sequences */
  stopSequences?: string[]
  /** Tools available to the model */
  tools?: ToolDefinition[]
  /** Schema for structured output */
  schema?: unknown
  /** Function to execute tools (optional - if not provided, tools are returned but not executed) */
  executeTool?: (name: string, input: Record<string, unknown>) => Promise<ToolResult>
}

// ── Agent Class ─────────────────────────────────────────────────────────────

/**
 * A configured chat agent with optional memory and tool use.
 * 
 * @example
 * ```typescript
 * const agent = partitura.agent({
 *   model: 'claude-3-5-sonnet',
 *   system: 'You are a helpful assistant.',
 *   memory: true,
 *   tools: [
 *     {
 *       name: 'calculate',
 *       description: 'Calculate a math expression',
 *       inputSchema: { type: 'object', properties: { expr: { type: 'string' } } }
 *     }
 *   ]
 * })
 * 
 * const response = await agent.chat('What is 2+2?')
 * console.log(response.text)
 * ```
 */
export class Agent {
  readonly id: string
  private readonly client: Partitura
  private readonly model: ModelIdentifier
  private readonly system?: string
  private readonly memory: boolean
  private readonly maxTokens?: number
  private readonly temperature?: number
  private readonly topP?: number
  private readonly stopSequences?: string[]
  private readonly tools?: ToolDefinition[]
  private readonly schema?: unknown
  private readonly executeTool?: (name: string, input: Record<string, unknown>) => Promise<ToolResult>
  
  /** Conversation messages (if memory is enabled) */
  private messages: Message[] = []
  
  /** Event listeners */
  private listeners: Partial<AgentEvents> = {}

  constructor(options: AgentOptions) {
    this.client = options.client
    this.id = options.id || generateId()
    this.model = options.model || options.client.getDefaultModel()
    this.system = options.system
    this.memory = options.memory || false
    this.maxTokens = options.maxTokens
    this.temperature = options.temperature
    this.topP = options.topP
    this.stopSequences = options.stopSequences
    this.tools = options.tools
    this.schema = options.schema
    this.executeTool = options.executeTool

    // Add system message if provided
    if (this.system) {
      this.messages.push({ role: 'system', content: this.system })
    }
  }

  /**
   * Send a message and get a response
   * 
   * If memory is enabled, the conversation history is maintained automatically.
   */
  async chat(message: string): Promise<ChatResponse> {
    // Add user message
    this.messages.push({ role: 'user', content: message })

    // Execute the chat loop (handles tool calls if needed)
    const response = await this.executeChat()

    // Add assistant response to history (if memory enabled)
    if (this.memory) {
      this.messages.push({ role: 'assistant', content: response.text })
    } else {
      // Remove the user message we just added
      this.messages.pop()
    }

    return response
  }

  /**
   * Send a message and get a streaming response
   */
  async chatStream(message: string): Promise<ChatStream> {
    this.messages.push({ role: 'user', content: message })

    const agent = this
    const stream = this.createStream()

    // Execute and return stream
    this.executeChatStream().catch((error) => {
      // Push error to stream
    })

    return stream
  }

  /**
   * Get current conversation history
   */
  getHistory(): Message[] {
    return [...this.messages]
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    // Keep system message if it exists
    const systemMessages = this.messages.filter((m) => m.role === 'system')
    this.messages = systemMessages
  }

  /**
   * Set the system prompt
   */
  setSystemPrompt(system: string): void {
    // Remove existing system message
    this.messages = this.messages.filter((m) => m.role !== 'system')
    // Add new system message
    this.messages.unshift({ role: 'system', content: system })
  }

  /**
   * Register an event listener
   */
  on<K extends keyof AgentEvents>(event: K, handler: AgentEvents[K]): void {
    this.listeners[event] = handler
  }

  /**
   * Remove an event listener
   */
  off<K extends keyof AgentEvents>(event: K, handler: AgentEvents[K]): void {
    delete this.listeners[event]
  }

  /**
   * Emit an event to listeners
   */
  private emit<K extends keyof AgentEvents>(event: K, ...args: Parameters<AgentEvents[K]>): void {
    const handler = this.listeners[event]
    if (handler) {
      ;(handler as Function).apply(this, args)
    }
  }

  // ── Private Methods ────────────────────────────────────────────────────────

  private async executeChat(): Promise<ChatResponse> {
    const resolved = resolveModel(this.model)
    const messages = this.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    try {
      const response = await this.client.request<ChatCompletionResponse>('/api/v1/chat/completions', {
        method: 'POST',
        body: {
          model: resolved.fullName,
          messages,
          max_tokens: this.maxTokens,
          temperature: this.temperature,
          top_p: this.topP,
          stop: this.stopSequences,
          tools: this.tools?.map((t) => ({
            type: 'function',
            function: {
              name: t.name,
              description: t.description,
              parameters: t.inputSchema,
            },
          })),
          response_format: this.schema ? { type: 'json_object' } : undefined,
        },
      })

      // Parse response
      const choice = response.choices?.[0]
      if (!choice) {
        throw new Error('No response from API')
      }

      const text = choice.message?.content || ''
      const finishReason = choice.finish_reason || 'stop'

      // Handle tool calls
      let toolCalls
      if (choice.message?.tool_calls?.length) {
        toolCalls = choice.message.tool_calls.map((tc: any) => ({
          id: tc.id,
          name: tc.function.name,
          input: JSON.parse(tc.function.arguments),
        }))

        // Execute tools if we have an executor
        if (this.executeTool && this.tools) {
          const toolResults: ToolResult[] = []
          for (const toolCall of toolCalls) {
            try {
              const result = await this.executeTool(toolCall.name, toolCall.input)
              toolResults.push(result)
            } catch (error) {
              toolResults.push({
                toolCallId: toolCall.id,
                output: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
                isError: true,
              })
            }
          }

          // Add tool results to messages and continue
          this.messages.push({
            role: 'assistant',
            content: text,
            toolCallId: toolCalls[0]?.id,
          })

          for (const result of toolResults) {
            this.messages.push({
              role: 'tool',
              content: result.output,
              toolCallId: result.toolCallId,
            })
          }

          // Recursive call to continue the conversation
          return this.executeChat()
        }
      }

      // Emit usage event
      const usage = response.usage || {}
      const credits = this.calculateCredits(usage)
      this.emit('usage', {
        inputTokens: usage.prompt_tokens || 0,
        outputTokens: usage.completion_tokens || 0,
        credits,
      })

      return {
        text,
        finishReason,
        usage: {
          inputTokens: usage.prompt_tokens || 0,
          outputTokens: usage.completion_tokens || 0,
          totalTokens: usage.total_tokens || 0,
          credits,
        },
        toolCalls,
        raw: response,
      }
    } catch (error) {
      this.emit('error', error instanceof Error ? error : new Error(String(error)))
      throw error
    }
  }

  private async executeChatStream(): Promise<void> {
    // Streaming implementation would go here
    // For now, fall back to non-streaming
    await this.executeChat()
  }

  private createStream(): ChatStream {
    // Simplified - real implementation would use Web Streams
    return {
      [Symbol.asyncIterator]: () => ({
        next: async () => ({ done: true, value: undefined as StreamChunk | undefined }),
      }),
    } as ChatStream
  }

  private calculateCredits(usage: { prompt_tokens?: number; completion_tokens?: number }): number {
    // Rough estimation: $0.50 per million tokens input, $1.50 per million output
    const inputCost = (usage.prompt_tokens || 0) * 0.50 / 1_000_000
    const outputCost = (usage.completion_tokens || 0) * 1.50 / 1_000_000
    const totalCost = inputCost + outputCost
    return Math.ceil(totalCost * 20) // 20 credits per dollar
  }
}

// ── Helper Functions ─────────────────────────────────────────────────────────

function generateId(): string {
  return `agent_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

export {}
