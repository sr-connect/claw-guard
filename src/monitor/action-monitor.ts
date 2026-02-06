/**
 * Action Monitor - Real-time logging and audit trail
 */

import * as fs from 'fs';
import * as path from 'path';
import type { ActionResult, ActionLogEntry } from '../types.js';
import { ConfigLoader } from '../engine/config-loader.js';

/**
 * Generate a unique ID for log entries
 */
function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * ActionMonitor class - logs all agent actions
 */
export class ActionMonitor {
    private logDir: string;
    private logFile: string;
    private entries: ActionLogEntry[] = [];
    private maxEntriesInMemory: number;

    constructor(logDir?: string, maxEntriesInMemory = 1000) {
        this.logDir = logDir || ConfigLoader.getLogDir();
        this.logFile = path.join(this.logDir, this.getLogFileName());
        this.maxEntriesInMemory = maxEntriesInMemory;
        this.ensureLogDir();
    }

    /**
     * Get log file name for today
     */
    private getLogFileName(): string {
        const date = new Date().toISOString().split('T')[0];
        return `claw-guard-${date}.log`;
    }

    /**
     * Ensure log directory exists
     */
    private ensureLogDir(): void {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }

    /**
     * Log an action result
     */
    log(actionResult: ActionResult, metadata?: Record<string, unknown>): ActionLogEntry {
        const entry: ActionLogEntry = {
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
    private appendToFile(entry: ActionLogEntry): void {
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
    getRecentEntries(count = 50): ActionLogEntry[] {
        return this.entries.slice(-count);
    }

    /**
     * Get entries by result type
     */
    getEntriesByResult(result: 'allow' | 'block' | 'require-approval'): ActionLogEntry[] {
        return this.entries.filter(e => e.actionResult.result === result);
    }

    /**
     * Get blocked entries
     */
    getBlockedEntries(): ActionLogEntry[] {
        return this.getEntriesByResult('block');
    }

    /**
     * Get statistics
     */
    getStatistics(): {
        total: number;
        allowed: number;
        blocked: number;
        requiresApproval: number;
        byType: Record<string, number>;
    } {
        const stats = {
            total: this.entries.length,
            allowed: 0,
            blocked: 0,
            requiresApproval: 0,
            byType: {} as Record<string, number>,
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
    readLogFile(date?: string): ActionLogEntry[] {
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
                } as ActionLogEntry;
            } catch {
                return null;
            }
        }).filter((e): e is ActionLogEntry => e !== null);
    }

    /**
     * Clear in-memory entries
     */
    clearMemory(): void {
        this.entries = [];
    }

    /**
     * Get the log file path
     */
    getLogFilePath(): string {
        return this.logFile;
    }

    /**
     * Get all log files
     */
    getLogFiles(): string[] {
        if (!fs.existsSync(this.logDir)) {
            return [];
        }

        return fs.readdirSync(this.logDir)
            .filter(f => f.startsWith('claw-guard-') && f.endsWith('.log'))
            .sort()
            .reverse();
    }
}
