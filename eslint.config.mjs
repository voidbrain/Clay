// @ts-check
// Harness ESLint config for Angular (flat config, angular-eslint + typescript-eslint + prettier).
// Merge into an existing config rather than replacing it; keep project rules that do not contradict AGENTS.md.
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angularEslint from 'angular-eslint';
import prettierConfig from 'eslint-config-prettier';
import { readFileSync } from 'node:fs';

const COPIED_TOOLS = Object.keys(
  JSON.parse(readFileSync(`${import.meta.dirname}/.harness.json`, 'utf8')).copied,
).filter((file) => file.endsWith('.mjs'));

// The framework-free folders (conventions.pureDirs in .harness.json): none yet.
const PURE_GLOBS = ['projects/clay/src/spec/**/*.ts'];

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.angular/**',
      // where CI checks the harness template out
      '.harness/**',
      'playwright-report/**',
      'test-results/**',
      'coverage/**',
      'tools/check-photos.mjs', // this project's own script, a plain Node tool like them
      // Copied harness tools stay byte-identical with the template: the list is .harness.json's own.
      ...COPIED_TOOLS,
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...angularEslint.configs.tsRecommended,
  {
    files: ['**/*.ts'],
    rules: {
      // OnPush and standalone are the defaults in Angular v22: do not require them explicitly (AGENTS.md).
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/no-input-rename': 'error',
      '@angular-eslint/prefer-inject': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  ...(PURE_GLOBS.length
    ? [
        {
          // The framework-free layer stays plain TypeScript, so it is testable without Angular.
          files: PURE_GLOBS,
          rules: {
            'no-restricted-imports': [
              'error',
              {
                patterns: [
                  { group: ['@angular/*'], message: 'This layer must stay framework-free.' },
                ],
              },
            ],
          },
        },
      ]
    : []),
  {
    files: ['**/*.html'],
    extends: [
      ...angularEslint.configs.templateRecommended,
      ...angularEslint.configs.templateAccessibility,
    ],
    rules: {},
  },
  prettierConfig,
);
