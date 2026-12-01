// Spanish strings for batch C of the game screens:
// maps, lore and collecting: Border Map, Border Path, Odd Border Out, Atlas,
// Guess the Language, Spoken Here, Whose Arms?, Real or Bot, Two Truths, Dead or
// Alive, Lineage, Flag Timeline, Higher / Lower, Describe-It, Flag Gacha, Flag
// Identifier, Flag News; Progress Map, Subdivision Stats; the Nation card.
//
// Not started. Fill it with exactly the keys of ../de/games-c.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. Country names inside sentences go through
// i18n/countryCase.ts (nameIn), which adds the article the few names that
// take one need ("el Reino Unido", "los Países Bajos"); t() contracts "de el"
// and "a el" (../grammar.ts). The German comment beside each such key names
// its case; Spanish has one form, so only make sure the name never becomes
// the subject of a verb on its own. Language names are lower case in Spanish
// ("alemán"). Rules and names: ../README.md and ../glossary-es.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
