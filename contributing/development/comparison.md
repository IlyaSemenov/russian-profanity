# Comparison

The comparison with other packages in [README.md](../../README.md#сравнение-с-другими-пакетами) shows the results of this script:

```sh
bun run compare
```

The script and the list of the compared packages are in `scripts/compare/`: `package.json` pins the packages, and `package-lock.json` pins their dependencies.
The script installs them to `.cache/compare/` with `npm ci`, outside the dependencies of the project, when the cache lacks a complete installation of the current lockfile.
It downloads the names of namekit at the commit it pins when the cache lacks the names of that commit.
It prints how each package censors the texts of the first table, marked ✅ when it hides every profane word and keeps the other words in their order, how many texts of each sample it matches, which dictionary words it misses and which names it matches, and the size of its minified browser bundle with its Russian rules after gzip, including files it loads at runtime, such as a WebAssembly module.

Copy the results of `russian-profanity` and the words that it misses to the README after every rule change.
To compare newer versions of the packages, update their versions in `scripts/compare/package.json`, run `npm install --package-lock-only --ignore-scripts` in `scripts/compare/`, and copy every result and the versions to the README.
