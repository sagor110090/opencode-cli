# OpenCode CLI - Development Guide

## Commands

- `npm start` - Run the CLI in default mode
- `npm test` - Currently no tests (placeholder)
- `codechat config` - Configure API settings
- `codechat test` - Test API connection
- `codechat status` - Show configuration status
- `codechat simple` - Simple interactive mode (better paste support, maintains context)
- `codechat context` - Show conversation context status
- `codechat clear-context` - Clear conversation history

## Input Handling

**Issue:** Inquirer automatically submits on paste, causing multi-line text to be cut off
**Solutions:**
1. Use `codechat simple` mode - better paste support with direct readline
2. For multi-line input, use external files: `codechat chat "$(cat myfile.txt)"`
3. Use single-line prompts for complex tasks

## Code Style

### Language & Module System
- Uses ES6 modules (`"type": "module"` in package.json)
- Node.js 18+ required
- Shebang line required: `#!/usr/bin/env node`

### Imports & Dependencies
- Use ES6 import syntax: `import { name } from './module.js'`
- All file imports must include `.js` extension
- Dependencies: openai, commander, inquirer, chalk, ora, fs-extra

### Error Handling
- Use try-catch blocks for async operations
- Exit with process.exit(1) on critical errors
- Use chalk.red() for error messages
- Provide user-friendly error messages with actionable next steps

### CLI Patterns
- Use Commander.js for command structure
- Use ora for loading spinners
- Use chalk for colored output
- Use inquirer for interactive prompts
- Follow existing command structure in index.js

### Configuration
- Config stored in `~/.opencode-cli/config.json`
- Use async/await for all file operations
- Validate configuration before API calls