/**
 * Partitura API — Extended SDK for view replacements and rich plugin WebViews.
 *
 * Available in all plugin WebViews as `window.Partitura.api`.
 * These types describe the API surface exposed by the injected Stage SDK v2.
 *
 * @example
 * ```ts
 * // In a view replacement WebView:
 * const agents = await Partitura.api.agents.list();
 * await Partitura.api.agents.deliverPrompt('maestro', 'Start the task');
 *
 * Partitura.api.ui.toast('Deployment complete!', 'success');
 *
 * const response = await Partitura.api.fetch('/management/agents', { method: 'GET' });
 * ```
 */

// ── Agent Types ───────────────────────────────────────────────────

export interface Agent {
  id: string;
  name: string;
  section: string;
  status: string;
  model?: string;
  llmProvider?: string;
}

export interface AgentCreateOptions {
  model?: string;
  systemPrompt?: string;
}

// ── Message Types ─────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  agentId: string;
  section: string;
  role: 'user' | 'assistant' | 'tool' | 'system';
  content: string;
  toolName?: string;
  timestamp: string;
}

// ── API Response Types ────────────────────────────────────────────

export interface FetchResponse {
  status: number;
  body: string;
  error?: string;
}

// ── API Interface ─────────────────────────────────────────────────

export interface PartituraAgentsAPI {
  /** List all active agents */
  list(): Promise<Agent[]>;

  /** Create a new agent in a section */
  create(section: string, instrument: string, options?: AgentCreateOptions): Promise<Agent | null>;

  /** Terminate an agent */
  terminate(agentId: string): Promise<void>;

  /** Send a prompt to a specific agent */
  deliverPrompt(agentId: string, text: string): Promise<void>;
}

export interface PartituraMessagesAPI {
  /** Get chat history for an agent */
  getHistory(agentId: string, limit?: number): Promise<ChatMessage[]>;
}

export interface PartituraUIAPI {
  /** Show a toast notification */
  toast(message: string, type?: 'info' | 'success' | 'warning' | 'error'): void;
}

export interface PartituraConfigAPI {
  /** Get a config value (async) */
  get(key: string, defaultValue?: string): Promise<string>;

  /** Set a config value */
  set(key: string, value: string): Promise<void>;

  /** Get all config values */
  getAll(): Promise<Record<string, string>>;
}

export interface PartituraAPI {
  agents: PartituraAgentsAPI;
  messages: PartituraMessagesAPI;
  ui: PartituraUIAPI;
  config: PartituraConfigAPI;

  /** Generic backend API proxy */
  fetch(path: string, options?: { method?: string; body?: unknown }): Promise<FetchResponse>;
}

// ── Global Type Augmentation ──────────────────────────────────────

declare global {
  interface Window {
    Partitura: {
      _sdkInitialized: boolean;
      createStage: () => import('./stage.js').Stage;
      api: PartituraAPI;
      _resolveCallback: (id: string, value: unknown) => void;
    };
  }
}
