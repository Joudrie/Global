import { LANGUAGES, NAMES } from "../data/countriesAbroad"
import { COUNTRIES_ABROAD_SAMPLES, COUNTRIES_ABROAD_SAMPLES_IN, countryRounds } from "../utils/countryNames"
import type { ComponentProps } from "react"
import AbroadScreen from "./AbroadScreen"
import type { AbroadGame } from "./AbroadScreen"
import { msg } from "../i18n"

/* Countries Abroad, the Countries switch of Abroad (AbroadGameScreen) — a
   country's name as another language writes it ("Allemagne", French); type the
   English name ("Germany"), or pick it from four; in another language its
   name there counts too ("Deutschland", "Alemania": utils/countryNames.ts). Same rules and screen as
   Cities Abroad (AbroadScreen). The names come from Wikidata
   (src/data/countriesAbroad.ts); a country's own languages are left out, for
   Native Names. Its id stays "countriesabroad", so its best scores and
   settings keep their keys. */

const COUNTRIES_ABROAD: AbroadGame = {
  id: "countriesabroad",
  title: msg("Countries Abroad"),
  headline: msg("Name the country from its name in another language."),
  blurb: msg("Get ten right before three strikes. The further a name strays from English, the more it's worth."),
  noun: "country",
  plural: "countries",
  cardLabel: msg("The country to name"),
  outOf: msg("Out of countries"),
  choicesLabel: msg("Choose the country in English"),
  ...countryRounds(NAMES),
  samples: COUNTRIES_ABROAD_SAMPLES,
  localSamples: COUNTRIES_ABROAD_SAMPLES_IN,
  languages: LANGUAGES,
}

/** One switch of Abroad (AbroadGameScreen hands it the title and the switch). */
export default function CountriesAbroadScreen(props: Omit<ComponentProps<typeof AbroadScreen>, "game">) {
  return <AbroadScreen game={COUNTRIES_ABROAD} {...props} />
}
