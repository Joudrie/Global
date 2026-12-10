// Italian for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Fun Fact, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Italian is updated, never a stale fact.
// Merged in ../it-data.ts, the chunk loaded right after the first render.
//
// Not started. Fill it with exactly the keys of ../de/facts.ts (the test
// checks: a started part must have every one of them and no other), in the
// same order (by region, then country, each with its code as a comment).
// Facts must stay true: numbers, dates and names as in the English; Italian
// country and capital names (places.ts); flag terms from glossary-it.md. A
// tip names other countries with their article where the sentence needs it
// ("diversa da quella del Ciad", "come quella di Monaco", "negli Stati
// Uniti"): check each one in countryCase.ts → IT. Numbers as Italian writes
// them ("1.244", "0,44 km²", "90%"). A tip avoids naming its own country or
// demonym ("lo stemma nazionale"), as Describe-It leaves out a tip that
// names the answer.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
}

export default part
