// French for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Fun Fact, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the French is updated, never a stale fact.
// Merged in ../fr-data.ts, the chunk loaded right after the first render.
//
// Not started. Fill it with exactly the keys of ../de/facts.ts (the test
// checks: a started part must have every one of them and no other), in the
// same order (by region, then country, each with its code as a comment).
// Facts must stay true: numbers, dates and names as in the English; French
// country and capital names (places.ts); flag terms from glossary-fr.md. A
// tip names other countries with their article where the sentence needs it
// ("différent de celui du Tchad", "comme celui de Monaco"): check each one
// in countryCase.ts → FR. Numbers as French writes them ("1 244", "0,44 km²",
// "90 %", with no-break spaces). A tip avoids naming its own country or
// demonym ("les armoiries nationales"), as Describe-It leaves out a tip that
// names the answer.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
}

export default part
