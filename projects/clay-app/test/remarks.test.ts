import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import { mockVersion } from '../cli/approval.ts';
import { readLibrary } from '../cli/library.ts';
import { FIRST_PAGE, serveMock } from '../cli/server.ts';

// F-024-T02: the owner writes a remark on a part of the open mock, kept in a file beside it.
describe('remarks on an open mock (F-024-T02)', () => {
  const PORT = 4513;
  const SOURCE = 'examples/pages/relay-status.page.json';
  let folder: string;
  let mock: string;
  let remarks: string;
  let server: Server;
  const address = `http://127.0.0.1:${PORT}/clay/remarks.json`;
  const text = () => readFileSync(mock, 'utf8');
  const write = (body: unknown, init: RequestInit = {}, query = '') =>
    fetch(address + query, {
      method: 'POST',
      body:
        typeof body === 'string'
          ? body
          : JSON.stringify({ version: mockVersion(text()), ...(body as object) }),
      ...init,
    });
  const read = async () => (await fetch(address)).json() as Promise<Record<string, unknown>>;
  const files = () => readdirSync(folder).sort();

  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-remarks-'));
    mock = join(folder, 'relay-status.page.json');
    remarks = join(folder, 'relay-status.page.remarks.json');
    server = await serveMock(folder, {
      theme: 'base',
      mode: 'light',
      sizes: [1440, 390],
      file: mock,
      port: PORT,
    });
  });
  beforeEach(() => {
    rmSync(remarks, { force: true });
    copyFileSync(SOURCE, mock);
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  it('writes the remark beside the mock with the part, the version, the author and the day', async () => {
    const empty = await read();
    assert.equal(empty['version'], mockVersion(text()));
    assert.deepEqual(empty['remarks'], []);
    assert.deepEqual(
      (empty['parts'] as { id: string }[]).map((p) => p.id),
      ['header', 'relays', 'detail', 'detail-state', 'detail-floor'],
      'the parts a remark may name, at any depth',
    );
    const before = text();
    const res = await write({ part: 'relays', text: 'Show the queue as a bar.' });
    assert.equal(res.status, 204);
    const saved = JSON.parse(readFileSync(remarks, 'utf8')) as { remarks: unknown[] };
    assert.deepEqual(saved.remarks, [
      {
        id: 'r-1',
        part: 'relays',
        version: mockVersion(text()),
        by: 'owner',
        day: new Date().toISOString().slice(0, 10),
        text: 'Show the queue as a bar.',
      },
    ]);
    assert.equal(text(), before, 'the page spec itself is never written');
    assert.deepEqual(files(), ['relay-status.page.json', 'relay-status.page.remarks.json']);
    await write({ part: 'header', text: 'Second.' });
    assert.deepEqual(
      ((await read())['remarks'] as { id: string }[]).map((r) => r.id),
      ['r-1', 'r-2'],
    );
  });

  it('refuses a request from another origin, and writes nothing', async () => {
    const res = await write(
      { part: 'relays', text: 'x' },
      { headers: { origin: 'http://evil.example' } },
    );
    assert.equal(res.status, 403);
    assert.match(await res.text(), /Only the Clay page/);
    assert.equal(existsSync(remarks), false);
  });

  it('refuses a body over the stated size, and writes nothing', async () => {
    const res = await write({ part: 'relays', text: 'a'.repeat(10_000) });
    assert.equal(res.status, 413);
    assert.match(await res.text(), /too large/);
    assert.equal(existsSync(remarks), false);
  });

  it('refuses invalid data, each with its reason, and writes nothing', async () => {
    const reasons: [unknown, RegExp][] = [
      ['not json', /not JSON/],
      [{}, /a part, a text and the version/],
      [{ part: 'relays' }, /a part, a text and the version/],
      [{ part: 'relays', text: '   ' }, /text/],
      [{ part: 'relays', text: 'x'.repeat(1001) }, /text/],
      [{ part: 'relays', text: 'x', version: 'v1' }, /a part, a text and the version/],
      [{ part: 'relays', text: 'x', by: 'agent' }, /a part, a text and the version/],
    ];
    for (const [body, reason] of reasons) {
      const res = await write(body);
      assert.equal(res.status, 400, JSON.stringify(body));
      assert.match(await res.text(), reason);
    }
    assert.equal(existsSync(remarks), false);
  });

  it('keeps the version the owner was shown, also when the mock changed since', async () => {
    const shown = mockVersion(text());
    writeFileSync(mock, text().replace('Relay status', 'Relay status now'));
    assert.notEqual(mockVersion(text()), shown);
    assert.equal((await write({ part: 'relays', text: 'x', version: shown })).status, 204);
    const now = (await read())['remarks'] as { version: string }[];
    assert.equal(now[0]?.version, shown);
  });

  it('says that a damaged remarks file cannot be read, and never writes over it', async () => {
    for (const damaged of ['{ half', '{}', '{ "remarks": "mine" }', '{ "remarks": [1] }']) {
      writeFileSync(remarks, damaged);
      const got = await fetch(address);
      assert.equal(got.status, 500, damaged);
      assert.match(await got.text(), /relay-status\.page\.remarks\.json cannot be read/);
      assert.equal((await write({ part: 'relays', text: 'x' })).status, 500, damaged);
      assert.equal(readFileSync(remarks, 'utf8'), damaged);
    }
  });

  it("refuses a part the mock doesn't have, and writes nothing", async () => {
    const res = await write({ part: 'no-such-part', text: 'x' });
    assert.equal(res.status, 404);
    assert.match(await res.text(), /no part "no-such-part"/);
    assert.equal(existsSync(remarks), false);
  });

  it('keeps a remark readable once its part is gone, marked as gone', async () => {
    await write({ part: 'relays', text: 'Keep me.' });
    const spec = JSON.parse(text()) as { parts: { id: string }[] };
    spec.parts = spec.parts.filter((p) => p.id !== 'relays');
    writeFileSync(mock, JSON.stringify(spec));
    const now = (await read())['remarks'] as { text: string; gone?: boolean }[];
    assert.equal(now[0]?.text, 'Keep me.');
    assert.equal(now[0]?.gone, true);
  });
});

// The first page (F-022-T01) serves every listed file by its key: a remark goes beside the one the key names.
describe('remarks on a file of the first page (F-024-T02)', () => {
  const PORT = 4514;
  let root: string;
  let design: string;
  let server: Server;
  const address = (key: string) =>
    `http://127.0.0.1:${PORT}/clay/remarks.json?file=${encodeURIComponent(key)}`;
  const body = (mock: string, part: string) =>
    JSON.stringify({ part, text: 'x', version: mockVersion(readFileSync(mock, 'utf8')) });
  const page = () => join(design, 'relay.page.json');
  const board = () => join(design, 'relay.board.json');
  const outside = () => join(root, 'outside', 'secret.page.json');

  before(async () => {
    root = realpathSync(mkdtempSync(join(tmpdir(), 'clay-remarks-list-')));
    design = join(root, 'design');
    mkdirSync(design);
    mkdirSync(join(root, 'outside'));
    copyFileSync('examples/pages/relay-status.page.json', page());
    copyFileSync('examples/boards/relay-mesh.board.json', board());
    copyFileSync('examples/pages/relay-status.page.json', outside());
    symlinkSync(outside(), join(design, 'link.page.json'));
    const settings = join(root, 'settings.json');
    writeFileSync(settings, JSON.stringify({ folders: [design] }));
    server = await serveMock(root, { ...FIRST_PAGE, port: PORT, settings });
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(root, { recursive: true, force: true });
  });

  it('refuses a path, a link that leads outside and an unknown key, and writes nothing', async () => {
    const keyOf = (path: string) => createHash('sha256').update(path).digest('hex').slice(0, 16);
    for (const key of [
      '../outside/secret.page.json',
      outside(),
      keyOf(outside()),
      keyOf(join(design, 'link.page.json')),
      '',
    ]) {
      const res = await fetch(address(key), { method: 'POST', body: body(outside(), 'relays') });
      assert.equal(res.status, 404, key);
      assert.match(await res.text(), /not in the list/);
    }
    assert.deepEqual(readdirSync(join(root, 'outside')), ['secret.page.json']);
    assert.deepEqual(
      readdirSync(design).filter((f) => f.includes('remarks')),
      [],
    );
  });

  it('keeps the remarks of a page and a board of one name apart', async () => {
    const keys = Object.fromEntries(
      readLibrary(join(root, 'settings.json')).groups.flatMap((g) =>
        g.files.map((f) => [f.kind, f.key]),
      ),
    ) as Record<'page' | 'board', string>;
    const on = async (kind: 'page' | 'board') =>
      (await (await fetch(address(keys[kind]))).json()) as {
        parts: { id: string; label: string }[];
        remarks: { part: string; gone?: true }[];
      };
    await fetch(address(keys.page), { method: 'POST', body: body(page(), 'relays') });
    await fetch(address(keys.board), { method: 'POST', body: body(board(), 'north') });
    assert.deepEqual(
      (await on('page')).remarks.map((r) => [r.part, r.gone]),
      [['relays', undefined]],
    );
    const shown = await on('board');
    assert.deepEqual(
      shown.remarks.map((r) => [r.part, r.gone]),
      [['north', undefined]],
    );
    // A board's item is known to the owner by its words, not its id.
    assert.deepEqual(shown.parts[1], { id: 'north', label: 'Relay north (north)' });
  });
});
