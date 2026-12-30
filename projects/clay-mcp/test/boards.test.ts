import assert from 'node:assert/strict';
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { BoardFolder, callTool, handle, SpecFolder } from '../src/server.ts';

const EXAMPLE = 'examples/boards/relay-mesh.board.json';
let dir: string;
let boards: BoardFolder;
const file = () => join(dir, 'relay-mesh.board.json');
const text = (r: { content: { text: string }[] }) => r.content[0]!.text;
const call = (name: string, args: Record<string, unknown> = {}) =>
  callTool(new SpecFolder(dir), name, args, boards);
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
  dir = mkdtempSync(join(tmpdir(), 'clay-mcp-boards-'));
  copyFileSync(EXAMPLE, file());
  boards = new BoardFolder(dir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('board operations (F-001-T08)', () => {
  it('lists and reads boards; a broken file is listed with its errors', () => {
    writeFileSync(join(dir, 'broken.board.json'), '{"version":1,');
    const list = ok('list_boards', {});
    assert.deepEqual(list, [
      { file: 'broken.board.json', errors: ['file: not valid JSON'] },
      { id: 'relay-mesh', title: 'Relay mesh' },
    ]);
    assert.equal(ok('read_board', { id: 'relay-mesh' }).items.length, 4);
  });

  it('lists a board whose id differs from its file name as an error', () => {
    const board = {
      version: 1,
      kind: 'board',
      id: 'orders',
      title: 'Orders',
      readOnly: false,
      items: [],
      links: [],
    };
    writeFileSync(join(dir, 'other.board.json'), JSON.stringify(board));
    assert.deepEqual(ok('list_boards', {}), [
      { file: 'other.board.json', errors: ['the file names id "orders"'] },
      { id: 'relay-mesh', title: 'Relay mesh' },
    ]);
    refused('read_board', { id: 'other' }, /the file names id "orders"/);
  });

  it('applies Bricks board operations as the agent and writes the result', () => {
    const board = ok('edit_board', {
      id: 'relay-mesh',
      ops: [
        {
          op: 'add',
          item: { id: 'east', kind: 'box', x: 600, y: 60, w: 160, h: 80, label: 'Relay east' },
        },
        { op: 'connect', link: { id: 'south-east', from: 'south', to: 'east' } },
        { op: 'move', id: 'todo', x: 40, y: 300 },
        { op: 'label', by: 'owner', id: 'north', label: 'Relay north 1' },
      ],
    });
    assert.equal(board.items.find((i: { id: string }) => i.id === 'east').label, 'Relay east');
    assert.equal(board.links.length, 2);
    assert.equal(board.items.find((i: { id: string }) => i.id === 'todo').y, 300);
    assert.equal(board.items.find((i: { id: string }) => i.id === 'north').label, 'Relay north 1');
    assert.deepEqual(JSON.parse(readFileSync(file(), 'utf8')), board);
  });

  it('keeps an edit saved between its read and its write (B-005-T01)', () => {
    /** The owner's page saves while the agent's operation is being read. */
    const owner = () => {
      const board = JSON.parse(readFileSync(file(), 'utf8'));
      board.items.find((i: { id: string }) => i.id === 'north').label = 'By the owner';
      writeFileSync(file(), JSON.stringify(board));
      return 40;
    };
    const op = {
      op: 'move',
      id: 'todo',
      get x() {
        return owner();
      },
      y: 300,
    };
    const { items } = ok('edit_board', { id: 'relay-mesh', ops: [op] });
    const saved = JSON.parse(readFileSync(file(), 'utf8')).items;
    assert.deepEqual(saved, items);
    const of = (id: string) => saved.find((i: { id: string }) => i.id === id);
    assert.deepEqual([of('north').label, of('todo').y], ['By the owner', 300]);
  });

  it('creates a board, and refuses one whose id is taken or which is invalid', () => {
    const board = {
      version: 1,
      kind: 'board',
      id: 'orders',
      title: 'Orders',
      readOnly: false,
      items: [],
      links: [],
    };
    ok('create_board', { board });
    assert.equal(JSON.parse(readFileSync(join(dir, 'orders.board.json'), 'utf8')).id, 'orders');
    assert.match(text(call('create_board', { board })), /board "orders" exists/);
    const bad = call('create_board', { board: { ...board, id: 'Other', kind: 'page' } });
    assert.match(text(bad), /kind: must be "board"; id: must be kebab-case/);
  });

  it('refuses invalid operations all or nothing, with their reason, and leaves the file unchanged', () => {
    refused(
      'edit_board',
      {
        id: 'relay-mesh',
        ops: [
          { op: 'move', id: 'north', x: 0, y: 0 },
          { op: 'move', id: 'gone', x: 0, y: 0 },
        ],
      },
      /no item or link 'gone'/,
    );
    refused('edit_board', { id: 'relay-mesh', ops: [{ op: 'paint', id: 'north' }] }, /op/);
    refused('edit_board', { id: 'relay-mesh', ops: [] }, /operations/);
    refused('edit_board', { id: 'relay-mesh', ops: 'move north' }, /ops: must be a list/);
    refused(
      'edit_board',
      { id: 'relay-mesh', ops: [{ op: 'connect', link: { id: 'x', from: 'north', to: 'north' } }] },
      /link/,
    );
    refused('read_board', { id: '../secrets' }, /id: must be kebab-case/);
    refused('edit_board', { id: 'missing', ops: [] }, /no board "missing"/);
  });

  it('creates every item and link as the agent, whatever by it sends', () => {
    const board = {
      version: 1,
      kind: 'board',
      id: 'orders',
      title: 'Orders',
      readOnly: false,
      items: [
        { id: 'a', kind: 'box', x: 0, y: 0, w: 100, h: 60, label: 'A', by: 'owner' },
        { id: 'b', kind: 'box', x: 200, y: 0, w: 100, h: 60, label: 'B' },
      ],
      links: [{ id: 'a-b', from: 'a', to: 'b', by: 'owner' }],
    };
    const made = ok('create_board', { board });
    const saved = JSON.parse(readFileSync(join(dir, 'orders.board.json'), 'utf8'));
    assert.deepEqual(made, saved);
    assert.deepEqual(
      [...saved.items, ...saved.links].map((x: { by?: string }) => x.by),
      ['agent', 'agent', 'agent'],
    );
  });

  it("refuses to create a read-only board: a generated view is not an agent's", () => {
    const board = {
      version: 1,
      kind: 'board',
      id: 'orders',
      title: 'Orders',
      readOnly: true,
      items: [],
      links: [],
    };
    const r = call('create_board', { board });
    assert.equal(r.isError, true);
    assert.match(text(r), /readOnly: an agent creates editable boards only/);
    assert.equal(existsSync(join(dir, 'orders.board.json')), false);
  });

  it('ends a refusal with one full stop', () => {
    const r = call('edit_board', {
      id: 'relay-mesh',
      ops: [{ op: 'move', id: 'zz', x: 0, y: 0 }],
    });
    assert.match(text(r), /'zz'\. The file is unchanged\.$/);
  });

  it('refuses to edit a read-only board', () => {
    const board = JSON.parse(readFileSync(file(), 'utf8'));
    writeFileSync(file(), JSON.stringify({ ...board, readOnly: true }));
    refused(
      'edit_board',
      { id: 'relay-mesh', ops: [{ op: 'move', id: 'north', x: 0, y: 0 }] },
      /read-only/,
    );
  });

  it('dry run (F-004-T04): edit_board returns what the real call returns and leaves the file', () => {
    const args = { id: 'relay-mesh', ops: [{ op: 'move', id: 'north', x: 0, y: 0 }] };
    const before = readFileSync(file(), 'utf8');
    const shown = ok('edit_board', { ...args, dryRun: true });
    assert.equal(readFileSync(file(), 'utf8'), before);
    assert.deepEqual(readdirSync(dir), ['relay-mesh.board.json']);
    assert.deepEqual(shown, ok('edit_board', args));
    assert.notEqual(readFileSync(file(), 'utf8'), before);
  });

  it('dry run (F-004-T04): create_board returns the board and writes no file', () => {
    const board = {
      version: 1,
      kind: 'board',
      id: 'orders',
      title: 'Orders',
      readOnly: false,
      items: [],
      links: [],
    };
    assert.equal(ok('create_board', { board, dryRun: true }).id, 'orders');
    assert.equal(existsSync(join(dir, 'orders.board.json')), false);
  });

  it('dry run (F-004-T04): a refused edit_board gives the reason of the real call', () => {
    const args = { id: 'relay-mesh', ops: [{ op: 'move', id: 'gone', x: 0, y: 0 }] };
    refused('edit_board', { ...args, dryRun: true }, /no item or link 'gone'/);
    assert.deepEqual(call('edit_board', { ...args, dryRun: true }), call('edit_board', args));
    refused('edit_board', { ...args, dryRun: 1 }, /dryRun: must be true or false/);
    refused('edit_board', { ...args, dry_run: true }, /dry_run: edit_board has no such argument/);
  });

  it('refuses board tools when the server has no boards folder', () => {
    const r = callTool(new SpecFolder(dir), 'list_boards', {});
    assert.equal(r.isError, true);
    assert.match(text(r), /no boards folder/);
  });

  it('serves the board tools through tools/call', () => {
    const out = handle(
      new SpecFolder(dir),
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'read_board', arguments: { id: 'relay-mesh' } },
      },
      boards,
    ) as unknown as { result: { content: { text: string }[] } };
    assert.equal(JSON.parse(text(out.result)).id, 'relay-mesh');
  });
});
