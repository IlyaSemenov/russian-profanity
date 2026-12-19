// A consumer module of the package, whose exported values have inferred types that come from the package, so that their declarations must name its types.

import { censorProfanity, findAllProfanity, findProfanity, hasProfanity } from "russian-profanity"

export function moderate(text: string) {
  return {
    first: findProfanity(text),
    all: findAllProfanity(text),
    flagged: hasProfanity(text),
    censored: censorProfanity(text),
  }
}
