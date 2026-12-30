import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SKETCH_CASES, scoreSketch, sketchSvg } from '../cli/sketch-cases.ts';
import { imageSize, sketchBoard, SKETCH_PROMPT } from '../cli/sketch.ts';

const SIZE = { width: 1000, height: 1000 };

// An invented model answer for a sketch of an orders page: fenced, as some models answer.
const REPLY = [
  '```json',
  JSON.stringify({
    items: [
      { id: 'Panel', kind: 'group', label: 'Order panel', x: 40, y: 40, w: 700, h: 400 },
      {
        id: 'tbl',
        kind: 'box',
        label: ' Orders table ',
        x: 60.4,
        y: 100,
        w: 600,
        h: 200,
        group: 'Panel',
      },
      {
        id: 'tbl',
        kind: 'ellipse',
        label: 'Orders table',
        x: 60,
        y: 320,
        w: 10,
        h: 48,
        group: 'Panel',
      },
      { id: 7, kind: 'note', label: 'ask', x: 760, y: 40, w: 160, h: 120, group: 'tbl' },
      { id: 'arrow', kind: 'arrow', label: '', x: 0, y: 0, w: 50, h: 0 },
      { id: 'nobox', kind: 'box', label: 'No size' },
    ],
  }),
  '```',
].join('\n');

describe('sketchBoard (F-003-T02)', () => {
  it('turns a model answer into a valid board, leaving out unknown kinds and items with no box', () => {
    const { result, skipped } = sketchBoard(REPLY, 'orders-sketch', 'Orders sketch', {
      width: 1440,
      height: 500,
    });
    assert.ok(result.ok, result.ok ? '' : result.errors.join('; '));
    assert.equal(skipped, 2);
    assert.deepEqual(
      result.file.items.map((i) => [i.id, i.kind, i.label, i.group]),
      [
        ['order-panel', 'group', 'Order panel', undefined],
        ['orders-table', 'box', 'Orders table', 'order-panel'],
        ['orders-table-2', 'ellipse', 'Orders table', 'order-panel'],
        // A group reference to an item that is no group is dropped.
        ['ask', 'note', 'ask', undefined],
      ],
    );
    // From the 0 to 1000 scale to the board's 1440 × 500, rounded; a side below Bricks' least size is raised to it.
    const [, table, avatar] = result.file.items;
    assert.deepEqual([table!.x, table!.y, table!.w, avatar!.w], [87, 50, 864, 20]);
  });

  it('refuses an answer that is not JSON or has no items list', () => {
    assert.deepEqual(sketchBoard('I see a table', 'a', 'A', SIZE).result, {
      ok: false,
      errors: ['reply: not valid JSON'],
    });
    assert.deepEqual(sketchBoard('{"parts": []}', 'a', 'A', SIZE).result, {
      ok: false,
      errors: ['reply: no items list'],
    });
  });

  it('asks for the kinds, positions on a 0 to 1000 scale, and no lines', () => {
    const prompt = SKETCH_PROMPT;
    assert.match(prompt, /0 to 1000 scale/);
    for (const kind of ['box', 'ellipse', 'group', 'note', 'text'])
      assert.match(prompt, new RegExp(`\\b${kind}\\b`));
    assert.match(prompt, /Leave out lines and arrows/);
  });
});

describe('imageSize', () => {
  it('reads a PNG and a JPEG header, and nothing else', () => {
    const png = new Uint8Array(24);
    png.set([0x89, 0x50, 0x4e, 0x47], 0);
    new DataView(png.buffer).setUint32(16, 1200);
    new DataView(png.buffer).setUint32(20, 900);
    assert.deepEqual(imageSize(png), { width: 1200, height: 900 });

    // SOI, an APP0 segment of 4 bytes, then a baseline frame: height 3024, width 4032.
    const jpeg = Uint8Array.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x0b, 0xd0,
      0x0f, 0xc0, 0x03,
    ]);
    assert.deepEqual(imageSize(jpeg), { width: 4032, height: 3024 });
    assert.equal(imageSize(new TextEncoder().encode('GIF89a not a photo')), null);
  });

  it('swaps width and height for EXIF orientations 5 to 8 in both byte orders', () => {
    // Baseline SOF0 frame: height 3024, width 4032.
    const sof = [0xff, 0xc0, 0x00, 0x11, 0x08, 0x0b, 0xd0, 0x0f, 0xc0, 0x03];
    const jpegWithExif = (exif?: Uint8Array) => {
      if (!exif) return Uint8Array.from([0xff, 0xd8, ...sof]);
      const len = exif.length + 2;
      return Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 0xff, ...exif, ...sof]);
    };
    const exifPayload = (orientation: number | null, le: boolean) => {
      const buf = new Uint8Array(16 + (orientation === null ? 0 : 12));
      const view = new DataView(buf.buffer);
      buf.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 0);
      view.setUint16(6, le ? 0x4949 : 0x4d4d);
      view.setUint16(8, 42, le);
      view.setUint32(10, 8, le);
      if (orientation !== null) {
        view.setUint16(14, 1, le);
        view.setUint16(16, 0x0112, le);
        view.setUint16(18, 3, le);
        view.setUint32(20, 1, le);
        view.setUint16(24, orientation, le);
      }
      return buf;
    };

    const lying = { width: 4032, height: 3024 };
    const upright = { width: 3024, height: 4032 };
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(6, true))), upright);
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(6, false))), upright);
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(5, true))), upright);
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(8, false))), upright);
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(1, true))), lying);
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(4, true))), lying);
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(null, true))), lying);
    assert.deepEqual(imageSize(jpegWithExif()), lying);
    // A cut-off Exif part leaves the dimensions unswapped and never throws.
    assert.deepEqual(imageSize(jpegWithExif(exifPayload(6, true).subarray(0, 20))), lying);
    assert.equal(imageSize(jpegWithExif(exifPayload(6, true)).subarray(0, 16)), null);
  });
});

describe('the sketch evaluation cases', () => {
  it('draw every label, and score their own board as all found', () => {
    for (const c of SKETCH_CASES) {
      const svg = sketchSvg(c);
      for (const i of c.items)
        assert.ok(svg.includes(`>${i.label.replace(/&/g, '&amp;')}<`), `${c.id}: ${i.label}`);
      const n = c.items.length;
      assert.deepEqual(scoreSketch(c, { items: c.items }), {
        case: c.id,
        valid: true,
        expected: n,
        found: n,
        extra: 0,
        kind: n,
        group: n,
        placed: n,
      });
    }
  });

  it('forgive case, accents and a small misspelling, and count what is wrong', () => {
    const c = SKETCH_CASES.find((s) => s.id === 'profile-card')!;
    const [panel, photo, online, bio] = c.items;
    const score = scoreSketch(c, {
      items: [
        { ...panel!, id: 'g', label: 'PROFILE PANEL' },
        { ...photo!, id: 'p', kind: 'box', label: 'Phot0', group: 'g' },
        { ...online!, id: 'o', label: 'Onlíne badge', x: 600, y: 600 },
        { ...bio!, id: 'rule', kind: 'box', label: 'Divider' },
      ],
    });
    assert.deepEqual(
      [score.found, score.extra, score.kind, score.group, score.placed],
      [3, 1, 2, 2, 2],
    );
    assert.equal(scoreSketch(c, null).valid, false);
  });
});
