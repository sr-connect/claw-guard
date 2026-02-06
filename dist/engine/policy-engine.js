"use strict";
/**
 * Policy Engine - Central decision maker for all actions
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolicyEngine = void 0;
const path_guardian_js_1 = require("../guards/path-guardian.js");
const command_sentinel_js_1 = require("../guards/command-sentinel.js");
const config_loader_js_1 = require("./config-loader.js");
/**
 * PolicyEngine class - combines all guards for unified evaluation
 */
class PolicyEngine {
    pathGuardian;
    commandSentinel;
    config;
    constructor(config) {
        if (config) {
            this.config = config;
        }
        else {
            const loader = new config_loader_js_1.ConfigLoader();
            this.config = loader.load();
        }
        this.pathGuardian = new path_guardian_js_1.PathGuardian(this.config.protectedPaths, this.config.allowlists.paths);
        this.commandSentinel = new command_sentinel_js_1.CommandSentinel(this.config.blockedCommands, this.config.allowlists.commands);
    }
    /**
     * Evaluate an action request
     */
    evaluate(action) {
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
    evaluateFileOperation(path, operation, source) {
        const typeMap = {
            read: 'file-read',
            write: 'file-write',
            delete: 'file-delete',
        };
        const action = {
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
    evaluateCommand(command, source) {
        const action = {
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
    isPathProtected(path) {
        return this.pathGuardian.isProtected(path);
    }
    /**
     * Quick check if a command is blocked
     */
    isCommandBlocked(command) {
        return this.commandSentinel.isBlocked(command);
    }
    /**
     * Get the path guardian instance
     */
    getPathGuardian() {
        return this.pathGuardian;
    }
    /**
     * Get the command sentinel instance
     */
    getCommandSentinel() {
        return this.commandSentinel;
    }
    /**
     * Get the current configuration
     */
    getConfig() {
        return this.config;
    }
    /**
     * Create a guard function that can wrap agent actions
     */
    createGuard() {
        return (action) => this.evaluate(action);
    }
}
exports.PolicyEngine = PolicyEngine;
//# sourceMappingURL=policy-engine.js.map