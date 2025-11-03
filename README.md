# OpenCode CLI

AI-powered coding assistant CLI tool that helps you with coding tasks through natural language interaction.

## Features

- 🤖 **AI-Powered**: Uses OpenAI's API for intelligent coding assistance
- 🛠️ **File Operations**: Read, write, and manage files with AI guidance
- 🔍 **Advanced Search**: Glob patterns and text search with powerful filtering
- 📊 **Project Analysis**: Analyze codebase structure and statistics
- ⚡ **Command Execution**: Run shell commands safely with confirmation
- 🎯 **Agentic Loop**: AI can use multiple tools to complete complex tasks
- 🔧 **Configurable**: Support for OpenAI, OpenRouter, LocalAI, and other compatible APIs
- 🎨 **Professional Visual UI**: Beautiful ASCII art, colored boxes, and modern terminal design
- 📊 **Rich Feedback**: Visual progress indicators, token usage stats, and tool execution displays
- 📝 **Interactive Mode**: Multi-turn conversations for complex tasks
- 🎭 **Themed Interface**: Consistent color scheme with professional styling
- 🌐 **Glob Support**: Advanced file pattern matching and project-wide operations

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd opencode-cli

# Install dependencies
npm install

# Make the CLI executable (Unix/Linux/macOS)
chmod +x index.js

# Link globally for easy access
npm link
```

## Quick Start

### 1. Configure the CLI

```bash
codechat config
```

You'll be prompted to enter:
- Base URL (default: https://api.openai.com/v1)
- API key
- Default model
- Optional custom models

### 2. Test the connection

```bash
codechat test
```

### 3. Start chatting with the AI

```bash
# Option 1: Quick start - opens beautiful interactive prompt
codechat

# Option 2: Direct chat with prompt
codechat chat "Create a REST API with Express and SQLite"
```

When you run `codechat`, you'll see a clean, professional interface with:
- 🚀 Beautiful ASCII art logo with shadow effects
- 💬 Single, elegant prompt with clear instructions
- 🎨 Professional color scheme (indigo, purple, emerald, cyan)
- 📊 Visual status displays with icons and colors
- 📈 Progress indicators and animated spinners
- 🎭 Themed boxes with rounded borders and backgrounds
- 📋 Rich visual feedback for all operations

## Commands

### `codechat config`
Interactive configuration setup for API settings.

```bash
codechat config
```

### `codechat` (Default Mode)
Opens an interactive prompt where you can enter your requests directly.

```bash
codechat
```

This will show an input prompt where you can:
- Type your coding request and press Enter
- The AI will process your request using all available tools
- Continue with more requests or type "exit" to quit

### `codechat chat <prompt>`
Direct chat with the AI assistant (non-interactive).

```bash
# Basic usage
codechat chat "Create a new React component"

# Override model
codechat chat "Add error handling" -m gpt-4o

# Interactive mode (same as default)
codechat chat "Help me refactor this code" -i

# Stream response
codechat chat "Explain this function" -s
```

**Options:**
- `-m, --model <model>`: Override default model for this request
- `-i, --interactive`: Start interactive chat mode
- `-s, --stream`: Stream the response in real-time

### `codechat models`
Manage available AI models.

```bash
# List all models
codechat models

# Add a custom model
codechat models -a "claude-3-sonnet"

# Remove a model
codechat models -r "gpt-3.5-turbo"
```

**Options:**
- `-a, --add <model>`: Add a new model
- `-r, --remove <model>`: Remove a model

### `codechat test`
Test the API connection and configuration.

```bash
codechat test
```

### `codechat glob <pattern>`
Find files using glob patterns with professional output.

```bash
# Find all JavaScript files
codechat glob "*.js"

# Find files in src directory
codechat glob "src/**/*"

# Ignore node_modules and dist
codechat glob "**/*" --ignore "node_modules/**" "dist/**"

# Include dot files
codechat glob ".*" --dot

# Show absolute paths
codechat glob "*.json" --absolute
```

**Options:**
- `-i, --ignore <patterns...>`: Patterns to ignore
- `-d, --dot`: Include dot files
- `-a, --absolute`: Show absolute paths

### `codechat search <pattern> <search>`
Search for text patterns in files matching glob patterns.

```bash
# Search for "function" in all JavaScript files
codechat search "*.js" "function"

# Case sensitive search
codechat search "*.py" "Class" --case-sensitive

# Limit results
codechat search "**/*.js" "import" --max-results 50

# Ignore directories
codechat search "**/*" "TODO" --ignore "node_modules/**" "dist/**"
```

**Options:**
- `-i, --ignore <patterns...>`: Patterns to ignore
- `-c, --case-sensitive`: Case sensitive search
- `-m, --max-results <number>`: Maximum results to return

### `codechat analyze [patterns...]`
Analyze project structure and generate statistics.

```bash
# Analyze entire project
codechat analyze

# Analyze specific patterns
codechat analyze "src/**/*" "tests/**/*"

# Custom ignore patterns
codechat analyze --ignore "coverage/**" "logs/**"
```

**Options:**
- `-i, --ignore <patterns...>`: Patterns to ignore

### `codechat status`
Show current configuration status and connection health.

```bash
codechat status
```

## Available Tools

The AI assistant has access to these tools:

### 📁 File Operations
- **read_file**: Read contents of any file
- **write_file**: Create or overwrite files
- **list_files**: List directory contents
- **create_directory**: Create new directories

### 🔍 Advanced Search & Analysis
- **search_files**: Search for text patterns across files
- **glob_files**: Find files using glob patterns (e.g., `**/*.js`, `src/**/*`)
- **glob_search**: Search text within files matching glob patterns
- **analyze_project**: Analyze project structure and generate statistics
- **Pattern matching**: Support for regex, case-sensitive search, and ignore patterns

### ⚡ Command Execution
- **execute_command**: Run shell commands safely
- **Destructive command protection**: Confirmation for dangerous operations
- **Timeout handling**: Prevent hanging commands

## Example Usage

### Creating a New Project

```bash
codechat chat "Create a Node.js Express server with authentication"
```

The AI will:
1. Create the project structure
2. Set up package.json with dependencies
3. Create the main server file
4. Add authentication middleware
5. Create route handlers
6. Add error handling

### Debugging Issues

```bash
codechat chat "Fix the bug in app.js where users can't login"
```

The AI will:
1. Read the app.js file
2. Analyze the authentication logic
3. Identify the issue
4. Fix the code
5. Test the solution

### Code Refactoring

```bash
codechat chat "Refactor the user service to use async/await instead of callbacks"
```

### Adding Features

```bash
codechat chat "Add rate limiting to all API endpoints"
```

## Configuration

Configuration is stored in `~/.opencode-cli/config.json`:

```json
{
  "baseUrl": "https://api.openai.com/v1",
  "apiKey": "sk-your-api-key",
  "model": "gpt-4-turbo",
  "savedModels": [
    "gpt-4-turbo",
    "gpt-4o",
    "gpt-4o-mini",
    "gpt-3.5-turbo"
  ]
}
```

### Supported APIs

- **OpenAI**: Default configuration
- **OpenRouter**: Set baseUrl to `https://openrouter.ai/api/v1`
- **LocalAI**: Set baseUrl to your LocalAI instance
- **Other OpenAI-compatible APIs**: Configure baseUrl accordingly

## Safety Features

### File Operations
- Confirmation before overwriting existing files
- Path validation to prevent directory traversal
- Automatic directory creation

### Command Execution
- Confirmation for destructive commands (rm, format, etc.)
- Command timeout protection (30 seconds default)
- Sanitized command inputs

### Error Handling
- Graceful API error handling
- Network timeout recovery
- Clear error messages and suggestions

## Interactive Mode

There are two ways to start interactive mode:

**Option 1: Default mode (Recommended)**
```bash
codechat
```

**Option 2: Explicit interactive mode**
```bash
codechat chat "Help me build a full-stack application" -i
```

In interactive mode:
- Type your prompts naturally
- AI maintains conversation context
- Type "exit" or press Ctrl+C to quit
- All tools are available across turns

## Streaming Responses

Get real-time responses as the AI generates them:

```bash
codechat chat "Explain how React hooks work" -s
```

## Advanced Usage

### Custom Models

Add support for custom models:

```bash
codechat models -a "claude-3-opus"
codechat models -a "llama-3-70b"
```

### Project Templates

Quickly scaffold common projects:

```bash
codechat chat "Create a React TypeScript project with Vite and testing"
codechat chat "Set up a Python Flask API with SQLAlchemy"
```

### Code Analysis

Analyze and improve existing code:

```bash
codechat chat "Review the code in src/ and suggest improvements"
codechat chat "Add TypeScript types to all JavaScript files"
```

## Visual Experience

The CLI features a modern, professional interface with:

- **ASCII Art Logo**: Beautiful OpenCode branding with shadow effects
- **Colored Boxes**: Organized information display with rounded borders
- **Progress Indicators**: Animated spinners and loading states
- **Status Displays**: Clear configuration and connection status
- **Tool Execution Feedback**: Visual representation of AI actions with icons
- **Token Usage Statistics**: Detailed API usage information in styled boxes
- **Professional Color Scheme**: Indigo, purple, emerald, and cyan theme
- **Responsive Layout**: Adapts to terminal width

### Interface Elements

- 🚀 **Header**: Professional ASCII art logo with shadow effects
- 💬 **Single Prompt**: Clean, elegant input with integrated instructions
- 📋 **Status Boxes**: Configuration and connection information with icons
- 🔧 **Tool Execution**: Visual feedback for file operations with emojis
- 📊 **Statistics**: Token usage and performance metrics in themed boxes
- ✅ **Success/Error Messages**: Clear visual feedback with appropriate colors
- 🎭 **Themed Colors**: Consistent color palette throughout the interface
- 📭 **Interaction Dividers**: Clean separation between conversations

### Color Scheme

- **Primary**: Indigo (#6366f1) - Main actions and headers
- **Secondary**: Purple (#8b5cf6) - Secondary elements
- **Success**: Emerald (#10b981) - Success messages
- **Warning**: Amber (#f59e0b) - Warnings
- **Error**: Red (#ef4444) - Error messages
- **Info**: Blue (#3b82f6) - Information
- **Accent**: Cyan (#06b6d4) - Highlights and accents
- **Muted**: Gray (#6b7280) - Secondary text

## Troubleshooting

### Common Issues

1. **API Key Not Working**
   ```bash
   codechat config  # Reconfigure your API key
   codechat test    # Test the connection
   ```

2. **Network Errors**
   - Check your internet connection
   - Verify the base URL is correct
   - Try with a different model

3. **Permission Errors**
   - Ensure the CLI has file system permissions
   - Check directory permissions for file operations

### Debug Mode

Enable verbose logging:

```bash
DEBUG=* codechat chat "your prompt"
```

## Development

### Project Structure

```
opencode-cli/
├── index.js          # Main CLI entry point
├── package.json      # Dependencies and configuration
├── lib/
│   ├── config.js     # Configuration management
│   ├── tools.js      # Tool implementations
│   ├── ai.js         # OpenAI client and agentic loop
│   └── utils.js      # Helper functions
└── README.md         # This documentation
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

If you encounter issues or have questions:

1. Check the troubleshooting section above
2. Run `codechat status` to check your configuration
3. Run `codechat test` to verify API connectivity
4. Create an issue in the repository

---

**Happy coding! 🚀**