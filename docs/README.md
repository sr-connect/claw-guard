# Documentation

Welcome to the Claw Guard documentation.

## Table of Contents

1. [Getting Started](./getting-started.md) - Installation and basic usage
2. [Configuration](./configuration.md) - Complete configuration reference
3. [API Reference](./api-reference.md) - Programmatic usage
4. [CLI Reference](./cli-reference.md) - Command-line interface
5. [Examples](./examples.md) - Common use cases and patterns

## Quick Links

- [GitHub Repository](https://github.com/sr-connect/claw-guard)
- [Issue Tracker](https://github.com/sr-connect/claw-guard/issues)
- [Changelog](../CHANGELOG.md)

## Overview

Claw Guard is a system-level security framework that acts as a protective layer between AI coding assistants and your system.

```
┌─────────────────┐     ┌───────────────┐     ┌──────────────┐
│   AI Agent      │────▶│  Claw Guard   │────▶│   System     │
└─────────────────┘     └───────────────┘     └──────────────┘
                              │
                              ▼
                     ┌────────────────┐
                     │  Block / Allow │
                     └────────────────┘
```
