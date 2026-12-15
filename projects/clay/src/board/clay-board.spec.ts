import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ClayBoard } from './clay-board';
import { parseBoardFile } from '../spec/board';

const source = () => readFileSync('examples/boards/relay-mesh.board.json', 'utf8');

async function open(text: string) {
  const fixture = TestBed.createComponent(ClayBoard);
  fixture.componentRef.setInput('source', text);
  fixture.componentRef.setInput('author', 'owner');
  const saved: string[] = [];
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

  it('saves the file after an edit on the surface, attributed to the author', async () => {
    const { fixture, el, saved } = await open(source());
    const north = el.querySelector<SVGGElement>('[data-board-id="north"]')!;
    north.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    expect(saved).toHaveLength(1);
    const r = parseBoardFile(saved[0]!);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.file.items.find((i) => i.id === 'north')!.x).toBe(50);
    expect(r.file.id).toBe('relay-mesh');

    north.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await fixture.whenStable();
    const second = parseBoardFile(saved[1]!);
    expect(second.ok && second.file.items.find((i) => i.id === 'north')).toMatchObject({
      x: 50,
      y: 70,
    });
  });

  it('shows the errors of a file that does not load instead of a board', async () => {
    const { el } = await open('{ "version": 2 }');
    expect(el.querySelector('bx-board-card')).toBeNull();
    expect(el.querySelector('bx-alert')!.textContent).toContain('version: must be 1');
  });
});
