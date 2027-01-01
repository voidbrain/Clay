import { readFileSync } from 'node:fs';
import { reflectComponentType, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as components from '@voidbrain/bricks/components';
import * as patterns from '@voidbrain/bricks/patterns';
import { BRICKS_PARTS } from '../spec/bricks-parts';
import type { SpecPart, SpecValue } from '../spec/spec';
import { NOT_RENDERABLE, RENDERABLE_PARTS } from './registry';
import { ClaySpecRenderer, checkRenderable } from './spec-renderer';

const page = (parts: unknown[]) => ({ version: 1, kind: 'page', id: 'p', title: 'P', parts });

/** Every component Bricks exports from a folder, by selector, with the inputs its types say it needs. */
function catalogue(folder: string, exported: object) {
  const types = readFileSync(
    `node_modules/@voidbrain/bricks/types/voidbrain-bricks-${folder}.d.ts`,
    'utf8',
  );
  return Object.entries(exported).flatMap(([name, value]) => {
    const mirror = typeof value === 'function' && reflectComponentType(value as Type<unknown>);
    if (!mirror) return [];
    const from = types.search(new RegExp(`ɵɵComponentDeclaration<${name}\\b`));
    const declared = types.slice(from, types.indexOf('}, {', from));
    const required = [...declared.matchAll(/"alias": "(\w+)";\s*"required": true/g)];
    return [{ selector: mirror.selector, required: required.map((m) => m[1]!) }];
  });
}
const BRICKS = [...catalogue('components', components), ...catalogue('patterns', patterns)];

const item = { id: 'a', label: 'North' };
const batch = {
  id: 'b1',
  label: 'Relays',
  queue: 'main',
  done: 1,
  total: 2,
  hoursLeft: 1,
  status: 'running',
  steps: [],
};
/** Invented data for the inputs a part needs, by name; a part whose input of that name differs is in OWN. */
const COMMON: Record<string, SpecValue> = {
  label: 'Relay',
  heading: 'Relay',
  title: 'Relay',
  caption: 'Relays',
  buttonLabel: 'Ask',
  name: 'Relay North',
  who: 'North',
  text: 'relay up',
  value: '3',
  status: 'Up',
  time: '10:00',
  message: 'Saved',
  hint: 'Slide to restart',
  noun: 'relays',
  icon: 'check',
  state: 'Not built yet',
  nowLabel: 'Now',
  anchorDate: '2026-12-27',
  options: [{ ...item, value: 'a' }],
  items: [{ ...item, value: 'a', href: '#', icon: 'check' }],
  tabs: [item],
  selected: 'a',
  kinds: [item],
  results: [{ kind: 'a', id: '1', title: 'North' }],
  brand: { ...item, href: '#' },
  links: [{ ...item, href: '#' }],
  item: { id: 'a', title: 'Check the relay' },
  tools: [{ ...item, icon: 'check' }],
  batch,
  queues: ['main'],
  batches: [{ ...batch, zone: 'running' }],
  train: { id: 't', label: 'Train 1', state: 'running', prs: [] },
  entries: [{ path: 'relay.md', name: 'relay.md', kind: 'file' }],
  photos: [{ id: 'a', src: 'data:,', alt: 'A relay' }],
  pictures: [{ src: 'data:,', alt: 'A relay', caption: 'Mock' }],
  columns: [{ id: 'name', key: 'name', label: 'Name', type: 'text' }],
  actions: [{ id: 'a', kind: 'read', title: 'relay.md', time: '10:00' }],
  level: { value: 2, label: 'Two of three' },
  rows: [{ id: 'a', cells: { name: 'North' } }],
  filters: [{ ...item, kind: 'text' }],
};
const OWN: Record<string, Record<string, SpecValue>> = {
  'bx-edit-table': { rows: [{ name: 'North' }] },
};
const sample = (selector: string, required: readonly string[]): SpecPart => ({
  id: 'part',
  part: selector,
  inputs: Object.fromEntries(
    required.map((name) => [name, (OWN[selector]?.[name] ?? COMMON[name])!]),
  ),
});

describe('the parts a page spec draws (F-024-T06)', () => {
  it('has every component and pattern of the Bricks in use, or says why not', () => {
    expect(BRICKS.length).toBeGreaterThan(70);
    const missing = BRICKS.map(({ selector }) => selector).filter(
      (s) => !(s in RENDERABLE_PARTS) && !(s in NOT_RENDERABLE),
    );
    expect(missing).toEqual([]);
    const gone = Object.keys(NOT_RENDERABLE).filter(
      (s) => s in RENDERABLE_PARTS || !BRICKS.some(({ selector }) => selector === s),
    );
    expect(gone).toEqual([]);
  });

  it('is the list of names a drawing is read with, which holds no Angular (B-011-T01)', () => {
    expect([...BRICKS_PARTS]).toEqual(
      [...Object.keys(RENDERABLE_PARTS), ...Object.keys(NOT_RENDERABLE)].sort(),
    );
  });

  it('lists each part under its own selector, with the inputs Bricks needs', () => {
    for (const [selector, { component }] of Object.entries(RENDERABLE_PARTS))
      expect(reflectComponentType(component)!.selector).toBe(selector);
    for (const { selector, required } of BRICKS)
      if (selector in RENDERABLE_PARTS)
        expect([...(RENDERABLE_PARTS[selector]!.required ?? [])].sort(), selector).toEqual(
          [...required].sort(),
        );
  });

  it.each(BRICKS.filter(({ selector }) => !(selector in NOT_RENDERABLE)))(
    'draws $selector from data',
    async ({ selector, required }) => {
      const fixture = TestBed.createComponent(ClaySpecRenderer);
      fixture.componentRef.setInput('spec', page([sample(selector, required)]));
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      expect(fixture.componentInstance['errors']()).toEqual([]);
      expect(el.querySelector(selector)).not.toBeNull();
      expect(fixture.componentInstance['errors']()).toEqual([]);
    },
  );

  it('says why a part it cannot draw is left out', () => {
    const r = checkRenderable(
      page([{ id: 'w', part: 'bx-window-layout', inputs: { label: 'Windows' } }]),
    );
    expect(r).toEqual({
      ok: false,
      errors: [
        'parts[0].part: Clay cannot render "bx-window-layout": its windows are Angular templates, not data',
      ],
    });
  });
});
