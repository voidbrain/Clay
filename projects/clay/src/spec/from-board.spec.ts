import type { BoardItem } from '@voidbrain/bricks/contract';
import { readFileSync } from 'node:fs';
import { parseBoardFile, type BoardFile } from './board';
import { boardToSpec } from './from-board';

const board = (items: BoardItem[]): BoardFile => ({
  version: 1,
  kind: 'board',
  id: 'orders-sketch',
  title: 'Orders sketch',
  readOnly: false,
  items,
  links: [],
});
const box = (id: string, label: string, w: number, h: number, extra: Partial<BoardItem> = {}) =>
  ({ id, kind: 'box', x: 0, y: 0, w, h, label, ...extra }) as BoardItem;

const convert = (items: BoardItem[]) => {
  const r = boardToSpec(board(items));
  if (!r.ok) throw new Error(r.errors.join('; '));
  return r;
};

describe('from a board to Bricks parts (F-003-T01)', () => {
  it('matches a box by its label, in English and Italian', () => {
    const r = convert([
      box('orders', 'Orders table', 200, 100, { y: 0 }),
      box('ordini', 'Elenco ordini', 200, 100, { y: 120 }),
      box('nothing', 'Nothing here yet', 200, 100, { y: 240 }),
      box('vuoto', 'Nessun ordine', 200, 100, { y: 360 }),
      box('detail', 'Order detail', 200, 100, { y: 480 }),
      box('empty', 'Empty state', 300, 120, { y: 600 }),
      box('stato', 'Stato vuoto', 300, 120, { y: 740 }),
    ]);
    expect(r.spec.parts.map((p) => p.part)).toEqual([
      'bx-data-table',
      'bx-data-table',
      'bx-empty-state',
      'bx-empty-state',
      'bx-card',
      'bx-empty-state',
      'bx-empty-state',
    ]);
    expect(r.proposals).toEqual([]);
  });

  it('matches a box by its shape and size: a small box is a badge, a wide strip with a status a status row', () => {
    const r = convert([
      box('up', 'Up', 80, 30),
      box('mesh', 'Mesh: 3 relays up', 600, 48, { y: 60 }),
      box('relays', 'Relays table', 640, 300, { y: 140 }),
    ]);
    const [badge, row, table] = r.spec.parts;
    expect(badge).toEqual({ id: 'up', part: 'bx-badge', text: 'Up' });
    // A wide strip alone is not enough: the status row needs its word in the label.
    expect(row!.part).not.toBe('bx-status-row');
    expect(table!.part).toBe('bx-data-table');

    const status = convert([box('mesh', 'Mesh status: 3 relays up', 600, 48)]).spec.parts[0];
    expect(status).toEqual({
      id: 'mesh',
      part: 'bx-status-row',
      inputs: { label: 'Mesh status', status: '3 relays up' },
    });
  });

  it('writes a group as a card holding its boxes in reading order, and leaves sticky notes out', () => {
    const r = convert([
      { id: 'site', kind: 'group', x: 0, y: 0, w: 600, h: 300, label: 'Relay north' },
      box('state', 'Up', 80, 30, { x: 300, y: 40, group: 'site' }),
      box('queue', 'Queue table', 400, 200, { x: 20, y: 90, group: 'site' }),
      box('first', 'First badge', 100, 30, { x: 20, y: 40, group: 'site' }),
      { id: 'todo', kind: 'note', x: 0, y: 400, w: 200, h: 100, label: 'Ask about the queue' },
    ]);
    expect(r.spec.parts).toHaveLength(1);
    const card = r.spec.parts[0]!;
    expect(card).toMatchObject({ id: 'site', part: 'bx-card', inputs: { label: 'Relay north' } });
    expect(card.children!.map((c) => c.id)).toEqual(['first', 'state', 'queue']);
    expect(r.matches.map((m) => m.item)).toEqual(['site', 'first', 'state', 'queue']);
  });

  it('proposes a Bricks record for a box no part fits, and keeps it as a proposed part', () => {
    const r = convert([box('floor', 'Floor plan', 400, 260)]);
    expect(r.spec.parts[0]).toEqual({
      id: 'floor',
      part: 'bx-floor-plan',
      proposed: 'No Bricks part fits the drawn box "Floor plan" (400 × 260)',
    });
    expect(r.matches).toEqual([{ item: 'floor', part: null }]);
    expect(r.proposals).toHaveLength(1);
    const [p] = r.proposals;
    expect(p!.item).toBe('floor');
    expect(p!.title).toContain('bx-floor-plan');
    expect(p!.issue).toContain('Orders sketch');
    expect(p!.check).toContain('bx-floor-plan exists in @voidbrain/bricks');
  });

  it('proposes one Bricks record for the same missing part drawn twice', () => {
    const r = convert([
      box('a', 'Floor plan', 400, 260),
      box('b', 'Floor plan', 400, 260, { y: 300 }),
    ]);
    expect(r.spec.parts.map((p) => p.part)).toEqual(['bx-floor-plan', 'bx-floor-plan']);
    expect(r.matches).toEqual([
      { item: 'a', part: null },
      { item: 'b', part: null },
    ]);
    expect(r.proposals.map((p) => p.item)).toEqual(['a']);
  });

  it('makes kebab-case part ids from any board id, without repeats', () => {
    const r = convert([
      box('Relay A', 'Up', 80, 30),
      box('relay-a', 'Down', 80, 30, { y: 50 }),
      box('Città', 'Badge', 80, 30, { y: 100 }),
    ]);
    expect(r.spec.parts.map((p) => p.id)).toEqual(['relay-a', 'relay-a-2', 'citta']);
  });

  it('converts the example board, and refuses a board with nothing drawn but notes', () => {
    const file = parseBoardFile(readFileSync('examples/boards/relay-mesh.board.json', 'utf8'));
    expect(file.ok).toBe(true);
    if (!file.ok) return;
    const r = boardToSpec(file.file);
    expect(r.ok && r.spec.parts.map((p) => p.part)).toEqual(['bx-card']);

    const empty = boardToSpec(
      board([{ id: 'todo', kind: 'note', x: 0, y: 0, w: 200, h: 100, label: 'Later' }]),
    );
    expect(empty).toEqual({ ok: false, errors: ['parts: must hold 1 to 200 parts'] });
  });

  it('converts the board clay:sketch wrote from an invented sketch photo (F-003-T02)', () => {
    const file = parseBoardFile(readFileSync('examples/boards/fleet-sketch.board.json', 'utf8'));
    if (!file.ok) throw new Error(file.errors.join('; '));
    const r = boardToSpec(file.file);
    if (!r.ok) throw new Error(r.errors.join('; '));
    // The heading and the note stay out; the round button has no Bricks part yet, so it is proposed. The battery and
    // signal cards share a hand-drawn row, so battery-card comes first even though signal-card starts higher (F-003-T03).
    expect(r.spec.parts.map((p) => [p.id, p.part, 'proposed' in p])).toEqual([
      ['sync', 'bx-sync', true],
      ['battery-card', 'bx-card', false],
      ['signal-card', 'bx-card', false],
      ['flights-table', 'bx-data-table', false],
    ]);
    expect(r.proposals.map((p) => p.item)).toEqual(['sync']);
  });

  it('leaves text labels and project cards out of a version 2 board, with no proposal (B-002)', () => {
    const r = convert([
      { id: 'heading', kind: 'text', x: 0, y: 0, w: 200, h: 40, label: 'Settings' },
      box('orders', 'Orders table', 640, 300, { y: 60 }),
      {
        id: 'relay',
        kind: 'project',
        x: 0,
        y: 400,
        w: 240,
        h: 120,
        label: 'Relay',
        icon: '📡',
        description: 'Mesh',
      },
      { id: 'panel', kind: 'group', x: 0, y: 560, w: 400, h: 300, label: 'Detail panel' },
      {
        id: 'caption',
        kind: 'text',
        x: 10,
        y: 580,
        w: 120,
        h: 30,
        label: 'Caption',
        group: 'panel',
      },
      { id: 'todo', kind: 'note', x: 0, y: 900, w: 200, h: 100, label: 'Ask about the queue' },
    ]);
    expect(r.spec.parts).toEqual([
      expect.objectContaining({ id: 'orders', part: 'bx-data-table' }),
      { id: 'panel', part: 'bx-card', inputs: { label: 'Detail panel' } },
    ]);
    expect(r.matches.map((m) => m.item)).toEqual(['orders', 'panel']);
    expect(r.proposals).toEqual([]);
  });

  it('leaves an image item out of the spec, with no proposal (B-002-T04)', () => {
    const r = convert([
      {
        id: 'sketch',
        kind: 'image',
        x: 0,
        y: 0,
        w: 320,
        h: 200,
        label: '',
        imageUrl: '/images/orders-sketch.png',
        alt: 'Orders reference sketch',
      },
      box('orders', 'Orders table', 640, 300, { y: 240 }),
    ]);
    expect(r.spec.parts).toEqual([
      expect.objectContaining({ id: 'orders', part: 'bx-data-table' }),
    ]);
    expect(r.matches.map((m) => m.item)).toEqual(['orders']);
    expect(r.proposals).toEqual([]);
  });

  it("scores a drawn ellipse like a box and leaves a line out (B-002-T03, the owner's trial b)", () => {
    const r = convert([
      { id: 'avatar', kind: 'ellipse', x: 0, y: 0, w: 48, h: 48, label: 'Avatar' },
      { id: 'up', kind: 'ellipse', x: 0, y: 60, w: 80, h: 30, label: 'Up badge' },
      { id: 'rule', kind: 'line', x: 0, y: 100, w: 400, h: 0, label: '' },
      box('orders', 'Orders table', 640, 300, { y: 120 }),
    ]);
    expect(r.spec.parts.map((p) => [p.id, p.part, 'proposed' in p])).toEqual([
      ['avatar', 'bx-avatar', true],
      ['up', 'bx-badge', false],
      ['orders', 'bx-data-table', false],
    ]);
    expect(r.matches.map((m) => m.item)).toEqual(['avatar', 'up', 'orders']);
    // Bricks has bx-avatar, so nothing is proposed for it (B-011).
    expect(r.proposals).toEqual([]);
  });

  it('scores an ellipse inside a group like a box inside it, and leaves a line in it out (B-002-T05)', () => {
    const r = convert([
      { id: 'profile', kind: 'group', x: 0, y: 0, w: 400, h: 200, label: 'Profile panel' },
      {
        id: 'photo',
        kind: 'ellipse',
        x: 10,
        y: 20,
        w: 48,
        h: 48,
        label: 'Photo',
        group: 'profile',
      },
      {
        id: 'on',
        kind: 'ellipse',
        x: 70,
        y: 20,
        w: 80,
        h: 30,
        label: 'Online badge',
        group: 'profile',
      },
      { id: 'cut', kind: 'line', x: 10, y: 80, w: 380, h: 0, label: '', group: 'profile' },
      box('bio', 'Bio card', 200, 80, { x: 10, y: 100, group: 'profile' }),
    ]);
    expect(r.spec.parts).toHaveLength(1);
    expect(r.spec.parts[0]).toMatchObject({ id: 'profile', part: 'bx-card' });
    expect(r.spec.parts[0]!.children!.map((p) => [p.id, p.part, 'proposed' in p])).toEqual([
      ['photo', 'bx-photo', true],
      ['on', 'bx-badge', false],
      ['bio', 'bx-card', false],
    ]);
    expect(r.matches.map((m) => m.item)).toEqual(['profile', 'photo', 'on', 'bio']);
    expect(r.proposals.map((p) => p.item)).toEqual(['photo']);
  });

  it('never proposes a part Bricks has: the box keeps its part, without inputs (B-011-T01)', () => {
    const labels = ['Calendar', 'Button', 'Tabs', 'Toggle', 'Avatar'];
    const r = convert(labels.map((label, i) => box(`box-${i}`, label, 200, 100, { y: i * 120 })));
    expect(r.proposals).toEqual([]);
    const parts = ['bx-calendar', 'bx-button', 'bx-tabs', 'bx-toggle', 'bx-avatar'];
    expect(r.spec.parts.map((p) => p.part)).toEqual(parts);
    expect(r.matches.map((m) => m.part)).toEqual(parts);
    expect(r.spec.parts[0]).toEqual({
      id: 'box-0',
      part: 'bx-calendar',
      proposed: 'Bricks has bx-calendar, but the drawing does not give its inputs',
    });
  });

  it('still proposes a part Bricks does not have, and gives boxes named alike their own ids (B-011-T01)', () => {
    const r = convert([
      box('dial', 'Relay dial', 200, 100),
      box('Dial', 'Calendar', 200, 100, { y: 120 }),
    ]);
    expect(r.spec.parts.map((p) => [p.id, p.part])).toEqual([
      ['dial', 'bx-relay-dial'],
      ['dial-2', 'bx-calendar'],
    ]);
    expect(r.matches[0]).toEqual({ item: 'dial', part: null });
    expect(r.proposals.map((p) => p.item)).toEqual(['dial']);
  });

  it('makes a card that says so of a box without a label, whatever its size, and keeps the others (B-011-T01, B-015-T01)', () => {
    const r = convert([
      box('small', '', 60, 30),
      box('orders', 'Orders table', 640, 300, { y: 60 }),
      box('large', '', 640, 300, { y: 400 }),
      box('spaces', '   ', 200, 100, { y: 740 }),
      { id: 'round', kind: 'ellipse', x: 0, y: 860, w: 48, h: 48, label: '' },
    ]);
    const card = (id: string, size: string) => ({
      id,
      part: 'bx-card',
      text: `Box without a label (${size})`,
    });
    expect(r.spec.parts).toEqual([
      card('small', '60 × 30'),
      expect.objectContaining({ id: 'orders', part: 'bx-data-table' }),
      card('large', '640 × 300'),
      card('spaces', '200 × 100'),
      card('round', '48 × 48'),
    ]);
    expect(r.matches[0]).toEqual({ item: 'small', part: 'bx-card' });
    expect(r.proposals).toEqual([]);
  });

  it('names a group without a label, and keeps the boxes inside it (B-011-T01)', () => {
    const r = convert([
      { id: 'site', kind: 'group', x: 0, y: 0, w: 600, h: 300, label: ' ' },
      box('state', 'Up', 80, 30, { x: 20, y: 40, group: 'site' }),
    ]);
    expect(r.spec.parts).toEqual([
      {
        id: 'site',
        part: 'bx-card',
        inputs: { label: 'Group without a label' },
        children: [{ id: 'state', part: 'bx-badge', text: 'Up' }],
      },
    ]);
    expect(r.proposals).toEqual([]);
  });

  it('orders side-by-side boxes left to right when right is 12 px higher (F-003-T03)', () => {
    const r = convert([
      box('left', 'Left card', 200, 100, { x: 20, y: 112 }),
      box('right', 'Right card', 200, 100, { x: 260, y: 100 }),
    ]);
    expect(r.spec.parts.map((p) => p.id)).toEqual(['left', 'right']);
  });

  it('keeps boxes one below the other in top-to-bottom order (F-003-T03)', () => {
    const r = convert([
      box('top', 'Top card', 200, 100, { x: 260, y: 0 }),
      box('middle', 'Middle card', 200, 60, { x: 20, y: 30 }),
      box('bottom', 'Bottom card', 200, 100, { x: 10, y: 160 }),
    ]);
    expect(r.spec.parts.map((p) => p.id)).toEqual(['top', 'middle', 'bottom']);
  });

  it('gives three stepped boxes one fixed order for any input order (F-003-T03)', () => {
    const a = box('a', 'First card', 160, 100, { x: 380, y: 100 });
    const b = box('b', 'Second card', 160, 100, { x: 200, y: 130 });
    const c = box('c', 'Third card', 160, 100, { x: 20, y: 160 });
    const orders = [
      [a, b, c],
      [a, c, b],
      [b, a, c],
      [b, c, a],
      [c, a, b],
      [c, b, a],
    ];
    for (const items of orders) {
      expect(convert(items).spec.parts.map((p) => p.id)).toEqual(['b', 'a', 'c']);
    }
  });
});
