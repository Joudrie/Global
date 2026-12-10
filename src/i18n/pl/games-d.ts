// Polish strings for batch D of the game screens:
// Flag Studio (all its files and design briefs), Explore and posting to it,
// Edit profile, another player's profile and the friend buttons, and the
// account service's messages.
//
// Not started. Fill it with exactly the keys of ../de/games-d.ts (the test
// checks: a started part must have every one of them and no other) and the
// same `screens`. Terms from glossary-pl.md: Flag Studio → Studio flag (w
// Studiu flag), design (a player's flag) → projekt, layer → warstwa, template
// → szablon, canton → kanton, reroll → losuj ponownie, lock → zablokuj, brief
// → wyzwanie projektowe, Explore → „Odkrywaj flagi”, post → wpis, like →
// polubienie, sign in → zaloguj się, friend request → zaproszenie do
// znajomych. A country's name stands alone ("Kolory: {country}") or takes its
// case ("kolory {country:gen}"); a username never declines ("od użytkownika
// {name}"). No gendered "ty" (no "-łeś/-łaś"). Plurals: plural(one, few,
// many) from ../types. Rules and names: ../README.md and ../glossary-pl.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
  },
  screens: [],
}

export default part
