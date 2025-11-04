#!/usr/bin/env node

import { AIClient } from './lib/ai.js';
import { loadConfig } from './lib/config.js';
import chalk from 'chalk';
import ora from 'ora';
import readline from 'readline';

async function simpleInteractiveMode() {
  console.log(chalk.cyan('\n🤖 OpenCode AI Assistant (Simple Mode)'));
  console.log(chalk.gray('Type "exit" or press Ctrl+C to quit'));
  console.log(chalk.gray('💡 Paste your text and press Enter to send\n'));

  try {
    const config = await loadConfig();
    
    if (!config.apiKey) {
      console.log(chalk.red('❌ No API key configured.'));
      console.log(chalk.yellow('Run "codechat config" to set up your configuration.'));
      process.exit(1);
    }

    const aiClient = new AIClient(config);
    
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    while (true) {
      try {
        const prompt = await new Promise((resolve, reject) => {
          rl.setPrompt(chalk.blue('You: '));
          rl.prompt();
          
          let input = '';
          
          rl.on('line', (line) => {
            if (input === '') {
              // First line of input
              input = line;
            } else {
              // Additional lines (rare case)
              input += '\n' + line;
            }
            resolve(input.trim());
            rl.removeAllListeners('line');
          });
        });

        if (prompt.toLowerCase() === 'exit') {
          console.log(chalk.yellow('👋 Goodbye!'));
          break;
        }

        if (!prompt) {
          continue;
        }

        const spinner = ora('🤖 Thinking...').start();
        const result = await aiClient.chat(prompt, null, (toolName, args) => {
          spinner.stop();
          console.log(chalk.cyan(`🔧 Executing: ${toolName}`));
          console.log(chalk.gray(`   Args: ${JSON.stringify(args, null, 2)}`));
          spinner.start();
        }, true); // Maintain context
        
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
        if (error.message.includes('readline was closed')) {
          console.log(chalk.yellow('\n👋 Goodbye!'));
          break;
        }
        console.error(chalk.red('Error:'), error.message);
      }
    }

    rl.close();
  } catch (error) {
    console.error(chalk.red('Configuration error:'), error.message);
    process.exit(1);
  }
}

// Export function for use in main CLI
export async function simpleChat() {
  await simpleInteractiveMode();
}