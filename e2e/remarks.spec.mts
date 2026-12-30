import { expect, test } from '@playwright/test';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serveMock } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, axeRoutes } from '../tools/axe-routes.mjs';
import { closed } from './closed.mts';

// F-024-T02: the owner writes a remark on a part of an open mock, by keyboard, at 1440 and 390 px. On a copy of the
// example: a remark is written beside the mock.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const PORT = 4326;
const base = `http://127.0.0.1:${PORT}`;
let folder: string;
let saved: string;
let server: Server;

test.beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), 'clay-remarks-e2e-'));
  const file = join(folder, 'relay-status.page.json');
  saved = join(folder, 'relay-status.page.remarks.json');
  copyFileSync(
    join(import.meta.dirname, '..', 'examples', 'pages', 'relay-status.page.json'),
    file,
  );
  server = await serveMock(ROOT, {
    file,
    port: PORT,
    theme: 'base',
    mode: 'light',
    sizes: [1440, 390],
  });
});
test.afterEach(async () => {
  await closed(server);
  rmSync(folder, { recursive: true, force: true });
});

for (const width of [1440, 390]) {
  test(`a remark by keyboard at ${width} px, axe clean @axe`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base);
    const card = page.getByRole('region', { name: 'Remarks' });
    const part = card.getByLabel('Part');
    const words = card.getByLabel('Remark', { exact: true });
    const add = card.getByRole('button', { name: 'Add remark' });
    await expect(card.getByRole('status')).toHaveText('No remarks yet.');

    // Nothing is picked for the owner, and pressing the button says what is missing.
    await expect(part.locator('option:checked')).toHaveText('Pick a part');
    await part.focus();
    await page.keyboard.press('Tab');
    await expect(words).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(add).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(card.getByText('Pick the part first.')).toBeVisible();
    await expect(card.getByText('Write the remark first.')).toBeVisible();

    await part.focus();
    await page.keyboard.type('relays');
    await expect(part).toHaveValue('relays');
    await page.keyboard.press('Tab');
    await page.keyboard.type('Show the queue as a bar.');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(card.getByRole('status')).toHaveText('1 remark.');
    await expect(card.getByRole('listitem')).toContainText('Show the queue as a bar.');
    await expect(add).toBeFocused();
    await expect(words).toHaveValue('');
    const file = JSON.parse(readFileSync(saved, 'utf8')) as { remarks: { part: string }[] };
    expect(file.remarks.map((r) => r.part)).toEqual(['relays']);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const results = await axeRoutes(['/'], {
      open: async () => {
        await page.reload();
        await expect(card.getByRole('listitem')).toHaveCount(1);
        await add.click();
        await expect(card.getByText('Pick the part first.')).toBeVisible();
      },
      evaluate: (x: string) => page.evaluate(x),
    });
    const { failed, text } = axeReport(results);
    expect(failed, text).toBe(false);
  });
}

test('a remarks file that cannot be read is said, not hidden', async ({ page }) => {
  writeFileSync(saved, '{ half');
  await page.goto(base);
  await expect(page.getByText(/relay-status\.page\.remarks\.json cannot be read/)).toBeVisible();
});
