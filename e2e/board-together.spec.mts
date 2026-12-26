import { expect, test, type Page } from '@playwright/test';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FIRST_PAGE, serveMock } from '../projects/clay-app/cli/server.ts';
import { BoardFolder } from '../projects/clay-mcp/src/server.ts';

// An open board edited from two places at once (B-005-T01): two size frames, or the page and the agent's edit_board.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const PORT = 4330;
let folder: string;
let file: string;
let server: Server;

interface Item {
  id: string;
  x: number;
  y: number;
  label: string;
}
const items = () => (JSON.parse(readFileSync(file, 'utf8')) as { items: Item[] }).items;
const item = (id: string) => items().find((i) => i.id === id);

/** An item of the board in the frame of one size, by its place in the page. */
const inFrame = (page: Page, frame: number, id: string) =>
  page.frameLocator('iframe').nth(frame).locator(`[data-board-id="${id}"]`);

test.beforeAll(async () => {
  folder = mkdtempSync(join(tmpdir(), 'clay-together-'));
  file = join(folder, 'relay-mesh.board.json');
  server = await serveMock(ROOT, { ...FIRST_PAGE, port: PORT, file });
});
test.beforeEach(async ({ page }) => {
  copyFileSync('examples/boards/relay-mesh.board.json', file);
  await page.goto(`http://127.0.0.1:${PORT}`);
  for (const frame of [0, 1]) await expect(inFrame(page, frame, 'north')).toBeVisible();
});
test.afterAll(async () => {
  server.closeAllConnections();
  await new Promise<void>((done) => server.close(() => done()));
  rmSync(folder, { recursive: true, force: true });
});

test('keeps an edit made in each of two size frames', async ({ page }) => {
  await inFrame(page, 0, 'north').press('ArrowRight');
  await expect.poll(() => item('north')!.x).toBe(50);
  await inFrame(page, 1, 'todo').press('ArrowDown');
  await expect.poll(() => item('todo')!.y).toBe(290);
  expect(item('north')!.x).toBe(50);
});

test('keeps an edit in the page and one by edit_board', async ({ page }) => {
  new BoardFolder(folder).edit('relay-mesh', [{ op: 'label', id: 'south', label: 'By the agent' }]);
  await inFrame(page, 0, 'north').press('ArrowRight');
  await expect.poll(() => item('north')!.x).toBe(50);
  expect(item('south')!.label).toBe('By the agent');
});

test('refuses an edit of an item that is gone and shows the file as saved', async ({ page }) => {
  const board = JSON.parse(readFileSync(file, 'utf8')) as { items: Item[] };
  board.items = board.items.filter((i) => i.id !== 'todo');
  writeFileSync(file, JSON.stringify(board));
  await inFrame(page, 0, 'todo').press('ArrowDown');
  const frame = page.frameLocator('iframe').first();
  await expect(frame.getByText(/The edit was not saved: .*no item or link 'todo'/)).toBeVisible();
  await expect(inFrame(page, 0, 'todo')).toHaveCount(0);
  await expect(inFrame(page, 0, 'north')).toBeVisible();
  expect(item('todo')).toBeUndefined();
});
