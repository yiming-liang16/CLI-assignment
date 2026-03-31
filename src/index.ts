#!/usr/bin/env node

import { Command } from 'commander';
import { default as inquirer } from 'inquirer';
import * as fs from 'fs';
import * as path from 'path';

interface CLIOptions {
  name: string;
  language: string;
  inputs: string;
}

interface BoilerplateOptions {
  functionName: string;
  language: string;
  inputs: string[];
}

interface ConfirmationAnswer {
  confirm: boolean;
}

type SupportedLanguage = 'javascript' | 'typescript' | 'python';

const FILE_EXTENSIONS: Record<SupportedLanguage, string> = {
  javascript: 'js',
  typescript: 'ts',
  python: 'py',
};

function generateBoilerplate({ functionName, language, inputs }: BoilerplateOptions): string {
  const args = inputs.join(', ');

  switch (language as SupportedLanguage) {
    case 'javascript':
      return `function ${functionName}(${args}) {
  // TODO: implement logic
}

module.exports = { ${functionName} };
`;
    case 'typescript': {
      const typedArgs = inputs.map((name: string) => `${name}: any`).join(', ');
      return `export function ${functionName}(${typedArgs}): any {
  // TODO: implement logic
}
`;
    }
    case 'python':
      return `def ${functionName}(${args}):
    """TODO: implement logic"""
    pass
`;
    default:
      throw new Error(
        `Unsupported language: ${language}. Use javascript, typescript, or python.`
      );
  }
}

function saveBoilerplate(functionName: string, language: SupportedLanguage, code: string): string {
  const extension = FILE_EXTENSIONS[language];
  const filename = `${functionName}.${extension}`;
  const filepath = path.resolve(process.cwd(), filename);
  fs.writeFileSync(filepath, code, 'utf-8');
  return filepath;
}

async function main(): Promise<void> {
  const program = new Command();

  program
    .name('code-cli')
    .description('Generate boilerplate code for coding challenges')
    .requiredOption('-n, --name <functionName>', 'Function name')
    .requiredOption(
      '-l, --language <language>',
      'Programming language (javascript|typescript|python)'
    )
    .requiredOption('-i, --inputs <inputs>', 'Comma-separated list of function inputs')
    .parse(process.argv);

  const opts = program.opts<CLIOptions>();

  const boilerplateOptions: BoilerplateOptions = {
    functionName: opts.name,
    language: opts.language.toLowerCase(),
    inputs: opts.inputs
      .split(',')
      .map((item: string) => item.trim())
      .filter(Boolean),
  };

  const answers = await inquirer.prompt<ConfirmationAnswer>([
    {
      type: 'confirm',
      name: 'confirm',
      message: `Generate boilerplate code for the function ${boilerplateOptions.functionName} in ${boilerplateOptions.language}?`,
      default: true,
    },
  ]);

  if (!answers.confirm) {
    console.log('Cancelled.');
    process.exit(0);
  }

  const code = generateBoilerplate(boilerplateOptions);
  const filepath = saveBoilerplate(
    boilerplateOptions.functionName,
    boilerplateOptions.language as SupportedLanguage,
    code
  );

  console.log(`\nBoilerplate saved to: ${filepath}\n`);
  console.log('=== Generated Boilerplate ===\n');
  console.log(code);
}

main().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error(`Error: ${error.message}`);
  } else {
    console.error('Unknown error');
  }
  process.exit(1);
});
