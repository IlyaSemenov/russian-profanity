import { normalizeWord } from "./normalize"
import { isProfaneWord } from "./rules"

/** A profane word found in a text. */
export interface ProfanityMatch {
  /** The word as written in the text, with its prefix, case, and stress marks, such as `Заеба́л`. */
  word: string
  /** The position of the word in the text, in UTF-16 code units, as `String.prototype.slice` counts them. */
  index: number
}

// A word starts with a letter, which letters and combining marks follow, so that a mark after an emoji, such as the variation selector of `❤️`, stays out of the next word.
// Unicode does not break a word at invisible format characters, such as the soft hyphen, the zero-width joiner, and the byte order mark, so they join its letters and the combining marks after them, such as those of strikethrough text.
// The zero-width space, the one format character that marks a word break, separates words.
// Every other character, including digits, underscores, punctuation, and emoji, separates words.
const wordPattern = /\p{L}[\p{L}\p{M}]*(?:(?:(?!\u200b)\p{Cf})+[\p{L}\p{M}]+)*/gu

/** Yields the profane words of a text in the order they occur. */
function* matchProfanity(text: string): Generator<ProfanityMatch> {
  for (const { 0: word, index } of text.matchAll(wordPattern)) {
    if (isProfaneWord(normalizeWord(word))) {
      yield { word, index }
    }
  }
}

/**
 * Finds the first profane word in a text.
 *
 * Returns `undefined` when the text has none.
 *
 * @example
 * findProfanity("Начальник заеба́л своими отчётами") // { word: "заеба́л", index: 10 }
 */
export function findProfanity(text: string): ProfanityMatch | undefined {
  for (const match of matchProfanity(text)) {
    return match
  }
  return undefined
}

/**
 * Finds every profane word in a text, in the order they occur.
 *
 * @example
 * findAllProfanity("сука, блять") // [{ word: "сука", index: 0 }, { word: "блять", index: 6 }]
 */
export function findAllProfanity(text: string): ProfanityMatch[] {
  return [...matchProfanity(text)]
}

/**
 * Checks whether a text has a profane word.
 *
 * @example
 * hasProfanity("Система требует обновления") // false
 */
export function hasProfanity(text: string): boolean {
  return findProfanity(text) !== undefined
}

/**
 * Returns a text with every profane word replaced by what `replace` returns for it.
 *
 * By default, replaces each letter of the word with `*`.
 *
 * @example
 * censorProfanity("Начальник заебал своими отчётами") // "Начальник ****** своими отчётами"
 * censorProfanity("Начальник заебал своими отчётами", () => "[censored]") // "Начальник [censored] своими отчётами"
 */
export function censorProfanity(
  text: string,
  replace: (word: string) => string = maskWord,
): string {
  let result = ""
  let end = 0
  for (const { word, index } of matchProfanity(text)) {
    result += text.slice(end, index) + replace(word)
    end = index + word.length
  }
  return result + text.slice(end)
}

/** Replaces each letter of a word with `*`, dropping combining marks and format characters, so that the mask has as many characters as the word has letters. */
function maskWord(word: string): string {
  return word.replaceAll(/[\p{M}\p{Cf}]/gu, "").replaceAll(/\p{L}/gu, "*")
}
