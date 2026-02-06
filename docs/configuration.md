# Configuration Guide

Configuration is stored in `~/.claw_guard/config.json`.

## Full Example

```json
{
  "version": "1.0",
  "protectedPaths": [
    { "path": "~/.ssh/**", "mode": "block", "reason": "SSH keys" },
    { "path": "/etc/**", "mode": "read-only", "reason": "System config" },
    { "path": "~/.bashrc", "mode": "require-approval" }
  ],
  "blockedCommands": [
    { "pattern": "rm\\s+-rf\\s+/", "severity": "block" },
    { "pattern": "sudo\\s+chmod", "severity": "require-approval" }
  ],
  "allowlists": {
    "paths": ["~/workspace/**"],
    "commands": ["npm", "git", "node"]
  },
  "notifications": {
    "onBlock": true,
    "onApprovalRequired": true,
    "onWarn": false
  }
}
```

## Protection Modes

| Mode | Read | Write | Delete |
|------|------|-------|--------|
| `block` | ❌ | ❌ | ❌ |
| `read-only` | ✅ | ❌ | ❌ |
| `require-approval` | ✅ | ⏳ | ⏳ |

## Severity Levels

| Severity | Behavior |
|----------|----------|
| `block` | Command rejected |
| `require-approval` | User must approve |
| `warn` | Warning logged, proceeds |
