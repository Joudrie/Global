// Italian strings for batch C of the game screens:
// maps, lore and collecting: Border Map, Border Path, Odd Border Out, Atlas,
// Guess the Language, Spoken Here, Whose Arms?, Real or Bot, Two Truths, Dead or
// Alive, Lineage, Flag Timeline, Higher / Lower, Describe-It, Flag Gacha, Flag
// Identifier, Flag News; Progress Map, Subdivision Stats; the Nation card.
//
// Not started. Fill it with exactly the keys of ../de/games-c.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. Country names inside sentences go through
// i18n/countryCase.ts (nameIn), which adds the article most Italian names
// take ("la Francia", "il Brasile", "gli Stati Uniti", "l’Italia"; "Cuba",
// "Israele", "Malta" take none); t() joins it to the preposition after
// filling (../grammar.ts): "di {country}" → "del Brasile", "degli Stati
// Uniti", "della Francia", "dell’Italia", "di Cuba"; "a/da/su {country}"
// likewise ("al Brasile", "dagli Stati Uniti"); "in {country}" is the
// place: "in Francia", "in Brasile", "negli Stati Uniti", "nel Regno
// Unito", "a Cuba", "alle Maldive". The German comment beside each such key
// names its case; Italian has one form, so write "di {country}", "a
// {country}", "in {country}", "con {country}" and never "del/della/nel
// {country}" yourself, and never make the name the subject of a verb or an
// adjective on its own (plural names: gli Stati Uniti; gender: la Francia,
// il Brasile). Language names are lower case in Italian running text
// ("il tedesco"), capitalised where they start a label.
// Rules and names: ../README.md and ../glossary-it.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
