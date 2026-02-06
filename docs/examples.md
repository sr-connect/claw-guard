# Examples

## CLI Examples

```bash
# Protect credentials
claw-guard protect "~/.aws/**" --mode block
claw-guard protect "**/.env" --mode block

# Allow workspace
claw-guard allow "~/workspace/**"

# Block dangerous patterns
claw-guard block "DROP\\s+DATABASE" -d "Database drop"
claw-guard block "kubectl\\s+delete\\s+namespace" --severity block
```

## Programmatic Examples

### Wrapping an AI Agent

```typescript
import { createClawGuard } from 'claw-guard';

const guard = createClawGuard();

function executeAgentAction(action) {
  if (action.type === 'command') {
    const result = guard.checkCommand(action.command);
    if (result.result === 'block') {
      throw new Error(`Blocked: ${result.reason}`);
    }
  }
  return performAction(action);
}
```

### Enterprise Configuration

```json
{
  "protectedPaths": [
    { "path": "~/.ssh/**", "mode": "block" },
    { "path": "~/.aws/**", "mode": "block" },
    { "path": "~/.kube/**", "mode": "block" },
    { "path": "~/company/**", "mode": "block" }
  ],
  "blockedCommands": [
    { "pattern": "rm\\s+-rf\\s+/", "severity": "block" },
    { "pattern": "terraform\\s+destroy", "severity": "require-approval" }
  ],
  "allowlists": {
    "paths": ["~/dev/**"],
    "commands": ["npm", "git", "node", "python"]
  }
}
```
