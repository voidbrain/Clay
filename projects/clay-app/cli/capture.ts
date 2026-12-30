/*
 * Compare a built page with its mock (F-001-T04): `npm run clay:compare -- <page spec> --url <live page>` takes a
 * screenshot of the rendered mock and of the live page at each of the brief's sizes, keeps the previous screenshot of
 * the live page as "before", and writes the folder's manifest (compare.json) for the compare view.
 */
import {
  copyFileSync,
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
import { validatePageSpec } from '../../clay/src/spec/spec.ts';
import { parseOpenArgs, serveMock, type OpenOptions } from './server.ts';

export const COMPARE_USAGE =
  'Usage: npm run clay:compare -- <path to a .page.json> (--url <http(s) address of the built page> [--selector <css>] | --shots <folder of <width>.png>) [--theme …] [--mode …] [--sizes 1440,390] [--port 4310]';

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

/**
 * The open command's checks plus the built page: `--url` (with `--selector` for one element) or `--shots`, a folder
 * of ready screenshots named <width>.png for a page behind a sign-in (Clay takes no password or token). Boards have
 * no built page, so only a page spec.
 */
export function parseCompareArgs(
  argv: string[],
):
  | { ok: true; options: OpenOptions; url?: string; shots?: string; selector?: string }
  | { ok: false; error: string } {
  const rest = [...argv];
  const take = (flag: string): { value?: string; error?: string } => {
    const at = rest.indexOf(flag);
    if (at < 0) return {};
    const value = rest[at + 1];
    if (value === undefined || value.startsWith('--')) return { error: `${flag} needs a value.` };
    rest.splice(at, 2);
    return { value };
  };
  const u = take('--url');
  const sh = take('--shots');
  const se = take('--selector');
  const bad = u.error ?? sh.error ?? se.error;
  if (bad) return { ok: false, error: bad };
  const { value: url } = u;
  const { value: shots } = sh;
  const { value: selector } = se;
  if (url !== undefined && shots !== undefined)
    return { ok: false, error: 'Give the built page with --url or --shots, not both.' };
  if (url === undefined && shots === undefined)
    return {
      ok: false,
      error: 'Give the built page with --url, or a folder of screenshots with --shots.',
    };
  if (selector !== undefined && url === undefined)
    return { ok: false, error: '--selector goes with --url.' };
  if (url !== undefined && !/^https?:\/\/\S+$/.test(url))
    return { ok: false, error: `--url ${url}: an http or https address.` };
  const parsed = parseOpenArgs(rest);
  if (!parsed.ok) return parsed;
  if (!parsed.options.file.endsWith('.page.json'))
    return { ok: false, error: 'Compare takes a .page.json: a board has no built page.' };
  return { ok: true, options: parsed.options, url, shots, selector };
}

/** Checks a page spec file before building clay-app: readable JSON that passes validatePageSpec. */
export function checkPageSpec(file: string) {
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch (e) {
    return { ok: false as const, errors: [`file: ${(e as Error).message}`] };
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false as const, errors: ['file: not valid JSON'] };
  }
  return validatePageSpec(value);
}

/** The <width>.png files a screenshot folder lacks for the sizes. */
export function missingShots(dir: string, widths: number[]): string[] {
  return widths.map((w) => `${w}.png`).filter((f) => !existsSync(join(dir, f)));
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
export async function captureCompare(
  root: string,
  o: OpenOptions,
  url: string,
  dir: string,
  from: { shots?: string; selector?: string } = {},
) {
  if (from.shots) {
    const lacking = missingShots(from.shots, o.sizes);
    if (lacking.length) throw new Error(`${from.shots} lacks ${lacking.join(', ')}`);
  }
  mkdirSync(dir, { recursive: true });
  const previous = readManifest(dir);
  const manifest = nextManifest(
    previous,
    { name: basename(o.file), url, theme: o.theme, mode: o.mode },
    o.sizes,
    new Date().toISOString(),
  );
  // B-003: the new screenshots and manifest go to `new-` files; only once every screenshot is taken do the last
  // "after" become "before" and the new files take their names, compare.json last, so a failed capture leaves the
  // folder and its manifest as they were. Any failure while renaming (B-003-T02) undoes the renames done, file by
  // file, then removes the new- files and closes the server.
  const fresh = (file: string) => join(dir, `new-${file}`);
  const moved: [string, string][] = [];
  const aside = (file: string) => join(dir, `old-${basename(file)}`);
  // A rename that would replace a screenshot or the manifest first moves it aside, so an undo can bring it back;
  // anything else at that name is not Clay's to move, and the rename fails on it.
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
        if (from.shots) {
          copyFileSync(join(from.shots, `${s.width}.png`), fresh(s.after.file));
          continue;
        }
        await page.goto(url, { waitUntil: 'networkidle' });
        if (from.selector)
          await page
            .locator(from.selector)
            .first()
            .screenshot({ path: fresh(s.after.file) });
        else await page.screenshot({ path: fresh(s.after.file), fullPage: true });
      }
    } finally {
      await browser.close();
    }
    for (const s of manifest.sizes) {
      // An after file the folder lacks has nothing to become "before": the run goes on without one.
      if (s.before && existsSync(join(dir, s.after.file)))
        move(join(dir, s.after.file), join(dir, s.before.file));
      else s.before = null;
      move(fresh(s.mock.file), join(dir, s.mock.file));
      move(fresh(s.after.file), join(dir, s.after.file));
    }
    writeFileSync(fresh('compare.json'), JSON.stringify(manifest, null, 2) + '\n');
    move(fresh('compare.json'), join(dir, 'compare.json'));
  } catch (e) {
    // Undo file by file, last first; a rename that fails leaves a copy, so every file compare.json names is there.
    const stuck: string[] = [];
    for (const [from, to] of moved.reverse()) {
      try {
        renameSync(to, from);
      } catch (u) {
        try {
          copyFileSync(to, from);
        } catch {
          stuck.push(`${basename(to)} -> ${basename(from)}: ${(u as Error).message}`);
        }
      }
    }
    if (stuck.length) console.error(`clay:compare could not undo ${stuck.join('; ')}`);
    server.closeAllConnections();
    server.close();
    for (const file of [
      ...manifest.sizes.flatMap((s) => [s.mock.file, s.after.file]),
      'compare.json',
    ])
      rmSync(fresh(file), { force: true });
    throw e;
  }
  // The run is done: a leftover old- file is only clutter, never a reason to undo it.
  for (const [from, to] of moved)
    if (to === aside(from))
      try {
        rmSync(to);
      } catch (e) {
        console.error(`clay:compare could not remove ${basename(to)}: ${(e as Error).message}`);
      }
  return server;
}
