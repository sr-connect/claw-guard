#!/usr/bin/env node
/**
 * Claw Guard CLI - Command-line interface for managing system protection
 */

import { Command } from 'commander';
import chalk from 'chalk';
import { PolicyEngine } from '../engine/policy-engine.js';
import { ConfigLoader } from '../engine/config-loader.js';
import { ActionMonitor } from '../monitor/action-monitor.js';
import type { ProtectedPath, BlockedCommand } from '../types.js';

const program = new Command();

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
        const loader = new ConfigLoader();

        if (loader.exists() && !options.force) {
            console.log(chalk.yellow('Configuration already exists. Use --force to overwrite.'));
            console.log(chalk.dim(`Location: ${ConfigLoader.getConfigFile()}`));
            return;
        }

        const config = loader.initialize();
        console.log(chalk.green('✓ Claw Guard initialized successfully!'));
        console.log(chalk.dim(`Config: ${ConfigLoader.getConfigFile()}`));
        console.log(chalk.dim(`Logs: ${ConfigLoader.getLogDir()}`));
        console.log();
        console.log(chalk.bold('Protected paths:'), config.protectedPaths.length);
        console.log(chalk.bold('Blocked commands:'), config.blockedCommands.length);
    });

/**
 * Status command - shows protection status
 */
program
    .command('status')
    .description('Show current protection status')
    .action(() => {
        const loader = new ConfigLoader();

        if (!loader.exists()) {
            console.log(chalk.yellow('Claw Guard not initialized. Run `claw-guard init` first.'));
            return;
        }

        const config = loader.load();
        const monitor = new ActionMonitor();
        const stats = monitor.getStatistics();

        console.log(chalk.bold.blue('\n🛡️  Claw Guard Status\n'));

        console.log(chalk.bold('Protection Rules:'));
        console.log(`  Protected paths: ${chalk.cyan(config.protectedPaths.length)}`);
        console.log(`  Blocked commands: ${chalk.cyan(config.blockedCommands.length)}`);
        console.log(`  Allowed paths: ${chalk.green(config.allowlists.paths.length)}`);
        console.log(`  Allowed commands: ${chalk.green(config.allowlists.commands.length)}`);
        console.log();

        console.log(chalk.bold('Session Statistics:'));
        console.log(`  Total actions: ${stats.total}`);
        console.log(`  Allowed: ${chalk.green(stats.allowed)}`);
        console.log(`  Blocked: ${chalk.red(stats.blocked)}`);
        console.log(`  Pending approval: ${chalk.yellow(stats.requiresApproval)}`);
        console.log();

        console.log(chalk.dim(`Config: ${ConfigLoader.getConfigFile()}`));
        console.log(chalk.dim(`Logs: ${monitor.getLogFilePath()}`));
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
        const loader = new ConfigLoader();
        const config = loader.getConfig();

        const protectedPath: ProtectedPath = {
            path: pathPattern,
            mode: options.mode as 'block' | 'read-only' | 'require-approval',
            reason: options.reason,
        };

        config.protectedPaths.push(protectedPath);
        loader.save(config);

        console.log(chalk.green(`✓ Added protection for: ${pathPattern}`));
        console.log(chalk.dim(`  Mode: ${options.mode}`));
        if (options.reason) {
            console.log(chalk.dim(`  Reason: ${options.reason}`));
        }
    });

/**
 * Allow command - add a path to allowlist
 */
program
    .command('allow <path>')
    .description('Add a path to the allowlist')
    .action((pathPattern) => {
        const loader = new ConfigLoader();
        const config = loader.getConfig();

        if (!config.allowlists.paths.includes(pathPattern)) {
            config.allowlists.paths.push(pathPattern);
            loader.save(config);
            console.log(chalk.green(`✓ Added to allowlist: ${pathPattern}`));
        } else {
            console.log(chalk.yellow(`Path already in allowlist: ${pathPattern}`));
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
        const loader = new ConfigLoader();
        const config = loader.getConfig();

        // Validate regex
        try {
            new RegExp(pattern);
        } catch {
            console.log(chalk.red(`✗ Invalid regex pattern: ${pattern}`));
            return;
        }

        const blockedCommand: BlockedCommand = {
            pattern,
            severity: options.severity as 'block' | 'require-approval' | 'warn',
            description: options.description,
        };

        config.blockedCommands.push(blockedCommand);
        loader.save(config);

        console.log(chalk.green(`✓ Added blocked command pattern: ${pattern}`));
        console.log(chalk.dim(`  Severity: ${options.severity}`));
    });

/**
 * Check command - test if a path or command is protected
 */
program
    .command('check <target>')
    .description('Check if a path or command is protected')
    .option('-c, --command', 'Treat target as a command instead of a path')
    .action((target, options) => {
        const engine = new PolicyEngine();

        if (options.command) {
            const result = engine.evaluateCommand(target);

            console.log(chalk.bold('\n🔍 Command Analysis\n'));
            console.log(`Command: ${chalk.cyan(target)}`);
            console.log(`Result: ${formatResult(result.result)}`);
            console.log(`Reason: ${result.reason}`);
            if (result.triggeredBy) {
                console.log(`Triggered by: ${chalk.dim(result.triggeredBy)}`);
            }
        } else {
            const resultRead = engine.evaluateFileOperation(target, 'read');
            const resultWrite = engine.evaluateFileOperation(target, 'write');

            console.log(chalk.bold('\n🔍 Path Analysis\n'));
            console.log(`Path: ${chalk.cyan(target)}`);
            console.log(`Read: ${formatResult(resultRead.result)} - ${resultRead.reason}`);
            console.log(`Write: ${formatResult(resultWrite.result)} - ${resultWrite.reason}`);
            if (resultWrite.triggeredBy) {
                console.log(`Triggered by: ${chalk.dim(resultWrite.triggeredBy)}`);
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
        const monitor = new ActionMonitor();

        let entries;
        if (options.date) {
            entries = monitor.readLogFile(options.date);
        } else {
            entries = monitor.readLogFile();
        }

        if (options.blocked) {
            entries = entries.filter(e => e.actionResult.result === 'block');
        }

        const count = parseInt(options.lines, 10);
        entries = entries.slice(-count);

        if (entries.length === 0) {
            console.log(chalk.dim('No log entries found.'));
            return;
        }

        console.log(chalk.bold('\n📋 Action Log\n'));

        for (const entry of entries) {
            const time = entry.actionResult.evaluatedAt.toLocaleTimeString();
            const result = formatResult(entry.actionResult.result);
            const type = entry.actionResult.action.type;
            const target = entry.actionResult.action.path || entry.actionResult.action.command || 'N/A';

            console.log(`${chalk.dim(time)} ${result} [${type}] ${target}`);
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
        const loader = new ConfigLoader();
        const config = loader.load();

        if (options.paths || (!options.paths && !options.commands)) {
            console.log(chalk.bold('\n🛡️  Protected Paths\n'));
            for (const p of config.protectedPaths) {
                const modeColor = p.mode === 'block' ? chalk.red : p.mode === 'read-only' ? chalk.yellow : chalk.blue;
                console.log(`  ${modeColor(`[${p.mode}]`)} ${p.path}`);
                if (p.reason) {
                    console.log(chalk.dim(`    ${p.reason}`));
                }
            }
        }

        if (options.commands || (!options.paths && !options.commands)) {
            console.log(chalk.bold('\n⚔️  Blocked Commands\n'));
            for (const c of config.blockedCommands) {
                const sevColor = c.severity === 'block' ? chalk.red : c.severity === 'require-approval' ? chalk.yellow : chalk.blue;
                console.log(`  ${sevColor(`[${c.severity}]`)} ${c.pattern}`);
                if (c.description) {
                    console.log(chalk.dim(`    ${c.description}`));
                }
            }
        }
    });

/**
 * Format result with color
 */
function formatResult(result: string): string {
    switch (result) {
        case 'allow':
            return chalk.green('✓ ALLOW');
        case 'block':
            return chalk.red('✗ BLOCK');
        case 'require-approval':
            return chalk.yellow('⏳ APPROVAL');
        default:
            return chalk.dim(result);
    }
}

program.parse();
