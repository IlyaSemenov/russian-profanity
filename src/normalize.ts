// Latin letters that look like Cyrillic ones, which writers substitute to evade filters, such as `xyй`.
const latinLookalikes: Readonly<Record<string, string>> = {
  a: "а",
  b: "в",
  c: "с",
  e: "е",
  h: "н",
  k: "к",
  m: "м",
  o: "о",
  p: "р",
  t: "т",
  x: "х",
  y: "у",
}

/**
 * Returns the form of a word that the profanity rules match.
 *
 * Lowercases the word, removes invisible format characters such as the soft hyphen, removes acute and grave stress marks from every letter, removes the other diacritics of letters written in Cyrillic except the breve of `й` and the diaeresis of `ё`, replaces Latin lookalike letters with Cyrillic ones, and composes letters to NFC.
 * Latin letters keep their other diacritics, so that a Latin word such as `xếp` does not turn into `хер`.
 */
export function normalizeWord(word: string): string {
  // Decomposing first lets `ë`, `e` with U+0308, and `ё` all become `ё` after the Latin `e` is replaced.
  // The other diacritics are removed before the Latin lookalikes are replaced, so that they are removed only from letters written in Cyrillic.
  return word
    .normalize("NFD")
    .toLowerCase()
    .replaceAll(/[\u0300\u0301\p{Cf}]/gu, "")
    .replaceAll(/(\p{Script=Cyrillic})(\p{M}+)/gu, removeCyrillicDiacritics)
    .replaceAll(/[abcehkmoptxy]/gu, letter => latinLookalikes[letter] ?? letter)
    .normalize("NFC")
}

// The combining marks that form `й` and `ё` from their lowercase Cyrillic base letters.
const letterMarks: Readonly<Record<string, string>> = {
  и: "\u0306",
  е: "\u0308",
}

/**
 * Returns a decomposed Cyrillic letter with only the mark that forms `й` or `ё` from it, if present.
 *
 * Removing the other marks recognizes letters of other Cyrillic alphabets, such as `ў`, and text styled with combining marks, such as strikethrough.
 */
function removeCyrillicDiacritics(_match: string, base: string, marks: string): string {
  const letterMark = letterMarks[base]
  return letterMark && marks.includes(letterMark) ? base + letterMark : base
}
