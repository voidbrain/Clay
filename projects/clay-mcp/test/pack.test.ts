/*
 * The Gauntlet pack's expected tool calls are real calls of this server (F-001-T07): each names a tool the server
 * lists, with arguments its input schema allows, and does what its request asks on the invented mock. This stands
 * in for `gauntlet validate --tools` until the pinned gauntlet-protocol release has it.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { validatePageSpec, type PageSpec } from '../../clay/src/spec/spec.ts';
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

/** The mock a case shows, when it shows one. */
const mockOf = (c: Case): PageSpec | null => {
  const m = MOCK.exec(c.messages.at(-1)!.content);
  return m ? (JSON.parse(m[2]!) as PageSpec) : null;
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

describe('Gauntlet pack clay-v1 (F-001-T07)', () => {
  const calls = pack.cases.filter((c) => c.expected.value.decision === 'tool');

  it('pairs every request in Italian and English with the same tool', () => {
    const tools = (lang: string) =>
      pack.cases
        .filter((c) => c.id.includes(`-${lang}-`))
        .map((c) => `${c.id.replace(`-${lang}-`, '-')} ${c.expected.value.tool ?? 'ask'}`);
    assert.deepEqual(tools('it'), tools('en'));
    assert.ok(pack.cases.some((c) => c.id.includes('holdout')));
  });

  it('covers every tool the server lists', () => {
    const used = new Set(calls.map((c) => c.expected.value.tool));
    assert.deepEqual(
      TOOLS.map((t) => t.name).filter((n) => !used.has(n)),
      [],
    );
  });

  for (const c of calls) {
    it(`${c.id}: a call the server accepts`, () => {
      const { tool, args = {} } = c.expected.value;
      const def = TOOLS.find((t) => t.name === tool);
      assert.ok(def, `unknown tool ${tool}`);
      const allowed = Object.keys(def.inputSchema.properties);
      for (const key of Object.keys(args)) assert.ok(allowed.includes(key), `${tool}: no ${key}`);
      for (const key of def.inputSchema.required) assert.ok(key in args, `${tool}: needs ${key}`);
      const full = named(args);
      if (tool === 'create_spec') assert.equal(validatePageSpec(full['spec']).ok, true);
      const mock = mockOf(c);
      if (!mock) return;
      assert.equal(args['id'], mock.id);
      const r = edit(mock, tool!, full);
      assert.ok(r.ok, r.ok ? '' : r.reason);
    });
  }

  it('expects one question, not an edit, for an unclear or impossible request on the mock', () => {
    const asks = pack.cases.filter((c) => c.expected.value.decision === 'ask');
    assert.ok(asks.length >= 4);
    for (const c of asks) assert.ok(mockOf(c), `${c.id}: shows the mock it cannot change`);
  });
});
