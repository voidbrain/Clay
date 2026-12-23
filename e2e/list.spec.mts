import { expect, test } from '@playwright/test';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FIRST_PAGE, serveMock } from '../projects/clay-app/cli/server.ts';
// @ts-expect-error: a plain .mjs harness helper without types
import { axeReport, axeRoutes } from '../tools/axe-routes.mjs';

// The first page (F-022-T01) over an invented solution: list, open, edit, back; then with nothing named.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const PORT = 4316;
const base = `http://127.0.0.1:${PORT}`;
let folder: string;
let settings: string;
let server: Server;

test.beforeAll(async () => {
  folder = mkdtempSync(join(tmpdir(), 'clay-list-'));
  settings = join(folder, 'settings.json');
  const design = join(folder, 'relay', 'docs', 'design', 'F-001');
  mkdirSync(design, { recursive: true });
  copyFileSync('examples/pages/relay-status.page.json', join(design, 'status.page.json'));
  copyFileSync('examples/boards/relay-mesh.board.json', join(design, 'mesh.board.json'));
  writeFileSync(join(design, 'half.page.json'), '{');
  writeFileSync(
    join(folder, 'relay', '.solution.json'),
    JSON.stringify({ label: 'Relay', emoji: '📡', repositories: [] }),
  );
  server = await serveMock(ROOT, { ...FIRST_PAGE, port: PORT, settings });
});
test.beforeEach(() =>
  writeFileSync(settings, JSON.stringify({ solution: join(folder, 'relay', '.solution.json') })),
);
test.afterAll(async () => {
  server.closeAllConnections();
  await new Promise<void>((done) => server.close(() => done()));
  rmSync(folder, { recursive: true, force: true });
});

test('lists the files by project, opens one and comes back', async ({ page }) => {
  await page.goto(base);
  await expect(page.locator('body')).toHaveAttribute('data-bx-theme', 'simple');
  await expect(page.getByRole('row')).toHaveCount(5); // the head, the project and its three files
  await expect(page.getByRole('row', { name: '📡 Relay' })).toBeVisible();
  await expect(page.getByRole('row', { name: /half\.page\.json/ })).toContainText(
    'Cannot be shown: not valid JSON',
  );
  await page.getByRole('link', { name: 'Relay mesh' }).click();
  await expect(page.getByRole('heading', { name: 'mesh.board.json' })).toBeVisible();
  await expect(page.frameLocator('iframe').first().locator('clay-board')).toBeVisible();
  await page.getByRole('link', { name: 'All mocks and boards' }).click();
  await expect(page.getByRole('link', { name: 'Relay status' })).toBeVisible();
});

test('shows every file and its day in a narrow window, without scrolling sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(base);
  await expect(page.getByRole('region', { name: '📡 Relay' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: /half\.page\.json.*not valid JSON/ }),
  ).toBeVisible();
  await expect(page.getByText('Cannot be shown')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('button', { name: /Relay mesh/ }).click();
  await expect(page.getByRole('heading', { name: 'mesh.board.json' })).toBeVisible();
});

test('a mock with a wide table stays as wide as its frame', async ({ page }) => {
  const wide = join(folder, 'relay', 'docs', 'design', 'F-001', 'wide.page.json');
  const cells = Object.fromEntries([...'abcdefgh'].map((id) => [id, 'a long cell of words']));
  writeFileSync(
    wide,
    JSON.stringify({
      version: 1,
      kind: 'page',
      id: 'wide',
      title: 'Wide',
      parts: [
        {
          id: 'table',
          part: 'bx-data-table',
          inputs: {
            label: 'Wide',
            columns: Object.keys(cells).map((id) => ({ id, label: id })),
            rows: [{ id: 'row', cells }],
          },
        },
      ],
    }),
  );
  try {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(base);
    await page.getByRole('button', { name: /^Wide/ }).click();
    const file = new URL(page.url()).searchParams.get('file');
    await page.goto(`${base}/?file=${file}&size=390`);
    await expect(page.locator('table')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  } finally {
    rmSync(wide);
  }
});

test('says so when no folder is named, or one is missing', async ({ page }) => {
  writeFileSync(settings, JSON.stringify({ folders: [join(folder, 'gone')] }));
  await page.goto(base);
  await expect(page.getByText('No mocks or boards yet')).toBeVisible();
  await expect(page.getByText(/gone does not exist/)).toBeVisible();
});

test('one axe pass per width @axe', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const results = await axeRoutes(['/'], {
      open: async (route: string) => {
        await page.goto(base + route);
        await expect(page.getByText('Relay mesh')).toBeVisible();
      },
      evaluate: (x: string) => page.evaluate(x),
    });
    const { failed, text } = axeReport(results);
    expect(failed, `${width} px: ${text}`).toBe(false);
  }
});

test('an open page is a use, and says when Clay has stopped (F-022-T02)', async ({ page }) => {
  const port = PORT + 100;
  const start = () => serveMock(ROOT, { ...FIRST_PAGE, port, settings });
  const stop = async (s: Server) => {
    s.closeAllConnections();
    await new Promise<void>((done) => s.close(() => done()));
  };
  const look = () =>
    page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange')));
  const stopped = page.getByText('Clay has stopped.', { exact: false });
  let own = await start();
  try {
    const pinged = page.waitForResponse((r) => r.url().endsWith('/app/ping') && r.ok());
    await page.goto(`http://127.0.0.1:${port}`);
    await pinged;
    await page.getByRole('link', { name: 'Relay mesh' }).click();
    await expect(page.getByRole('heading', { name: 'mesh.board.json' })).toBeVisible();
    await expect(stopped).toHaveCount(0);
    await stop(own);
    await look();
    await expect(stopped).toBeVisible();
    own = await start();
    await look();
    await expect(stopped).toHaveCount(0);
  } finally {
    await stop(own);
  }
});

test('an edit made after Clay stopped is saved by the next one (F-022-T02)', async ({ page }) => {
  const port = PORT + 101;
  const file = join(folder, 'edit.board.json');
  copyFileSync('examples/boards/relay-mesh.board.json', file);
  const before = readFileSync(file, 'utf8');
  const start = () => serveMock(ROOT, { ...FIRST_PAGE, port, file });
  const stop = async (s: Server) => {
    s.closeAllConnections();
    await new Promise<void>((done) => s.close(() => done()));
  };
  let own = await start();
  try {
    await page.goto(`http://127.0.0.1:${port}/?size=1440`);
    const item = page.locator('[data-board-id]').first();
    await item.focus();
    await stop(own);
    await page.keyboard.press('ArrowDown');
    await expect(page.getByText('The edit is not saved: Clay has stopped.')).toBeVisible();
    expect(readFileSync(file, 'utf8')).toBe(before);
    own = await start();
    await item.focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => readFileSync(file, 'utf8')).not.toBe(before);
    await expect(page.getByText('The edit is not saved: Clay has stopped.')).toHaveCount(0);
  } finally {
    await stop(own);
  }
});
