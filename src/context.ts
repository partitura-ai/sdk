/**
 * Plugin runtime context — provides access to data dir, config, and backend.
 */
export class PluginContext {
  /** Plugin name (from manifest or directory name) */
  readonly pluginName: string;

  /** Writable data directory for this plugin */
  readonly dataDir: string;

  /** Partitura backend URL */
  readonly backendUrl: string;

  /** Agent ID (if running inside an agent context) */
  readonly agentId: string | undefined;

  /** Section name (if running inside an agent context) */
  readonly section: string | undefined;

  /** Project working directory */
  readonly workingDir: string;

  constructor(opts?: { pluginName?: string; backendUrl?: string }) {
    this.pluginName = opts?.pluginName ?? process.env.PARTITURA_PLUGIN_NAME ?? '';
    this.dataDir = process.env.PARTITURA_DATA_DIR ?? `${process.cwd()}/data`;
    this.backendUrl = opts?.backendUrl ?? process.env.PARTITURA_HOST_URL ?? 'http://localhost:8888';
    this.agentId = process.env.PARTITURA_AGENT_ID;
    this.section = process.env.PARTITURA_SECTION;
    this.workingDir = process.env.PARTITURA_WORKING_DIR ?? process.cwd();
  }

  /** Get a config value for this plugin from the backend */
  async getConfig(key: string): Promise<string | undefined> {
    try {
      const res = await fetch(`${this.backendUrl}/api/plugins/config/${this.pluginName}`);
      if (!res.ok) return undefined;
      const data = await res.json() as { config: Record<string, string> };
      return data.config[key];
    } catch {
      return undefined;
    }
  }

  /** Set a config value for this plugin via the backend */
  async setConfig(key: string, value: string): Promise<void> {
    await fetch(`${this.backendUrl}/api/plugins/config/${this.pluginName}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
  }

  /** Get all config values for this plugin */
  async getAllConfig(): Promise<Record<string, string>> {
    try {
      const res = await fetch(`${this.backendUrl}/api/plugins/config/${this.pluginName}`);
      if (!res.ok) return {};
      const data = await res.json() as { config: Record<string, string> };
      return data.config;
    } catch {
      return {};
    }
  }

  /** Log a message to stderr (visible in Partitura logs) */
  log(message: string): void {
    process.stderr.write(`[${this.pluginName}] ${message}\n`);
  }
}
