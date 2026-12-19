# Profanity rules

- Write a rule in `src/rules.ts` as a regular expression anchored with `^` and `$` that matches a whole word as `normalizeWord` returns it: lowercase, without stress marks, without the other diacritics of letters written in Cyrillic except those of `й` and `ё`, and with Cyrillic letters for their Latin lookalikes.
  `normalizeWord` keeps `ё` apart from `е`, so allow both where writers use both, such as `[её]б`.
  Use the `u` flag and never `g` or `y`, which make `test` depend on the previous call.
- Write `\p{Script=Cyrillic}` for the rest of a word, not `\p{L}`, so that a Cyrillic root followed by other Latin letters, such as `хуйq`, does not match.
- List the prefixes of a root explicitly, and add a prefix only when a profane word uses it and no ordinary word starts with the prefix and the root.
- When ordinary words start with the letters of a root, allow only the endings of the profane forms, such as for `сука` because of `сукно`, and name the ordinary words in a comment beside the rule.
- With a new root, word form, or prefix, add to `src/rules.test.ts` its forms that must match and the ordinary words with the same letters that must not.
- Check a rule change against ordinary Russian and English words, which Latin lookalikes turn into Cyrillic, as [False positives](../development/false-positives.md) describes.
  Accept a match only for a homonym of a profane word, such as `сучка` for a form of `сучок`, and list it in the Limitations of [README.md](../../README.md#ограничения).
- Update the Recognized words of [README.md](../../README.md#распознаваемые-слова) with every new root.
- Update the comparison of [README.md](../../README.md#сравнение-с-другими-пакетами) after a rule change, as [Comparison](../development/comparison.md) describes.
- Keep the size of the package in the introduction of [README.md](../../README.md) rounded to the size of `russian-profanity` that `bun run compare` prints.
