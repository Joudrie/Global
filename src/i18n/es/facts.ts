// Spanish for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Dato curioso, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Spanish is updated, never a stale fact.
// Merged in ../es-data.ts, the chunk loaded right after the first render.
//
// Not started. Fill it with exactly the keys of ../de/facts.ts (the test
// checks: a started part must have every one of them and no other), in the
// same order (by region, then country, each with its code as a comment).
// Facts must stay true: numbers, dates and names as in the English; Spanish
// country and capital names (places.ts); flag terms from glossary-es.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
}

export default part
