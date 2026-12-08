// The place card's credit and report code for the countries built from a
// config (scripts/flagmap/country.mjs writes src/flagmap/countries/<cc>.json
// from scripts/flagmap/countries/<cc>.json): a new country needs no edit to
// FlagMapScreen.tsx.
import { cardLine, type CountryCard } from "./countryCard"

const CARDS: CountryCard[] = Object.values(import.meta.glob<CountryCard>("./countries/*.json", { eager: true, import: "default" }))

/** A place's report code and boundary credit, where a country's config gives them. */
export const countryCard = (id: string) => cardLine(CARDS, id)
