import { visible } from './visible';

const code = (...points: number[]) => String.fromCodePoint(...points);

describe('visible (B-006-T01)', () => {
  it('leaves what people write as it is: accents, dashes, emoji', () => {
    const text = 'Però è già lì: «città», 12 °C – fine…\t👩‍🔬 ❤️ 👍🏽 🇮🇹 1️⃣ ' + '🏴󠁧󠁢󠁥󠁮󠁧󠁿 日本';
    expect(visible(text)).toBe(text);
    expect(visible(text, 'all')).toBe(text);
  });

  it('writes characters that show nothing or turn the text around as codes', () => {
    expect(visible(`${code(0x202e)}moc.live`)).toBe('[U+202E]moc.live');
    expect(visible(`re${code(0x200b)}lay`)).toBe('re[U+200B]lay');
    // a joiner or a variation mark outside an emoji, a filler letter, a tag character, half a character
    for (const point of [0x200d, 0xfe0f, 0x3164, 0xe0041, 0x2067, 0xfeff, 0xd800])
      expect(visible(`a${code(point)}b`)).toBe(
        `a[U+${point.toString(16).toUpperCase().padStart(4, '0')}]b`,
      );
  });

  it('keeps line breaks and special spaces in a text, and shows them in a diff', () => {
    const text = `12${code(0xa0)}V${code(0x0d)}`;
    expect(visible(text)).toBe(text);
    expect(visible(text, 'all')).toBe('12[U+00A0]V[U+000D]');
    expect(visible(`e${code(0x300)}`, 'all')).toBe('e[U+0300]');
  });

  it('writes a hidden mark right after a letter or an emoji as its code too', () => {
    for (const point of [0xfe0f, 0x34f, 0x180b, 0xe0100, 0xe0140, 0xe01ef, 0x200b, 0x2800]) {
      const shown = `[U+${point.toString(16).toUpperCase().padStart(4, '0')}]`;
      expect(visible(`relay${code(point)}`, 'all')).toBe(`relay${shown}`);
      expect(visible(`relay${code(point)}`)).toBe(`relay${shown}`);
      expect(visible(`👍${code(point)}`, 'all')).toBe(`👍${shown}`);
    }
    // between a letter and its accent, and marks that belong to the language stay
    expect(visible(`e${code(0x34f, 0x300)}`, 'all')).toContain('[U+034F]');
    expect(visible('हिन्दी è', 'all')).toBe('हिन्दी è');
  });

  it('writes a sign that Unicode holds twice as its code in a diff', () => {
    expect(visible(code(0x212a, 0x212b), 'all')).toBe('[U+212A][U+212B]');
    expect(visible(`=${code(0x338)}`, 'all')).toBe('=[U+0338]');
  });

  it('never shows two different texts the same way in a diff', () => {
    expect(visible('[U+202E]', 'all')).not.toBe(visible(code(0x202e), 'all'));
    expect(visible('[U+202E]')).toBe('[U+202E]');
  });
});
