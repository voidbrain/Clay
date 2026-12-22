/*
 * The changed lines between two versions of a mock's file (F-004-T03), as 🧱 Bricks' proposal card shows them.
 * Framework-free: no Angular imports here.
 */
import type { ProposalSurface } from '@voidbrain/bricks/contract';

export type DiffLine = NonNullable<ProposalSurface['props']['diff']>[number];

/** The most lines and characters a line the proposal card takes. */
export const DIFF_LINES = 200;
const DIFF_TEXT = 500;
/** Unchanged lines kept around a change. */
const CONTEXT = 3;
/** Past this many line pairs the middle is shown as removed and added whole: comparing it would take too long. */
const MAX_PAIRS = 4_000_000;
const GAP: DiffLine = { kind: 'same', text: '…' };

const linesOf = (text: string) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'));

/** Every line of both texts, in order: kept, removed or added (longest common subsequence). */
function allLines(before: string[], after: string[]): DiffLine[] {
  let start = 0;
  while (start < Math.min(before.length, after.length) && before[start] === after[start]) start++;
  let end = 0;
  while (
    end < Math.min(before.length, after.length) - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  )
    end++;
  const a = before.slice(start, before.length - end);
  const b = after.slice(start, after.length - end);
  const same = (text: string): DiffLine => ({ kind: 'same', text });
  const out = before.slice(0, start).map(same);
  let [i, j] = [0, 0];
  if (a.length * b.length <= MAX_PAIRS) {
    const width = b.length + 1;
    const common = new Uint32Array((a.length + 1) * width);
    for (let x = a.length - 1; x >= 0; x--)
      for (let y = b.length - 1; y >= 0; y--)
        common[x * width + y] =
          a[x] === b[y]
            ? common[(x + 1) * width + y + 1]! + 1
            : Math.max(common[(x + 1) * width + y]!, common[x * width + y + 1]!);
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        out.push(same(a[i]!));
        i++;
        j++;
      } else if (common[(i + 1) * width + j]! >= common[i * width + j + 1]!)
        out.push({ kind: 'remove', text: a[i++]! });
      else out.push({ kind: 'add', text: b[j++]! });
    }
  }
  for (; i < a.length; i++) out.push({ kind: 'remove', text: a[i]! });
  for (; j < b.length; j++) out.push({ kind: 'add', text: b[j]! });
  for (const text of after.slice(after.length - end)) out.push(same(text));
  return out;
}

/** The changed lines with a few around them, at most DIFF_LINES; `hidden` counts the changed lines left out. */
export function changedLines(before: string, after: string): { lines: DiffLine[]; hidden: number } {
  const all = allLines(linesOf(before), linesOf(after));
  const near = new Uint8Array(all.length);
  all.forEach((line, i) => {
    if (line.kind !== 'same') near.fill(1, Math.max(0, i - CONTEXT), i + CONTEXT + 1);
  });
  if (!near.includes(1)) return { lines: [], hidden: 0 };
  const shown = all.flatMap((line, i): DiffLine[] => {
    if (!near[i]) return i === 0 || near[i - 1] ? [GAP] : [];
    const { kind, text } = line;
    return [{ kind, text: text.length > DIFF_TEXT ? `${text.slice(0, DIFF_TEXT - 1)}…` : text }];
  });
  const hidden = shown.slice(DIFF_LINES).filter((line) => line.kind !== 'same').length;
  return { lines: shown.slice(0, DIFF_LINES), hidden };
}
