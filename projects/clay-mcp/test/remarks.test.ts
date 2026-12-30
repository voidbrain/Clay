import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { mockVersion } from '../../clay-app/cli/approval.ts';
import { addRemark } from '../../clay-app/cli/remarks.ts';
import { BoardFolder, callTool, SpecFolder } from '../src/server.ts';

let dir: string;
const mock = () => join(dir, 'relay-status.page.json');
const remarksFile = () => join(dir, 'relay-status.page.remarks.json');
const text = (r: { content: { text: string }[] }) => r.content[0]!.text;
const call = (name: string, args: Record<string, unknown> = {}) =>
  callTool(new SpecFolder(dir), name, args, new BoardFolder(dir));
const version = (path: string) => mockVersion(readFileSync(path, 'utf8'));
const remark = (path: string, part: string, words: string) =>
  assert.deepEqual(addRemark(path, { part, text: words, version: version(path) }, 'owner'), {
    ok: true,
  });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'clay-mcp-remarks-'));
  copyFileSync('examples/pages/relay-status.page.json', mock());
  remark(mock(), 'relays', 'Show the queue as a bar.');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

// F-024-T02: an agent lists the remarks and marks one answered.
describe('remarks through the MCP server (F-024-T02)', () => {
  it('lists the remarks of a mock', () => {
    const r = call('list_remarks', { id: 'relay-status' });
    assert.equal(r.isError, undefined, text(r));
    const said = JSON.parse(text(r)) as {
      version: string;
      remarks: { id: string; version: string; answered?: unknown }[];
    };
    const list = said.remarks;
    assert.equal(said.version, version(mock()), 'the version now, to compare with each remark');
    assert.equal(list[0]?.version, said.version);
    assert.equal(list.length, 1);
    assert.equal(list[0]?.id, 'r-1');
    assert.equal(list[0]?.answered, undefined);
  });

  it('marks a remark answered by the agent, with the day and a note', () => {
    const r = call('answer_remark', { id: 'relay-status', remark: 'r-1', note: 'Done in v2.' });
    assert.equal(r.isError, undefined, text(r));
    const saved = JSON.parse(readFileSync(remarksFile(), 'utf8')) as {
      remarks: { answered?: unknown }[];
    };
    assert.deepEqual(saved.remarks[0]?.answered, {
      by: 'agent',
      day: new Date().toISOString().slice(0, 10),
      note: 'Done in v2.',
    });
  });

  it('keeps a remark on a part that is gone readable, marked gone', () => {
    const spec = JSON.parse(readFileSync(mock(), 'utf8')) as { parts: { id: string }[] };
    spec.parts = spec.parts.filter((p) => p.id !== 'relays');
    writeFileSync(mock(), JSON.stringify(spec));
    const said = JSON.parse(text(call('list_remarks', { id: 'relay-status' }))) as {
      remarks: { text: string; gone?: boolean }[];
    };
    assert.equal(said.remarks[0]?.gone, true);
    assert.equal(said.remarks[0]?.text, 'Show the queue as a bar.');
  });

  it('refuses an unknown remark or mock, and leaves the file unchanged', () => {
    const before = readFileSync(remarksFile(), 'utf8');
    for (const [name, args, reason] of [
      ['answer_remark', { id: 'relay-status', remark: 'r-9' }, /no remark "r-9"/],
      ['answer_remark', { id: 'nothing', remark: 'r-1' }, /no mock "nothing"/],
      ['list_remarks', { id: '../x' }, /kebab-case/],
      ['list_remarks', { id: 'relay-status', kind: 'mock' }, /kind: must be page or board/],
      [
        'answer_remark',
        { id: 'relay-status', remark: 'r-1', note: 'x'.repeat(1001) },
        /1000 characters/,
      ],
    ] as const) {
      const r = call(name, args);
      assert.equal(r.isError, true);
      assert.match(text(r), reason);
    }
    assert.equal(readFileSync(remarksFile(), 'utf8'), before);
  });
  it('answers a dry run as the real call and writes nothing (as every tool that writes)', () => {
    const before = readFileSync(remarksFile(), 'utf8');
    const args = { id: 'relay-status', remark: 'r-1', dryRun: true };
    const r = call('answer_remark', args);
    assert.equal(r.isError, undefined, text(r));
    assert.equal((JSON.parse(text(r)) as { answered: { by: string } }).answered.by, 'agent');
    assert.equal(readFileSync(remarksFile(), 'utf8'), before);
    assert.match(text(call('answer_remark', { ...args, remark: 'r-9' })), /no remark "r-9"/);
  });

  it('asks which one when a page and a board have the same id', () => {
    const board = join(dir, 'relay-status.board.json');
    const file = JSON.parse(
      readFileSync('examples/boards/relay-mesh.board.json', 'utf8'),
    ) as object;
    writeFileSync(board, JSON.stringify({ ...file, id: 'relay-status' }));
    remark(board, 'north', 'Move it left.');
    const unsure = call('list_remarks', { id: 'relay-status' });
    assert.equal(unsure.isError, true);
    assert.match(text(unsure), /a page and a board.*kind/);
    for (const [kind, part] of [
      ['page', 'relays'],
      ['board', 'north'],
    ]) {
      const said = JSON.parse(text(call('list_remarks', { id: 'relay-status', kind }))) as {
        remarks: { part: string }[];
      };
      assert.deepEqual(
        said.remarks.map((r) => r.part),
        [part],
      );
    }
  });
});
