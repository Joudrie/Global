// Portuguese strings for batch C of the game screens:
// maps, lore and collecting: Border Map, Border Path, Odd Border Out, Atlas,
// Guess the Language, Spoken Here, Whose Arms?, Real or Bot, Two Truths, Dead or
// Alive, Lineage, Flag Timeline, Higher / Lower, Describe-It, Flag Gacha, Flag
// Identifier, Flag News; Progress Map, Subdivision Stats; the Nation card.
//
// Not started. Fill it with exactly the keys of ../de/games-c.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. Country names inside sentences go through
// i18n/countryCase.ts (nameIn), which adds the article most Portuguese names
// take ("o Brasil", "a França", "os Estados Unidos"; "Portugal", "Cuba" take
// none); t() contracts "de o" → "do", "em a" → "na", "a a" → "à", "por os"
// → "pelos" (../grammar.ts). The German comment beside each such key names
// its case; Portuguese has one form, so write "de {country}", "em {country}",
// "com {country}" and never "do/da {country}", and never make the name the
// subject of a verb or adjective on its own (plural names: os Estados
// Unidos). Language names are lower case in Portuguese ("alemão").
// Rules and names: ../README.md and ../glossary-pt.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
