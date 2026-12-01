// French strings for batch A of the game screens:
// learning and recall: the quiz engine (QuizScreen, ReverseQuizScreen), Flag Sets,
// Flashcards, Historical and Identity Flags, Province Roulette, Subdivision Stumper,
// Challenge Mode, Gauntlet, Fun Fact, World Cup, Capitals, Capital Match, Geography,
// Continent Sort, Stat Clash, Pride Roulette, US City Flags; App.tsx's quiz titles.
//
// Not started. Fill it with exactly the keys of ../de/games-a.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. States, provinces and cities with a French name of their
// own go at the end, as in German (Bavière, Catalogne, Genève, Munich,
// Cologne, Louisiane…). Names of places go through places.ts (countries,
// capitals). A country placeholder in this part holds the bare name
// (nameOf, countryName: no nameIn/caseOf here), so it stands alone:
// "{country} : quelle région ?", never "de {country}" or "du {country}".
// Typography (glossary-fr.md): a no-break space (U+00A0) before ":" and "%"
// and inside « », a narrow one (U+202F) before ";", "!" and "?"; ’ for the
// apostrophe. Rules and names: ../README.md and ../glossary-fr.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
