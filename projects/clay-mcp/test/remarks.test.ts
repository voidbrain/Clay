import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { addRemark } from '../../clay-app/cli/remarks.ts';
import { callTool, SpecFolder } from '../src/server.ts';

let dir: string;
const mock = () => join(dir, 'relay-status.page.json');
const remarksFile = () => join(dir, 'relay-status.remarks.json');
const text = (r: { content: { text: string }[] }) => r.content[0]!.text;
const call = (name: string, args: Record<string, unknown> = {}) =>
  callTool(new SpecFolder(dir), name, args);

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'clay-mcp-remarks-'));
  copyFileSync('examples/pages/relay-status.page.json', mock());
  addRemark(mock(), { part: 'relays', text: 'Show the queue as a bar.' }, 'owner');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

// F-024-T02: an agent lists the remarks and marks one answered.
describe('remarks through the MCP server (F-024-T02)', () => {
  it('lists the remarks of a mock', () => {
    const r = call('list_remarks', { id: 'relay-status' });
    assert.equal(r.isError, undefined, text(r));
    const list = JSON.parse(text(r)) as { id: string; text: string; answered?: unknown }[];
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
    const list = JSON.parse(text(call('list_remarks', { id: 'relay-status' }))) as {
      gone?: boolean;
    }[];
    assert.equal(list[0]?.gone, true);
  });

  it('refuses an unknown remark or mock, and leaves the file unchanged', () => {
    const before = readFileSync(remarksFile(), 'utf8');
    for (const [name, args, reason] of [
      ['answer_remark', { id: 'relay-status', remark: 'r-9' }, /no remark "r-9"/],
      ['answer_remark', { id: 'nothing', remark: 'r-1' }, /no mock "nothing"/],
      ['list_remarks', { id: '../x' }, /kebab-case/],
    ] as const) {
      const r = call(name, args);
      assert.equal(r.isError, true);
      assert.match(text(r), reason);
    }
    assert.equal(readFileSync(remarksFile(), 'utf8'), before);
  });
});
