import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ClaySpecRenderer, checkRenderable } from './spec-renderer';
import { boardToSpec } from '../spec/from-board';

const example = () => JSON.parse(readFileSync('examples/pages/relay-status.page.json', 'utf8'));

async function render(spec: unknown) {
  const fixture = TestBed.createComponent(ClaySpecRenderer);
  fixture.componentRef.setInput('spec', spec);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

const page = (parts: unknown[]) => ({ version: 1, kind: 'page', id: 'p', title: 'P', parts });
const errors = (value: unknown) => {
  const r = checkRenderable(value);
  return r.ok ? [] : r.errors;
};

describe('ClaySpecRenderer (F-001-T02)', () => {
  it('says so when a part does not load with its inputs, at the top or inside a card', async () => {
    const table = { id: 't', part: 'bx-data-table', inputs: { label: 'T', columns: [], rows: 5 } };
    for (const parts of [[table], [{ id: 'c', part: 'bx-card', children: [table] }]]) {
      const { fixture, el } = await render(page(parts));
      expect(el.querySelector('bx-alert')!.textContent).toContain('"bx-data-table" does not load');
      expect(el.querySelector('bx-data-table')).toBeNull();
      fixture.componentRef.setInput('spec', example());
      await fixture.whenStable();
      expect(el.querySelector('bx-alert')).toBeNull();
      expect(el.querySelectorAll('tbody tr')).toHaveLength(3);
    }
  });

  it('renders the example spec as live Bricks parts with its invented data', async () => {
    const { el } = await render(example());
    expect(el.querySelector('bx-alert')).toBeNull();
    const row = el.querySelector('bx-status-row')!;
    expect(row.textContent).toContain('Mesh');
    expect(row.textContent).toContain('3 relays up');
    const table = el.querySelector('bx-data-table')!;
    expect(table.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(table.textContent).toContain('Relay east');
    const card = el.querySelector('bx-card')!;
    expect(card.querySelector('bx-badge')!.textContent).toContain('Up');
    const proposed = card.querySelector('bx-empty-state')!;
    expect(proposed.textContent).toContain('Proposed part: bx-floor-plan');
    expect(proposed.textContent).toContain('No Bricks part shows where a relay stands');
  });

  it('renders a wiring board and a board card, as the Blueprint wiring page uses them', async () => {
    const board = {
      title: 'Wiring',
      readOnly: true,
      items: [
        {
          id: 'rx',
          kind: 'box',
          x: 0,
          y: 0,
          w: 150,
          h: 110,
          label: 'Receiver',
          pads: [{ id: 'p1', label: '5V', side: 'e' }],
        },
        {
          id: 'fc',
          kind: 'box',
          x: 300,
          y: 0,
          w: 150,
          h: 110,
          label: 'Controller',
          pads: [{ id: 'p1', label: '5V', side: 'w' }],
        },
      ],
      links: [{ id: 'w1', from: 'rx', to: 'fc', fromPad: 'p1', toPad: 'p1' }],
    };
    const surface = {
      version: 2,
      component: 'nerv-board-card',
      props: {
        title: 'Top view',
        readOnly: true,
        items: [{ id: 'a', kind: 'box', x: 0, y: 0, w: 100, h: 60, label: 'Frame' }],
        links: [],
      },
    };
    const { el } = await render(
      page([
        { id: 'w', part: 'bx-wiring-board', inputs: { board } },
        { id: 't', part: 'bx-board-card', inputs: { surface } },
      ]),
    );
    expect(el.querySelector('bx-alert')).toBeNull();
    expect(el.querySelector('bx-wiring-board')!.textContent).toContain('Receiver');
    expect(el.querySelector('bx-board-card')!.textContent).toContain('Top view');
  });

  it('refuses a wiring board without its board and a board card without its surface', () => {
    expect(
      errors(
        page([
          { id: 'w', part: 'bx-wiring-board' },
          { id: 't', part: 'bx-board-card' },
        ]),
      ),
    ).toEqual([
      'parts[0].inputs.board: "bx-wiring-board" needs it',
      'parts[1].inputs.surface: "bx-board-card" needs it',
    ]);
  });

  it('keeps the parts usable: a sortable header sorts the rows', async () => {
    const { fixture, el } = await render(example());
    const names = () =>
      [...el.querySelectorAll('bx-data-table tbody tr')].map((r) =>
        r.querySelector('td, th')!.textContent!.trim(),
      );
    expect(names()).toEqual(['Relay north', 'Relay south', 'Relay east']);
    el.querySelector<HTMLButtonElement>('bx-data-table thead button')!.click();
    await fixture.whenStable();
    expect(names()).toEqual(['Relay east', 'Relay north', 'Relay south']);
  });

  it('shows the validation errors of an invalid spec instead of parts', async () => {
    const { el } = await render({ ...example(), version: 2 });
    expect(el.querySelector('bx-alert')!.textContent).toContain('version: must be 1');
    expect(el.querySelector('bx-data-table')).toBeNull();
  });

  it('replaces the rendered parts when the spec changes', async () => {
    const { fixture, el } = await render(example());
    fixture.componentRef.setInput(
      'spec',
      page([{ id: 'b', part: 'bx-badge', inputs: { tone: 'warn' }, text: 'Late' }]),
    );
    await fixture.whenStable();
    expect(el.querySelector('bx-data-table')).toBeNull();
    expect(el.querySelector('bx-badge')!.textContent).toContain('Late');
  });

  it('renders a Bricks file drop with its accept list and labels (F-008-T01)', async () => {
    const { el } = await render(
      page([
        {
          id: 'files',
          part: 'bx-file-drop',
          inputs: { accept: '.stl,.3mf', labels: { prompt: 'Drop a part file' } },
        },
      ]),
    );
    const drop = el.querySelector('bx-file-drop')!;
    expect(drop.textContent).toContain('Drop a part file');
    expect(drop.querySelector('input[type=file]')!.getAttribute('accept')).toBe('.stl,.3mf');
  });

  it('renders a Bricks meter and sparkline with their invented values', async () => {
    const { el } = await render(
      page([
        { id: 'cpu', part: 'bx-meter', inputs: { label: 'CPU', value: 38, valueText: '38 %' } },
        { id: 'trend', part: 'bx-sparkline', inputs: { label: 'CPU trend', values: [20, 38] } },
      ]),
    );
    expect(el.querySelector('bx-meter')!.getAttribute('aria-valuetext')).toBe('38 %');
    expect(el.querySelector('bx-sparkline svg')!.getAttribute('aria-label')).toBe('CPU trend');
    expect(errors(page([{ id: 'm', part: 'bx-meter' }]))).toEqual([
      'parts[0].inputs.label: "bx-meter" needs it',
    ]);
  });

  it('puts a part in the slot it names, the others in order beside it (F-024-T08)', async () => {
    const badge = (id: string, slot?: string) => ({ id, part: 'bx-badge', text: id, slot });
    const { el } = await render(
      JSON.parse(
        JSON.stringify(
          page([
            {
              id: 'c',
              part: 'bx-card',
              inputs: { heading: 'Relay north' },
              children: [
                badge('first'),
                badge('live', 'bx-card-meta'),
                badge('last'),
                { id: 'map', part: 'bx-floor-plan', proposed: 'Why', slot: 'bx-card-grow' },
              ],
            },
            {
              id: 'r',
              part: 'bx-status-row',
              inputs: { label: 'Mesh', status: 'Up' },
              children: [badge('new', 'bx-status-row-actions')],
            },
          ]),
        ),
      ),
    );
    expect(el.querySelector('bx-alert')).toBeNull();
    const inside = (selector: string) =>
      [...el.querySelector(selector)!.querySelectorAll('bx-badge')].map((b) =>
        b.textContent.trim(),
      );
    expect(inside('.bx-card-meta')).toEqual(['live']);
    expect(inside('.bx-card-body')).toEqual(['first', 'last']);
    expect(el.querySelector('.bx-card-grow')!.textContent).toContain('Proposed part');
    expect(inside('bx-status-row')).toEqual(['Up', 'new']);
  });

  it('says so when a part does not show the slot with its inputs (F-024-T08)', async () => {
    const { el } = await render(
      page([
        {
          id: 'c',
          part: 'bx-card',
          children: [{ id: 'live', part: 'bx-badge', text: 'Live', slot: 'bx-card-meta' }],
        },
      ]),
    );
    expect(el.querySelector('bx-alert')!.textContent).toContain(
      'live: "bx-card" does not show its slot "bx-card-meta" with these inputs',
    );
    expect(el.querySelector('bx-card')).toBeNull();
  });
});

describe('checkRenderable (F-001-T02)', () => {
  it('accepts the example spec', () => {
    expect(errors(example())).toEqual([]);
  });

  it('refuses a selector Clay cannot render', () => {
    expect(errors(page([{ id: 'a', part: 'bx-unknown-part' }]))).toEqual([
      'parts[0].part: Clay cannot render "bx-unknown-part" yet',
    ]);
  });

  it('refuses an input the part does not have and a missing required input', () => {
    expect(
      errors(page([{ id: 'a', part: 'bx-status-row', inputs: { label: 'A', colour: 'red' } }])),
    ).toEqual([
      'parts[0].inputs.colour: "bx-status-row" has no such input',
      'parts[0].inputs.status: "bx-status-row" needs it',
    ]);
  });

  it("refuses a meter value that isn't a number, and keeps the ones Bricks reads (F-024-T09)", () => {
    const meter = (value: unknown) =>
      errors(page([{ id: 'm', part: 'bx-meter', inputs: { label: 'CPU', value } }]));
    for (const value of ['high', '', '38 %', '1e999', null, true, [38], { now: 38 }])
      expect(meter(value), JSON.stringify(value)).toEqual([
        'parts[0].inputs.value: "bx-meter" needs a number here',
      ]);
    for (const value of [38, 0, -4, 1.5, '38']) expect(meter(value)).toEqual([]);
    expect(errors(page([{ id: 'm', part: 'bx-meter', inputs: { label: 'CPU' } }]))).toEqual([]);
  });

  it('refuses an empty name on a part that needs one, nested parts included (F-024-T09)', () => {
    expect(
      errors(
        page([
          { id: 'm', part: 'bx-meter', inputs: { label: '' } },
          {
            id: 'c',
            part: 'bx-card',
            inputs: { label: '' },
            children: [{ id: 'e', part: 'bx-empty-state', inputs: { title: '  ' } }],
          },
          { id: 'r', part: 'bx-status-row', inputs: { label: 'Mesh', status: '' } },
        ]),
      ),
    ).toEqual([
      'parts[0].inputs.label: "bx-meter" needs a name here, not an empty text',
      'parts[1].children[0].inputs.title: "bx-empty-state" needs a name here, not an empty text',
    ]);
  });

  it('refuses text or parts inside a part with no content slot, nested parts included', () => {
    expect(
      errors(
        page([
          {
            id: 'a',
            part: 'bx-card',
            children: [{ id: 'b', part: 'bx-empty-state', inputs: { title: 'T' }, text: 'x' }],
          },
        ]),
      ),
    ).toEqual(['parts[0].children[0]: "bx-empty-state" takes no text or parts inside it']);
  });

  it('names a slot the part does not have, and the ones it has (F-024-T08)', () => {
    const inside = (part: string, inputs: object, slot: string) =>
      errors(page([{ id: 'a', part, inputs, children: [{ id: 'b', part: 'bx-badge', slot }] }]));
    expect(inside('bx-card', {}, 'bx-card-foot')).toEqual([
      'parts[0].children[0].slot: "bx-card" has no slot "bx-card-foot" (it has bx-card-grow, bx-card-meta)',
    ]);
    expect(inside('bx-meter', { label: 'CPU' }, 'bx-card-meta')).toEqual([
      'parts[0].children[0].slot: "bx-meter" has no slot "bx-card-meta"',
    ]);
    expect(inside('bx-status-row', { label: 'A', status: 'B' }, 'bx-status-row-actions')).toEqual(
      [],
    );
  });

  it('refuses parts inside a proposed part', () => {
    expect(
      errors(
        page([
          { id: 'a', part: 'bx-new', proposed: 'Why', children: [{ id: 'b', part: 'bx-badge' }] },
        ]),
      ),
    ).toEqual(['parts[0].children: a proposed part cannot hold parts']);
  });

  it('passes validation errors through unchanged', () => {
    expect(errors({ kind: 'page' })).toContain('version: must be 1');
  });
});

describe('a board written as a spec (F-003-T01)', () => {
  it('renders every part a drawn box can become, and a proposal as a proposed part', async () => {
    const box = (id: string, label: string, y: number, w: number, h: number) =>
      ({ id, kind: 'box', x: 0, y, w, h, label }) as const;
    const r = boardToSpec({
      version: 1,
      kind: 'board',
      id: 'orders-sketch',
      title: 'Orders sketch',
      readOnly: false,
      items: [
        { id: 'panel', kind: 'group', x: 0, y: 0, w: 700, h: 200, label: 'Orders' },
        { ...box('state', 'Up', 40, 80, 30), group: 'panel' },
        box('row', 'Mesh status: 3 relays up', 300, 600, 48),
        box('table', 'Orders table', 400, 640, 300),
        box('none', 'Nothing yet', 800, 300, 120),
        box('floor', 'Floor plan', 1000, 400, 260),
        box('month', 'Calendar', 1300, 400, 260),
        box('blank', '', 1600, 60, 30),
      ],
      links: [],
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(errors(r.spec)).toEqual([]);
    const { el } = await render(r.spec);
    expect(el.querySelector('bx-alert')).toBeNull();
    expect(el.querySelector('bx-card bx-badge')!.textContent).toContain('Up');
    expect(el.querySelector('bx-status-row')!.textContent).toContain('3 relays up');
    expect(el.querySelector('bx-data-table')).not.toBeNull();
    const shown = [...el.querySelectorAll('bx-empty-state')].map((e) => e.textContent);
    expect(shown.some((t) => t!.includes('Nothing yet'))).toBe(true);
    expect(shown.some((t) => t!.includes('Proposed part: bx-floor-plan'))).toBe(true);
    expect(shown.some((t) => t!.includes('Proposed part: bx-calendar'))).toBe(true);
    expect(el.querySelector('bx-calendar')).toBeNull();
    // Words in the card, for every reader; not in its name too, or a screen reader says them twice (B-015-T01).
    const blank = [...el.querySelectorAll('bx-card')].at(-1)!;
    expect(blank.textContent!.trim()).toBe('Box without a label (60 × 30)');
    expect(blank.querySelector('[aria-label]')).toBeNull();
  });
});
