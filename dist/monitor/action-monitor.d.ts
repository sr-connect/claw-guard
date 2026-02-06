/**
 * Action Monitor - Real-time logging and audit trail
 */
import type { ActionResult, ActionLogEntry } from '../types.js';
/**
 * ActionMonitor class - logs all agent actions
 */
export declare class ActionMonitor {
    private logDir;
    private logFile;
    private entries;
    private maxEntriesInMemory;
    constructor(logDir?: string, maxEntriesInMemory?: number);
    /**
     * Get log file name for today
     */
    private getLogFileName;
    /**
     * Ensure log directory exists
     */
    private ensureLogDir;
    /**
     * Log an action result
     */
    log(actionResult: ActionResult, metadata?: Record<string, unknown>): ActionLogEntry;
    /**
     * Append entry to log file
     */
    private appendToFile;
    /**
     * Get recent entries from memory
     */
    getRecentEntries(count?: number): ActionLogEntry[];
    /**
     * Get entries by result type
     */
    getEntriesByResult(result: 'allow' | 'block' | 'require-approval'): ActionLogEntry[];
    /**
     * Get blocked entries
     */
    getBlockedEntries(): ActionLogEntry[];
    /**
     * Get statistics
     */
    getStatistics(): {
        total: number;
        allowed: number;
        blocked: number;
        requiresApproval: number;
        byType: Record<string, number>;
    };
    /**
     * Read log file entries
     */
    readLogFile(date?: string): ActionLogEntry[];
    /**
     * Clear in-memory entries
     */
    clearMemory(): void;
    /**
     * Get the log file path
     */
    getLogFilePath(): string;
    /**
     * Get all log files
     */
    getLogFiles(): string[];
}
//# sourceMappingURL=action-monitor.d.ts.map