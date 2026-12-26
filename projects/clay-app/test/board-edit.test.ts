import assert from 'node:assert/strict';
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
import { editBoardFile } from '../cli/board-edit.ts';

describe('editBoardFile (B-005-T01)', () => {
  let folder: string;
  let file: string;
  const change = (from: string, to: string) =>
    writeFileSync(file, readFileSync(file, 'utf8').replace(from, to));
  /** An operation that lets another writer in while it is applied: after the read, before the write. */
  const during = (other: () => void) => ({
    op: 'move',
    by: 'owner',
    id: 'todo',
    get x() {
      other();
      return 40;
    },
    y: 300,
  });

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'clay-edit-'));
    file = join(folder, 'mesh.board.json');
    copyFileSync('examples/boards/relay-mesh.board.json', file);
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  it('applies the edit again when the file changed before the write, and keeps both', () => {
    const r = editBoardFile(file, [during(() => change('"Relay north"', '"By another"'))]);
    assert.ok(r.ok);
    const saved = JSON.parse(readFileSync(file, 'utf8')) as typeof r.file;
    assert.deepEqual(saved, r.file);
    const of = (id: string) => saved.items.find((i) => i.id === id)!;
    assert.deepEqual([of('north').label, of('todo').y], ['By another', 300]);
    assert.deepEqual(readdirSync(folder), ['mesh.board.json']);
  });

  it('refuses the edit when the change in between made the board read-only', () => {
    const r = editBoardFile(file, [during(() => change('"readOnly": false', '"readOnly": true'))]);
    assert.deepEqual(r, { ok: false, reason: 'board "relay-mesh" is read-only' });
    assert.match(readFileSync(file, 'utf8'), /"y": 280/);
    assert.deepEqual(readdirSync(folder), ['mesh.board.json']);
  });
});
