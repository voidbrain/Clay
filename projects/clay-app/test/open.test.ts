import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseOpenArgs } from '../cli/server.ts';

const PAGE = 'examples/pages/relay-status.page.json';
const error = (argv: string[]) => {
  const r = parseOpenArgs(argv);
  assert.equal(r.ok, false);
  return r.ok ? '' : r.error;
};

describe('parseOpenArgs', () => {
  it('opens a page with the defaults: base light at 1440 and 390 px', () => {
    const r = parseOpenArgs([PAGE]);
    assert.ok(r.ok);
    assert.match(r.options.file, /examples\/pages\/relay-status\.page\.json$/);
    assert.deepEqual(
      [r.options.theme, r.options.mode, r.options.sizes, r.options.port],
      ['base', 'light', [1440, 390], 4310],
    );
  });

  it('takes the theme, mode, sizes and port the brief names', () => {
    const r = parseOpenArgs([
      'examples/boards/relay-mesh.board.json',
      '--theme',
      'simple',
      '--mode',
      'dark',
      '--sizes',
      '1280,768,390',
      '--port',
      '4400',
    ]);
    assert.ok(r.ok);
    assert.deepEqual(
      [r.options.theme, r.options.mode, r.options.sizes, r.options.port],
      ['simple', 'dark', [1280, 768, 390], 4400],
    );
  });

  it('refuses anything else, saying why', () => {
    assert.match(error([]), /exactly one file/);
    assert.match(error([PAGE, PAGE]), /exactly one file/);
    assert.match(error(['README.md']), /not a \.page\.json or \.board\.json/);
    assert.match(error(['examples/pages/missing.page.json']), /no such file/);
    assert.match(error([PAGE, '--theme', 'neon']), /not a Bricks theme/);
    assert.match(error([PAGE, '--mode', 'auto']), /light or dark/);
    assert.match(error([PAGE, '--sizes', '1440,abc']), /widths in px/);
    assert.match(error([PAGE, '--sizes', '100']), /widths in px/);
    assert.match(error([PAGE, '--port', '70000']), /not a port/);
    assert.match(error([PAGE, '--accent', 'blue']), /Unknown option --accent/);
    assert.match(error([PAGE, '--theme']), /needs a value/);
  });
});
