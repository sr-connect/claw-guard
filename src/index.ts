/**
 * Claw Guard - System-Level Security Framework
 * 
 * Protects your system from potentially dangerous AI agent actions.
 */

// Types
export * from './types.js';

// Guards
export { PathGuardian } from './guards/path-guardian.js';
export { CommandSentinel } from './guards/command-sentinel.js';

// Engine
export { PolicyEngine } from './engine/policy-engine.js';
export { ConfigLoader, getDefaultConfig } from './engine/config-loader.js';

// Monitor
export { ActionMonitor } from './monitor/action-monitor.js';

// Convenience function to create a guard
import { PolicyEngine } from './engine/policy-engine.js';
import { ActionMonitor } from './monitor/action-monitor.js';
import type { ActionRequest, ActionResult, ClawGuardConfig } from './types.js';

/**
 * Create a Claw Guard instance with optional configuration
 */
export function createClawGuard(config?: ClawGuardConfig): {
    engine: PolicyEngine;
    monitor: ActionMonitor;
    evaluate: (action: ActionRequest) => ActionResult;
    evaluateAndLog: (action: ActionRequest) => ActionResult;
    checkPath: (path: string, operation: 'read' | 'write' | 'delete') => ActionResult;
    checkCommand: (command: string) => ActionResult;
} {
    const engine = new PolicyEngine(config);
    const monitor = new ActionMonitor();

    return {
        engine,
        monitor,
        evaluate: (action: ActionRequest) => engine.evaluate(action),
        evaluateAndLog: (action: ActionRequest) => {
            const result = engine.evaluate(action);
            monitor.log(result);
            return result;
        },
        checkPath: (path: string, operation: 'read' | 'write' | 'delete') =>
            engine.evaluateFileOperation(path, operation),
        checkCommand: (command: string) => engine.evaluateCommand(command),
    };
}
