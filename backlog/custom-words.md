# Custom words

Let a project add words of its own and exempt words that are ordinary in its domain, such as `сука` on a site for dog breeders or `сучка` on a site about woodworking.

```ts
const { findProfanity } = createProfanityFilter({
  exempt: ["сука", "суки"],
  extra: [/^чмо\p{Script=Cyrillic}*$/u],
})
```

Open questions:

- Whether exempt words are matched as normalized words or by the rules' families, such as every form of `сука` at once, which needs names for the rules.
- Whether the functions without a filter stay exported next to `createProfanityFilter`.
