import { expect, test } from '@playwright/test';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { captureCompare, type CompareManifest } from '../projects/clay-app/cli/capture.ts';
import { parseOpenArgs, type OpenOptions } from '../projects/clay-app/cli/server.ts';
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

// B-003-T02: a run that fails during the capture or while renaming leaves no new- files and no server on its port.
test.describe('compare cleans up after a failed run', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clay-compare-fail-'));
  const port = 4314;
  const url = `http://127.0.0.1:${port}/?size=390`;
  const closed = (s: Server) =>
    new Promise<void>((done) => (s.closeAllConnections(), s.close(() => done())));
  const portFree = () =>
    new Promise<boolean>((done) => {
      const probe = createServer();
      probe.once('error', () => done(false));
      probe.listen(port, '127.0.0.1', () => probe.close(() => done(true)));
    });
  const fresh = () => readdirSync(dir).filter((f) => f.startsWith('new-'));
  let options: OpenOptions;
  test.beforeAll(async () => {
    const r = parseOpenArgs([
      join(import.meta.dirname, '..', 'examples/pages/relay-status.page.json'),
      '--port',
      String(port),
      '--sizes',
      '1440',
    ]);
    if (!r.ok) throw new Error(r.error);
    options = r.options;
    await closed(await captureCompare(ROOT, options, url, dir));
  });
  test.afterAll(() => rmSync(dir, { recursive: true }));

  test('mid-capture: the built page cannot be reached', async () => {
    const files = readdirSync(dir).sort();
    await expect(captureCompare(ROOT, options, 'http://127.0.0.1:9/', dir)).rejects.toThrow();
    expect(fresh()).toEqual([]);
    expect(readdirSync(dir).sort()).toEqual(files);
    expect(await portFree()).toBe(true);
  });

  test('while renaming: the last after cannot become before', async () => {
    mkdirSync(join(dir, 'before-1440.png', 'blocked'), { recursive: true });
    await expect(captureCompare(ROOT, options, url, dir)).rejects.toThrow();
    expect(fresh()).toEqual([]);
    expect(await portFree()).toBe(true);
  });

  test('partway through renaming: the renames already done are undone, and the next run succeeds', async () => {
    rmSync(join(dir, 'before-1440.png'), { recursive: true });
    writeFileSync(join(dir, 'before-1440.png'), 'the screenshot before');
    rmSync(join(dir, 'mock-1440.png'));
    mkdirSync(join(dir, 'mock-1440.png', 'blocked'), { recursive: true });
    const files = readdirSync(dir).sort();
    const manifest = readFileSync(join(dir, 'compare.json'), 'utf8');
    await expect(captureCompare(ROOT, options, url, dir)).rejects.toThrow();
    expect(readdirSync(dir).sort()).toEqual(files);
    expect(readFileSync(join(dir, 'compare.json'), 'utf8')).toBe(manifest);
    expect(readFileSync(join(dir, 'before-1440.png'), 'utf8')).toBe('the screenshot before');
    expect(await portFree()).toBe(true);
    rmSync(join(dir, 'mock-1440.png'), { recursive: true });
    await closed(await captureCompare(ROOT, options, url, dir));
  });

  test('replaces compare.json by a rename, never rewriting it in place', async () => {
    const inode = statSync(join(dir, 'compare.json')).ino;
    await closed(await captureCompare(ROOT, options, url, dir));
    expect(statSync(join(dir, 'compare.json')).ino).not.toBe(inode);
    expect(readdirSync(dir).filter((f) => /^(new|old)-/.test(f))).toEqual([]);
  });

  test('a manifest naming an after file the folder lacks: the run succeeds without a before', async () => {
    rmSync(join(dir, 'after-1440.png'));
    await closed(await captureCompare(ROOT, options, url, dir));
    const m = JSON.parse(readFileSync(join(dir, 'compare.json'), 'utf8')) as CompareManifest;
    expect(m.sizes[0]!.before).toBeNull();
    for (const s of m.sizes)
      for (const shot of [s.mock, s.after, s.before])
        if (shot) expect(statSync(join(dir, shot.file)).isFile()).toBe(true);
  });
});
