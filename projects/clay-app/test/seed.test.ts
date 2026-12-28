import assert from 'node:assert/strict';
import {
  chmodSync,
  copyFileSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { request, type Server } from 'node:http';
import { parseBoardFile } from '../../clay/src/spec/board.ts';
import { solutionBoard } from '../cli/seed.ts';
import { serveMock } from '../cli/server.ts';

// An invented solution: its own repository and three more, one without an emoji.
const SOLUTION = JSON.stringify({
  schemaVersion: 1,
  id: 'hub',
  emoji: '🛰️',
  label: 'Hub',
  repositories: [
    { id: 'relay', emoji: '📡', label: 'Relay' },
    { id: 'mesh', emoji: '🕸️', label: 'Mesh' },
    { id: 'probe', emoji: '🔭', label: 'Probe' },
    { id: 'beacon', label: 'Beacon' },
  ],
});

describe('solutionBoard (F-002-T05)', () => {
  it('seeds one project card per repository, the solution first, in a grid of four, descriptions empty', () => {
    const r = solutionBoard(SOLUTION, 'ecosystem', 'Ecosystem');
    assert.ok(r.ok, r.ok ? '' : r.errors.join());
    const { items, links } = r.file;
    assert.deepEqual(
      items.map((i) => [i.id, i.kind, i.icon, i.label, i.description]),
      [
        ['hub', 'project', '🛰️', 'Hub', ''],
        ['relay', 'project', '📡', 'Relay', ''],
        ['mesh', 'project', '🕸️', 'Mesh', ''],
        ['probe', 'project', '🔭', 'Probe', ''],
        ['beacon', 'project', undefined, 'Beacon', ''],
      ],
    );
    assert.deepEqual(
      items.map((i) => [i.x, i.y]),
      [
        [0, 0],
        [280, 0],
        [560, 0],
        [840, 0],
        [0, 180],
      ],
    );
    assert.deepEqual(links, []);
  });

  it('refuses a solution that is not JSON, has no repository list or a repository without a label', () => {
    const errors = (text: string, id = 'ecosystem') => {
      const r = solutionBoard(text, id, 'Ecosystem');
      return r.ok ? [] : r.errors;
    };
    assert.deepEqual(errors('{'), ['solution: not valid JSON']);
    assert.deepEqual(errors('{"id":"hub","label":"Hub"}'), [
      'solution: repositories must be a list',
    ]);
    assert.deepEqual(errors('{"id":"hub","label":"Hub","repositories":[{"id":"relay"}]}'), [
      'repository 1: needs an id and a label',
    ]);
    assert.deepEqual(errors(SOLUTION, 'Not Kebab'), ['id: must be kebab-case']);
    const twice = JSON.stringify({
      id: 'hub',
      label: 'Hub',
      repositories: [{ id: 'hub', label: 'Again' }],
    });
    assert.deepEqual(errors(twice), [
      'board: Invalid surface props: each item or link id must be unique.',
    ]);
  });
});

describe('clay:open saves the owner board edits (F-002-T05)', () => {
  const PORT = 4508;
  const base = `http://127.0.0.1:${PORT}/clay/open.json`;
  let folder: string;
  let file: string;
  let server: Server;
  const put = (body: string, origin = `http://127.0.0.1:${PORT}`) =>
    fetch(base, { method: 'PUT', body, headers: { origin } });

  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-seed-'));
    file = join(folder, 'mesh.board.json');
    copyFileSync('examples/boards/relay-mesh.board.json', file);
    server = await serveMock(folder, {
      file,
      theme: 'base',
      mode: 'light',
      sizes: [390],
      port: PORT,
    });
  });
  after(async () => {
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  /** An edit as the page sends it: Bricks' board operation (B-005-T01). */
  const EDIT = JSON.stringify({ op: 'move', by: 'owner', id: 'north', x: 50, y: 60 });

  it('applies the edit the open page sends to the file, and serves it back', async () => {
    const res = await put(EDIT);
    assert.equal(res.status, 204);
    const saved = parseBoardFile(readFileSync(file, 'utf8'));
    assert.ok(saved.ok);
    assert.equal(saved.file.items.find((i) => i.id === 'north')!.x, 50);
    assert.equal(saved.file.items.length, 4);
    const served = (await (await fetch(base)).json()) as { text: string };
    assert.equal(served.text, readFileSync(file, 'utf8'));
  });

  it('refuses an invalid edit or another origin and leaves the file as it was', async () => {
    const before = readFileSync(file, 'utf8');
    for (const body of ['{"op":"paint","by":"owner","id":"north"}', '{"op":', 'null', '[]'])
      assert.equal((await put(body)).status, 400, body);
    const foreign = await put(EDIT, 'http://example.test');
    assert.equal(foreign.status, 403);
    assert.equal(readFileSync(file, 'utf8'), before);
  });

  it('takes the page opened at localhost on the same port as its own origin', async () => {
    const res = await put(EDIT, `http://localhost:${PORT}`);
    assert.equal(res.status, 204);
    const other = await put(EDIT, `http://localhost:${PORT + 1}`);
    assert.equal(other.status, 403);
  });

  it('keeps the board file mode when it saves', async () => {
    chmodSync(file, 0o600);
    const res = await put(EDIT);
    assert.equal(res.status, 204);
    assert.equal(statSync(file).mode & 0o777, 0o600);
    chmodSync(file, 0o644);
  });

  it('answers 500 when the write fails, leaves no temp file and keeps serving', async () => {
    const before = readFileSync(file, 'utf8');
    chmodSync(folder, 0o555);
    try {
      const res = await put(EDIT);
      assert.equal(res.status, 500);
      assert.match(await res.text(), /not saved/);
    } finally {
      chmodSync(folder, 0o755);
    }
    assert.deepEqual(readdirSync(folder), ['mesh.board.json']);
    assert.equal(readFileSync(file, 'utf8'), before);
    assert.equal((await fetch(base)).status, 200);
  });

  it('refuses an edit over 1 MB with 413 and keeps serving', async () => {
    const before = readFileSync(file, 'utf8');
    const res = await put(' '.repeat(1_100_000) + EDIT);
    assert.equal(res.status, 413);
    assert.equal(readFileSync(file, 'utf8'), before);
    assert.equal((await fetch(base)).status, 200);
  });

  it('survives an upload aborted half way and leaves the file as it was', async () => {
    const before = readFileSync(file, 'utf8');
    await new Promise<void>((done) => {
      const req = request(base, {
        method: 'PUT',
        headers: { origin: `http://127.0.0.1:${PORT}`, 'content-length': '5000' },
      });
      req.on('error', () => done());
      req.write(before.slice(0, 100), () => setTimeout(() => (req.destroy(), done()), 50));
    });
    assert.equal(readFileSync(file, 'utf8'), before);
    assert.equal((await fetch(base)).status, 200);
  });
});
