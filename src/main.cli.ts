#!/usr/bin/env node

import 'reflect-metadata';
import { CLIApplication, HelpCommand, ImportCommand, VersionCommand, GenerateCommand } from './cli/index.js';
import { getErrorMessage } from './shared/helpers/common.js';
import chalk from 'chalk';

async function bootstrap(): Promise<void> {
  const cliApplication = new CLIApplication();
  cliApplication.registerCommand([
    new HelpCommand(),
    new VersionCommand(),
    new ImportCommand(),
    new GenerateCommand()
  ]);

  await cliApplication.processCommand(process.argv);
}

try {
  await bootstrap();
} catch (error) {
  console.error(chalk.red(getErrorMessage(error)));
  process.exitCode = 1;
}
