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
export declare function createSettingsPanel(options: SettingsPanelOptions): SettingsPanel;
//# sourceMappingURL=settings.d.ts.map