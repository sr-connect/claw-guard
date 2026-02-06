# API Reference

## Quick Start

```typescript
import { createClawGuard } from 'claw-guard';

const guard = createClawGuard();

// Check file operation
const result = guard.checkPath('~/.ssh/id_rsa', 'write');
console.log(result.result); // 'block'

// Check command
const cmdResult = guard.checkCommand('rm -rf /');
console.log(cmdResult.result); // 'block'
```

## createClawGuard(config?)

Returns an object with:
- `engine` - PolicyEngine instance
- `monitor` - ActionMonitor instance
- `evaluate(action)` - Evaluate any action
- `evaluateAndLog(action)` - Evaluate and log
- `checkPath(path, operation)` - Check file operation
- `checkCommand(command)` - Check command

## PolicyEngine

```typescript
import { PolicyEngine } from 'claw-guard';

const engine = new PolicyEngine();

// Evaluate file operation
engine.evaluateFileOperation('~/.ssh/id_rsa', 'write');

// Evaluate command
engine.evaluateCommand('rm -rf /');

// Quick checks
engine.isPathProtected('~/.ssh/id_rsa'); // true
engine.isCommandBlocked('rm -rf /');     // true
```

## Types

```typescript
interface ActionResult {
  action: ActionRequest;
  result: 'allow' | 'block' | 'require-approval';
  reason: string;
  triggeredBy?: string;
  evaluatedAt: Date;
}
```
