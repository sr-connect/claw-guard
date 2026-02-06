# CLI Reference

## Commands

### `claw-guard init`
Initialize configuration.
```bash
claw-guard init [--force]
```

### `claw-guard status`
Show protection status.

### `claw-guard check <target>`
Test if path/command is protected.
```bash
claw-guard check ~/.ssh/id_rsa
claw-guard check "rm -rf /" --command
```

### `claw-guard protect <path>`
Add path protection.
```bash
claw-guard protect "~/secrets/**" --mode block --reason "Sensitive data"
```

### `claw-guard allow <path>`
Add to allowlist.
```bash
claw-guard allow "~/workspace/**"
```

### `claw-guard block <pattern>`
Block command pattern.
```bash
claw-guard block "sudo\s+reboot" --severity require-approval
```

### `claw-guard logs`
View action logs.
```bash
claw-guard logs --lines 50 --blocked
```

### `claw-guard list`
List all rules.
```bash
claw-guard list --paths
claw-guard list --commands
```

## Configuration Location
- Config: `~/.claw_guard/config.json`
- Logs: `~/.claw_guard/logs/`
