import { ABROAD_CITIES, ABROAD_LANGUAGES, ABROAD_NAMES } from "../data/citiesAbroad"
import {
  GUESS_FIELD, TIER_SAMPLES, TIER_SAMPLES_IN, hintFor, isCity, judgeAnswer, localCities, pickRounds, playableCityNames, shownCity, shownCountryOf,
} from "../utils/citiesAbroad"
import type { ComponentProps } from "react"
import AbroadScreen from "./AbroadScreen"
import type { AbroadGame } from "./AbroadScreen"
import { msg } from "../i18n"

/* Cities Abroad, the Cities switch of Abroad (AbroadGameScreen) — a city's
   name as another language writes it ("Benetke", Slovenian); type the English
   name ("Venice"), or pick it from four. Ten right before three strikes wins.
   The names come from Wikidata (src/data/citiesAbroad.ts); the screen is
   shared with Countries Abroad and Native Names (AbroadScreen). Its id stays
   "citiesabroad", so its best scores and settings keep their keys. */

const CITY_LIST = Object.values(ABROAD_CITIES)
const BY_NAME = new Map(CITY_LIST.map(c => [c.city, c]))

const CITIES_ABROAD: AbroadGame = {
  id: "citiesabroad",
  title: msg("Cities Abroad"),
  headline: msg("Name the city from its name in another language."),
  blurb: msg("Get ten right before three strikes. The further a name strays from English, the more it's worth."),
  noun: "city",
  plural: "cities",
  cardLabel: msg("The city to name"),
  outOf: msg("Out of cities"),
  choicesLabel: msg("Choose the city in English"),
  field: GUESS_FIELD,
  samples: TIER_SAMPLES,
  localSamples: TIER_SAMPLES_IN,
  languages: ABROAD_LANGUAGES,
  // In another language the answers are its names (localCities): shown,
  // offered as choices and right when typed, beside the English.
  rounds: (tier, rng) => {
    const local = localCities(ABROAD_NAMES, ABROAD_CITIES)
    const name = (english: string) => { const c = BY_NAME.get(english); return c ? shownCity(c, local) : english }
    return pickRounds(playableCityNames(ABROAD_NAMES, ABROAD_CITIES), ABROAD_CITIES, tier, rng).map(r => ({
      entry: r.entry,
      answer: shownCity(r.city, local),
      where: shownCountryOf(r.city),
      learnAs: `${shownCity(r.city, local)}, ${shownCountryOf(r.city)}`,
      hint: hintFor(r.city, local),
      choices: r.choices.map(name),
      judge: typed => judgeAnswer(r.city, typed, r.entry.roman ?? r.entry.name, CITY_LIST, local),
      isRight: picked => isCity(r.city, picked, local),
    }))
  },
}

/** One switch of Abroad (AbroadGameScreen hands it the title and the switch). */
export default function CitiesAbroadScreen(props: Omit<ComponentProps<typeof AbroadScreen>, "game">) {
  return <AbroadScreen game={CITIES_ABROAD} {...props} />
}
