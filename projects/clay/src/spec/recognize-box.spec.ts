import type { BoardPoint } from '@voidbrain/bricks/contract';
import { recognizeBox } from './recognize-box';

/** A polyline through the corners, with `per` points on each leg, each nudged by `wobble(i)`. */
function trace(corners: [number, number][], per = 12, wobble = (_i: number) => 0): BoardPoint[] {
  const out: BoardPoint[] = [];
  for (let c = 0; c < corners.length - 1; c++) {
    const [x0, y0] = corners[c]!;
    const [x1, y1] = corners[c + 1]!;
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const i = out.length;
      out.push({ x: x0 + (x1 - x0) * t + wobble(i), y: y0 + (y1 - y0) * t + wobble(i + 3) });
    }
  }
  const [lx, ly] = corners[corners.length - 1]!;
  out.push({ x: lx, y: ly });
  return out;
}
const jitter = (i: number) => Math.sin(i * 2.7) * 3;

describe('recognizeBox (F-002-T03)', () => {
  it('turns an exact closed rectangle into a box of that size and place', () => {
    const pts = trace([
      [20, 30],
      [220, 30],
      [220, 130],
      [20, 130],
      [20, 30],
    ]);
    expect(recognizeBox(pts)).toEqual({ x: 20, y: 30, w: 200, h: 100 });
  });

  it('turns a hand-wobbled rectangle with a small gap at the close into a box', () => {
    const pts = trace(
      [
        [20, 30],
        [220, 32],
        [218, 130],
        [22, 128],
        [24, 40],
      ],
      12,
      jitter,
    );
    const box = recognizeBox(pts)!;
    expect(box).not.toBeNull();
    // The hand strays up to 3 on each side of the drawn corners, so the box may be 6 larger than the corners say.
    expect(Math.abs(box.x - 20)).toBeLessThanOrEqual(6);
    expect(Math.abs(box.y - 30)).toBeLessThanOrEqual(6);
    expect(Math.abs(box.w - 200)).toBeLessThanOrEqual(8);
    expect(Math.abs(box.h - 100)).toBeLessThanOrEqual(8);
  });

  it('takes a rectangle drawn from any corner and either way round', () => {
    const pts = trace([
      [220, 130],
      [20, 130],
      [20, 30],
      [220, 30],
      [220, 130],
    ]);
    expect(recognizeBox(pts)).toEqual({ x: 20, y: 30, w: 200, h: 100 });
  });

  it('refuses a circle', () => {
    const pts: BoardPoint[] = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push({ x: 100 + Math.cos(a) * 80, y: 100 + Math.sin(a) * 80 });
    }
    expect(recognizeBox(pts)).toBeNull();
  });

  it('refuses a triangle', () => {
    expect(
      recognizeBox(
        trace([
          [20, 130],
          [120, 20],
          [220, 130],
          [20, 130],
        ]),
      ),
    ).toBeNull();
  });

  it('refuses a straight line and a flat scribble', () => {
    expect(
      recognizeBox(
        trace([
          [0, 0],
          [200, 4],
        ]),
      ),
    ).toBeNull();
    expect(
      recognizeBox(
        trace([
          [0, 0],
          [200, 5],
          [0, 10],
          [200, 15],
          [0, 0],
        ]),
      ),
    ).toBeNull();
  });

  it('refuses a rectangle left open on one side', () => {
    expect(
      recognizeBox(
        trace([
          [20, 130],
          [20, 30],
          [220, 30],
          [220, 130],
        ]),
      ),
    ).toBeNull();
  });

  it('refuses a stroke too small to be a box, and too few points', () => {
    expect(
      recognizeBox(
        trace([
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
          [0, 0],
        ]),
      ),
    ).toBeNull();
    expect(
      recognizeBox([
        { x: 0, y: 0 },
        { x: 100, y: 100 },
      ]),
    ).toBeNull();
    expect(recognizeBox([])).toBeNull();
  });
});
