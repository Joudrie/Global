// Polish strings for batch C of the game screens:
// maps, lore and collecting: Border Map, Border Path, Odd Border Out, Atlas,
// Guess the Language, Spoken Here, Whose Arms?, Real or Bot, Two Truths, Dead or
// Alive, Lineage, Flag Timeline, Higher / Lower, Describe-It, Flag Gacha, Flag
// Identifier, Flag News; Progress Map, Subdivision Stats; the Nation card.
//
// Not started. Fill it with exactly the keys of ../de/games-c.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. Country names inside sentences: the placeholder holds the
// nominative (the name as shown, from nameIn() in ../countryCase.ts, which
// gives Polish no other form); the translation picks the case with the
// placeholder's form: "{country:gen}", ":dat", ":acc", ":ins", ":loc"
// (graniczy z {country:ins}, flaga {country:gen}, między {a:ins} a {b:ins}).
// The German comment beside a key names German's case, not Polish's: choose
// the Polish one the sentence needs. t() fixes the preposition after filling
// (../grammar.ts): write "w {country:loc}" (→ "we Francji", "na Węgrzech",
// "na Kubie"), "do {country:gen}" (→ "na Węgry") and "z {country:gen}" (→
// "ze Szwecji"), never "na" or "we" yourself. Never make one name the subject
// of a verb or an adjective on its own: plural names (Niemcy, Stany
// Zjednoczone) and the gender (Polska, Meksyk, Peru) change it; "{a} i {b}
// graniczą ze sobą" is fine. Language names are lower case in Polish running
// text („niemiecki”), capitalised where they start a label. Plurals:
// plural(one, few, many) from ../types.
// Rules and names: ../README.md and ../glossary-pl.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
