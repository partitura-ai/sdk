/**
 * Plugin runtime context — provides access to data dir, config, and backend.
 */
export class PluginContext {
    /** Plugin name (from manifest or directory name) */
    pluginName;
    /** Writable data directory for this plugin */
    dataDir;
    /** Partitura backend URL */
    backendUrl;
    /** Agent ID (if running inside an agent context) */
    agentId;
    /** Section name (if running inside an agent context) */
    section;
    /** Project working directory */
    workingDir;
    constructor(opts) {
        this.pluginName = opts?.pluginName ?? process.env.PARTITURA_PLUGIN_NAME ?? '';
        this.dataDir = process.env.PARTITURA_DATA_DIR ?? `${process.cwd()}/data`;
        this.backendUrl = opts?.backendUrl ?? process.env.PARTITURA_HOST_URL ?? 'http://localhost:8888';
        this.agentId = process.env.PARTITURA_AGENT_ID;
        this.section = process.env.PARTITURA_SECTION;
        this.workingDir = process.env.PARTITURA_WORKING_DIR ?? process.cwd();
    }
    /** Get a config value for this plugin from the backend */
    async getConfig(key) {
        try {
            const res = await fetch(`${this.backendUrl}/api/plugins/config/${this.pluginName}`);
            if (!res.ok)
                return undefined;
            const data = await res.json();
            return data.config[key];
        }
        catch {
            return undefined;
        }
    }
    /** Set a config value for this plugin via the backend */
    async setConfig(key, value) {
        await fetch(`${this.backendUrl}/api/plugins/config/${this.pluginName}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key, value }),
        });
    }
    /** Get all config values for this plugin */
    async getAllConfig() {
        try {
            const res = await fetch(`${this.backendUrl}/api/plugins/config/${this.pluginName}`);
            if (!res.ok)
                return {};
            const data = await res.json();
            return data.config;
        }
        catch {
            return {};
        }
    }
    /** Log a message to stderr (visible in Partitura logs) */
    log(message) {
        process.stderr.write(`[${this.pluginName}] ${message}\n`);
    }
}
//# sourceMappingURL=context.js.map