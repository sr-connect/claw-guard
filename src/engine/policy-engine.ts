/**
 * Policy Engine - Central decision maker for all actions
 */

import type { ActionRequest, ActionResult, ClawGuardConfig } from '../types.js';
import { PathGuardian } from '../guards/path-guardian.js';
import { CommandSentinel } from '../guards/command-sentinel.js';
import { ConfigLoader } from './config-loader.js';

/**
 * PolicyEngine class - combines all guards for unified evaluation
 */
export class PolicyEngine {
    private pathGuardian: PathGuardian;
    private commandSentinel: CommandSentinel;
    private config: ClawGuardConfig;

    constructor(config?: ClawGuardConfig) {
        if (config) {
            this.config = config;
        } else {
            const loader = new ConfigLoader();
            this.config = loader.load();
        }

        this.pathGuardian = new PathGuardian(
            this.config.protectedPaths,
            this.config.allowlists.paths
        );

        this.commandSentinel = new CommandSentinel(
            this.config.blockedCommands,
            this.config.allowlists.commands
        );
    }

    /**
     * Evaluate an action request
     */
    evaluate(action: ActionRequest): ActionResult {
        // Route to appropriate guard based on action type
        switch (action.type) {
            case 'file-read':
            case 'file-write':
            case 'file-delete':
                return this.pathGuardian.evaluate(action);

            case 'command':
                return this.commandSentinel.evaluate(action);

            default:
                return {
                    action,
                    result: 'allow',
                    reason: 'Unknown action type, allowing by default',
                    evaluatedAt: new Date(),
                };
        }
    }

    /**
     * Evaluate a file operation
     */
    evaluateFileOperation(
        path: string,
        operation: 'read' | 'write' | 'delete',
        source?: string
    ): ActionResult {
        const typeMap = {
            read: 'file-read',
            write: 'file-write',
            delete: 'file-delete',
        } as const;

        const action: ActionRequest = {
            type: typeMap[operation],
            path,
            source,
            timestamp: new Date(),
        };

        return this.evaluate(action);
    }

    /**
     * Evaluate a command
     */
    evaluateCommand(command: string, source?: string): ActionResult {
        const action: ActionRequest = {
            type: 'command',
            command,
            source,
            timestamp: new Date(),
        };

        return this.evaluate(action);
    }

    /**
     * Quick check if a file path is protected
     */
    isPathProtected(path: string): boolean {
        return this.pathGuardian.isProtected(path);
    }

    /**
     * Quick check if a command is blocked
     */
    isCommandBlocked(command: string): boolean {
        return this.commandSentinel.isBlocked(command);
    }

    /**
     * Get the path guardian instance
     */
    getPathGuardian(): PathGuardian {
        return this.pathGuardian;
    }

    /**
     * Get the command sentinel instance
     */
    getCommandSentinel(): CommandSentinel {
        return this.commandSentinel;
    }

    /**
     * Get the current configuration
     */
    getConfig(): ClawGuardConfig {
        return this.config;
    }

    /**
     * Create a guard function that can wrap agent actions
     */
    createGuard(): (action: ActionRequest) => ActionResult {
        return (action: ActionRequest) => this.evaluate(action);
    }
}
