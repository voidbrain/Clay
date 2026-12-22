import { expect, test, type Page } from '@playwright/test';
import type { Server } from 'node:http';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { serveMock } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, axeRoutes } from '../tools/axe-routes.mjs';

// F-004-T03: the Claude prompt on the example page, with an invented change; no agent runs.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const FILE = join(import.meta.dirname, '..', 'examples/pages/relay-status.page.json');
const PORT = 4318;
const BASE = `http://127.0.0.1:${PORT}`;

test.describe('the Claude prompt', () => {
  let server: Server;
  test.beforeAll(async () => {
    server = await serveMock(ROOT, {
      file: FILE,
      port: PORT,
      theme: 'base',
      mode: 'light',
      sizes: [1440],
    });
  });
  test.afterAll(() => new Promise<void>((done) => server.close(() => done())));

  /** Opens the example, asks for a change and waits for it. */
  const ask = async (page: Page) => {
    await page.goto(`${BASE}/?agent`);
    await page.getByLabel('Task for the agent').fill('Show one relay down');
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(page.locator('bx-proposal-card')).toContainText('2 relays up');
  };
  const mock = (page: Page) => page.getByRole('region', { name: 'The mock now' });

  test('approve and reject by keyboard; the file on disk is never written', async ({ page }) => {
    const before = readFileSync(FILE, 'utf8');
    await ask(page);
    await expect(mock(page)).toContainText('3 relays up');
    await page.getByLabel('Reject').focus();
    await page.keyboard.press('Space');
    // a disabled button takes no key press, and the card enables it a moment after the choice
    await expect(page.getByRole('button', { name: 'Send answer' })).toBeEnabled();
    await page.getByRole('button', { name: 'Send answer' }).press('Enter');
    await expect(page.locator('bx-proposal-card')).toHaveCount(0);
    await expect(mock(page)).toContainText('3 relays up');

    await ask(page);
    await page.getByLabel('Approve').check();
    await page.getByRole('button', { name: 'Send answer' }).click();
    await expect(mock(page)).toContainText('2 relays up');
    expect(readFileSync(FILE, 'utf8')).toBe(before);
  });

  for (const width of [1440, 390])
    test(`the change fits ${width} px and passes axe @axe`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const results = await axeRoutes(['/?agent'], {
        open: () => ask(page),
        evaluate: (x: string) => page.evaluate(x),
      });
      const { failed, text } = axeReport(results);
      expect(failed, text).toBe(false);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide).toBeLessThanOrEqual(width);
    });
});
