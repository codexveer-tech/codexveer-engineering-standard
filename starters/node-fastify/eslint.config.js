import js from '@eslint/js';
import globals from 'globals';
import importPlugin from 'eslint-plugin-import';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    plugins: { import: importPlugin },
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.node,
    },
    settings: {
      'import/resolver': {
        typescript: { alwaysTryTypes: true },
        node: { extensions: ['.js', '.ts'] },
      },
    },
    rules: {
      'import/no-cycle': 'error',
      'import/no-restricted-paths': [
        'error',
        {
          basePath: process.cwd(),
          zones: [
            {
              target: './src/db',
              from: './src/features',
              message: 'Database client/schema code must not import backend features.',
            },
            {
              target: './src/shared',
              from: './src/features',
              message: 'Shared primitives must not import backend features.',
            },
            {
              target: './src/features/auth',
              from: './src/features/tasks',
              message:
                'Features must not import another feature; use an application/read-model boundary.',
            },
            {
              target: './src/features/tasks',
              from: './src/features/auth',
              message:
                'Features must not import another feature; use an application/read-model boundary.',
            },
            {
              target: './src/features',
              from: './src/app',
              message: 'Feature code must not depend on the application composition root.',
            },
            {
              target: './src/features',
              from: './src/config',
              message: 'Feature code must not import process configuration directly.',
            },
          ],
        },
      ],
    },
  },
);
