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

  it('accepts the committed example specs', () => {
    for (const name of ['relay-status', 'relay-panel'])
      expect(errors(JSON.parse(readFileSync(`examples/pages/${name}.page.json`, 'utf8')))).toEqual(
        [],
      );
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

  it('takes the width the content has at a page width (F-024-T07)', () => {
    const content = { width: 395, page: 1440 };
    const r = validatePageSpec({ ...valid(), content });
    expect(r.ok && r.spec.content).toEqual(content);
    expect(errors({ ...valid(), content: { width: 1440, page: 1440 } })).toEqual([]);
  });

  it('rejects a content width that is not a number in the range, by its path (F-024-T07)', () => {
    const range = 'must be a number from 200 to 3840';
    const of = (content: unknown) => errors({ ...valid(), content });
    for (const width of ['395', null, 199, 3841, Infinity])
      expect(of({ width, page: 3840 })).toEqual([`content.width: ${range}`]);
    expect(of({ width: 395 })).toEqual([`content.page: ${range}`]);
    expect(of({ width: 1441, page: 1440 })).toEqual([
      'content.width: cannot be wider than content.page',
    ]);
    expect(of({ width: 395, page: 1440, unit: 'px' })).toEqual(['content.unit: unknown field']);
    expect(of(395)).toEqual(['content: must be an object']);
  });

  it('takes the slot a part inside another goes into, and refuses any other use (F-024-T08)', () => {
    const inside = (slot: unknown) => {
      const spec = valid();
      Object.assign(spec.parts[0]!.children![0]!, { slot });
      return spec;
    };
    expect(errors(inside('bx-card-meta'))).toEqual([]);
    expect(errors(inside('bxStepCardActions'))).toEqual([]);
    for (const slot of ['meta', '[bx-card-meta]', '', 5])
      expect(errors(inside(slot))).toEqual([
        "parts[0].children[0].slot: must be a Bricks slot's name (bx-card-meta)",
      ]);
    const top = valid();
    Object.assign(top.parts[1]!, { slot: 'bx-card-meta' });
    expect(errors(top)).toEqual(['parts[1].slot: only a part inside another goes into a slot']);
  });

  it('puts top parts in columns that stand side by side from a page width (F-024-T11)', () => {
    const wide = (columns: unknown, column?: unknown): unknown => {
      const spec = valid();
      Object.assign(spec, { columns });
      if (column !== undefined) Object.assign(spec.parts[1]!, { column });
      return spec;
    };
    expect(errors(wide({ count: 2, from: 1024 }, 2))).toEqual([]);
    expect(errors(wide({ count: 3, from: 200 }, 3))).toEqual([]);
    expect(errors(valid())).toEqual([]);
    expect(errors(wide(5))).toEqual(['columns: must be an object']);
    expect(errors(wide({ count: 2, from: 1024, gap: 4 }))).toEqual(['columns.gap: unknown field']);
    for (const count of [1, 5, 2.5, '2', undefined])
      expect(errors(wide({ count, from: 1024 }))).toEqual([
        'columns.count: must be a whole number from 2 to 4',
      ]);
    for (const from of [100, 4000, '1024', undefined])
      expect(errors(wide({ count: 2, from }))).toEqual([
        'columns.from: must be a number from 200 to 3840',
      ]);
    for (const column of [0, 3, 1.5, '1'])
      expect(errors(wide({ count: 2, from: 1024 }, column))).toEqual([
        'parts[1].column: must be a whole number from 1 to 2 (columns.count)',
      ]);
    expect(errors(wide(undefined, 1))).toEqual(['parts[1].column: the spec has no columns']);
    const inside = valid();
    Object.assign(inside, { columns: { count: 2, from: 1024 } });
    Object.assign(inside.parts[0]!.children![0]!, { column: 1 });
    expect(errors(inside)).toEqual([
      'parts[0].children[0].column: only a part of the page goes into a column',
    ]);
  });
});
