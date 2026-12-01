// French strings for batch C of the game screens:
// maps, lore and collecting: Border Map, Border Path, Odd Border Out, Atlas,
// Guess the Language, Spoken Here, Whose Arms?, Real or Bot, Two Truths, Dead or
// Alive, Lineage, Flag Timeline, Higher / Lower, Describe-It, Flag Gacha, Flag
// Identifier, Flag News; Progress Map, Subdivision Stats; the Nation card.
//
// Not started. Fill it with exactly the keys of ../de/games-c.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. Country names inside sentences go through
// i18n/countryCase.ts (nameIn), which adds the article most French names
// take ("la France", "le Japon", "les États-Unis", "l’Iran"; "Cuba",
// "Israël", "Monaco" take none); t() contracts and elides after filling
// (../grammar.ts): "de {country}" → "du Japon", "des États-Unis", "de la
// France", "d’Israël"; "à {country}" → "au Japon"; "en {country}" is the
// place: "en France", "au Japon", "aux États-Unis", "à Cuba". The German
// comment beside each such key names its case; French has one form, so
// write "de {country}", "à {country}", "en {country}", "avec {country}",
// "que {country}" and never "du/des/au {country}" yourself, and never make
// the name the subject of a verb or an adjective on its own (plural names:
// les États-Unis; gender: la France, le Japon). Language names are lower
// case in French running text ("l’allemand"), capitalised where they start
// a label. Rules and names: ../README.md and ../glossary-fr.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
