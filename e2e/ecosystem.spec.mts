import { expect, test } from '@playwright/test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseBoardFile, serializeBoardFile } from '../projects/clay/src/spec/board.ts';
import { solutionBoard } from '../projects/clay-app/cli/seed.ts';
import { serveMock } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, axeRoutes } from '../tools/axe-routes.mjs';

// F-002-T05: a board seeded from an invented solution opens in clay:open with its project cards, is axe clean, and an
// edit the owner makes on the surface is written back to the file.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const PORT = 4508;
const BASE = `http://127.0.0.1:${PORT}`;
const SOLUTION = JSON.stringify({
  id: 'hub',
  emoji: '🛰️',
  label: 'Hub',
  repositories: [
    { id: 'relay', emoji: '📡', label: 'Relay' },
    { id: 'mesh', emoji: '🕸️', label: 'Mesh' },
  ],
});
let folder: string;
let file: string;
let server: Server;

test.beforeAll(async () => {
  folder = mkdtempSync(join(tmpdir(), 'clay-ecosystem-'));
  file = join(folder, 'ecosystem.board.json');
  const r = solutionBoard(SOLUTION, 'ecosystem', 'Ecosystem');
  if (!r.ok) throw new Error(r.errors.join());
  writeFileSync(file, serializeBoardFile(r.file));
  server = await serveMock(ROOT, {
    file,
    theme: 'simple',
    mode: 'light',
    sizes: [1440],
    port: PORT,
  });
});
test.afterAll(async () => {
  await new Promise<void>((done) => server.close(() => done()));
  rmSync(folder, { recursive: true, force: true });
});

test('the seeded board shows a project card per repository and saves an edit', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE}/?size=1440`);
  for (const id of ['hub', 'relay', 'mesh'])
    await expect(page.locator(`[data-board-id="${id}"]`)).toBeVisible();
  await page.locator('[data-board-id="relay"]').focus();
  await page.keyboard.press('ArrowDown');
  await expect
    .poll(() => {
      const r = parseBoardFile(readFileSync(file, 'utf8'));
      return r.ok ? r.file.items.find((i) => i.id === 'relay')!.y : null;
    })
    .toBeGreaterThan(0);
});

test('one axe pass per route @axe', async ({ page }) => {
  const results = await axeRoutes(['/', '/?size=1440'], {
    open: async (route: string) => {
      await page.setViewportSize({ width: 1600, height: 900 });
      await page.goto(BASE + route);
      await expect(page.locator('main').first()).toBeVisible();
    },
    evaluate: (x: string) => page.evaluate(x),
  });
  const { failed, text } = axeReport(results);
  expect(failed, text).toBe(false);
});
