/**
 * Gateway SDK - Main Client
 *
 * The primary entry point for the Partitura Gateway SDK.
 */
import type { ClientOptions, CreditBalance, ModelIdentifier, ChatOptions, ChatResponse, ChatStream, ResolvedModel } from './types.js';
import { Agent, type AgentOptions } from './agent.js';
import type { VoiceOptions } from './voice.js';
import { VoiceSession } from './voice.js';
/**
 * Resolve a model identifier to its full form
 */
export declare function resolveModel(model: ModelIdentifier): ResolvedModel;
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
export declare class Partitura {
    private readonly token;
    private readonly baseUrl;
    private readonly defaultModel;
    private readonly defaultSystem?;
    private readonly timeout;
    private readonly fetch;
    /** Conversation history for memory-enabled agents */
    private conversationHistory;
    constructor(options?: ClientOptions);
    /**
     * Quick chat interface - sends a message and returns the response
     *
     * @example
     * ```typescript
     * const response = await partitura.chat('What is 2+2?')
     * console.log(response.text)
     * ```
     */
    chat(message: string, options?: Omit<ChatOptions, 'messages'>): Promise<ChatResponse>;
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
    chatStream(message: string, options?: Omit<ChatOptions, 'messages'>): Promise<ChatStream>;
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
    agent(options?: Omit<AgentOptions, 'client'>): Agent;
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
    voice(options?: VoiceOptions): VoiceSession;
    /**
     * Get current credit balance
     *
     * @example
     * ```typescript
     * const balance = await partitura.credits()
     * console.log(`You have ${balance.credits} credits ($${balance.usdValue})`)
     * ```
     */
    credits(): Promise<CreditBalance>;
    /**
     * List available models
     */
    models(): Promise<string[]>;
    /**
     * Internal request helper with error handling
     */
    request<T = unknown>(path: string, options?: {
        method?: string;
        body?: unknown;
        headers?: Record<string, string>;
    }): Promise<T>;
    /**
     * Internal method to get the API token
     */
    getToken(): string;
    /**
     * Internal method to get the base URL
     */
    getBaseUrl(): string;
    /**
     * Internal method to get default model
     */
    getDefaultModel(): string;
    /**
     * Get conversation history for an agent
     */
    getHistory(agentId: string): Array<{
        role: string;
        content: string;
    }>;
    /**
     * Add to conversation history
     */
    addToHistory(agentId: string, role: string, content: string): void;
    /**
     * Clear conversation history for an agent
     */
    clearHistory(agentId: string): void;
}
export { Partitura as default };
//# sourceMappingURL=client.d.ts.map