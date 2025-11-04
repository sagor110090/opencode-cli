#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import readline from 'readline';
import { simpleChat } from './simple-chat.js';
import { 
  loadConfig, 
  setupConfig, 
  listModels, 
  addModel, 
  removeModel,
  getConfigPath 
} from './lib/config.js';
import { AIClient } from './lib/ai.js';

const program = new Command();

program
  .name('codechat')
  .description('AI-powered coding assistant CLI tool')
  .version('1.0.0');

program
  .command('config')
  .description('Configure OpenCode CLI settings')
  .action(async () => {
    try {
      await setupConfig();
    } catch (error) {
      console.error(chalk.red('Configuration error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('chat')
  .description('Chat with the AI coding assistant')
  .argument('<prompt>', 'The prompt to send to the AI')
  .option('-m, --model <model>', 'Override the default model')
  .option('-i, --interactive', 'Start interactive chat mode')
  .option('-s, --stream', 'Stream the response in real-time')
  .action(async (prompt, options) => {
    try {
      const config = await loadConfig();
      
      if (!config.apiKey) {
        console.log(chalk.red('❌ No API key configured.'));
        console.log(chalk.yellow('Run "codechat config" to set up your configuration.'));
        process.exit(1);
      }

      const spinner = ora('Initializing AI client...').start();
      
      try {
        const aiClient = new AIClient(config);
        spinner.stop();
        
        if (options.interactive) {
          await interactiveMode(aiClient, config, options.model);
        } else if (options.stream) {
          const result = await aiClient.streamChat(prompt, options.model);
          if (!result.success) {
            console.log(chalk.red('\n❌ Error:'), result.error);
            process.exit(1);
          }
          console.log();
        } else {
          const spinner = ora('🤖 Thinking...').start();
          const result = await aiClient.chat(prompt, options.model, (toolName, args) => {
            console.log(chalk.cyan(`🔧 Executing: ${toolName}`));
            console.log(chalk.gray(`   Args: ${JSON.stringify(args, null, 2)}`));
          }, false); // Single prompt - no context maintenance needed
          
          spinner.stop();
          
          if (result.success) {
            console.log(chalk.green('\n✅ Response:'));
            console.log(result.content);
            
            if (result.usage) {
              console.log(chalk.gray(`\n📊 Token usage: ${result.usage.total_tokens} total (${result.usage.prompt_tokens} prompt, ${result.usage.completion_tokens} completion)`));
            }
          } else {
            console.log(chalk.red('\n❌ Error:'), result.error);
            process.exit(1);
          }
        }
      } catch (error) {
        spinner.stop();
        console.log(chalk.red('❌ Failed to initialize AI client:'), error.message);
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('models')
  .description('Manage available models')
  .option('-a, --add <model>', 'Add a new model')
  .option('-r, --remove <model>', 'Remove a model')
  .action(async (options) => {
    try {
      if (options.add) {
        await addModel(options.add);
      } else if (options.remove) {
        await removeModel(options.remove);
      } else {
        await listModels();
      }
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('test')
  .description('Test the API connection')
  .action(async () => {
    try {
      const config = await loadConfig();
      
      if (!config.apiKey) {
        console.log(chalk.red('❌ No API key configured.'));
        console.log(chalk.yellow('Run "codechat config" to set up your configuration.'));
        process.exit(1);
      }

      const spinner = ora('Testing connection...').start();
      
      try {
        const aiClient = new AIClient(config);
        const result = await aiClient.testConnection();
        
        spinner.stop();
        
        if (result.success) {
          console.log(chalk.green('✅ Connection successful!'));
          console.log(chalk.gray(`Model: ${result.model}`));
          console.log(chalk.gray(`Response: ${result.response}`));
        } else {
          console.log(chalk.red('❌ Connection failed:'), result.error);
          process.exit(1);
        }
      } catch (error) {
        spinner.stop();
        console.log(chalk.red('❌ Connection test failed:'), error.message);
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('clear-context')
  .description('Clear conversation context memory')
  .action(async () => {
    try {
      const config = await loadConfig();
      const aiClient = new AIClient(config);
      aiClient.clearContext();
      console.log(chalk.green('✅ Conversation context cleared.'));
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('context')
  .description('Show conversation context status')
  .action(async () => {
    try {
      const config = await loadConfig();
      const aiClient = new AIClient(config);
      const summary = aiClient.getContextSummary();
      
      console.log(chalk.cyan('\n📝 Conversation Context:'));
      console.log(chalk.gray(`Total messages: ${summary.totalMessages}`));
      console.log(chalk.gray(`Context size: ${summary.contextSize} bytes`));
      
      if (summary.totalMessages === 0) {
        console.log(chalk.yellow('No conversation history stored.'));
      }
      console.log();
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('simple')
  .description('Start simple interactive chat mode (better paste support)')
  .action(async () => {
    try {
      await simpleChat();
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show current configuration status')
  .action(async () => {
    try {
      const config = await loadConfig();
      
      console.log(chalk.cyan('\n📋 OpenCode CLI Status:'));
      console.log(chalk.gray(`Config file: ${getConfigPath()}`));
      console.log(chalk.gray(`Base URL: ${config.baseUrl}`));
      console.log(chalk.gray(`API Key: ${config.apiKey ? '✓ Configured' : '✗ Not configured'}`));
      console.log(chalk.gray(`Default Model: ${config.model}`));
      console.log(chalk.gray(`Saved Models: ${config.savedModels.length}`));
      
      if (config.apiKey) {
        const spinner = ora('Testing connection...').start();
        
        try {
          const aiClient = new AIClient(config);
          const result = await aiClient.testConnection();
          
          spinner.stop();
          
          if (result.success) {
            console.log(chalk.green('Connection: ✓ Working'));
          } else {
            console.log(chalk.red('Connection: ✗ Failed'));
            console.log(chalk.gray(`Error: ${result.error}`));
          }
        } catch (error) {
          spinner.stop();
          console.log(chalk.red('Connection: ✗ Error'));
          console.log(chalk.gray(`Error: ${error.message}`));
        }
      } else {
        console.log(chalk.red('Connection: ✗ No API key'));
      }
      
      console.log();
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

async function interactiveMode(aiClient, config, model = null) {
  console.log(chalk.cyan('\n🤖 Interactive Chat Mode'));
  console.log(chalk.gray('Type "exit" or press Ctrl+C to quit'));
  console.log(chalk.gray('💡 Tips: Paste multi-line text, then press Enter to send\n'));
  
  while (true) {
    try {
      const { prompt } = await inquirer.prompt([
        {
          type: 'input',
          name: 'prompt',
          message: chalk.blue('You:'),
          validate: (input) => {
            const trimmed = input.trim();
            if (!trimmed) return true; // Allow empty to continue
            if (trimmed.toLowerCase() === 'exit') return true;
            return true;
          }
        }
      ]);
      
      const trimmedPrompt = prompt.trim();
      
      if (trimmedPrompt.toLowerCase() === 'exit') {
        console.log(chalk.yellow('👋 Goodbye!'));
        break;
      }
      
      if (!trimmedPrompt) {
        continue; // Skip empty input
      }
      
      const spinner = ora('🤖 Thinking...').start();
      const result = await aiClient.chat(trimmedPrompt, model, (toolName, args) => {
        spinner.stop();
        console.log(chalk.cyan(`🔧 Executing: ${toolName}`));
        console.log(chalk.gray(`   Args: ${JSON.stringify(args, null, 2)}`));
        spinner.start();
      }, true); // Interactive mode - maintain context
      
      spinner.stop();
      
      if (result.success) {
        console.log(chalk.green('\n🤖 Assistant:'));
        console.log(result.content);
        console.log();
      } else {
        console.log(chalk.red('\n❌ Error:'), result.error);
        console.log();
      }
    } catch (error) {
      if (error.name === 'ExitPromptError' || error.name === 'ERR_USE_AFTER_CLOSE') {
        console.log(chalk.yellow('\n👋 Goodbye!'));
        break;
      }
      if (!error.message.includes('readline was closed')) {
        console.error(chalk.red('Error:'), error.message);
      }
    }
  }
}

async function defaultMode() {
  try {
    const config = await loadConfig();
    
    if (!config.apiKey) {
      console.log(chalk.red('❌ No API key configured.'));
      console.log(chalk.yellow('Run "codechat config" to set up your configuration.'));
      process.exit(1);
    }

    console.log(chalk.cyan('\n🤖 OpenCode AI Assistant'));
    console.log(chalk.gray('Enter your prompt below and press Enter to start'));
    console.log(chalk.gray('Type "exit" or press Ctrl+C to quit\n'));

    const spinner = ora('Initializing AI client...').start();
    
    try {
      const aiClient = new AIClient(config);
      spinner.stop();
      
      await interactiveMode(aiClient, config);
    } catch (error) {
      spinner.stop();
      console.log(chalk.red('❌ Failed to initialize AI client:'), error.message);
      process.exit(1);
    }
  } catch (error) {
    console.error(chalk.red('Error:'), error.message);
    process.exit(1);
  }
}

if (process.argv.length === 2) {
  defaultMode().catch(console.error);
} else {
  program.parse();
}