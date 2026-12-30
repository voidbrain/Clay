/*
 * From a drawing to Bricks parts (F-003-T01): each box or group on a board file becomes the nearest 🧱 Bricks part,
 * judged by its shape, size and label, and the page spec is written from them in reading order (top to bottom, then
 * left to right; a group's boxes inside its part). A box no part fits becomes a proposed part, and Clay writes a
 * Bricks record proposal for the owner to open in Bricks: Clay never adds the part itself (Bricks first). A box named
 * after a part Bricks has keeps that part, marked as proposed because the drawing does not give its inputs, and a box
 * without a label becomes a card that says so; neither gets a proposal (B-011). Only boxes, ellipses (scored like a
 * box: an avatar or a round button; the owner's trial, B-002-T03) and groups become parts (B-002): sticky notes and
 * free text labels are remarks on the drawing, project cards point at another project, and lines, images (B-002-T04)
 * and any other kind are drawing aids, so they all stay out of the spec and get no proposal.
 * Framework-free: no Angular imports here.
 */
import type { BoardItem } from '@voidbrain/bricks/contract';
import type { BoardFile } from './board';
import { BRICKS_PARTS } from './bricks-parts';
import { validatePageSpec, type PageSpec, type SpecPart, type SpecValue } from './spec';

/** A Bricks record for the owner to open in 🧱 Bricks, written when no part fits a drawn box. */
export interface BricksProposal {
  /** The board item it comes from. */
  item: string;
  title: string;
  issue: string;
  check: string;
}

/** Which Bricks part a drawn item became; `part` is null when none fits. */
export interface PartMatch {
  item: string;
  part: string | null;
}

export type BoardToSpecResult =
  | { ok: true; spec: PageSpec; matches: PartMatch[]; proposals: BricksProposal[] }
  | { ok: false; errors: string[] };

/** A label word that names a part counts more than a shape that looks like one; a shape alone is not enough. */
const WORD = 2;
const SHAPE = 1;

interface Candidate {
  part: string;
  /** Words in the label that name this part, English and Italian. */
  words: RegExp;
  /** How much the drawn size and shape look like this part: 0, SHAPE, or WORD for a badge (its size alone gives it away). */
  shape: (w: number, h: number) => number;
  /** The part's inputs and text, invented from the label. */
  fill: (label: string) => Pick<SpecPart, 'inputs' | 'text'>;
}

/** The parts a box can become, in the order that breaks a tie. */
const CANDIDATES: readonly Candidate[] = [
  {
    part: 'bx-data-table',
    words: /\b(table|list|rows|tabella|elenco|lista|righe)\b/i,
    shape: (w, h) => (w >= 300 && h >= 150 ? SHAPE : 0),
    fill: (label) => ({
      inputs: {
        label,
        columns: [{ id: 'name', label: 'Name' }],
        rows: [{ id: 'row-1', cells: { name: 'Example' } }],
      },
    }),
  },
  {
    part: 'bx-empty-state',
    words: /\b(empty|nothing|vuot[oa]|nessun[oa]?)\b/i,
    shape: () => 0,
    fill: (label) => ({ inputs: { title: label } }),
  },
  {
    part: 'bx-status-row',
    words: /\b(status|state|stato)\b/i,
    shape: (w, h) => (h <= 60 && w >= 4 * h ? SHAPE : 0),
    fill: (label) => {
      const [name, ...rest] = label.split(':');
      return {
        inputs: { label: name!.trim() || label, status: rest.join(':').trim() || 'Unknown' },
      };
    },
  },
  {
    part: 'bx-badge',
    words: /\b(badge|tag|etichetta)\b/i,
    shape: (w, h) => (w <= 120 && h <= 40 ? WORD : 0),
    fill: (label) => ({ text: label }),
  },
  {
    part: 'bx-card',
    words: /\b(card|panel|detail|scheda|pannello|dettaglio)\b/i,
    shape: () => 0,
    fill: (label) => ({ inputs: { label } }),
  },
];

/** The nearest Bricks part for a drawn box, or null when none scores enough. */
function nearest(item: BoardItem): Candidate | null {
  let best: Candidate | null = null;
  let top = 1;
  for (const c of CANDIDATES) {
    const score = (c.words.test(item.label) ? WORD : 0) + c.shape(item.w, item.h);
    if (score > top) [best, top] = [c, score];
  }
  return best;
}

const kebab = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** The item kinds that become parts; every other kind stays out of the spec (B-002). */
const PART_KINDS: ReadonlySet<BoardItem['kind']> = new Set(['box', 'ellipse', 'group']);

/**
 * Orders items into rows (F-003-T03): sort by top, start a new row when an item's top is lower
 * than the row's first top by half the shorter height or more, then sort each row left to right.
 */
function readingOrder(items: readonly BoardItem[]): BoardItem[] {
  const byTop = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: BoardItem[][] = [];
  for (const item of byTop) {
    const row = rows.at(-1);
    if (!row || item.y - row[0].y >= Math.min(row[0].h, item.h) / 2) {
      rows.push([item]);
    } else {
      row.push(item);
    }
  }
  return rows.flatMap((row) => row.sort((a, b) => a.x - b.x || a.y - b.y));
}

/** Writes a page spec from a board's boxes and groups: the nearest Bricks parts, proposals where none fits. */
export function boardToSpec(board: BoardFile): BoardToSpecResult {
  const matches: PartMatch[] = [];
  const proposals: BricksProposal[] = [];
  const ids = new Set<string>();
  const uniqueId = (base: string) => {
    const root = kebab(base) || 'part';
    let id = root;
    for (let n = 2; ids.has(id); n++) id = `${root}-${n}`;
    ids.add(id);
    return id;
  };

  const box = (item: BoardItem): SpecPart => {
    const id = uniqueId(item.id);
    if (!item.label.trim()) {
      matches.push({ item: item.id, part: 'bx-card' });
      // Text and not the card's label: only a screen reader gets that one (B-015).
      return { id, part: 'bx-card', text: `Box without a label (${item.w} × ${item.h})` };
    }
    const found = nearest(item);
    if (found) {
      matches.push({ item: item.id, part: found.part });
      return { id, part: found.part, ...found.fill(item.label) };
    }
    const name = kebab(item.label).slice(0, 40).replace(/-+$/, '') || id;
    const part = `bx-${name}`;
    if (BRICKS_PARTS.has(part)) {
      matches.push({ item: item.id, part });
      return {
        id,
        part,
        proposed: `Bricks has ${part}, but the drawing does not give its inputs`,
      };
    }
    matches.push({ item: item.id, part: null });
    const proposed = `No Bricks part fits the drawn box "${item.label}" (${item.w} × ${item.h})`;
    if (!proposals.some((p) => p.title.includes(`(bx-${name})`)))
      proposals.push({
        item: item.id,
        title: `A Bricks part for "${item.label}" (bx-${name}), proposed by 🗿 Clay`,
        issue: `${proposed} on the board "${board.title}"; Clay keeps it as a proposed part until Bricks has one.`,
        check: `bx-${name} exists in @voidbrain/bricks with a test and a catalogue entry, and Clay's board "${board.id}" matches the box to it.`,
      });
    return { id, part, proposed };
  };

  const drawn = board.items.filter((i) => PART_KINDS.has(i.kind));
  const parts = readingOrder(drawn.filter((i) => !i.group)).map((item): SpecPart => {
    if (item.kind !== 'group') return box(item);
    const id = uniqueId(item.id);
    matches.push({ item: item.id, part: 'bx-card' });
    const inside = readingOrder(drawn.filter((i) => i.group === item.id)).map(box);
    const inputs: Record<string, SpecValue> = {
      label: item.label.trim() ? item.label : 'Group without a label',
    };
    return { id, part: 'bx-card', inputs, ...(inside.length ? { children: inside } : {}) };
  });

  const checked = validatePageSpec({
    version: 1,
    kind: 'page',
    id: board.id,
    title: board.title,
    parts,
  });
  return checked.ok ? { ok: true, spec: checked.spec, matches, proposals } : checked;
}
