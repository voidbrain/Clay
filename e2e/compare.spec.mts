import { expect, test } from '@playwright/test';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { captureCompare, type CompareManifest } from '../projects/clay-app/cli/capture.ts';
import { parseOpenArgs } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, axeRoutes } from '../tools/axe-routes.mjs';

// F-001-T04: screenshots of the mock and of a built page (here the mock frame itself, an invented page), taken twice
// as before and after a build, then the compare view on Bricks' bx-mock-compare.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const PORT = 4313;
const BASE = `http://127.0.0.1:${PORT}`;
const SIZES = [1440, 390];

test.describe('compare with the built page', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clay-compare-'));
  let server: Server;
  // B-003: a run that fails (here the port is still taken by the first run) leaves the folder as it was.
  let failed: {
    error: string;
    before: string;
    after: string;
    files: string[];
    filesAfter: string[];
  };
  test.beforeAll(async () => {
    const r = parseOpenArgs([
      join(import.meta.dirname, '..', 'examples/pages/relay-status.page.json'),
      '--port',
      String(PORT),
      '--sizes',
      SIZES.join(','),
    ]);
    if (!r.ok) throw new Error(r.error);
    const url = `${BASE}/?size=390`;
    const first = await captureCompare(ROOT, r.options, url, dir);
    const manifest = () => readFileSync(join(dir, 'compare.json'), 'utf8');
    const before = manifest();
    const files = readdirSync(dir).sort();
    const error = await captureCompare(ROOT, r.options, url, dir).then(
      () => 'no error',
      (e: Error) => e.message,
    );
    failed = { error, before, after: manifest(), files, filesAfter: readdirSync(dir).sort() };
    await new Promise<void>((done) => (first.closeAllConnections(), first.close(() => done())));
    server = await captureCompare(ROOT, r.options, url, dir);
  });
  test.afterAll(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(dir, { recursive: true });
  });

  test('leaves the folder as it was when a run fails, and the next run succeeds (B-003)', () => {
    expect(failed.error).toMatch(/EADDRINUSE/);
    expect(failed.after).toBe(failed.before);
    expect(failed.filesAfter).toEqual(failed.files);
    expect(failed.files).toContain('after-1440.png');
  });

  test('keeps the first screenshot as before the build', () => {
    const m = JSON.parse(readFileSync(join(dir, 'compare.json'), 'utf8')) as CompareManifest;
    expect(m.sizes.map((s) => s.width)).toEqual(SIZES);
    for (const s of m.sizes) expect(s.before?.file).toBe(`before-${s.width}.png`);
  });

  test('shows the mock with the page after and before the build, beside or over', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto(`${BASE}/?compare`);
    await expect(page.locator('bx-card')).toHaveCount(SIZES.length);
    const views = page.locator('bx-mock-compare');
    await expect(views).toHaveCount(SIZES.length * 2);
    for (const img of await page.locator('bx-mock-compare img').all())
      await expect(img).toHaveJSProperty('complete', true);
    const first = views.first();
    await first.getByRole('button', { name: 'Over' }).click();
    const fade = first.getByRole('slider', { name: 'Screenshot' });
    await fade.fill('80');
    await expect(first.locator('figcaption')).toContainText('80 % over');
    await expect(first.locator('img').nth(1)).toHaveCSS('opacity', '0.8');
  });

  test('one axe pass @axe', async ({ page }) => {
    const results = await axeRoutes(['/?compare'], {
      open: async (route: string) => {
        await page.setViewportSize({ width: 1600, height: 900 });
        await page.goto(BASE + route);
        await expect(page.locator('bx-mock-compare').first()).toBeVisible();
      },
      evaluate: (x: string) => page.evaluate(x),
    });
    const { failed, text } = axeReport(results);
    expect(failed, text).toBe(false);
  });
});
