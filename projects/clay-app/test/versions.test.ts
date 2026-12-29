import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { FIRST_PAGE, parseOpenArgs, serveMock } from '../cli/server.ts';

const PORT = 4507;
const base = `http://127.0.0.1:${PORT}`;
const PAGE = 'examples/pages/relay-status.page.json';
const PANEL = 'examples/pages/relay-panel.page.json';

interface Opened {
  name: string;
  text: string;
  versions: string[];
}
const open = async (query = '') =>
  (await (await fetch(`${base}/clay/open.json${query}`)).json()) as Opened;

describe('versions of a mock side by side (F-024-T04)', () => {
  let folder: string;
  let server: Server;
  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-versions-'));
    writeFileSync(join(folder, 'index.html'), '<title>Clay</title>');
    const parsed = parseOpenArgs([PAGE, PANEL, '--port', String(PORT)]);
    assert.ok(parsed.ok);
    server = await serveMock(folder, { ...FIRST_PAGE, ...parsed.options, port: PORT });
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  it('names every version and serves the first by default', async () => {
    const first = await open();
    assert.deepEqual(first.versions, ['relay-status.page.json', 'relay-panel.page.json']);
    assert.equal(first.name, 'relay-status.page.json');
    assert.equal(first.text, readFileSync(PAGE, 'utf8'));
  });

  it('serves the version asked for, with its own name', async () => {
    const second = await open('?version=1');
    assert.equal(second.name, 'relay-panel.page.json');
    assert.equal(second.text, readFileSync(PANEL, 'utf8'));
  });

  it('refuses a version that is not in the list', async () => {
    assert.equal((await fetch(`${base}/clay/open.json?version=2`)).status, 404);
    assert.equal((await fetch(`${base}/clay/open.json?version=x`)).status, 404);
  });

  it('neither approves nor says approved while versions stand side by side', async () => {
    const answers = await Promise.all([
      fetch(`${base}/clay/approval.json`),
      fetch(`${base}/clay/approval.json`, {
        method: 'POST',
        body: JSON.stringify({ version: '0'.repeat(64) }),
      }),
    ]);
    assert.deepEqual(
      answers.map((r) => r.status),
      [404, 404],
    );
  });
});
