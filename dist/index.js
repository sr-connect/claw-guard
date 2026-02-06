"use strict";
/**
 * Claw Guard - System-Level Security Framework
 *
 * Protects your system from potentially dangerous AI agent actions.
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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionMonitor = exports.getDefaultConfig = exports.ConfigLoader = exports.PolicyEngine = exports.CommandSentinel = exports.PathGuardian = void 0;
exports.createClawGuard = createClawGuard;
// Types
__exportStar(require("./types.js"), exports);
// Guards
var path_guardian_js_1 = require("./guards/path-guardian.js");
Object.defineProperty(exports, "PathGuardian", { enumerable: true, get: function () { return path_guardian_js_1.PathGuardian; } });
var command_sentinel_js_1 = require("./guards/command-sentinel.js");
Object.defineProperty(exports, "CommandSentinel", { enumerable: true, get: function () { return command_sentinel_js_1.CommandSentinel; } });
// Engine
var policy_engine_js_1 = require("./engine/policy-engine.js");
Object.defineProperty(exports, "PolicyEngine", { enumerable: true, get: function () { return policy_engine_js_1.PolicyEngine; } });
var config_loader_js_1 = require("./engine/config-loader.js");
Object.defineProperty(exports, "ConfigLoader", { enumerable: true, get: function () { return config_loader_js_1.ConfigLoader; } });
Object.defineProperty(exports, "getDefaultConfig", { enumerable: true, get: function () { return config_loader_js_1.getDefaultConfig; } });
// Monitor
var action_monitor_js_1 = require("./monitor/action-monitor.js");
Object.defineProperty(exports, "ActionMonitor", { enumerable: true, get: function () { return action_monitor_js_1.ActionMonitor; } });
// Convenience function to create a guard
const policy_engine_js_2 = require("./engine/policy-engine.js");
const action_monitor_js_2 = require("./monitor/action-monitor.js");
/**
 * Create a Claw Guard instance with optional configuration
 */
function createClawGuard(config) {
    const engine = new policy_engine_js_2.PolicyEngine(config);
    const monitor = new action_monitor_js_2.ActionMonitor();
    return {
        engine,
        monitor,
        evaluate: (action) => engine.evaluate(action),
        evaluateAndLog: (action) => {
            const result = engine.evaluate(action);
            monitor.log(result);
            return result;
        },
        checkPath: (path, operation) => engine.evaluateFileOperation(path, operation),
        checkCommand: (command) => engine.evaluateCommand(command),
    };
}
//# sourceMappingURL=index.js.map