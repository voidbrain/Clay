/*
 * Clay's MCP server (F-001-T03): JSON-RPC 2.0 over stdio, one message per line, as MCP's stdio transport says.
 * Hand-written, without the SDK, like 🚦 Coordinator's src/mcp.mjs. It serves one folder of page specs
 * (`<id>.page.json`) and, when given, one folder of boards (`<id>.board.json`, F-001-T08); a file is written only
 * after its operation passed validatePageSpec or Bricks' board operations, so a refused operation leaves it
 * unchanged; a dry run (`dryRun: true`, F-004-T04) returns the result without the write.
 * Start: node projects/clay-mcp/src/server.ts <pages folder> [<boards folder>] (README, "MCP server").
 */
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { editBoardFile } from '../../clay-app/cli/board-edit.ts';
import { answerRemark, listRemarks } from '../../clay-app/cli/remarks.ts';
import {
  parseBoardFile,
  serializeBoardFile,
  validateBoardFile,
  type BoardFile,
} from '../../clay/src/spec/board.ts';
import { validatePageSpec, type PageSpec } from '../../clay/src/spec/spec.ts';
import { BOARD_TOOLS, byAgent } from './board-tools.ts';
import { edit, TOOLS, type Args } from './operations.ts';
import { REMARK_TOOLS } from './remark-tools.ts';

const PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SUFFIX = '.page.json';
const BOARD_SUFFIX = '.board.json';
/** The longest stdin line the server holds (B-001-T01): a longer one is answered with an error and dropped. */
const MAX_LINE_BYTES = 1024 * 1024;

class Refused extends Error {}
const wrongId = (id: string) => `the file names id "${id}"`;

/** The spec store: one folder, a file per spec, named by its id. */
export class SpecFolder {
  readonly dir: string;
  constructor(dir: string) {
    this.dir = resolve(dir);
  }

  private path(id: unknown): string {
    if (typeof id !== 'string' || !KEBAB.test(id)) throw new Refused('id: must be kebab-case');
    return join(this.dir, id + SUFFIX);
  }

  list() {
    return readdirSync(this.dir)
      .filter((f) => f.endsWith(SUFFIX))
      .sort()
      .map((f) => {
        const r = this.load(join(this.dir, f));
        if (!r.ok) return { file: f, errors: r.errors };
        if (f !== r.spec.id + SUFFIX) return { file: f, errors: [wrongId(r.spec.id)] };
        return { id: r.spec.id, title: r.spec.title };
      });
  }

  private load(path: string) {
    try {
      return validatePageSpec(JSON.parse(readFileSync(path, 'utf8')));
    } catch (e) {
      return { ok: false as const, errors: [`file: ${(e as Error).message}`] };
    }
  }

  read(id: unknown): PageSpec {
    const path = this.path(id);
    if (!existsSync(path)) throw new Refused(`no spec "${String(id)}"`);
    const r = this.load(path);
    if (!r.ok) throw new Refused(`the file does not load: ${r.errors.join('; ')}`);
    if (r.spec.id !== id) throw new Refused(wrongId(r.spec.id));
    return r.spec;
  }

  /** Writes through a temporary file and a rename, so a reader never sees half a spec. */
  private write(spec: PageSpec) {
    const path = this.path(spec.id);
    writeFileSync(path + '.tmp', JSON.stringify(spec, null, 2) + '\n');
    renameSync(path + '.tmp', path);
  }

  create(value: unknown, dryRun = false): PageSpec {
    const r = validatePageSpec(value);
    if (!r.ok) throw new Refused(r.errors.join('; '));
    if (existsSync(this.path(r.spec.id))) throw new Refused(`spec "${r.spec.id}" exists`);
    if (!dryRun) this.write(r.spec);
    return r.spec;
  }

  apply(name: string, args: Args, dryRun = false): PageSpec {
    const r = edit(this.read(args['id']), name, args);
    if (!r.ok) throw new Refused(r.reason);
    if (!dryRun) this.write(r.spec);
    return r.spec;
  }
}

/** The board store (F-001-T08): one folder, a file per board, named by its id. */
export class BoardFolder {
  readonly dir: string;
  constructor(dir: string) {
    this.dir = resolve(dir);
  }

  private path(id: unknown): string {
    if (typeof id !== 'string' || !KEBAB.test(id)) throw new Refused('id: must be kebab-case');
    return join(this.dir, id + BOARD_SUFFIX);
  }

  private load(path: string) {
    try {
      return parseBoardFile(readFileSync(path, 'utf8'));
    } catch (e) {
      return { ok: false as const, errors: [`file: ${(e as Error).message}`] };
    }
  }

  list() {
    return readdirSync(this.dir)
      .filter((f) => f.endsWith(BOARD_SUFFIX))
      .sort()
      .map((f) => {
        const r = this.load(join(this.dir, f));
        if (!r.ok) return { file: f, errors: r.errors };
        if (f !== r.file.id + BOARD_SUFFIX) return { file: f, errors: [wrongId(r.file.id)] };
        return { id: r.file.id, title: r.file.title };
      });
  }

  read(id: unknown): BoardFile {
    const path = this.path(id);
    if (!existsSync(path)) throw new Refused(`no board "${String(id)}"`);
    const r = this.load(path);
    if (!r.ok) throw new Refused(`the file does not load: ${r.errors.join('; ')}`);
    if (r.file.id !== id) throw new Refused(wrongId(r.file.id));
    return r.file;
  }

  /** Writes through a temporary file and a rename, so a reader never sees half a board. */
  private write(file: BoardFile) {
    const path = this.path(file.id);
    writeFileSync(path + '.tmp', serializeBoardFile(file));
    renameSync(path + '.tmp', path);
  }

  /** Creates a board as the agent: every item and link is the agent's, and a read-only board is refused. */
  create(value: unknown, dryRun = false): BoardFile {
    const r = validateBoardFile(value);
    if (r.ok && r.file.readOnly)
      throw new Refused('readOnly: an agent creates editable boards only');
    if (r.ok) {
      r.file.items = r.file.items.map((i) => ({ ...i, by: 'agent' }));
      r.file.links = r.file.links.map((l) => ({ ...l, by: 'agent' }));
    }
    if (!r.ok) throw new Refused(r.errors.join('; '));
    if (existsSync(this.path(r.file.id))) throw new Refused(`board "${r.file.id}" exists`);
    if (!dryRun) this.write(r.file);
    return r.file;
  }

  /** Applies the agent's operations, all or nothing; a read-only board is a generated view and is refused. */
  edit(id: unknown, ops: unknown, dryRun = false): BoardFile {
    this.read(id);
    if (!Array.isArray(ops)) throw new Refused('ops: must be a list of operations');
    const r = editBoardFile(this.path(id), byAgent(ops) as unknown[], dryRun);
    if (!r.ok) throw new Refused(r.reason);
    return r.file;
  }
}

/** The board tools without a boards folder: the server was started on page specs only. */
function boardTool(boards: BoardFolder | undefined, name: string, args: Args, dryRun: boolean) {
  if (!boards)
    throw new Refused('no boards folder: start the server with <pages folder> <boards folder>');
  if (name === 'list_boards') return boards.list();
  if (name === 'read_board') return boards.read(args['id']);
  if (name === 'create_board') return boards.create(args['board'], dryRun);
  return boards.edit(args['id'], args['ops'], dryRun);
}

const BOARD_NAMES: readonly string[] = BOARD_TOOLS.map((t) => t.name);
const ALL_TOOLS = [...TOOLS, ...BOARD_TOOLS, ...REMARK_TOOLS];

/** The mock file an id names: a page in the pages folder or a board in the boards folder; `kind` tells two apart. */
function mockFile(folder: SpecFolder, boards: BoardFolder | undefined, args: Args): string {
  const { id, kind } = args;
  if (typeof id !== 'string' || !KEBAB.test(id)) throw new Refused('id: must be kebab-case');
  if (kind !== undefined && kind !== 'page' && kind !== 'board')
    throw new Refused('kind: must be page or board');
  const found = [
    ...(kind !== 'board' ? [join(folder.dir, id + SUFFIX)] : []),
    ...(kind !== 'page' && boards ? [join(boards.dir, id + BOARD_SUFFIX)] : []),
  ].filter((path) => existsSync(path));
  if (found.length > 1) throw new Refused(`"${id}" is a page and a board: say which with kind`);
  if (!found[0]) throw new Refused(`no mock "${id}"`);
  return found[0];
}

function remarkTool(mock: string, name: string, args: Args, dryRun: boolean) {
  if (name === 'list_remarks') {
    const { version, remarks } = listRemarks(mock);
    return { version, remarks };
  }
  const { remark, note } = args;
  if (typeof remark !== 'string') throw new Refused('remark: must be a remark id');
  if (note !== undefined && typeof note !== 'string') throw new Refused('note: must be text');
  const r = answerRemark(mock, remark, 'agent', note, dryRun);
  if (!r.ok) throw new Refused(r.reason);
  return r.remark;
}

/** Runs one tool; a refusal is a tool error with its reason, never a write. */
export function callTool(folder: SpecFolder, name: string, args: Args, boards?: BoardFolder) {
  const reply = (value: unknown, isError = false) => ({
    content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
    ...(isError ? { isError: true } : {}),
  });
  try {
    // An argument the tool does not know is refused: a misspelt dryRun would write (F-004-T04).
    const known = ALL_TOOLS.find((t) => t.name === name)?.inputSchema.properties;
    const unknown = Object.keys(args).find((key) => !Object.hasOwn(known ?? {}, key));
    if (unknown) throw new Refused(`${unknown}: ${name} has no such argument`);
    const { dryRun = false } = args;
    if (typeof dryRun !== 'boolean') throw new Refused('dryRun: must be true or false');
    if (BOARD_NAMES.includes(name)) return reply(boardTool(boards, name, args, dryRun));
    if (REMARK_TOOLS.some((t) => t.name === name))
      return reply(remarkTool(mockFile(folder, boards, args), name, args, dryRun));
    if (name === 'list_specs') return reply(folder.list());
    if (name === 'read_spec') return reply(folder.read(args['id']));
    if (name === 'create_spec') return reply(folder.create(args['spec'], dryRun));
    return reply(folder.apply(name, args, dryRun));
  } catch (e) {
    if (e instanceof Refused) {
      const stop = e.message.endsWith('.') ? '' : '.';
      return reply(`Refused: ${e.message}${stop} The file is unchanged.`, true);
    }
    throw e;
  }
}

type Message = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Args };

/**
 * Splits a byte stream into lines of at most `max` bytes, the newline not counted. A longer line is reported once,
 * as soon as it passes the limit, and its bytes are dropped up to its newline, so it is never held whole.
 */
function lineSplitter(max: number, onLine: (line: string) => void, onTooLong: () => void) {
  let held: Buffer[] = [];
  let size = 0;
  let dropping = false;
  return (chunk: Buffer) => {
    let start = 0;
    while (start < chunk.length) {
      const nl = chunk.indexOf(0x0a, start);
      const end = nl === -1 ? chunk.length : nl;
      if (!dropping) {
        size += end - start;
        if (size > max) {
          dropping = true;
          held = [];
          onTooLong();
        } else held.push(chunk.subarray(start, end));
      }
      if (nl === -1) return;
      if (!dropping) onLine(Buffer.concat(held).toString('utf8'));
      held = [];
      size = 0;
      dropping = false;
      start = nl + 1;
    }
  };
}

/** Answers one JSON-RPC message; a notification gets no answer (null). */
export function handle(folder: SpecFolder, m: Message, boards?: BoardFolder) {
  if (m.id === undefined || m.id === null) return null;
  const answer = (body: object) => ({ jsonrpc: '2.0', id: m.id, ...body });
  const params = m.params ?? {};
  switch (m.method) {
    case 'initialize': {
      const asked = String(params['protocolVersion']);
      return answer({
        result: {
          protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'clay', version: '0.0.0' },
        },
      });
    }
    case 'ping':
      return answer({ result: {} });
    case 'tools/list':
      return answer({ result: { tools: ALL_TOOLS } });
    case 'tools/call': {
      const name = String(params['name']);
      if (!ALL_TOOLS.some((t) => t.name === name))
        return answer({ error: { code: -32602, message: `unknown tool ${name}` } });
      return answer({
        result: callTool(folder, name, (params['arguments'] ?? {}) as Args, boards),
      });
    }
    default:
      return answer({ error: { code: -32601, message: `method not found: ${m.method}` } });
  }
}

function main(dir: string | undefined, boardsDir: string | undefined) {
  if (!dir || !existsSync(dir) || (boardsDir !== undefined && !existsSync(boardsDir))) {
    process.stderr.write(
      'Usage: node projects/clay-mcp/src/server.ts <folder of page specs> [<folder of boards>]\n',
    );
    process.exit(2);
  }
  const folder = new SpecFolder(dir);
  const boards = boardsDir === undefined ? undefined : new BoardFolder(boardsDir);
  const send = (out: object) => process.stdout.write(JSON.stringify(out) + '\n');
  const onLine = (line: string) => {
    if (!line.trim()) return;
    let m: Message;
    try {
      m = JSON.parse(line) as Message;
    } catch {
      return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } });
    }
    if (typeof m !== 'object' || m === null || Array.isArray(m))
      return send({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: 'invalid request' },
      });
    try {
      const out = handle(folder, m, boards);
      if (out) send(out);
    } catch (e) {
      send({
        jsonrpc: '2.0',
        id: m.id ?? null,
        error: { code: -32603, message: (e as Error).message },
      });
    }
  };
  const tooLong = () =>
    send({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: `line over ${MAX_LINE_BYTES} bytes: dropped` },
    });
  const split = lineSplitter(MAX_LINE_BYTES, onLine, tooLong);
  process.stdin.on('data', split);
  // A last line without its newline is still a line, as readline read it.
  process.stdin.on('end', () => split(Buffer.from('\n')));
}

if (import.meta.main) main(process.argv[2], process.argv[3]);
