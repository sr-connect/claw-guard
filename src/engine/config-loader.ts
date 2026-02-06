/**
 * Config Loader - Loads and validates user configuration
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import type { ClawGuardConfig } from '../types.js';
import { DEFAULT_CONFIG } from '../types.js';

/** Default config directory */
const CONFIG_DIR = path.join(os.homedir(), '.claw_guard');

/** Default config file path */
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

/** Default log directory */
const LOG_DIR = path.join(CONFIG_DIR, 'logs');

/**
 * Ensures the config directory exists
 */
function ensureConfigDir(): void {
    if (!fs.existsSync(CONFIG_DIR)) {
        fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
    if (!fs.existsSync(LOG_DIR)) {
        fs.mkdirSync(LOG_DIR, { recursive: true });
    }
}

/**
 * Validates a configuration object
 */
function validateConfig(config: unknown): config is ClawGuardConfig {
    if (typeof config !== 'object' || config === null) {
        return false;
    }

    const c = config as Record<string, unknown>;

    // Check required fields
    if (typeof c.version !== 'string') return false;
    if (!Array.isArray(c.protectedPaths)) return false;
    if (!Array.isArray(c.blockedCommands)) return false;
    if (typeof c.allowlists !== 'object') return false;
    if (typeof c.notifications !== 'object') return false;

    return true;
}

/**
 * Merges user config with defaults
 */
function mergeWithDefaults(userConfig: Partial<ClawGuardConfig>): ClawGuardConfig {
    return {
        version: userConfig.version || DEFAULT_CONFIG.version,
        protectedPaths: [
            ...DEFAULT_CONFIG.protectedPaths,
            ...(userConfig.protectedPaths || []),
        ],
        blockedCommands: [
            ...DEFAULT_CONFIG.blockedCommands,
            ...(userConfig.blockedCommands || []),
        ],
        allowlists: {
            paths: [
                ...DEFAULT_CONFIG.allowlists.paths,
                ...(userConfig.allowlists?.paths || []),
            ],
            commands: [
                ...DEFAULT_CONFIG.allowlists.commands,
                ...(userConfig.allowlists?.commands || []),
            ],
        },
        notifications: {
            ...DEFAULT_CONFIG.notifications,
            ...(userConfig.notifications || {}),
        },
        logDirectory: userConfig.logDirectory || LOG_DIR,
    };
}

/**
 * ConfigLoader class - manages configuration loading and saving
 */
export class ConfigLoader {
    private configPath: string;
    private config: ClawGuardConfig | null = null;

    constructor(configPath?: string) {
        this.configPath = configPath || CONFIG_FILE;
    }

    /**
     * Get the config directory path
     */
    static getConfigDir(): string {
        return CONFIG_DIR;
    }

    /**
     * Get the default config file path
     */
    static getConfigFile(): string {
        return CONFIG_FILE;
    }

    /**
     * Get the log directory path
     */
    static getLogDir(): string {
        return LOG_DIR;
    }

    /**
     * Check if configuration file exists
     */
    exists(): boolean {
        return fs.existsSync(this.configPath);
    }

    /**
     * Load configuration from file
     */
    load(): ClawGuardConfig {
        if (this.config) {
            return this.config;
        }

        if (!this.exists()) {
            this.config = mergeWithDefaults({});
            return this.config;
        }

        try {
            const content = fs.readFileSync(this.configPath, 'utf-8');
            const parsed = JSON.parse(content);

            if (!validateConfig(parsed)) {
                console.warn('Invalid config format, using defaults');
                this.config = mergeWithDefaults({});
                return this.config;
            }

            this.config = mergeWithDefaults(parsed);
            return this.config;
        } catch (error) {
            console.warn('Failed to load config, using defaults:', error);
            this.config = mergeWithDefaults({});
            return this.config;
        }
    }

    /**
     * Save configuration to file
     */
    save(config: ClawGuardConfig): void {
        ensureConfigDir();
        const content = JSON.stringify(config, null, 2);
        fs.writeFileSync(this.configPath, content, 'utf-8');
        this.config = config;
    }

    /**
     * Initialize a new configuration file with defaults
     */
    initialize(): ClawGuardConfig {
        ensureConfigDir();
        const config = mergeWithDefaults({});
        this.save(config);
        return config;
    }

    /**
     * Get the current configuration (loads if not already loaded)
     */
    getConfig(): ClawGuardConfig {
        if (!this.config) {
            return this.load();
        }
        return this.config;
    }

    /**
     * Reload configuration from file
     */
    reload(): ClawGuardConfig {
        this.config = null;
        return this.load();
    }

    /**
     * Update specific configuration values
     */
    update(updates: Partial<ClawGuardConfig>): ClawGuardConfig {
        const current = this.getConfig();
        const updated = mergeWithDefaults({ ...current, ...updates });
        this.save(updated);
        return updated;
    }
}

/**
 * Get the default configuration
 */
export function getDefaultConfig(): ClawGuardConfig {
    return { ...DEFAULT_CONFIG };
}
