# Whole-word rules

The package recognizes a profane word by a rule that matches the whole word: a root with an explicit list of prefixes and, for roots that start ordinary words, an explicit list of endings.
Before the rules run, the package normalizes only what readers see as the same letters: case, stress marks on any letter, the other diacritics of Cyrillic letters except those of `й` and `ё`, and Latin lookalikes of Cyrillic letters; a rule itself allows the spelling variants of its root, such as `е` for `ё`.

The alternatives:

- A dictionary of profane word forms is easier to review, but Russian builds hundreds of forms on each root with prefixes and endings, such as `заебал`, `отъебись`, and `уёбище`, and a list misses the forms it does not have.
  The rules recognize them with about a dozen expressions and no data to ship.
- Matching roots inside words would catch a root glued to another word, such as `приветхуй`, but also the same letters inside ordinary words, such as `страхуй`, `требует`, and `оскорбляют`, a false positive known as the Scunthorpe problem.
- Reading obfuscated spellings, such as digits for letters in `п1здец`, symbols in `х*й`, or letters split with spaces in `х у й`, would catch deliberate evasion, but such readings also find matches in ordinary text, such as the one-letter words `а`, `в`, `и`, `к`, `о`, `с`, and `у` joined into one word, and the cost of a false positive in moderation, a blocked innocent message, outweighs a missed evasion that a person reports.

Revisit the choice for obfuscated spellings with a corpus of real moderated messages that measures how many evasions they catch against how many ordinary messages they flag.
