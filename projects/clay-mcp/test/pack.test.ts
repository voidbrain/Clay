/*
 * The Gauntlet pack's expected tool calls are real calls of this server (F-001-T07): each names a tool the server
 * lists, with arguments its input schema allows, and does what its request asks on the invented mock. This stands
 * in for `gauntlet validate --tools` until the pinned gauntlet-protocol release has it. The board tools' cases
 * (F-001-T09) are checked the same way, edit_board's operations applied with applyBoardFileOps on the invented board.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { applyBoardFileOps, validateBoardFile, type BoardFile } from '../../clay/src/spec/board.ts';
import { validatePageSpec, type PageSpec } from '../../clay/src/spec/spec.ts';
import { BOARD_TOOLS, byAgent } from '../src/board-tools.ts';
import { edit, TOOLS, type Args } from '../src/operations.ts';

type Case = {
  id: string;
  messages: { role: string; content: string }[];
  expected: { value: { decision: string; tool?: string; args?: Args } };
};
const pack = JSON.parse(readFileSync('evals/gauntlet/clay-v1.json', 'utf8')) as {
  cases: Case[];
};
const MOCK = /^Open mock \(file (.+)\.page\.json\):\n(.+)$/m;
const BOARD = /^Open board \(file (.+)\.board\.json\):\n(.+)$/m;
const ALL_TOOLS = [...TOOLS, ...BOARD_TOOLS];

/** The mock a case shows, when it shows one. */
const mockOf = (c: Case): PageSpec | null => {
  const m = MOCK.exec(c.messages.at(-1)!.content);
  return m ? (JSON.parse(m[2]!) as PageSpec) : null;
};
/** The board a case shows, when it shows one. */
const boardOf = (c: Case): BoardFile | null => {
  const m = BOARD.exec(c.messages.at(-1)!.content);
  return m ? (JSON.parse(m[2]!) as BoardFile) : null;
};
/** The pack leaves out a new part's id (Clay names it); give it one so the call can run. */
const named = (args: Args): Args => {
  const copy = structuredClone(args);
  const part = copy['part'];
  if (part && typeof part === 'object') (part as Args)['id'] ??= 'new-part';
  const spec = copy['spec'] as PageSpec | undefined;
  spec?.parts.forEach((p, i) => (p.id ??= `new-part-${i + 1}`));
  return copy;
};

/** What the edited mock looks like: the title, and each part's id with its children's ids. */
const outcome = (spec: PageSpec) => ({
  title: spec.title,
  parts: spec.parts.map((p) => [p.id, ...(p.children ?? []).map((k) => k.id)].join(' > ')),
});
/** What each request on the mock asks for. */
const DOES: Record<string, ReturnType<typeof outcome>> = {
  'set-page': { title: 'Open orders', parts: ['header', 'list', 'detail > state'] },
  'add-part': { title: 'Orders', parts: ['header', 'new-part', 'list', 'detail > state'] },
  'update-part': { title: 'Orders', parts: ['header', 'list', 'detail > state'] },
  'move-part': { title: 'Orders', parts: ['header', 'detail > state', 'list'] },
  'remove-part': { title: 'Orders', parts: ['header', 'list', 'detail'] },
};

/** What the edited board looks like: each item's id, label, place and group. */
const boardOutcome = (file: BoardFile) =>
  file.items.map((i) => `${i.id} "${i.label}" ${i.x},${i.y}${i.group ? ` in ${i.group}` : ''}`);
const BOARD_DOES: Record<string, string[]> = {
  'label-board': [
    'dock "Loading dock" 0,0',
    'intake "Intake" 40,60 in dock',
    'sorting "Packing" 340,60 in dock',
    'reminder "Count pallets at noon" 40,260',
  ],
  'ungroup-board': [
    'dock "Loading dock" 0,0',
    'intake "Intake" 40,60 in dock',
    'sorting "Sorting" 340,60',
    'reminder "Count pallets at noon" 40,260',
  ],
  'move-board': [
    'dock "Loading dock" 0,0',
    'intake "Intake" 40,60 in dock',
    'sorting "Sorting" 340,60 in dock',
    'reminder "Count pallets at noon" 600,60',
  ],
};

describe('Gauntlet pack clay-v1 (F-001-T07)', () => {
  const calls = pack.cases.filter((c) => c.expected.value.decision === 'tool');

  it('pairs every request in Italian and English with the same expected call', () => {
    // The add_part pair is the acceptance's example: its card label is in the request's language.
    const calls = (lang: string) =>
      pack.cases
        .filter((c) => c.id.includes(`-${lang}-`))
        .map((c) => {
          const v = structuredClone(c.expected.value);
          if (v.tool === 'add_part') delete ((v.args!['part'] as Args)['inputs'] as Args)['label'];
          return [c.id.replace(`-${lang}-`, '-'), v];
        });
    assert.deepEqual(calls('it'), calls('en'));
    assert.ok(pack.cases.some((c) => c.id.includes('holdout')));
  });

  it('covers every tool the server lists', () => {
    const used = new Set(calls.map((c) => c.expected.value.tool));
    assert.deepEqual(
      ALL_TOOLS.map((t) => t.name).filter((n) => !used.has(n)),
      [],
    );
  });

  for (const c of calls) {
    it(`${c.id}: a call the server accepts`, () => {
      const { tool, args = {} } = c.expected.value;
      const def = ALL_TOOLS.find((t) => t.name === tool);
      assert.ok(def, `unknown tool ${tool}`);
      const allowed = Object.keys(def.inputSchema.properties);
      for (const key of Object.keys(args)) assert.ok(allowed.includes(key), `${tool}: no ${key}`);
      for (const key of def.inputSchema.required) assert.ok(key in args, `${tool}: needs ${key}`);
      if (tool === 'create_board') assert.equal(validateBoardFile(args['board']).ok, true);
      const board = boardOf(c);
      if (board) {
        assert.equal(args['id'], board.id);
        const r = applyBoardFileOps(board, byAgent(args['ops']) as unknown[]);
        assert.ok(r.ok, r.ok ? '' : r.reason);
        assert.deepEqual(boardOutcome(r.file), BOARD_DOES[c.id.replace(/-(it|en)-.*$/, '')]);
        return;
      }
      const full = named(args);
      if (tool === 'create_spec') assert.equal(validatePageSpec(full['spec']).ok, true);
      const mock = mockOf(c);
      if (!mock) return;
      assert.equal(args['id'], mock.id);
      const r = edit(mock, tool!, full);
      assert.ok(r.ok, r.ok ? '' : r.reason);
      assert.deepEqual(outcome(r.spec), DOES[c.id.replace(/-(it|en)-.*$/, '')]);
    });
  }

  it('expects one question, not an edit, for an unclear or impossible request on the mock', () => {
    const asks = pack.cases.filter((c) => c.expected.value.decision === 'ask');
    assert.ok(asks.length >= 4);
    for (const c of asks)
      assert.ok(mockOf(c) ?? boardOf(c), `${c.id}: shows the mock or board it cannot change`);
    assert.ok(asks.filter(boardOf).length >= 4, 'unclear and impossible board requests');
  });
});
