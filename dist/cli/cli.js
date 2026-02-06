#!/usr/bin/env node
"use strict";
/**
 * Claw Guard CLI - Command-line interface for managing system protection
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const policy_engine_js_1 = require("../engine/policy-engine.js");
const config_loader_js_1 = require("../engine/config-loader.js");
const action_monitor_js_1 = require("../monitor/action-monitor.js");
const program = new commander_1.Command();
program
    .name('claw-guard')
    .description('System-level security framework for AI agent protection')
    .version('1.0.0');
/**
 * Initialize command - sets up configuration
 */
program
    .command('init')
    .description('Initialize Claw Guard configuration')
    .option('-f, --force', 'Overwrite existing configuration')
    .action((options) => {
    const loader = new config_loader_js_1.ConfigLoader();
    if (loader.exists() && !options.force) {
        console.log(chalk_1.default.yellow('Configuration already exists. Use --force to overwrite.'));
        console.log(chalk_1.default.dim(`Location: ${config_loader_js_1.ConfigLoader.getConfigFile()}`));
        return;
    }
    const config = loader.initialize();
    console.log(chalk_1.default.green('✓ Claw Guard initialized successfully!'));
    console.log(chalk_1.default.dim(`Config: ${config_loader_js_1.ConfigLoader.getConfigFile()}`));
    console.log(chalk_1.default.dim(`Logs: ${config_loader_js_1.ConfigLoader.getLogDir()}`));
    console.log();
    console.log(chalk_1.default.bold('Protected paths:'), config.protectedPaths.length);
    console.log(chalk_1.default.bold('Blocked commands:'), config.blockedCommands.length);
});
/**
 * Status command - shows protection status
 */
program
    .command('status')
    .description('Show current protection status')
    .action(() => {
    const loader = new config_loader_js_1.ConfigLoader();
    if (!loader.exists()) {
        console.log(chalk_1.default.yellow('Claw Guard not initialized. Run `claw-guard init` first.'));
        return;
    }
    const config = loader.load();
    const monitor = new action_monitor_js_1.ActionMonitor();
    const stats = monitor.getStatistics();
    console.log(chalk_1.default.bold.blue('\n🛡️  Claw Guard Status\n'));
    console.log(chalk_1.default.bold('Protection Rules:'));
    console.log(`  Protected paths: ${chalk_1.default.cyan(config.protectedPaths.length)}`);
    console.log(`  Blocked commands: ${chalk_1.default.cyan(config.blockedCommands.length)}`);
    console.log(`  Allowed paths: ${chalk_1.default.green(config.allowlists.paths.length)}`);
    console.log(`  Allowed commands: ${chalk_1.default.green(config.allowlists.commands.length)}`);
    console.log();
    console.log(chalk_1.default.bold('Session Statistics:'));
    console.log(`  Total actions: ${stats.total}`);
    console.log(`  Allowed: ${chalk_1.default.green(stats.allowed)}`);
    console.log(`  Blocked: ${chalk_1.default.red(stats.blocked)}`);
    console.log(`  Pending approval: ${chalk_1.default.yellow(stats.requiresApproval)}`);
    console.log();
    console.log(chalk_1.default.dim(`Config: ${config_loader_js_1.ConfigLoader.getConfigFile()}`));
    console.log(chalk_1.default.dim(`Logs: ${monitor.getLogFilePath()}`));
});
/**
 * Protect command - add a path to protection
 */
program
    .command('protect <path>')
    .description('Add a path to protection')
    .option('-m, --mode <mode>', 'Protection mode (block, read-only, require-approval)', 'block')
    .option('-r, --reason <reason>', 'Reason for protection')
    .action((pathPattern, options) => {
    const loader = new config_loader_js_1.ConfigLoader();
    const config = loader.getConfig();
    const protectedPath = {
        path: pathPattern,
        mode: options.mode,
        reason: options.reason,
    };
    config.protectedPaths.push(protectedPath);
    loader.save(config);
    console.log(chalk_1.default.green(`✓ Added protection for: ${pathPattern}`));
    console.log(chalk_1.default.dim(`  Mode: ${options.mode}`));
    if (options.reason) {
        console.log(chalk_1.default.dim(`  Reason: ${options.reason}`));
    }
});
/**
 * Allow command - add a path to allowlist
 */
program
    .command('allow <path>')
    .description('Add a path to the allowlist')
    .action((pathPattern) => {
    const loader = new config_loader_js_1.ConfigLoader();
    const config = loader.getConfig();
    if (!config.allowlists.paths.includes(pathPattern)) {
        config.allowlists.paths.push(pathPattern);
        loader.save(config);
        console.log(chalk_1.default.green(`✓ Added to allowlist: ${pathPattern}`));
    }
    else {
        console.log(chalk_1.default.yellow(`Path already in allowlist: ${pathPattern}`));
    }
});
/**
 * Block command - add a command pattern to block list
 */
program
    .command('block <pattern>')
    .description('Block a command pattern (regex)')
    .option('-s, --severity <severity>', 'Severity (block, require-approval, warn)', 'block')
    .option('-d, --description <description>', 'Description of the pattern')
    .action((pattern, options) => {
    const loader = new config_loader_js_1.ConfigLoader();
    const config = loader.getConfig();
    // Validate regex
    try {
        new RegExp(pattern);
    }
    catch {
        console.log(chalk_1.default.red(`✗ Invalid regex pattern: ${pattern}`));
        return;
    }
    const blockedCommand = {
        pattern,
        severity: options.severity,
        description: options.description,
    };
    config.blockedCommands.push(blockedCommand);
    loader.save(config);
    console.log(chalk_1.default.green(`✓ Added blocked command pattern: ${pattern}`));
    console.log(chalk_1.default.dim(`  Severity: ${options.severity}`));
});
/**
 * Check command - test if a path or command is protected
 */
program
    .command('check <target>')
    .description('Check if a path or command is protected')
    .option('-c, --command', 'Treat target as a command instead of a path')
    .action((target, options) => {
    const engine = new policy_engine_js_1.PolicyEngine();
    if (options.command) {
        const result = engine.evaluateCommand(target);
        console.log(chalk_1.default.bold('\n🔍 Command Analysis\n'));
        console.log(`Command: ${chalk_1.default.cyan(target)}`);
        console.log(`Result: ${formatResult(result.result)}`);
        console.log(`Reason: ${result.reason}`);
        if (result.triggeredBy) {
            console.log(`Triggered by: ${chalk_1.default.dim(result.triggeredBy)}`);
        }
    }
    else {
        const resultRead = engine.evaluateFileOperation(target, 'read');
        const resultWrite = engine.evaluateFileOperation(target, 'write');
        console.log(chalk_1.default.bold('\n🔍 Path Analysis\n'));
        console.log(`Path: ${chalk_1.default.cyan(target)}`);
        console.log(`Read: ${formatResult(resultRead.result)} - ${resultRead.reason}`);
        console.log(`Write: ${formatResult(resultWrite.result)} - ${resultWrite.reason}`);
        if (resultWrite.triggeredBy) {
            console.log(`Triggered by: ${chalk_1.default.dim(resultWrite.triggeredBy)}`);
        }
    }
});
/**
 * Logs command - view action logs
 */
program
    .command('logs')
    .description('View action logs')
    .option('-n, --lines <count>', 'Number of entries to show', '20')
    .option('-b, --blocked', 'Show only blocked actions')
    .option('-d, --date <date>', 'Show logs for a specific date (YYYY-MM-DD)')
    .action((options) => {
    const monitor = new action_monitor_js_1.ActionMonitor();
    let entries;
    if (options.date) {
        entries = monitor.readLogFile(options.date);
    }
    else {
        entries = monitor.readLogFile();
    }
    if (options.blocked) {
        entries = entries.filter(e => e.actionResult.result === 'block');
    }
    const count = parseInt(options.lines, 10);
    entries = entries.slice(-count);
    if (entries.length === 0) {
        console.log(chalk_1.default.dim('No log entries found.'));
        return;
    }
    console.log(chalk_1.default.bold('\n📋 Action Log\n'));
    for (const entry of entries) {
        const time = entry.actionResult.evaluatedAt.toLocaleTimeString();
        const result = formatResult(entry.actionResult.result);
        const type = entry.actionResult.action.type;
        const target = entry.actionResult.action.path || entry.actionResult.action.command || 'N/A';
        console.log(`${chalk_1.default.dim(time)} ${result} [${type}] ${target}`);
    }
});
/**
 * List command - list protected paths or blocked commands
 */
program
    .command('list')
    .description('List protection rules')
    .option('-p, --paths', 'List protected paths')
    .option('-c, --commands', 'List blocked commands')
    .action((options) => {
    const loader = new config_loader_js_1.ConfigLoader();
    const config = loader.load();
    if (options.paths || (!options.paths && !options.commands)) {
        console.log(chalk_1.default.bold('\n🛡️  Protected Paths\n'));
        for (const p of config.protectedPaths) {
            const modeColor = p.mode === 'block' ? chalk_1.default.red : p.mode === 'read-only' ? chalk_1.default.yellow : chalk_1.default.blue;
            console.log(`  ${modeColor(`[${p.mode}]`)} ${p.path}`);
            if (p.reason) {
                console.log(chalk_1.default.dim(`    ${p.reason}`));
            }
        }
    }
    if (options.commands || (!options.paths && !options.commands)) {
        console.log(chalk_1.default.bold('\n⚔️  Blocked Commands\n'));
        for (const c of config.blockedCommands) {
            const sevColor = c.severity === 'block' ? chalk_1.default.red : c.severity === 'require-approval' ? chalk_1.default.yellow : chalk_1.default.blue;
            console.log(`  ${sevColor(`[${c.severity}]`)} ${c.pattern}`);
            if (c.description) {
                console.log(chalk_1.default.dim(`    ${c.description}`));
            }
        }
    }
});
/**
 * Format result with color
 */
function formatResult(result) {
    switch (result) {
        case 'allow':
            return chalk_1.default.green('✓ ALLOW');
        case 'block':
            return chalk_1.default.red('✗ BLOCK');
        case 'require-approval':
            return chalk_1.default.yellow('⏳ APPROVAL');
        default:
            return chalk_1.default.dim(result);
    }
}
program.parse();
//# sourceMappingURL=cli.js.map