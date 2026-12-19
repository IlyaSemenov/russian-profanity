// Prints how russian-profanity and other packages with Russian rules handle the samples of the comparison in README.md; `contributing/development/comparison.md` describes how to update it.

import { copyFile, mkdir, rm } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { isDeepStrictEqual } from "node:util"
import { gzipSync } from "node:zlib"

import { censorProfanity, hasProfanity } from "../../src/index"

// A commit rather than a branch, so that the result of a run does not change with the names.
const namesCommit = "62fd93b60ce50f565644991e235eddaca4c3e831"
const namesUrl = `https://raw.githubusercontent.com/IlyaSemenov/namekit/${namesCommit}/src/locales/ru/names.generated.ts`
const cacheDir = join(import.meta.dir, "../../.cache/compare")
// Resolves the compared packages from the cache rather than from the dependencies of the project.
const requireCompared = createRequire(join(cacheDir, "package.json"))

// The texts of the first table of the comparison, each showing a miss or a false positive of a package, with their profane words.
const phrases: { text: string; profane: string[] }[] = [
  { text: "Я не ошибался, я просто заеба́лся", profane: ["заеба́лся"] },
  { text: "Сука!", profane: ["Сука"] },
  { text: "су́ка", profane: ["су́ка"] },
  { text: "cука", profane: ["cука"] },
  { text: "отъебись", profane: ["отъебись"] },
  { text: "иди нахуй", profane: ["нахуй"] },
  { text: "Это просто пиздёж", profane: ["пиздёж"] },
  { text: "Он мудак", profane: ["мудак"] },
  { text: "Ну и жопа", profane: ["жопа"] },
  { text: "Кругом одни долбоёбы", profane: ["долбоёбы"] },
  { text: "Они пиздели весь вечер", profane: ["пиздели"] },
  { text: "Не неси хуйни", profane: ["хуйни"] },
  { text: "Кажется, я проебу дедлайн", profane: ["проебу"] },
  { text: "Себастьян пришёл", profane: [] },
  { text: "Подстрахуй меня", profane: [] },
  { text: "Сделала педикюр", profane: [] },
  { text: "Хулиган разбил окно", profane: [] },
  { text: "Медная бляха", profane: [] },
  { text: "Новый истребитель", profane: [] },
  { text: "Тит Ливий", profane: [] },
  // A homonym that russian-profanity matches, as README.md lists in its limitations.
  { text: "Не хули ближнего", profane: [] },
]

// The Cyrillic letters that the sample with a Latin letter replaces, with their Latin lookalikes.
const latinLookalikes: Record<string, string> = {
  а: "a",
  е: "e",
  о: "o",
  р: "p",
  с: "c",
  у: "y",
  х: "x",
}

/** A package under comparison: whether a text has profanity, and the text with profanity censored. */
interface Detector {
  name: string
  has: (text: string) => boolean
  censor: (text: string) => string
  /** The source of a module that sets the package up as `has` and `censor` do, which the size of the package is measured on. */
  bundle: string
  /** Files that the package loads at runtime besides its code, such as a WebAssembly module, whose size counts with it. */
  assets?: string[]
}

/**
 * Installs the compared packages to the cache with `npm ci` from the lockfile next to this script, when the cache lacks a complete installation of that lockfile.
 *
 * The copy of the lockfile that marks a complete installation is written only after `npm ci` succeeds, so that an interrupted installation is repeated, and the packages are also checked for, so that a removed `node_modules` is installed again.
 */
async function installPackages(): Promise<void> {
  const lockfile = await Bun.file(join(import.meta.dir, "package-lock.json")).text()
  const marker = Bun.file(join(cacheDir, "installed-package-lock.json"))
  if ((await marker.exists()) && (await marker.text()) === lockfile && hasPackages()) return
  await rm(marker.name!, { force: true })
  await mkdir(cacheDir, { recursive: true })
  for (const file of ["package.json", "package-lock.json"]) {
    await copyFile(join(import.meta.dir, file), join(cacheDir, file))
  }
  const install = Bun.spawnSync(["npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund"], {
    cwd: cacheDir,
    stdout: "inherit",
    stderr: "inherit",
  })
  if (install.exitCode !== 0) throw new Error("Failed to install the compared packages")
  await Bun.write(marker, lockfile)
}

/** Checks whether every compared package resolves from the cache. */
function hasPackages(): boolean {
  const { dependencies } = requireCompared("./package.json") as {
    dependencies: Record<string, string>
  }
  return Object.keys(dependencies).every(name => {
    try {
      requireCompared.resolve(name)
      return true
    } catch {
      return false
    }
  })
}

/** Returns the size in bytes of the minified browser bundle of a module and of the files it loads, compressed with gzip. */
async function measureBundle(source: string, assets: string[] = []): Promise<number> {
  // The module is written to the cache, so that its imports resolve to the compared packages.
  const entry = join(cacheDir, "bundle-entry.js")
  await Bun.write(entry, source)
  const build = await Bun.build({ entrypoints: [entry], target: "browser", minify: true })
  if (!build.success) throw new AggregateError(build.logs, "Failed to bundle a compared package")
  const files = [
    ...(await Promise.all(
      build.outputs.map(async output => new Uint8Array(await output.arrayBuffer())),
    )),
    ...(await Promise.all(assets.map(asset => Bun.file(asset).bytes()))),
  ]
  return files.reduce((size, file) => size + gzipSync(file, { level: 9 }).length, 0)
}

/** Returns the words of a text: letters with their combining marks. */
function splitWords(text: string): string[] {
  return text.match(/\p{L}[\p{L}\p{M}]*/gu) ?? []
}

/** Checks whether a censored text keeps exactly the words of the original text other than its profane words, in their order, ignoring how it masks words and punctuation. */
function isCensoredCorrectly(text: string, profane: string[], censored: string): boolean {
  const kept = splitWords(text).filter(word => !profane.includes(word))
  return isDeepStrictEqual(splitWords(censored), kept)
}

/** Returns the given names of a namekit data file, failing when its format is unexpected. */
function parseNames(source: string): string[] {
  // The file is read as data, without running code of another repository.
  const fields = [...source.matchAll(/export const (?:male|female|unisex)\s*=\s*"([^"]+)"/gu)]
  if (fields.length !== 3) throw new Error("Unexpected format of the namekit data")
  return [...new Set(fields.flatMap(field => field[1]!.split("|")))]
}

/** Returns the given names of the Russian locale of namekit, downloading its data to the cache on the first run. */
async function readNames(): Promise<string[]> {
  const file = Bun.file(join(cacheDir, `names-${namesCommit}.ts`))
  if (await file.exists()) return parseNames(await file.text())
  const response = await fetch(namesUrl)
  if (!response.ok) throw new Error(`Failed to download the names: ${response.status}`)
  const source = await response.text()
  const names = parseNames(source)
  await Bun.write(file, source)
  return names
}

/** Loads the compared packages with their Russian rules. */
async function loadDetectors(): Promise<Detector[]> {
  const { Profanity } = requireCompared("@2toad/profanity")
  const BadWordsNext = requireCompared("bad-words-next")
  const leo = requireCompared("leo-profanity")
  const { flatWords } = requireCompared("russian-bad-words")
  // leo-profanity reads its Russian dictionary from russian-bad-words; loading it explicitly fails loudly when it is missing.
  leo.addDictionary("ru", flatWords)
  const badWordsNext = new BadWordsNext({ data: requireCompared("bad-words-next/lib/ru") })
  const toad = new Profanity({ languages: ["ru"], unicodeWordBoundaries: true })
  // badwords-wasm is an ES module that needs its WebAssembly module before use; its filter loads English and Russian.
  const badwordsWasmPath = requireCompared.resolve("badwords-wasm")
  const badwordsWasm = await import(badwordsWasmPath)
  badwordsWasm.initSync({
    module: await Bun.file(join(dirname(badwordsWasmPath), "badwords_wasm_bg.wasm")).bytes(),
  })
  const badwords = new badwordsWasm.ProfanityFilter()
  return [
    {
      name: "russian-profanity",
      has: hasProfanity,
      censor: text => censorProfanity(text),
      bundle: `export { censorProfanity, hasProfanity } from ${JSON.stringify(join(import.meta.dir, "../../src/index.ts"))}`,
    },
    {
      name: "leo-profanity",
      has: text => leo.check(text),
      censor: text => leo.clean(text),
      bundle: `import leo from "leo-profanity"; import { flatWords } from "russian-bad-words"; leo.addDictionary("ru", flatWords); export default leo`,
    },
    {
      name: "bad-words-next",
      has: text => badWordsNext.check(text),
      censor: text => badWordsNext.filter(text),
      bundle: `import BadWordsNext from "bad-words-next"; import ru from "bad-words-next/lib/ru"; export default new BadWordsNext({ data: ru })`,
    },
    {
      name: "@2toad/profanity",
      has: text => toad.exists(text),
      censor: text => toad.censor(text),
      bundle: `import { Profanity } from "@2toad/profanity"; export default new Profanity({ languages: ["ru"], unicodeWordBoundaries: true })`,
    },
    {
      name: "badwords-wasm",
      has: text => badwords.isProfane(text),
      censor: text => badwords.censor(text, "*"),
      // The default initialization of the module fetches the WebAssembly module, which bundlers emit as a file of its own.
      bundle: `import init, { ProfanityFilter } from "badwords-wasm"; await init(); export default new ProfanityFilter()`,
      assets: [join(dirname(badwordsWasmPath), "badwords_wasm_bg.wasm")],
    },
  ]
}

await installPackages()
const detectors = await loadDetectors()
const { flatWords } = requireCompared("russian-bad-words") as { flatWords: string[] }

// The dictionary also lists grammatical labels in English and repeats identical forms.
const words = [...new Set(flatWords.filter(word => /^[а-яё]+$/u.test(word)))].sort()
const replacedLetter = new RegExp(`[${Object.keys(latinLookalikes).join("")}]`, "u")
const withLatinLetter = words
  .filter(word => replacedLetter.test(word))
  .map(word => word.replace(replacedLetter, letter => latinLookalikes[letter]!))
const names = await readNames()

console.log("Censored texts, with ✅ when every profane word is hidden and every other word kept:")
console.table(
  phrases.map(({ text, profane }) => ({
    text,
    ...Object.fromEntries(
      detectors.map(({ name, censor }) => {
        const censored = censor(text)
        return [name, `${isCensoredCorrectly(text, profane, censored) ? "✅" : "❌"} ${censored}`]
      }),
    ),
  })),
)

const samples: [string, string[]][] = [
  ["Dictionary words", words],
  ["Dictionary words with a trailing !", words.map(word => `${word}!`)],
  ["Dictionary words with one Latin lookalike", withLatinLetter],
  ["Given names", names],
]
console.log("Matched texts:")
console.table(
  samples.map(([sample, texts]) => ({
    sample,
    size: texts.length,
    ...Object.fromEntries(
      detectors.map(({ name, has }) => [name, texts.filter(text => has(text)).length]),
    ),
  })),
)

for (const { name, has } of detectors) {
  console.log(`${name} misses:`, words.filter(word => !has(word)).join(" ") || "none")
  console.log(`${name} matches names:`, names.filter(name => has(name)).join(" ") || "none")
}

console.log("Size of the minified browser bundle after gzip, in KiB:")
const sizes: Record<string, string> = {}
for (const { name, bundle, assets } of detectors) {
  sizes[name] = ((await measureBundle(bundle, assets)) / 1024).toFixed(1)
}
console.table([sizes])
