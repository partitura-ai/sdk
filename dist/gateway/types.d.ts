/**
 * Gateway SDK - Type Definitions
 *
 * Unified API client for Partitura's hosted models and real-time voice.
 */
/** Known model providers supported by Partitura */
export type ModelProvider = 'anthropic' | 'openai' | 'google' | 'meta' | 'bfl' | 'other';
/** Model identifier - can be short (e.g., "claude-3-5-sonnet") or full (e.g., "anthropic/claude-3-5-sonnet") */
export type ModelIdentifier = string;
/** Resolved model with provider prefix */
export interface ResolvedModel {
    provider: ModelProvider;
    name: string;
    fullName: string;
}
/** Message role in a conversation */
export type MessageRole = 'user' | 'assistant' | 'system' | 'tool';
/** A single message in a conversation */
export interface Message {
    role: MessageRole;
    content: string;
    name?: string;
    toolCallId?: string;
}
/** Tool call request from the model */
export interface ToolCall {
    id: string;
    name: string;
    input: Record<string, unknown>;
}
/** Tool result returned to the model */
export interface ToolResult {
    toolCallId: string;
    output: string;
    isError?: boolean;
}
/** Input for creating a chat completion */
export interface ChatOptions {
    /** Model to use (short or full name, e.g., "claude-3-5-sonnet" or "anthropic/claude-3-5-sonnet") */
    model?: ModelIdentifier;
    /** System prompt for the agent */
    system?: string;
    /** Initial messages (will be prepended to conversation if using memory) */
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
    /** Schema for structured output (Zod schema) */
    schema?: unknown;
    /** Voice name for audio models */
    voice?: string;
}
/** Tool definition for function calling */
export interface ToolDefinition {
    name: string;
    description: string;
    inputSchema: {
        type: 'object';
        properties?: Record<string, {
            type: string;
            description?: string;
        }>;
        required?: string[];
    };
}
/** Chat completion response */
export interface ChatResponse {
    /** The model's response text */
    text: string;
    /** Finish reason (stop, length, tool_calls, etc.) */
    finishReason: string;
    /** Usage statistics */
    usage: UsageStats;
    /** Any tool calls the model made */
    toolCalls?: ToolCall[];
    /** Parsed structured output (if schema was provided) */
    parsed?: unknown;
    /** Raw response from API */
    raw: unknown;
}
/** Raw API response from chat completions endpoint */
export interface ChatCompletionResponse {
    id: string;
    choices: Array<{
        index: number;
        message: {
            role: string;
            content: string | null;
            tool_calls?: Array<{
                id: string;
                type: string;
                function: {
                    name: string;
                    arguments: string;
                };
            }>;
        };
        finish_reason: string;
    }>;
    usage: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
}
/** Usage statistics for a completion */
export interface UsageStats {
    /** Input tokens used */
    inputTokens: number;
    /** Output tokens generated */
    outputTokens: number;
    /** Total tokens */
    totalTokens: number;
    /** Estimated credits consumed */
    credits: number;
}
/** A single chunk in a stream */
export interface StreamChunk {
    /** Partial text delta */
    text: string;
    /** Whether this is a final chunk */
    done: boolean;
    /** Usage stats (only on final chunk) */
    usage?: UsageStats;
}
/** Streaming chat completion (async iterable) */
export type ChatStream = AsyncIterable<StreamChunk>;
/** Voice configuration options */
export interface VoiceOptions {
    /** Model for voice (defaults to gemini-3.1-flash-live) */
    model?: ModelIdentifier;
    /** Prebuilt voice name (e.g., "Charon", "Fenrir", "Aurora") */
    voice?: string;
    /** Language code (e.g., "en", "pt") */
    language?: string;
    /** Enable voice activity detection */
    vad?: VADConfig | boolean;
    /** Callback for agent speech */
    onSpeech?: (text: string) => void;
    /** Callback for user speech (transcription) */
    onUserSpeech?: (text: string) => void;
    /** Callback for errors */
    onError?: (error: Error) => void;
    /** Callback for connection state changes */
    onStateChange?: (state: VoiceSessionState) => void;
}
/** Voice activity detection configuration */
export interface VADConfig {
    /** Enable VAD */
    enabled?: boolean;
    /** Threshold for interruption (0-1, higher = more sensitive) */
    interruptionThreshold?: number;
    /** Minimum speech duration before detecting */
    minSpeechDuration?: number;
}
/** Voice session states */
export type VoiceSessionState = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';
/** Voice session interface */
export interface VoiceSession {
    /** Current session state */
    state: VoiceSessionState;
    /** Connect to the voice service */
    connect(): Promise<void>;
    /** Send a text message to be spoken */
    say(text: string): Promise<void>;
    /** Start listening for user speech */
    listen(): Promise<void>;
    /** Stop listening */
    stopListening(): void;
    /** Disconnect and cleanup */
    disconnect(): void;
    /** Event emitter methods */
    on(event: 'speech' | 'user-speech' | 'state' | 'error', handler: Function): void;
    off(event: 'speech' | 'user-speech' | 'state' | 'error', handler: Function): void;
}
/** Credit balance information */
export interface CreditBalance {
    /** Current credit balance */
    credits: number;
    /** USD equivalent value */
    usdValue: number;
    /** Last updated timestamp */
    updatedAt: Date;
}
/** Options for creating a Partitura client */
export interface ClientOptions {
    /** API token (plt_xxx). If not provided, uses PARTITURA_TOKEN env var */
    token?: string;
    /** Base URL for API (defaults to https://www.partitura-ai.com) */
    baseUrl?: string;
    /** Default model to use */
    defaultModel?: ModelIdentifier;
    /** Default system prompt */
    defaultSystem?: string;
    /** Timeout for requests in ms */
    timeout?: number;
    /** Custom fetch implementation */
    fetch?: typeof fetch;
}
//# sourceMappingURL=types.d.ts.map