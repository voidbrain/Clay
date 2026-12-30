/*
 * What Clay saves beside a mock is for the mock and the version the owner was shown (F-024-T12). Two mistakes are
 * refused here for every such file: a name that leaves the mock's kind out, so that a page and a board of one name
 * share it, and a version read from the file at the save instead of the one the page sent.
 */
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
import { FIRST_PAGE, serveMock } from '../cli/server.ts';

const PROJECTS = join(import.meta.dirname, '..', '..');
const NAMES = 'clay-app/cli/beside.ts';
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '$1');

/** A name beside a mock built outside `besideMock`: the kind cut off, or the ending written by hand. */
const ownName = (text: string) =>
  /\\\.\(page\|board\)\\\.json\$?\/\w*\s*,|['"`][^'"`\n]*\.(approval|remarks)\.json/.test(
    code(text),
  );
/** The versions a page sends that are not the one it shows. */
const otherVersions = (text: string) =>
  [
    ...code(text).matchAll(/JSON\.stringify\(\{[^{}]*\bversion\b(?!: this\.shown\(\))[^{}]*\}/g),
  ].map(([sent]) => sent);

describe('what is saved beside a mock (F-024-T12)', () => {
  const sources = ['clay-app/cli', 'clay-app/src', 'clay-mcp/src', 'clay/src'].flatMap((dir) =>
    readdirSync(join(PROJECTS, dir), { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
      .map((f) => join(dir, f)),
  );
  const read = (f: string) => readFileSync(join(PROJECTS, f), 'utf8');

  it('is named in one place, which keeps the kind', () => {
    assert.ok(sources.includes(NAMES));
    assert.deepEqual(
      sources.filter((f) => f !== NAMES && ownName(read(f))),
      [],
    );
  });

  it('a page sends the version it shows, never one it read later', () => {
    assert.deepEqual(
      sources.filter((f) => f.startsWith('clay-app/src/')).flatMap((f) => otherVersions(read(f))),
      [],
    );
  });

  it('sees each mistake', () => {
    assert.ok(ownName("mock.replace(/\\.(page|board)\\.json$/, '.approval.json')"));
    assert.ok(ownName('join(dir, `${id}.remarks.json`)'));
    assert.equal(
      ownName('// `<id>.approval.json`\nconst LISTED = /\\.(page|board)\\.json$/;'),
      false,
    );
    assert.equal(otherVersions('JSON.stringify({ version })').length, 1);
    assert.equal(otherVersions('JSON.stringify({ text, version: state.version })').length, 1);
    assert.equal(otherVersions('JSON.stringify({ text, version: this.shown() })').length, 0);
  });
});

describe('saving beside a mock that changed since it was shown (F-024-T12)', () => {
  const PORT = 4515;
  const base = `http://127.0.0.1:${PORT}/clay`;
  let folder: string;
  let server: Server;
  const mock = () => join(folder, 'relay.page.json');
  const board = () => join(folder, 'relay.board.json');
  const text = () => readFileSync(mock(), 'utf8');
  // Every request that saves a version, without the version; and whether a mock changed since refuses it.
  const SAVES = [
    { path: 'approval.json', body: {}, stale: 409 },
    { path: 'remarks.json', body: { part: 'relays', text: 'x' }, stale: 204 },
  ];
  const saved = (path: string) => join(folder, `relay.page.${path}`);
  const post = (path: string, body: object) =>
    fetch(`${base}/${path}`, { method: 'POST', body: JSON.stringify(body) });

  before(async () => {
    folder = mkdtempSync(join(tmpdir(), 'clay-beside-'));
    server = await serveMock(folder, { ...FIRST_PAGE, port: PORT, file: mock() });
  });
  beforeEach(() => {
    for (const f of readdirSync(folder)) rmSync(join(folder, f));
    copyFileSync('examples/pages/relay-status.page.json', mock());
    copyFileSync('examples/boards/relay-mesh.board.json', board());
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(folder, { recursive: true, force: true });
  });

  it('gives the version with the text it is the version of', async () => {
    const shown = (await (await fetch(`${base}/open.json`)).json()) as {
      text: string;
      version: string;
    };
    assert.equal(shown.text, text());
    assert.equal(shown.version, mockVersion(shown.text));
  });

  for (const { path, body, stale } of SAVES)
    it(`${path}: asks for the version shown and never saves the one the file has by then`, async () => {
      assert.equal((await post(path, body)).status, 400);
      const shown = mockVersion(text());
      writeFileSync(mock(), text().replace('Relay', 'Relays'));
      for (const _ of [1, 2])
        assert.equal((await post(path, { ...body, version: shown })).status, stale);
      const written = existsSync(saved(path)) ? readFileSync(saved(path), 'utf8') : '';
      assert.equal(written.includes(shown), stale === 204);
      assert.equal(written.includes(mockVersion(text())), false);
    });
});
