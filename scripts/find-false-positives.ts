// Prints the words of the LibreOffice Hunspell dictionaries of Russian and English that the profanity rules match; `contributing/development/false-positives.md` describes how to read the result.

import { mkdir } from "node:fs/promises"
import { join } from "node:path"

import { normalizeWord } from "../src/normalize"
import { isProfaneWord } from "../src/rules"

// A commit rather than a branch, so that the result of a run does not change with the dictionaries.
const dictionariesUrl =
  "https://raw.githubusercontent.com/LibreOffice/dictionaries/79195b017e6d70151337856c59e7d13d311d6630"
const cacheDir = join(import.meta.dir, "../.cache/hunspell")

const dictionaries = ["ru_RU/ru_RU", "en/en_US"]

/** An affix rule of a Hunspell `.aff` file. */
interface Affix {
  strip: string
  add: string
  condition: RegExp
}

/** Returns a file of the dictionaries, downloading it to the cache on the first run. */
async function readDictionaryFile(path: string): Promise<string> {
  const file = Bun.file(join(cacheDir, path))
  if (await file.exists()) return file.text()
  const response = await fetch(`${dictionariesUrl}/${path}`)
  if (!response.ok) throw new Error(`Failed to download ${path}: ${response.status}`)
  const text = await response.text()
  await mkdir(join(cacheDir, path, ".."), { recursive: true })
  await Bun.write(file, text)
  return text
}

/** Parses the prefix and suffix rules of a `.aff` file by their flags. */
function parseAffixes(aff: string) {
  const prefixes = new Map<string, Affix[]>()
  const suffixes = new Map<string, Affix[]>()
  for (const line of aff.split("\n")) {
    const [kind, flag, strip, add, condition] = line.trim().split(/\s+/u)
    if ((kind !== "PFX" && kind !== "SFX") || !flag || !strip || !add || !condition) continue
    const rules = kind === "PFX" ? prefixes : suffixes
    const affix = {
      strip: strip === "0" ? "" : strip,
      add: add === "0" ? "" : add.split("/")[0]!,
      condition: new RegExp(kind === "PFX" ? `^${condition}` : `${condition}$`, "u"),
    }
    rules.set(flag, [...(rules.get(flag) ?? []), affix])
  }
  return { prefixes, suffixes }
}

/** Expands the stems of a `.dic` file with their single-letter affix flags into word forms, without combining a prefix with a suffix. */
function expandWords(dic: string, aff: string): Set<string> {
  const { prefixes, suffixes } = parseAffixes(aff)
  const words = new Set<string>()
  // The first line holds the number of stems.
  for (const line of dic.split("\n").slice(1)) {
    const [stem = "", flags = ""] = line.trim().split("/")
    if (!stem) continue
    words.add(stem)
    for (const flag of flags) {
      for (const { strip, add, condition } of suffixes.get(flag) ?? []) {
        if (condition.test(stem) && stem.endsWith(strip))
          words.add(stem.slice(0, stem.length - strip.length) + add)
      }
      for (const { strip, add, condition } of prefixes.get(flag) ?? []) {
        if (condition.test(stem) && stem.startsWith(strip))
          words.add(add + stem.slice(strip.length))
      }
    }
  }
  return words
}

for (const dictionary of dictionaries) {
  const [dic, aff] = await Promise.all([
    readDictionaryFile(`${dictionary}.dic`),
    readDictionaryFile(`${dictionary}.aff`),
  ])
  const words = expandWords(dic, aff)
  const matches = [...words].filter(word => isProfaneWord(normalizeWord(word))).sort()
  console.log(`${dictionary}: ${matches.length} of ${words.size} words match`)
  if (matches.length) console.log(matches.join(" "))
}
