/**
 * Path Guardian - Protects sensitive directories and files from modification
 */

import * as path from 'path';
import * as os from 'os';
import micromatch from 'micromatch';
import type { ProtectedPath, ProtectionMode, ActionType, ActionResult, ActionRequest } from '../types.js';

/**
 * Expands ~ to the user's home directory
 */
function expandHome(filePath: string): string {
    if (filePath.startsWith('~')) {
        return path.join(os.homedir(), filePath.slice(1));
    }
    return filePath;
}

/**
 * Normalizes a path for comparison
 */
function normalizePath(filePath: string): string {
    return path.normalize(expandHome(filePath));
}

/**
 * PathGuardian class - evaluates file operations against protection rules
 */
export class PathGuardian {
    private protectedPaths: ProtectedPath[];
    private allowedPaths: string[];

    constructor(protectedPaths: ProtectedPath[], allowedPaths: string[] = []) {
        this.protectedPaths = protectedPaths;
        this.allowedPaths = allowedPaths;
    }

    /**
     * Check if a path matches any pattern in a list
     */
    private matchesPattern(filePath: string, patterns: string[]): boolean {
        const normalizedPath = normalizePath(filePath);
        const expandedPatterns = patterns.map(p => expandHome(p));

        return micromatch.isMatch(normalizedPath, expandedPatterns, {
            dot: true,
            matchBase: true,
        });
    }

    /**
     * Find the protection rule that applies to a path
     */
    private findProtectionRule(filePath: string): ProtectedPath | null {
        const normalizedPath = normalizePath(filePath);

        for (const rule of this.protectedPaths) {
            const expandedPattern = expandHome(rule.path);
            if (micromatch.isMatch(normalizedPath, expandedPattern, { dot: true })) {
                return rule;
            }
        }

        return null;
    }

    /**
     * Check if a path is in the allowlist
     */
    isAllowed(filePath: string): boolean {
        return this.matchesPattern(filePath, this.allowedPaths);
    }

    /**
     * Check if a path is protected
     */
    isProtected(filePath: string): boolean {
        if (this.isAllowed(filePath)) {
            return false;
        }
        return this.findProtectionRule(filePath) !== null;
    }

    /**
     * Get the protection mode for a path
     */
    getProtectionMode(filePath: string): ProtectionMode | null {
        if (this.isAllowed(filePath)) {
            return null;
        }
        const rule = this.findProtectionRule(filePath);
        return rule?.mode ?? null;
    }

    /**
     * Evaluate a file action
     */
    evaluate(action: ActionRequest): ActionResult {
        if (!action.path) {
            return {
                action,
                result: 'allow',
                reason: 'No path specified',
                evaluatedAt: new Date(),
            };
        }

        // Check allowlist first
        if (this.isAllowed(action.path)) {
            return {
                action,
                result: 'allow',
                reason: 'Path is in allowlist',
                evaluatedAt: new Date(),
            };
        }

        // Find applicable protection rule
        const rule = this.findProtectionRule(action.path);

        if (!rule) {
            return {
                action,
                result: 'allow',
                reason: 'Path is not protected',
                evaluatedAt: new Date(),
            };
        }

        // Evaluate based on action type and protection mode
        const result = this.evaluateActionAgainstRule(action.type, rule);

        return {
            action,
            result: result.result,
            reason: result.reason,
            triggeredBy: `PathGuardian: ${rule.path}`,
            evaluatedAt: new Date(),
        };
    }

    /**
     * Evaluate an action type against a protection rule
     */
    private evaluateActionAgainstRule(
        actionType: ActionType,
        rule: ProtectedPath
    ): { result: ActionResult['result']; reason: string } {
        const reasonPrefix = rule.reason ? `${rule.reason}. ` : '';

        switch (rule.mode) {
            case 'block':
                return {
                    result: 'block',
                    reason: `${reasonPrefix}Path is fully protected`,
                };

            case 'read-only':
                if (actionType === 'file-read') {
                    return {
                        result: 'allow',
                        reason: `${reasonPrefix}Read access allowed`,
                    };
                }
                return {
                    result: 'block',
                    reason: `${reasonPrefix}Path is read-only, write operations blocked`,
                };

            case 'require-approval':
                if (actionType === 'file-read') {
                    return {
                        result: 'allow',
                        reason: `${reasonPrefix}Read access allowed`,
                    };
                }
                return {
                    result: 'require-approval',
                    reason: `${reasonPrefix}Modification requires user approval`,
                };

            default:
                return {
                    result: 'allow',
                    reason: 'Unknown protection mode',
                };
        }
    }

    /**
     * Add a new protected path
     */
    addProtectedPath(protectedPath: ProtectedPath): void {
        this.protectedPaths.push(protectedPath);
    }

    /**
     * Remove a protected path by pattern
     */
    removeProtectedPath(pattern: string): boolean {
        const index = this.protectedPaths.findIndex(p => p.path === pattern);
        if (index !== -1) {
            this.protectedPaths.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Add a path to the allowlist
     */
    addAllowedPath(pattern: string): void {
        if (!this.allowedPaths.includes(pattern)) {
            this.allowedPaths.push(pattern);
        }
    }

    /**
     * Get all protected paths
     */
    getProtectedPaths(): ProtectedPath[] {
        return [...this.protectedPaths];
    }
}
