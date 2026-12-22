import { changedLines, DIFF_LINES } from './diff';

const text = (lines: readonly (string | number)[]) => lines.join('\n') + '\n';

describe('changedLines (F-004-T03)', () => {
  it('gives the changed lines with three lines around them', () => {
    const before = Array.from({ length: 12 }, (_, i) => `line ${i}`);
    const after = before.map((l) => (l === 'line 6' ? 'line six' : l));
    const { lines, hidden } = changedLines(text(before), text(after));
    expect(hidden).toBe(0);
    expect(lines).toEqual([
      { kind: 'same', text: '…' },
      { kind: 'same', text: 'line 3' },
      { kind: 'same', text: 'line 4' },
      { kind: 'same', text: 'line 5' },
      { kind: 'remove', text: 'line 6' },
      { kind: 'add', text: 'line six' },
      { kind: 'same', text: 'line 7' },
      { kind: 'same', text: 'line 8' },
      { kind: 'same', text: 'line 9' },
      { kind: 'same', text: '…' },
    ]);
  });

  it('finds lines added, removed and moved apart from each other', () => {
    const { lines } = changedLines(text(['a', 'b', 'c', 'd']), text(['b', 'x', 'c', 'd', 'e']));
    expect(lines).toEqual([
      { kind: 'remove', text: 'a' },
      { kind: 'same', text: 'b' },
      { kind: 'add', text: 'x' },
      { kind: 'same', text: 'c' },
      { kind: 'same', text: 'd' },
      { kind: 'add', text: 'e' },
    ]);
  });

  it('gives nothing for the same text', () => {
    expect(changedLines('a\n', 'a\n')).toEqual({ lines: [], hidden: 0 });
  });

  it('counts the changed lines it leaves out, and shortens a long line', () => {
    const { lines, hidden } = changedLines('', text(Array.from({ length: 250 }, (_, i) => i)));
    expect(lines).toHaveLength(DIFF_LINES);
    expect(hidden).toBe(50);
    const long = changedLines('', 'x'.repeat(900)).lines[0]!;
    expect(long.text).toHaveLength(500);
    expect(long.text.endsWith('…')).toBe(true);
  });

  it('stays fast on two large files that share nothing', () => {
    const started = Date.now();
    const many = (word: string) => text(Array.from({ length: 20_000 }, (_, i) => word + i));
    expect(changedLines(many('a'), many('b')).hidden).toBe(40_000 - DIFF_LINES);
    expect(Date.now() - started).toBeLessThan(1000);
  });
});
