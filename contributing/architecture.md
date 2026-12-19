# Architecture

The package checks a text word by word in three steps, each in a module of its own:

- `src/profanity.ts` splits the text into words, keeps each word as written with its position, and implements the public functions on top of the matches.
- `src/normalize.ts` brings a word to the form that the rules match.
- `src/rules.ts` holds the rules and tells whether a normalized word is profane.

## Words

A word starts with a letter, `\p{L}`, which letters and combining marks, `\p{M}`, follow, so that a mark after an emoji, such as the variation selector of `❤️`, does not start the next word.
The format characters, `\p{Cf}`, such as the soft hyphen U+00AD, the zero-width joiner U+200D, and the byte order mark U+FEFF, join the letters and combining marks around them, as Unicode word boundaries do, so that `за\u00adебал` is one word and `стра\u00adхуй` does not contain `хуй`.
Every other character separates words, including the zero-width space U+200B, the one format character that marks a word break.
A match returns the word as written, so that users see the spelling of their text, and its UTF-16 index in the text.

## Normalization

`normalizeWord` decomposes the word to NFD and removes the format characters.
Then it removes the acute and grave accents, U+0301 and U+0300, from every letter and the other combining marks from letters written in Cyrillic, replaces the Latin lookalikes of Cyrillic letters, lowercases the word, and composes it back to NFC.
The word is lowercased last because `B`, `H`, `M`, and `T` are lookalikes only as capitals: `hax` keeps its Latin `h` and does not become `нах`, while `HAX` does.
Decomposing first lets a Latin `e` with a diaeresis become `ё`, whether it was written as one character or two.
A Cyrillic letter keeps only the breve of `й` and the diaeresis of `ё`, so that `хўй` and the strikethrough `х̶у̶й̶` match and `й` stays apart from `и`.
Latin letters keep their other combining marks: the Cyrillic marks are removed before the Latin lookalikes are replaced, so that a Latin word such as `xếp` keeps its circumflex and does not become `хер`.
Latin letters without a Cyrillic lookalike stay Latin.

## Rules

Each rule is a regular expression that must match the whole normalized word, as the [rule conventions](conventions/rules.md) require.
A word is profane when any rule matches it, so the order of the rules does not affect the results.
`findProfanity` and `hasProfanity` stop at the first profane word, and `findAllProfanity` and `censorProfanity` check every word of the text.

[Whole-word rules](decisions/detection/whole-word-rules.md) weighs this design against dictionaries, substring matching, and the reading of obfuscated spellings.
