/**
 * Policy Engine - Central decision maker for all actions
 */
import type { ActionRequest, ActionResult, ClawGuardConfig } from '../types.js';
import { PathGuardian } from '../guards/path-guardian.js';
import { CommandSentinel } from '../guards/command-sentinel.js';
/**
 * PolicyEngine class - combines all guards for unified evaluation
 */
export declare class PolicyEngine {
    private pathGuardian;
    private commandSentinel;
    private config;
    constructor(config?: ClawGuardConfig);
    /**
     * Evaluate an action request
     */
    evaluate(action: ActionRequest): ActionResult;
    /**
     * Evaluate a file operation
     */
    evaluateFileOperation(path: string, operation: 'read' | 'write' | 'delete', source?: string): ActionResult;
    /**
     * Evaluate a command
     */
    evaluateCommand(command: string, source?: string): ActionResult;
    /**
     * Quick check if a file path is protected
     */
    isPathProtected(path: string): boolean;
    /**
     * Quick check if a command is blocked
     */
    isCommandBlocked(command: string): boolean;
    /**
     * Get the path guardian instance
     */
    getPathGuardian(): PathGuardian;
    /**
     * Get the command sentinel instance
     */
    getCommandSentinel(): CommandSentinel;
    /**
     * Get the current configuration
     */
    getConfig(): ClawGuardConfig;
    /**
     * Create a guard function that can wrap agent actions
     */
    createGuard(): (action: ActionRequest) => ActionResult;
}
//# sourceMappingURL=policy-engine.d.ts.map