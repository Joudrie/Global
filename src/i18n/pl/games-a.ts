// Polish strings for batch A of the game screens:
// learning and recall: the quiz engine (QuizScreen, ReverseQuizScreen), Flag Sets,
// Flashcards, Historical and Identity Flags, Province Roulette, Subdivision Stumper,
// Challenge Mode, Gauntlet, Fun Fact, World Cup, Capitals, Capital Match, Geography,
// Continent Sort, Stat Clash, Pride Roulette, US City Flags; App.tsx's quiz titles.
//
// Not started. Fill it with exactly the keys of ../de/games-a.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. States, provinces and cities with a Polish name of their
// own go at the end, as in German (Bawaria, Katalonia, Nadrenia
// Północna-Westfalia, Monachium, Kolonia, Genewa, Luizjana…). Names of places
// go through places.ts (countries, capitals). A country placeholder holds the
// name as shown, the nominative; ask for another case with its form
// ("{country:gen}", "w {country:loc}": glossary-pl.md → Countries in a
// sentence), or let it stand alone ("{country}: który region?"). Plurals:
// plural(one, few, many) from ../types. Gauntlet is "Próba ognia" ("Próba
// ognia: {region}"). Typography (glossary-pl.md): „…”, " – ", no space before
// : ; ! ? %.
// Rules and names: ../README.md and ../glossary-pl.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
