import { expect, test, type Page } from '@playwright/test';
import type { Server } from 'node:http';
import { join } from 'node:path';
import { serveMock, type OpenOptions } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, axeRoutes } from '../tools/axe-routes.mjs';

const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const EXAMPLES = [
  { file: 'examples/pages/relay-status.page.json', port: 4311, theme: 'base', mode: 'light' },
  { file: 'examples/pages/relay-panel.page.json', port: 4323, theme: 'simple', mode: 'dark' },
  { file: 'examples/boards/relay-mesh.board.json', port: 4312, theme: 'simple', mode: 'dark' },
] as const;
const SIZES = [1440, 390];

/** Opens a route; a frame route (`/?size=<px>`) gets a viewport of its width, as its frame has. */
const opener = (page: Page, base: string) => async (route: string) => {
  const size = Number(new URL(route, base).searchParams.get('size') ?? 1600);
  await page.setViewportSize({ width: size, height: 900 });
  await page.goto(base + route);
  await expect(page.locator('main').first()).toBeVisible();
};

for (const example of EXAMPLES) {
  test.describe(example.file, () => {
    let server: Server;
    const base = `http://127.0.0.1:${example.port}`;
    test.beforeAll(async () => {
      const options: OpenOptions = {
        ...example,
        file: join(import.meta.dirname, '..', example.file),
        sizes: SIZES,
      };
      server = await serveMock(ROOT, options);
    });
    test.afterAll(() => new Promise<void>((done) => server.close(() => done())));

    test('shows the file once per size, in its theme and mode', async ({ page }) => {
      await opener(page, base)('/');
      await expect(page.locator('body')).toHaveAttribute('data-bx-theme', example.theme);
      await expect(page.locator('body')).toHaveAttribute('data-bx-mode', example.mode);
      const frames = page.locator('iframe');
      await expect(frames).toHaveCount(SIZES.length);
      for (const [i, size] of SIZES.entries()) {
        const box = await frames.nth(i).boundingBox();
        expect(Math.round(box!.width)).toBe(size + 2); // the frame's 1 px border on each side
        await expect(
          page
            .frameLocator('iframe')
            .nth(i)
            .locator(example.file.includes('board') ? 'clay-board' : 'clay-spec-renderer'),
        ).toBeVisible();
      }
    });

    test('one axe pass per route @axe', async ({ page }) => {
      const routes = ['/', ...SIZES.map((s) => `/?size=${s}`)];
      const results = await axeRoutes(routes, {
        open: opener(page, base),
        evaluate: (x: string) => page.evaluate(x),
      });
      const { failed, text } = axeReport(results);
      expect(failed, text).toBe(false);
    });
  });
}
