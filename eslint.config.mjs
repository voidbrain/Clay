// @ts-check
// Harness ESLint config for Angular (flat config, angular-eslint + typescript-eslint + prettier).
// Merge into an existing config rather than replacing it; keep project rules that do not contradict AGENTS.md.
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angularEslint from 'angular-eslint';
import prettierConfig from 'eslint-config-prettier';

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
      // Copied harness tools stay byte-identical with the template (.harness.json, copied).
      'tools/archive-recap.mjs',
      'tools/axe-routes.mjs',
      'tools/backlog-dependencies.mjs',
      'tools/backlog-queue.mjs',
      'tools/behaviour.mjs',
      'tools/browser-coverage.mjs',
      'tools/check-audits.mjs',
      'tools/check-backlog.mjs',
      'tools/check-conflict-markers.mjs',
      'tools/check-conventions.mjs',
      'tools/check-freshness.mjs',
      'tools/check-harness.mjs',
      'tools/check-pr-record.mjs',
      'tools/check-private.mjs',
      'tools/check-photos.mjs', // this project's own script, a plain Node tool like them
      'tools/ci-commands.mjs',
      'tools/convention-imports.mjs',
      'tools/check-rules.mjs',
      'tools/check-source-sizes.mjs',
      'tools/check-tooling.mjs',
      'tools/ci-status.mjs',
      'tools/code-map.mjs',
      'tools/coverage-table.mjs',
      'tools/dependency-audit.mjs',
      'tools/friction.mjs',
      'tools/guard.mjs',
      'tools/impact-map.mjs',
      'tools/install-deps.mjs',
      'tools/lcov-summary.mjs',
      'tools/maintenance.mjs',
      'tools/mcp.mjs',
      'tools/merge-backlog.mjs',
      'tools/merge-when-green.mjs',
      'tools/new.mjs',
      'tools/overlap.mjs',
      'tools/passed-tree.mjs',
      'tools/quiet-reporter.mjs',
      'tools/reconcile-draft.mjs',
      'tools/reconcile-preview.mjs',
      'tools/rule-load.mjs',
      'tools/task-claims.mjs',
      'tools/test-timing-reporter.mjs',
      'tools/usage-launch.mjs',
      'tools/verification.mjs',
      'tools/work-items.mjs',
      'tools/work-usage.mjs',
      'tools/worktree-sweep.mjs',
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
