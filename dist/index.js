/**
 * @partitura/sdk — SDK for building Partitura plugins and accessing Partitura's API
 *
 * Four entry points:
 *
 * 1. Server-side (MCP tool servers):
 *    import { createMCPServer, defineTools, PluginContext } from '@partitura/sdk';
 *
 * 2. Client-side (WebView stages/panels):
 *    import { createStage } from '@partitura/sdk/stage';
 *    import { createSettingsPanel } from '@partitura/sdk/settings';
 *
 * 3. Gateway API (access hosted models):
 *    import { Partitura } from '@partitura/sdk/gateway';
 *
 * 4. Types only (plugin.yaml authoring):
 *    import type { PluginManifest, SectionContribution } from '@partitura/sdk/types';
 */
// Server-side helpers
export { createMCPServer, defineTools } from './mcp.js';
export { PluginContext } from './context.js';
// Client-side helpers (re-exported for convenience)
export { createStage } from './stage.js';
export { createSettingsPanel } from './settings.js';
// Gateway API
export { Partitura, resolveModel } from './gateway/client.js';
export { Agent } from './gateway/agent.js';
export { VoiceSession } from './gateway/voice.js';
export { PartituraError, AuthenticationError, AuthorizationError, InsufficientCreditsError, RateLimitError, ModelNotFoundError, ValidationError, NetworkError, VoiceError, ToolExecutionError, TimeoutError, } from './gateway/errors.js';
//# sourceMappingURL=index.js.map