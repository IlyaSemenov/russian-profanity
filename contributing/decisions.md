# Decisions

## Detection

- [Whole-word rules](decisions/detection/whole-word-rules.md): rules of roots with explicit prefixes and endings that match whole words, rather than a dictionary of word forms, substring matching, or the reading of obfuscated spellings.

## Testing

- [Package tests on the sources](decisions/testing/package-tests-on-sources.md): the tests resolve the package name to `src/`, and a package test of its own checks the packed package as a consumer installs it, rather than every test on the built package.
