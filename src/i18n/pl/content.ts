// Polish for data text shown in play: the Codex's country overviews (also
// on the World Cup cards), the World Cup's three teams without a Codex entry,
// Flag News and Atlas's hints and clues. Wired where shown with t(…) (CodexCountry,
// WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Polish is updated, never a stale fact.
// Left as published, on purpose: Flag News sources, and each Atlas map's catalogue
// record (title, maker, publisher, credit). Merged in ../pl-data.ts, the chunk
// loaded right after the first render.
//
// Not started. Fill it with exactly the keys of ../de/content.ts (the test
// checks: a started part must have every one of them and no other), in the
// same order. Written as a Polish encyclopedia or news site for teens would
// put it; countries in the case the sentence needs, with "w" or "na" from
// ../countryCase.ts → PL ("flaga Czadu", "w Hondurasie", "na Kubie", "w
// Stanach Zjednoczonych"); centuries in Roman numerals ("XV wiek", "w XIX
// wieku"); "1 stycznia"; numbers as Polish writes them ("3400 lat", "43%",
// "6000 wysp", "12 500").
// Rules and names: ../README.md and ../glossary-pl.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
}

export default part
