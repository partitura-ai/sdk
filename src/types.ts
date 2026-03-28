/**
 * Type definitions for the Partitura plugin manifest (plugin.yaml).
 *
 * These types mirror the Go structs in internal/plugins/manifest.go.
 * Use them for type-safe plugin authoring and tooling.
 */

// ── Manifest Root ─────────────────────────────────────────────────

export interface PluginManifest {
  apiVersion: 'partitura.dev/v1';
  kind: 'Plugin';
  metadata: PluginMetadata;
  contributions: PluginContributions;
  hooks?: PluginHooks;
  requires?: PluginDependencies;
  conflicts?: PluginConflicts;
}

export interface PluginMetadata {
  name: string;
  version: string;
  displayName: string;
  description: string;
  author?: string;
  license?: string;
  homepage?: string;
  tags?: string[];
  icon?: string;
  minPartituraVersion?: string;
}

// ── Contributions ─────────────────────────────────────────────────

export interface PluginContributions {
  themes?: ThemeContribution[];
  fonts?: FontContribution[];
  layouts?: LayoutContribution[];
  stages?: StageContribution[];
  sections?: SectionContribution[];
  promptOverrides?: PromptOverrideContribution[];
  mcpPackages?: MCPPackageContribution[];
  skills?: SkillContribution[];
  controls?: ControlContribution[];
  settingsPanels?: SettingsPanelContribution[];
  aliases?: AliasContribution[];
  sounds?: SoundContribution[];
  eventHooks?: EventHookContribution[];
  startupActions?: StartupActionContribution[];
  configDefaults?: ConfigDefaultContribution[];
  toolbarActions?: ToolbarActionContribution[];
  slashCommands?: SlashCommandContribution[];
  chatRenderers?: ChatRendererContribution[];
  branding?: BrandingContribution;
  contextMenus?: ContextMenuContribution[];
  panelLabels?: Record<string, string>;
  statusLabels?: Record<string, string>;
  widgetPanels?: WidgetPanelContribution[];
  viewReplacements?: ViewReplacementContribution[];
  hiddenElements?: HiddenElementContribution[];
  messageTransforms?: MessageTransformContribution[];
  toolWrappers?: ToolWrapperContribution[];
  customRoutes?: CustomRouteContribution[];
  localeOverrides?: Record<string, string>;
  themeExtensions?: ThemeExtensionContribution;
  commands?: CommandContribution[];
  messageActions?: MessageActionContribution[];
  filePreviewers?: FilePreviewerContribution[];
  dataProviders?: DataProviderContribution[];
  uiEventHooks?: UIEventHookContribution[];
  chatInputReplacements?: ChatInputReplacementContribution[];
  keybindings?: KeybindingContribution[];
}

// ── Visual ────────────────────────────────────────────────────────

export interface ThemeContribution {
  id: string;
  name: string;
  colors: Record<string, string>;
}

export interface FontContribution {
  id: string;
  name: string;
  source: 'google' | 'local' | 'system';
  family: string;
  files?: string[];
}

export interface LayoutContribution {
  id: string;
  name: string;
  tree: string;
}

export interface BrandingContribution {
  appName?: string;
  appIcon?: string;
  logoText?: string;
  tagline?: string;
  websiteUrl?: string;
  supportUrl?: string;
  welcomeMessage?: string;
}

export interface ThemeExtensionContribution {
  borderRadius?: number;
  spacing?: 'compact' | 'default' | 'spacious';
  shadowDepth?: 'none' | 'subtle' | 'elevated';
  animationSpeed?: number;
  fontSizes?: Record<string, number>;
}

// ── Agents ────────────────────────────────────────────────────────

export type BuiltinEndpoint =
  | 'partitura' | 'write' | 'run' | 'debug' | 'play'
  | 'conduct' | 'plan' | 'generate' | 'git' | 'security'
  | 'reference' | 'flutter';

export interface SectionContribution {
  id: string;
  name: string;
  role: string;
  endpoints: BuiltinEndpoint[];
  mcpPackages?: string[];
  instruments: string[];
  maxAgents: number;
  ephemeral?: boolean;
  systemPrompt?: string;
  color?: string;
  protected?: boolean;
  disabledTools?: string[];
  exclusiveTools?: boolean;
}

export interface PromptOverrideContribution {
  section: string;
  mode: 'append' | 'prepend' | 'replace';
  prompt: string;
}

export interface AliasContribution {
  target: string;
  displayName: string;
  icon?: string;
}

export interface ChatRendererContribution {
  section: string;
  bubbleColor?: string;
  icon?: string;
  nameFormat?: string;
  template?: string;
}

// ── Tools & Skills ────────────────────────────────────────────────

export interface MCPPackageContribution {
  id: string;
  name: string;
  transport: 'stdio' | 'streamableHttp';
  command: string;
  args?: string[];
  env?: Record<string, string>;
  sections?: string[];
  tools?: ToolMetadata[];
}

export interface ToolMetadata {
  name: string;
  description?: string;
  bubbleText?: string;
  tutorial?: string;
}

export interface SkillContribution {
  dir: string;
}

export interface ControlContribution {
  action: string;
  description: string;
  handler: 'webview' | 'http';
  stageTarget?: string;
}

// ── Commands & UI ─────────────────────────────────────────────────

export interface SlashCommandContribution {
  command: string;
  description: string;
  action: 'skill' | 'control';
  target: string;
  args?: SlashCommandArg[];
}

export interface SlashCommandArg {
  name: string;
  description: string;
  required: boolean;
  default?: string;
}

export interface ToolbarActionContribution {
  id: string;
  label: string;
  icon?: string;
  tooltip?: string;
  action: 'control' | 'skill' | 'url';
  target: string;
  params?: Record<string, string>;
  position?: 'left' | 'right' | 'center';
}

export interface ContextMenuContribution {
  id: string;
  label: string;
  icon?: string;
  context: 'chat' | 'stage' | 'orchestra' | 'panel';
  action: 'control' | 'skill' | 'url';
  target: string;
  section?: string;
}

export interface CommandContribution {
  id: string;
  title: string;
  description?: string;
  keywords?: string[];
  icon?: string;
  action: 'control' | 'skill' | 'url';
  target: string;
  shortcut?: string;
}

export interface KeybindingContribution {
  key: string;
  action: 'control' | 'skill' | 'url' | 'command';
  target: string;
}

// ── WebView Panels ────────────────────────────────────────────────

export interface StageContribution {
  id: string;
  name: string;
  description?: string;
  entrypoint: string;
  icon?: string;
  size?: { minWidth?: number; minHeight?: number };
}

export interface SettingsPanelContribution {
  id: string;
  name: string;
  entrypoint: string;
  icon?: string;
  configNamespace?: string;
}

export interface WidgetPanelContribution {
  id: string;
  name: string;
  description?: string;
  entrypoint: string;
  icon?: string;
  minWidth?: number;
  minHeight?: number;
  defaultSlot?: 'chat' | 'stage' | 'new';
}

export interface ViewReplacementContribution {
  id: string;
  target: string;
  entrypoint: string;
  name: string;
  icon?: string;
  priority?: number;
}

export interface HiddenElementContribution {
  target: string;
  reason?: string;
}

export interface ChatInputReplacementContribution {
  id: string;
  entrypoint: string;
  position: 'replace' | 'above' | 'below';
}

// ── Runtime ───────────────────────────────────────────────────────

export interface SoundContribution {
  id: string;
  name: string;
  event: 'agent_created' | 'tool_completed' | 'error' | 'message_received' | 'task_completed';
  file: string;
}

export interface EventHookContribution {
  event: string;
  handler: string;
  tool: string;
}

export interface UIEventHookContribution {
  event: string;
  handler: string;
  tool: string;
}

export interface StartupActionContribution {
  id: string;
  name: string;
  description?: string;
  command: string;
  background?: boolean;
  condition?: 'always' | 'first-run' | 'if-not-running';
}

export interface ConfigDefaultContribution {
  key: string;
  defaultValue: string;
  description?: string;
  type?: 'string' | 'number' | 'boolean' | 'select';
  options?: string[];
}

export interface MessageActionContribution {
  id: string;
  label: string;
  icon?: string;
  handler: string;
  tool: string;
  showFor?: 'user' | 'assistant' | 'tool' | '*';
}

export interface FilePreviewerContribution {
  id: string;
  extensions: string[];
  entrypoint: string;
  name?: string;
}

export interface DataProviderContribution {
  id: string;
  name: string;
  handler: string;
  tool: string;
  refreshInterval?: number;
}

// ── Backend Hooks ─────────────────────────────────────────────────

export interface MessageTransformContribution {
  id: string;
  phase: 'beforePublish' | 'beforeDeliver';
  handler: string;
  tool: string;
  filter?: string;
  priority?: number;
}

export interface ToolWrapperContribution {
  id: string;
  toolName: string;
  phase: 'before' | 'after' | 'both';
  handler: string;
  beforeTool?: string;
  afterTool?: string;
}

export interface CustomRouteContribution {
  id: string;
  path: string;
  method: string;
  handler: string;
  tool: string;
}

// ── Lifecycle ─────────────────────────────────────────────────────

export interface PluginHooks {
  postInstall?: string;
  preEnable?: string;
  postDisable?: string;
  preUninstall?: string;
}

export interface PluginDependencies {
  plugins?: string[];
  tools?: string[];
}

export interface PluginConflicts {
  plugins?: string[];
}
