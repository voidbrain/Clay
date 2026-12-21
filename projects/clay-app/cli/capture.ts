/*
 * Compare a built page with its mock (F-001-T04): `npm run clay:compare -- <page spec> --url <live page>` takes a
 * screenshot of the rendered mock and of the live page at each of the brief's sizes, keeps the previous screenshot of
 * the live page as "before", and writes the folder's manifest (compare.json) for the compare view.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';
import { chromium } from '@playwright/test';
import { parseOpenArgs, serveMock, type OpenOptions } from './server.ts';

export const COMPARE_USAGE =
  'Usage: npm run clay:compare -- <path to a .page.json> --url <http(s) address of the built page> [--theme …] [--mode …] [--sizes 1440,390] [--port 4310]';

/** One screenshot in the folder, with when it was taken (ISO). */
export interface Shot {
  file: string;
  at: string;
}

/** The mock render and the live page at one width; `before` is the live page's previous screenshot, if any. */
export interface CompareSize {
  width: number;
  mock: Shot;
  after: Shot;
  before: Shot | null;
}

export interface CompareManifest {
  name: string;
  url: string;
  theme: string;
  mode: string;
  sizes: CompareSize[];
}

/** The open command's checks plus a required `--url`; boards have no built page, so only a page spec. */
export function parseCompareArgs(
  argv: string[],
): { ok: true; options: OpenOptions; url: string } | { ok: false; error: string } {
  const at = argv.indexOf('--url');
  const url = at < 0 ? undefined : argv[at + 1];
  if (url === undefined) return { ok: false, error: 'Give the built page with --url.' };
  if (!/^https?:\/\/\S+$/.test(url))
    return { ok: false, error: `--url ${url}: an http or https address.` };
  const parsed = parseOpenArgs(argv.filter((_, i) => i !== at && i !== at + 1));
  if (!parsed.ok) return parsed;
  if (!parsed.options.file.endsWith('.page.json'))
    return { ok: false, error: 'Compare takes a .page.json: a board has no built page.' };
  return { ok: true, options: parsed.options, url };
}

/**
 * The next manifest: each width's last live screenshot becomes its "before" (the file is renamed to
 * before-<width>.png by `rotate`), and the new screenshots are the mock and "after".
 */
export function nextManifest(
  previous: CompareManifest | null,
  current: Omit<CompareManifest, 'sizes'>,
  widths: number[],
  at: string,
): CompareManifest {
  return {
    ...current,
    sizes: widths.map((width) => {
      const last =
        previous?.url === current.url ? previous.sizes.find((s) => s.width === width) : undefined;
      return {
        width,
        mock: { file: `mock-${width}.png`, at },
        after: { file: `after-${width}.png`, at },
        before: last ? { file: `before-${width}.png`, at: last.after.at } : null,
      };
    }),
  };
}

const readManifest = (dir: string): CompareManifest | null => {
  const file = join(dir, 'compare.json');
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as CompareManifest) : null;
};

/**
 * Serves the built app from `root` with the spec, takes the screenshots into `dir` and writes its manifest. The
 * server keeps running (with the compare folder) so the view can open; the caller closes it.
 */
export async function captureCompare(root: string, o: OpenOptions, url: string, dir: string) {
  mkdirSync(dir, { recursive: true });
  const previous = readManifest(dir);
  const manifest = nextManifest(
    previous,
    { name: basename(o.file), url, theme: o.theme, mode: o.mode },
    o.sizes,
    new Date().toISOString(),
  );
  // B-003: the new screenshots go to `new-` files; only once every one is taken do the last "after" become "before"
  // and the new files take their names, so a failed capture leaves the folder and its manifest as they were. Any
  // failure, while renaming too (B-003-T02), undoes the renames done, removes the new- files and closes the server.
  const fresh = (file: string) => join(dir, `new-${file}`);
  const moved: [string, string][] = [];
  const aside = (file: string) => join(dir, `old-${basename(file)}`);
  // A rename that would replace a screenshot first moves it aside, so an undo can bring it back; anything else at
  // that name is not Clay's to move, and the rename fails on it.
  const move = (from: string, to: string) => {
    if (existsSync(to) && statSync(to).isFile()) {
      renameSync(to, aside(to));
      moved.push([to, aside(to)]);
    }
    renameSync(from, to);
    moved.push([from, to]);
  };
  const server = await serveMock(root, { ...o, compare: dir });
  try {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      for (const s of manifest.sizes) {
        await page.setViewportSize({ width: s.width, height: 900 });
        await page.goto(`http://127.0.0.1:${o.port}/?size=${s.width}`);
        await page.locator('clay-spec-renderer').waitFor();
        await page.screenshot({ path: fresh(s.mock.file), fullPage: true });
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.screenshot({ path: fresh(s.after.file), fullPage: true });
      }
    } finally {
      await browser.close();
    }
    for (const s of manifest.sizes) {
      if (s.before) move(join(dir, s.after.file), join(dir, s.before.file));
      move(fresh(s.mock.file), join(dir, s.mock.file));
      move(fresh(s.after.file), join(dir, s.after.file));
    }
    writeFileSync(join(dir, 'compare.json'), JSON.stringify(manifest, null, 2) + '\n');
    for (const [from, to] of moved) if (to === aside(from)) rmSync(to);
  } catch (e) {
    try {
      // Undo the renames already done, last first, so the folder still matches its manifest (B-003-T02).
      for (const [from, to] of moved.reverse()) renameSync(to, from);
    } finally {
      server.closeAllConnections();
      server.close();
      for (const s of manifest.sizes)
        for (const file of [s.mock.file, s.after.file]) rmSync(fresh(file), { force: true });
    }
    throw e;
  }
  return server;
}
