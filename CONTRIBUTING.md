# Contributing to Claw Guard

Thank you for your interest in contributing to Claw Guard! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. Please be respectful and constructive in all interactions.

## How to Contribute

### Reporting Bugs

1. Check existing [issues](https://github.com/sr-connect/claw-guard/issues) to avoid duplicates
2. Use the bug report template
3. Include:
   - OS and Node.js version
   - Steps to reproduce
   - Expected vs actual behavior
   - Relevant logs

### Suggesting Features

1. Open an issue with the "enhancement" label
2. Describe the use case and expected behavior
3. Explain why this would benefit users

### Submitting Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes
4. Write or update tests
5. Ensure all tests pass: `npm test`
6. Commit with conventional commits: `feat: add new feature`
7. Push and open a PR

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/claw-guard.git
cd claw-guard

# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Run in watch mode during development
npm run dev
```

## Code Style

- Use TypeScript with strict mode
- Follow existing code patterns
- Add JSDoc comments for public APIs
- Keep functions small and focused

## Commit Messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` new features
- `fix:` bug fixes
- `docs:` documentation changes
- `test:` test additions/changes
- `refactor:` code refactoring
- `chore:` maintenance tasks

## Testing

- Write unit tests for new functionality
- Maintain test coverage above 80%
- Test both success and failure cases

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
