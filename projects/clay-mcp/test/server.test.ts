import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {
  copyFileSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { callTool, handle, SpecFolder } from '../src/server.ts';

const EXAMPLE = 'examples/pages/relay-status.page.json';
let dir: string;
let folder: SpecFolder;
const file = () => join(dir, 'relay-status.page.json');
const text = (r: { content: { text: string }[] }) => r.content[0]!.text;
const call = (name: string, args: Record<string, unknown> = {}) => callTool(folder, name, args);
const ok = (name: string, args: Record<string, unknown>) => {
  const r = call(name, args);
  assert.equal(r.isError, undefined, text(r));
  return JSON.parse(text(r));
};
/** A refused call: a tool error with its reason, and the file byte for byte as before. */
const refused = (name: string, args: Record<string, unknown>, reason: RegExp) => {
  const before = readFileSync(file(), 'utf8');
  const r = call(name, args);
  assert.equal(r.isError, true);
  assert.match(text(r), reason);
  assert.match(text(r), /The file is unchanged\.$/);
  assert.equal(readFileSync(file(), 'utf8'), before);
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'clay-mcp-'));
  copyFileSync(EXAMPLE, file());
  folder = new SpecFolder(dir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('page spec operations (F-001-T03)', () => {
  it('lists and reads specs; a broken file is listed with its errors', () => {
    writeFileSync(join(dir, 'broken.page.json'), '{"version":2}');
    const list = ok('list_specs', {});
    assert.deepEqual(list[1], { id: 'relay-status', title: 'Relay status' });
    assert.equal(list[0].file, 'broken.page.json');
    assert.ok(list[0].errors.includes('version: must be 1'));
    assert.equal(ok('read_spec', { id: 'relay-status' }).parts.length, 3);
  });

  it('lists a spec whose id differs from its file name as an error', () => {
    const spec = {
      version: 1,
      kind: 'page',
      id: 'orders',
      title: 'Orders',
      parts: [{ id: 'a', part: 'bx-badge', text: 'New' }],
    };
    writeFileSync(join(dir, 'other.page.json'), JSON.stringify(spec));
    assert.deepEqual(ok('list_specs', {}), [
      { file: 'other.page.json', errors: ['the file names id "orders"'] },
      { id: 'relay-status', title: 'Relay status' },
    ]);
    refused('read_spec', { id: 'other' }, /the file names id "orders"/);
  });

  it('adds, updates, moves and removes parts, writing each valid result', () => {
    ok('add_part', {
      id: 'relay-status',
      parent: 'detail',
      index: 0,
      part: { id: 'orders', part: 'bx-card', inputs: { heading: 'Orders' } },
    });
    let spec = ok('update_part', {
      id: 'relay-status',
      partId: 'orders',
      inputs: { heading: 'Open orders' },
      text: '2 open',
    });
    assert.deepEqual(spec.parts[2].children[0], {
      id: 'orders',
      part: 'bx-card',
      inputs: { heading: 'Open orders' },
      text: '2 open',
    });
    ok('move_part', { id: 'relay-status', partId: 'orders', index: 0 });
    spec = ok('remove_part', { id: 'relay-status', partId: 'relays' });
    assert.deepEqual(
      spec.parts.map((p: { id: string }) => p.id),
      ['orders', 'header', 'detail'],
    );
    assert.deepEqual(JSON.parse(readFileSync(file(), 'utf8')), spec);
  });

  it('moving the last child out drops the empty children list', () => {
    ok('move_part', { id: 'relay-status', partId: 'detail-state' });
    const spec = ok('move_part', { id: 'relay-status', partId: 'detail-floor' });
    assert.equal(spec.parts[2].children, undefined);
  });

  it('puts a part in a slot and takes it out (F-024-T08)', () => {
    const at = { id: 'relay-status', partId: 'detail-state' };
    const slotOf = (spec: { parts: { children: object[] }[] }) => spec.parts[2]!.children[0]!;
    assert.deepEqual(slotOf(ok('update_part', { ...at, slot: 'bx-card-meta' })), {
      id: 'detail-state',
      part: 'bx-badge',
      inputs: { tone: 'ok' },
      text: 'Up',
      slot: 'bx-card-meta',
    });
    refused('move_part', at, /only a part inside another goes into a slot/);
    assert.equal('slot' in slotOf(ok('update_part', { ...at, slot: null })), false);
  });

  it('sets the title and removes the description', () => {
    const spec = ok('set_page', { id: 'relay-status', title: 'Relays', description: null });
    assert.equal(spec.title, 'Relays');
    assert.equal('description' in spec, false);
  });

  it('sets and removes the width the content has (F-024-T07)', () => {
    const content = { width: 395, page: 1440 };
    assert.deepEqual(ok('set_page', { id: 'relay-status', content }).content, content);
    refused('set_page', { id: 'relay-status', content: { width: 9, page: 1440 } }, /content.width/);
    assert.equal('content' in ok('set_page', { id: 'relay-status', content: null }), false);
  });

  it('creates a spec, and refuses one whose id is taken or which is invalid', () => {
    const spec = { version: 1, kind: 'page', id: 'orders', title: 'Orders', parts: [] };
    assert.equal(call('create_spec', { spec }).isError, true);
    ok('create_spec', { spec: { ...spec, parts: [{ id: 'a', part: 'bx-badge', text: 'New' }] } });
    assert.equal(JSON.parse(readFileSync(join(dir, 'orders.page.json'), 'utf8')).id, 'orders');
    const again = call('create_spec', { spec: JSON.parse(readFileSync(EXAMPLE, 'utf8')) });
    assert.match(text(again), /spec "relay-status" exists/);
  });

  it('refuses invalid operations with their reason and leaves the file unchanged', () => {
    refused(
      'add_part',
      { id: 'relay-status', part: { id: 'header', part: 'bx-badge' } },
      /repeats "header"/,
    );
    refused(
      'add_part',
      { id: 'relay-status', part: { id: 'x', part: 'card' } },
      /must be a Bricks selector/,
    );
    refused('add_part', { id: 'relay-status', parent: 'nope', part: {} }, /no part "nope"/);
    refused('add_part', { id: 'relay-status', index: 9, part: {} }, /index: must be 0 to 3/);
    refused('update_part', { id: 'relay-status', partId: 'header', text: '' }, /text: must be/);
    refused('update_part', { id: 'relay-status', partId: 'ghost' }, /no part "ghost"/);
    refused(
      'move_part',
      { id: 'relay-status', partId: 'detail', parent: 'detail-state' },
      /cannot move inside itself/,
    );
    refused('set_page', { id: 'relay-status', title: '' }, /title: must be/);
    refused('remove_part', { id: 'relay-status', partId: 'ghost' }, /no part "ghost"/);
    refused('read_spec', { id: '../secrets' }, /id: must be kebab-case/);
    refused('read_spec', { id: 'missing' }, /no spec "missing"/);
  });

  it('refuses a missing or malformed part and leaves the file unchanged', () => {
    refused('add_part', { id: 'relay-status' }, /part: must be an object/);
    refused('add_part', { id: 'relay-status', part: null }, /part: must be an object/);
    refused('add_part', { id: 'relay-status', part: 5 }, /part: must be an object/);
    refused(
      'add_part',
      {
        id: 'relay-status',
        part: {
          id: 'outer',
          part: 'bx-card',
          children: [{ id: 'inner', part: 'bx-card', children: 5 }],
        },
      },
      /children: must be a list of parts/,
    );
  });
});

describe('dry run of page spec operations (F-004-T04)', () => {
  const operations: [string, Record<string, unknown>][] = [
    ['set_page', { id: 'relay-status', title: 'Relays' }],
    ['add_part', { id: 'relay-status', part: { id: 'new', part: 'bx-badge', text: 'New' } }],
    ['update_part', { id: 'relay-status', partId: 'header', inputs: { heading: 'Relays' } }],
    ['move_part', { id: 'relay-status', partId: 'detail', index: 0 }],
    ['remove_part', { id: 'relay-status', partId: 'relays' }],
  ];
  for (const [name, args] of operations)
    it(`${name}: returns what the real call returns and leaves the file byte for byte`, () => {
      const before = readFileSync(file(), 'utf8');
      const shown = ok(name, { ...args, dryRun: true });
      assert.equal(readFileSync(file(), 'utf8'), before);
      assert.deepEqual(readdirSync(dir), ['relay-status.page.json']);
      assert.deepEqual(shown, ok(name, { ...args, dryRun: false }));
      assert.notEqual(readFileSync(file(), 'utf8'), before);
    });

  it('create_spec: returns the spec and writes no file', () => {
    const spec = {
      version: 1,
      kind: 'page',
      id: 'orders',
      title: 'Orders',
      parts: [{ id: 'a', part: 'bx-badge', text: 'New' }],
    };
    assert.deepEqual(ok('create_spec', { spec, dryRun: true }), spec);
    assert.deepEqual(readdirSync(dir), ['relay-status.page.json']);
  });

  it('a refused operation gives the reason of the real call', () => {
    const args = { id: 'relay-status', part: { id: 'header', part: 'bx-badge' } };
    refused('add_part', { ...args, dryRun: true }, /repeats "header"/);
    assert.deepEqual(call('add_part', { ...args, dryRun: true }), call('add_part', args));
    const taken = { spec: JSON.parse(readFileSync(EXAMPLE, 'utf8')) };
    refused('create_spec', { ...taken, dryRun: true }, /spec "relay-status" exists/);
  });

  it('refuses a dryRun that is not true or false, so it never writes by mistake', () => {
    refused(
      'set_page',
      { id: 'relay-status', title: 'Relays', dryRun: 'true' },
      /dryRun: must be true or false/,
    );
  });

  it('refuses an argument the tool does not know, so a misspelt dryRun never writes', () => {
    for (const word of ['dry_run', 'dryrun', 'constructor'])
      refused(
        'set_page',
        { id: 'relay-status', title: 'Relays', [word]: true },
        new RegExp(`${word}: set_page has no such argument`),
      );
  });

  it('every tool that writes offers dryRun, and no other', () => {
    const out = handle(folder, { jsonrpc: '2.0', id: 1, method: 'tools/list' }) as unknown as {
      result: { tools: { name: string; inputSchema: { properties: object } }[] };
    };
    assert.deepEqual(
      out.result.tools.filter((t) => 'dryRun' in t.inputSchema.properties).map((t) => t.name),
      [
        'create_spec',
        'set_page',
        'add_part',
        'update_part',
        'move_part',
        'remove_part',
        'create_board',
        'edit_board',
        'answer_remark',
      ],
    );
  });
});

describe('MCP over stdio (F-001-T03)', () => {
  it(
    'answers initialize, lists the tools and edits a spec through tools/call',
    { timeout: 10000 },
    async () => {
      const child = spawn(process.execPath, ['projects/clay-mcp/src/server.ts', dir]);
      const lines: string[] = [];
      let buffer = '';
      const next = () =>
        new Promise<Record<string, unknown>>((done) => {
          const tick = () =>
            lines.length ? done(JSON.parse(lines.shift()!)) : setTimeout(tick, 10);
          tick();
        });
      child.stdout.on('data', (d: Buffer) => {
        buffer += d.toString();
        const parts = buffer.split('\n');
        buffer = parts.pop()!;
        lines.push(...parts);
      });
      const send = (m: object) => child.stdin.write(JSON.stringify(m) + '\n');
      try {
        send({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: { protocolVersion: '2025-06-18' },
        });
        assert.deepEqual((await next())['result'], {
          protocolVersion: '2025-06-18',
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'clay', version: '0.0.0' },
        });
        send({ jsonrpc: '2.0', method: 'notifications/initialized' });
        send({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
        const tools = (await next())['result'] as { tools: { name: string }[] };
        assert.deepEqual(
          tools.tools.map((t) => t.name),
          [
            'list_specs',
            'read_spec',
            'create_spec',
            'set_page',
            'add_part',
            'update_part',
            'move_part',
            'remove_part',
            'list_boards',
            'read_board',
            'create_board',
            'edit_board',
            'list_remarks',
            'answer_remark',
          ],
        );
        send({
          jsonrpc: '2.0',
          id: 3,
          method: 'tools/call',
          params: { name: 'set_page', arguments: { id: 'relay-status', title: 'Mesh' } },
        });
        assert.equal(((await next())['result'] as { isError?: boolean }).isError, undefined);
        assert.equal(JSON.parse(readFileSync(file(), 'utf8')).title, 'Mesh');
        send({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'rm_rf' } });
        assert.equal(((await next())['error'] as { code: number }).code, -32602);
        child.stdin.write('not json\n');
        assert.equal(((await next())['error'] as { code: number }).code, -32700);
        child.stdin.write('null\n5\n');
        assert.equal(((await next())['error'] as { code: number }).code, -32600);
        assert.equal(((await next())['error'] as { code: number }).code, -32600);
        send({ jsonrpc: '2.0', id: 5, method: 'ping' });
        assert.deepEqual((await next())['result'], {});
      } finally {
        child.kill();
      }
    },
  );

  it(
    'answers a line over 1 MiB with an error, drops it and keeps serving (B-001-T01)',
    { timeout: 10000 },
    async () => {
      const child = spawn(process.execPath, ['projects/clay-mcp/src/server.ts', dir]);
      let out = '';
      child.stdout.on('data', (d: Buffer) => (out += d.toString()));
      const answers = () =>
        new Promise<Record<string, unknown>[]>((done) => {
          const tick = () => {
            const lines = out.split('\n').filter(Boolean);
            if (lines.length >= 3) done(lines.map((l) => JSON.parse(l)));
            else setTimeout(tick, 10);
          };
          tick();
        });
      /** A valid ping padded to `bytes` bytes, the newline not counted. */
      const ping = (id: number, bytes: number) => {
        const head = `{"jsonrpc":"2.0","id":${id},"method":"ping","params":{"pad":"`;
        return head + 'x'.repeat(bytes - head.length - 3) + '"}}';
      };
      try {
        const limit = 1024 * 1024;
        const over = ping(1, limit + 1);
        // The oversized line arrives in pieces, as a pipe delivers it.
        for (let i = 0; i < over.length; i += 65536) child.stdin.write(over.slice(i, i + 65536));
        child.stdin.write('\n' + ping(2, limit) + '\n');
        child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'ping' }) + '\n');
        const [tooLong, atLimit, after] = await answers();
        assert.deepEqual(tooLong, {
          jsonrpc: '2.0',
          id: null,
          error: { code: -32600, message: 'line over 1048576 bytes: dropped' },
        });
        assert.deepEqual(atLimit, { jsonrpc: '2.0', id: 2, result: {} });
        assert.deepEqual(after, { jsonrpc: '2.0', id: 3, result: {} });
      } finally {
        child.kill();
      }
    },
  );

  /** Writes `input` to a fresh server, ends its stdin and returns every answer it gave before exiting. */
  const session = (input: string) =>
    new Promise<Record<string, unknown>[]>((done) => {
      const child = spawn(process.execPath, ['projects/clay-mcp/src/server.ts', dir]);
      let out = '';
      child.stdout.on('data', (d: Buffer) => (out += d.toString()));
      child.on('close', () =>
        done(
          out
            .split('\n')
            .filter(Boolean)
            .map((l) => JSON.parse(l)),
        ),
      );
      child.stdin.end(input);
    });
  const tooLong = {
    jsonrpc: '2.0',
    id: null,
    error: { code: -32600, message: 'line over 1048576 bytes: dropped' },
  };

  it('answers a last line without its newline; an oversized one gets one error', async () => {
    assert.deepEqual(await session('{"jsonrpc":"2.0","id":1,"method":"ping"}'), [
      { jsonrpc: '2.0', id: 1, result: {} },
    ]);
    assert.deepEqual(await session('x'.repeat(1024 * 1024 + 1)), [tooLong]);
  });

  it('counts the limit in bytes: a multibyte line at 1 MiB is served, one byte more is dropped', async () => {
    const head = '{"jsonrpc":"2.0","id":2,"method":"ping","params":{"pad":"';
    const room = 1024 * 1024 - head.length - 3;
    // "é" is two bytes in UTF-8: the line is exactly 1 MiB in bytes, about half that in characters.
    const pad = 'é'.repeat(Math.floor(room / 2)) + 'x'.repeat(room % 2);
    const atLimit = head + pad + '"}}';
    assert.equal(Buffer.byteLength(atLimit), 1024 * 1024);
    assert.deepEqual(await session(atLimit + '\n' + atLimit.replace('"id":2', '"id":3') + 'x\n'), [
      { jsonrpc: '2.0', id: 2, result: {} },
      tooLong,
    ]);
  });

  it('answers no notification and refuses an unknown method', () => {
    assert.equal(handle(folder, { jsonrpc: '2.0', method: 'notifications/initialized' }), null);
    assert.deepEqual(handle(folder, { jsonrpc: '2.0', id: 9, method: 'resources/list' }), {
      jsonrpc: '2.0',
      id: 9,
      error: { code: -32601, message: 'method not found: resources/list' },
    });
  });
});
