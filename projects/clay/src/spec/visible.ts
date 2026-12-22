/*
 * Text with the characters nobody can see written as codes, `[U+202E]` (B-006-T01): zero-width characters, and marks
 * that turn the reading direction around, can make a text read as something else. Framework-free: no Angular here.
 */

// The `v` flag needs a newer language target than Angular's build, so these are not literals.
/** An emoji, whole: its joiners and variation marks belong to it. */
const EMOJI = String.raw`\p{RGI_Emoji}`;
/** Formatting and direction marks, characters drawn as nothing, private ones and halves of a character. */
const HIDDEN = String.raw`\p{Cf}\p{Default_Ignorable_Code_Point}\p{Co}\p{Cs}`;
const IN_TEXT = new RegExp(`(${EMOJI})|[${HIDDEN}]`, 'gv');
/**
 * For comparing: also control characters, spaces other than the usual one, an accent kept apart from its letter, and
 * the start of a code that is written out in the text, so that two different texts never look the same.
 */
const IN_DIFF = new RegExp(
  String.raw`(${EMOJI})|\p{L}\p{M}+|\[(?=U\+[0-9A-F]{4,6}\])|[[${HIDDEN}\p{Cc}\p{Z}]--[ \t]]`,
  'gv',
);

const codes = (text: string) =>
  [...text]
    .map((c) => `[U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}]`)
    .join('');

/** The text with its hidden characters as codes; `all` for a diff, where line breaks and special spaces count too. */
export function visible(text: string, which: 'hidden' | 'all' = 'hidden'): string {
  return text.replace(which === 'all' ? IN_DIFF : IN_TEXT, (found, emoji?: string) => {
    if (emoji) return found;
    if (!/^\p{L}\p{M}/u.test(found)) return codes(found);
    // an accent that Unicode has with its letter looks the same apart; other marks are how the language is written
    const [letter, ...marks] = found;
    return found.normalize('NFC') === found ? found : letter + codes(marks.join(''));
  });
}
