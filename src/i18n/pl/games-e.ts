// Polish strings for batch E of the game screens: Flagle, Connections,
// Flag Forgery; Abroad (Countries and Cities), Native Names, Demonyms; the
// Codex's entries (a country's page, its flag history, cities, coats of arms,
// the Mega Codex); the Quest log and the achievements (their names and how-to
// text), the achievement toast, Patch notes, Supporter, Restore and the ad
// label.
//
// Not started. Fill it with exactly the keys of ../de/games-e.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. What stays English, on purpose: Connections' puzzles (their
// group names and wordplay are built on the English names), Demonyms' words
// (the game asks for the English word, and its lines say „po angielsku”), and
// the long data texts (the Codex's histories, the changelog). Abroad and
// Native Names take Polish answers ("Allemagne → Niemcy"; the English still
// counts). A {country} here is the name as shown; let it stand alone
// ("Flaga: {country}", "{country}: …") or give it its case ("flaga
// {country:gen}"). The ad label is "Reklama". The shell already calls the
// first achievement „Pierwsza wyprawa”. Plurals: plural(one, few, many) from
// ../types. Rules and names: ../README.md and ../glossary-pl.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
