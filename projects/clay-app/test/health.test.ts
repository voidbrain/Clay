import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { request, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { FIRST_PAGE, serveMock } from '../cli/server.ts';

const PORT = 4506;
const base = `http://127.0.0.1:${PORT}`;
interface Health {
  app: string;
  version: string;
  lastUse: string;
  busy: boolean;
}
const health = async () => (await (await fetch(`${base}/app/health`)).json()) as Health;

describe("NERV's app contract (F-022-T02)", () => {
  let folder: string;
  let server: Server;
  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-health-'));
    writeFileSync(join(folder, 'index.html'), '<title>Clay</title>');
    copyFileSync('examples/boards/relay-mesh.board.json', join(folder, 'mesh.board.json'));
    server = await serveMock(folder, {
      ...FIRST_PAGE,
      port: PORT,
      file: join(folder, 'mesh.board.json'),
      version: '1.2.3',
    });
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  it('answers its health with exactly four fields, not stored', async () => {
    const res = await fetch(`${base}/app/health`);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    const answer = (await res.json()) as Health;
    assert.deepEqual(Object.keys(answer), ['app', 'version', 'lastUse', 'busy']);
    assert.deepEqual([answer.app, answer.version, answer.busy], ['clay', '1.2.3', false]);
  });

  it("counts only its own page's ping as use", async () => {
    const start = (await health()).lastUse;
    await wait(5);
    const ping = (init: RequestInit) => fetch(`${base}/app/ping`, init);
    await fetch(base);
    await fetch(`${base}/clay/open.json`);
    assert.equal((await ping({ method: 'GET', headers: { origin: base } })).status, 403);
    assert.equal((await ping({ method: 'POST' })).status, 403);
    const other = { origin: 'http://127.0.0.1:4317' };
    assert.equal((await ping({ method: 'POST', headers: other })).status, 403);
    assert.equal((await health()).lastUse, start);
    assert.equal((await ping({ method: 'POST', headers: { origin: base } })).status, 200);
    assert.ok((await health()).lastUse > start);
  });

  it('is busy while a save comes in, and no longer once it broke off', async () => {
    const save = request(`${base}/clay/open.json`, { method: 'PUT' });
    save.on('error', () => {});
    save.write('{');
    while (!(await health()).busy) await wait(5);
    save.destroy();
    while ((await health()).busy) await wait(5);
  });

  it('refuses an address that cannot be read, and goes on', async () => {
    const statusOf = (path: string) =>
      new Promise<number | undefined>((done, fail) => {
        const signal = AbortSignal.timeout(2000);
        request({ host: '127.0.0.1', port: PORT, path, signal }, (res) => {
          res.resume();
          done(res.statusCode);
        })
          .on('error', fail)
          .end();
      });
    for (const path of ['//', '///', 'http://[']) assert.equal(await statusOf(path), 400, path);
    assert.equal((await health()).app, 'clay');
  });

  it('lets only its own page frame a mock, and nobody the page itself', async () => {
    const policy = async (path: string) =>
      (await fetch(base + path)).headers.get('content-security-policy');
    assert.equal(await policy('/'), "frame-ancestors 'none'");
    assert.equal(await policy('/?list'), "frame-ancestors 'none'");
    assert.equal(await policy('/?size=390'), "frame-ancestors 'self'");
  });
});
