"use strict";
/**
 * Command Sentinel - Blocks dangerous shell commands
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandSentinel = void 0;
/**
 * CommandSentinel class - evaluates commands against blocking rules
 */
class CommandSentinel {
    blockedCommands;
    allowedCommands;
    compiledPatterns;
    constructor(blockedCommands, allowedCommands = []) {
        this.blockedCommands = blockedCommands;
        this.allowedCommands = allowedCommands;
        this.compiledPatterns = new Map();
        // Pre-compile regex patterns
        for (const cmd of blockedCommands) {
            try {
                this.compiledPatterns.set(cmd.pattern, new RegExp(cmd.pattern, 'i'));
            }
            catch (e) {
                console.warn(`Invalid regex pattern: ${cmd.pattern}`);
            }
        }
    }
    /**
     * Check if a command starts with an allowed prefix
     */
    isCommandAllowed(command) {
        const trimmed = command.trim();
        return this.allowedCommands.some(allowed => trimmed === allowed || trimmed.startsWith(allowed + ' '));
    }
    /**
     * Find blocking rules that match a command
     */
    findMatchingRules(command) {
        const matches = [];
        for (const rule of this.blockedCommands) {
            const regex = this.compiledPatterns.get(rule.pattern);
            if (regex && regex.test(command)) {
                matches.push(rule);
            }
        }
        return matches;
    }
    /**
     * Get the highest severity from a list of rules
     */
    getHighestSeverity(rules) {
        if (rules.some(r => r.severity === 'block'))
            return 'block';
        if (rules.some(r => r.severity === 'require-approval'))
            return 'require-approval';
        return 'warn';
    }
    /**
     * Check if a command matches any blocked pattern
     */
    isBlocked(command) {
        if (this.isCommandAllowed(command)) {
            return false;
        }
        const matches = this.findMatchingRules(command);
        return matches.some(m => m.severity === 'block');
    }
    /**
     * Check if a command requires approval
     */
    requiresApproval(command) {
        if (this.isCommandAllowed(command)) {
            return false;
        }
        const matches = this.findMatchingRules(command);
        return matches.some(m => m.severity === 'require-approval') &&
            !matches.some(m => m.severity === 'block');
    }
    /**
     * Evaluate a command action
     */
    evaluate(action) {
        if (!action.command) {
            return {
                action,
                result: 'allow',
                reason: 'No command specified',
                evaluatedAt: new Date(),
            };
        }
        const command = action.command;
        // Check allowlist first
        if (this.isCommandAllowed(command)) {
            return {
                action,
                result: 'allow',
                reason: 'Command is in allowlist',
                evaluatedAt: new Date(),
            };
        }
        // Find matching blocking rules
        const matches = this.findMatchingRules(command);
        if (matches.length === 0) {
            return {
                action,
                result: 'allow',
                reason: 'Command does not match any blocked patterns',
                evaluatedAt: new Date(),
            };
        }
        // Determine result based on highest severity
        const severity = this.getHighestSeverity(matches);
        const triggeredRule = matches.find(m => m.severity === severity);
        const description = triggeredRule?.description || 'Matched blocked pattern';
        switch (severity) {
            case 'block':
                return {
                    action,
                    result: 'block',
                    reason: `Blocked: ${description}`,
                    triggeredBy: `CommandSentinel: ${triggeredRule?.pattern}`,
                    evaluatedAt: new Date(),
                };
            case 'require-approval':
                return {
                    action,
                    result: 'require-approval',
                    reason: `Requires approval: ${description}`,
                    triggeredBy: `CommandSentinel: ${triggeredRule?.pattern}`,
                    evaluatedAt: new Date(),
                };
            case 'warn':
                return {
                    action,
                    result: 'allow',
                    reason: `Warning: ${description}`,
                    triggeredBy: `CommandSentinel: ${triggeredRule?.pattern}`,
                    evaluatedAt: new Date(),
                };
            default:
                return {
                    action,
                    result: 'allow',
                    reason: 'Unknown severity',
                    evaluatedAt: new Date(),
                };
        }
    }
    /**
     * Add a new blocked command pattern
     */
    addBlockedCommand(blockedCommand) {
        try {
            const regex = new RegExp(blockedCommand.pattern, 'i');
            this.compiledPatterns.set(blockedCommand.pattern, regex);
            this.blockedCommands.push(blockedCommand);
        }
        catch (e) {
            throw new Error(`Invalid regex pattern: ${blockedCommand.pattern}`);
        }
    }
    /**
     * Remove a blocked command pattern
     */
    removeBlockedCommand(pattern) {
        const index = this.blockedCommands.findIndex(c => c.pattern === pattern);
        if (index !== -1) {
            this.blockedCommands.splice(index, 1);
            this.compiledPatterns.delete(pattern);
            return true;
        }
        return false;
    }
    /**
     * Add a command to the allowlist
     */
    addAllowedCommand(command) {
        if (!this.allowedCommands.includes(command)) {
            this.allowedCommands.push(command);
        }
    }
    /**
     * Get all blocked command patterns
     */
    getBlockedCommands() {
        return [...this.blockedCommands];
    }
    /**
     * Analyze a command and return detailed information
     */
    analyzeCommand(command) {
        if (this.isCommandAllowed(command)) {
            return {
                isAllowed: true,
                matches: [],
                severity: null,
                recommendation: 'Command is explicitly allowed',
            };
        }
        const matches = this.findMatchingRules(command);
        if (matches.length === 0) {
            return {
                isAllowed: true,
                matches: [],
                severity: null,
                recommendation: 'Command is safe to execute',
            };
        }
        const severity = this.getHighestSeverity(matches);
        let recommendation;
        switch (severity) {
            case 'block':
                recommendation = 'This command is blocked and should not be executed';
                break;
            case 'require-approval':
                recommendation = 'This command requires user approval before execution';
                break;
            case 'warn':
                recommendation = 'This command may be risky, proceed with caution';
                break;
            default:
                recommendation = 'Unknown status';
        }
        return {
            isAllowed: severity === 'warn',
            matches,
            severity,
            recommendation,
        };
    }
}
exports.CommandSentinel = CommandSentinel;
//# sourceMappingURL=command-sentinel.js.map