"use strict";
/**
 * Claw Guard - System-Level Security Framework
 *
 * Core type definitions for the security framework.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_CONFIG = void 0;
/**
 * Default configuration values
 */
exports.DEFAULT_CONFIG = {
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
//# sourceMappingURL=types.js.map