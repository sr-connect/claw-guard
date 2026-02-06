"use strict";
/**
 * Config Loader - Loads and validates user configuration
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigLoader = void 0;
exports.getDefaultConfig = getDefaultConfig;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const types_js_1 = require("../types.js");
/** Default config directory */
const CONFIG_DIR = path.join(os.homedir(), '.claw_guard');
/** Default config file path */
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');
/** Default log directory */
const LOG_DIR = path.join(CONFIG_DIR, 'logs');
/**
 * Ensures the config directory exists
 */
function ensureConfigDir() {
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
function validateConfig(config) {
    if (typeof config !== 'object' || config === null) {
        return false;
    }
    const c = config;
    // Check required fields
    if (typeof c.version !== 'string')
        return false;
    if (!Array.isArray(c.protectedPaths))
        return false;
    if (!Array.isArray(c.blockedCommands))
        return false;
    if (typeof c.allowlists !== 'object')
        return false;
    if (typeof c.notifications !== 'object')
        return false;
    return true;
}
/**
 * Merges user config with defaults
 */
function mergeWithDefaults(userConfig) {
    return {
        version: userConfig.version || types_js_1.DEFAULT_CONFIG.version,
        protectedPaths: [
            ...types_js_1.DEFAULT_CONFIG.protectedPaths,
            ...(userConfig.protectedPaths || []),
        ],
        blockedCommands: [
            ...types_js_1.DEFAULT_CONFIG.blockedCommands,
            ...(userConfig.blockedCommands || []),
        ],
        allowlists: {
            paths: [
                ...types_js_1.DEFAULT_CONFIG.allowlists.paths,
                ...(userConfig.allowlists?.paths || []),
            ],
            commands: [
                ...types_js_1.DEFAULT_CONFIG.allowlists.commands,
                ...(userConfig.allowlists?.commands || []),
            ],
        },
        notifications: {
            ...types_js_1.DEFAULT_CONFIG.notifications,
            ...(userConfig.notifications || {}),
        },
        logDirectory: userConfig.logDirectory || LOG_DIR,
    };
}
/**
 * ConfigLoader class - manages configuration loading and saving
 */
class ConfigLoader {
    configPath;
    config = null;
    constructor(configPath) {
        this.configPath = configPath || CONFIG_FILE;
    }
    /**
     * Get the config directory path
     */
    static getConfigDir() {
        return CONFIG_DIR;
    }
    /**
     * Get the default config file path
     */
    static getConfigFile() {
        return CONFIG_FILE;
    }
    /**
     * Get the log directory path
     */
    static getLogDir() {
        return LOG_DIR;
    }
    /**
     * Check if configuration file exists
     */
    exists() {
        return fs.existsSync(this.configPath);
    }
    /**
     * Load configuration from file
     */
    load() {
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
        }
        catch (error) {
            console.warn('Failed to load config, using defaults:', error);
            this.config = mergeWithDefaults({});
            return this.config;
        }
    }
    /**
     * Save configuration to file
     */
    save(config) {
        ensureConfigDir();
        const content = JSON.stringify(config, null, 2);
        fs.writeFileSync(this.configPath, content, 'utf-8');
        this.config = config;
    }
    /**
     * Initialize a new configuration file with defaults
     */
    initialize() {
        ensureConfigDir();
        const config = mergeWithDefaults({});
        this.save(config);
        return config;
    }
    /**
     * Get the current configuration (loads if not already loaded)
     */
    getConfig() {
        if (!this.config) {
            return this.load();
        }
        return this.config;
    }
    /**
     * Reload configuration from file
     */
    reload() {
        this.config = null;
        return this.load();
    }
    /**
     * Update specific configuration values
     */
    update(updates) {
        const current = this.getConfig();
        const updated = mergeWithDefaults({ ...current, ...updates });
        this.save(updated);
        return updated;
    }
}
exports.ConfigLoader = ConfigLoader;
/**
 * Get the default configuration
 */
function getDefaultConfig() {
    return { ...types_js_1.DEFAULT_CONFIG };
}
//# sourceMappingURL=config-loader.js.map