/*
 * Opens a mock (F-001-T05): `npm run clay:open -- <path>` serves the built clay-app and the one spec or board file it
 * names, in the theme, mode and sizes given (from the mock's brief, docs/brief.md). The file is read again on every
 * load, so a reload shows an agent's latest edit. Local only: it listens on 127.0.0.1. The owner's edits to a board
 * come back one by one, each a PUT of its Bricks board operation, applied to the file as it is then (F-002-T05,
 * B-005-T01). With a settings
 * file instead of a file it serves the first page (F-022-T01, library.ts): `/` lists the files of the owner's folders
 * and `?file=<key>` names the one to open or save; only a listed file has a key.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { basename, dirname, extname, join, normalize, resolve } from 'node:path';
import { isMode, isThemeName, type Mode, type ThemeName } from '@voidbrain/bricks/themes';
import { MAX_APPROVAL, approvalState, approveMock, mockVersion } from './approval.ts';
import { editBoardFile } from './board-edit.ts';
import { pathOf, readLibrary } from './library.ts';
import { MAX_REMARK_REQUEST, addRemark, listRemarks } from './remarks.ts';

/** One version of a mock shown beside the others (F-024-T04): a file as it is, or at an earlier commit. */
export interface Version {
  label: string;
  file: string;
  at?: string;
}

/** The version's text: the file now, or `git show <commit>:<file>` from the file's own folder. */
export function readVersion(v: Version): string {
  if (!v.at) return readFileSync(v.file, 'utf8');
  return execFileSync('git', ['show', `${v.at}:./${basename(v.file)}`], {
    cwd: dirname(v.file),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
}

export interface OpenOptions {
  /** The first version's file: the one a single-file page saves to. */
  file: string;
  /** One to three versions, shown beside each other at the same size, theme and mode. */
  versions: Version[];
  theme: ThemeName;
  mode: Mode;
  sizes: number[];
  port: number;
  /** A compare folder (F-001-T04): served at /clay/compare.json and /clay/compare/<picture>.png. */
  compare?: string;
}

/** What is served: the one file, or with `settings` the first page and the files it lists. */
export type ServeOptions = Omit<OpenOptions, 'file' | 'versions'> &
  ({ file: string; settings?: never } | { file?: never; settings: string }) & {
    /** Two or three versions of `file` side by side; none for the file alone. */
    versions?: Version[];
    /** The installed copy's version, for the health answer (F-022-T02). */
    version?: string;
  };

/** How the first page opens a file: in the owner's look; the page's theme switch changes it. */
export const FIRST_PAGE = {
  theme: 'simple',
  mode: 'dark',
  sizes: [1440, 390],
  port: 4310,
} satisfies Omit<OpenOptions, 'file' | 'versions'>;

export const USAGE =
  'Usage: npm run clay:open (the first page), or npm run clay:open -- <path to a .page.json or .board.json, up to three to compare> [--at <commit>: the one file as it was then, beside now] [--theme base|plain|eva|simple] [--mode light|dark] [--sizes 1440,390] [--port 4310]';

const DEFAULTS = { theme: 'base', mode: 'light', sizes: '1440,390', port: '4310', at: '' };

/** Each file's name; a folder's name too where two files share one. */
function labelsOf(files: string[]): string[] {
  const names = files.map((f) => basename(f));
  return files.map((f, i) =>
    names.filter((n) => n === names[i]).length > 1
      ? `${basename(dirname(f))}/${names[i]}`
      : names[i]!,
  );
}

/** The command line, checked: one existing spec or board file and known flag values; otherwise an error to print. */
export function parseOpenArgs(
  argv: string[],
): { ok: true; options: OpenOptions } | { ok: false; error: string } {
  const files: string[] = [];
  const flags: Record<string, string> = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (!a.startsWith('--')) {
      files.push(a);
      continue;
    }
    const name = a.slice(2);
    const value = argv[++i];
    if (!(name in DEFAULTS)) return { ok: false, error: `Unknown option ${a}.` };
    if (value === undefined) return { ok: false, error: `${a} needs a value.` };
    flags[name] = value;
  }
  if (files.length < 1 || files.length > 3)
    return { ok: false, error: 'Give one to three files to open.' };
  const at = flags['at']!;
  if (at && files.length !== 1)
    return {
      ok: false,
      error: '--at works with one file: it is shown beside its current version.',
    };
  const paths = files.map((f) => resolve(f));
  for (const [i, file] of paths.entries()) {
    if (!/\.(page|board)\.json$/.test(file))
      return { ok: false, error: `${files[i]}: not a .page.json or .board.json file.` };
    if (!existsSync(file)) return { ok: false, error: `${files[i]}: no such file.` };
  }
  const file = paths[0]!;
  const labels = labelsOf(paths);
  const versions: Version[] = paths.map((p, i) => ({ label: labels[i]!, file: p }));
  if (at) {
    const earlier: Version = { label: `${labels[0]} at ${at}`, file, at };
    try {
      if (at.startsWith('-')) throw new Error('not a commit');
      readVersion(earlier);
    } catch {
      return { ok: false, error: `${files[0]} at ${at}: not in the history.` };
    }
    versions.unshift(earlier);
  }
  const { theme, mode } = flags;
  if (!isThemeName(theme)) return { ok: false, error: `--theme ${theme}: not a Bricks theme.` };
  if (!isMode(mode)) return { ok: false, error: `--mode ${mode}: use light or dark.` };
  const sizes = flags['sizes']!.split(',').map(Number);
  if (!sizes.every((s) => Number.isInteger(s) && s >= 200 && s <= 3840))
    return {
      ok: false,
      error: `--sizes ${flags['sizes']}: widths in px from 200 to 3840, comma separated.`,
    };
  const port = Number(flags['port']);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    return { ok: false, error: `--port ${flags['port']}: not a port.` };
  return { ok: true, options: { file, versions, theme, mode, sizes, port } };
}

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
};

/** The files a compare folder serves: its manifest and its pictures, nothing else from that folder. */
const COMPARE_FILE = /^\/clay\/compare(\.json|\/(mock|before|after)-\d+\.png)$/;

/** The largest edit a PUT may send. */
const MAX_EDIT = 1_000_000;

/** The request's body, or null when it is over the cap (reading stops there) or the upload failed or was aborted. */
function readBody(req: IncomingMessage, max = MAX_EDIT): Promise<string | null> {
  return new Promise((done) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size <= max) chunks.push(c);
      else {
        req.removeAllListeners('data');
        req.pause();
        done(null);
      }
    });
    req.on('end', () => done(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => done(null));
    req.on('aborted', () => done(null));
    req.on('close', () => done(null));
  });
}

/** This server's own page: 127.0.0.1 or localhost on its port. */
const ownOrigin = (origin: string, port: number) =>
  origin === `http://127.0.0.1:${port}` || origin === `http://localhost:${port}`;

/** A loopback Host: a page that reaches this server under a name of its own (DNS rebinding) is refused. */
const LOOPBACK = /^(localhost|127\.0\.0\.1)(:\d+)?$/;

/** Whether the browser says that another site's page asks. */
const fromElsewhere = (req: IncomingMessage) =>
  ['cross-site', 'same-site'].includes(String(req.headers['sec-fetch-site']));

/**
 * Applies the owner's edit, one Bricks board operation, to the open file as it is now (board-edit.ts): only a board,
 * only from this server's own page.
 */
async function saveBoard(
  req: IncomingMessage,
  file: string,
  port: number,
): Promise<[number, string]> {
  if (!file.endsWith('.board.json')) return [405, 'Only a board is saved.'];
  const origin = req.headers.origin;
  if (origin !== undefined && !ownOrigin(origin, port)) return [403, 'Only the Clay page saves.'];
  const text = await readBody(req);
  // Over the cap, or an upload that broke off (its answer then goes nowhere).
  if (text === null) return [413, 'The edit is too large.'];
  let op: unknown;
  try {
    op = JSON.parse(text);
  } catch {
    return [400, 'The edit is not JSON.'];
  }
  try {
    const r = editBoardFile(file, [op]);
    return r.ok ? [204, ''] : [400, r.reason];
  } catch (e) {
    return [500, `The board was not saved: ${(e as NodeJS.ErrnoException).code ?? String(e)}.`];
  }
}

/** The owner's approval of the open mock (F-024-T03): only from this server's own page, only for the version it showed. */
async function saveApproval(
  req: IncomingMessage,
  mock: string,
  port: number,
): Promise<[number, string]> {
  const origin = req.headers.origin;
  if (origin !== undefined && !ownOrigin(origin, port))
    return [403, 'Only the Clay page approves.'];
  const text = await readBody(req, MAX_APPROVAL);
  if (text === null) return [413, 'The request is too large.'];
  let request: unknown;
  try {
    request = JSON.parse(text);
  } catch {
    return [400, 'The request is not JSON.'];
  }
  try {
    const r = approveMock(mock, request, 'owner');
    return r.ok ? [204, ''] : [r.status, r.reason];
  } catch (e) {
    return [500, `The approval was not saved: ${(e as NodeJS.ErrnoException).code ?? String(e)}.`];
  }
}

/** The owner's remark on a part of the open mock (F-024-T02): only from this server's own page, only for a part the mock has. */
async function saveRemark(
  req: IncomingMessage,
  mock: string,
  port: number,
): Promise<[number, string]> {
  const origin = req.headers.origin;
  if (origin !== undefined && !ownOrigin(origin, port))
    return [403, 'Only the Clay page writes remarks.'];
  const text = await readBody(req, MAX_REMARK_REQUEST);
  if (text === null) return [413, 'The remark is too large.'];
  let request: unknown;
  try {
    request = JSON.parse(text);
  } catch {
    return [400, 'The request is not JSON.'];
  }
  try {
    const r = addRemark(mock, request, 'owner');
    return r.ok ? [204, ''] : [r.status, r.reason];
  } catch (e) {
    const { code, message } = e as NodeJS.ErrnoException;
    return [500, `The remark was not saved: ${code ?? message}.`];
  }
}

/** Serves the built app from `root`, the open file at /clay/open.json and the list at /clay/list.json. Resolves once it listens. */
export function serveMock(root: string, o: ServeOptions): Promise<Server> {
  let lastUse = new Date();
  /** Saves coming in: what a stop would lose. */
  let saving = 0;
  const server = createServer((req, res) => {
    const refuse = (status: number, message: string) =>
      res
        .writeHead(status, { 'content-type': 'text/plain', connection: 'close' })
        .end(message, () => !req.complete && req.destroy());
    // Null for an address such as `//`: an error thrown here would end the program.
    const url = URL.parse(req.url ?? '/', 'http://x');
    if (!url) return void refuse(400, 'This address cannot be read.');
    const path = normalize(url.pathname).replace(/^(\.\.[/\\])+/, '');
    // Only the size frames of a mock may be framed, and only by this page: in a hidden frame elsewhere the page would
    // ping as itself and never be stopped as unused.
    const framed = path === '/' && url.searchParams.has('size');
    res.setHeader('content-security-policy', `frame-ancestors ${framed ? "'self'" : "'none'"}`);
    res.setHeader('x-content-type-options', 'nosniff');
    if (
      !LOOPBACK.test(req.headers.host ?? '') ||
      (/^\/(clay|app\/ping)\b/.test(path) && fromElsewhere(req))
    )
      return void refuse(403, 'Only the Clay page on this Mac may ask.');
    const json = (value: unknown) =>
      res
        .writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' })
        .end(JSON.stringify(value));
    if (path === '/app/health') {
      const { version = '0.0.0' } = o;
      return void json({ app: 'clay', version, lastUse: lastUse.toISOString(), busy: saving > 0 });
    }
    if (path === '/app/ping') {
      // The only use: the visible page's own ping, which carries this server's Origin.
      if (req.method !== 'POST' || !ownOrigin(req.headers.origin ?? '', o.port))
        return void refuse(403, 'Only the Clay page pings.');
      lastUse = new Date();
      return void json({});
    }
    if (o.settings && path === '/' && !url.search)
      return void res.writeHead(302, { location: '/?list' }).end();
    if (o.settings && path === '/clay/list.json') return void json(readLibrary(o.settings));
    let open = o.file;
    if (
      o.settings &&
      (path === '/clay/open.json' ||
        path === '/clay/approval.json' ||
        path === '/clay/remarks.json')
    ) {
      open = pathOf(o.settings, url.searchParams.get('file') ?? '');
      if (!open) return void refuse(404, 'This file is not in the list of mocks and boards.');
    }
    const versions = o.settings ? [] : (o.versions ?? []);
    if (path === '/clay/open.json' && req.method === 'PUT' && versions.length > 1)
      return void refuse(405, 'Versions shown side by side are not edited.');
    // An approval is for one version: with several on the page nothing says which one.
    if (path === '/clay/approval.json' && versions.length > 1)
      return void refuse(
        404,
        'Versions shown side by side are not approved: open the one to approve.',
      );
    if (path === '/clay/approval.json') {
      if (req.method === 'POST') {
        saving++;
        void saveApproval(req, open!, o.port)
          .catch((e: unknown): [number, string] => [
            500,
            `The approval was not saved: ${String(e)}.`,
          ])
          .then(([status, message]) => {
            saving--;
            if (res.destroyed) return;
            if (!req.complete) res.setHeader('connection', 'close');
            res
              .writeHead(status, { 'content-type': 'text/plain' })
              .end(message, () => !req.complete && req.destroy());
          });
        return;
      }
      try {
        return void json(approvalState(open!));
      } catch (e) {
        return void res.writeHead(404, { 'content-type': 'text/plain' }).end(String(e));
      }
    }
    // A remark is for one mock: with several versions on the page nothing says which one.
    if (path === '/clay/remarks.json' && versions.length > 1)
      return void refuse(
        404,
        'Versions shown side by side take no remarks: open the one to remark.',
      );
    if (path === '/clay/remarks.json') {
      if (req.method === 'POST') {
        saving++;
        void saveRemark(req, open!, o.port)
          .catch((e: unknown): [number, string] => [500, `The remark was not saved: ${String(e)}.`])
          .then(([status, message]) => {
            saving--;
            if (res.destroyed) return;
            if (!req.complete) res.setHeader('connection', 'close');
            res
              .writeHead(status, { 'content-type': 'text/plain' })
              .end(message, () => !req.complete && req.destroy());
          });
        return;
      }
      try {
        return void json(listRemarks(open!));
      } catch (e) {
        return void refuse(500, (e as Error).message);
      }
    }
    if (path === '/clay/open.json' && req.method === 'PUT') {
      saving++;
      void saveBoard(req, open!, o.port)
        .catch((e: unknown): [number, string] => [500, `The board was not saved: ${String(e)}.`])
        .then(([status, message]) => {
          saving--;
          if (res.destroyed) return;
          // A body left unread (over the cap) is not drained: the connection closes after the answer.
          if (!req.complete) res.setHeader('connection', 'close');
          res
            .writeHead(status, { 'content-type': 'text/plain' })
            .end(message, () => !req.complete && req.destroy());
        });
      return;
    }
    if (path === '/clay/open.json') {
      const asked = url.searchParams.get('version') ?? '0';
      const shown: Version | undefined =
        versions.length > 1 ? versions[/^\d$/.test(asked) ? Number(asked) : -1] : undefined;
      if (versions.length > 1 && !shown)
        return void refuse(404, 'This version is not in the list.');
      let text: string;
      try {
        text = shown ? readVersion(shown) : readFileSync(open!, 'utf8');
      } catch (e) {
        res.writeHead(404, { 'content-type': 'text/plain' }).end(String(e));
        return;
      }
      const name = shown?.label ?? basename(open!);
      const body = {
        name,
        kind: (shown?.file ?? open!).endsWith('.board.json') ? 'board' : 'page',
        text,
        version: mockVersion(text),
        theme: o.theme,
        mode: o.mode,
        sizes: o.sizes,
        versions: versions.map((v) => v.label),
      };
      json(body);
      return;
    }
    if (o.compare && COMPARE_FILE.test(path)) {
      const name = path === '/clay/compare.json' ? 'compare.json' : basename(path);
      let body: Buffer;
      try {
        body = readFileSync(join(o.compare, name));
      } catch {
        res.writeHead(404).end('Not found');
        return;
      }
      res
        .writeHead(200, {
          'content-type': TYPES[extname(name)] ?? 'application/json',
          'cache-control': 'no-store',
        })
        .end(body);
      return;
    }
    const file = join(root, path === '/' ? 'index.html' : path);
    try {
      const body = readFileSync(file.startsWith(root) ? file : join(root, 'index.html'));
      res
        .writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
        .end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(o.port, '127.0.0.1', () => done(server));
  });
}
