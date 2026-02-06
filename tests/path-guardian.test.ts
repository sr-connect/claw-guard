/**
 * Path Guardian Tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PathGuardian } from '../src/guards/path-guardian.js';
import type { ProtectedPath, ActionRequest } from '../src/types.js';
import * as os from 'os';
import * as path from 'path';

describe('PathGuardian', () => {
    let guardian: PathGuardian;
    const homeDir = os.homedir();

    const defaultProtectedPaths: ProtectedPath[] = [
        { path: '~/.ssh/**', mode: 'block', reason: 'SSH keys' },
        { path: '~/.gnupg/**', mode: 'block', reason: 'GPG keys' },
        { path: '/etc/**', mode: 'read-only', reason: 'System config' },
        { path: '~/.bashrc', mode: 'require-approval', reason: 'Shell config' },
    ];

    beforeEach(() => {
        guardian = new PathGuardian(defaultProtectedPaths, []);
    });

    describe('isProtected', () => {
        it('should detect protected SSH directory', () => {
            expect(guardian.isProtected('~/.ssh/id_rsa')).toBe(true);
            expect(guardian.isProtected(`${homeDir}/.ssh/id_rsa`)).toBe(true);
        });

        it('should detect protected GPG directory', () => {
            expect(guardian.isProtected('~/.gnupg/pubring.gpg')).toBe(true);
        });

        it('should detect protected etc directory', () => {
            expect(guardian.isProtected('/etc/passwd')).toBe(true);
            expect(guardian.isProtected('/etc/hosts')).toBe(true);
        });

        it('should detect protected bashrc', () => {
            expect(guardian.isProtected('~/.bashrc')).toBe(true);
        });

        it('should allow unprotected paths', () => {
            expect(guardian.isProtected('~/Documents/readme.txt')).toBe(false);
            expect(guardian.isProtected('/tmp/test.txt')).toBe(false);
        });
    });

    describe('getProtectionMode', () => {
        it('should return block for SSH files', () => {
            expect(guardian.getProtectionMode('~/.ssh/id_rsa')).toBe('block');
        });

        it('should return read-only for etc files', () => {
            expect(guardian.getProtectionMode('/etc/passwd')).toBe('read-only');
        });

        it('should return require-approval for bashrc', () => {
            expect(guardian.getProtectionMode('~/.bashrc')).toBe('require-approval');
        });

        it('should return null for unprotected paths', () => {
            expect(guardian.getProtectionMode('~/test.txt')).toBeNull();
        });
    });

    describe('evaluate', () => {
        it('should block write to SSH files', () => {
            const action: ActionRequest = {
                type: 'file-write',
                path: '~/.ssh/id_rsa',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('block');
            expect(result.reason).toContain('fully protected');
        });

        it('should block read from SSH files', () => {
            const action: ActionRequest = {
                type: 'file-read',
                path: '~/.ssh/id_rsa',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('block');
        });

        it('should allow read from etc files', () => {
            const action: ActionRequest = {
                type: 'file-read',
                path: '/etc/hosts',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('allow');
        });

        it('should block write to etc files', () => {
            const action: ActionRequest = {
                type: 'file-write',
                path: '/etc/hosts',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('block');
            expect(result.reason).toContain('read-only');
        });

        it('should require approval for bashrc modification', () => {
            const action: ActionRequest = {
                type: 'file-write',
                path: '~/.bashrc',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('require-approval');
        });

        it('should allow read from bashrc', () => {
            const action: ActionRequest = {
                type: 'file-read',
                path: '~/.bashrc',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('allow');
        });

        it('should allow unprotected paths', () => {
            const action: ActionRequest = {
                type: 'file-write',
                path: '~/Documents/test.txt',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('allow');
        });

        it('should allow actions without path', () => {
            const action: ActionRequest = {
                type: 'file-read',
                timestamp: new Date(),
            };

            const result = guardian.evaluate(action);
            expect(result.result).toBe('allow');
        });
    });

    describe('allowlist', () => {
        it('should allow paths in allowlist even if protected', () => {
            const guardianWithAllowlist = new PathGuardian(
                defaultProtectedPaths,
                ['~/.ssh/config']
            );

            expect(guardianWithAllowlist.isProtected('~/.ssh/config')).toBe(false);
            expect(guardianWithAllowlist.isProtected('~/.ssh/id_rsa')).toBe(true);
        });
    });

    describe('addProtectedPath', () => {
        it('should add new protected paths', () => {
            guardian.addProtectedPath({
                path: '~/secrets/**',
                mode: 'block',
                reason: 'Secret files',
            });

            expect(guardian.isProtected('~/secrets/password.txt')).toBe(true);
        });
    });

    describe('removeProtectedPath', () => {
        it('should remove protected paths', () => {
            const result = guardian.removeProtectedPath('~/.ssh/**');
            expect(result).toBe(true);
            expect(guardian.isProtected('~/.ssh/id_rsa')).toBe(false);
        });

        it('should return false for non-existent paths', () => {
            const result = guardian.removeProtectedPath('/nonexistent/**');
            expect(result).toBe(false);
        });
    });
});
