/**
 * Command Sentinel - Blocks dangerous shell commands
 */
import type { BlockedCommand, Severity, ActionResult, ActionRequest } from '../types.js';
/**
 * CommandSentinel class - evaluates commands against blocking rules
 */
export declare class CommandSentinel {
    private blockedCommands;
    private allowedCommands;
    private compiledPatterns;
    constructor(blockedCommands: BlockedCommand[], allowedCommands?: string[]);
    /**
     * Check if a command starts with an allowed prefix
     */
    private isCommandAllowed;
    /**
     * Find blocking rules that match a command
     */
    private findMatchingRules;
    /**
     * Get the highest severity from a list of rules
     */
    private getHighestSeverity;
    /**
     * Check if a command matches any blocked pattern
     */
    isBlocked(command: string): boolean;
    /**
     * Check if a command requires approval
     */
    requiresApproval(command: string): boolean;
    /**
     * Evaluate a command action
     */
    evaluate(action: ActionRequest): ActionResult;
    /**
     * Add a new blocked command pattern
     */
    addBlockedCommand(blockedCommand: BlockedCommand): void;
    /**
     * Remove a blocked command pattern
     */
    removeBlockedCommand(pattern: string): boolean;
    /**
     * Add a command to the allowlist
     */
    addAllowedCommand(command: string): void;
    /**
     * Get all blocked command patterns
     */
    getBlockedCommands(): BlockedCommand[];
    /**
     * Analyze a command and return detailed information
     */
    analyzeCommand(command: string): {
        isAllowed: boolean;
        matches: BlockedCommand[];
        severity: Severity | null;
        recommendation: string;
    };
}
//# sourceMappingURL=command-sentinel.d.ts.map