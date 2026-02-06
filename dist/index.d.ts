/**
 * Claw Guard - System-Level Security Framework
 *
 * Protects your system from potentially dangerous AI agent actions.
 */
export * from './types.js';
export { PathGuardian } from './guards/path-guardian.js';
export { CommandSentinel } from './guards/command-sentinel.js';
export { PolicyEngine } from './engine/policy-engine.js';
export { ConfigLoader, getDefaultConfig } from './engine/config-loader.js';
export { ActionMonitor } from './monitor/action-monitor.js';
import { PolicyEngine } from './engine/policy-engine.js';
import { ActionMonitor } from './monitor/action-monitor.js';
import type { ActionRequest, ActionResult, ClawGuardConfig } from './types.js';
/**
 * Create a Claw Guard instance with optional configuration
 */
export declare function createClawGuard(config?: ClawGuardConfig): {
    engine: PolicyEngine;
    monitor: ActionMonitor;
    evaluate: (action: ActionRequest) => ActionResult;
    evaluateAndLog: (action: ActionRequest) => ActionResult;
    checkPath: (path: string, operation: 'read' | 'write' | 'delete') => ActionResult;
    checkCommand: (command: string) => ActionResult;
};
//# sourceMappingURL=index.d.ts.map