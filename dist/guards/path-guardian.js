"use strict";
/**
 * Path Guardian - Protects sensitive directories and files from modification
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PathGuardian = void 0;
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const micromatch_1 = __importDefault(require("micromatch"));
/**
 * Expands ~ to the user's home directory
 */
function expandHome(filePath) {
    if (filePath.startsWith('~')) {
        return path.join(os.homedir(), filePath.slice(1));
    }
    return filePath;
}
/**
 * Normalizes a path for comparison
 */
function normalizePath(filePath) {
    return path.normalize(expandHome(filePath));
}
/**
 * PathGuardian class - evaluates file operations against protection rules
 */
class PathGuardian {
    protectedPaths;
    allowedPaths;
    constructor(protectedPaths, allowedPaths = []) {
        this.protectedPaths = protectedPaths;
        this.allowedPaths = allowedPaths;
    }
    /**
     * Check if a path matches any pattern in a list
     */
    matchesPattern(filePath, patterns) {
        const normalizedPath = normalizePath(filePath);
        const expandedPatterns = patterns.map(p => expandHome(p));
        return micromatch_1.default.isMatch(normalizedPath, expandedPatterns, {
            dot: true,
            matchBase: true,
        });
    }
    /**
     * Find the protection rule that applies to a path
     */
    findProtectionRule(filePath) {
        const normalizedPath = normalizePath(filePath);
        for (const rule of this.protectedPaths) {
            const expandedPattern = expandHome(rule.path);
            if (micromatch_1.default.isMatch(normalizedPath, expandedPattern, { dot: true })) {
                return rule;
            }
        }
        return null;
    }
    /**
     * Check if a path is in the allowlist
     */
    isAllowed(filePath) {
        return this.matchesPattern(filePath, this.allowedPaths);
    }
    /**
     * Check if a path is protected
     */
    isProtected(filePath) {
        if (this.isAllowed(filePath)) {
            return false;
        }
        return this.findProtectionRule(filePath) !== null;
    }
    /**
     * Get the protection mode for a path
     */
    getProtectionMode(filePath) {
        if (this.isAllowed(filePath)) {
            return null;
        }
        const rule = this.findProtectionRule(filePath);
        return rule?.mode ?? null;
    }
    /**
     * Evaluate a file action
     */
    evaluate(action) {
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
    evaluateActionAgainstRule(actionType, rule) {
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
    addProtectedPath(protectedPath) {
        this.protectedPaths.push(protectedPath);
    }
    /**
     * Remove a protected path by pattern
     */
    removeProtectedPath(pattern) {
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
    addAllowedPath(pattern) {
        if (!this.allowedPaths.includes(pattern)) {
            this.allowedPaths.push(pattern);
        }
    }
    /**
     * Get all protected paths
     */
    getProtectedPaths() {
        return [...this.protectedPaths];
    }
}
exports.PathGuardian = PathGuardian;
//# sourceMappingURL=path-guardian.js.map