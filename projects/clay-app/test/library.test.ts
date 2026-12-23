import assert from 'node:assert/strict';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { request, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import { pathOf, readLibrary } from '../cli/library.ts';
import { FIRST_PAGE, serveMock } from '../cli/server.ts';
import type { Library } from '../src/library.ts';

const PAGE = 'examples/pages/relay-status.page.json';
const BOARD = 'examples/boards/relay-mesh.board.json';

let home: string;
let settings: string;
const at = (...parts: string[]) => join(home, ...parts);
const write = (value: unknown) => writeFileSync(settings, JSON.stringify(value));

/** An invented solution of two projects and a folder beside them. */
function lay() {
  home = realpathSync(mkdtempSync(join(tmpdir(), 'clay-library-')));
  settings = at('settings.json');
  for (const folder of ['hub', 'relay/docs/design/F-001', 'relay/docs/design/F-002/old', 'loose'])
    mkdirSync(at(folder), { recursive: true });
  writeFileSync(
    at('hub/.solution.json'),
    JSON.stringify({
      label: 'Hub',
      emoji: '🛰️',
      repositories: [
        { path: '../relay', label: 'Relay', emoji: '📡' },
        { path: '../not-cloned', label: 'Probe' },
      ],
    }),
  );
  copyFileSync(PAGE, at('relay/docs/design/F-001/status.page.json'));
  copyFileSync(BOARD, at('relay/docs/design/F-002/old/mesh.board.json'));
  copyFileSync(BOARD, at('loose/mine.board.json'));
  writeFileSync(at('relay/docs/design/F-001/brief.md'), 'not a mock');
  utimesSync(at('relay/docs/design/F-001/status.page.json'), 1000, 1000);
  utimesSync(at('relay/docs/design/F-002/old/mesh.board.json'), 2000, 2000);
  utimesSync(at('loose/mine.board.json'), 3000, 3000);
  write({ solution: at('hub/.solution.json'), folders: [at('loose')] });
}
const seen = (library: Library) =>
  library.groups.map((g) => [
    g.name,
    ...g.files.map((f) => [f.title, f.kind, f.feature, f.changed]),
  ]);

describe('readLibrary (F-022-T01)', () => {
  beforeEach(lay);
  afterEach(() => rmSync(home, { recursive: true, force: true }));

  it('lists docs/design of each project of the solution and the added folders, the newest first', () => {
    const library = readLibrary(settings);
    assert.deepEqual(library.problems, []);
    assert.deepEqual(seen(library), [
      [`📁 ${home.split('/').at(-1)}/loose`, ['Relay mesh', 'board', '', 3_000_000]],
      [
        '📡 Relay',
        ['Relay mesh', 'board', 'F-002', 2_000_000],
        ['Relay status', 'page', 'F-001', 1_000_000],
      ],
    ]);
  });

  it('says which file cannot be shown and lists the others', () => {
    writeFileSync(at('loose/half.page.json'), '{"title":');
    writeFileSync(at('loose/wrong.board.json'), '{"title":"Wrong"}');
    const [loose] = readLibrary(settings).groups;
    assert.deepEqual(loose!.files.map((f) => [f.title, f.problem]).sort(), [
      ['Relay mesh', undefined],
      ['Wrong', 'version: must be 1'],
      ['half.page.json', 'not valid JSON'],
    ]);
  });

  it('is empty without settings, and names settings, a solution or a folder it cannot read', () => {
    assert.deepEqual(readLibrary(at('none.json')), { groups: [], problems: [] });
    writeFileSync(settings, 'solution: hub');
    assert.match(readLibrary(settings).problems.join(), /settings file .* cannot be read/);
    write({ folders: 'loose' });
    assert.match(readLibrary(settings).problems.join(), /takes a "solution" path/);
    write({ solution: at('nowhere.json'), folders: [at('gone'), at('loose')] });
    const { groups, problems } = readLibrary(settings);
    assert.equal(groups.length, 1);
    assert.match(
      problems.join(),
      /solution file .*nowhere\.json cannot be read.*gone does not exist/,
    );
  });

  it('follows no link out of a listed folder, and lists a file once', () => {
    mkdirSync(at('secret/docs/design'), { recursive: true });
    copyFileSync(PAGE, at('secret/docs/design/hidden.page.json'));
    symlinkSync(at('secret/docs/design/hidden.page.json'), at('loose/linked.page.json'));
    symlinkSync(at('secret'), at('loose/linked'));
    mkdirSync(at('not-cloned'));
    symlinkSync(at('secret/docs'), at('not-cloned/docs'));
    write({ solution: at('hub/.solution.json'), folders: [at('loose'), at('loose')] });
    const titles = readLibrary(settings).groups.flatMap((g) => g.files.map((f) => f.title));
    assert.deepEqual(titles, ['Relay mesh', 'Relay mesh', 'Relay status']);
  });

  it('knows a file by its key only: no path, no name with .. and no file outside', () => {
    copyFileSync(PAGE, at('outside.page.json'));
    const key = readLibrary(settings).groups[0]!.files[0]!.key;
    assert.equal(pathOf(settings, key), at('loose/mine.board.json'));
    for (const other of [
      '',
      at('loose/mine.board.json'),
      at('outside.page.json'),
      '../outside.page.json',
      'loose/../../outside.page.json',
    ])
      assert.equal(pathOf(settings, other), undefined);
  });
});

describe('the first page and its files over HTTP (F-022-T01)', () => {
  const PORT = 4509;
  const base = `http://127.0.0.1:${PORT}`;
  let server: Server;
  let key: string;

  before(async () => {
    lay();
    writeFileSync(at('index.html'), '<title>Clay</title>');
    server = await serveMock(home, { ...FIRST_PAGE, port: PORT, settings });
    const list = (await (await fetch(`${base}/clay/list.json`)).json()) as Library;
    key = list.groups[0]!.files[0]!.key;
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(home, { recursive: true, force: true });
  });
  const open = (file: string, init?: RequestInit) =>
    fetch(`${base}/clay/open.json?file=${encodeURIComponent(file)}`, init);
  const status = (path: string, headers: Record<string, string>) =>
    new Promise<number>((done, fail) =>
      request(`${base}${path}`, { headers }, (res) => done(res.resume().statusCode!))
        .on('error', fail)
        .end(),
    );

  it('sends / to the list, whose answer names no folder', async () => {
    const res = await fetch(base, { redirect: 'manual' });
    assert.deepEqual([res.status, res.headers.get('location')], [302, '/?list']);
    const text = await (await fetch(`${base}/clay/list.json`)).text();
    assert.ok(!text.includes(home));
  });

  it('opens a listed file in the owner look and saves a board to that file only', async () => {
    const opened = (await (await open(key)).json()) as Record<string, unknown>;
    assert.deepEqual(
      [opened['name'], opened['theme'], opened['mode']],
      ['mine.board.json', 'simple', 'dark'],
    );
    const other = readFileSync(at('relay/docs/design/F-002/old/mesh.board.json'), 'utf8');
    const board = { ...(JSON.parse(opened['text'] as string) as object), title: 'Changed' };
    const saved = await open(key, { method: 'PUT', body: JSON.stringify(board) });
    assert.equal(saved.status, 204);
    assert.match(readFileSync(at('loose/mine.board.json'), 'utf8'), /"title": "Changed"/);
    assert.equal(readFileSync(at('relay/docs/design/F-002/old/mesh.board.json'), 'utf8'), other);
    const before = readFileSync(at('loose/mine.board.json'), 'utf8');
    assert.equal((await open(key, { method: 'PUT', body: '{"version":1}' })).status, 400);
    assert.equal(readFileSync(at('loose/mine.board.json'), 'utf8'), before);
  });

  it('refuses to open or save what is not listed', async () => {
    copyFileSync(BOARD, at('outside.board.json'));
    const before = readFileSync(at('outside.board.json'), 'utf8');
    const body = before.replace('Relay mesh', 'Taken');
    for (const file of ['', at('outside.board.json'), '../outside.board.json']) {
      assert.equal((await open(file)).status, 404);
      assert.equal((await open(file, { method: 'PUT', body })).status, 404);
    }
    assert.equal(readFileSync(at('outside.board.json'), 'utf8'), before);
  });

  it('answers no other host name and no other site', async () => {
    assert.equal(await status('/clay/list.json', {}), 200);
    assert.equal(await status('/clay/list.json', { host: `evil.test:${PORT}` }), 403);
    assert.equal(await status('/', { host: 'evil.test' }), 403);
    assert.equal(await status('/clay/list.json', { 'sec-fetch-site': 'cross-site' }), 403);
    assert.equal(
      await status(`/clay/open.json?file=${key}`, { 'sec-fetch-site': 'same-site' }),
      403,
    );
  });
});
