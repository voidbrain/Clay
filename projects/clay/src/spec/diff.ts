/*
 * The changed lines between two versions of a mock's file (F-004-T03), as 🧱 Bricks' proposal card shows them.
 * Framework-free: no Angular imports here.
 */
import type { ProposalSurface } from '@voidbrain/bricks/contract';
import { visible } from './visible';

export type DiffLine = NonNullable<ProposalSurface['props']['diff']>[number];

/** The most lines and characters a line the proposal card takes. */
export const DIFF_LINES = 200;
const DIFF_TEXT = 500;
/** Unchanged lines kept around a change. */
const CONTEXT = 3;
/** Past this many line pairs the middle is shown as removed and added whole: comparing it would take too long. */
const MAX_PAIRS = 4_000_000;
const GAP: DiffLine = { kind: 'same', text: '…' };

/** A line, or a piece of one too long to show whole; `goesOn` keeps a piece apart from a line with the same text. */
interface Line {
  text: string;
  goesOn: boolean;
}
const sameLine = (a: Line | undefined, b: Line | undefined) =>
  a?.text === b?.text && a?.goesOn === b?.goesOn;

/** A mark JSON puts between values, but not the start of a code that `visible` wrote. */
const MARK = String.raw`(?!\[U\+[0-9A-F]+\])[,{}[\]]`;
const PIECE = new RegExp(String.raw`(?:\[U\+[0-9A-F]+\]|(?!${MARK})[^])*(?:(?:${MARK})+|$)`, 'g');

/** A long line in pieces, cut where JSON has a mark, so that an edit changes only the pieces it touches. */
function piecesOf(line: string): Line[] {
  if (line.length <= DIFF_TEXT) return [{ text: line, goesOn: false }];
  const texts = (line.match(PIECE) ?? [])
    .filter(Boolean)
    .flatMap((part) => part.match(new RegExp(`.{1,${DIFF_TEXT - 1}}`, 'gs')) ?? []);
  return texts.map((text, i) => ({ text, goesOn: i < texts.length - 1 }));
}

const linesOf = (text: string) =>
  text === ''
    ? []
    : text
        .replace(/\n$/, '')
        .split('\n')
        .flatMap((line) => piecesOf(visible(line, 'all')));

/** Every line of both texts, in order: kept, removed or added (longest common subsequence). */
function allLines(before: Line[], after: Line[]): DiffLine[] {
  let start = 0;
  while (start < Math.min(before.length, after.length) && sameLine(before[start], after[start]))
    start++;
  let end = 0;
  while (
    end < Math.min(before.length, after.length) - start &&
    sameLine(before[before.length - 1 - end], after[after.length - 1 - end])
  )
    end++;
  const a = before.slice(start, before.length - end);
  const b = after.slice(start, after.length - end);
  const show = (kind: DiffLine['kind'], { text, goesOn }: Line): DiffLine => ({
    kind,
    text: goesOn ? `${text}…` : text,
  });
  const same = (line: Line) => show('same', line);
  const out = before.slice(0, start).map(same);
  let [i, j] = [0, 0];
  if (a.length * b.length <= MAX_PAIRS) {
    const width = b.length + 1;
    const common = new Uint32Array((a.length + 1) * width);
    for (let x = a.length - 1; x >= 0; x--)
      for (let y = b.length - 1; y >= 0; y--)
        common[x * width + y] = sameLine(a[x], b[y])
          ? common[(x + 1) * width + y + 1]! + 1
          : Math.max(common[(x + 1) * width + y]!, common[x * width + y + 1]!);
    while (i < a.length && j < b.length) {
      if (sameLine(a[i], b[j])) {
        out.push(same(a[i]!));
        i++;
        j++;
      } else if (common[(i + 1) * width + j]! >= common[i * width + j + 1]!)
        out.push(show('remove', a[i++]!));
      else out.push(show('add', b[j++]!));
    }
  }
  for (; i < a.length; i++) out.push(show('remove', a[i]!));
  for (; j < b.length; j++) out.push(show('add', b[j]!));
  for (const line of after.slice(after.length - end)) out.push(same(line));
  return out;
}

/**
 * The changed lines with a few around them, at most DIFF_LINES. `hidden` counts the changed lines left out; `split`
 * says that a line was too long to show whole and stands in pieces, each ending in "…" but the last. A final line
 * break that only one text has shows as a line of its own, in the words of `finalBreak`.
 */
export function changedLines(
  before: string,
  after: string,
  finalBreak = '⏎',
): { lines: DiffLine[]; hidden: number; split: boolean } {
  const [a, b] = [linesOf(before), linesOf(after)];
  const all = allLines(a, b);
  const [had, has] = [before.endsWith('\n'), after.endsWith('\n')];
  if (before && after && had !== has) all.push({ kind: has ? 'add' : 'remove', text: finalBreak });
  const near = new Uint8Array(all.length);
  all.forEach((line, i) => {
    if (line.kind !== 'same') near.fill(1, Math.max(0, i - CONTEXT), i + CONTEXT + 1);
  });
  if (!near.includes(1)) return { lines: [], hidden: 0, split: false };
  const shown = all.flatMap((line, i): DiffLine[] =>
    near[i] ? [line] : i === 0 || near[i - 1] ? [GAP] : [],
  );
  const hidden = shown.slice(DIFF_LINES).filter((line) => line.kind !== 'same').length;
  return {
    lines: shown.slice(0, DIFF_LINES),
    hidden,
    split: [...a, ...b].some((line) => line.goesOn),
  };
}
