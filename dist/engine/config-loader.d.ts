/**
 * Config Loader - Loads and validates user configuration
 */
import type { ClawGuardConfig } from '../types.js';
/**
 * ConfigLoader class - manages configuration loading and saving
 */
export declare class ConfigLoader {
    private configPath;
    private config;
    constructor(configPath?: string);
    /**
     * Get the config directory path
     */
    static getConfigDir(): string;
    /**
     * Get the default config file path
     */
    static getConfigFile(): string;
    /**
     * Get the log directory path
     */
    static getLogDir(): string;
    /**
     * Check if configuration file exists
     */
    exists(): boolean;
    /**
     * Load configuration from file
     */
    load(): ClawGuardConfig;
    /**
     * Save configuration to file
     */
    save(config: ClawGuardConfig): void;
    /**
     * Initialize a new configuration file with defaults
     */
    initialize(): ClawGuardConfig;
    /**
     * Get the current configuration (loads if not already loaded)
     */
    getConfig(): ClawGuardConfig;
    /**
     * Reload configuration from file
     */
    reload(): ClawGuardConfig;
    /**
     * Update specific configuration values
     */
    update(updates: Partial<ClawGuardConfig>): ClawGuardConfig;
}
/**
 * Get the default configuration
 */
export declare function getDefaultConfig(): ClawGuardConfig;
//# sourceMappingURL=config-loader.d.ts.map