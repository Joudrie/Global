import { DEMONYMS } from "../data/demonyms"
import {
  DEMONYM_FIELD, DEMONYM_SAMPLES, afterAnswer, akaLine, demonymChoices, demonymHint, entryOf, isDemonym, judgeDemonym, pickDemonyms,
} from "../utils/demonyms"
import type { Demonym } from "../utils/demonyms"
import AbroadScreen from "./AbroadScreen"
import type { AbroadGame } from "./AbroadScreen"
import { t, msg, lang } from "../i18n"

/* Demonyms — "What do you call someone from Naples?" Neapolitan, not
   Nepalese. Pick the word from four (the answer and three believable fakes,
   some of them real words for somewhere else) or type it for double points.
   Same rules and screen as the Abroad games (AbroadScreen): ten right before
   three strikes. Every answer is checked against Wikidata, Wikipedia and
   Wiktionary (scripts/demonyms/verify.mjs → src/data/demonyms.ts).

   In every other language the game still asks for the English word: no
   table of words for people from 195 places in German (Neapolitaner,
   Glasgower…) or Spanish (napolitano, glasgowense…) is sourced like these
   are. So its places, words and notes stay English, and its own lines say so
   in the player's language ("Wie heißt jemand aus Neapel auf Englisch?",
   "¿Cómo se dice en inglés…?"): each translation of its keys names English. */

// "the Isle of Man", "the Philippines": places that take "the" in a sentence.
const withThe = (place: string) => (/^(isle of |canary |cayman )|islands$|territory$|^(philippines|seychelles)$/i.test(place) ? `the ${place}` : place)

/** "Someone from Naples is a Neapolitan." ("… is Manx", "… is Cornish": no article for an adjective-like word). */
function learnLine(d: Demonym): string {
  const bare = /(sh|ch|x)$/i.test(d.answer)
  const article = bare ? "" : /^[aeiouAEIOU]/.test(d.answer) ? "an " : "a "
  const first = lang() === "en" ? `Someone from ${withThe(d.place)} is ${article}${d.answer}.` : t("Someone from {place} is called {word} in English.", { place: d.place, word: d.answer })
  return [first, d.origin, akaLine(d)].filter(Boolean).join(" ")
}

const DEMONYM_GAME: AbroadGame = {
  id: "demonyms",
  title: msg("Demonyms"),
  headline: msg("What do you call someone from Naples?"),
  blurb: msg("Get ten right before three strikes. Some wrong answers are real words for somewhere else."),
  noun: "word",
  plural: "places",
  cardLabel: msg("The place"),
  outOf: msg("Out of places"),
  field: DEMONYM_FIELD,
  samples: DEMONYM_SAMPLES,
  languages: { en: "English" },
  typingNote: msg("Typing scores double. Spelling counts: one slip is allowed only in words of eight letters or more."),
  choicesLabel: msg("Choose the word for someone from there"),
  rounds: (tier, rng) => pickDemonyms(DEMONYMS, tier, rng).map(d => ({
    entry: entryOf(d),
    answer: d.answer,
    where: "",
    learnAs: d.place,
    hint: demonymHint(d),
    choices: demonymChoices(d, rng),
    judge: typed => judgeDemonym(d, typed, DEMONYMS),
    isRight: picked => isDemonym(d, picked),
    prompt: t("What do you call someone from"),
    context: d.where,
    spoken: lang() === "en" ? `What do you call someone from ${withThe(d.place)}, ${d.where}?` : t("What do you call someone from {place}, {where}?", { place: d.place, where: d.where }),
    learn: learnLine(d),
    aside: given => afterAnswer(d, given),
  })),
}

export default function DemonymsScreen({ onBack, onFinish }: { onBack: () => void; onFinish?: () => void }) {
  return <AbroadScreen game={DEMONYM_GAME} onBack={onBack} onFinish={onFinish} />
}
