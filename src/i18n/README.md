# Translations (src/i18n)

Globalio is written in English. Other languages are dictionaries keyed by the
English text. German, Spanish, Brazilian Portuguese, French, Italian and
Polish are complete and offered. A new language stays hidden until it's done
(see "Adding a language").

## How it works

- `t("Settings")` returns the text in the language in use. English needs no
  dictionary: its text is the key, so English players download nothing extra.
- A missing translation falls back to the English, never a blank or a key.
- The language is picked once, before the first paint (`initI18n()` in
  `src/main.tsx`): a `?lang=de` link (saved as the choice, then removed from
  the address bar; the content pages' footer links each language this way),
  else the saved choice (`globalio_language`), else the first of the
  browser's `navigator.languages` that Globalio speaks, else English. Never
  the player's country, so nothing is looked up or sent.
- The flag beside a language follows the region in `navigator.languages`
  (`languageFlag()`: de-AT shows Austria's, en-GB the UK's), else the one in
  `languages.ts`.
- A player the browser picked for is nudged towards another language the
  device suggests (`hint.ts`): one the browser also lists, else the time
  zone's (`zones.ts`: Europe/Berlin → German). A dot on the top bar's
  language button until the sheet is first opened, and a note on Today once,
  written in that language. The time zone only nudges; it never picks the
  language. English is never the nudge (the "Switch to English" note offers it).
  When the time zone suggested it, the note and the sheet show the zone's
  country's flag beside the language (`zoneFlag()`, from `zones.ts`: Spanish
  with Mexico's in America/Mexico_City, Portuguese with Angola's in
  Africa/Luanda).
- Each language's dictionary comes in two chunks. The core (`<code>.ts`: the
  shell, places and game screens) loads before the first render, so there's no
  flash of English. The data parts (`<code>-data.ts`: the countries' facts and
  tips, the Codex overviews, Flag News, World Cup and Atlas texts) are most of
  the weight and load right after the first render (`loadLanguageData()`,
  started by `useLanguageData()` in the App root); when they arrive they're
  merged into the pack and the app re-renders once. `t()` stays synchronous:
  until then those texts show in English. Switching language saves the choice
  and reloads.
- A language marked `hidden` in `languages.ts` is still being translated: the
  browser never picks it, and it's never offered (the picker, the sheet, the
  nudge, the time-zone hint, the content pages' footer and About page). A
  `?lang=es` link opens it and saves the choice, so it can be tried on the test
  site; it then shows in the picker as the language in use, with the others
  below it as the way back. Drop `hidden` once every part is translated (the
  test insists).
- Numbers and dates (`num()`, `localDate()`, `locale()`) follow the player's
  own region when their browser names one for the language in use (es-MX
  writes "5,000", es-ES "5000" and "50.000", de-CH "5’000"), else the
  language. English keeps its house style. Write dates and numbers with
  `locale()`, never `lang()`.
- `<html lang>` and the page title follow the language.
- The choice stays on the device: it's left out of account sync
  (`isGameKey` in `src/utils/snapshot.ts`), because every browser already
  reports its own languages and a choice on one device shouldn't switch another.

Files:

| File | What it is |
| --- | --- |
| `index.ts` | `t()`, `msg()`, `num()`, `punct()`, `locale()`, `localDate()`, `localShortDate()`, `initI18n()`, `loadLanguageData()`, `chooseLanguage()`, `englishOnly()` |
| `languages.ts` | The list of languages (code, own name, flag, loaders, offer, hidden) |
| `detect.ts` | Picking the language from the saved choice and the browser, the region's flag and locale, `?lang=` links (pure, tested) |
| `hint.ts` | The nudge towards the language button: browser languages, then the time zone (pure, tested) |
| `zones.ts` | Time zones that hint at a language, keyed by language (inert until the language is offered) |
| `places.ts` | `countryName()`, `nameOf()`, `placeName()`, `capitalName()`, `regionName()`, `cityName()`, `languageName()`, `localNames()`, `typedSpellings()` |
| `countryCase.ts` | `nameIn()`, `caseOf()`: a country's name with its article where a sentence needs it, per language; Polish's six cases, gender and prepositions for every country (`PL`) |
| `grammar.ts` | Rules a language applies once the placeholders are filled (Spanish "de el" → "del", Portuguese "de o" → "do", French "de le" → "du", "en le" → "au", "de Israël" → "d’Israël", Italian "di il" → "del", "in gli" → "negli", "in la Francia" → "in Francia", "in Cuba" → "a Cuba", Polish "w Węgrzech" → "na Węgrzech", "do Kuby" → "na Kubę", "w Francji" → "we Francji", "z Szwecji" → "ze Szwecji"), Portuguese's plural zero, French's space before punctuation (`punct()`) and "1er" in long dates, Italian's "5.000" (`num()`) |
| `react.tsx` | `tr()`: `t()` with React elements in the placeholders (an element around a plain name gets the name's form: `{country:gen}`); `useLanguageData()` for the App root |
| `report.ts` | The "Report a translation" email |
| `types.ts` | The dictionary types, `mergeParts()` and `plural()` (one/few/many) |
| `packs.ts` | `fullPack(code)`: core and data merged, for the tests and the build (never the app) |
| `<code>.ts` | A language's core: the shell's strings, merging its places and games parts |
| `<code>-data.ts` | A language's data parts (facts, content): their own chunk |
| `<code>/places.ts` | Country-name overrides, typed aliases, place and capital names (Polish: also the names' cases) |
| `<code>/games-a.ts` … `games-e.ts` | One file per batch of game screens |
| `<code>/facts.ts`, `<code>/content.ts` | The data texts: facts and tips; Codex overviews, Flag News, World Cup, Atlas |
| `glossary-de.md`, `glossary-es.md`, `glossary-pt.md`, `glossary-fr.md`, `glossary-it.md`, `glossary-pl.md` | Each language's game names, terms and style. Follow it. |

The picker is `src/components/LanguagePicker.tsx`: the "A文" button with the
flag in the top bar of every main tab (it opens a sheet with every language),
Settings, Onboarding and the one-time notes on Today.

## Adding a string

1. Wrap the English where it's shown:

   ```tsx
   import { t } from "../i18n"
   <button>{t("Play again")}</button>
   <p>{t("{n} of {total} right", { n: score, total })}</p>
   ```

   - Placeholders are `{name}`. Pass every one; one with no value stays as
     `{name}` so it's easy to spot.
   - Plurals: pass `n` (a number). For English, give both forms:
     `t(["{n} game", "{n} games"], { n })`. The dictionary key is the plural.
     A key with `{n}` alone (`t("{n} games await", { n })`) is fine when the
     English never needs the singular. A translation gives the forms its
     language has, picked by `Intl.PluralRules`: `{ one, other }` in German,
     `plural(one, few, many)` in Polish (1 flaga, 2 flagi, 5 flag).
     `n` may be a whole number `num()` has written (`{ n: num(total) }`):
     `t()` reads it back to pick the form.
   - A placeholder may ask for another form of a name its language declines:
     `{country:gen}` (Polish: "flaga {country:gen}" → "flaga Polski"). Only
     the translation writes it; the code passes `{ country }` as ever (see
     "Country names").
   - Text with a link or bold inside: `tr()` from `./react`, so the sentence
     stays whole for the translator:
     `tr("We sent a link to {email}.", { email: <strong>{address}</strong> })`.
     An element that wraps nothing but a name (`<b>{country}</b>`) goes
     into the sentence as that name, so a form (`{country:gen}`) and the
     rules after filling apply to it, and the element wraps the result
     ("flagi <b>Włoch</b>", "na <b>Węgrzech</b>"). Any other element has
     no forms.
   - Never build a sentence out of pieces (`t("You have") + n + t("flags")`):
     word order differs between languages.
   - Punctuation the code puts after translated text goes through `punct()`:
     `` `${t("Language")}${punct(":")} ${name}` `` reads "Language: …" in
     English and "Langue : …" in French, which puts a no-break space before
     ":" (and a narrow one before ";", "!" and "?"). Better still, make the
     whole line one key ("Language: {name}").
2. **Call `t()` where the text is shown, never at a module's top level.** The
   module may run before the dictionary has loaded. For text kept in a
   constant, mark it with `msg()` and translate it where it's shown:

   ```tsx
   const TABS = [{ label: msg("Today") }]
   <span>{t(tab.label)}</span>
   ```
3. Add the German to `de.ts` (shell) or to your batch's file in `de/`, keyed
   by the exact English text, following `glossary-de.md`. German is the
   reference inventory: every other language that has started that part
   needs the same key in the same file (`es.ts` or `es/…`), following its
   glossary. The one exception is a name that reaches `t()` from data (a
   state or region, a city, a capital, a language or language family):
   German keeps most of them as English writes them (Berlin, Swahili), so
   it has no key, and another language may add one beyond German's
   ("Berlin" → "Berlín", "Swahili" → "Suajili"). The test derives the names
   it allows from the data files the screens read (`DATA_NAMES` in
   `scripts/i18n.test.mjs`); everything else must match German's keys exactly.
   Where German writes such a name its own way too (München, Genua), add the
   German as well.
4. Add the file to `CONVERTED` (or your batch's `BATCH_X` list) in `scripts/i18n.test.mjs`. The test fails until
   every `t("…")`, `msg("…")` and `tr("…")` in it has German, and checks the
   placeholders match in every language. Keys that reach `t()` from data (a
   variable, not a literal) go in its `DATA_KEYS`.
   The same test keeps each language consistent: a part may not redefine a
   key its shell has (reuse the shell's wording instead), and a key in two
   parts must have the same translation in both.
5. Once a game's whole screen is in German, add its registry id to `screens`
   in your batch file (the hook for an "English only" badge, `englishOnly()`).
6. Check the screen at 320px in German: it runs about 30% longer.

Keep out of `t()`: analytics names (`countGameOpen`), storage keys, ids, and
anything compared with data (`option === answer.name`). Translate only what's
shown.

The text a player shares from a result (`utils/resultShare.ts`) is in their
language too: the game's title, "pts", the day and the details a game passes
(`share={{ details: [t("best {n}", { n })] }}`). Its link and ids never change.

### Country names

Use `nameOf(flag)` (or `countryName(code, englishName)`) wherever a country's
name is shown. Logic keeps using codes and the English data. `placeName()` is
for places keyed by English name (England, Greenland), `capitalName()` for
capitals, `regionName()` for states, provinces and regions
(data/challenges.ts) and their groups, `cityName()` for cities (data/cities.ts,
Abroad's data/citiesAbroad.ts). A region and a city of one English name are
told apart by a "(region)" or "(city)" key: "Valencia (region)" →
"Comunidad Valenciana" while the city stays "Valencia"; "Hue (city)" → "Huế",
not Flag Studio's colour. Both fall back to the plain key, then the capital
of that name (Baku → Bakú). Historical flags' names stay English for now.

Some names take an article: in German one that changes with the case ("die
Schweiz", "an die Schweiz", "von der Schweiz"; "der Iran", "den Iran", "dem
Iran"; "die Niederlande", "den Niederlanden"), in Spanish a fixed one ("el
Reino Unido", "los Países Bajos", "el Líbano"). Two ways to get it right:

- Let the name stand alone: "Flagge: {country}", "Lösung: {country}",
  "{country}: Die Flagge hat …". Never "Flagge von {country}", which breaks
  for every name with an article. This is the default.
- When the sentence really needs the name inside it, use
  `nameIn(code, englishName, "nom" | "acc" | "dat", start?)` from
  `countryCase.ts` (or `caseOf(flag, case)` for a FlagRecord). It returns
  the name with its article ("grenzt an die Schweiz", "größer als der Iran";
  "más grande que el Reino Unido") and the plain name for the rest, and is
  `countryName()` in English. The case is the one the German sentence uses:
  keep the call next to its key and in step with the German. Spanish has one
  form whatever the case, and `t()` contracts "de el" / "a el" once the
  placeholders are in (`grammar.ts`), so "la bandera de {country}" reads
  "del Reino Unido". `start` capitalises the article: a translation must then
  begin with that placeholder too. Plural names (die USA, los Países Bajos)
  also change the verb, so never make a country the subject of a verb on its
  own. A new language with articles adds its table to `ARTICLE_NAMES`.
  Portuguese gives most names an article ("o Brasil", "a França", "os
  Estados Unidos"; "Portugal" and "Cuba" take none), so its table lists
  every country, and `t()` contracts "de o" → "do", "em a" → "na", "a a" →
  "à", "por os" → "pelos": "a bandeira de {country}" reads "do Brasil" and
  "de Portugal".
  French does the same ("la France", "le Japon", "les États-Unis", "l’Iran";
  "Cuba" and "Israël" take none), and its table also gives each country's
  gender and in/to form: `t()` contracts "de le" → "du", "à les" → "aux",
  elides "de Israël" → "d’Israël", and reads "en {country}" as the place:
  "en France", "au Japon", "aux États-Unis", "à Cuba", "à la Barbade".
  Italian too ("la Francia", "il Brasile", "gli Stati Uniti", "l’Italia";
  "Cuba" and "Israele" take none), with each country's gender and in/to
  form: `t()` merges "di il" → "del", "a la" → "alla", "di l’" → "dell’",
  "da gli" → "dagli", and reads "in {country}" as the place: "in Francia",
  "nel Regno Unito", "negli Stati Uniti", "alle Maldive", "a Cuba".
  Polish has no articles but declines every name: `nameIn()` gives the
  nominative, and the translation picks the case with the placeholder's
  form, `{country:gen}`, `:dat`, `:acc`, `:ins` or `:loc` ("flaga
  {country:gen}" → "flaga Polski", "graniczy z {country:ins}" → "graniczy z
  Niemcami"). `fill()` finds the forms in the pack's `cases`
  (`pl/places.ts`, from `countryCase.ts → PL`) for any placeholder holding a
  country's name as shown, from `nameOf()` too, and leaves other values as
  they are. After filling, `t()` sets the preposition the country takes: "w
  {country:loc}" → "w Polsce", "na Węgrzech", "we Francji"; "do
  {country:gen}" → "do Polski", "na Kubę"; "z {country:gen}" → "ze Szwecji"
  (glossary-pl.md → Sentences with a country in them).

### Language names

`languageName({ name })` (in `places.ts`; also exported from
`utils/languageQuiz.ts`) gives a language's name in the language in use,
keyed by its English name ("German" → „Deutsch“). A language whose English
name is also a place's is keyed `"<name> (language)"` ("Silesian (language)"
→ „Schlesisch“, while "Silesian" stays free for the region), and the plain
name is the fallback. Add a "(language)" key only when the two differ. A
language name German writes as English does ("Swahili") has no German key;
another language adds its own beyond German's (see "Adding a string").

Typed answers already accept the name in the language in use and the English
name, ignoring case and accents (Österreich = Osterreich, España = Espana),
plus each language's own spellings (`typedSpellings()`: German umlauts spelt
out, Oesterreich), through `src/utils/pickOnEnter.ts`. A box built on another
matcher should add `localNames(code)` and `typedSpellings()`.

## Adding a language

Spanish, Brazilian Portuguese, French, Italian and Polish went this way;
follow them. The steps, with French as the example:

1. `languages.ts`: one entry, `{ code: "fr", name: "Français", flag: "fr",
   hidden: true, load: () => import("./fr"), loadData: () => import("./fr-data"), offer: [...] }`.
   The name is the language's own name; the flag is a `FlagImage` code (a
   player's own region replaces it: fr-CA shows Canada's). `offer` is the
   "also available" note in the language, copied from its dictionary's
   translations of `OFFER_KEYS` (the test checks the copy). Keep it `hidden`
   until every part is done: its time zones in `zones.ts` (by country, for
   the flag beside it) start nudging, and it joins the picker and the
   footer, the day `hidden` goes.
2. `fr.ts`: copy `pt.ts`'s shape, with every key of `de.ts`'s shell
   translated. `fr-data.ts`: copy `pt-data.ts`.
3. `fr/places.ts`: check `Intl.DisplayNames(["fr"], { type: "region" })` for
   all 197 countries and override only what's wrong, long or unstable;
   aliases people type; capitals and place names with standard forms.
4. `fr/games-a.ts` … `games-e.ts`, `fr/facts.ts`, `fr/content.ts`: empty
   parts with the same header comments as German's. Each is filled with
   exactly the keys (and `screens`) of its German counterpart; the test
   enforces it.
5. A glossary, `glossary-fr.md`, before translating the games.
6. Language-specific helpers, where the language needs them: articles in
   `countryCase.ts`, rules after filling in `grammar.ts`, typed spellings in
   `places.ts`, a declining language's cases (`countryCase.ts`, the pack's
   `cases`), language names in `utils/abroad.ts`, the Abroad games'
   examples and posters (`*_SAMPLES_IN`, `GamePoster.tsx → STAMPS_IN`), the
   words that don't tell a country apart (`countryNames.ts`, `DescribeItScreen.tsx`).
7. A polish pass before `hidden` goes: the names from the data that German
   writes as English does (states, cities, languages: see "Adding a
   string"), the Abroad cities' names Wikidata gives the language but its
   players don't use (`utils/citiesAbroad.ts → NOT_OURS`), every screen at
   320px, and the glossary's record of the terms the translators settled.

Nothing else needs to change: detection, the picker, the top bar's button,
the content pages' footer and About page, `t()`, the tests and the matcher
read the list.

## Rules for translators

These are German's; each language's glossary (`glossary-es.md`) sets its own
form of address, typography and terms.

- Natural, correct German as a German speaker would write it for a game.
  Not word for word: carry the meaning and the tone.
- Casual "du" everywhere (`du`, `dein`, imperatives: "Tippe", "Wähle").
- Short. German runs about 30% longer than English; buttons, tabs and tile
  subtitles have little room. Prefer the short natural phrase ("Los",
  "Weiter", "Zurückholen") and check at 320px.
- Keep placeholders exactly (`{n}`, `{name}`), and keep the same set in every
  plural form (a singular may drop `{n}`: "Letzter Tag").
- German typography: „Anführungszeichen“, an ellipsis after a space
  ("Wird geladen …"), a space before % ("39 %"), decimal comma and thousands
  dot ("5.000"), "z. B.".
- Game names, flag terms and the "du"/"Sie" choice are in `glossary-de.md`.
  Add every new name or term there.
- Facts must stay true. If a sentence is about a flag, check the German
  matches the English fact, and keep names of things that have no German
  name in their usual form.
- If you're unsure, write it down in the glossary's "Open questions".

## Batches

Each batch owns its files and its dictionary part, so batches (and
languages) can run in parallel without touching the same file. German,
Spanish, Portuguese, French, Italian and Polish fill these parts:

- **A** (`games-a.ts`): learning and recall: the quiz engine, Flag Sets,
  Flashcards, Historical and Identity Flags, Province Roulette, Subdivision
  Stumper, Challenge Mode, Gauntlet, Fun Fact, World Cup, Capitals, Capital
  Match, Geography, Continent Sort, Stat Clash, Pride Roulette, US City Flags;
  the quiz titles in `App.tsx`.
- **B** (`games-b.ts`): the visual games and daily puzzles: Silhouette, The
  Crop, The Peel, Tile Flipper, Build the Flag, GeoPaint, Sketch the Flag, Flag
  Outline, Frankenflag, Flag Fusion, Flag Bracket, Tier List, Odd One Out,
  Lookalikes, Flag DNA, Flag Grid, Symbol Hunt, Flag Families, Spot the Error.
- **C** (`games-c.ts`): maps, lore and collecting: Border Map, Border Path,
  Odd Border Out, Atlas, Guess the Language, Spoken Here, Whose Arms?, Real or
  Bot, Two Truths, Dead or Alive, Lineage, Flag Timeline, Higher / Lower,
  Describe-It, Flag Gacha, Flag Identifier, Flag News; Progress Map and
  Subdivision Stats.
- **D** (`games-d.ts`): Flag Studio (all its files and its design briefs,
  switched off for now: src/features.ts),
  Explore and posting to it, Edit profile, another player's profile and the
  friend buttons, and the account service's messages.
- **E** (`games-e.ts`): Flagle, Connections, Flag Forgery; Abroad, Native
  Names, Demonyms; the Codex's entries (country pages, history, cities, arms,
  Mega Codex); the Quest log and achievements, Patch notes, Supporter,
  Restore and the ad label.
- **Facts** (`facts.ts`): every country's fun fact and tip.
- **Content** (`content.ts`): Codex overviews, World Cup blurbs, Flag News
  and Atlas hints and clues.
