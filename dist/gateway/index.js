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
export { Partitura, resolveModel } from './client.js';
// Agent
export { Agent } from './agent.js';
// Voice
export { VoiceSession } from './voice.js';
// Errors
export { PartituraError, AuthenticationError, AuthorizationError, InsufficientCreditsError, RateLimitError, ModelNotFoundError, ValidationError, NetworkError, VoiceError, ToolExecutionError, TimeoutError, isPartituraError, parseAPIError, } from './errors.js';
//# sourceMappingURL=index.js.map