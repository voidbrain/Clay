/*
 * Text with the characters nobody can see written as codes, `[U+202E]` (B-006-T01): zero-width characters, and marks
 * that turn the reading direction around, can make a text read as something else. Framework-free: no Angular here.
 */

// The `v` flag needs a newer language target than Angular's build, so these are not literals.
/** An emoji, whole: its joiners and variation marks belong to it. */
const EMOJI = String.raw`\p{RGI_Emoji}`;
/** Formatting and direction marks, characters drawn as nothing, private ones, halves of a character, a blank sign. */
const HIDDEN = String.raw`\p{Cf}\p{Default_Ignorable_Code_Point}\p{Co}\p{Cs}\u2800`;
const IN_TEXT = new RegExp(`(${EMOJI})|[${HIDDEN}]`, 'gv');
/** Also control characters and spaces other than the usual one: in a diff they count. */
const UNSEEN = String.raw`[[${HIDDEN}\p{Cc}\p{Z}]--[ \t]]`;
const UNSEEN_ONE = new RegExp(UNSEEN, 'v');
/** What a diff looks at: an emoji, the start of a code written out in the text, a sign with its marks, any other sign. */
const IN_DIFF = new RegExp(
  String.raw`(${EMOJI})|\[(?=U\+[0-9A-F]{4,6}\])|\P{M}\p{M}+|${UNSEEN}|[^\x00-\x7f]`,
  'gv',
);

const code = (c: string) => `[U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}]`;

/** A sign with its marks: unseen ones as codes, and what Unicode also writes another way that looks the same. */
function sign(found: string): string {
  if (found === '[') return code(found);
  const usual = found.normalize('NFC') === found;
  return [...found]
    .map((c, i) =>
      UNSEEN_ONE.test(c) || (!usual && (i > 0 || c.normalize('NFC') !== c)) ? code(c) : c,
    )
    .join('');
}

/**
 * The text with its hidden characters as codes. `all` is for a diff: line breaks, special spaces and an accent kept
 * apart from its letter count too, so that two texts which differ in one of these never look the same.
 */
export function visible(text: string, which: 'hidden' | 'all' = 'hidden'): string {
  return which === 'all'
    ? text.replace(IN_DIFF, (found, emoji?: string) => (emoji ? found : sign(found)))
    : text.replace(IN_TEXT, (found, emoji?: string) => (emoji ? found : code(found)));
}
