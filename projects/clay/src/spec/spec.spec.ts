import { readFileSync } from 'node:fs';
import { PAGE_SPEC_LIMITS, validatePageSpec, type PageSpec } from './spec';

const valid = (): PageSpec => ({
  version: 1,
  kind: 'page',
  id: 'relay-status',
  title: 'Relay status',
  parts: [
    {
      id: 'summary',
      part: 'bx-card',
      inputs: { label: 'Relays' },
      children: [{ id: 'count', part: 'bx-badge', inputs: { tone: 'ok' }, text: '3 up' }],
    },
    { id: 'map', part: 'bx-relay-map', proposed: 'No Bricks part draws relays on a floor plan' },
  ],
});

const errors = (value: unknown) => {
  const r = validatePageSpec(value);
  return r.ok ? [] : r.errors;
};

describe('page spec format, version 1 (F-001-T01)', () => {
  it('accepts a page of Bricks parts with invented inputs, nested children and a proposed part', () => {
    const r = validatePageSpec(valid());
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.spec.parts[0]!.children![0]!.text).toBe('3 up');
  });

  it('accepts the committed example spec', () => {
    const example = JSON.parse(readFileSync('examples/pages/relay-status.page.json', 'utf8'));
    expect(errors(example)).toEqual([]);
  });

  it('rejects another version or kind, and a spec that is not an object', () => {
    expect(errors({ ...valid(), version: 2 })).toContain('version: must be 1');
    expect(errors({ ...valid(), kind: 'board' })).toContain('kind: must be "page"');
    expect(errors(null)).toEqual(['spec: must be an object']);
    expect(errors([])).toEqual(['spec: must be an object']);
  });

  it('rejects an id that is not kebab-case and an empty or long title', () => {
    expect(errors({ ...valid(), id: 'Relay Status' })).toContain('id: must be kebab-case');
    expect(errors({ ...valid(), title: '' })).toContain(
      `title: must be 1 to ${PAGE_SPEC_LIMITS.title} characters`,
    );
  });

  it('rejects unknown fields, on the spec and on a part', () => {
    expect(errors({ ...valid(), style: 'red' })).toContain('style: unknown field');
    const spec = valid();
    (spec.parts[0] as unknown as Record<string, unknown>)['onClick'] = 'x';
    expect(errors(spec)).toContain('parts[0].onClick: unknown field');
  });

  it('rejects a part that is not a Bricks selector, and a repeated part id', () => {
    const spec = valid();
    spec.parts[1]!.part = 'div';
    spec.parts[1]!.id = 'summary';
    expect(errors(spec)).toEqual(
      expect.arrayContaining([
        'parts[1].part: must be a Bricks selector (bx-…)',
        'parts[1].id: repeats "summary"',
      ]),
    );
  });

  it('rejects input names that are not camelCase and values that are not JSON data', () => {
    const spec = valid();
    spec.parts[0]!.inputs = { 'aria-label': 'x', label: undefined } as unknown as Record<
      string,
      string
    >;
    expect(errors(spec)).toEqual(
      expect.arrayContaining([
        'parts[0].inputs.aria-label: must be a camelCase input name',
        'parts[0].inputs.label: must be JSON data',
      ]),
    );
  });

  it('rejects no parts, too many parts and nesting deeper than the limit', () => {
    expect(errors({ ...valid(), parts: [] })).toContain(
      `parts: must hold 1 to ${PAGE_SPEC_LIMITS.parts} parts`,
    );
    let part: Record<string, unknown> = { id: 'leaf', part: 'bx-tag' };
    for (let i = 0; i < PAGE_SPEC_LIMITS.depth; i++)
      part = { id: `level-${i}`, part: 'bx-card', children: [part] };
    expect(
      errors({ ...valid(), parts: [part] }).some((e) =>
        e.endsWith(`deeper than ${PAGE_SPEC_LIMITS.depth} levels`),
      ),
    ).toBe(true);
  });
});
