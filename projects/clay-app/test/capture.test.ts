import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import {
  checkPageSpec,
  missingShots,
  nextManifest,
  parseCompareArgs,
  type CompareManifest,
} from '../cli/capture.ts';
import { parseOpenArgs, serveMock } from '../cli/server.ts';

const PAGE = 'examples/pages/relay-status.page.json';
const URL_ = 'http://127.0.0.1:4200/relay';
const error = (argv: string[]) => {
  const r = parseCompareArgs(argv);
  assert.equal(r.ok, false);
  return r.ok ? '' : r.error;
};

describe('parseCompareArgs', () => {
  it('takes a page spec, the built page and the open options', () => {
    const r = parseCompareArgs([PAGE, '--url', URL_, '--sizes', '1280,390']);
    assert.ok(r.ok);
    assert.equal(r.url, URL_);
    assert.deepEqual(r.options.sizes, [1280, 390]);
    assert.match(r.options.file, /relay-status\.page\.json$/);
  });

  it('refuses a missing or odd address, a board and bad open options', () => {
    assert.match(error([PAGE]), /--url/);
    assert.match(error([PAGE, '--url']), /--url/);
    assert.match(error([PAGE, '--url', 'file:///etc/hosts']), /http or https/);
    assert.match(
      error(['examples/boards/relay-mesh.board.json', '--url', URL_]),
      /a board has no built page/,
    );
    assert.match(error([PAGE, '--url', URL_, '--mode', 'auto']), /light or dark/);
  });
});

describe('parseCompareArgs with --shots and --selector', () => {
  it('takes a folder of screenshots instead of --url', () => {
    const r = parseCompareArgs([PAGE, '--shots', 'my-shots']);
    assert.ok(r.ok);
    assert.equal(r.url, undefined);
    assert.equal(r.shots, 'my-shots');
    assert.equal(r.selector, undefined);
  });

  it('takes --selector with --url, and leaves compare as it was without the options', () => {
    const r = parseCompareArgs([PAGE, '--url', URL_, '--selector', '#panel']);
    assert.ok(r.ok);
    assert.equal(r.selector, '#panel');
    const plain = parseCompareArgs([PAGE, '--url', URL_]);
    assert.ok(plain.ok);
    assert.equal(plain.shots, undefined);
    assert.equal(plain.selector, undefined);
  });

  it('refuses both sources, --selector without --url, and a missing value', () => {
    assert.match(error([PAGE, '--url', URL_, '--shots', 'd']), /not both/);
    assert.match(error([PAGE, '--shots', 'd', '--selector', '#a']), /--selector.*--url/);
    assert.match(error([PAGE, '--shots']), /--shots/);
    assert.match(error([PAGE, '--url', URL_, '--selector']), /--selector/);
  });
});

describe('checkPageSpec', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clay-spec-'));
  after(() => rmSync(dir, { recursive: true, force: true }));

  it('accepts a valid page spec and rejects a missing, malformed or invalid one', () => {
    const valid = join(dir, 'orders.page.json');
    writeFileSync(
      valid,
      JSON.stringify({
        version: 1,
        kind: 'page',
        id: 'orders',
        title: 'Orders',
        parts: [{ id: 'a', part: 'bx-badge', text: 'New' }],
      }),
    );
    assert.equal(checkPageSpec(valid).ok, true);

    const missing = checkPageSpec(join(dir, 'missing.page.json'));
    assert.equal(missing.ok, false);
    if (!missing.ok) assert.match(missing.errors.join('\n'), /ENOENT/);

    const badJson = join(dir, 'bad.page.json');
    writeFileSync(badJson, '{"version":1,');
    assert.deepEqual(checkPageSpec(badJson), { ok: false, errors: ['file: not valid JSON'] });

    const invalid = join(dir, 'invalid.page.json');
    writeFileSync(invalid, '{"version":2}');
    const checked = checkPageSpec(invalid);
    assert.equal(checked.ok, false);
    if (!checked.ok) assert.ok(checked.errors.includes('version: must be 1'));
  });

  it('stops compare with exit 2 before the build on a bad spec', () => {
    const cases: [string, string | null, RegExp][] = [
      ['gone.page.json', null, /no such file/],
      ['broken.page.json', '{"version":1,', /not valid JSON/],
      ['wrong.page.json', '{"version":2}', /version: must be 1/],
    ];
    for (const [name, content, pattern] of cases) {
      const file = join(dir, name);
      if (content !== null) writeFileSync(file, content);
      const run = spawnSync(
        process.execPath,
        ['projects/clay-app/cli/compare.ts', file, '--url', URL_],
        { encoding: 'utf8', timeout: 10000 },
      );
      assert.equal(run.status, 2);
      assert.match(run.stderr, pattern);
    }
  });
});

describe('missingShots', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clay-shots-'));
  after(() => rmSync(dir, { recursive: true }));

  it('names each width without a <width>.png in the folder', () => {
    writeFileSync(join(dir, '1440.png'), 'png');
    assert.deepEqual(missingShots(dir, [1440, 390]), ['390.png']);
    writeFileSync(join(dir, '390.png'), 'png');
    assert.deepEqual(missingShots(dir, [1440, 390]), []);
  });
});

describe('nextManifest', () => {
  const current = { name: 'relay-status.page.json', url: URL_, theme: 'base', mode: 'light' };

  it('has no before on the first run', () => {
    const m = nextManifest(null, current, [1440, 390], '2026-12-15T10:00:00.000Z');
    assert.deepEqual(m.sizes[1], {
      width: 390,
      mock: { file: 'mock-390.png', at: '2026-12-15T10:00:00.000Z' },
      after: { file: 'after-390.png', at: '2026-12-15T10:00:00.000Z' },
      before: null,
    });
  });

  it('keeps the last after as before, with its time, for the widths it had', () => {
    const first = nextManifest(null, current, [1440], '2026-12-15T10:00:00.000Z');
    const m = nextManifest(first, current, [1440, 390], '2026-12-15T11:00:00.000Z');
    assert.deepEqual(m.sizes[0]!.before, {
      file: 'before-1440.png',
      at: '2026-12-15T10:00:00.000Z',
    });
    assert.equal(m.sizes[0]!.after.at, '2026-12-15T11:00:00.000Z');
    assert.equal(m.sizes[1]!.before, null);
  });

  it('starts again when the built page address changed', () => {
    const first = nextManifest(null, current, [1440], '2026-12-15T10:00:00.000Z');
    const m = nextManifest(first, { ...current, url: 'http://127.0.0.1:4200/other' }, [1440], 'x');
    assert.equal(m.sizes[0]!.before, null);
  });
});

describe('serveMock with a compare folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clay-compare-'));
  const port = 4481;
  let server: Awaited<ReturnType<typeof serveMock>>;
  before(async () => {
    const manifest: CompareManifest = {
      ...nextManifest(
        null,
        { name: 'a.page.json', url: URL_, theme: 'base', mode: 'light' },
        [390],
        'now',
      ),
    };
    writeFileSync(join(dir, 'compare.json'), JSON.stringify(manifest));
    writeFileSync(join(dir, 'after-390.png'), 'png');
    writeFileSync(join(dir, 'notes.txt'), 'private');
    const r = parseOpenArgs([PAGE, '--port', String(port)]);
    assert.ok(r.ok);
    server = await serveMock(dir, { ...r.options, compare: dir });
  });
  after(() => {
    server.closeAllConnections();
    server.close();
    rmSync(dir, { recursive: true });
  });

  it('serves the manifest and its pictures, and no other file from the folder', async () => {
    const base = `http://127.0.0.1:${port}`;
    const json = await fetch(`${base}/clay/compare.json`);
    assert.equal(((await json.json()) as CompareManifest).sizes[0]!.after.file, 'after-390.png');
    const png = await fetch(`${base}/clay/compare/after-390.png`);
    assert.equal(png.headers.get('content-type'), 'image/png');
    assert.equal(await png.text(), 'png');
    assert.equal((await fetch(`${base}/clay/compare/before-390.png`)).status, 404);
    assert.notEqual(await (await fetch(`${base}/clay/compare/notes.txt`)).text(), 'private');
  });
});
