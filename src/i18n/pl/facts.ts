// Polish for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Fun Fact, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Polish is updated, never a stale fact.
// Merged in ../pl-data.ts, the chunk loaded right after the first render.
//
// Not started. Fill it with exactly the keys of ../de/facts.ts (the test
// checks: a started part must have every one of them and no other), in the
// same order (by region, then country, each with its code as a comment).
// Facts must stay true: numbers, dates and names as in the English; Polish
// country and capital names (places.ts) in the case the sentence needs, with
// "w" or "na" as ../countryCase.ts → PL has it ("na Węgrzech", "we
// Francji", "w Czadzie"); flag terms from glossary-pl.md. Numbers as Polish
// writes them ("1244", "12 500", "0,44 km²", "90%"). A tip avoids naming its
// own country or its adjective („godło państwowe”, not „godło Polski” or
// „polskie godło”), as Describe-It leaves out a tip that names the answer.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
}

export default part
