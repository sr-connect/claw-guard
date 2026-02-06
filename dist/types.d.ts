/**
 * Claw Guard - System-Level Security Framework
 *
 * Core type definitions for the security framework.
 */
/** Protection mode for paths */
export type ProtectionMode = 'block' | 'read-only' | 'require-approval';
/** Severity level for blocked commands */
export type Severity = 'warn' | 'block' | 'require-approval';
/** Result of an action evaluation */
export type ActionResultType = 'allow' | 'block' | 'require-approval';
/**
 * Configuration for a protected path
 */
export interface ProtectedPath {
    /** Glob pattern for the path (e.g., "~/.ssh/**") */
    path: string;
    /** Protection mode */
    mode: ProtectionMode;
    /** Optional reason for protection */
    reason?: string;
}
/**
 * Configuration for a blocked command pattern
 */
export interface BlockedCommand {
    /** Regex pattern to match against commands */
    pattern: string;
    /** Severity level */
    severity: Severity;
    /** Human-readable description */
    description?: string;
}
/**
 * Allowlist configuration
 */
export interface Allowlist {
    /** Paths that are always allowed */
    paths: string[];
    /** Command prefixes that are always allowed */
    commands: string[];
}
/**
 * Notification settings
 */
export interface NotificationSettings {
    /** Notify when an action is blocked */
    onBlock: boolean;
    /** Notify when an action requires approval */
    onApprovalRequired: boolean;
    /** Notify on warnings */
    onWarn: boolean;
}
/**
 * Complete Claw Guard configuration
 */
export interface ClawGuardConfig {
    /** Configuration version */
    version: string;
    /** Protected paths */
    protectedPaths: ProtectedPath[];
    /** Blocked command patterns */
    blockedCommands: BlockedCommand[];
    /** Allowlists for trusted operations */
    allowlists: Allowlist;
    /** Notification settings */
    notifications: NotificationSettings;
    /** Directory for logs */
    logDirectory?: string;
}
/**
 * Type of action being evaluated
 */
export type ActionType = 'file-read' | 'file-write' | 'file-delete' | 'command' | 'unknown';
/**
 * An incoming action request to be evaluated
 */
export interface ActionRequest {
    /** Type of action */
    type: ActionType;
    /** Target path (for file operations) */
    path?: string;
    /** Command string (for command operations) */
    command?: string;
    /** Source agent or process */
    source?: string;
    /** Timestamp of request */
    timestamp: Date;
}
/**
 * Result of evaluating an action
 */
export interface ActionResult {
    /** The original action request */
    action: ActionRequest;
    /** Result of evaluation */
    result: ActionResultType;
    /** Reason for the result */
    reason: string;
    /** Which rule triggered this result */
    triggeredBy?: string;
    /** Timestamp of evaluation */
    evaluatedAt: Date;
}
/**
 * Log entry for action monitoring
 */
export interface ActionLogEntry {
    /** Unique ID */
    id: string;
    /** The action result */
    actionResult: ActionResult;
    /** Additional metadata */
    metadata?: Record<string, unknown>;
}
/**
 * Default configuration values
 */
export declare const DEFAULT_CONFIG: ClawGuardConfig;
//# sourceMappingURL=types.d.ts.map