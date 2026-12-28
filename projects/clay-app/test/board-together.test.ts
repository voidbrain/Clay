import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import { BoardFolder } from '../../clay-mcp/src/server.ts';
import { parseBoardFile } from '../../clay/src/spec/board.ts';
import { serveMock } from '../cli/server.ts';

// One board file, edited by the open page over HTTP and by an agent through the MCP server's edit_board.
describe('a board edited from two places at once (B-005-T01)', () => {
  const PORT = 4510;
  let folder: string;
  let file: string;
  let server: Server;
  const page = (op: unknown) =>
    fetch(`http://127.0.0.1:${PORT}/clay/open.json`, { method: 'PUT', body: JSON.stringify(op) });
  const item = (id: string) => {
    const r = parseBoardFile(readFileSync(file, 'utf8'));
    assert.ok(r.ok);
    return r.file.items.find((i) => i.id === id);
  };

  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-together-'));
    file = join(folder, 'relay-mesh.board.json');
    const look = { theme: 'base', mode: 'light', sizes: [1440, 390] } as const;
    server = await serveMock(folder, { ...look, sizes: [...look.sizes], file, port: PORT });
  });
  beforeEach(() => copyFileSync('examples/boards/relay-mesh.board.json', file));
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  it("keeps the page's edit and the agent's", async () => {
    const agent = new BoardFolder(folder);
    const moved = await page({ op: 'move', by: 'owner', id: 'north', x: 50, y: 60 });
    assert.equal(moved.status, 204);
    agent.edit('relay-mesh', [{ op: 'label', id: 'south', label: 'Relay south 2' }]);
    const noted = await page({ op: 'label', by: 'owner', id: 'todo', label: 'Done' });
    assert.equal(noted.status, 204);
    assert.deepEqual(
      [item('north')!.x, item('south')!.label, item('todo')!.label],
      [50, 'Relay south 2', 'Done'],
    );
  });

  it('refuses an edit of an item that is gone, with its reason, and leaves the file as it was', async () => {
    const board = JSON.parse(readFileSync(file, 'utf8')) as { items: { id: string }[] };
    board.items = board.items.filter((i) => i.id !== 'todo');
    writeFileSync(file, JSON.stringify(board));
    const before = readFileSync(file, 'utf8');
    const res = await page({ op: 'move', by: 'owner', id: 'todo', x: 0, y: 0 });
    assert.equal(res.status, 400);
    assert.match(await res.text(), /no item or link 'todo'/);
    assert.equal(readFileSync(file, 'utf8'), before);
  });

  it('refuses the whole board that a page opened before this change still sends', async () => {
    const before = readFileSync(file, 'utf8');
    const res = await page({ ...(JSON.parse(before) as object), title: 'Old copy' });
    assert.equal(res.status, 400);
    assert.equal(readFileSync(file, 'utf8'), before);
  });
});
