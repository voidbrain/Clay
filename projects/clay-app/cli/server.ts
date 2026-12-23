/*
 * Opens a mock (F-001-T05): `npm run clay:open -- <path>` serves the built clay-app and the one spec or board file it
 * names, in the theme, mode and sizes given (from the mock's brief, docs/brief.md). The file is read again on every
 * load, so a reload shows an agent's latest edit. Local only: it listens on 127.0.0.1. The owner's edits to a board
 * come back as a PUT of the new board file, written only once it passes the board rules (F-002-T05). With a settings
 * file instead of a file it serves the first page (F-022-T01, library.ts): `/` lists the files of the owner's folders
 * and `?file=<key>` names the one to open or save; only a listed file has a key.
 */
import {
  chmodSync,
  existsSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { basename, extname, join, normalize, resolve } from 'node:path';
import { isMode, isThemeName, type Mode, type ThemeName } from '@voidbrain/bricks/themes';
import { parseBoardFile, serializeBoardFile } from '../../clay/src/spec/board.ts';
import { pathOf, readLibrary } from './library.ts';

export interface OpenOptions {
  file: string;
  theme: ThemeName;
  mode: Mode;
  sizes: number[];
  port: number;
  /** A compare folder (F-001-T04): served at /clay/compare.json and /clay/compare/<picture>.png. */
  compare?: string;
}

/** What is served: the one file, or with `settings` the first page and the files it lists. */
export type ServeOptions = Omit<OpenOptions, 'file'> &
  ({ file: string; settings?: never } | { file?: never; settings: string }) & {
    /** The installed copy's version, for the health answer (F-022-T02). */
    version?: string;
  };

/** How the first page opens a file: in the owner's look; the page's theme switch changes it. */
export const FIRST_PAGE = {
  theme: 'simple',
  mode: 'dark',
  sizes: [1440, 390],
  port: 4310,
} satisfies Omit<OpenOptions, 'file'>;

export const USAGE =
  'Usage: npm run clay:open (the first page), or npm run clay:open -- <path to a .page.json or .board.json> [--theme base|plain|eva|simple] [--mode light|dark] [--sizes 1440,390] [--port 4310]';

const DEFAULTS = { theme: 'base', mode: 'light', sizes: '1440,390', port: '4310' };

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
  if (files.length !== 1) return { ok: false, error: 'Give exactly one file to open.' };
  const file = resolve(files[0]!);
  if (!/\.(page|board)\.json$/.test(file))
    return { ok: false, error: `${files[0]}: not a .page.json or .board.json file.` };
  if (!existsSync(file)) return { ok: false, error: `${files[0]}: no such file.` };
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
  return { ok: true, options: { file, theme, mode, sizes, port } };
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

/** The largest board file a PUT may send. */
const MAX_BOARD = 1_000_000;

/** The request's body, or null when it is over the cap (reading stops there) or the upload failed or was aborted. */
function readBody(req: IncomingMessage): Promise<string | null> {
  return new Promise((done) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size <= MAX_BOARD) chunks.push(c);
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
 * Writes the owner's edited board over the open file: only a board, only from this server's own page, only a file
 * that passes the board rules; written beside with the file's mode and renamed, so a failed write leaves the file
 * whole and no temp file behind.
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
  if (text === null) return [413, 'The board is too large.'];
  const r = parseBoardFile(text);
  if (!r.ok) return [400, r.errors.join('\n')];
  const temp = `${file}.saving`;
  try {
    writeFileSync(temp, serializeBoardFile(r.file));
    chmodSync(temp, statSync(file).mode & 0o777);
    renameSync(temp, file);
  } catch (e) {
    rmSync(temp, { force: true });
    return [500, `The board was not saved: ${(e as NodeJS.ErrnoException).code ?? String(e)}.`];
  }
  return [204, ''];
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
    if (o.settings && path === '/clay/open.json') {
      open = pathOf(o.settings, url.searchParams.get('file') ?? '');
      if (!open) return void refuse(404, 'This file is not in the list of mocks and boards.');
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
      let text: string;
      try {
        text = readFileSync(open!, 'utf8');
      } catch (e) {
        res.writeHead(404, { 'content-type': 'text/plain' }).end(String(e));
        return;
      }
      const name = basename(open!);
      const body = {
        name,
        kind: name.endsWith('.board.json') ? 'board' : 'page',
        text,
        theme: o.theme,
        mode: o.mode,
        sizes: o.sizes,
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
