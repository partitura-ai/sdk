/**
 * Settings panel SDK — communication bridge for plugin settings WebViews.
 *
 * Provides typed access to read/write plugin configuration from settings
 * panel HTML files loaded in the Partitura Settings modal.
 *
 * @example
 * ```html
 * <script type="module">
 *   import { createSettingsPanel } from '@partitura/sdk/settings';
 *
 *   const panel = createSettingsPanel({ pluginName: 'rpg-mode' });
 *
 *   // Load current config
 *   const difficulty = await panel.getConfig('difficulty');
 *   document.getElementById('difficulty').value = difficulty ?? 'normal';
 *
 *   // Save on change
 *   document.getElementById('difficulty').onchange = (e) => {
 *     panel.setConfig('difficulty', e.target.value);
 *   };
 * </script>
 * ```
 */

/** Settings panel instance */
export interface SettingsPanel {
  /** Plugin name this panel belongs to */
  readonly pluginName: string;

  /** Get a config value */
  getConfig(key: string): Promise<string | undefined>;

  /** Set a config value */
  setConfig(key: string, value: string): Promise<void>;

  /** Get all config values */
  getAllConfig(): Promise<Record<string, string>>;
}

/** Options for creating a settings panel bridge */
export interface SettingsPanelOptions {
  /** Plugin name (must match plugin.yaml metadata.name) */
  pluginName: string;
  /** Backend URL (auto-detected in WebView context) */
  backendUrl?: string;
}

/** Create a settings panel bridge */
export function createSettingsPanel(options: SettingsPanelOptions): SettingsPanel {
  const backendUrl = options.backendUrl ?? detectBackendUrl();

  return {
    pluginName: options.pluginName,

    async getConfig(key) {
      try {
        const res = await fetch(`${backendUrl}/api/plugins/config/${options.pluginName}`);
        if (!res.ok) return undefined;
        const data = await res.json() as { config: Record<string, string> };
        return data.config[key];
      } catch {
        return undefined;
      }
    },

    async setConfig(key, value) {
      await fetch(`${backendUrl}/api/plugins/config/${options.pluginName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      });
    },

    async getAllConfig() {
      try {
        const res = await fetch(`${backendUrl}/api/plugins/config/${options.pluginName}`);
        if (!res.ok) return {};
        const data = await res.json() as { config: Record<string, string> };
        return data.config;
      } catch {
        return {};
      }
    },
  };
}

/** Detect the backend URL from the current page context */
function detectBackendUrl(): string {
  if (typeof window !== 'undefined') {
    // In WebView, assets are served from the backend
    const loc = window.location;
    if (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
      return `${loc.protocol}//${loc.host}`;
    }
  }
  return 'http://localhost:8888';
}
