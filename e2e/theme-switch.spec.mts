import { expect, test, type Frame, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { serveMock } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, verdict } from '../tools/axe-routes.mjs';

// F-001-T06: the example spec opened in its brief's theme, then switched live to another; every frame follows the
// switch without a reload, the file is not written, and the page and each frame are axe clean in each theme.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const FILE = join(import.meta.dirname, '..', 'examples', 'pages', 'relay-status.page.json');
const PORT = 4507;
const SIZES = [1440, 390];
const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
// The page's own pass leaves its frames out: each frame gets its own pass.
const RUN = `axe.run({ exclude: [['iframe']] }).then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, targets: v.nodes.map((n) => n.target.join(' ')) })))`;

/**
 * One axe verdict for a page or frame, as it is now (no navigation, so the switched theme stays), once the switch's
 * colour transitions have ended.
 */
async function axe(target: Page | Frame, route: string) {
  await target.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  await target.evaluate(AXE);
  return verdict(route, await target.evaluate(RUN));
}

let server: Server;
test.beforeAll(async () => {
  server = await serveMock(ROOT, {
    file: FILE,
    theme: 'base',
    mode: 'light',
    sizes: SIZES,
    port: PORT,
  });
});
test.afterAll(() => new Promise<void>((done) => server.close(() => done())));

test('the example spec in two themes, live, axe clean in each @axe', async ({ page }) => {
  const before = readFileSync(FILE, 'utf8');
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await expect(page.locator('iframe')).toHaveCount(SIZES.length);
  const frames = () => page.frames().filter((f) => f !== page.mainFrame());
  const results = [];
  for (const [theme, mode] of [
    ['base', 'light'],
    ['simple', 'dark'],
  ] as const) {
    if (theme !== 'base') {
      await page.locator('#clay-theme-theme').selectOption(theme);
      await page.locator('#clay-theme-mode').selectOption(mode);
    }
    await expect(page.locator('body')).toHaveAttribute('data-bx-theme', theme);
    await expect(page.locator('body')).toHaveAttribute('data-bx-mode', mode);
    results.push(await axe(page, `/ in ${theme} ${mode}`));
    for (const [i, frame] of frames().entries()) {
      await expect(frame.locator('clay-spec-renderer')).toBeVisible();
      await expect(frame.locator('body')).toHaveAttribute('data-bx-theme', theme);
      await expect(frame.locator('body')).toHaveAttribute('data-bx-mode', mode);
      results.push(await axe(frame, `frame ${SIZES[i]} in ${theme} ${mode}`));
    }
  }
  const { failed, text } = axeReport(results);
  expect(failed, text).toBe(false);
  expect(readFileSync(FILE, 'utf8')).toBe(before);
});
