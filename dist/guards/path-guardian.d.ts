/**
 * Path Guardian - Protects sensitive directories and files from modification
 */
import type { ProtectedPath, ProtectionMode, ActionResult, ActionRequest } from '../types.js';
/**
 * PathGuardian class - evaluates file operations against protection rules
 */
export declare class PathGuardian {
    private protectedPaths;
    private allowedPaths;
    constructor(protectedPaths: ProtectedPath[], allowedPaths?: string[]);
    /**
     * Check if a path matches any pattern in a list
     */
    private matchesPattern;
    /**
     * Find the protection rule that applies to a path
     */
    private findProtectionRule;
    /**
     * Check if a path is in the allowlist
     */
    isAllowed(filePath: string): boolean;
    /**
     * Check if a path is protected
     */
    isProtected(filePath: string): boolean;
    /**
     * Get the protection mode for a path
     */
    getProtectionMode(filePath: string): ProtectionMode | null;
    /**
     * Evaluate a file action
     */
    evaluate(action: ActionRequest): ActionResult;
    /**
     * Evaluate an action type against a protection rule
     */
    private evaluateActionAgainstRule;
    /**
     * Add a new protected path
     */
    addProtectedPath(protectedPath: ProtectedPath): void;
    /**
     * Remove a protected path by pattern
     */
    removeProtectedPath(pattern: string): boolean;
    /**
     * Add a path to the allowlist
     */
    addAllowedPath(pattern: string): void;
    /**
     * Get all protected paths
     */
    getProtectedPaths(): ProtectedPath[];
}
//# sourceMappingURL=path-guardian.d.ts.map