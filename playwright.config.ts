import { defineConfig, devices } from '@playwright/test';

// Browser suite (F-001-T05): the built clay-app (npm run build:app first) opening Clay's examples, one axe pass per
// route. Each test file starts its own server on the file it opens.
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env['CI'],
  reporter: process.env['CI'] ? 'line' : 'list',
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
