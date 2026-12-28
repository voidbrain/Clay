import { readFileSync } from 'node:fs';
import {
  applyBoardFileOps,
  parseBoardFile,
  serializeBoardFile,
  validateBoardFile,
  type BoardFile,
} from './board';

const text = () => readFileSync('examples/boards/relay-mesh.board.json', 'utf8');
const load = (): BoardFile => {
  const r = parseBoardFile(text());
  if (!r.ok) throw new Error(r.errors.join('; '));
  return r.file;
};
const errors = (value: unknown) => {
  const r = validateBoardFile(value);
  return r.ok ? [] : r.errors;
};

describe('board file format, version 1 (F-002-T01)', () => {
  it('loads the example: boxes, a note, a group and an arrow', () => {
    const file = load();
    expect(file.items.map((i) => i.kind).sort()).toEqual(['box', 'box', 'group', 'note']);
    expect(file.links).toHaveLength(1);
  });

  it('saves and loads back the same board', () => {
    const file = load();
    const saved = serializeBoardFile(file);
    expect(saved.endsWith('}\n')).toBe(true);
    const again = parseBoardFile(saved);
    expect(again.ok && again.file).toEqual(file);
  });

  it('refuses a file that is not JSON', () => {
    expect(parseBoardFile('{ "version": 1,')).toEqual({
      ok: false,
      errors: ['file: not valid JSON'],
    });
  });

  it('refuses a wrong version, kind and id', () => {
    const file = { ...load(), version: 2, kind: 'page', id: 'Relay Mesh' };
    expect(errors(file)).toEqual([
      'version: must be 1',
      'kind: must be "board"',
      'id: must be kebab-case',
    ]);
  });

  it('refuses a board Bricks refuses: an arrow to a missing item, an unknown field', () => {
    const file = load();
    expect(errors({ ...file, links: [{ id: 'x', from: 'north', to: 'gone' }] })[0]).toMatch(
      /^board: .*link joins two different items/,
    );
    expect(errors({ ...file, colour: 'red' })[0]).toMatch(/^board: /);
    expect(errors([])).toEqual(['board: must be an object']);
  });

  it('applies validated board operations without changing the file passed in', () => {
    const file = load();
    const r = applyBoardFileOps(file, [
      { op: 'move', by: 'agent', id: 'north', x: 60, y: 60 },
      { op: 'label', by: 'agent', id: 'todo', label: 'Show each queue' },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.file.items.find((i) => i.id === 'north')!.x).toBe(60);
    expect(r.file.items.find((i) => i.id === 'todo')!.label).toBe('Show each queue');
    expect(r.file.id).toBe('relay-mesh');
    expect(file.items.find((i) => i.id === 'north')!.x).toBe(40);
  });

  it('refuses an invalid operation all or nothing', () => {
    const file = load();
    const r = applyBoardFileOps(file, [
      { op: 'move', by: 'agent', id: 'north', x: 60, y: 60 },
      { op: 'move', by: 'agent', id: 'gone', x: 0, y: 0 },
    ]);
    expect(r.ok).toBe(false);
  });
});

describe('board file on Bricks surface version 2 (F-002-T05)', () => {
  const card = {
    id: 'relay',
    kind: 'project',
    x: 0,
    y: 0,
    w: 240,
    h: 140,
    label: 'Relay',
    icon: '📡',
    description: '',
  };

  it('loads project cards and text labels, and takes describe, resize and arrow operations', () => {
    const r = validateBoardFile({
      ...load(),
      items: [
        ...load().items,
        card,
        { id: 'note-2', kind: 'text', x: 0, y: 300, w: 120, h: 40, label: 'Mesh' },
      ],
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const after = applyBoardFileOps(r.file, [
      { op: 'describe', by: 'owner', id: 'relay', description: 'Carries the queue' },
      { op: 'resize', by: 'owner', id: 'north', w: 200, h: 100 },
      { op: 'arrow', by: 'owner', id: 'north-south', style: 'dashed', fromSide: 'e', toSide: 'w' },
    ]);
    expect(after.ok).toBe(true);
    if (!after.ok) return;
    expect(after.file.items.find((i) => i.id === 'relay')!.description).toBe('Carries the queue');
    expect(after.file.links[0]).toMatchObject({ style: 'dashed', fromSide: 'e', toSide: 'w' });
  });

  it('refuses a description on an item that is not a project card', () => {
    const items = [{ ...load().items[1]!, description: 'no' }];
    expect(errors({ ...load(), items, links: [] }).join()).toContain('only a project card');
  });

  it("keeps a board's colour legend and look through an edit (F-025-T01)", () => {
    const [link] = load().links;
    const r = validateBoardFile({
      ...load(),
      look: 'diagram',
      links: [
        { ...link!, color: 'green' },
        { id: 'south-north', from: 'south', to: 'north', by: 'owner', color: 'red' },
      ],
      legend: [{ color: 'green', label: 'Works' }],
    });
    if (!r.ok) throw new Error(r.errors.join('; '));
    const after = applyBoardFileOps(r.file, [
      { op: 'legend', by: 'owner', color: 'red', label: 'Fails' },
    ]);
    if (!after.ok) throw new Error(after.reason);
    expect(parseBoardFile(serializeBoardFile(after.file))).toEqual({
      ok: true,
      file: {
        ...r.file,
        legend: [
          { color: 'green', label: 'Works' },
          { color: 'red', label: 'Fails' },
        ],
      },
    });
  });
});
