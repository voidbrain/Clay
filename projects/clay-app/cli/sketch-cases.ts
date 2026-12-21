/*
 * The invented sketches of the sketch evaluation (F-003-T02, docs/design/sketch-evaluation.md): each case is the board
 * a person meant to draw, rendered as a pencil drawing on paper (wobbly strokes, handwriting, a slight tilt) for the
 * vision model to read, and the answer it is scored against. Invented content only: no real page, person or photo.
 */
import type { BoardItem } from '@voidbrain/bricks/contract';

export interface SketchCase {
  id: string;
  /** What the case checks. */
  about: string;
  items: BoardItem[];
  /** Lines drawn on the paper that are not items (rules, arrows): the model should leave them out. */
  lines?: { x1: number; y1: number; x2: number; y2: number }[];
}

const item = (
  id: string,
  kind: BoardItem['kind'],
  label: string,
  x: number,
  y: number,
  w: number,
  h: number,
  group?: string,
): BoardItem => ({ id, kind, label, x, y, w, h, ...(group ? { group } : {}) });

export const SKETCH_CASES: readonly SketchCase[] = [
  {
    id: 'orders-list',
    about: 'a heading, a table and a status row, top to bottom',
    items: [
      item('heading', 'text', 'Orders', 100, 50, 110, 40),
      item('table', 'box', 'Orders table', 60, 120, 680, 300),
      item('status', 'box', 'Status: open', 60, 460, 400, 50),
    ],
  },
  {
    id: 'profile-card',
    about: 'a group holding an ellipse, a badge and a box, with a rule inside (B-002-T05)',
    items: [
      item('profile', 'group', 'Profile panel', 40, 40, 720, 420),
      item('photo', 'ellipse', 'Photo', 80, 110, 120, 120, 'profile'),
      item('online', 'box', 'Online badge', 240, 140, 160, 50, 'profile'),
      item('bio', 'box', 'Bio card', 80, 300, 420, 120, 'profile'),
    ],
    lines: [{ x1: 80, y1: 270, x2: 720, y2: 270 }],
  },
  {
    id: 'empty-with-note',
    about: 'an empty state and a badge, with a sticky remark beside the page',
    items: [
      item('empty', 'box', 'Nothing here yet', 60, 80, 460, 200),
      item('new', 'box', 'New badge', 60, 320, 160, 50),
      item('ask', 'note', 'ask about filters?', 580, 80, 180, 140),
    ],
  },
  {
    id: 'italian-orders',
    about: 'the owner writes in Italian: a list, a status and an empty state',
    items: [
      item('titolo', 'text', 'Ordini', 100, 50, 100, 40),
      item('elenco', 'box', 'Elenco ordini', 60, 120, 680, 260),
      item('stato', 'box', 'Stato: aperto', 60, 410, 400, 50),
      item('vuoto', 'box', 'Nessun ordine', 60, 490, 400, 120),
    ],
  },
  {
    id: 'relay-detail',
    about: 'two side-by-side boxes in a group, an arrow between them, and a box below',
    items: [
      item('site', 'group', 'Relay detail', 40, 40, 720, 260),
      item('north', 'box', 'Relay north', 80, 110, 260, 140, 'site'),
      item('south', 'box', 'Relay south', 460, 110, 260, 140, 'site'),
      item('log', 'box', 'Event list', 40, 340, 720, 220),
    ],
    lines: [{ x1: 345, y1: 180, x2: 455, y2: 180 }],
  },
  {
    id: 'mixed-dashboard',
    about: 'a denser page: heading, two cards, a round button, a table and a note',
    items: [
      item('title', 'text', 'Fleet', 100, 40, 80, 40),
      item('sync', 'ellipse', 'Sync', 640, 30, 90, 90),
      item('left', 'box', 'Battery card', 60, 140, 320, 160),
      item('right', 'box', 'Signal card', 420, 140, 320, 160),
      item('table', 'box', 'Flights table', 60, 340, 680, 220),
      item('todo', 'note', 'later: map?', 560, 590, 180, 110),
    ],
  },
];

/** A seeded random number source, so a case renders the same drawing every time. */
function random(seed: string) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The case drawn in pencil on paper, 800 × 720, as an SVG document. */
export function sketchSvg(c: SketchCase): string {
  const r = random(c.id);
  const wobble = (x1: number, y1: number, x2: number, y2: number) => {
    const mx = (x1 + x2) / 2 + r() * 4;
    const my = (y1 + y2) / 2 + r() * 4;
    return `<path d="M${x1 + r() * 3} ${y1 + r() * 3} Q${mx} ${my} ${x2 + r() * 3} ${y2 + r() * 3}"/>`;
  };
  const shapes = c.items.map((i) => {
    const { x, y, w, h } = i;
    const written = `<text x="${x + (i.kind === 'group' ? 12 : w / 2)}" y="${i.kind === 'group' ? y - 8 : y + h / 2 + 8}" text-anchor="${i.kind === 'group' ? 'start' : 'middle'}">${esc(i.label)}</text>`;
    if (i.kind === 'text') return written;
    if (i.kind === 'ellipse')
      return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2 + r() * 2}" ry="${h / 2 + r() * 2}"/>${written}`;
    const sides = [
      wobble(x, y, x + w, y),
      wobble(x + w, y, x + w, y + h),
      wobble(x + w, y + h, x, y + h),
      wobble(x, y + h, x, y),
    ].join('');
    const fill =
      i.kind === 'note'
        ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f6e79a" stroke="none"/>`
        : '';
    return `${fill}${sides}${written}`;
  });
  const lines = (c.lines ?? []).map((l) => wobble(l.x1, l.y1, l.x2, l.y2));
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="720" viewBox="0 0 800 720">',
    '<rect width="800" height="720" fill="#f4f1e8"/>',
    `<g transform="rotate(${(r() * 1.5).toFixed(2)} 400 360)" fill="none" stroke="#3a3a3a" stroke-width="2.4"`,
    ' stroke-linecap="round" font-family="Bradley Hand, Marker Felt, Comic Sans MS, cursive" font-size="28">',
    ...shapes.map((s) => s.replace(/<text /g, '<text fill="#2e2e2e" stroke="none" ')),
    ...lines,
    '</g></svg>',
  ].join('');
}

/** How far a model's board is from the case: matched items, and of those the right kind, group and place. */
export interface SketchScore {
  case: string;
  valid: boolean;
  expected: number;
  /** Expected items whose label the board has (case, accents and small misspellings ignored). */
  found: number;
  /** Board items that match no expected item (a line, a split box, an invented label). */
  extra: number;
  kind: number;
  group: number;
  /** Matched items whose box overlaps the drawn one by at least a third (intersection over union). */
  placed: number;
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        row[j]! + 1,
        next[j - 1]! + 1,
        row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length]!;
}

const sameLabel = (a: string, b: string) => {
  const [x, y] = [plain(a), plain(b)];
  return x === y || distance(x, y) <= Math.max(1, Math.floor(Math.max(x.length, y.length) / 6));
};

const overlap = (a: BoardItem, b: BoardItem) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  const inter = w > 0 && h > 0 ? w * h : 0;
  return inter / (a.w * a.h + b.w * b.h - inter);
};

/** Scores a model's board (null when its answer gave no valid board) against the case it read. */
export function scoreSketch(c: SketchCase, board: { items: BoardItem[] } | null): SketchScore {
  const score: SketchScore = {
    case: c.id,
    valid: board !== null,
    expected: c.items.length,
    found: 0,
    extra: 0,
    kind: 0,
    group: 0,
    placed: 0,
  };
  if (!board) return score;
  const pairs = new Map<string, BoardItem>();
  const left = [...board.items];
  for (const want of c.items) {
    const at = left.findIndex((got) => sameLabel(got.label, want.label));
    if (at >= 0) pairs.set(want.id, left.splice(at, 1)[0]!);
  }
  score.found = pairs.size;
  score.extra = left.length;
  for (const want of c.items) {
    const got = pairs.get(want.id);
    if (!got) continue;
    if (got.kind === want.kind) score.kind++;
    const parent = want.group === undefined ? undefined : pairs.get(want.group)?.id;
    if (got.group === parent) score.group++;
    if (overlap(got, want) >= 1 / 3) score.placed++;
  }
  return score;
}
