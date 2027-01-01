import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ClayBoard } from './clay-board';
import { applyBoardFileOps, parseBoardFile } from '../spec/board';

const source = () => readFileSync('examples/boards/relay-mesh.board.json', 'utf8');

async function open(text: string) {
  const fixture = TestBed.createComponent(ClayBoard);
  fixture.componentRef.setInput('source', text);
  fixture.componentRef.setInput('author', 'owner');
  const saved: unknown[] = [];
  fixture.componentInstance.save.subscribe((t) => saved.push(t));
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement, saved };
}

describe('ClayBoard (F-002-T01)', () => {
  it('loads a board file onto the Bricks board surface', async () => {
    const { el } = await open(source());
    expect(el.querySelector('bx-alert')).toBeNull();
    expect(el.querySelector('bx-board-card')).not.toBeNull();
    expect(el.querySelector('[data-board-id="north"]')!.getAttribute('aria-label')).toContain(
      'Relay north',
    );
    expect(el.querySelector('[data-board-id="todo"]')).not.toBeNull();
  });

  it('sends each edit on the surface as an operation, attributed to the author (B-005-T01)', async () => {
    const { fixture, el, saved } = await open(source());
    const north = el.querySelector<SVGGElement>('[data-board-id="north"]')!;
    for (const key of ['ArrowRight', 'ArrowDown']) {
      north.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    }
    expect(saved).toEqual([
      { op: 'move', by: 'owner', id: 'north', x: 50, y: 60 },
      { op: 'move', by: 'owner', id: 'north', x: 50, y: 70 },
    ]);
  });

  it('keeps the boxes added in two open copies of one board apart (B-005-T01)', async () => {
    const parsed = parseBoardFile(source());
    if (!parsed.ok) throw new Error(parsed.errors.join());
    const ops: unknown[] = [];
    for (const label of ['First', 'Second']) {
      const { fixture, el, saved } = await open(source());
      const add = [...el.querySelectorAll('button')].find((b) =>
        b.textContent!.includes('Add box'),
      );
      add!.click();
      await fixture.whenStable();
      const field = el.querySelector<HTMLInputElement>('input.bx-board-card-label-field')!;
      field.value = label;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await fixture.whenStable();
      ops.push(...saved);
    }
    const r = applyBoardFileOps(parsed.file, ops);
    expect(r.ok ? r.file.items.slice(4).map((i) => i.label) : r.reason).toEqual([
      'First',
      'Second',
    ]);
  });

  it('names a group added on the surface in the operation that fills it (B-005-T01)', async () => {
    const parsed = parseBoardFile(source());
    if (!parsed.ok) throw new Error(parsed.errors.join());
    const { fixture, el, saved } = await open(source());
    const press = async (id: string, key: string) => {
      el.querySelector(`[data-board-id="${id}"]`)!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      await fixture.whenStable();
    };
    await press('todo', ' ');
    await press('north', 'c');
    await press('todo', ' ');
    [...el.querySelectorAll('button')].find((b) => /^\s*Group/.test(b.textContent!))!.click();
    await fixture.whenStable();
    expect(saved).toHaveLength(3);
    const r = applyBoardFileOps(parsed.file, saved);
    if (!r.ok) throw new Error(r.reason);
    expect(r.file.links[1]).toMatchObject({ from: 'todo', to: 'north' });
    expect(r.file.items.find((i) => i.id === 'todo')!.group).toBe(r.file.items[4]!.id);
  });

  it('shows what an arrow colour means, and sends a new meaning as it is (F-025-T01)', async () => {
    const board = JSON.parse(source());
    board.links[0].color = 'green';
    board.legend = [{ color: 'green', label: 'Works' }];
    const { fixture, el, saved } = await open(JSON.stringify(board));
    const field = el.querySelector<HTMLInputElement>('[data-legend="green"]')!;
    expect(field.value).toBe('Works');
    field.value = 'Works well';
    field.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(saved).toEqual([{ op: 'legend', by: 'owner', color: 'green', label: 'Works well' }]);
  });

  it('saves a stroke close to a rectangle as a box of that size and place (F-002-T03)', async () => {
    const { fixture, saved } = await open(source());
    const corners = [
      [10, 10],
      [210, 10],
      [210, 110],
      [10, 110],
      [10, 10],
    ] as const;
    const points = corners.slice(0, 4).flatMap(([x0, y0], c) => {
      const [x1, y1] = corners[c + 1]!;
      return Array.from({ length: 10 }, (_, k) => ({
        x: x0 + ((x1 - x0) * k) / 10,
        y: y0 + ((y1 - y0) * k) / 10,
      }));
    });
    points.push({ x: 10, y: 10 });
    const stroke = {
      id: 'stroke-1',
      kind: 'stroke',
      x: 300,
      y: 400,
      w: 200,
      h: 100,
      label: '',
      points,
    };
    (fixture.componentInstance as unknown as { edit(op: unknown): void }).edit({
      op: 'add',
      by: 'owner',
      item: stroke,
    });
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      op: 'add',
      by: 'owner',
      item: { kind: 'box', x: 310, y: 410, w: 200, h: 100, label: '' },
    });
  });

  it('saves a stroke that is no rectangle as the stroke (F-002-T03)', async () => {
    const { fixture, saved } = await open(source());
    const points = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 200, y: 0 },
    ];
    (fixture.componentInstance as unknown as { edit(op: unknown): void }).edit({
      op: 'add',
      by: 'owner',
      item: { id: 'stroke-1', kind: 'stroke', x: 5, y: 5, w: 200, h: 0, label: '', points },
    });
    expect(saved[0]).toMatchObject({ op: 'add', item: { kind: 'stroke', points } });
  });

  it('shows the errors of a file that does not load instead of a board', async () => {
    const { el } = await open('{ "version": 2 }');
    expect(el.querySelector('bx-board-card')).toBeNull();
    expect(el.querySelector('bx-alert')!.textContent).toContain('version: must be 1');
  });
});
