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
    expect(changedLines('a\n', 'a\n')).toEqual({ lines: [], hidden: 0, split: false });
  });

  it('counts the changed lines it leaves out, and shortens a long line', () => {
    const { lines, hidden } = changedLines('', text(Array.from({ length: 250 }, (_, i) => i)));
    expect(lines).toHaveLength(DIFF_LINES);
    expect(hidden).toBe(50);
    const long = changedLines('', 'x'.repeat(900)).lines[0]!;
    expect(long.text).toHaveLength(500);
    expect(long.text.endsWith('…')).toBe(true);
  });

  it('shows every change on a very long line, in pieces', () => {
    const items = Array.from({ length: 300 }, (_, i) => `{"id":"item-${i}","tone":"ok"}`);
    const line = `[${items.join(',')}]`;
    const after = line
      .replace('"item-20","tone":"ok"', '"item-20","tone":"bad"')
      .replace('"item-280"', '"item-280","link":"https://example.com"');
    const { lines, hidden, split } = changedLines(line, after);
    const added = lines.filter((l) => l.kind === 'add').map((l) => l.text);
    expect(added.join('')).toContain('"tone":"bad"');
    expect(added.join('')).toContain('"link":"https://example.com"');
    expect(hidden).toBe(0);
    expect(split).toBe(true);
    expect(changedLines('', line).lines.at(-1)!.text).not.toBe('');
    expect(lines.every((l) => l.text.length <= 500)).toBe(true);
    expect(changedLines('a\n', 'b\n').split).toBe(false);
  });

  it('tells a line break put into a long line from the line going on', () => {
    const [a, b] = [`${'a'.repeat(300)},`, `${'b'.repeat(300)},`];
    expect(changedLines(a + b, `${a}\n${b}`).lines.some((l) => l.kind === 'add')).toBe(true);
  });

  it('counts a final line break put in or taken out as a change', () => {
    expect(changedLines('a', 'a\n', 'Line break at the end').lines).toEqual([
      { kind: 'same', text: 'a' },
      { kind: 'add', text: 'Line break at the end' },
    ]);
    expect(changedLines('a\n', 'a', 'Line break at the end').lines.at(-1)).toEqual({
      kind: 'remove',
      text: 'Line break at the end',
    });
  });

  it('shows characters nobody can see, also on a very long line (B-006-T01)', () => {
    expect(changedLines('relay\n', 're\u200Blay\n').lines).toEqual([
      { kind: 'remove', text: 'relay' },
      { kind: 'add', text: 're[U+200B]lay' },
    ]);
    expect(changedLines('relay\n', `relay${String.fromCodePoint(0xe0140)}\n`).lines).toEqual([
      { kind: 'remove', text: 'relay' },
      { kind: 'add', text: 'relay[U+E0140]' },
    ]);
    const long = JSON.stringify(Array.from({ length: 200 }, (_, i) => `item ${i}`));
    const { lines } = changedLines(long, long.replace('item 9"', '\u202Eitem 9"'));
    expect(lines.filter((l) => l.kind === 'add').map((l) => l.text)).toEqual([
      '"[U+202E]item 9",…',
    ]);
  });

  it('stays fast on two large files that share nothing', () => {
    const started = Date.now();
    const many = (word: string) => text(Array.from({ length: 20_000 }, (_, i) => word + i));
    expect(changedLines(many('a'), many('b')).hidden).toBe(40_000 - DIFF_LINES);
    expect(Date.now() - started).toBeLessThan(1000);
  });
});
