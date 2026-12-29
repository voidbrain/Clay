import { expect, test, type Page } from '@playwright/test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serveMock } from '../projects/clay-app/cli/server.ts';

// Where a page spec's parts stand in a frame (F-024): only a browser lays them out.
const ROOT = join(import.meta.dirname, '..', 'dist', 'clay-app', 'browser');
const PORT = 4321;
let folder: string;
let server: Server | undefined;

test.beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), 'clay-layout-'));
});
test.afterEach(async () => {
  await new Promise<void>((done) => (server ? server.close(() => done()) : done()));
  server = undefined;
});
test.afterAll(() => rmSync(folder, { recursive: true, force: true }));

/** Shows a spec in a frame of each size, and hands over the page. */
async function show(page: Page, spec: object, size: number) {
  const file = join(folder, 'layout.page.json');
  writeFileSync(
    file,
    JSON.stringify({ version: 1, kind: 'page', id: 'layout', title: 'Layout', ...spec }),
  );
  server ??= await serveMock(ROOT, {
    file,
    theme: 'simple',
    mode: 'dark',
    sizes: [1440, 390],
    port: PORT,
  });
  await page.setViewportSize({ width: size, height: 900 });
  await page.goto(`http://127.0.0.1:${PORT}/?size=${size}`);
  await expect(page.locator('clay-spec-renderer > *').first()).toBeVisible();
}

/** The top parts' boxes on the page. */
const boxes = (page: Page) =>
  page.locator('clay-spec-renderer > *').evaluateAll((parts) =>
    parts.map((part) => {
      const { left, top, right, bottom, width } = part.getBoundingClientRect();
      return { left, top, right, bottom, width };
    }),
  );

const card = (id: string) => ({ id, part: 'bx-card', inputs: { heading: id }, text: 'Invented' });

for (const size of [1440, 390])
  test(`top parts have Bricks' space between them at ${size} px (F-024-T10)`, async ({ page }) => {
    // bx-board-card's host sets no display of its own.
    const props = { title: 'Top view', readOnly: true, items: [], links: [] };
    const surface = { version: 2, component: 'nerv-board-card', props };
    const board = { id: 'board', part: 'bx-board-card', inputs: { surface } };
    await show(page, { parts: [card('one'), card('two'), board, card('three')] }, size);
    const tops = await boxes(page);
    expect(tops[0]!.top).toBe(16); // the frame's own padding: no space above the first
    for (const [i, part] of tops.slice(1).entries())
      expect(part.top - tops[i]!.bottom).toBeCloseTo(16);
  });

test('small parts that share a line keep sharing it (F-024-T10)', async ({ page }) => {
  const badge = (id: string) => ({ id, part: 'bx-badge', text: id });
  await show(page, { parts: [card('one'), badge('up'), badge('late')] }, 390);
  const [one, up, late] = await boxes(page);
  expect(late!.top).toBeCloseTo(up!.top);
  expect(late!.left).toBeGreaterThanOrEqual(up!.right);
  expect(up!.width).toBeLessThan(one!.width / 2);
  expect(up!.top - one!.bottom).toBeGreaterThanOrEqual(16);
});

test("a panel's content is as wide as on its page, and a narrower frame's width below it (F-024-T07)", async ({
  page,
}) => {
  const parts = [card('one'), card('two')];
  const widths = async (spec: object, size: number) => {
    await show(page, spec, size);
    return (await boxes(page)).map(({ width }) => width);
  };
  const panel = { parts, content: { width: 395, page: 1440 } };
  expect(await widths(panel, 1600)).toEqual([395, 395]);
  expect(await widths(panel, 1440)).toEqual([395, 395]);
  // Below the page's width its columns are gone: the content takes the frame, less its padding.
  expect(await widths(panel, 1439)).toEqual([1407, 1407]);
  expect(await widths(panel, 390)).toEqual([358, 358]);
  expect(await widths({ parts }, 1440)).toEqual([1408, 1408]);
});

test('columns stand side by side from their page width, and one below the other under it (F-024-T11)', async ({
  page,
}) => {
  const parts = [card('one'), { ...card('two'), column: 2 }, { ...card('three'), column: 1 }];
  const spec = { columns: { count: 2, from: 1000 }, parts };
  await show(page, spec, 1440);
  const [one, two, three] = await boxes(page);
  expect(two!.left).toBeGreaterThanOrEqual(one!.right);
  expect(two!.top).toBeCloseTo(one!.top);
  expect(three!.left).toBeCloseTo(one!.left);
  await show(page, spec, 390);
  const [first, second, third] = await boxes(page);
  expect(second!.top).toBeGreaterThanOrEqual(first!.bottom);
  expect(third!.top).toBeGreaterThanOrEqual(second!.bottom);
  expect(second!.left).toBeCloseTo(first!.left);
});

test("a card's meta stands on the line of its heading, at its end (F-024-T08)", async ({
  page,
}) => {
  const live = { id: 'live', part: 'bx-badge', text: 'Live', slot: 'bx-card-meta' };
  await show(page, { parts: [{ ...card('one'), children: [live] }] }, 390);
  const heading = (await page.getByRole('heading', { name: 'one' }).boundingBox())!;
  const badge = (await page.locator('bx-badge').boundingBox())!;
  expect(badge.x).toBeGreaterThan(heading.x + heading.width);
  expect(Math.abs(badge.y + badge.height / 2 - heading.y - heading.height / 2)).toBeLessThan(4);
});
