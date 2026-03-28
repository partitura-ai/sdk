/**
 * Plugin runtime context — provides access to data dir, config, and backend.
 */
export declare class PluginContext {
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
    constructor(opts?: {
        pluginName?: string;
        backendUrl?: string;
    });
    /** Get a config value for this plugin from the backend */
    getConfig(key: string): Promise<string | undefined>;
    /** Set a config value for this plugin via the backend */
    setConfig(key: string, value: string): Promise<void>;
    /** Get all config values for this plugin */
    getAllConfig(): Promise<Record<string, string>>;
    /** Log a message to stderr (visible in Partitura logs) */
    log(message: string): void;
}
//# sourceMappingURL=context.d.ts.map