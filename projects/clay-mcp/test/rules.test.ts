/*
 * The proofs of rules in AGENTS.md that stood only as sentences (F-023-T04): each test breaks the rule and sees the refusal.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { parseBoardFile } from '../../clay/src/spec/board.ts';
import { validatePageSpec } from '../../clay/src/spec/spec.ts';
// @ts-expect-error: a plain script of the repository, with no types
import { frameworkImports } from '../../../tools/convention-imports.mjs';
// @ts-expect-error: a plain script of the repository, with no types
import { photoFiles } from '../../../tools/check-photos.mjs';
// @ts-expect-error: a plain script of the repository, with no types
import { checkWorkItems } from '../../../tools/work-items.mjs';

const root = new URL('../../../', import.meta.url).pathname;
const filesUnder = (dir: string, suffix: string): string[] =>
  readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith(suffix))
    .map((f) => join(dir, f));

describe('a page spec and a board file are valid (AGENTS, "Architecture")', () => {
  const pages = [
    ...filesUnder('docs/design', '.page.json'),
    ...filesUnder('examples', '.page.json'),
  ];
  const boards = [
    ...filesUnder('docs/design', '.board.json'),
    ...filesUnder('examples', '.board.json'),
  ];

  it('every page spec in the repository passes validatePageSpec', () => {
    assert.ok(pages.length > 0);
    for (const f of pages) {
      const r = validatePageSpec(JSON.parse(readFileSync(join(root, f), 'utf8')));
      assert.ok(r.ok, `${f}: ${r.ok ? '' : r.errors.join('; ')}`);
    }
  });

  it('every board file in the repository passes its validator', () => {
    assert.ok(boards.length > 0);
    for (const f of boards) {
      const r = parseBoardFile(readFileSync(join(root, f), 'utf8'));
      assert.ok(r.ok, `${f}: ${r.ok ? '' : r.errors.join('; ')}`);
    }
  });

  it('refuses a spec or a board that breaks the format', () => {
    const page = JSON.parse(readFileSync(join(root, pages[0]!), 'utf8'));
    assert.equal(validatePageSpec({ ...page, version: 2 }).ok, false);
    const board = JSON.parse(readFileSync(join(root, boards[0]!), 'utf8'));
    assert.equal(parseBoardFile(JSON.stringify({ ...board, kind: 'page' })).ok, false);
  });
});

describe('the spec folder stays framework-free (AGENTS, "Architecture")', () => {
  it('no source file of projects/clay/src/spec/ imports the framework', () => {
    const sources = filesUnder('projects/clay/src/spec', '.ts');
    assert.ok(sources.length > 0);
    for (const f of sources)
      assert.deepEqual(frameworkImports(readFileSync(join(root, f), 'utf8'), []), [], f);
  });

  it('sees an import of the framework, even a signal', () => {
    assert.equal(frameworkImports(`import { Component } from '@angular/core';`, []).length, 1);
    assert.equal(frameworkImports(`import { signal } from '@angular/core';`, []).length, 1);
  });
});

describe('docs/BACKLOG.md is generated (AGENTS, "Known pitfalls")', () => {
  it('check:work builds it from the sources: an edit by hand does not last', () => {
    const copy = mkdtempSync(join(tmpdir(), 'clay-ledger-'));
    try {
      for (const f of ['docs', '.gitignore', '.harness.json', 'package.json'])
        cpSync(join(root, f), join(copy, f), { recursive: true });
      // The copy is its own main: check:work asks its questions of the steps a branch changes, and none is changed here.
      const git = (...args: string[]) => {
        const r = spawnSync(
          'git',
          [
            '-c',
            'user.name=t',
            '-c',
            'user.email=t@example.org',
            '-c',
            'commit.gpgsign=false',
            ...args,
          ],
          { cwd: copy, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
        );
        assert.equal(r.status, 0, r.stderr);
      };
      git('init', '-q');
      git('add', '-A');
      git('commit', '-q', '--no-verify', '-m', 'main');
      git('update-ref', 'refs/remotes/origin/main', 'HEAD');
      assert.doesNotThrow(() => checkWorkItems(copy));
      const ledger = join(copy, 'docs/BACKLOG.md');
      assert.ok(existsSync(ledger));
      const built = readFileSync(ledger, 'utf8');
      writeFileSync(ledger, `${built}\nA line written by hand.\n`);
      checkWorkItems(copy);
      assert.equal(readFileSync(ledger, 'utf8'), built);
    } finally {
      rmSync(copy, { recursive: true, force: true });
    }
  });
});

describe('the sketch photos stay out of the repository (AGENTS, "Privacy")', () => {
  it('refuses a photo file, whatever its case, and lets other files and listed folders be', () => {
    assert.deepEqual(
      photoFiles(['docs/IMG_0001.HEIC', 'a/sketch.jpg', 'x/y.json', 'icons/a.png'], ['icons']),
      ['docs/IMG_0001.HEIC', 'a/sketch.jpg'],
    );
  });
});

// "Bricks first": check:conventions refuses a part built by hand, so a missing one starts in Bricks. Run over an invented project.
describe('a part starts in Bricks (AGENTS, "Architecture" and "Adding things")', () => {
  it('refuses a part built by hand', () => {
    const dir = mkdtempSync(join(tmpdir(), 'bricks-first-'));
    const put = (path: string, text: string) => {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    };
    const check = () =>
      spawnSync(process.execPath, ['tools/check-conventions.mjs'], { cwd: dir, encoding: 'utf8' });
    const page = (template: string) =>
      `import { Component } from '@angular/core';\n@Component({ selector: 'app-page', template: '${template}' })\nexport class Page {}\n`;
    try {
      for (const f of [
        'check-conventions.mjs',
        'convention-imports.mjs',
        'hand-built.mjs',
        'library-styles.mjs',
        'literal-colours.mjs',
      ])
        put(`tools/${f}`, readFileSync(join(root, 'tools', f), 'utf8'));
      symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
      put(
        'package.json',
        '{ "dependencies": { "@angular/core": "22.0.0", "@voidbrain/bricks": "0.41.0" } }',
      );
      put('.harness.json', '{}');
      put('src/main.ts', "import { Page } from './app/page';\nvoid Page;\n");
      put('src/app/page.ts', page('<bx-button>Go</bx-button>'));
      const clean = check();
      assert.equal(clean.status, 0, clean.stdout + clean.stderr);
      put('src/app/page.ts', page('<button>Go</button>'));
      const breach = check();
      assert.equal(breach.status, 1, breach.stdout);
      assert.match(
        breach.stdout + breach.stderr,
        /page\.ts: 1 hand-built button: use the shared UI library/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
