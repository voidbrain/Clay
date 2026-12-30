import { expect, test } from '@playwright/test';
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mockVersion } from '../projects/clay-app/cli/approval.ts';
import { serveMock } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, axeRoutes } from '../tools/axe-routes.mjs';
import { closed } from './closed.mts';

// F-024-T12: the owner approves only the version on the page. On a copy of the example: an approval is written beside it.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const PORT = 4327;
const base = `http://127.0.0.1:${PORT}`;
let folder: string;
let file: string;
let saved: string;
let server: Server;

test.beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), 'clay-approval-e2e-'));
  file = join(folder, 'relay-status.page.json');
  saved = join(folder, 'relay-status.page.approval.json');
  copyFileSync(
    join(import.meta.dirname, '..', 'examples', 'pages', 'relay-status.page.json'),
    file,
  );
  server = await serveMock(ROOT, { file, port: PORT, theme: 'base', mode: 'light', sizes: [390] });
});
test.afterEach(async () => {
  await closed(server);
  rmSync(folder, { recursive: true, force: true });
});

for (const width of [1440, 390]) {
  test(`a mock that changed since it was shown stays refused until a reload, at ${width} px @axe`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base);
    const card = page.getByRole('region', { name: 'Approval' });
    // The refusal's alert is a status too: this is the card's own line.
    const said = card.locator('p[role=status]');
    const approve = card.getByRole('button', { name: 'Approve this version' });
    await expect(approve).toBeVisible();
    writeFileSync(file, readFileSync(file, 'utf8').replace('Relay', 'Relays'));

    await approve.focus();
    for (const press of [1, 2, 3]) {
      const answer = page.waitForResponse((r) => r.request().method() === 'POST');
      await page.keyboard.press('Enter');
      expect((await answer).status(), `press ${press}`).toBe(409);
      await expect(card.getByText(/changed since it was shown/)).toBeVisible();
      await expect(said).toContainText('Not approved');
      await expect(approve).toBeFocused();
      expect(existsSync(saved)).toBe(false);
    }

    // Another window approves the new version: this page still shows the one before.
    const version = mockVersion(readFileSync(file, 'utf8'));
    await page.request.post(`${base}/clay/approval.json`, { data: JSON.stringify({ version }) });
    await approve.click();
    await expect(said).toContainText('Not approved');
    rmSync(saved);

    const results = await axeRoutes(['/'], {
      open: () => Promise.resolve(),
      evaluate: (x: string) => page.evaluate(x),
    });
    const { failed, text } = axeReport(results);
    expect(failed, text).toBe(false);

    await page.reload();
    await approve.click();
    await expect(said).toContainText('Approved by owner');
    expect((JSON.parse(readFileSync(saved, 'utf8')) as { hash: string }).hash).toBe(version);
  });
}
