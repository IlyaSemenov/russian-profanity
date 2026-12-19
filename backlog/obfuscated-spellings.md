# Obfuscated spellings

Find out whether reading deliberately obfuscated spellings is worth its false positives: digits and symbols for letters, such as `п1здец`, `6ля`, and `х*й`, and letters split with spaces or punctuation, such as `х у й` and `х.у.й`.

[Whole-word rules](../contributing/decisions/detection/whole-word-rules.md) rejects these readings for now and states the condition to revisit it: a corpus of real moderated messages that measures how many evasions each reading catches against how many ordinary messages it flags.

Hypothesis: a symbol inside a word that otherwise matches a root, such as `х*й`, flags few ordinary messages, unlike joined single letters.
