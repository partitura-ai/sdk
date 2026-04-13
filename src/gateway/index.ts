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

// Main client
export { Partitura, resolveModel } from './client.js'
export type { ClientOptions, CreditBalance, ModelIdentifier, ResolvedModel } from './types.js'

// Agent
export { Agent } from './agent.js'
export type { AgentOptions, AgentEvents } from './agent.js'

// Voice
export { VoiceSession } from './voice.js'
export type { VoiceOptions, VoiceSessionState, VADConfig } from './types.js'

// Errors
export {
  PartituraError,
  AuthenticationError,
  AuthorizationError,
  InsufficientCreditsError,
  RateLimitError,
  ModelNotFoundError,
  ValidationError,
  NetworkError,
  VoiceError,
  ToolExecutionError,
  TimeoutError,
  isPartituraError,
  parseAPIError,
} from './errors.js'

// Types re-export
export type {
  MessageRole,
  Message,
  ToolCall,
  ToolResult,
  ChatOptions,
  ToolDefinition,
  ChatResponse,
  UsageStats,
  StreamChunk,
  ChatStream,
} from './types.js'
