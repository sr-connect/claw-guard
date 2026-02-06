# Getting Started

## Prerequisites

- Node.js 18.0.0 or higher

## Installation

```bash
npm install -g claw-guard
```

## Quick Start

```bash
# Initialize configuration
claw-guard init

# Check status
claw-guard status

# Test protection
claw-guard check ~/.ssh/id_rsa
claw-guard check "rm -rf /" --command
```

## Default Protections

### Protected Paths
| Path | Mode | Reason |
|------|------|--------|
| `~/.ssh/**` | Block | SSH keys |
| `~/.gnupg/**` | Block | GPG keys |
| `~/.aws/**` | Block | AWS credentials |
| `/etc/**` | Read-only | System configuration |

### Blocked Commands
| Pattern | Description |
|---------|-------------|
| `rm -rf /` | Root deletion |
| `sudo rm` | Privileged deletion |
| `chmod 777` | Insecure permissions |
| `curl \| bash` | Remote code execution |

## Next Steps

- [Configuration Guide](./configuration.md)
- [API Reference](./api-reference.md)
- [CLI Reference](./cli-reference.md)
