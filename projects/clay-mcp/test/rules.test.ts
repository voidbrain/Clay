/*
 * The proofs of rules in AGENTS.md that stood only as sentences (F-023-T04): each test breaks the rule and sees the refusal.
 */
import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
      for (const f of ['docs', '.harness.json', 'package.json'])
        cpSync(join(root, f), join(copy, f), { recursive: true });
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
