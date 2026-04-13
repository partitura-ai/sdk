/**
 * Gateway SDK - Agent Class
 *
 * An agent is a configured chat session that can maintain conversation history
 * and provide a natural interface for chat completions.
 */
import type { ChatResponse, ChatStream, Message, ModelIdentifier, ToolDefinition, ToolResult } from './types.js';
import type { Partitura } from './client.js';
export interface AgentEvents {
    'usage': (stats: {
        inputTokens: number;
        outputTokens: number;
        credits: number;
    }) => void;
    'chunk': (text: string) => void;
    'error': (error: Error) => void;
    'tool-call': (tool: {
        name: string;
        input: Record<string, unknown>;
    }) => void;
}
export interface AgentOptions {
    /** Unique ID for this agent (auto-generated if not provided) */
    id?: string;
    /** The Partitura client instance */
    client: Partitura;
    /** Model to use */
    model?: ModelIdentifier;
    /** System prompt */
    system?: string;
    /** Initial messages */
    messages?: Message[];
    /** Enable automatic conversation memory */
    memory?: boolean;
    /** Max tokens in response */
    maxTokens?: number;
    /** Temperature (0-2) */
    temperature?: number;
    /** Nucleus sampling threshold */
    topP?: number;
    /** Stop sequences */
    stopSequences?: string[];
    /** Tools available to the model */
    tools?: ToolDefinition[];
    /** Schema for structured output */
    schema?: unknown;
    /** Function to execute tools (optional - if not provided, tools are returned but not executed) */
    executeTool?: (name: string, input: Record<string, unknown>) => Promise<ToolResult>;
}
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
export declare class Agent {
    readonly id: string;
    private readonly client;
    private readonly model;
    private readonly system?;
    private readonly memory;
    private readonly maxTokens?;
    private readonly temperature?;
    private readonly topP?;
    private readonly stopSequences?;
    private readonly tools?;
    private readonly schema?;
    private readonly executeTool?;
    /** Conversation messages (if memory is enabled) */
    private messages;
    /** Event listeners */
    private listeners;
    constructor(options: AgentOptions);
    /**
     * Send a message and get a response
     *
     * If memory is enabled, the conversation history is maintained automatically.
     */
    chat(message: string): Promise<ChatResponse>;
    /**
     * Send a message and get a streaming response
     */
    chatStream(message: string): Promise<ChatStream>;
    /**
     * Get current conversation history
     */
    getHistory(): Message[];
    /**
     * Clear conversation history
     */
    clearHistory(): void;
    /**
     * Set the system prompt
     */
    setSystemPrompt(system: string): void;
    /**
     * Register an event listener
     */
    on<K extends keyof AgentEvents>(event: K, handler: AgentEvents[K]): void;
    /**
     * Remove an event listener
     */
    off<K extends keyof AgentEvents>(event: K, handler: AgentEvents[K]): void;
    /**
     * Emit an event to listeners
     */
    private emit;
    private executeChat;
    private executeChatStream;
    private createStream;
    private calculateCredits;
}
export {};
//# sourceMappingURL=agent.d.ts.map