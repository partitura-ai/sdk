/**
 * Gateway SDK - Main Entry Point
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
export { Partitura, resolveModel } from './client.js';
export type { ClientOptions, CreditBalance, ModelIdentifier, ResolvedModel } from './types.js';
export { Agent } from './agent.js';
export type { AgentOptions, AgentEvents } from './agent.js';
export { VoiceSession } from './voice.js';
export type { VoiceOptions, VoiceSessionState, VADConfig } from './types.js';
export { PartituraError, AuthenticationError, AuthorizationError, InsufficientCreditsError, RateLimitError, ModelNotFoundError, ValidationError, NetworkError, VoiceError, ToolExecutionError, TimeoutError, isPartituraError, parseAPIError, } from './errors.js';
export type { MessageRole, Message, ToolCall, ToolResult, ChatOptions, ToolDefinition, ChatResponse, UsageStats, StreamChunk, ChatStream, } from './types.js';
//# sourceMappingURL=index.d.ts.map