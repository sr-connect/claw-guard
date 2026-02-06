# Claw Guard 🛡️

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)

**System-level security framework that protects against potentially dangerous AI agent actions.**

Claw Guard acts as a protective shield between AI coding assistants (like OpenClaw, Cursor, etc.) and your system, preventing accidental or malicious modifications to critical files and execution of dangerous commands.

## Features

- 🔒 **Path Guardian** - Protect sensitive directories and files from modification
- ⚔️ **Command Sentinel** - Block dangerous shell commands before they execute
- 📋 **Policy Engine** - Configure custom rules via JSON
- 📊 **Action Monitor** - Real-time logging with full audit trail
- 🖥️ **CLI Interface** - Easy management from the command line

## Quick Start

```bash
# Install globally
npm install -g claw-guard

# Initialize configuration
claw-guard init

# Check status
claw-guard status
```

## Default Protections

### Protected Paths

| Path | Mode | Reason |
|------|------|--------|
| `~/.ssh/**` | Block | SSH keys and configuration |
| `~/.gnupg/**` | Block | GPG keys |
| `~/.aws/**` | Block | AWS credentials |
| `/etc/**` | Read-only | System configuration |
| `~/.bashrc`, `~/.zshrc` | Require approval | Shell configuration |
| `/System/**`, `/usr/bin/**` | Block | System binaries |

### Blocked Commands

| Pattern | Severity | Description |
|---------|----------|-------------|
| `rm -rf /` | Block | Destructive root deletion |
| `sudo rm` | Block | Privileged deletion |
| `chmod 777` | Block | Insecure permissions |
| `curl \| bash` | Block | Remote code execution |
| Fork bombs | Block | System crash attempts |

## CLI Commands

```bash
# Initialize configuration
claw-guard init

# Show protection status
claw-guard status

# Test if a path is protected
claw-guard check ~/important-file.txt

# Test if a command is blocked
claw-guard check "rm -rf /" --command

# Add path protection
claw-guard protect "~/secrets/**" --mode block --reason "Sensitive data"

# Add to allowlist
claw-guard allow "~/workspace/**"

# Block a command pattern
claw-guard block "sudo\s+rm" --severity block --description "Prevent sudo rm"

# View recent logs
claw-guard logs --lines 50

# View only blocked actions
claw-guard logs --blocked

# List all rules
claw-guard list
```

## Programmatic Usage

```typescript
import { createClawGuard } from 'claw-guard';

// Create a guard instance
const guard = createClawGuard();

// Check a file operation
const pathResult = guard.checkPath('/etc/passwd', 'write');
if (pathResult.result === 'block') {
  console.log('Blocked:', pathResult.reason);
}

// Check a command
const cmdResult = guard.checkCommand('rm -rf /');
if (cmdResult.result === 'block') {
  console.log('Blocked:', cmdResult.reason);
}

// Evaluate and log an action
const result = guard.evaluateAndLog({
  type: 'command',
  command: 'npm install lodash',
  timestamp: new Date(),
});
```

## Configuration

Configuration is stored in `~/.claw_guard/config.json`:

```json
{
  "version": "1.0",
  "protectedPaths": [
    { "path": "~/.ssh/**", "mode": "block", "reason": "SSH keys" }
  ],
  "blockedCommands": [
    { "pattern": "rm\\s+-rf\\s+/", "severity": "block", "description": "Root deletion" }
  ],
  "allowlists": {
    "paths": ["~/workspace/**"],
    "commands": ["npm", "git", "node"]
  },
  "notifications": {
    "onBlock": true,
    "onApprovalRequired": true
  }
}
```

## Protection Modes

| Mode | Read | Write | Delete |
|------|------|-------|--------|
| `block` | ❌ | ❌ | ❌ |
| `read-only` | ✅ | ❌ | ❌ |
| `require-approval` | ✅ | ⏳ | ⏳ |

## Development

```bash
# Clone the repository
git clone https://github.com/sr-connect/claw-guard.git
cd claw-guard

# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Run in development mode
npm run dev
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Security

See [SECURITY.md](SECURITY.md) for security policies and vulnerability reporting.

## License

MIT License - see [LICENSE](LICENSE) for details.
