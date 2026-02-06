# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-06

### Added

- Initial release of Claw Guard
- **Path Guardian**: Protect sensitive directories and files from AI agent access
  - Default protection for `~/.ssh`, `~/.gnupg`, `/etc`, system binaries
  - Glob pattern matching support
  - Read-only and full-block modes
- **Command Sentinel**: Block dangerous shell commands
  - Protection against `rm -rf`, `sudo`, fork bombs
  - Remote code execution prevention (`curl | bash`)
  - Credential access blocking
- **Policy Engine**: Centralized rule evaluation
  - User-configurable policies via JSON
  - Priority-based rule ordering
  - Allowlist support for trusted operations
- **Action Monitor**: Real-time logging and audit trail
  - Structured JSON logs
  - Log rotation support
- **CLI Interface**: Command-line management
  - `claw-guard init` - Initialize configuration
  - `claw-guard status` - View protection status
  - `claw-guard protect` - Add path protection
  - `claw-guard block` - Block command patterns
  - `claw-guard logs` - View action logs
