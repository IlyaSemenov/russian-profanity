# False positives

Check a change of the rules against the word forms of the LibreOffice Hunspell dictionaries of Russian and English:

```sh
bun run false-positives
```

The script downloads the dictionaries to `.cache/hunspell/` on the first run, expands their stems into word forms, and prints, for each dictionary, the words that a rule matches.

Expected result: the English dictionary has no matches, and the Russian one only profane words and the homonyms that the Limitations of [README.md](../../README.md#ограничения) list, such as `сучка` and `хер`.

- When the list has an ordinary word, narrow the rule as the [rule conventions](../conventions/rules.md) describe, add the word to `src/rules.test.ts`, and run the script again.
- When a rule change leaves the list unchanged, the dictionaries do not test it: add ordinary words with the letters of the rule to `src/rules.test.ts` yourself.

The expansion applies the affix rules of each stem one at a time, without combining a prefix with a suffix, so the word list is not complete: a clean result does not prove the absence of false positives.
