import assert from 'node:assert/strict';
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import { mockVersion } from '../cli/approval.ts';
import { serveMock } from '../cli/server.ts';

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
      body: typeof body === 'string' ? body : JSON.stringify(body),
      ...init,
    });
  const read = async () => (await fetch(address)).json() as Promise<Record<string, unknown>>;
  const files = () => readdirSync(folder).sort();

  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-remarks-'));
    mock = join(folder, 'relay-status.page.json');
    remarks = join(folder, 'relay-status.remarks.json');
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
    assert.deepEqual(await read(), { version: mockVersion(text()), remarks: [] });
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
    assert.deepEqual(files(), ['relay-status.page.json', 'relay-status.remarks.json']);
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
      [{}, /part and text/],
      [{ part: 'relays' }, /part and text/],
      [{ part: 'relays', text: '   ' }, /text/],
      [{ part: 'relays', text: 'x'.repeat(1001) }, /text/],
      [{ part: 'relays', text: 'x', by: 'agent' }, /part and text/],
    ];
    for (const [body, reason] of reasons) {
      const res = await write(body);
      assert.equal(res.status, 400, JSON.stringify(body));
      assert.match(await res.text(), reason);
    }
    assert.equal(existsSync(remarks), false);
  });

  it("never writes outside the open mock's own files", async () => {
    const outside = mkdtempSync(join(tmpdir(), 'clay-remarks-outside-'));
    try {
      const res = await write({ part: 'relays', text: 'x' }, {}, '?file=../../etc/x');
      assert.equal(res.status, 204);
      assert.deepEqual(files(), ['relay-status.page.json', 'relay-status.remarks.json']);
      assert.deepEqual(readdirSync(outside), []);
    } finally {
      rmSync(outside, { recursive: true, force: true });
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
