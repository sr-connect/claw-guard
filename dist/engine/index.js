"use strict";
/**
 * Engine module - exports policy engine and config loader
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultConfig = exports.ConfigLoader = exports.PolicyEngine = void 0;
var policy_engine_js_1 = require("./policy-engine.js");
Object.defineProperty(exports, "PolicyEngine", { enumerable: true, get: function () { return policy_engine_js_1.PolicyEngine; } });
var config_loader_js_1 = require("./config-loader.js");
Object.defineProperty(exports, "ConfigLoader", { enumerable: true, get: function () { return config_loader_js_1.ConfigLoader; } });
Object.defineProperty(exports, "getDefaultConfig", { enumerable: true, get: function () { return config_loader_js_1.getDefaultConfig; } });
//# sourceMappingURL=index.js.map