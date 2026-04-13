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
export { createMCPServer, defineTools, type ToolDefinition, type ToolHandler, type ToolResult, type PartituraServer } from './mcp.js';
export { PluginContext } from './context.js';

// Client-side helpers (re-exported for convenience)
export { createStage, type Stage, type StageMessage, type ToolResultMessage } from './stage.js';
export { createSettingsPanel, type SettingsPanel } from './settings.js';

// Gateway API
export { Partitura, resolveModel } from './gateway/client.js';
export { Agent } from './gateway/agent.js';
export { VoiceSession } from './gateway/voice.js';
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
} from './gateway/errors.js';
export type {
  ClientOptions,
  CreditBalance,
  ModelIdentifier,
  ResolvedModel,
  ChatOptions,
  ChatResponse,
  ChatStream,
  UsageStats,
  StreamChunk,
  VoiceOptions,
  VoiceSessionState,
  VADConfig,
  Message,
  ToolCall,
} from './gateway/types.js';

// API types (for WebView content using Partitura.api)
export type {
  PartituraAPI, PartituraAgentsAPI, PartituraMessagesAPI, PartituraUIAPI, PartituraConfigAPI,
  Agent as PartituraAgentAPI,
  AgentCreateOptions,
  ChatMessage,
  FetchResponse,
} from './api.js';

// Manifest types (for plugin.yaml authoring and tooling)
export type {
  PluginManifest, PluginMetadata, PluginContributions, PluginHooks,
  ThemeContribution, FontContribution, LayoutContribution, StageContribution,
  SectionContribution, PromptOverrideContribution, MCPPackageContribution,
  ToolMetadata, SkillContribution, ControlContribution, SettingsPanelContribution,
  AliasContribution, SoundContribution, EventHookContribution, StartupActionContribution,
  ConfigDefaultContribution, ToolbarActionContribution, SlashCommandContribution,
  ChatRendererContribution, BrandingContribution, ContextMenuContribution,
  WidgetPanelContribution, ViewReplacementContribution, HiddenElementContribution,
  MessageTransformContribution, ToolWrapperContribution, CustomRouteContribution,
  ThemeExtensionContribution, CommandContribution, MessageActionContribution,
  FilePreviewerContribution, DataProviderContribution, UIEventHookContribution,
  ChatInputReplacementContribution, KeybindingContribution,
  BuiltinEndpoint,
} from './types.js';

