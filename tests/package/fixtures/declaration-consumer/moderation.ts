// Uses the modules of the consumer through their emitted declarations; each checked call stays on one line, where every version of TypeScript reports its error.

import { moderate } from "../declarations/moderation.js"

const result = moderate("Опять заебал")
const word: string | undefined = result.first?.word
const index: number | undefined = result.all[0]?.index
const flagged: boolean = result.flagged
const censored: string = result.censored
void [word, index, flagged, censored]

// @ts-expect-error The text is a string.
moderate(1)
