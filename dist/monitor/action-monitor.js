"use strict";
/**
 * Action Monitor - Real-time logging and audit trail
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
exports.ActionMonitor = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_loader_js_1 = require("../engine/config-loader.js");
/**
 * Generate a unique ID for log entries
 */
function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
/**
 * ActionMonitor class - logs all agent actions
 */
class ActionMonitor {
    logDir;
    logFile;
    entries = [];
    maxEntriesInMemory;
    constructor(logDir, maxEntriesInMemory = 1000) {
        this.logDir = logDir || config_loader_js_1.ConfigLoader.getLogDir();
        this.logFile = path.join(this.logDir, this.getLogFileName());
        this.maxEntriesInMemory = maxEntriesInMemory;
        this.ensureLogDir();
    }
    /**
     * Get log file name for today
     */
    getLogFileName() {
        const date = new Date().toISOString().split('T')[0];
        return `claw-guard-${date}.log`;
    }
    /**
     * Ensure log directory exists
     */
    ensureLogDir() {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }
    /**
     * Log an action result
     */
    log(actionResult, metadata) {
        const entry = {
            id: generateId(),
            actionResult,
            metadata,
        };
        // Add to in-memory cache
        this.entries.push(entry);
        if (this.entries.length > this.maxEntriesInMemory) {
            this.entries.shift();
        }
        // Append to log file
        this.appendToFile(entry);
        return entry;
    }
    /**
     * Append entry to log file
     */
    appendToFile(entry) {
        const logLine = JSON.stringify({
            id: entry.id,
            timestamp: entry.actionResult.evaluatedAt.toISOString(),
            type: entry.actionResult.action.type,
            result: entry.actionResult.result,
            reason: entry.actionResult.reason,
            path: entry.actionResult.action.path,
            command: entry.actionResult.action.command,
            source: entry.actionResult.action.source,
            triggeredBy: entry.actionResult.triggeredBy,
            metadata: entry.metadata,
        }) + '\n';
        fs.appendFileSync(this.logFile, logLine, 'utf-8');
    }
    /**
     * Get recent entries from memory
     */
    getRecentEntries(count = 50) {
        return this.entries.slice(-count);
    }
    /**
     * Get entries by result type
     */
    getEntriesByResult(result) {
        return this.entries.filter(e => e.actionResult.result === result);
    }
    /**
     * Get blocked entries
     */
    getBlockedEntries() {
        return this.getEntriesByResult('block');
    }
    /**
     * Get statistics
     */
    getStatistics() {
        const stats = {
            total: this.entries.length,
            allowed: 0,
            blocked: 0,
            requiresApproval: 0,
            byType: {},
        };
        for (const entry of this.entries) {
            switch (entry.actionResult.result) {
                case 'allow':
                    stats.allowed++;
                    break;
                case 'block':
                    stats.blocked++;
                    break;
                case 'require-approval':
                    stats.requiresApproval++;
                    break;
            }
            const type = entry.actionResult.action.type;
            stats.byType[type] = (stats.byType[type] || 0) + 1;
        }
        return stats;
    }
    /**
     * Read log file entries
     */
    readLogFile(date) {
        const fileName = date
            ? `claw-guard-${date}.log`
            : this.getLogFileName();
        const filePath = path.join(this.logDir, fileName);
        if (!fs.existsSync(filePath)) {
            return [];
        }
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.trim().split('\n').filter(Boolean);
        return lines.map(line => {
            try {
                const parsed = JSON.parse(line);
                return {
                    id: parsed.id,
                    actionResult: {
                        action: {
                            type: parsed.type,
                            path: parsed.path,
                            command: parsed.command,
                            source: parsed.source,
                            timestamp: new Date(parsed.timestamp),
                        },
                        result: parsed.result,
                        reason: parsed.reason,
                        triggeredBy: parsed.triggeredBy,
                        evaluatedAt: new Date(parsed.timestamp),
                    },
                    metadata: parsed.metadata,
                };
            }
            catch {
                return null;
            }
        }).filter((e) => e !== null);
    }
    /**
     * Clear in-memory entries
     */
    clearMemory() {
        this.entries = [];
    }
    /**
     * Get the log file path
     */
    getLogFilePath() {
        return this.logFile;
    }
    /**
     * Get all log files
     */
    getLogFiles() {
        if (!fs.existsSync(this.logDir)) {
            return [];
        }
        return fs.readdirSync(this.logDir)
            .filter(f => f.startsWith('claw-guard-') && f.endsWith('.log'))
            .sort()
            .reverse();
    }
}
exports.ActionMonitor = ActionMonitor;
//# sourceMappingURL=action-monitor.js.map