/*
 * Freehand drawing (F-002-T03): decides whether a stroke is a rough rectangle. The pen on Bricks' board surface emits
 * the stroke's points; a stroke that runs along the four sides of its own bounding box and closes is a box.
 */
import type { BoardPoint } from '@voidbrain/bricks/contract';

/** A box of the stroke's size and place, in the stroke's own coordinates. */
export interface RecognizedBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The least size of a box side, as Bricks' board limit `minSize`. */
const MIN_SIDE = 20;
const MIN_POINTS = 8;
/** The stroke is resampled to this many evenly spaced points, so a slow hand weighs no more than a fast one. */
const SAMPLES = 64;
/** How far a point may lie from the box's edge, as a share of the box's shorter side. */
const EDGE_TOLERANCE = 0.12;
/** How far the end may lie from the start, as a share of the box's width plus height. */
const CLOSE_GAP = 0.2;
/** The share of a side a stroke must run along. */
const SIDE_COVERAGE = 0.7;

/** `points` evenly spaced along the polyline. */
function resample(pts: BoardPoint[], count: number): BoardPoint[] {
  let length = 0;
  for (let i = 1; i < pts.length; i++)
    length += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y);
  if (length === 0) return [];
  const step = length / (count - 1);
  const out: BoardPoint[] = [pts[0]!];
  let next = step;
  let walked = 0;
  for (let i = 1; i < pts.length && out.length < count; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const leg = Math.hypot(b.x - a.x, b.y - a.y);
    while (leg > 0 && walked + leg >= next && out.length < count) {
      const t = (next - walked) / leg;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      next += step;
    }
    walked += leg;
  }
  while (out.length < count) out.push(pts[pts.length - 1]!);
  return out;
}

/** The stroke as a box of its size and place, or null when it is not a closed, rough rectangle. */
export function recognizeBox(points: BoardPoint[]): RecognizedBox | null {
  if (points.length < MIN_POINTS) return null;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const w = Math.max(...xs) - x;
  const h = Math.max(...ys) - y;
  if (w < MIN_SIDE || h < MIN_SIDE) return null;

  const first = points[0]!;
  const last = points[points.length - 1]!;
  if (Math.hypot(last.x - first.x, last.y - first.y) > CLOSE_GAP * (w + h)) return null;

  const tol = EDGE_TOLERANCE * Math.min(w, h);
  // Where each side's points lie along it, as a range of 0 to 1.
  const spans = [
    { lo: 1, hi: 0 },
    { lo: 1, hi: 0 },
    { lo: 1, hi: 0 },
    { lo: 1, hi: 0 },
  ];
  for (const p of resample(points, SAMPLES)) {
    const along = [(p.x - x) / w, (p.x - x) / w, (p.y - y) / h, (p.y - y) / h];
    const away = [p.y - y, y + h - p.y, p.x - x, x + w - p.x].map(Math.abs);
    if (Math.min(...away) > tol) return null;
    away.forEach((d, side) => {
      if (d > tol) return;
      spans[side]!.lo = Math.min(spans[side]!.lo, along[side]!);
      spans[side]!.hi = Math.max(spans[side]!.hi, along[side]!);
    });
  }
  if (spans.some((s) => s.hi - s.lo < SIDE_COVERAGE)) return null;
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}
