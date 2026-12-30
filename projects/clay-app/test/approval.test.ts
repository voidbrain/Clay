import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import { mockVersion } from '../cli/approval.ts';
import { readLibrary } from '../cli/library.ts';
import { serveMock } from '../cli/server.ts';

// F-024-T03: the owner approves the open mock; the approval names the version, the hash of the file.
describe('approving an open mock (F-024-T03)', () => {
  const PORT = 4511;
  const SOURCE = 'examples/pages/relay-status.page.json';
  let folder: string;
  let mock: string;
  let approval: string;
  let server: Server;
  const address = `http://127.0.0.1:${PORT}/clay/approval.json`;
  const text = () => readFileSync(mock, 'utf8');
  const approve = (body: unknown, init: RequestInit = {}, query = '') =>
    fetch(address + query, {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
      ...init,
    });
  const state = async () => (await fetch(address)).json() as Promise<Record<string, unknown>>;
  const files = () => readdirSync(folder).sort();

  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-approval-'));
    mock = join(folder, 'relay-status.page.json');
    approval = join(folder, 'relay-status.page.approval.json');
    const look = { theme: 'base', mode: 'light', sizes: [1440, 390] } as const;
    server = await serveMock(folder, { ...look, sizes: [...look.sizes], file: mock, port: PORT });
  });
  beforeEach(() => {
    rmSync(approval, { force: true });
    copyFileSync(SOURCE, mock);
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  it("defines a mock's version as the sha-256 of its file", () => {
    assert.equal(mockVersion('{"a":1}'), createHash('sha256').update('{"a":1}').digest('hex'));
    assert.notEqual(mockVersion('{"a":1}'), mockVersion('{"a":2}'));
  });

  it('writes the approval beside the mock with the day and the hash, and shows it as approved', async () => {
    assert.deepEqual(await state(), { approved: false, version: mockVersion(text()) });
    const res = await approve({ version: mockVersion(text()) });
    assert.equal(res.status, 204);
    const saved = JSON.parse(readFileSync(approval, 'utf8')) as Record<string, unknown>;
    assert.deepEqual(saved, {
      version: 1,
      source: 'relay-status.page.json',
      approved: new Date().toISOString().slice(0, 10),
      by: 'owner',
      hash: mockVersion(text()),
    });
    assert.deepEqual(await state(), {
      approved: true,
      version: mockVersion(text()),
      day: saved['approved'],
      by: 'owner',
    });
  });

  it('shows the mock as not approved again once it changes', async () => {
    await approve({ version: mockVersion(text()) });
    writeFileSync(mock, text().replace('Relay', 'Relays'));
    const now = await state();
    assert.equal(now['approved'], false);
    assert.equal(now['version'], mockVersion(text()));
  });

  // Before F-024-T12 a page and a board of one name shared `<id>.approval.json`.
  describe('an approval saved under the old name', () => {
    const old = () => join(folder, 'relay-status.approval.json');
    const save = (source: string, version = mockVersion(text())) =>
      writeFileSync(
        old(),
        JSON.stringify({ version: 1, source, approved: '2026-12-29', by: 'owner', hash: version }),
      );
    afterEach(() => rmSync(old(), { force: true }));

    it('still counts for the mock and the version it was given for', async () => {
      save('relay-status.page.json');
      const now = await state();
      assert.deepEqual([now['approved'], now['day']], [true, '2026-12-29']);
      writeFileSync(mock, text().replace('Relay', 'Relays'));
      assert.equal((await state())['approved'], false);
    });

    it('does not count for a mock its source does not name', async () => {
      save('relay-status.board.json');
      assert.equal((await state())['approved'], false);
    });

    it('stays as it is after a new approval, which then decides alone', async () => {
      save('relay-status.page.json');
      const [first, before] = [text(), readFileSync(old(), 'utf8')];
      writeFileSync(mock, text().replace('Relay', 'Relays'));
      assert.equal((await approve({ version: mockVersion(text()) })).status, 204);
      assert.equal(readFileSync(old(), 'utf8'), before);
      assert.equal((await state())['approved'], true);
      writeFileSync(mock, first);
      assert.equal((await state())['approved'], false);
    });
  });

  it('refuses a request from another origin, and writes nothing', async () => {
    const res = await approve(
      { version: mockVersion(text()) },
      { headers: { origin: 'http://evil.example' } },
    );
    assert.equal(res.status, 403);
    assert.match(await res.text(), /Only the Clay page/);
    assert.equal(existsSync(approval), false);
  });

  it('refuses a body over the stated size, and writes nothing', async () => {
    const res = await approve({ version: 'a'.repeat(5000) });
    assert.equal(res.status, 413);
    assert.match(await res.text(), /too large/);
    assert.equal(existsSync(approval), false);
  });

  it('refuses invalid data, each with its reason, and writes nothing', async () => {
    const reasons: [unknown, RegExp][] = [
      ['not json', /not JSON/],
      [{}, /version/],
      [{ version: 'abc' }, /version/],
      [{ version: mockVersion(text()), by: 'someone' }, /only a version/],
      [{ version: mockVersion(text()), file: '../x.page.json' }, /only a version/],
    ];
    for (const [body, reason] of reasons) {
      const res = await approve(body);
      assert.equal(res.status, 400);
      assert.match(await res.text(), reason);
    }
    assert.equal(existsSync(approval), false);
  });

  it("never writes outside the open mock's own files", async () => {
    const outside = mkdtempSync(join(tmpdir(), 'clay-approval-outside-'));
    try {
      const res = await approve({ version: mockVersion(text()) }, {}, '?file=../../etc/x');
      assert.equal(res.status, 204);
      assert.deepEqual(files(), ['relay-status.page.approval.json', 'relay-status.page.json']);
      assert.deepEqual(readdirSync(outside), []);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });

  it('refuses a mock that changed since it was shown, and leaves the files as they were', async () => {
    const shown = mockVersion(text());
    writeFileSync(mock, text().replace('Relay', 'Relays'));
    const before = text();
    const res = await approve({ version: shown });
    assert.equal(res.status, 409);
    assert.match(await res.text(), /changed since/);
    assert.equal(text(), before);
    assert.equal(existsSync(approval), false);
  });
});

describe('approving a mock the first page lists (F-024-T03)', () => {
  const PORT = 4512;
  let folder: string;
  let server: Server;
  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-approval-list-'));
    mkdirSync(join(folder, 'docs', 'design'), { recursive: true });
    copyFileSync(
      'examples/pages/relay-status.page.json',
      join(folder, 'docs', 'design', 'relay-status.page.json'),
    );
    const settings = join(folder, 'settings.json');
    writeFileSync(settings, JSON.stringify({ folders: [folder] }));
    server = await serveMock(folder, {
      theme: 'base',
      mode: 'light',
      sizes: [1440],
      port: PORT,
      settings,
    });
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  it('refuses a file that is not in the list, and writes nothing', async () => {
    const res = await fetch(
      `http://127.0.0.1:${PORT}/clay/approval.json?file=${encodeURIComponent('../../x')}`,
      { method: 'POST', body: JSON.stringify({ version: 'a'.repeat(64) }) },
    );
    assert.equal(res.status, 404);
    assert.deepEqual(readdirSync(join(folder, 'docs', 'design')), ['relay-status.page.json']);
  });
  it('keeps the approvals of a page and a board of one name apart', async () => {
    const design = join(folder, 'docs', 'design');
    const mocks = {
      page: join(design, 'relay-status.page.json'),
      board: join(design, 'relay-status.board.json'),
    };
    copyFileSync('examples/boards/relay-mesh.board.json', mocks.board);
    const keys = Object.fromEntries(
      readLibrary(join(folder, 'settings.json')).groups.flatMap((g) =>
        g.files.map((f) => [f.kind, f.key]),
      ),
    );
    const at = (kind: string) => `http://127.0.0.1:${PORT}/clay/approval.json?file=${keys[kind]}`;
    for (const [kind, path] of Object.entries(mocks)) {
      const version = mockVersion(readFileSync(path, 'utf8'));
      const res = await fetch(at(kind), { method: 'POST', body: JSON.stringify({ version }) });
      assert.equal(res.status, 204);
    }
    for (const kind of Object.keys(mocks))
      assert.equal(
        ((await (await fetch(at(kind))).json()) as { approved: boolean }).approved,
        true,
        kind,
      );
  });
});
