#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import boxen from 'boxen';
import { 
  loadConfig, 
  setupConfig, 
  listModels, 
  addModel, 
  removeModel,
  getConfigPath 
} from './lib/config.js';
import { AIClient } from './lib/ai.js';
import { VisualUI } from './lib/ui.js';

const program = new Command();
const ui = new VisualUI();

program
  .name('codechat')
  .description('AI-powered coding assistant CLI tool')
  .version('1.0.0');

program
  .command('config')
  .description('Configure OpenCode CLI settings')
  .action(async () => {
    try {
      ui.clearScreen();
      ui.showHeader();
      await setupConfig();
    } catch (error) {
      ui.showError('Configuration Error', error.message);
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
        ui.showError('No API Key', 'Please run "codechat config" to set up your configuration.');
        process.exit(1);
      }

      const spinner = ui.createSpinner('Initializing AI client...');
      spinner.start();
      
      try {
        const aiClient = new AIClient(config);
        spinner.stop();
        
        if (options.interactive) {
          await interactiveMode(aiClient, config, options.model);
        } else if (options.stream) {
          const result = await aiClient.streamChat(prompt, options.model);
          if (!result.success) {
            ui.showError('AI Error', result.error);
            process.exit(1);
          }
          console.log();
        } else {
          const spinner = ui.createSpinner('🤖 Processing your request...');
          spinner.start();
          const result = await aiClient.chat(prompt, options.model, (toolName, args) => {
            spinner.stop();
            ui.showToolExecution(toolName, args);
            spinner.start();
          });
          
          spinner.stop();
          
          if (result.success) {
            ui.showAIResponse(result.content);
            
            if (result.usage) {
              ui.showTokenUsage(result.usage);
            }
          } else {
            ui.showError('AI Error', result.error);
            process.exit(1);
          }
        }
      } catch (error) {
        spinner.stop();
        ui.showError('Client Error', 'Failed to initialize AI client: ' + error.message);
        process.exit(1);
      }
    } catch (error) {
      ui.showError('Error', error.message);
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
      ui.clearScreen();
      ui.showHeader();
      
      if (options.add) {
        await addModel(options.add);
      } else if (options.remove) {
        await removeModel(options.remove);
      } else {
        const config = await loadConfig();
        ui.showModelsList(config.savedModels, config.model);
      }
    } catch (error) {
      ui.showError('Error', error.message);
      process.exit(1);
    }
  });

program
  .command('test')
  .description('Test the API connection')
  .action(async () => {
    try {
      ui.clearScreen();
      ui.showHeader();
      
      const config = await loadConfig();
      
      if (!config.apiKey) {
        ui.showError('No API Key', 'Please run "codechat config" to set up your configuration.');
        process.exit(1);
      }

      const spinner = ui.createSpinner('Testing API connection...');
      spinner.start();
      
      try {
        const aiClient = new AIClient(config);
        const result = await aiClient.testConnection();
        
        spinner.stop();
        
        if (result.success) {
          ui.showSuccess('Connection Successful', `Model: ${result.model}\nResponse: ${result.response}`);
        } else {
          ui.showError('Connection Failed', result.error);
          process.exit(1);
        }
      } catch (error) {
        spinner.stop();
        ui.showError('Connection Test Failed', error.message);
        process.exit(1);
      }
    } catch (error) {
      ui.showError('Error', error.message);
      process.exit(1);
    }
  });

program
  .command('glob <pattern>')
  .description('Find files using glob patterns')
  .option('-i, --ignore <patterns...>', 'Patterns to ignore')
  .option('-d, --dot', 'Include dot files')
  .option('-a, --absolute', 'Show absolute paths')
  .action(async (pattern, options) => {
    try {
      ui.clearScreen();
      ui.showHeader();
      
      const { globFiles } = await import('./lib/tools.js');
      
      const globOptions = {
        ignore: options.ignore || [],
        dot: options.dot || false,
        absolute: options.absolute || false
      };
      
      const spinner = ui.createSpinner('🔍 Searching files...');
      spinner.start();
      
      const result = await globFiles(pattern, globOptions);
      
      spinner.stop();
      
      if (result.success) {
        const filesBox = boxen(
          ui.colors.primary(`📁 Found ${result.total} files matching: ${pattern}`) + '\n\n' +
          result.files.map(file => {
            const icon = file.type === 'directory' ? '📁' : '📄';
            const size = file.size ? ` (${ui.formatFileSize(file.size)})` : '';
            return `${icon} ${file.relativePath}${size}`;
          }).join('\n').slice(0, 1000),
          {
            padding: 1,
            margin: { top: 0, bottom: 1, left: 2, right: 2 },
            borderStyle: 'round',
            borderColor: 'cyan',
            backgroundColor: '#083344'
          }
        );
        
        console.log(filesBox);
      } else {
        ui.showError('Glob Error', result.error);
      }
    } catch (error) {
      ui.showError('Error', error.message);
      process.exit(1);
    }
  });

program
  .command('search <pattern> <search>')
  .description('Search for text in files matching glob pattern')
  .option('-i, --ignore <patterns...>', 'Patterns to ignore')
  .option('-c, --case-sensitive', 'Case sensitive search')
  .option('-m, --max-results <number>', 'Maximum results to return', '100')
  .action(async (pattern, search, options) => {
    try {
      ui.clearScreen();
      ui.showHeader();
      
      const { globSearch } = await import('./lib/tools.js');
      
      const searchOptions = {
        ignore: options.ignore || [],
        caseSensitive: options.caseSensitive || false,
        maxResults: parseInt(options.maxResults) || 100
      };
      
      const spinner = ui.createSpinner('🔍 Searching files...');
      spinner.start();
      
      const result = await globSearch(pattern, search, searchOptions);
      
      spinner.stop();
      
      if (result.success) {
        let searchContent = ui.colors.primary(`🔍 Found ${result.totalMatches} matches in ${result.results.length} files`) + '\n\n';
        
        result.results.forEach(file => {
          searchContent += ui.colors.accent(`📄 ${file.file}`) + ` (${file.matches} matches)\n`;
          file.lines.forEach(line => {
            searchContent += ui.colors.muted(`  Line ${line.lineNumber}: `) + ui.colors.text(line.line) + '\n';
          });
          searchContent += '\n';
        });
        
        const searchBox = boxen(
          searchContent,
          {
            padding: 1,
            margin: { top: 0, bottom: 1, left: 2, right: 2 },
            borderStyle: 'round',
            borderColor: 'cyan',
            backgroundColor: '#083344'
          }
        );
        
        console.log(searchBox);
      } else {
        ui.showError('Search Error', result.error);
      }
    } catch (error) {
      ui.showError('Error', error.message);
      process.exit(1);
    }
  });

program
  .command('analyze [patterns...]')
  .description('Analyze project structure and statistics')
  .option('-i, --ignore <patterns...>', 'Patterns to ignore')
  .action(async (patterns, options) => {
    try {
      ui.clearScreen();
      ui.showHeader();
      
      const { analyzeProject } = await import('./lib/tools.js');
      
      const analyzeOptions = {
        ignore: options.ignore || ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.git/**'],
        includeStats: true
      };
      
      const spinner = ui.createSpinner('📊 Analyzing project...');
      spinner.start();
      
      const result = await analyzeProject(patterns.length > 0 ? patterns : ['**/*'], analyzeOptions);
      
      spinner.stop();
      
      if (result.success) {
        const { stats } = result;
        
        let analysisContent = ui.colors.primary('📊 Project Analysis') + '\n\n';
        analysisContent += ui.colors.text(`Total Files: ${stats.totalFiles}`) + '\n';
        analysisContent += ui.colors.text(`Total Size: ${ui.formatFileSize(stats.totalSize)}`) + '\n\n';
        
        analysisContent += ui.colors.primary('📝 File Types:') + '\n';
        Object.entries(stats.extensions)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 10)
          .forEach(([ext, count]) => {
            analysisContent += ui.colors.text(`  ${ext || 'no-ext'}: ${count} files`) + '\n';
          });
        
        analysisContent += '\n' + ui.colors.primary('💻 Languages:') + '\n';
        Object.entries(stats.languages)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 10)
          .forEach(([lang, count]) => {
            analysisContent += ui.colors.text(`  ${lang}: ${count} files`) + '\n';
          });
        
        const analysisBox = boxen(
          analysisContent,
          {
            padding: 1,
            margin: { top: 0, bottom: 1, left: 2, right: 2 },
            borderStyle: 'round',
            borderColor: 'cyan',
            backgroundColor: '#083344'
          }
        );
        
        console.log(analysisBox);
      } else {
        ui.showError('Analysis Error', result.error);
      }
    } catch (error) {
      ui.showError('Error', error.message);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show current configuration status')
  .action(async () => {
    try {
      ui.clearScreen();
      ui.showHeader();
      
      const config = await loadConfig();
      
      const items = [
        {
          status: 'info',
          label: 'Config File',
          value: getConfigPath()
        },
        {
          status: 'success',
          label: 'Base URL',
          value: config.baseUrl
        }
      ];

      ui.showConfigStatus(config);
      
      if (config.apiKey) {
        const spinner = ui.createSpinner('Testing connection...');
        spinner.start();
        
        try {
          const aiClient = new AIClient(config);
          const result = await aiClient.testConnection();
          
          spinner.stop();
          
          if (result.success) {
            ui.showSuccess('Connection Status', 'API connection is working properly');
          } else {
            ui.showError('Connection Failed', result.error);
          }
        } catch (error) {
          spinner.stop();
          ui.showError('Connection Error', error.message);
        }
      } else {
        ui.showError('No API Key', 'Please run "codechat config" to set up your configuration.');
      }
    } catch (error) {
      ui.showError('Error', error.message);
      process.exit(1);
    }
  });

async function interactiveMode(aiClient, config, model = null) {
  ui.clearScreen();
  ui.showHeader();
  
  while (true) {
    try {
      ui.showProfessionalPrompt();
      
      const { prompt } = await inquirer.prompt([
        {
          type: 'input',
          name: 'prompt',
          message: ui.getInputPrompt(),
          validate: (input) => {
            if (!input.trim()) return 'Please enter a prompt';
            return true;
          }
        }
      ]);
      
      if (!prompt.trim()) {
        continue;
      }
      
      if (prompt.toLowerCase() === 'exit') {
        ui.showGoodbye();
        break;
      }
      
      const spinner = ui.createSpinner('🤖 Processing your request...');
      spinner.start();
      const result = await aiClient.chat(prompt, model, (toolName, args) => {
        spinner.stop();
        ui.showToolExecution(toolName, args);
        spinner.start();
      });
      
      spinner.stop();
      
      if (result.success) {
        ui.showAIResponse(result.content);
        
        if (result.usage) {
          ui.showTokenUsage(result.usage);
        }
        
        ui.showInteractionDivider();
      } else {
        ui.showError('AI Error', result.error);
        ui.showInteractionDivider();
      }
    } catch (error) {
      if (error.name === 'ExitPromptError') {
        ui.showGoodbye();
        break;
      }
      ui.showError('Error', error.message);
    }
  }
}

async function defaultMode() {
  try {
    const config = await loadConfig();
    
    if (!config.apiKey) {
      ui.clearScreen();
      ui.showHeader();
      ui.showError('No API Key', 'Please run "codechat config" to set up your configuration.');
      process.exit(1);
    }

    const spinner = ui.createSpinner('Initializing AI client...');
    spinner.start();
    
    try {
      const aiClient = new AIClient(config);
      spinner.stop();
      
      await interactiveMode(aiClient, config);
    } catch (error) {
      spinner.stop();
      ui.showError('Client Error', 'Failed to initialize AI client: ' + error.message);
      process.exit(1);
    }
  } catch (error) {
    ui.showError('Error', error.message);
    process.exit(1);
  }
}

if (process.argv.length === 2) {
  defaultMode().catch(console.error);
} else {
  program.parse();
}