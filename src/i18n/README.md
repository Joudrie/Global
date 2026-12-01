# Translations (src/i18n)

Globalio is written in English. Other languages are dictionaries keyed by the
English text. German is the first; Spanish is next.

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
- Each language's dictionary is its own chunk, loaded before the first render
  (no flash of English). Switching language saves the choice and reloads.
- `<html lang>` and the page title follow the language.
- The choice stays on the device: it's left out of account sync
  (`isGameKey` in `src/utils/snapshot.ts`), because every browser already
  reports its own languages and a choice on one device shouldn't switch another.

Files:

| File | What it is |
| --- | --- |
| `index.ts` | `t()`, `msg()`, `num()`, `localDate()`, `initI18n()`, `chooseLanguage()`, `englishOnly()` |
| `languages.ts` | The list of languages (code, own name, flag, loader) |
| `detect.ts` | Picking the language from the saved choice and the browser, the region's flag, `?lang=` links (pure, tested) |
| `hint.ts` | The nudge towards the language button: browser languages, then the time zone (pure, tested) |
| `zones.ts` | Time zones that hint at a language, keyed by language (Spanish and Portuguese wait for their language) |
| `places.ts` | `countryName()`, `nameOf()`, `placeName()`, `capitalName()`, `languageName()`, `localNames()` |
| `countryCase.ts` | `nameIn()`, `caseOf()`: a country's name with its article, in the case a sentence needs |
| `react.tsx` | `tr()`: `t()` with React elements in the placeholders |
| `report.ts` | The "Report a translation" email |
| `types.ts` | The dictionary types and `mergeParts()` |
| `de.ts` | German: the shell's strings, merging the parts in `de/` |
| `de/places.ts` | German country-name overrides, typed aliases, place and capital names |
| `de/games-a.ts` … `games-e.ts` | One file per batch of game screens (empty until translated) |
| `glossary-de.md` | German game names, terms and style. Follow it. |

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
     English never needs the singular.
   - Text with a link or bold inside: `tr()` from `./react`, so the sentence
     stays whole for the translator:
     `tr("We sent a link to {email}.", { email: <strong>{address}</strong> })`.
   - Never build a sentence out of pieces (`t("You have") + n + t("flags")`):
     word order differs between languages.
2. **Call `t()` where the text is shown, never at a module's top level.** The
   module may run before the dictionary has loaded. For text kept in a
   constant, mark it with `msg()` and translate it where it's shown:

   ```tsx
   const TABS = [{ label: msg("Today") }]
   <span>{t(tab.label)}</span>
   ```
3. Add the German to `de.ts` (shell) or to your batch's file in `de/`, keyed
   by the exact English text, following `glossary-de.md`.
4. Add the file to `CONVERTED` (or your batch's `BATCH_X` list) in `scripts/i18n.test.mjs`. The test fails until
   every `t("…")`, `msg("…")` and `tr("…")` in it has German, and checks the
   placeholders match. Keys that reach `t()` from data (a variable, not a
   literal) go in its `DATA_KEYS`.
   The same test keeps the German consistent: a part in `de/` may not
   redefine a key that `de.ts` has (reuse the shell's wording instead), and a
   key in two parts must have the same German in both.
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
capitals. Subdivisions, cities and historical flags stay English for now.

Some German names take an article that changes with the case ("die Schweiz",
"an die Schweiz", "von der Schweiz"; "der Iran", "den Iran", "dem Iran";
"die Niederlande", "den Niederlanden"). Two ways to get it right:

- Let the name stand alone: "Flagge: {country}", "Lösung: {country}",
  "{country}: Die Flagge hat …". Never "Flagge von {country}", which breaks
  for every name with an article. This is the default.
- When the sentence really needs the name inside it, use
  `nameIn(code, englishName, "nom" | "acc" | "dat", start?)` from
  `countryCase.ts` (or `caseOf(flag, case)` for a FlagRecord). It returns
  the name with its article in that case ("grenzt an die Schweiz", "größer
  als der Iran") and the plain name for the rest, and is `countryName()` in
  English. The case is the one the German sentence uses: keep the call next
  to its key and in step with the German. Plural names (die USA, die
  Niederlande) also change the verb, so never make a country the subject of
  a verb on its own.

### Language names

`languageName({ name })` (in `places.ts`; also exported from
`utils/languageQuiz.ts`) gives a language's name in the language in use,
keyed by its English name ("German" → „Deutsch“). A language whose English
name is also a place's is keyed `"<name> (language)"` ("Silesian (language)"
→ „Schlesisch“, while "Silesian" stays free for the region), and the plain
name is the fallback. Add a "(language)" key only when the two differ.

Typed answers already accept the German and the English name, ignoring case,
accents and umlauts (Österreich = Oesterreich = Osterreich), through
`src/utils/pickOnEnter.ts`. A box built on another matcher should add
`localNames(code)`.

## Adding a language (Spanish, say)

1. `languages.ts`: one entry, `{ code: "es", name: "Español", flag: "es", load: () => import("./es"), offer: [...] }`.
   The name is the language's own name; the flag is a `FlagImage` code (a
   player's own region replaces it: es-MX shows Mexico's). `offer` is the
   "also available" note in the language, copied from its dictionary's
   translations of `OFFER_KEYS` (the test checks the copy). Its time zones in
   `zones.ts` start nudging the day the entry is added.
2. `es.ts`: copy `de.ts`'s shape: `export default mergeParts([{ messages }, places, …])`.
   Start from the English keys in `de.ts` and its parts.
3. `es/places.ts`: check `Intl.DisplayNames(["es"], { type: "region" })` for all
   197 countries (`scripts/i18n.test.mjs` shows how) and override only what's
   wrong, long or unstable; capitals and place names with standard Spanish forms.
4. A glossary, `glossary-es.md`, before translating the games.
5. Tests: copy the German blocks in `scripts/i18n.test.mjs` for Spanish.
6. The About page note (`germanNote()` in `scripts/prerender.mjs`): add one for Spanish.

Nothing else needs to change: detection, the picker, the top bar's button,
the content pages' footer, `t()` and the matcher read the list.

## Rules for translators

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

## Batches still to translate

Each batch owns its files and its dictionary part, so batches can run in
parallel without touching the same file. The shell (this wave) is done.

- **A** (`de/games-a.ts`): learning and recall: the quiz engine, Flag Sets,
  Flashcards, Historical and Identity Flags, Province Roulette, Subdivision
  Stumper, Challenge Mode, Gauntlet, Fun Fact, World Cup, Capitals, Capital
  Match, Geography, Continent Sort, Stat Clash, Pride Roulette, US City Flags,
  Abroad, Native Names, Demonyms; the Achievements screen and the achievements'
  text, Patch notes screen, Supporter, Restore; the quiz titles in `App.tsx`.
- **B** (`de/games-b.ts`): the visual games and daily puzzles: Silhouette, The
  Crop, The Peel, Tile Flipper, Build the Flag, GeoPaint, Sketch the Flag, Flag
  Outline, Frankenflag, Flag Fusion, Flag Bracket, Tier List, Odd One Out,
  Lookalikes, Flag DNA, Flag Grid, Symbol Hunt, Flag Families, Spot the Error,
  Flag Forgery, Connections, Flagle.
- **C** (`de/games-c.ts`): maps, lore and collecting: Border Map, Border Path,
  Odd Border Out, Atlas, Guess the Language, Spoken Here, Whose Arms?, Real or
  Bot, Two Truths, Dead or Alive, Lineage, Flag Timeline, Higher / Lower,
  Describe-It, Flag Gacha, Flag Identifier, Flag News; the Codex's entries
  (country pages, history, cities, arms, Mega Codex), Progress Map and
  Subdivision Stats.
- **D** (`de/games-d.ts`): Flag Studio (all its files and its design briefs),
  Explore and posting to it, Edit profile, another player's profile and the
  friend buttons, and the account service's messages.
