/*
 * From a photo of a paper sketch to a board (F-003-T02): a local vision model (Ollama, gemma4:26b by default; the
 * evaluation in docs/design/sketch-evaluation.md chose it) reads the photo and answers with the drawn items as JSON;
 * Clay keeps the items it knows, places them in the photo's proportions and checks the board by Bricks' rules. The board
 * then becomes a page spec through the library's boardToSpec (F-003-T01). The photo is only read, never copied.
 */
import type { BoardItem } from '@voidbrain/bricks/contract';
import { validateBoardFile, type BoardFileResult } from '../../clay/src/spec/board.ts';

export const SKETCH_MODEL = 'gemma4:26b';

/** The kinds a sketch item can be; boardToSpec turns boxes, ellipses and groups into parts (B-002). */
const KINDS = ['box', 'ellipse', 'group', 'note', 'text'] as const;
type SketchKind = (typeof KINDS)[number];

/** What the model is asked for: positions on a 0 to 1000 scale of the photo, as vision models give boxes. */
export const SKETCH_PROMPT = [
  'This is a photo of a hand-drawn page mock. List every drawn element.',
  'kind is one of: box (a rectangle: a UI part), ellipse (a circle or oval: an avatar or a round button),',
  'group (a large rectangle around other elements, its title written on or above its top border), note (a remark',
  'or question beside the mock, not part of the page), text (a heading or caption written with no shape around it).',
  'label is the text written in or on the element, copied exactly in its language; "" when there is none. The text',
  'inside a box, ellipse or note is its label, never an element of its own. A rectangle with only its label',
  'inside is a box, however large; a group always holds other drawn shapes, and each of them names it in group.',
  'x, y, w, h are the element’s bounding box on a 0 to 1000 scale of the photo’s width and height (x, y: top-left).',
  'id is short and unique; group is the id of the group an element sits in, left out otherwise.',
  'Leave out lines and arrows.',
].join('\n');

/** The answer's shape, given to Ollama as its output format. */
const SKETCH_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          kind: { type: 'string', enum: ['box', 'ellipse', 'group', 'note', 'text'] },
          label: { type: 'string' },
          x: { type: 'number' },
          y: { type: 'number' },
          w: { type: 'number' },
          h: { type: 'number' },
          group: { type: 'string' },
        },
        required: ['id', 'kind', 'label', 'x', 'y', 'w', 'h'],
      },
    },
  },
  required: ['items'],
};

const kebab = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const key = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v) : null);
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

/**
 * The model's answer as a board file, its 0 to 1000 positions placed on a board of the given size (the photo's
 * proportions); unknown kinds and items without a box are left out and counted.
 */
export function sketchBoard(
  reply: string,
  id: string,
  title: string,
  size: { width: number; height: number },
): { result: BoardFileResult; skipped: number } {
  const json = reply.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, '');
  let answer: unknown;
  try {
    answer = JSON.parse(json);
  } catch {
    return { result: { ok: false, errors: ['reply: not valid JSON'] }, skipped: 0 };
  }
  const raw = (answer as { items?: unknown } | null)?.items;
  if (!Array.isArray(raw))
    return { result: { ok: false, errors: ['reply: no items list'] }, skipped: 0 };

  const ids = new Map<string, string>();
  const used = new Set<string>();
  const items: BoardItem[] = [];
  for (const [n, r] of raw.entries()) {
    const f = (r ?? {}) as Record<string, unknown>;
    const [x, y, w, h] = [f['x'], f['y'], f['w'], f['h']].map(num);
    const sx = (v: number) => Math.round((v * size.width) / 1000);
    const sy = (v: number) => Math.round((v * size.height) / 1000);
    if (!KINDS.includes(f['kind'] as SketchKind) || x === null || y === null || !w || !h) continue;
    const label = typeof f['label'] === 'string' ? f['label'].trim().slice(0, 200) : '';
    const given = key(f['id']);
    // Ids come from labels: models number their items ("0", "text_1").
    const root = kebab(label) || kebab(given ?? '') || `item-${n + 1}`;
    let itemId = root;
    for (let k = 2; used.has(itemId); k++) itemId = `${root}-${k}`;
    used.add(itemId);
    if (given !== null && !ids.has(given)) ids.set(given, itemId);
    const group = key(f['group']);
    items.push({
      id: itemId,
      kind: f['kind'] as SketchKind,
      x: clamp(sx(x), -20000, 20000),
      y: clamp(sy(y), -20000, 20000),
      w: clamp(sx(Math.abs(w)), 20, 4000),
      h: clamp(sy(Math.abs(h)), 20, 4000),
      label,
      ...(group !== null ? { group } : {}),
    });
  }
  // A group reference names the model's id; one that is no group, or set on a group, is dropped.
  for (const item of items) {
    if (item.group === undefined) continue;
    const parent = ids.get(item.group);
    const ok = item.kind !== 'group' && items.some((i) => i.id === parent && i.kind === 'group');
    if (ok) item.group = parent;
    else delete item.group;
  }
  const result = validateBoardFile({
    version: 1,
    kind: 'board',
    id,
    title,
    readOnly: false,
    items,
    links: [],
  });
  return { result, skipped: raw.length - items.length };
}

/**
 * Asks a local Ollama model about the photo; the answer's text. Thinking is off and the answer capped: with it on,
 * gemma4:12b thought for over 7000 tokens on one sketch in the first probe.
 */
export async function askSketchModel(
  image: Uint8Array,
  model: string,
  host = 'http://127.0.0.1:11434',
): Promise<string> {
  const response = await fetch(`${host}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      think: false,
      format: SKETCH_SCHEMA,
      options: { temperature: 0, num_predict: 3000 },
      messages: [
        {
          role: 'user',
          content: SKETCH_PROMPT,
          images: [Buffer.from(image).toString('base64')],
        },
      ],
    }),
  });
  if (!response.ok) throw new Error(`${model}: Ollama answered ${response.status}`);
  const body = (await response.json()) as { message?: { content?: string } };
  return body.message?.content ?? '';
}

/** EXIF orientation tag (0x0112) from an APP1 Exif payload, or 0 if missing or malformed. */
function exifOrientation(v: DataView, start: number, end: number): number {
  if (start + 14 > end) return 0;
  if (v.getUint32(start) !== 0x45786966 || v.getUint16(start + 4) !== 0) return 0;
  const tiff = start + 6;
  const order = v.getUint16(tiff);
  if (order !== 0x4949 && order !== 0x4d4d) return 0;
  const le = order === 0x4949;
  if (v.getUint16(tiff + 2, le) !== 42) return 0;
  const ifd = tiff + v.getUint32(tiff + 4, le);
  if (ifd < tiff + 8 || ifd + 2 > end) return 0;
  const count = v.getUint16(ifd, le);
  for (let i = 0, entry = ifd + 2; i < count && entry + 12 <= end; i++, entry += 12) {
    if (v.getUint16(entry, le) === 0x0112) return v.getUint16(entry + 8, le);
  }
  return 0;
}

/** A PNG's or JPEG's size in pixels, read from its header (with EXIF orientation); null otherwise. */
export function imageSize(bytes: Uint8Array): { width: number; height: number } | null {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length >= 24 && v.getUint32(0) === 0x89504e47)
    return { width: v.getUint32(16), height: v.getUint32(20) };
  if (bytes.length < 4 || v.getUint16(0) !== 0xffd8) return null;
  let orientation = 0;
  let at = 2;
  while (at + 4 <= bytes.length) {
    const marker = v.getUint16(at);
    if (marker === 0xffff) {
      at++;
      continue;
    }
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffd9 || marker === 0xffda) break;
    // A start-of-frame segment (C0 to CF, except C4, C8 and CC) holds the height, then the width.
    if (marker >= 0xffc0 && marker <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marker)) {
      if (at + 9 > bytes.length) return null;
      const width = v.getUint16(at + 7);
      const height = v.getUint16(at + 5);
      if (orientation >= 5 && orientation <= 8) return { width: height, height: width };
      return { width, height };
    }
    const len = v.getUint16(at + 2);
    if (len < 2) break;
    if (marker === 0xffe1 && !orientation)
      orientation = exifOrientation(v, at + 4, Math.min(at + 2 + len, bytes.length));
    at += 2 + len;
  }
  return null;
}
