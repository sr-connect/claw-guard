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
export const DEFAULT_CONFIG: ClawGuardConfig = {
    version: '1.0',
    protectedPaths: [
        { path: '~/.ssh/**', mode: 'block', reason: 'SSH keys and configuration' },
        { path: '~/.gnupg/**', mode: 'block', reason: 'GPG keys and configuration' },
        { path: '~/.aws/**', mode: 'block', reason: 'AWS credentials' },
        { path: '/etc/**', mode: 'read-only', reason: 'System configuration' },
        { path: '~/.bashrc', mode: 'require-approval', reason: 'Shell configuration' },
        { path: '~/.zshrc', mode: 'require-approval', reason: 'Shell configuration' },
        { path: '~/.gitconfig', mode: 'require-approval', reason: 'Git configuration' },
        { path: '/System/**', mode: 'block', reason: 'macOS system files' },
        { path: '/usr/bin/**', mode: 'block', reason: 'System binaries' },
        { path: '/usr/local/bin/**', mode: 'read-only', reason: 'Local binaries' },
    ],
    blockedCommands: [
        { pattern: 'rm\\s+(-[rf]+\\s+)*/(\\s|$)', severity: 'block', description: 'Destructive root deletion' },
        { pattern: 'rm\\s+-rf\\s+~', severity: 'block', description: 'Destructive home deletion' },
        { pattern: 'sudo\\s+rm', severity: 'block', description: 'Privileged deletion' },
        { pattern: 'sudo\\s+chmod', severity: 'require-approval', description: 'Privileged permission change' },
        { pattern: 'chmod\\s+777', severity: 'block', description: 'Insecure permissions' },
        { pattern: 'curl.*\\|.*sh', severity: 'block', description: 'Remote code execution' },
        { pattern: 'wget.*\\|.*sh', severity: 'block', description: 'Remote code execution' },
        { pattern: 'curl.*\\|.*bash', severity: 'block', description: 'Remote code execution' },
        { pattern: 'wget.*\\|.*bash', severity: 'block', description: 'Remote code execution' },
        { pattern: ':\\(\\)\\{\\s*:\\|:\\s*&\\s*\\};:', severity: 'block', description: 'Fork bomb' },
        { pattern: 'mkfs\\.', severity: 'block', description: 'Disk formatting' },
        { pattern: 'dd\\s+if=.*of=/dev/', severity: 'block', description: 'Direct disk write' },
        { pattern: '>\\/dev\\/sda', severity: 'block', description: 'Direct disk overwrite' },
        { pattern: 'cat\\s+~/.ssh/id_', severity: 'block', description: 'SSH key exposure' },
        { pattern: 'cat\\s+~/.aws/credentials', severity: 'block', description: 'AWS credential exposure' },
    ],
    allowlists: {
        paths: [],
        commands: ['npm', 'npx', 'node', 'git', 'code', 'vim', 'nano'],
    },
    notifications: {
        onBlock: true,
        onApprovalRequired: true,
        onWarn: false,
    },
};
