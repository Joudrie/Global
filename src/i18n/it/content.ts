// Italian for data text shown in play: the Codex's country overviews (also
// on the World Cup cards), the World Cup's three teams without a Codex entry,
// Flag News and Atlas's hints and clues. Wired where shown with t(…) (CodexCountry,
// WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Italian is updated, never a stale fact.
// Left as published, on purpose: Flag News sources, and each Atlas map's catalogue
// record (title, maker, publisher, credit). Merged in ../it-data.ts, the chunk
// loaded right after the first render.
//
// Not started. Fill it with exactly the keys of ../de/content.ts (the test
// checks: a started part must have every one of them and no other), in the
// same order. Written as an Italian encyclopedia or news site for teens
// would put it; countries with their article and preposition from
// ../countryCase.ts → IT ("la bandiera del Ciad", "in Honduras", "a Cuba",
// "negli Stati Uniti"); centuries in Roman numerals or words ("XV secolo",
// "il Quattrocento"); "1º gennaio"; numbers as Italian writes them
// ("3.400 anni", "43%", "6.000 isole").
// Rules and names: ../README.md and ../glossary-it.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
}

export default part
