# Other languages

Support other languages, starting with those whose profanity shares Russian roots and morphology, such as Ukrainian with `їбати` and `заїбав`, which the rules miss because of `ї`.

Preliminary decisions:

- Publish the multilingual detector as a new package with a locale per language, as namekit does, rather than extend `russian-profanity`, whose name promises Russian.
- Deprecate `russian-profanity` with a link to the new package, which ships its rules as the Russian locale.
