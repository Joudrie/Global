// Translations (src/i18n), for every language in LANGUAGES: every string a
// converted file shows has its translation, placeholders survive translation,
// each language's parts have exactly the keys of German's (the reference
// inventory) once started, beyond them only names that reach t() from data
// (DATA_NAMES), the language is picked from the browser (never the
// country) and a saved choice wins, hidden languages are never offered,
// country names come out right, and typed answers take the language's names
// and English names alike.
//
// Later waves: when you convert a screen, add its file(s) to CONVERTED below.
// The test then fails until every t("…") / msg("…") / tr("…") in it has a
// German entry (src/i18n/de.ts or a part in src/i18n/de/); every other
// language then needs the same keys in the same part (the completeness test).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const src = f => import(path.join(ROOT, 'src', f))

const I = await src('i18n/index.ts')
const { detectLanguage, baseCode, regionFor, flagFor, langFromQuery, regionalLocale, LANGUAGE_KEY, LANGUAGE_NOTE_KEY, LANGUAGE_OFFER_KEY, LANGUAGE_SHEET_KEY } = await src('i18n/detect.ts')
const { LANGUAGES, OFFER_KEYS, offeredLanguages, pickerLanguages } = await src('i18n/languages.ts')
const H = await src('i18n/hint.ts')
const Z = await src('i18n/zones.ts')
const { ZONES, SHARED_ZONES } = Z
const P = await src('i18n/places.ts')
const { fullPack } = await src('i18n/packs.ts')
const { FLAGS } = await src('data/flags.ts')
const { REGISTRY } = await src('ui/registry.ts')
const PICK = await src('utils/pickOnEnter.ts')
const BRIEFS = await src('data/designBriefs.ts')
const { FLAG_FORMATS } = await src('utils/flagFormats.ts')
const { STAR_SHAPES, PATTERNS } = await src('utils/starPatterns.ts')
const { SYMBOLS, LAYOUTS } = await src('utils/flagStudio.ts')

// Every translated language (English has no dictionary: its text is the keys),
// with its whole pack (core and data parts merged, as the app has it once the
// data parts arrive) and its files read one by one: the shell (<code>.ts) and
// each part in src/i18n/<code>/.
const REF = 'de' // German is the reference: every other language's parts must match its keys
const TRANSLATED = LANGUAGES.filter(l => l.load)
const PACKS = Object.fromEntries(await Promise.all(TRANSLATED.map(async l => [l.code, await fullPack(l.code)])))
const DE = PACKS.de
async function partsOf(code) {
  const parts = [[`${code}.ts`, { messages: (await src(`i18n/${code}.ts`)).shellMessages }]]
  const dir = path.join(ROOT, 'src/i18n', code)
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.ts')).sort())
    parts.push([`${code}/${f}`, (await import(path.join(dir, f))).default])
  return parts
}
const PARTS = Object.fromEntries(await Promise.all(TRANSLATED.map(async l => [l.code, await partsOf(l.code)])))
/** A part's file name without the language: "games-a.ts", or "(shell)" for <code>.ts. */
const partName = (code, f) => (f === `${code}.ts` ? '(shell)' : f.slice(code.length + 1))
const hasMessages = part => Object.keys(part.messages ?? {}).length > 0
/** A language is complete when every part German has text in has its text too. */
const complete = code => PARTS[REF].every(([f, ref]) => !hasMessages(ref) || hasMessages(PARTS[code].find(([g]) => partName(code, g) === partName(REF, f))?.[1] ?? {}))
const COMPLETE = TRANSLATED.filter(l => complete(l.code))

// Files whose own text is translated. A file marked "partly" has some of its
// text still in English (a later batch owns the rest); its t() calls are checked.
export const CONVERTED = [
  'src/App.tsx',                          // partly: the quiz titles it hands QuizScreen (batch A)
  'src/components/MainTabs.tsx',
  'src/components/ui.tsx',
  'src/components/Onboarding.tsx',
  'src/components/SourceCredit.tsx',      // "Source" and its details, everywhere a picture is credited
  'src/components/SettingsScreen.tsx',    // the creator tools stay English (owner only)
  'src/components/LanguagePicker.tsx',
  'src/components/PlayTab.tsx',
  'src/components/FlagTile.tsx',
  'src/components/CodexScreen.tsx',       // the chrome; the galleries' rows are data, still English
  'src/components/YouTab.tsx',
  'src/components/YouProfile.tsx',
  'src/components/ProfileView.tsx',
  'src/components/QuestRow.tsx',
  'src/components/FindPlayer.tsx',
  'src/components/Friends.tsx',           // partly: FriendPanel (another player's profile) is batch D
  'src/components/FriendDot.tsx',
  'src/components/AccountCard.tsx',
  'src/components/ClaimUsernameForm.tsx',
  'src/components/UsernameSheet.tsx',
  'src/components/ExploreParts.tsx',      // the sheet and sign-in prompt; Explore itself is batch D
  'src/components/gameUi.tsx',
  'src/components/ResultScreen.tsx',
  'src/components/ShareCard.tsx',
  'src/components/PatchNotesStrip.tsx',
  'src/components/FlagGridCard.tsx',
  'src/components/FlagNewsCard.tsx',
  'src/components/FlagBriefCard.tsx',
  'src/components/MakerSlides.tsx',
  'src/utils/flagGridDay.ts',
  'src/utils/patchNotes.ts',
  'src/profile/friends.ts',               // partly: friendHeadline; the friend buttons are batch D
  'src/ui/answers.ts',
  'src/i18n/report.ts',
  'src/components/GamePoster.tsx',        // the pie's labels and the stamps (per language, in the file)
  'src/utils/resultShare.ts',             // the share text's words; the link and ids never change
  'src/components/SideMenu.tsx',           // the ☰ menu (src/features.ts → SIDE_MENU_TEST)
  'src/ui/sideMenu.ts',
]

// Wave 2: each batch lists its converted files in its own block, so the
// batches merge without conflicts. Keep one file per line.

// Batch A (src/i18n/de/games-a.ts)
const BATCH_A = [
  'src/components/QuizScreen.tsx',          // the facts and tips come from src/i18n/de/facts.ts
  'src/components/ReverseQuizScreen.tsx',
  'src/components/FlagsScreen.tsx',
  'src/components/FlashcardsScreen.tsx',    // the Codex decks' cards are data, still English
  'src/components/HistoricalFlagScreen.tsx', // the flags' names and notes are data, still English
  'src/components/IdentityFlagScreen.tsx',  // the flags' names and notes are data, still English
  'src/components/ProvinceRouletteScreen.tsx',
  'src/components/SubdivisionStumperScreen.tsx',
  'src/components/subdivisionUi.tsx',
  'src/components/ChallengeScreen.tsx',
  'src/components/GauntletScreen.tsx',
  'src/components/FunFactScreen.tsx',       // the country facts come from src/i18n/de/facts.ts; the other sets are still English
  'src/components/WorldCupScreen.tsx',      // the team summaries are data, still English
  'src/components/CapitalQuizScreen.tsx',
  'src/components/CapitalMatchScreen.tsx',
  'src/components/GeoQuizScreen.tsx',
  'src/components/ContinentSortScreen.tsx',
  'src/components/StatClashScreen.tsx',
  'src/components/PrideRouletteScreen.tsx',
  'src/components/USCityFlagScreen.tsx',    // the cities' notes are data, still English
  'src/utils/subdivisionQuiz.ts',
]

// Batch B (src/i18n/de/games-b.ts)
const BATCH_B = [
  'src/components/SilhouetteScreen.tsx',
  'src/components/TheCropScreen.tsx',
  'src/components/ThePeelScreen.tsx',
  'src/components/TheComposerScreen.tsx',  // Tile Flipper; flags' distinguishing tips stay English (data/flags.ts)
  'src/components/BuildFlagScreen.tsx',
  'src/components/GeoPaintScreen.tsx',
  'src/components/SketchFlagScreen.tsx',
  'src/components/FlagOutlineScreen.tsx',  // the fun fact under the answer stays English (data/flags.ts)
  'src/components/CountryOutline.tsx',     // no text of its own
  'src/components/FrankenflagScreen.tsx',
  'src/components/FlagFusionScreen.tsx',
  'src/components/FlagBracketScreen.tsx',  // non-country flags keep their data names
  'src/components/TierListScreen.tsx',     // likewise
  'src/components/OddOneOutScreen.tsx',
  'src/components/ConfusablesScreen.tsx',  // Lookalikes; the tips stay English (data/flags.ts)
  'src/components/FlagDNAScreen.tsx',
  'src/components/FlagGridScreen.tsx',
  'src/components/SymbolHuntScreen.tsx',
  'src/components/FlagFamiliesScreen.tsx',
  'src/components/SpotErrorScreen.tsx',
  'src/utils/flagDna.ts',
  'src/utils/flagFusion.ts',
  'src/utils/flagGrid.ts',
  'src/utils/spotError.ts',
  'src/utils/tierList.ts',
  'src/utils/bracket.ts',
  'src/utils/flagHalves.ts',
  'src/utils/starPatterns.ts',
]

// Batch C (src/i18n/de/games-c.ts)
const BATCH_C = [
  'src/components/BorderMapScreen.tsx',
  'src/components/BorderChainScreen.tsx',
  'src/components/OddBorderOutScreen.tsx',
  'src/components/AtlasScreen.tsx',          // the hints and clues come from src/i18n/de/content.ts; map titles and credits stay as published
  'src/components/AtlasMapViewer.tsx',
  'src/components/LanguageQuizScreen.tsx',
  'src/components/SpokenHereScreen.tsx',     // the sources' names stay as published
  'src/components/WhoseArmsScreen.tsx',
  'src/components/RealOrBotScreen.tsx',
  'src/components/TwoTruthsScreen.tsx',
  'src/components/DeadOrAliveScreen.tsx',    // historical flags' names stay English
  'src/components/LineageScreen.tsx',        // the Codex's notes stay English
  'src/components/FlagTimelineScreen.tsx',   // the Codex's flag labels stay English
  'src/components/HigherLowerScreen.tsx',
  'src/components/DescribeItScreen.tsx',     // the tip line comes from src/i18n/de/facts.ts
  'src/components/FlagGachaScreen.tsx',      // fun facts come from src/i18n/de/facts.ts
  'src/components/FlagIdentifierScreen.tsx', // other flags' names, kinds and notes stay English
  'src/components/FlagNewsScreen.tsx',       // the stories come from src/i18n/de/content.ts; sources stay as published
  'src/components/ProgressMapScreen.tsx',
  'src/components/SubdivisionStatsScreen.tsx',
  'src/utils/languageQuiz.ts',
  'src/utils/lineage.ts',
  'src/utils/spokenHere.ts',
  'src/utils/whoseArms.ts',
  'src/utils/gacha.ts',
  'src/utils/flagIdentify.ts',
  'src/utils/atlasWhen.ts',
  'src/utils/nationCard.ts',                 // nationRoll.ts writes English words by design
]

// Batch D (src/i18n/de/games-d.ts)
const BATCH_D = [
  'src/components/FlagStudioScreen.tsx',
  'src/components/FlagStudioBrief.tsx',
  'src/components/FlagStudioTwins.tsx',
  'src/components/FlagStudioVariations.tsx',
  'src/components/RemixButton.tsx',
  'src/components/ExploreScreen.tsx',
  'src/components/ExplorePost.tsx',
  'src/components/ProfileEditor.tsx',
  'src/components/ProfileFlagsPicker.tsx',
  'src/components/ProfileScreen.tsx',
  'src/components/PlayerScreen.tsx',
  'src/components/Avatar.tsx',
  'src/components/Verified.tsx',
  'src/components/GiveGachaPulls.tsx',
  'src/components/FlagMapScreen.tsx',        // county and town names stay as the Census writes them
  'src/flagmap/names.ts',                     // the places' names, Flag Map's and the Codex's
  'src/flagmap/codexIndex.ts',                // Counties & Towns' flags in the Mega Codex (test site only)
  'src/flagmap/engine.ts',                   // nothing shown: the screen names the areas
  'src/utils/flagStudio.ts',
  'src/utils/flagVariations.ts',
  'src/utils/designBrief.ts',
  'src/utils/designBriefCheck.ts',
  'src/utils/designCheck.ts',
  'src/utils/codexRemix.ts',
  'src/account/explore.ts',
  'src/account/profiles.ts',
  'src/account/service.ts',
  'src/account/gifts.ts',
  'src/profile/text.ts',
  'src/profile/card.ts',
  'src/profile/saveCard.tsx',
  'src/profile/banners.ts',
]

// Batch E (src/i18n/de/games-e.ts)
const BATCH_E = [
  'src/components/FlagleScreen.tsx',
  'src/components/ConnectionsScreen.tsx',      // the puzzles stay English: tiles, group names, wordplay
  'src/components/ForgeryScreen.tsx',
  'src/utils/connections.ts',
  'src/utils/connectionsRules.ts',              // nothing shown
  'src/utils/connectionsTiles.ts',
  'src/components/AbroadGameScreen.tsx',
  'src/components/AbroadScreen.tsx',
  'src/components/CitiesAbroadScreen.tsx',
  'src/components/CountriesAbroadScreen.tsx',
  'src/components/NativeNamesScreen.tsx',
  'src/components/DemonymsScreen.tsx',          // the English words it asks for, and their notes, stay English
  'src/utils/abroad.ts',
  'src/utils/citiesAbroad.ts',
  'src/utils/countryNames.ts',
  'src/utils/demonyms.ts',
  'src/components/CodexCountry.tsx',            // the chrome; summaries, histories and notes are data, still English
  'src/components/CodexHistory.tsx',
  'src/components/CodexCities.tsx',
  'src/components/CodexArms.tsx',
  'src/components/CodexParts.tsx',              // the Codex's shared continent headers and flag bullets
  'src/components/CodexTowns.tsx',              // test site only (src/features.ts); places named as Flag Map names them (src/flagmap/names.ts)
  'src/components/MegaCodexScreen.tsx',
  'src/components/MegaFilters.tsx',             // the Mega Codex's filters (test site only, src/features.ts)
  'src/data/megaTags.ts',                       // the filters' tags: places, types, eras, design (msg())
  'src/data/megaThemes.ts',                     // the Mega Codex's history themes, marked with msg()
  'src/components/AchievementsScreen.tsx',
  'src/components/AchievementToast.tsx',
  'src/profile/achievements.ts',
  'src/data/achievements.ts',                   // names and how-to lines, marked with msg()
  'src/components/PatchNotesScreen.tsx',        // the changelog's own text stays English
  'src/components/SupporterScreen.tsx',
  'src/components/RestoreBackup.tsx',
  'src/components/AdBox.tsx',
  'src/components/AdSlot.tsx',                  // nothing shown
  'src/utils/backup.ts',                        // nothing shown
  'src/utils/supporterNav.ts',                  // nothing shown
]

// Poster Maker (src/i18n/de/posters.ts; test site only, src/features.ts)
const BATCH_POSTERS = [
  'src/components/PosterMakerScreen.tsx',
  'src/components/PosterPicker.tsx',
  'src/data/posterPresets.ts',                  // the presets' names, marked with msg()
  'src/utils/posterLayout.ts',                  // the backgrounds' names, the styles
  'src/utils/posterSort.ts',                    // the sorts, the kinds, the color names (msg())
]

// Daily Dig (src/i18n/de/dailydig.ts; test site only, src/features.ts)
const BATCH_DIG = [
  'src/components/DailyDigScreen.tsx',
  'src/dailydig/game.ts',
  'src/components/DailyDigRitual.tsx',          // its card in Today's Daily rituals
  'src/dailydig/text.ts',                       // the questions, answer notes and kinds of place, marked with msg()
]

const ALL_CONVERTED = [...CONVERTED, ...BATCH_A, ...BATCH_B, ...BATCH_C, ...BATCH_D, ...BATCH_E, ...BATCH_POSTERS, ...BATCH_DIG]

// ── Reading the keys out of the source ─────────────────────────────────────

const unescape = raw => raw.replace(/\\(.)/g, (_, c) => ({ n: '\n', t: '\t' })[c] ?? c)
const STR = q => `${q}((?:\\\\.|(?!${q})[^\\\\])*)${q}`
/** Every literal key in a source: t("…"), msg("…"), tr("…") and t(["one", "other"]). */
export function keysIn(source) {
  const keys = new Set()
  for (const q of ['"', "'"]) {
    for (const m of source.matchAll(new RegExp(`\\b(?:t|msg|tr)\\(\\s*${STR(q)}`, 'g'))) keys.add(unescape(m[1]))
    for (const m of source.matchAll(new RegExp(`\\b(?:t|tr)\\(\\s*\\[\\s*${STR(q)}\\s*,\\s*${STR(q)}\\s*\\]`, 'g'))) keys.add(unescape(m[2]))
  }
  return [...keys]
}

// Keys that reach t() from data rather than a literal: each needs German too.
const DATA_KEYS = [
  ...new Set(REGISTRY.flatMap(e => [e.title, e.subtitle, e.group])),
  // Poster Maker's entry, kept out of REGISTRY while its switch is off (src/features.ts)
  ...[(await src('ui/registry.ts')).POSTER_MAKER_ENTRY].flatMap(e => [e.title, e.subtitle]),
  // Daily Dig's entry, kept out of REGISTRY while its switch is off (src/features.ts)
  ...[(await src('ui/registry.ts')).DAILY_DIG_ENTRY].flatMap(e => [e.title, e.subtitle]),
  'Europe', 'Africa', 'Asia', 'Americas', 'Middle East', 'Oceania', 'Mid-East', 'World',
  // Flag Gacha's sets (utils/gacha.ts, data/gachaAlbums.ts), on Today's ritual card
  'US states', 'Canadian provinces and territories', 'Mexican states', 'Brazilian states', 'German states',
  'Spanish regions', 'Japanese prefectures', 'Australian states and territories',
  // The Codex's identity sections (data/codexCounts.ts)
  'Pride & LGBTQ+', 'Separatist & Autonomous', 'Civic & Ideological',
  // Passed as props and translated where they're shown
  'Change your username', 'Claim a username', 'Cancel', 'Not now', 'Pick a username',
  'Go', 'Continue', 'Done', 'right answer', 'wrong answer',
  'Globalio — Flags of the World: 37,000+ Flags, Organized',
  // Explorer ranks (ProfileView.tsx → RANKS)
  ...[...read('src/components/ProfileView.tsx').matchAll(/\{ min: \d+, title: "([^"]+)" \}/g)].map(m => m[1]),
  // Flag Studio's Daily Design Brief (data/designBriefs.ts; switched off,
  // src/features.ts): the themes, their flags' names and the rules
  // (utils/designBrief.ts → ruleText)
  ...BRIEFS.BRIEF_THEMES.flatMap(b => [b.title, b.name]),
  ...Object.values(BRIEFS.SYMBOL_RULES).flatMap(r => [r.text, r.where]),
  ...Object.values(BRIEFS.COLOUR_RULES),
  ...Object.values(BRIEFS.LAYOUT_INFO).map(l => l.text).filter(Boolean),
  // Flag Studio's other sizes (utils/flagFormats.ts), stars, star patterns,
  // symbols and blank layouts
  ...FLAG_FORMATS.flatMap(f => [f.name, f.note]),
  ...Object.values(STAR_SHAPES).map(s => s.name),
  ...PATTERNS.map(p => p.name),
  ...SYMBOLS.map(s => s.name),
  ...LAYOUTS.map(l => l.name),
  // The Codex galleries' region headings (data/codexGalleries.ts; CodexScreen → RegionHeader)
  'the Middle East', 'the Indian subcontinent', 'the Americas (indigenous)', 'the Americas (modern)',
  'multiethnic/multicultural states and regions', 'Europe & Caucasus', 'Predecessor & former states',
  'Global', 'Transcontinental', 'Global · Multi-sport', 'Global · Single sport', 'Cultural and linguistic',
  // A sign-in that came back failed (accounts.ts → SIGN_IN_ERROR, translated in AccountCard.tsx)
  ...[...read('src/accounts.ts').matchAll(/text: "([^"]+)"/g)].map(m => m[1]),
  // The UK nations' flags under their names (data/ukNations.ts, CodexCountry.tsx)
  ...(await src('data/ukNations.ts')).UK_NATIONS.map(n => n.emblem),
  // The example profile's bio (profile/demo.ts, translated in YouTab.tsx)
  (await src('profile/demo.ts')).demoProfile(0).player.bio,
  // What each former state was, in its Codex row (data/stateLines.ts; CodexParts → stateLine)
  ...await src('data/stateLines.ts').then(m => [...Object.values(m.EXTINCT_LINES), ...Object.values(m.HISTORICAL_LINES)].map(l => l[0])),
  // Each flag proposal's line (data/flagProposals.ts; CodexScreen → ProposalDetail)
  ...await src('data/flagProposals.ts').then(m => m.FLAG_PROPOSALS.map(x => x.note)),
  // Each Greek Life organization's line, and its flag in words or its colors (data/greekLife.ts; CodexScreen → GreekDetail)
  ...await src('data/greekLife.ts').then(m => m.GREEK_ORGS.flatMap(x => [x.note, x.flagText, x.colors].filter(Boolean))),
]

test('every t("…") in a converted file has a translation in every complete language', () => {
  assert.ok(COMPLETE.some(l => l.code === REF), 'German is the reference and must be complete')
  for (const l of COMPLETE) {
    const missing = []
    for (const f of ALL_CONVERTED) {
      for (const k of keysIn(read(f))) if (!(k in PACKS[l.code].messages)) missing.push(`${f}: ${k}`)
    }
    assert.deepEqual(missing, [], `${l.code}: add these to src/i18n/${l.code}.ts (or the batch file in src/i18n/${l.code}/)`)
  }
})

test('every game title, subtitle, shelf, region, rank and Flag Studio data key is translated (brand names map to themselves)', () => {
  for (const l of COMPLETE) assert.deepEqual(DATA_KEYS.filter(k => !(k in PACKS[l.code].messages)), [], l.code)
})

test('the key reader finds plain, plural and quoted keys, and nothing else', () => {
  const s = `t("A {n}") + msg('B') + tr("C \\"q\\"", {}) + t(["{n} day", "{n} days"], { n }) + split("x") + format(t) + const t = 1`
  assert.deepEqual(keysIn(s).sort(), ['A {n}', 'B', 'C "q"', '{n} days'].sort())
})

// A placeholder may ask for another form of its value ("{country:gen}", Polish): it's the same placeholder.
const holes = s => [...s.matchAll(/\{(\w+)(?::[a-z]+)?\}/g)].map(m => m[1]).sort().join(',')

test('placeholders match between the English and every form, in every language', () => {
  const bad = []
  for (const l of TRANSLATED) {
    for (const [k, v] of Object.entries(PACKS[l.code].messages)) {
      // A singular may leave the number out ("Letzter Tag" for "Last {n} days").
      const forms = typeof v === 'string' ? [[v, false]] : Object.entries(v).map(([cat, f]) => [f, cat === 'one' || cat === 'zero'])
      for (const [form, may] of forms) {
        const want = may ? holes(k).split(',').filter(h => h !== 'n').join(',') : holes(k)
        if (holes(form) !== holes(k) && !(may && holes(form) === want)) bad.push(`${l.code}: ${k} → ${form}`)
      }
      if (typeof v !== 'string') assert.ok(v.other, `${l.code}: ${k}: plural forms need "other"`)
    }
  }
  assert.deepEqual(bad, [])
})

test('no entry is empty, in any language', () => {
  for (const l of TRANSLATED) {
    for (const [k, v] of Object.entries(PACKS[l.code].messages)) {
      const forms = typeof v === 'string' ? [v] : Object.values(v)
      for (const form of forms) assert.ok(form.trim(), `${l.code}: ${k} is empty`)
    }
  }
})

test('no part redefines one of its language\'s shell keys (<code>.ts)', async () => {
  // A part loads after the shell and would silently change it: reuse the
  // shell's key instead, or change the wording in the shell.
  for (const l of TRANSLATED) {
    const { shellMessages } = await src(`i18n/${l.code}.ts`)
    const again = []
    for (const [f, part] of PARTS[l.code].slice(1))
      for (const k of Object.keys(part.messages ?? {})) if (Object.hasOwn(shellMessages, k)) again.push(`${f}: "${k}"`)
    assert.deepEqual(again, [], `${l.code}: these keys are already in ${l.code}.ts: delete them from the part`)
  }
})

test('within a language, a key in more than one file has the same translation in each', () => {
  for (const l of TRANSLATED) {
    const seen = new Map()
    const differ = []
    for (const [f, part] of PARTS[l.code]) {
      for (const [k, v] of Object.entries(part.messages ?? {})) {
        const before = seen.get(k)
        if (before && JSON.stringify(before[1]) !== JSON.stringify(v)) differ.push(`"${k}": ${before[0]} ${JSON.stringify(before[1])} ≠ ${f} ${JSON.stringify(v)}`)
        if (!before) seen.set(k, [f, v])
      }
    }
    assert.deepEqual(differ, [], `${l.code}: pick the better wording and use it in every file`)
  }
})

test('every part is merged: the core (<code>.ts) has the shell, places and games; the data chunk (<code>-data.ts) the facts and content', () => {
  const DATA = ['facts.ts', 'content.ts']
  for (const l of TRANSLATED) {
    const core = read(`src/i18n/${l.code}.ts`)
    const data = read(`src/i18n/${l.code}-data.ts`)
    for (const [f] of PARTS[l.code].slice(1)) {
      const name = partName(l.code, f).replace(/\.ts$/, '')
      const imported = new RegExp(`from "\\./${l.code}/${name}"`)
      if (DATA.includes(`${name}.ts`)) {
        assert.match(data, imported, `${f} is merged in ${l.code}-data.ts`)
        assert.doesNotMatch(core, imported, `${f} stays out of the core chunk`)
      } else {
        assert.match(core, imported, `${f} is merged in ${l.code}.ts`)
        assert.doesNotMatch(data, imported, `${f} belongs to the core`)
      }
    }
  }
})

// Names that reach t() from data, read from the files the screens read: the
// states, provinces and regions (data/challenges.ts; regionName() also tries
// "<name> (region)") and their groups, the cities (data/cities.ts, Abroad's
// data/citiesAbroad.ts, data/usCityFlags.ts; cityName() also tries "<name> (city)"), the
// capitals, and the languages (data/languages.ts, data/languageShares.ts:
// names, "<name> (language)", groups and families).
// German keeps most of them as English writes them (Berlin, Swahili), so it
// has no key for them; another language may add these keys to a part beyond
// German's (Berlin → Berlín, Swahili → Suajili), and nothing else.
const { CHALLENGE_CONTINENTS } = await src('data/challenges.ts')
const { SUB_FLAGS } = await src('data/subdivisions.ts')
const { CITIES } = await src('data/cities.ts')
const { CAPITALS } = await src('data/capitals.ts')
const { ABROAD_CITIES } = await src('data/citiesAbroad.ts')
const LANGUAGE_DATA = await src('data/languages.ts')
const SHARES = await src('data/languageShares.ts')
const REGION_NAMES = [
  ...CHALLENGE_CONTINENTS.flatMap(c => c.countries.flatMap(co => co.subRegions.flatMap(r => [r.name, r.group]))),
  ...SUB_FLAGS.map(s => s.name),
].filter(Boolean)
const CITY_NAMES = [...Object.values(CITIES).flat(), ...Object.values(ABROAD_CITIES).map(c => c.city), ...(await src('data/usCityFlags.ts')).US_CITY_FLAGS.map(c => c.name)]
const LANGUAGE_NAMES = [
  ...LANGUAGE_DATA.LANGUAGES.map(l => l.name),
  ...SHARES.LANGUAGE_SHARES.flatMap(s => [...s.slices, ...s.full].map(sl => sl.name)),
]
export const DATA_NAMES = new Set([
  ...REGION_NAMES, ...REGION_NAMES.map(n => `${n} (region)`),
  ...CITY_NAMES, ...CITY_NAMES.map(n => `${n} (city)`), ...CAPITALS.map(c => c.capital),
  ...LANGUAGE_NAMES, ...LANGUAGE_NAMES.map(n => `${n} (language)`),
  ...Object.values(SHARES.LANGUAGE_GROUPS).flatMap(g => [g.name, g.family]),
  ...SHARES.LANGUAGE_SHARES.flatMap(s => [...s.slices, ...s.full].flatMap(sl => sl.family.split(' · '))),
].filter(Boolean))

test('completeness: a started part has exactly the keys (and screens) of its German counterpart; only a hidden language may leave parts unstarted', () => {
  const refNames = PARTS[REF].map(([f]) => partName(REF, f))
  for (const l of TRANSLATED.filter(x => x.code !== REF)) {
    const names = PARTS[l.code].map(([f]) => partName(l.code, f))
    assert.deepEqual(names, refNames, `${l.code}: the same files as German (src/i18n/${l.code}.ts and src/i18n/${l.code}/)`)
    const unstarted = []
    for (const [f, ref] of PARTS[REF]) {
      const name = partName(REF, f)
      const [g, part] = PARTS[l.code].find(([x]) => partName(l.code, x) === name)
      if (!hasMessages(ref)) continue // places: names, not messages (checked below)
      if (!hasMessages(part)) { unstarted.push(g); continue }
      const want = Object.keys(ref.messages)
      const have = Object.keys(part.messages)
      // Names from the data are optional both ways: a language lists one only where its name
      // differs from the English, so German's names aren't required of every other language.
      const missing = want.filter(k => !DATA_NAMES.has(k) && !Object.hasOwn(part.messages, k))
      const beyond = have.filter(k => !Object.hasOwn(ref.messages, k))
      const extra = beyond.filter(k => !DATA_NAMES.has(k))
      assert.deepEqual(missing, [], `${g}: started, so it needs every key ${f} has`)
      assert.deepEqual(extra, [], `${g}: keys German doesn't have (${f}); add them there first (only names from the data may go beyond German's)`)
      assert.deepEqual(beyond.filter(k => part.messages[k] === k), [], `${g}: a name written as in English needs no entry`)
      assert.deepEqual([...(part.screens ?? [])].sort(), [...(ref.screens ?? [])].sort(), `${g}: the same screens as ${f}`)
    }
    if (!l.hidden) assert.deepEqual(unstarted, [], `${l.code} is offered (not hidden), so every part must be translated`)
  }
  // German, the reference, is complete; a language that isn't hidden is too.
  for (const l of TRANSLATED) if (!l.hidden) assert.ok(complete(l.code), `${l.code} is offered but incomplete`)
})

// ── t() ────────────────────────────────────────────────────────────────────

/** Run `fn` with the browser reporting `languages` (navigator.languages). */
function withBrowser(languages, fn) {
  const real = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  Object.defineProperty(globalThis, 'navigator', { value: { languages, language: languages[0] }, configurable: true })
  try { return fn() } finally { if (real) Object.defineProperty(globalThis, 'navigator', real); else delete globalThis.navigator }
}

test('t(): English is the key, the language\'s entry otherwise, a missing one falls back to English', () => {
  I.usePack('en', null)
  assert.equal(I.t('Settings'), 'Settings')
  assert.equal(I.t('{n} games await', { n: 59 }), '59 games await')
  assert.equal(I.t(['{n} game', '{n} games'], { n: 1 }), '1 game')
  assert.equal(I.t(['{n} game', '{n} games'], { n: 3 }), '3 games')
  assert.equal(I.t('Hi {name}'), 'Hi {name}', 'a placeholder with no value stays')
  assert.equal(I.t('{n} of {total}', { n: 0, total: 43 }), '0 of 43', 'zero is a value')
  withBrowser(['en-US'], () => {
    I.usePack('de', DE)
    assert.equal(I.lang(), 'de')
    assert.equal(I.t('Settings'), 'Einstellungen')
    assert.equal(I.t('{n} games await', { n: 59 }), '59 Spiele warten')
    assert.equal(I.t('{n}-day streak', { n: 1 }), '1 Tag in Folge')
    assert.equal(I.t('{n}-day streak', { n: 4 }), '4 Tage in Folge')
    assert.equal(I.t('{n} of {total}', { n: 0, total: 43 }), '0 von 43')
    assert.equal(I.t('A sentence nobody translated'), 'A sentence nobody translated', 'never blank, never a key id')
    assert.equal(I.localDate('2026-12-01'), '1. Dezember 2026')
    assert.equal(I.localMonthYear('November 2026'), 'November 2026')
    assert.equal(I.englishOnly('connections'), true, 'its own screen is still English (the hook for a badge)')
    assert.equal(I.englishOnly('flagle'), false, 'a translated screen (batch E)')
    I.usePack('es', PACKS.es)
    assert.equal(I.lang(), 'es')
    assert.equal(I.t('Settings'), 'Ajustes')
    assert.equal(I.t('{n} games await', { n: 1 }), '1 juego te espera')
    assert.equal(I.t('{n} games await', { n: 59 }), '59 juegos te esperan')
    assert.equal(I.t('{n}-day streak', { n: 1 }), '1 día seguido')
    assert.equal(I.t('{n}-day streak', { n: 4 }), '4 días seguidos')
    assert.equal(I.t('A sentence nobody translated'), 'A sentence nobody translated')
    assert.equal(I.localDate('2026-12-01'), '1 de diciembre de 2026')
    assert.equal(I.localMonthYear('November 2026'), 'noviembre de 2026')
    for (const l of TRANSLATED) {
      I.usePack(l.code, PACKS[l.code])
      for (const id of ['flagle', 'connections', 'flagstudio']) assert.equal(I.englishOnly(id), !PACKS[l.code].screens.includes(id), `${l.code} ${id}`)
    }
  })
  I.usePack('en', null)
  assert.equal(I.localDate('2026-12-01'), 'December 1, 2026')
  assert.equal(I.englishOnly('connections'), false)
})

test('every dictionary loads lazily in two chunks: English players download none of it', () => {
  for (const l of TRANSLATED) {
    const langs = read('src/i18n/languages.ts')
    assert.match(langs, new RegExp(`load: \\(\\) => import\\("\\./${l.code}"\\), loadData: \\(\\) => import\\("\\./${l.code}-data"\\)`), l.code)
    for (const f of ['src/main.tsx', 'src/App.tsx', 'src/i18n/index.ts', 'src/i18n/languages.ts', 'src/i18n/places.ts', 'src/i18n/detect.ts', 'src/i18n/hint.ts', 'src/i18n/zones.ts', 'src/i18n/react.tsx', 'src/i18n/countryCase.ts', 'src/i18n/grammar.ts']) {
      assert.doesNotMatch(read(f), new RegExp(`^import[^;]*from ["']\\.\\.?/(i18n/)?${l.code}(-data)?["']`, 'm'), `${f} imports ${l.code} statically`)
    }
    // The core never pulls in the data parts (they're the other chunk).
    assert.doesNotMatch(read(`src/i18n/${l.code}.ts`), /from "\.\/[a-z]+\/(facts|content)"|-data"/, `${l.code}.ts`)
  }
  // packs.ts (the full merge) is for the tests and the build only.
  for (const f of fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter(f => /\.tsx?$/.test(f)))
    if (!f.endsWith('packs.ts')) assert.doesNotMatch(read(path.join('src', f)), /from ["'][./]*(i18n\/)?packs["']/, f)
  // The core loads before the first render, so there's no flash of English;
  // the data parts right after it, started by the App root.
  // (Alongside it, a save lost from localStorage comes back from IndexedDB: utils/deviceBackup.ts.)
  assert.match(read('src/main.tsx'), /Promise\.allSettled\(\[initI18n\(\), restoreDeviceBackup\(\)\]\)\.finally\(\(\) => \{\s*createRoot/)
  assert.match(read('src/App.tsx'), /export default function App\(\) \{[^}]*useLanguageData\(\)/)
})

test('the data parts arrive after the first render: English until then, then merged, and the app hears once', async () => {
  const core = (await src('i18n/de.ts')).default
  const at = FLAGS.find(f => f.code === 'AT')
  const overview = Object.keys(DE.messages).find(k => k.startsWith('Austria is a landlocked'))
  assert.ok(overview, 'a Codex overview in de/content.ts')
  assert.ok(!(at.funFact in core.messages) && !(overview in core.messages), 'the core leaves the data parts out')
  I.usePack('de', core)
  assert.equal(I.t(at.funFact), at.funFact, 'English for that moment')
  assert.equal(I.t('Settings'), 'Einstellungen', 'the core is there from the start')
  let heard = 0
  const stop = I.onLanguageData(() => heard++)
  const before = I.languageDataVersion()
  try {
    await Promise.all([I.loadLanguageData(), I.loadLanguageData()])
    await I.loadLanguageData()
    assert.equal(heard, 1, 'one re-render, however often it is asked')
    assert.equal(I.languageDataVersion(), before + 1)
    assert.match(I.t(at.funFact), /Akkon/)
    assert.equal(I.t(overview), DE.messages[overview])
    assert.equal(I.t('Settings'), 'Einstellungen')
    assert.deepEqual(I.currentPack().screens, core.screens)
  } finally {
    stop()
    I.usePack('en', null)
  }
  // English loads nothing and tells nobody.
  await I.loadLanguageData()
  assert.equal(I.languageDataVersion(), before + 1)
  // Every translated language's data parts are a pack of messages only.
  for (const l of TRANSLATED) {
    const data = (await l.loadData()).default
    assert.deepEqual(data.screens, [], l.code)
    assert.deepEqual(Object.keys(data.countryNames), [], l.code)
  }
})

test('numbers and dates follow the player\'s region when it speaks the language in use, else the language', () => {
  // Pure: the browser's own regional tag for the language, a UN M.49 area too.
  assert.equal(regionalLocale('es', ['es-MX', 'en']), 'es-MX')
  assert.equal(regionalLocale('es', ['en-US', 'es-AR']), 'es-AR', 'the first tag in the language')
  assert.equal(regionalLocale('es', ['es-419']), 'es-419', 'Latin America writes 5,000 too')
  assert.equal(regionalLocale('es', ['es']), 'es')
  assert.equal(regionalLocale('es', ['en-US']), 'es', 'another language\'s region says nothing')
  assert.equal(regionalLocale('de', ['de-CH', 'fr-CH']), 'de-CH')
  assert.equal(regionalLocale('de', ['de_at']), 'de-AT')
  assert.equal(regionalLocale('de', ['de-Latn-AT']), 'de-AT', 'a script before the region')
  assert.equal(regionalLocale('de', ['de-XA']), 'de', 'a test locale is no region')
  assert.equal(regionalLocale('de', ['de-u-nu-arab']), 'de', 'an extension is no region')
  assert.equal(regionalLocale('es', null), 'es')
  const shown = (browser, code, f) => withBrowser(browser, () => { I.usePack(code, PACKS[code]); try { return f() } finally { I.usePack('en', null) } })
  // Spanish: Mexico and Latin America group thousands with a comma; Spain
  // (and plain "es") leaves four digits alone and uses a dot from five.
  assert.equal(shown(['es-MX'], 'es', () => I.num(5000)), '5,000')
  assert.equal(shown(['es-419'], 'es', () => I.num(5000)), '5,000')
  assert.equal(shown(['es-ES'], 'es', () => I.num(5000)), '5000')
  assert.equal(shown(['es-ES'], 'es', () => I.num(50000)), '50.000')
  assert.equal(shown(['en-US'], 'es', () => I.num(50000)), '50.000', 'no Spanish region: the language')
  assert.equal(shown(['es-MX'], 'es', () => I.locale()), 'es-MX')
  assert.equal(shown(['es-MX'], 'es', () => I.localDate('2026-12-01')), '1 de diciembre de 2026')
  // German: Austria and Switzerland write their own.
  assert.equal(shown(['de-DE'], 'de', () => I.num(5000)), '5.000')
  assert.equal(shown(['de-CH'], 'de', () => I.num(5000)), (5000).toLocaleString('de-CH'))
  assert.notEqual(shown(['de-CH'], 'de', () => I.num(5000)), '5.000')
  assert.equal(shown(['de-AT'], 'de', () => I.num(5000)), (5000).toLocaleString('de-AT'))
  assert.equal(shown(['en-GB', 'de-AT'], 'de', () => I.locale()), 'de-AT')
  assert.equal(shown(['en-US'], 'de', () => I.localDate('2026-12-01')), '1. Dezember 2026')
  // English keeps its own house style, whatever the region.
  withBrowser(['en-IN'], () => {
    I.usePack('en', null)
    assert.equal(I.locale(), 'en')
    assert.equal(I.num(100000), '100,000')
  })
  // The screens ask for locale(), not lang(), wherever they write a date or number.
  const offenders = []
  for (const f of fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter(f => /\.tsx?$/.test(f))) {
    const code = read(path.join('src', f))
    if (/(?:toLocale(?:Date|Time)?String|Intl\.(?:DateTimeFormat|NumberFormat))\((?:[^;\n]*?[:?]\s*)?lang\(\)\s*[,)]/.test(code)) offenders.push(f)
  }
  assert.deepEqual(offenders, [], 'use locale() from src/i18n for dates and numbers')
})

test('Spanish grammar after filling: "de el" and "a el" contract, a capitalised article doesn\'t', async () => {
  const { contractSpanish, AFTER_FILL } = await src('i18n/grammar.ts')
  assert.equal(contractSpanish('la bandera de el Reino Unido'), 'la bandera del Reino Unido')
  assert.equal(contractSpanish('limita a el norte'), 'limita al norte')
  assert.equal(contractSpanish('De el Líbano a el Perú'), 'Del Líbano al Perú')
  assert.equal(contractSpanish('la bandera de El Salvador'), 'la bandera de El Salvador', 'the article that is part of a name')
  assert.equal(contractSpanish('de él y de ella'), 'de él y de ella', 'the pronoun')
  assert.equal(contractSpanish('desde el mar, para el Reino'), 'desde el mar, para el Reino', 'whole words only')
  assert.deepEqual(Object.keys(AFTER_FILL), ['es', 'pt', 'fr', 'it', 'pl'])
  // In t(): only once placeholders are filled, only in Spanish.
  const { nameIn, caseOf } = await src('i18n/countryCase.ts')
  I.usePack('es', { ...PACKS.es, messages: { ...PACKS.es.messages, 'Flag of {country} (test)': 'Bandera de {country}' } })
  try {
    const gb = FLAGS.find(f => f.code === 'GB'), fr = FLAGS.find(f => f.code === 'FR'), nl = FLAGS.find(f => f.code === 'NL'), sv = FLAGS.find(f => f.code === 'SV')
    assert.equal(nameIn('GB', gb.name, 'dat'), 'el Reino Unido', 'Spanish has one form, whatever the German case')
    assert.equal(caseOf(nl, 'nom', true), 'Los Países Bajos')
    assert.equal(caseOf(fr, 'acc'), 'Francia', 'most names take no article')
    assert.equal(caseOf(sv, 'acc'), 'El Salvador')
    assert.equal(I.t('Flag of {country} (test)', { country: caseOf(gb, 'dat') }), 'Bandera del Reino Unido')
    assert.equal(I.t('Flag of {country} (test)', { country: caseOf(fr, 'dat') }), 'Bandera de Francia')
    assert.equal(I.t('Flag of {country} (test)', { country: caseOf(sv, 'dat') }), 'Bandera de El Salvador')
    I.usePack('de', DE)
    assert.equal(nameIn('GB', gb.name, 'dat'), 'dem Vereinigten Königreich', 'German keeps its cases')
    assert.equal(caseOf(FLAGS.find(f => f.code === 'CH'), 'acc', true), 'Die Schweiz')
    I.usePack('en', null)
    assert.equal(nameIn('GB', gb.name, 'dat'), 'United Kingdom')
  } finally {
    I.usePack('en', null)
  }
  // Each language's article names name the country as the language shows it.
  const { ARTICLE_NAMES } = await src('i18n/countryCase.ts')
  for (const [code, table] of Object.entries(ARTICLE_NAMES)) {
    I.usePack(code, PACKS[code])
    for (const [iso, e] of Object.entries(table)) assert.equal(P.countryName(iso, FLAGS.find(f => f.code === iso).name), e.name, `${code} ${iso}`)
  }
  I.usePack('en', null)
})

// ── Picking the language ───────────────────────────────────────────────────

test('detection: the browser languages pick German, never the country; a saved choice wins', () => {
  const S = ['en', 'de']
  assert.deepEqual(detectLanguage(null, ['de-AT', 'en'], S), { lang: 'de', auto: true })
  assert.deepEqual(detectLanguage(null, ['de-CH'], S), { lang: 'de', auto: true })
  assert.deepEqual(detectLanguage(null, ['de'], S), { lang: 'de', auto: true })
  assert.deepEqual(detectLanguage(null, ['en-US', 'de-DE'], S), { lang: 'en', auto: true })
  assert.deepEqual(detectLanguage(null, ['fr-FR'], S), { lang: 'en', auto: true }, 'French gets English')
  assert.deepEqual(detectLanguage(null, ['fr-FR', 'de-DE'], S), { lang: 'de', auto: true }, 'a French browser that also reads German')
  assert.deepEqual(detectLanguage(null, [], S), { lang: 'en', auto: true })
  assert.deepEqual(detectLanguage('en', ['de-AT'], S), { lang: 'en', auto: false }, 'a saved English beats a German browser')
  assert.deepEqual(detectLanguage('de', ['en-US'], S), { lang: 'de', auto: false }, 'a saved German beats an English browser')
  assert.deepEqual(detectLanguage('xx', ['de-AT'], S), { lang: 'de', auto: true }, 'a saved language we no longer speak is ignored')
  assert.equal(baseCode('DE_at'), 'de')
  assert.equal(LANGUAGE_KEY, 'globalio_language')
})

test('Spanish is offered: the browser picks it, and the picker, the nudge, the footer and the About page list it', () => {
  const offered = offeredLanguages().map(l => l.code)
  assert.deepEqual(offered, ['en', 'de', 'es', 'pt', 'fr', 'it', 'pl'])
  assert.deepEqual({ ...LANGUAGES.find(l => l.code === 'es'), load: undefined, loadData: undefined, offer: undefined },
    { code: 'es', name: 'Español', flag: 'es', load: undefined, loadData: undefined, offer: undefined })
  // A Spanish browser opens in Spanish, with its region's flag.
  assert.deepEqual(detectLanguage(null, ['es-MX', 'en'], offered), { lang: 'es', auto: true })
  assert.deepEqual(detectLanguage(null, ['es-ES', 'de'], offered), { lang: 'es', auto: true })
  assert.deepEqual(detectLanguage(null, ['en-US', 'es-MX'], offered), { lang: 'en', auto: true }, 'the first language the browser lists wins')
  const es = LANGUAGES.find(l => l.code === 'es')
  assert.equal(flagFor('es', es.flag, ['es-MX']), 'mx')
  assert.equal(flagFor('es', es.flag, ['es-ES']), 'es')
  // An English browser in Mexico City's time zone is nudged towards it.
  assert.deepEqual(H.decideLanguage(null, ['en-US'], 'America/Mexico_City', offered), { lang: 'en', auto: true, nudge: 'es' })
  assert.deepEqual(H.decideLanguage(null, ['en-US', 'es-MX'], 'Europe/London', offered), { lang: 'en', auto: true, nudge: 'es' })
  // In the picker and the sheet from any language; ?lang=es still opens it.
  for (const now of ['en', 'de', 'es', 'pt', 'fr', 'it', 'pl']) assert.deepEqual(pickerLanguages(now).map(l => l.code), ['en', 'de', 'es', 'pt', 'fr', 'it', 'pl'], now)
  assert.deepEqual(langFromQuery('?lang=es&play=flagle', LANGUAGES.map(l => l.code)), { code: 'es', search: '?play=flagle' })
  assert.deepEqual(detectLanguage('es', ['en-US'], offered), { lang: 'es', auto: false })
})

test('a hidden language is never picked or offered, but a ?lang= link (a saved choice) opens it', () => {
  // No language is hidden now: Spanish, Portuguese, French, Italian and
  // Polish each were while they were translated. French stands in to show the rule.
  assert.deepEqual(LANGUAGES.filter(l => l.hidden).map(l => l.code), [])
  const offered = offeredLanguages().map(l => l.code).filter(c => c !== 'fr')
  const hidden = ['fr']
  // The browser never picks it ...
  assert.deepEqual(detectLanguage(null, ['fr-FR', 'en'], offered, hidden), { lang: 'en', auto: true })
  assert.deepEqual(detectLanguage(null, ['fr-CA', 'es'], offered, hidden), { lang: 'es', auto: true })
  // ... a saved choice (a ?lang=fr link saves one) opens it.
  assert.deepEqual(detectLanguage('fr', ['en-US'], offered, hidden), { lang: 'fr', auto: false })
  assert.deepEqual(detectLanguage('fr', ['en-US'], offered), { lang: 'en', auto: true }, 'not a language we speak without the hidden list')
  assert.deepEqual(langFromQuery('?lang=fr&play=flagle', [...LANGUAGES.map(l => l.code), 'fr']), { code: 'fr', search: '?play=flagle' })
  // initI18n reads links against every language, the browser against the offered ones.
  const init = read('src/i18n/index.ts')
  const body = init.slice(init.indexOf('export async function initI18n'), init.indexOf('// ── The data parts'))
  assert.match(body, /const codes = LANGUAGES\.map\(l => l\.code\)/)
  assert.match(body, /detectLanguage\(linked \?\? read\(LANGUAGE_KEY\), browserLanguages\(\), offered, hidden\)/)
  // Never in the picker, the sheet or the nudge; shown as the current language once chosen.
  assert.match(read('src/i18n/languages.ts'), /export const pickerLanguages = \(current: string\): Language\[\] => LANGUAGES\.filter\(l => !l\.hidden \|\| l\.code === current\)/)
  assert.match(read('src/i18n/languages.ts'), /export const offeredLanguages = \(\): Language\[\] => LANGUAGES\.filter\(l => !l\.hidden\)/)
  assert.match(read('src/components/LanguagePicker.tsx'), /pickerLanguages\(now\)\.map/)
  assert.doesNotMatch(read('src/components/LanguagePicker.tsx'), /\{LANGUAGES\.map/)
  assert.match(read('src/i18n/hint.ts'), /const offered = offeredLanguages\(\)/)
  assert.deepEqual(H.decideLanguage(null, ['en-US', 'fr-FR'], 'Europe/Paris', offered, hidden), { lang: 'en', auto: true, nudge: null }, 'no nudge, not even by time zone')
  assert.deepEqual(H.decideLanguage('fr', ['en-US'], 'America/New_York', offered, hidden), { lang: 'fr', auto: false, nudge: null })
  // The content pages' footer and About page leave it out (scripts/prerender.mjs).
  const about = read('scripts/prerender.mjs')
  assert.match(about, /const OFFERED = LANGUAGES\.filter\(l => !l\.hidden\)/)
  assert.match(about, /return OFFERED\.map\(l => `<a href="\/\?lang=/)
})

test('the language choice stays on this device: not synced to the account, kept in a backup', async () => {
  const { isGameKey } = await src('utils/snapshot.ts')
  const { ruleFor } = await src('utils/mergeProgress.ts')
  for (const k of [LANGUAGE_KEY, LANGUAGE_NOTE_KEY, LANGUAGE_OFFER_KEY, LANGUAGE_SHEET_KEY]) {
    assert.ok(k.startsWith('globalio_language'), k)
    assert.equal(isGameKey(k), false, k)
    assert.equal(ruleFor(k)?.rule, 'device', k)
  }
  assert.equal(isGameKey('globalio_onboarded'), true, 'other settings still sync')
  // Detection reads only the browser's languages: no IP lookup, nothing sent,
  // and never the time zone, so the time zone can't pick the language.
  const code = ['src/i18n/index.ts', 'src/i18n/detect.ts'].map(read).join('\n')
  assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|ipapi|geoip|timeZone/i)
  // The nudge (hint.ts) reads the time zone on the device, and sends nothing.
  const hint = ['src/i18n/hint.ts', 'src/i18n/zones.ts'].map(read).join('\n')
  assert.match(hint, /Intl\.DateTimeFormat\(\)\.resolvedOptions\(\)\.timeZone/)
  assert.doesNotMatch(hint, /fetch\(|XMLHttpRequest|sendBeacon|ipapi|geoip/i)
})

// ── The flag beside a language ─────────────────────────────────────────────

test('the flag follows the region in the browser\'s languages: de-AT → Austria, else the language\'s own', () => {
  assert.equal(regionFor('de', ['de-AT', 'en']), 'at')
  assert.equal(regionFor('de', ['de_CH']), 'ch')
  assert.equal(regionFor('de', ['de', 'de-LI']), 'li', 'the first tag in the language that names a region')
  assert.equal(regionFor('en', ['de-AT', 'en-GB']), 'gb')
  assert.equal(regionFor('zh', ['zh-Hant-TW']), 'tw', 'a script before the region')
  assert.equal(regionFor('de', ['de-Latn-AT']), 'at')
  assert.equal(regionFor('en', ['EN-ca']), 'ca')
  assert.equal(regionFor('es', ['es-419']), null, 'Latin America is no country')
  assert.equal(regionFor('en', ['en-001']), null, 'nor is the world')
  assert.equal(regionFor('en', ['en-XA', 'en-ZZ']), null, 'test locales and placeholders')
  assert.equal(regionFor('de', ['de-u-co-phonebk']), null, 'an extension is no region')
  assert.equal(regionFor('en', ['en-x-ab']), null)
  assert.equal(regionFor('de', ['de']), null)
  assert.equal(regionFor('de', ['en-US']), null, 'another language\'s region doesn\'t count')
  assert.equal(regionFor('de', null), null)
  const flag = (code, browser) => flagFor(code, LANGUAGES.find(l => l.code === code).flag, browser)
  for (const [code, browser, want] of [
    ['de', ['de-AT'], 'at'], ['de', ['de-CH', 'fr-CH'], 'ch'], ['de', ['de-DE'], 'de'], ['de', ['de'], 'de'], ['de', ['en-US'], 'de'],
    ['en', ['en-GB'], 'gb'], ['en', ['en-CA'], 'ca'], ['en', ['en-AU'], 'au'], ['en', ['en-NZ'], 'nz'], ['en', ['en-IE'], 'ie'],
    ['en', ['en-US'], 'us'], ['en', ['en'], 'us'], ['en', ['de-AT'], 'us'], ['en', [], 'us'],
    ['es', ['es-MX'], 'mx'], ['es', ['es-AR', 'en'], 'ar'], ['es', ['es-CO'], 'co'], ['es', ['es-US'], 'us'], ['es', ['es-ES'], 'es'],
    ['es', ['es-419'], 'es'], ['es', ['es'], 'es'], ['es', ['en-GB'], 'es'],
  ]) assert.equal(flag(code, browser), want, `${code} with ${browser}`)
})

test('languageFlag() reads navigator.languages, and every language\'s own flag exists', () => {
  const real = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  try {
    Object.defineProperty(globalThis, 'navigator', { value: { languages: ['de-AT', 'en-GB'], language: 'de-AT' }, configurable: true })
    assert.equal(I.languageFlag('de'), 'at')
    assert.equal(I.languageFlag('en'), 'gb')
    Object.defineProperty(globalThis, 'navigator', { value: { languages: ['en-US'], language: 'en-US' }, configurable: true })
    assert.equal(I.languageFlag('de'), 'de')
    assert.equal(I.languageFlag('en'), 'us')
  } finally {
    if (real) Object.defineProperty(globalThis, 'navigator', real)
  }
  for (const l of LANGUAGES) assert.ok(fs.existsSync(path.join(ROOT, 'public/flags', `${l.flag}.svg`)), `${l.code}: public/flags/${l.flag}.svg`)
})

// ── ?lang= links ───────────────────────────────────────────────────────────

test('?lang= picks a language we speak, drops the parameter and keeps the rest of the address', () => {
  const S = ['en', 'de']
  const q = search => langFromQuery(search, S)
  assert.deepEqual(q('?lang=de'), { code: 'de', search: '' })
  assert.deepEqual(q('?lang=en'), { code: 'en', search: '' })
  assert.deepEqual(q('?lang=DE'), { code: 'de', search: '' }, 'any case')
  assert.deepEqual(q('?lang=de-AT'), { code: 'de', search: '' }, 'a regional tag counts as its language')
  assert.deepEqual(q('?play=flagle&lang=de'), { code: 'de', search: '?play=flagle' })
  assert.deepEqual(q('?lang=de&play=flagstudio&design=abc'), { code: 'de', search: '?play=flagstudio&design=abc' })
  assert.deepEqual(q('?design=a%2Cb~c&lang=de&u=x'), { code: 'de', search: '?design=a%2Cb~c&u=x' }, 'the others stay exactly as written')
  assert.deepEqual(q('?lang=xx'), { code: null, search: '' }, 'an unknown code is ignored, and dropped')
  assert.deepEqual(q('?lang=&play=flagle'), { code: null, search: '?play=flagle' })
  assert.deepEqual(q('?lang'), { code: null, search: '' })
  assert.deepEqual(q('?lang=xx&lang=de'), { code: 'de', search: '' })
  assert.deepEqual(q('?play=flagle'), { code: null, search: '?play=flagle' }, 'no lang: unchanged')
  assert.deepEqual(q('?language=de'), { code: null, search: '?language=de' }, 'only lang itself')
  assert.deepEqual(q(''), { code: null, search: '' })
  // Read in initI18n, before the first render: saved as the choice, the
  // address tidied with replaceState, and no reload.
  const init = read('src/i18n/index.ts')
  const body = init.slice(init.indexOf('export async function initI18n'), init.indexOf('export function chooseLanguage'))
  assert.match(body, /linkedLanguage\(codes\)/)
  assert.match(body, /write\(LANGUAGE_KEY, linked\)/)
  assert.doesNotMatch(body, /reload\(/)
  assert.match(init, /history\.replaceState\(window\.history\.state, "", pathname \+ link\.search \+ hash\)/)
})

// ── The nudge: browser languages, then the time zone ───────────────────────

test('the nudge: a choice wins, the browser picks the language, the time zone only nudges', () => {
  const S = ['en', 'de']
  const d = (saved, browser, zone) => H.decideLanguage(saved, browser, zone, S)
  // A saved choice: that language, no nudge, whatever the device says.
  assert.deepEqual(d('en', ['de-AT'], 'Europe/Vienna'), { lang: 'en', auto: false, nudge: null })
  assert.deepEqual(d('de', ['en-US'], 'America/New_York'), { lang: 'de', auto: false, nudge: null })
  // The browser's languages decide; another one they list that we speak is the nudge.
  assert.deepEqual(d(null, ['en-US', 'de-DE'], 'America/New_York'), { lang: 'en', auto: true, nudge: 'de' })
  assert.deepEqual(d(null, ['en-GB', 'fr-FR', 'de'], null), { lang: 'en', auto: true, nudge: 'de' })
  // The time zone never switches the language by itself, only nudges.
  assert.deepEqual(d(null, ['en-US'], 'Europe/Berlin'), { lang: 'en', auto: true, nudge: 'de' })
  assert.deepEqual(d(null, ['en-US'], 'Europe/Vienna'), { lang: 'en', auto: true, nudge: 'de' })
  assert.deepEqual(d(null, ['en-US'], 'Europe/Busingen'), { lang: 'en', auto: true, nudge: 'de' })
  assert.deepEqual(d(null, ['en-US'], 'America/New_York'), { lang: 'en', auto: true, nudge: null })
  assert.deepEqual(d(null, ['en-US'], null), { lang: 'en', auto: true, nudge: null })
  assert.deepEqual(d(null, ['nl-NL'], 'Europe/Amsterdam'), { lang: 'en', auto: true, nudge: null }, 'Dutch isn\'t here')
  // Switzerland speaks four languages: German only if the browser names no other.
  assert.deepEqual(d(null, ['en-US'], 'Europe/Zurich'), { lang: 'en', auto: true, nudge: 'de' })
  assert.deepEqual(d(null, ['fr-CH', 'en'], 'Europe/Zurich'), { lang: 'en', auto: true, nudge: null })
  assert.deepEqual(d(null, ['it-CH'], 'Europe/Zurich'), { lang: 'en', auto: true, nudge: null })
  // Never English, never the one in use: German picked by the browser gets no
  // nudge (the "Switch to English" note offers English).
  assert.deepEqual(d(null, ['de-DE', 'en-US'], 'America/New_York'), { lang: 'de', auto: true, nudge: null })
  assert.deepEqual(d(null, ['de-CH'], 'Europe/Berlin'), { lang: 'de', auto: true, nudge: null })
  // The time zone can't change the language, wherever it is.
  for (const zone of [null, 'Europe/Berlin', 'Europe/Zurich', 'America/Sao_Paulo', 'Asia/Tokyo'])
    for (const browser of [['en-US'], ['de-AT'], ['fr-FR', 'de'], []])
      assert.equal(d(null, browser, zone).lang, detectLanguage(null, browser, S).lang, `${zone} ${browser}`)
})

test('zones are data keyed by language: a language\'s wait until it\'s offered', () => {
  // Spanish, Portuguese and French are offered: their zones nudge, as languageNudge() asks about the offered languages ...
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Madrid', offeredLanguages().map(l => l.code)), 'es')
  assert.equal(H.nudgeFor('en', ['en-US', 'es'], 'America/Bogota', offeredLanguages().map(l => l.code)), 'es')
  assert.equal(H.nudgeFor('en', ['en-US'], 'America/Sao_Paulo', offeredLanguages().map(l => l.code)), 'pt')
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Paris', offeredLanguages().map(l => l.code)), 'fr')
  // ... and a language's wait until it is (French's, without French).
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Paris', ['en', 'de', 'es', 'pt']), null)
  // Inert until the language is in LANGUAGES ...
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Madrid', ['en', 'de']), null)
  assert.equal(H.nudgeFor('en', ['en-US'], 'America/Sao_Paulo', ['en', 'de']), null)
  // ... and live the day it is.
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Madrid', ['en', 'de', 'es']), 'es')
  assert.equal(H.nudgeFor('en', ['en-US'], 'America/Argentina/Salta', ['en', 'de', 'es']), 'es', 'a wildcard')
  assert.equal(H.nudgeFor('en', ['en-US'], 'America/Buenos_Aires', ['en', 'de', 'es']), 'es', 'the older name Chrome reports')
  assert.equal(H.nudgeFor('en', ['en-US'], 'America/Mexico_City', ['en', 'es']), 'es')
  assert.equal(H.nudgeFor('en', ['en-US'], 'America/Bogota', ['en', 'es']), 'es')
  assert.equal(H.nudgeFor('en', ['en-US'], 'America/Sao_Paulo', ['en', 'pt']), 'pt')
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Lisbon', ['en', 'pt']), 'pt')
  assert.equal(H.nudgeFor('es', ['es-MX'], 'America/Mexico_City', ['en', 'es']), null, 'already in use')
  assert.equal(H.nudgeFor('en', ['en-US', 'es'], 'Europe/Berlin', ['en', 'de', 'es']), 'es', 'the browser\'s languages come before the time zone')
  // Every zone is one Intl knows, under one language only; shared zones are listed.
  const seen = new Map()
  for (const [code, zones] of Object.entries(ZONES)) {
    assert.match(code, /^[a-z]{2}$/)
    for (const z of zones) {
      assert.ok(!seen.has(z), `${z}: under ${seen.get(z)} and ${code}`)
      seen.set(z, code)
      if (z.endsWith('/*')) continue
      assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone: z }), z)
    }
  }
  for (const z of SHARED_ZONES) assert.ok(seen.has(z), z)
  assert.ok(ZONES.de.includes('Europe/Berlin') && ZONES.de.includes('Europe/Vienna') && ZONES.de.includes('Europe/Busingen'))
})

test('a nudge from the time zone shows the zone\'s country flag beside the language; one from the browser, its region or the language\'s own', () => {
  for (const [code, zone, want] of [
    ['es', 'America/Mexico_City', 'mx'], ['es', 'America/Cancun', 'mx'], ['es', 'Europe/Madrid', 'es'], ['es', 'America/Bogota', 'co'],
    ['es', 'America/Argentina/Salta', 'ar'], ['es', 'America/Buenos_Aires', 'ar'], ['es', 'Africa/Malabo', 'gq'],
    ['pt', 'America/Sao_Paulo', 'br'], ['pt', 'America/Manaus', 'br'], ['pt', 'Europe/Lisbon', 'pt'], ['pt', 'Atlantic/Azores', 'pt'],
    ['pt', 'Africa/Luanda', 'ao'], ['pt', 'Africa/Maputo', 'mz'], ['pt', 'Atlantic/Cape_Verde', 'cv'], ['pt', 'Asia/Dili', 'tl'],
    ['de', 'Europe/Vienna', 'at'], ['de', 'Europe/Berlin', 'de'], ['de', 'Europe/Zurich', 'ch'],
  ]) assert.equal(H.zoneFlag(code, ['en-US'], zone), want, `${code} in ${zone}`)
  // Only for the language the zone suggests, and only when the browser doesn't list it.
  assert.equal(H.zoneFlag('es', ['en-US', 'es-ES'], 'America/Mexico_City'), null, 'the browser lists Spanish: its region (or Spain) decides')
  assert.equal(H.zoneFlag('es', ['en-US', 'es'], 'America/Mexico_City'), null)
  assert.equal(H.zoneFlag('es', ['en-US'], 'Europe/Berlin'), null, 'Berlin suggests German')
  assert.equal(H.zoneFlag('de', ['fr-CH'], 'Europe/Zurich'), null, 'a shared zone suggests nothing to a French browser')
  assert.equal(H.zoneFlag('es', ['en-US'], null), null)
  // Every zone has a country with a flag, and the note and the sheet's rows show it.
  for (const [code, zones] of Object.entries(ZONES)) for (const z of zones) {
    const country = Z.zoneCountry(z.replace(/\*$/, 'Salta'))
    assert.ok(country && fs.existsSync(path.join(ROOT, 'public/flags', `${country}.svg`)), `${code} ${z}: ${country}`)
  }
  const picker = read('src/components/LanguagePicker.tsx')
  assert.match(picker, /<FlagImage code=\{shownFlag\(l\.code\)\} style=\{flagStyle\} \/>/, 'the sheet\'s rows')
  assert.match(picker, /<FlagImage code=\{shownFlag\(l\.code\)\} style=\{\{ \.\.\.flagStyle, width: 24, height: 16 \}\} \/>\n      <span style=\{\{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1\.35, color: T\.text \}\}>\n        <strong style=\{\{ fontWeight: 700 \}\}>\{text\}/, 'the note on Today')
})

test('the "also available" note is written in its language: the dictionary\'s words, copied', async () => {
  for (const l of LANGUAGES) {
    if (!l.load) { assert.equal(l.offer, undefined, `${l.code}: English needs no offer`); continue }
    const pack = (await src(`i18n/${l.code}.ts`)).default // what l.load() loads
    assert.deepEqual(l.offer, OFFER_KEYS.map(k => pack.messages[k]), `${l.code}: languages.ts → offer must match its dictionary`)
  }
  assert.deepEqual(LANGUAGES.find(l => l.code === 'de').offer, ['Globalio gibt es auch auf Deutsch', 'Wechseln'])
  assert.deepEqual(LANGUAGES.find(l => l.code === 'es').offer, ['Globalio también está en español', 'Cambiar'])
  assert.deepEqual(LANGUAGES.find(l => l.code === 'pt').offer, ['O Globalio também está em português', 'Mudar'])
  assert.deepEqual(LANGUAGES.find(l => l.code === 'fr').offer, ['Globalio existe aussi en français', 'Changer'])
  assert.deepEqual(LANGUAGES.find(l => l.code === 'it').offer, ['Globalio è disponibile anche in italiano', 'Cambia'])
  assert.deepEqual(LANGUAGES.find(l => l.code === 'pl').offer, ['Globalio jest też po polsku', 'Zmień'])
})

// ── Country names ──────────────────────────────────────────────────────────

test('German country names: the browser\'s, with the overrides', () => {
  I.usePack('de', DE)
  const name = code => P.countryName(code, FLAGS.find(f => f.code === code).name)
  const sample = {
    AT: 'Österreich', DE: 'Deutschland', CH: 'Schweiz', GB: 'Vereinigtes Königreich', US: 'Vereinigte Staaten',
    NL: 'Niederlande', ZA: 'Südafrika', EG: 'Ägypten', JP: 'Japan', MX: 'Mexiko',
    // overrides
    CI: 'Elfenbeinküste', CV: 'Kap Verde', CD: 'DR Kongo', CG: 'Republik Kongo', PS: 'Palästina',
    XK: 'Kosovo', MD: 'Moldau', TL: 'Osttimor', BN: 'Brunei', CZ: 'Tschechien',
  }
  assert.equal(Object.keys(sample).length, 20)
  for (const [code, want] of Object.entries(sample)) assert.equal(name(code), want, code)
  // Every country has a German name, none of them blank or a bare code.
  for (const f of FLAGS) assert.ok(name(f.code).length > 2 && name(f.code) !== f.code, f.code)
  // Places with no ISO code of their own, and capitals.
  assert.equal(P.placeName('Scotland'), 'Schottland')
  assert.equal(P.placeName('England'), 'England')
  assert.equal(P.placeName('Greenland'), 'Grönland')
  assert.equal(P.placeName('Hong Kong'), 'Hongkong')
  assert.equal(P.placeName('Gibraltar'), 'Gibraltar', 'the same in German: no entry needed')
  for (const [en, de] of [['Vienna', 'Wien'], ['Rome', 'Rom'], ['Moscow', 'Moskau'], ['Prague', 'Prag'], ['Bern', 'Bern']]) assert.equal(P.capitalName(en), de)
  I.usePack('en', null)
  assert.equal(name('AT'), 'Austria', 'English is untouched')
  assert.equal(P.placeName('Scotland'), 'Scotland')
  assert.equal(P.capitalName('Vienna'), 'Vienna')
})

test('Spanish country names: the browser\'s, with the overrides; places and capitals with their Spanish names', () => {
  I.usePack('es', PACKS.es)
  const name = code => P.countryName(code, FLAGS.find(f => f.code === code).name)
  const sample = {
    ES: 'España', DE: 'Alemania', MX: 'México', GB: 'Reino Unido', US: 'Estados Unidos', NL: 'Países Bajos',
    JP: 'Japón', BR: 'Brasil', ZA: 'Sudáfrica', EG: 'Egipto',
    // overrides
    CI: 'Costa de Marfil', CG: 'República del Congo', CD: 'República Democrática del Congo', SA: 'Arabia Saudita',
    TL: 'Timor Oriental', MM: 'Myanmar', PS: 'Palestina', XK: 'Kosovo', CZ: 'Chequia', SZ: 'Esuatini',
  }
  for (const [code, want] of Object.entries(sample)) assert.equal(name(code), want, code)
  for (const f of FLAGS) assert.ok(name(f.code).length > 2 && name(f.code) !== f.code, f.code)
  for (const [en, es] of [['England', 'Inglaterra'], ['Scotland', 'Escocia'], ['Wales', 'Gales'], ['Falkland Islands', 'Islas Malvinas'],
    ['Greenland', 'Groenlandia'], ['Gibraltar', 'Gibraltar'], ['Hong Kong', 'Hong Kong']]) assert.equal(P.placeName(en), es, en)
  for (const [en, es] of [['London', 'Londres'], ['Beijing', 'Pekín'], ['Moscow', 'Moscú'], ['Vienna', 'Viena'], ['Berlin', 'Berlín'],
    ['Mexico City', 'Ciudad de México'], ['New Delhi', 'Nueva Delhi'], ['Tokyo', 'Tokio'], ['Washington, D.C.', 'Washington D. C.'],
    ['Bogota', 'Bogotá'], ['Havana', 'La Habana'], ['Kyiv', 'Kiev'], ['Madrid', 'Madrid'], ['Lima', 'Lima']]) assert.equal(P.capitalName(en), es, en)
  I.usePack('en', null)
})

test('regions, cities and languages from the data get their names: a region and a city of one English name stay apart', async () => {
  const CA = await src('utils/citiesAbroad.ts')
  const cities = await src('data/citiesAbroad.ts')
  I.usePack('es', PACKS.es)
  for (const [en, es] of [['Bavaria', 'Baviera'], ['Berlin', 'Berlín'], ['New York', 'Nueva York'], ['British Columbia', 'Columbia Británica'],
    ['Valencia', 'Comunidad Valenciana'], ['Baku', 'Bakú'], ['Moscow Oblast', 'Óblast de Moscú'], ['North Sumatra', 'Sumatra Septentrional']])
    assert.equal(P.regionName(en), es, en)
  for (const [en, es] of [['Valencia', 'Valencia'], ['Munich', 'Múnich'], ['Florence', 'Florencia'], ['Hue', 'Hué'], ['Istanbul', 'Estambul']])
    assert.equal(P.cityName(en), es, en)
  for (const [en, es] of [['Swahili', 'Suajili'], ['Mandarin', 'Mandarín'], ['Thai', 'Tailandés'], ['Silesian', 'Silesio']])
    assert.equal(P.languageName({ name: en }), es, en)
  // Abroad's cities answer in Spanish, and skip the rounds that show the Spanish name or one a letter off it.
  const local = CA.localCities(cities.ABROAD_NAMES, cities.ABROAD_CITIES)
  for (const [id, es] of [['florence', 'Florencia'], ['munich', 'Múnich'], ['istanbul', 'Estambul'], ['saint-petersburg', 'San Petersburgo'], ['reykjavik', 'Reikiavik']])
    assert.equal(local.get(id), es, id)
  const playable = new Set(CA.playableCityNames(cities.ABROAD_NAMES, cities.ABROAD_CITIES))
  for (const shown of ['Φλωρεντία', 'Amburgo', 'Marselha', 'Nàpols', 'Sewilla', 'Florencia'])
    assert.ok(cities.ABROAD_NAMES.filter(n => n.name === shown).every(n => !playable.has(n)), shown)
  I.usePack('de', DE)
  assert.equal(P.regionName('Valencia'), 'Valencianische Gemeinschaft')
  assert.equal(P.cityName('Hue'), 'Huế', 'the city, not the colour (Farbton)')
  assert.equal(P.regionName('Bavaria'), 'Bayern')
  assert.equal(P.cityName('Genoa'), 'Genua')
  I.usePack('en', null)
  assert.equal(P.regionName('Valencia'), 'Valencia')
  assert.equal(P.cityName('Hue'), 'Hue')
  // Every screen that shows a region's name asks regionName() for it.
  for (const [f, re] of [
    ['src/components/subdivisionUi.tsx', /show = regionName/], ['src/components/ChallengeScreen.tsx', /regionName\(choice\.name\)/],
    ['src/components/FlashcardsScreen.tsx', /name: regionName\(s\.name\)/], ['src/components/CodexCountry.tsx', /\{regionName\(sr\.name\)\}/],
    ['src/components/FlagGachaScreen.tsx', /regionName\(s\.name\)/], ['src/components/ProvinceRouletteScreen.tsx', /countryChoiceName : regionName/],
    ['src/components/SubdivisionStumperScreen.tsx', /countryChoiceName : regionName/], ['src/components/CapitalQuizScreen.tsx', /cityName\(city\)/],
  ]) assert.match(read(f), re, f)
})

test('Portuguese regions, cities and languages: Brazil\'s forms, and Abroad answers in them, never Portugal\'s', async () => {
  const CA = await src('utils/citiesAbroad.ts')
  const cities = await src('data/citiesAbroad.ts')
  I.usePack('pt', PACKS.pt)
  for (const [en, pt] of [['New York', 'Nova York'], ['Hawaii', 'Havaí'], ['Pennsylvania', 'Pensilvânia'], ['British Columbia', 'Colúmbia Britânica'],
    ['Nova Scotia', 'Nova Escócia'], ['Hamburg', 'Hamburgo'], ['Berlin', 'Berlim'], ['Saarland', 'Sarre'], ['Mecklenburg-Vorpommern', 'Meclemburgo-Pomerânia Ocidental'],
    ['Moscow Oblast', 'Oblast de Moscou'], ['West Java', 'Java Ocidental'], ['North East England', 'Nordeste da Inglaterra'], ['Valencia', 'Comunidade Valenciana'],
    ['Hanover', 'Hanover'], ['Savannah', 'Savana']])
    assert.equal(P.regionName(en), pt, en)
  for (const [en, pt] of [['Valencia', 'Valência'], ['Hue', 'Huế'], ['Cologne', 'Colônia'], ['New Orleans', 'Nova Orleans'], ['Hanover', 'Hannover'], ['Savannah', 'Savannah']])
    assert.equal(P.cityName(en), pt, en)
  for (const [en, pt] of [['Mandarin', 'Mandarim'], ['Hindi', 'Híndi'], ['Swahili', 'Suaíli'], ['Kinyarwanda', 'Quiniaruanda'], ['Bantu', 'Banto']])
    assert.equal(P.languageName({ name: en }), pt, en)
  assert.equal(P.capitalName('Ciudad de la Paz'), 'Cidade da Paz')
  // Wikidata's Portuguese names are Portugal's: the answers are Brazil's, or the city's own name.
  const local = CA.localCities(cities.ABROAD_NAMES, cities.ABROAD_CITIES)
  for (const [id, pt] of [['new-york', 'Nova York'], ['cologne', 'Colônia'], ['bangkok', 'Bangcoc'], ['new-orleans', 'Nova Orleans'],
    ['new-delhi', 'Nova Délhi'], ['yerevan', 'Ierevan'], ['ho-chi-minh-city', 'Cidade de Ho Chi Minh']])
    assert.equal(local.get(id), pt, id)
  for (const id of ['stuttgart', 'utrecht', 'kharkiv', 'avignon', 'rouen']) assert.equal(local.get(id), undefined, `${id}: Brazil keeps the city's own name`)
  // No round shows a Portuguese name, Brazil's or Portugal's, or one a letter off it.
  const playable = new Set(CA.playableCityNames(cities.ABROAD_NAMES, cities.ABROAD_CITIES))
  for (const shown of ['Nova York', 'Nova Iorque', 'Colónia', 'Colonia', 'Estugarda', 'Nova Orleáns', 'Basilea'])
    assert.ok(cities.ABROAD_NAMES.filter(n => n.name === shown).every(n => !playable.has(n)), shown)
  I.usePack('en', null)
})

test('every capital, place and country override names one in our data, in every language', async () => {
  const { CAPITALS } = await src('data/capitals.ts')
  const have = new Set(CAPITALS.map(c => c.capital))
  const territories = (await src('data/territories.ts')).TERRITORIES
  const { UK_NATIONS } = await src('data/ukNations.ts')
  const places = new Set([...Object.values(territories).flat().map(x => x.name), ...UK_NATIONS.map(n => n.name)])
  for (const l of TRANSLATED) {
    const pack = PACKS[l.code]
    assert.deepEqual(Object.keys(pack.capitals).filter(c => !have.has(c)), [], `${l.code}: capitals`)
    assert.deepEqual(Object.keys(pack.placeNames).filter(p => !places.has(p)), [], `${l.code}: places`)
    assert.deepEqual(Object.keys(pack.countryNames).filter(c => !FLAGS.some(f => f.code === c)), [], `${l.code}: countries`)
    assert.deepEqual(Object.keys(pack.countryAliases).filter(c => !FLAGS.some(f => f.code === c)), [], `${l.code}: aliases`)
    assert.deepEqual(Object.entries(pack.capitals).filter(([en, x]) => en === x).map(([en]) => en), [], `${l.code}: a capital the same as the English needs no entry`)
  }
})

// ── Typed answers ──────────────────────────────────────────────────────────

test('typed answers take the German and the English name, ignoring case, accents and umlauts', async () => {
  I.usePack('de', DE)
  const list = FLAGS.map(f => ({ ...f })) // fresh objects: names are remembered per object
  const by = code => list.find(f => f.code === code)
  const exact = (code, typed) => PICK.isExactName(by(code), typed)
  for (const typed of ['Österreich', 'Oesterreich', 'Osterreich', 'österreich', 'OESTERREICH', 'Austria'])
    assert.ok(exact('AT', typed), typed)
  for (const typed of ['Elfenbeinküste', 'Elfenbeinkueste', 'elfenbeinkuste', "Côte d'Ivoire", 'Ivory Coast'])
    assert.ok(exact('CI', typed), typed)
  for (const typed of ['Deutschland', 'Germany', 'BRD']) assert.ok(exact('DE', typed), typed)
  for (const typed of ['Großbritannien', 'Grossbritannien', 'Vereinigtes Königreich', 'UK', 'United Kingdom']) assert.ok(exact('GB', typed), typed)
  for (const typed of ['USA', 'Vereinigte Staaten', 'United States']) assert.ok(exact('US', typed), typed)
  assert.ok(exact('CD', 'Demokratische Republik Kongo'))
  // Enter submits the right one, and the dropdown finds a German start.
  assert.equal(PICK.pickOnEnter(PICK.matchNames(list, 'Oesterreich'), 'Oesterreich')?.code, 'AT')
  assert.equal(PICK.matchNames(list, 'Schwe')[0]?.code, 'SE', 'Schweden, then Schweiz')
  assert.ok(PICK.matchNames(list, 'Schwe').some(f => f.code === 'CH'))
  assert.equal(PICK.matchNames(list, 'Elfenbein')[0]?.code, 'CI')
  assert.deepEqual(PICK.didYouMean(list, 'Osterreick').map(f => f.code), ['AT'], 'a typo in German still finds it')
  // Lineage judges with its own rules; the German name counts there too.
  const { judgeLineage } = await src('utils/lineage.ts')
  for (const typed of ['Österreich', 'Oesterreich', 'Austria']) assert.equal(judgeLineage('AT', typed).correct, true, typed)
  assert.equal(judgeLineage('AT', 'Australien').correct, false)
  I.usePack('en', null)
  const en = FLAGS.map(f => ({ ...f }))
  assert.ok(!PICK.isExactName(en.find(f => f.code === 'DE'), 'Deutschland'), 'in English, only the English names (as before)')
  assert.ok(PICK.isExactName(en.find(f => f.code === 'AT'), 'Austria'))
})

test('typed answers take the Spanish and the English name, ignoring case, accents and ñ', async () => {
  I.usePack('es', PACKS.es)
  const list = FLAGS.map(f => ({ ...f }))
  const by = code => list.find(f => f.code === code)
  const exact = (code, typed) => PICK.isExactName(by(code), typed)
  for (const [code, typed] of [
    ['ES', ['España', 'Espana', 'espana', 'ESPAÑA', 'Spain']],
    ['US', ['Estados Unidos', 'EEUU', 'EE. UU.', 'EE.UU.', 'USA', 'United States']],
    ['GB', ['Reino Unido', 'el Reino Unido', 'Inglaterra', 'Gran Bretana', 'United Kingdom']],
    ['NL', ['Países Bajos', 'Paises Bajos', 'los Países Bajos', 'Holanda', 'Netherlands']],
    ['MX', ['México', 'Mexico']], ['JP', ['Japón', 'Japon', 'Japan']], ['DE', ['Alemania', 'Germany']],
    ['CI', ['Costa de Marfil', "Côte d'Ivoire", 'Ivory Coast']], ['SA', ['Arabia Saudita', 'Arabia Saudí', 'Arabia Saudi']],
    ['CD', ['República Democrática del Congo', 'RDC', 'DR Congo']], ['TL', ['Timor Oriental', 'Timor-Leste']],
    ['PE', ['Perú', 'Peru']], ['CM', ['Camerún', 'Camerun']],
  ]) for (const t of typed) assert.ok(exact(code, t), `${code}: ${t}`)
  assert.equal(PICK.pickOnEnter(PICK.matchNames(list, 'espana'), 'espana')?.code, 'ES')
  assert.equal(PICK.matchNames(list, 'Alema')[0]?.code, 'DE')
  assert.ok(PICK.matchNames(list, 'Suiz').some(f => f.code === 'CH'))
  assert.deepEqual(PICK.didYouMean(list, 'Alemanía').map(f => f.code), [], 'an accent is no typo: it is the name')
  assert.ok(exact('DE', 'Alemanía'))
  assert.deepEqual(PICK.didYouMean(list, 'Alamania').map(f => f.code), ['DE'], 'a typo in Spanish still finds it')
  const { judgeLineage } = await src('utils/lineage.ts')
  for (const typed of ['Austria', 'Hungría', 'Hungria']) assert.equal(judgeLineage(typed === 'Austria' ? 'AT' : 'HU', typed).correct, true, typed)
  I.usePack('en', null)
  assert.ok(!PICK.isExactName(FLAGS.map(f => ({ ...f })).find(f => f.code === 'ES'), 'España'), 'in English, only the English names')
})

// ── Brazilian Portuguese ───────────────────────────────────────────────────

test('Portuguese is offered: the browser picks it with its region\'s flag, its zones nudge, and t() in Portuguese', () => {
  const PT = LANGUAGES.find(l => l.code === 'pt')
  assert.deepEqual({ ...PT, load: undefined, loadData: undefined, offer: undefined },
    { code: 'pt', name: 'Português', flag: 'br', load: undefined, loadData: undefined, offer: undefined })
  assert.deepEqual(PT.offer, ['O Globalio também está em português', 'Mudar'])
  const offered = offeredLanguages().map(l => l.code)
  assert.ok(offered.includes('pt') && complete('pt'))
  // A Portuguese browser opens in Portuguese, Brazil's or Portugal's.
  assert.deepEqual(detectLanguage(null, ['pt-BR', 'en'], offered), { lang: 'pt', auto: true })
  assert.deepEqual(detectLanguage(null, ['pt-PT'], offered), { lang: 'pt', auto: true })
  assert.deepEqual(detectLanguage(null, ['en-US', 'pt-BR'], offered), { lang: 'en', auto: true }, 'the first language the browser lists wins')
  assert.deepEqual(detectLanguage('pt', ['en-US'], offered), { lang: 'pt', auto: false }, 'a ?lang=pt link (a saved choice) opens it')
  assert.deepEqual(langFromQuery('?lang=pt&play=flagle', LANGUAGES.map(l => l.code)), { code: 'pt', search: '?play=flagle' })
  // An English browser in Brazil's time zone is nudged towards it, with Brazil's flag; in Luanda's, Angola's.
  assert.deepEqual(H.decideLanguage(null, ['en-US'], 'America/Sao_Paulo', offered), { lang: 'en', auto: true, nudge: 'pt' })
  assert.deepEqual(H.decideLanguage(null, ['en-US', 'pt-PT'], 'Europe/London', offered), { lang: 'en', auto: true, nudge: 'pt' })
  assert.equal(H.zoneFlag('pt', ['en-US'], 'America/Sao_Paulo'), 'br')
  assert.equal(H.zoneFlag('pt', ['en-US'], 'Africa/Luanda'), 'ao')
  assert.equal(H.zoneFlag('pt', ['en-US'], 'Europe/Lisbon'), 'pt')
  // In the picker, the sheet and Settings, from any language.
  for (const now of ['en', 'de', 'es', 'pt', 'fr', 'it', 'pl']) assert.ok(pickerLanguages(now).some(l => l.code === 'pt'), now)
  // Brazilian Portuguese by default; a player's own region shows its flag.
  const flag = browser => flagFor('pt', PT.flag, browser)
  for (const [browser, want] of [[['pt-BR'], 'br'], [['pt'], 'br'], [['en-US'], 'br'], [['pt-PT'], 'pt'], [['pt-AO'], 'ao'], [['pt-MZ'], 'mz'], [['pt-CV'], 'cv']])
    assert.equal(flag(browser), want, String(browser))
  // Its zones (Brazil, Portugal, Africa, Timor-Leste) wake the day it's offered.
  for (const zone of ['America/Sao_Paulo', 'America/Manaus', 'America/Noronha', 'Europe/Lisbon', 'Atlantic/Azores', 'Africa/Luanda', 'Africa/Maputo', 'Asia/Dili'])
    assert.equal(H.nudgeFor('en', ['en-US'], zone, ['en', 'pt']), 'pt', zone)
  withBrowser(['pt-BR'], () => {
    I.usePack('pt', PACKS.pt)
    try {
      assert.equal(I.t('Settings'), 'Configurações')
      assert.equal(I.t('{n} games await', { n: 1 }), '1 jogo espera por você')
      assert.equal(I.t('{n} games await', { n: 59 }), '59 jogos esperam por você')
      assert.equal(I.t('{n}-day streak', { n: 1 }), '1 dia seguido')
      assert.equal(I.t('{n}-day streak', { n: 4 }), '4 dias seguidos')
      assert.equal(I.t('{n}-day streak', { n: 0 }), '0 dias seguidos', 'zero is plural in Brazilian Portuguese (Intl says "one")')
      assert.equal(I.t(['{n} flag', '{n} flags'], { n: 0 }), '0 bandeiras')
      assert.equal(I.t('A sentence nobody translated'), 'A sentence nobody translated')
      assert.equal(I.t('View all {games} games and {tools} tools, A to Z', { games: 90, tools: 3 }), 'Ver os 90 jogos e as 3 ferramentas, de A a Z', '"de A a Z" is no article')
      assert.equal(I.locale(), 'pt-BR')
      assert.equal(I.num(5000), '5.000')
      assert.equal(I.num(3.5), '3,5')
      assert.equal(I.localDate('2026-12-01'), '1 de dezembro de 2026')
      assert.equal(I.localMonthYear('November 2026'), 'novembro de 2026')
    } finally {
      I.usePack('en', null)
    }
  })
  // Only Portuguese reads zero that way: German and Spanish keep Intl's.
  withBrowser(['en-US'], () => {
    I.usePack('de', DE)
    assert.equal(I.t('{n}-day streak', { n: 0 }), '0 Tage in Folge')
    I.usePack('es', PACKS.es)
    assert.equal(I.t('{n}-day streak', { n: 0 }), '0 días seguidos')
    I.usePack('en', null)
  })
})

test('Portuguese country names, places and capitals: Brazil\'s forms, with the overrides', () => {
  I.usePack('pt', PACKS.pt)
  const name = code => P.countryName(code, FLAGS.find(f => f.code === code).name)
  const sample = {
    BR: 'Brasil', PT: 'Portugal', US: 'Estados Unidos', GB: 'Reino Unido', NL: 'Países Baixos', DE: 'Alemanha',
    FR: 'França', ES: 'Espanha', JP: 'Japão', MX: 'México', ZA: 'África do Sul', EG: 'Egito',
    // Brazil's spelling where Portugal's differs
    IR: 'Irã', KE: 'Quênia', VN: 'Vietnã', PL: 'Polônia', MC: 'Mônaco', YE: 'Iêmen',
    // overrides
    CD: 'República Democrática do Congo', CG: 'República do Congo', CI: 'Costa do Marfim', MM: 'Mianmar',
    PS: 'Palestina', XK: 'Kosovo', CZ: 'Tchéquia', MK: 'Macedônia do Norte', SZ: 'Essuatíni', BY: 'Bielorrússia',
  }
  for (const [code, want] of Object.entries(sample)) assert.equal(name(code), want, code)
  for (const f of FLAGS) assert.ok(name(f.code).length > 2 && name(f.code) !== f.code, f.code)
  for (const [en, pt] of [['England', 'Inglaterra'], ['Scotland', 'Escócia'], ['Wales', 'País de Gales'], ['Northern Ireland', 'Irlanda do Norte'],
    ['Falkland Islands', 'Ilhas Malvinas'], ['Greenland', 'Groenlândia'], ['Puerto Rico', 'Porto Rico'], ['Gibraltar', 'Gibraltar'], ['Hong Kong', 'Hong Kong']])
    assert.equal(P.placeName(en), pt, en)
  for (const [en, pt] of [['London', 'Londres'], ['Beijing', 'Pequim'], ['Moscow', 'Moscou'], ['Vienna', 'Viena'], ['Berlin', 'Berlim'],
    ['Mexico City', 'Cidade do México'], ['New Delhi', 'Nova Délhi'], ['Tokyo', 'Tóquio'], ['Washington, D.C.', 'Washington, D.C.'],
    ['Tehran', 'Teerã'], ['Madrid', 'Madri'], ['Amsterdam', 'Amsterdã'], ['Brasilia', 'Brasília'], ['Montevideo', 'Montevidéu'],
    ['Asuncion', 'Assunção'], ['Kyiv', 'Kiev'], ['Lisbon', 'Lisboa'], ['Lima', 'Lima']]) assert.equal(P.capitalName(en), pt, en)
  I.usePack('en', null)
})

test('Portuguese grammar: every country has its article or none, and de/em/a/por contract with it', async () => {
  const { contractPortuguese } = await src('i18n/grammar.ts')
  const { nameIn, caseOf, ARTICLE_NAMES } = await src('i18n/countryCase.ts')
  // The rule on its own.
  assert.equal(contractPortuguese('a bandeira de o Brasil'), 'a bandeira do Brasil')
  assert.equal(contractPortuguese('em a França e em os Estados Unidos'), 'na França e nos Estados Unidos')
  assert.equal(contractPortuguese('vai a a Itália, a o Japão, a as Filipinas'), 'vai à Itália, ao Japão, às Filipinas')
  assert.equal(contractPortuguese('passa por o Chile e por as Bahamas'), 'passa pelo Chile e pelas Bahamas')
  assert.equal(contractPortuguese('De o Brasil a a Argentina. Em a Índia.'), 'Do Brasil à Argentina. Na Índia.', 'a capital at a sentence start stays')
  assert.equal(contractPortuguese('de Portugal, em Cuba, a Angola'), 'de Portugal, em Cuba, a Angola', 'no article, nothing to contract')
  assert.equal(contractPortuguese('antes de o jogo começar, de A a Z'), 'antes de o jogo começar, de A a Z', 'only before a name')
  assert.equal(contractPortuguese('pede o Brasil, toda a França, para a Itália'), 'pede o Brasil, toda a França, para a Itália', 'whole words only')
  // Every country Globalio uses has its decision, under the name shown.
  assert.deepEqual(FLAGS.filter(f => !ARTICLE_NAMES.pt[f.code]).map(f => f.code), [], 'countryCase.ts → PT')
  // In t(), once the placeholders are in: the dozen that trip people up.
  const key = '{country} (test)'
  I.usePack('pt', { ...PACKS.pt, messages: { ...PACKS.pt.messages, [key]: 'a bandeira de {country} · em {country}' } })
  try {
    const say = code => I.t(key, { country: nameIn(code, FLAGS.find(f => f.code === code).name, 'dat') })
    for (const [code, want] of [
      ['BR', 'a bandeira do Brasil · no Brasil'], ['PT', 'a bandeira de Portugal · em Portugal'],
      ['US', 'a bandeira dos Estados Unidos · nos Estados Unidos'], ['NL', 'a bandeira dos Países Baixos · nos Países Baixos'],
      ['GB', 'a bandeira do Reino Unido · no Reino Unido'], ['CV', 'a bandeira de Cabo Verde · em Cabo Verde'],
      ['TL', 'a bandeira de Timor-Leste · em Timor-Leste'], ['HN', 'a bandeira de Honduras · em Honduras'],
      ['IL', 'a bandeira de Israel · em Israel'], ['MZ', 'a bandeira de Moçambique · em Moçambique'],
      ['AO', 'a bandeira de Angola · em Angola'], ['CU', 'a bandeira de Cuba · em Cuba'],
      ['IN', 'a bandeira da Índia · na Índia'], ['JP', 'a bandeira do Japão · no Japão'],
      ['ES', 'a bandeira da Espanha · na Espanha'], ['FR', 'a bandeira da França · na França'],
      ['PH', 'a bandeira das Filipinas · nas Filipinas'], ['MA', 'a bandeira do Marrocos · no Marrocos'],
    ]) assert.equal(say(code), want, code)
    const br = FLAGS.find(f => f.code === 'BR'), pt = FLAGS.find(f => f.code === 'PT')
    assert.equal(caseOf(br, 'acc'), 'o Brasil', 'one form, whatever the German case')
    assert.equal(caseOf(br, 'nom', true), 'O Brasil', 'a sentence start')
    assert.equal(caseOf(pt, 'nom', true), 'Portugal')
    assert.equal(nameIn('US', 'United States', 'nom', true), 'Os Estados Unidos')
    // The real sentences that take a name with its article read right once translated.
    I.usePack('pt', { ...PACKS.pt, messages: { ...PACKS.pt.messages, 'Borders {country}…': 'Faz fronteira com {country}…', "{a} doesn't border {b}.": 'Não há fronteira entre {a} e {b}.' } })
    assert.equal(I.t('Borders {country}…', { country: nameIn('PY', 'Paraguay', 'acc') }), 'Faz fronteira com o Paraguai…')
    assert.equal(I.t("{a} doesn't border {b}.", { a: nameIn('PT', 'Portugal', 'dat'), b: nameIn('FR', 'France', 'dat') }), 'Não há fronteira entre Portugal e a França.')
  } finally {
    I.usePack('en', null)
  }
})

test('typed answers take the Portuguese and the English name, ignoring case, accents, ç and the tilde', async () => {
  I.usePack('pt', PACKS.pt)
  const list = FLAGS.map(f => ({ ...f }))
  const by = code => list.find(f => f.code === code)
  const exact = (code, typed) => PICK.isExactName(by(code), typed)
  for (const [code, typed] of [
    ['BR', ['Brasil', 'brasil', 'BRASIL', 'Brazil']], ['FR', ['França', 'Franca', 'franca', 'France']],
    ['US', ['Estados Unidos', 'os Estados Unidos', 'EUA', 'USA', 'United States']],
    ['GB', ['Reino Unido', 'o Reino Unido', 'Inglaterra', 'Grã-Bretanha', 'Gra Bretanha', 'United Kingdom']],
    ['NL', ['Países Baixos', 'Paises Baixos', 'Holanda', 'Netherlands']], ['DE', ['Alemanha', 'Germany']],
    ['JP', ['Japão', 'Japao', 'Japan']], ['ES', ['Espanha', 'Spain']], ['IR', ['Irã', 'Ira', 'Irão', 'Iran']],
    ['MZ', ['Moçambique', 'Mocambique', 'Mozambique']], ['CI', ['Costa do Marfim', "Côte d'Ivoire", 'Ivory Coast']],
    ['SG', ['Singapura', 'Cingapura', 'Singapore']], ['CZ', ['Tchéquia', 'República Tcheca', 'Czechia']],
    ['VN', ['Vietnã', 'Vietna', 'Vietname', 'Vietnam']], ['KE', ['Quênia', 'Quénia', 'Kenya']], ['CV', ['Cabo Verde', 'Cape Verde']],
  ]) for (const t of typed) assert.ok(exact(code, t), `${code}: ${t}`)
  assert.equal(PICK.pickOnEnter(PICK.matchNames(list, 'franca'), 'franca')?.code, 'FR')
  assert.equal(PICK.matchNames(list, 'Alema')[0]?.code, 'DE')
  assert.ok(PICK.matchNames(list, 'Suí').some(f => f.code === 'CH'))
  assert.deepEqual(PICK.didYouMean(list, 'Alemnha').map(f => f.code), ['DE'], 'a typo in Portuguese still finds it')
  const { judgeLineage } = await src('utils/lineage.ts')
  for (const [code, typed] of [['AT', 'Áustria'], ['AT', 'Austria'], ['HU', 'Hungria']]) assert.equal(judgeLineage(code, typed).correct, true, typed)
  I.usePack('en', null)
  assert.ok(!PICK.isExactName(FLAGS.map(f => ({ ...f })).find(f => f.code === 'BR'), 'Brasil'), 'in English, only the English names')
})

// ── French ─────────────────────────────────────────────────────────────────

test('French is offered: the browser picks it with its region\'s flag, its zones nudge, and t() in French', () => {
  const FR = LANGUAGES.find(l => l.code === 'fr')
  assert.deepEqual({ ...FR, load: undefined, loadData: undefined, offer: undefined },
    { code: 'fr', name: 'Français', flag: 'fr', load: undefined, loadData: undefined, offer: undefined })
  assert.deepEqual(FR.offer, ['Globalio existe aussi en français', 'Changer'])
  const offered = offeredLanguages().map(l => l.code)
  assert.ok(offered.includes('fr') && complete('fr'))
  // A French browser opens in French, France's or Canada's.
  assert.deepEqual(detectLanguage(null, ['fr-FR', 'en'], offered), { lang: 'fr', auto: true })
  assert.deepEqual(detectLanguage(null, ['fr-CA'], offered), { lang: 'fr', auto: true })
  assert.deepEqual(detectLanguage(null, ['en-US', 'fr-FR'], offered), { lang: 'en', auto: true }, 'the first language the browser lists wins')
  assert.deepEqual(detectLanguage('fr', ['en-US'], offered), { lang: 'fr', auto: false }, 'a ?lang=fr link (a saved choice) opens it')
  assert.deepEqual(langFromQuery('?lang=fr&play=flagle', LANGUAGES.map(l => l.code)), { code: 'fr', search: '?play=flagle' })
  // An English browser in Paris's time zone is nudged towards it, with France's flag; in Dakar's, Senegal's.
  assert.deepEqual(H.decideLanguage(null, ['en-US'], 'Europe/Paris', offered), { lang: 'en', auto: true, nudge: 'fr' })
  assert.deepEqual(H.decideLanguage(null, ['en-US', 'fr-FR'], 'America/New_York', offered), { lang: 'en', auto: true, nudge: 'fr' })
  assert.equal(H.zoneFlag('fr', ['en-US'], 'Europe/Paris'), 'fr')
  assert.equal(H.zoneFlag('fr', ['en-US'], 'Africa/Dakar'), 'sn')
  // In the picker, the sheet and Settings, from any language.
  for (const now of ['en', 'de', 'es', 'pt', 'fr', 'it', 'pl']) assert.ok(pickerLanguages(now).some(l => l.code === 'fr'), now)
  // France's flag by default; a player's own region shows its flag.
  const flag = browser => flagFor('fr', FR.flag, browser)
  for (const [browser, want] of [[['fr-FR'], 'fr'], [['fr'], 'fr'], [['en-US'], 'fr'], [['fr-CA'], 'ca'], [['fr-BE'], 'be'], [['fr-CH'], 'ch'],
    [['fr-SN'], 'sn'], [['fr-CI'], 'ci'], [['fr-CD'], 'cd'], [['fr-HT'], 'ht'], [['fr-LU'], 'lu'], [['fr-MC'], 'mc']])
    assert.equal(flag(browser), want, String(browser))
  // Its zones (France and overseas France, Monaco, Belgium, Haiti, French-speaking Africa) wake the day it's offered ...
  for (const [zone, country] of [['Europe/Paris', 'fr'], ['Europe/Monaco', 'mc'], ['Europe/Brussels', 'be'], ['America/Port-au-Prince', 'ht'],
    ['Africa/Dakar', 'sn'], ['Africa/Abidjan', 'ci'], ['Africa/Kinshasa', 'cd'], ['Africa/Lubumbashi', 'cd'], ['Africa/Douala', 'cm'],
    ['Africa/Bamako', 'ml'], ['Africa/Niamey', 'ne'], ['Africa/Ouagadougou', 'bf'], ['Africa/Libreville', 'ga'], ['Africa/Brazzaville', 'cg'],
    ['Africa/Lome', 'tg'], ['Africa/Porto-Novo', 'bj'], ['Africa/Conakry', 'gn'], ['Africa/Ndjamena', 'td'], ['Indian/Antananarivo', 'mg'],
    ['America/Martinique', 'fr'], ['Indian/Reunion', 'fr'], ['Pacific/Noumea', 'fr'], ['Pacific/Tahiti', 'fr']]) {
    assert.equal(H.nudgeFor('en', ['en-US'], zone, ['en', 'fr']), 'fr', zone)
    assert.equal(H.zoneFlag('fr', ['en-US'], zone), country, zone)
  }
  // ... but not in Canada (mostly English-speaking), and in Brussels only for a browser that lists no Dutch.
  for (const zone of ['America/Toronto', 'America/Montreal', 'America/Vancouver']) assert.equal(H.nudgeFor('en', ['en-US'], zone, ['en', 'fr']), null, zone)
  assert.equal(H.nudgeFor('en', ['en-GB', 'nl-BE'], 'Europe/Brussels', ['en', 'fr']), null)
  assert.equal(H.nudgeFor('en', ['en-GB'], 'Europe/Brussels', ['en', 'fr']), 'fr')
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Zurich', ['en', 'de', 'fr']), 'de', 'Switzerland stays German\'s zone')
  withBrowser(['fr-FR'], () => {
    I.usePack('fr', PACKS.fr)
    try {
      assert.equal(I.t('Settings'), 'Réglages')
      assert.equal(I.t('{n} games await', { n: 1 }), '1 jeu t’attend')
      assert.equal(I.t('{n} games await', { n: 59 }), '59 jeux t’attendent')
      assert.equal(I.t('{n}-day streak', { n: 0 }), '0 jour d’affilée', 'zero is singular in French, as Intl has it')
      assert.equal(I.t('{n}-day streak', { n: 4 }), '4 jours d’affilée')
      assert.equal(I.t('A sentence nobody translated'), 'A sentence nobody translated')
      assert.equal(I.t('View all {games} games and {tools} tools, A to Z', { games: 90, tools: 3 }), 'Voir les 90 jeux et les 3 outils, de A à Z', '"de A à Z" never elides')
      assert.equal(I.t('{name}’s picture', { name: 'Alice' }), 'Image d’Alice', 'de elides before a vowel')
      assert.equal(I.locale(), 'fr-FR')
      assert.equal(I.num(5000), '5 000')
      assert.equal(I.num(3.5), '3,5')
      assert.equal(I.localDate('2026-12-01'), '1er décembre 2026', 'the first of the month is "1er"')
      assert.equal(I.localDate('2026-12-02'), '2 décembre 2026')
      assert.equal(I.localShortDate('2026-12-01'), '1 déc. 2026', 'a short date as Intl writes it, like every other short date on screen')
      assert.equal(I.localMonthYear('November 2026'), 'novembre 2026')
      assert.equal(`${I.t('Language')}${I.punct(':')} Français`, 'Langue : Français', 'punct() adds French\'s space before a colon the code appends')
      assert.equal(I.punct('?'), ' ?')
      assert.equal(I.punct('%'), ' %')
    } finally {
      I.usePack('en', null)
    }
  })
  withBrowser(['fr-CA'], () => {
    I.usePack('fr', PACKS.fr)
    try {
      assert.equal(I.locale(), 'fr-CA')
      assert.equal(I.num(5000), (5000).toLocaleString('fr-CA'))
    } finally {
      I.usePack('en', null)
    }
  })
  // Only French writes "1er" and the space before a colon.
  assert.equal(I.punct(':'), ':')
  I.usePack('de', DE)
  assert.equal(I.punct(':'), ':')
  assert.equal(I.localDate('2026-12-01'), '1. Dezember 2026')
  I.usePack('en', null)
})

test('French country names, places and capitals: the CNT\'s names, with the overrides', () => {
  I.usePack('fr', PACKS.fr)
  const name = code => P.countryName(code, FLAGS.find(f => f.code === code).name)
  const sample = {
    FR: 'France', DE: 'Allemagne', US: 'États-Unis', GB: 'Royaume-Uni', NL: 'Pays-Bas', ES: 'Espagne', IT: 'Italie',
    JP: 'Japon', MX: 'Mexique', BR: 'Brésil', ZA: 'Afrique du Sud', EG: 'Égypte', AE: 'Émirats arabes unis', BE: 'Belgique', CH: 'Suisse',
    // overrides
    CD: 'RD Congo', CG: 'République du Congo', CF: 'Centrafrique', CI: 'Côte d’Ivoire', MM: 'Birmanie', PS: 'Palestine', VA: 'Vatican',
    VN: 'Vietnam', VC: 'Saint-Vincent-et-les-Grenadines', XK: 'Kosovo', CZ: 'Tchéquie', MK: 'Macédoine du Nord', SZ: 'Eswatini',
    BY: 'Biélorussie', TL: 'Timor oriental', KG: 'Kirghizstan',
  }
  for (const [code, want] of Object.entries(sample)) assert.equal(name(code), want, code)
  for (const f of FLAGS) assert.ok(name(f.code).length > 2 && name(f.code) !== f.code, f.code)
  for (const [en, fr] of [['England', 'Angleterre'], ['Scotland', 'Écosse'], ['Wales', 'Pays de Galles'], ['Northern Ireland', 'Irlande du Nord'],
    ['Falkland Islands', 'Îles Malouines'], ['Greenland', 'Groenland'], ['Puerto Rico', 'Porto Rico'], ['Réunion', 'La Réunion'],
    ['French Guiana', 'Guyane'], ['New Caledonia', 'Nouvelle-Calédonie'], ['Gibraltar', 'Gibraltar'], ['Hong Kong', 'Hong Kong']])
    assert.equal(P.placeName(en), fr, en)
  for (const [en, fr] of [['London', 'Londres'], ['Beijing', 'Pékin'], ['Moscow', 'Moscou'], ['Vienna', 'Vienne'], ['Berlin', 'Berlin'],
    ['Mexico City', 'Mexico'], ['New Delhi', 'New Delhi'], ['Tokyo', 'Tokyo'], ['Washington, D.C.', 'Washington'], ['Cairo', 'Le Caire'],
    ['Havana', 'La Havane'], ['Brussels', 'Bruxelles'], ['Copenhagen', 'Copenhague'], ['Warsaw', 'Varsovie'], ['Lisbon', 'Lisbonne'],
    ['Algiers', 'Alger'], ['Yaounde', 'Yaoundé'], ['Kyiv', 'Kiev'], ['Santo Domingo', 'Saint-Domingue'], ['Lima', 'Lima']])
    assert.equal(P.capitalName(en), fr, en)
  I.usePack('en', null)
})

test('French grammar: every country has its article, gender and in/to form, and t() contracts and elides after filling', async () => {
  const { contractFrench, FR_AT_BARE, FR_AT_LA } = await src('i18n/grammar.ts')
  const { nameIn, caseOf, FR } = await src('i18n/countryCase.ts')
  // The rule on its own.
  assert.equal(contractFrench('le drapeau de le Japon et de les États-Unis'), 'le drapeau du Japon et des États-Unis')
  assert.equal(contractFrench('il appartient à le Royaume-Uni, puis à les Pays-Bas'), 'il appartient au Royaume-Uni, puis aux Pays-Bas')
  assert.equal(contractFrench('en la France, en le Japon, en les Philippines, en l’Iran'), 'en France, au Japon, aux Philippines, en Iran')
  assert.equal(contractFrench('en Cuba, en Malte, en Singapour, en la Barbade'), 'à Cuba, à Malte, à Singapour, à la Barbade', 'island states')
  assert.equal(contractFrench('en Israël, en Haïti'), 'en Israël, en Haïti')
  assert.equal(contractFrench('de Israël, que Oman, de Haïti, de Alice'), 'd’Israël, qu’Oman, d’Haïti, d’Alice', 'elision before a vowel or a mute h')
  assert.equal(contractFrench('De le Brésil à la Chine. En le Japon. En Cuba. De Israël.'), 'Du Brésil à la Chine. Au Japon. À Cuba. D’Israël.', 'a capital at a sentence start stays')
  assert.equal(contractFrench('de Le Caire à Le Cap'), 'du Caire au Cap', 'a city\'s own article contracts too')
  assert.equal(contractFrench('de A à Z, de Ouagadougou, de Yaoundé, de Honduras'), 'de A à Z, de Ouagadougou, de Yaoundé, de Honduras', 'a lone letter, w and y sounds, an aspirated h')
  assert.equal(contractFrench('avant de le voir, en les comptant, de la France, à l’Iran'), 'avant de le voir, en les comptant, de la France, à l’Iran', 'only an article before a name')
  assert.equal(contractFrench('en Europe, en Bavière, indépendant, Inde le'), 'en Europe, en Bavière, indépendant, Inde le', 'whole words, and "en" before any other name stays')
  // Every country Globalio uses has its article, gender and in/to form, under the name shown.
  assert.deepEqual(FLAGS.filter(f => !FR[f.code]).map(f => f.code), [], 'countryCase.ts → FR')
  for (const [code, e] of Object.entries(FR)) {
    assert.match(e.gender, /^(m|f|mp|fp)$/, code)
    assert.match(e.at, /^(en|au|aux|à|à la) /, code)
    // A name with no article takes "à" (or "en" before a vowel sound, as Israël and Haïti); the island lists agree with the table.
    if (e.forms[0] === e.name) assert.equal(FR_AT_BARE.includes(e.name), e.at.startsWith('à '), `${code}: FR_AT_BARE`)
    if (e.at.startsWith('à la ')) assert.ok(FR_AT_LA.includes(e.name), `${code}: FR_AT_LA`)
    if (e.gender.endsWith('p')) assert.ok(e.forms[0].startsWith('les '), `${code}: a plural takes "les"`)
  }
  // In t(), once the placeholders are in: "en {country}" gives every country's in/to form ...
  const key = '{country} (test)'
  I.usePack('fr', { ...PACKS.fr, messages: { ...PACKS.fr.messages, [key]: 'en {country}' } })
  try {
    const off = FLAGS.map(f => [f.code, I.t(key, { country: nameIn(f.code, f.name, 'dat') })]).filter(([code, got]) => got !== FR[code].at)
    assert.deepEqual(off, [], 'grammar.ts and countryCase.ts → FR agree')
    // ... and "de", "à" and "que" read right for the ones that trip people up.
    I.usePack('fr', { ...PACKS.fr, messages: { ...PACKS.fr.messages, [key]: 'le drapeau de {country} · en {country} · à {country} · plus grand que {country}' } })
    const say = code => I.t(key, { country: nameIn(code, FLAGS.find(f => f.code === code).name, 'dat') })
    for (const [code, want] of [
      ['FR', 'le drapeau de la France · en France · à la France · plus grand que la France'],
      ['BR', 'le drapeau du Brésil · au Brésil · au Brésil · plus grand que le Brésil'],
      ['US', 'le drapeau des États-Unis · aux États-Unis · aux États-Unis · plus grand que les États-Unis'],
      ['NL', 'le drapeau des Pays-Bas · aux Pays-Bas · aux Pays-Bas · plus grand que les Pays-Bas'],
      ['GB', 'le drapeau du Royaume-Uni · au Royaume-Uni · au Royaume-Uni · plus grand que le Royaume-Uni'],
      ['DE', 'le drapeau de l’Allemagne · en Allemagne · à l’Allemagne · plus grand que l’Allemagne'],
      ['IT', 'le drapeau de l’Italie · en Italie · à l’Italie · plus grand que l’Italie'],
      ['JP', 'le drapeau du Japon · au Japon · au Japon · plus grand que le Japon'],
      ['CU', 'le drapeau de Cuba · à Cuba · à Cuba · plus grand que Cuba'],
      ['IL', 'le drapeau d’Israël · en Israël · à Israël · plus grand qu’Israël'],
      ['MC', 'le drapeau de Monaco · à Monaco · à Monaco · plus grand que Monaco'],
      ['MX', 'le drapeau du Mexique · au Mexique · au Mexique · plus grand que le Mexique'],
      ['IR', 'le drapeau de l’Iran · en Iran · à l’Iran · plus grand que l’Iran'],
      ['IN', 'le drapeau de l’Inde · en Inde · à l’Inde · plus grand que l’Inde'],
      ['AE', 'le drapeau des Émirats arabes unis · aux Émirats arabes unis · aux Émirats arabes unis · plus grand que les Émirats arabes unis'],
      ['PH', 'le drapeau des Philippines · aux Philippines · aux Philippines · plus grand que les Philippines'],
      ['SC', 'le drapeau des Seychelles · aux Seychelles · aux Seychelles · plus grand que les Seychelles'],
      ['BS', 'le drapeau des Bahamas · aux Bahamas · aux Bahamas · plus grand que les Bahamas'],
      ['KM', 'le drapeau des Comores · aux Comores · aux Comores · plus grand que les Comores'],
      ['HT', 'le drapeau d’Haïti · en Haïti · à Haïti · plus grand qu’Haïti'],
      ['HN', 'le drapeau du Honduras · au Honduras · au Honduras · plus grand que le Honduras'],
      ['BB', 'le drapeau de la Barbade · à la Barbade · à la Barbade · plus grand que la Barbade'],
      ['OM', 'le drapeau d’Oman · à Oman · à Oman · plus grand qu’Oman'],
    ]) assert.equal(say(code), want, code)
    const fr = FLAGS.find(f => f.code === 'FR'), cu = FLAGS.find(f => f.code === 'CU')
    assert.equal(caseOf(fr, 'acc'), 'la France', 'one form, whatever the German case')
    assert.equal(caseOf(fr, 'nom', true), 'La France', 'a sentence start')
    assert.equal(caseOf(cu, 'nom', true), 'Cuba')
    assert.equal(nameIn('US', 'United States', 'nom', true), 'Les États-Unis')
    assert.equal(nameIn('IR', 'Iran', 'nom', true), 'L’Iran')
    // The real sentences that take a name with its article read right once translated.
    I.usePack('fr', { ...PACKS.fr, messages: { ...PACKS.fr.messages, 'Borders {country}…': 'Frontalier avec {country}…', "{a} doesn't border {b}.": 'Pas de frontière entre {a} et {b}.' } })
    assert.equal(I.t('Borders {country}…', { country: nameIn('PY', 'Paraguay', 'acc') }), 'Frontalier avec le Paraguay…')
    assert.equal(I.t("{a} doesn't border {b}.", { a: nameIn('PT', 'Portugal', 'dat'), b: nameIn('FR', 'France', 'dat') }), 'Pas de frontière entre le Portugal et la France.')
  } finally {
    I.usePack('en', null)
  }
})

/** Where a French string breaks glossary-fr.md's typography: a no-break space
 *  (U+00A0) before ":" and "%" and inside « », a narrow no-break space
 *  (U+202F) before ";", "!" and "?", and the typographic apostrophe ’. */
function frenchTypography(s) {
  const bad = []
  const at = (i, what) => bad.push(`${what} at «${s.slice(Math.max(0, i - 12), i + 3)}»`)
  if (s.includes("'")) at(s.indexOf("'"), 'a straight apostrophe (write ’)')
  if (s.includes('"')) at(s.indexOf('"'), 'straight quotes (write « … »)')
  for (const m of s.matchAll(/[;!?]/g)) {
    const before = s[m.index - 1]
    if (m.index > 0 && before !== ' ' && !'!?'.includes(before)) at(m.index, `no narrow no-break space (U+202F) before "${m[0]}"`)
  }
  for (const m of s.matchAll(/:/g)) {
    const before = s[m.index - 1], after = s[m.index + 1] ?? ''
    if (/\d/.test(before) && /\d/.test(after)) continue // a ratio or a time: 2:3
    if (s.startsWith('//', m.index + 1)) continue // a link
    if (before !== ' ') at(m.index, 'no no-break space (U+00A0) before ":"')
  }
  for (const m of s.matchAll(/%/g)) if (s[m.index - 1] !== ' ') at(m.index, 'no no-break space (U+00A0) before "%"')
  for (const m of s.matchAll(/«/g)) if (s[m.index + 1] !== ' ') at(m.index, 'no no-break space (U+00A0) after "«"')
  for (const m of s.matchAll(/»/g)) if (s[m.index - 1] !== ' ') at(m.index, 'no no-break space (U+00A0) before "»"')
  return bad
}

test('French typography: every French string has its no-break spaces before : ; ! ? % and inside « », and ’ for the apostrophe', () => {
  // The rule itself.
  assert.deepEqual(frenchTypography('Langue : Français · Bravo ! Prêt ? Oui ; « Vrai ou bot ? » · 39 % · 2:3 · l’Iran · Quoi ?!'), [])
  for (const wrong of ['Langue : Français', 'Langue: Français', 'Bravo !', 'Bravo!', 'Prêt ?', '« Vrai »', '39 %', '39%', 'l\'Iran', 'Réglages :', 'dit "oui"'])
    assert.ok(frenchTypography(wrong).length > 0, wrong)
  // Every French string, in every part (an English text kept on purpose, as Demonyms' subtitle, is left alone).
  const bad = []
  for (const [k, v] of Object.entries(PACKS.fr.messages)) {
    if (v === k) continue
    for (const form of typeof v === 'string' ? [v] : Object.values(v)) for (const b of frenchTypography(form)) bad.push(`${k}: ${b}`)
  }
  for (const names of [PACKS.fr.countryNames, PACKS.fr.placeNames, PACKS.fr.capitals])
    for (const n of Object.values(names)) if (n.includes("'")) bad.push(`${n}: a straight apostrophe (write ’)`)
  assert.deepEqual(bad, [], 'glossary-fr.md → Typography')
  // A colon the code puts after translated text goes through punct(), which adds French's space.
  const glued = []
  for (const f of fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter(f => /\.tsx?$/.test(f) && !f.startsWith('i18n'))) {
    const code = read(path.join('src', f))
    for (const m of code.matchAll(/\$\{t\([^`]*?\)\}: |\{t\([^{}]*\)\}:|>\{label\}:|\$\{label\}: /g)) glued.push(`${f}: ${m[0]}`)
  }
  assert.deepEqual(glued, [], 'write ${punct(":")} after translated text, not ":"')
})

test('typed answers take the French and the English name, ignoring case, accents, ç, œ, hyphens and apostrophes', async () => {
  I.usePack('fr', PACKS.fr)
  const list = FLAGS.map(f => ({ ...f }))
  const by = code => list.find(f => f.code === code)
  const exact = (code, typed) => PICK.isExactName(by(code), typed)
  for (const [code, typed] of [
    ['FR', ['France', 'france', 'FRANCE']], ['DE', ['Allemagne', 'allemagne', 'Germany']],
    ['US', ['États-Unis', 'Etats-Unis', 'etats unis', 'les États-Unis', 'USA', 'United States']],
    ['GB', ['Royaume-Uni', 'Royaume Uni', 'le Royaume-Uni', 'Angleterre', 'Grande-Bretagne', 'United Kingdom']],
    ['NL', ['Pays-Bas', 'Pays Bas', 'les Pays-Bas', 'Hollande', 'Netherlands']], ['JP', ['Japon', 'Japan']],
    ['CI', ['Côte d’Ivoire', "Cote d'Ivoire", 'cote divoire', 'Ivory Coast']], ['CD', ['RD Congo', 'RDC', 'République démocratique du Congo', 'Congo-Kinshasa', 'DR Congo']],
    ['CG', ['République du Congo', 'Congo-Brazzaville', 'Congo']], ['VN', ['Vietnam', 'Viêt Nam', 'Viet Nam']], ['MM', ['Birmanie', 'Myanmar']],
    ['VA', ['Vatican', 'Cité du Vatican', 'Saint-Siège', 'Vatican City']], ['AE', ['Émirats arabes unis', 'Emirats arabes unis', 'EAU', 'UAE']],
    ['CZ', ['Tchéquie', 'République tchèque', 'Czechia']], ['SZ', ['Eswatini', 'Swaziland']], ['MU', ['Maurice', 'île Maurice', 'Mauritius']],
    ['EC', ['Équateur', 'Equateur', 'Ecuador']], ['CF', ['Centrafrique', 'République centrafricaine', 'Central African Republic']],
  ]) for (const t of typed) assert.ok(exact(code, t), `${code}: ${t}`)
  assert.equal(PICK.normName('Œil de bœuf'), PICK.normName('Oeil de boeuf'), 'œ is oe')
  assert.equal(PICK.normName('Ægypte'), PICK.normName('Aegypte'), 'æ is ae')
  assert.equal(PICK.pickOnEnter(PICK.matchNames(list, 'etats-unis'), 'etats-unis')?.code, 'US')
  assert.equal(PICK.matchNames(list, 'Allem')[0]?.code, 'DE')
  assert.ok(PICK.matchNames(list, 'Suis').some(f => f.code === 'CH'))
  assert.deepEqual(PICK.didYouMean(list, 'Allemagen').map(f => f.code), ['DE'], 'a typo in French still finds it')
  const { judgeLineage } = await src('utils/lineage.ts')
  for (const [code, typed] of [['AT', 'Autriche'], ['AT', 'Austria'], ['HU', 'Hongrie']]) assert.equal(judgeLineage(code, typed).correct, true, typed)
  I.usePack('en', null)
  assert.ok(!PICK.isExactName(FLAGS.map(f => ({ ...f })).find(f => f.code === 'DE'), 'Allemagne'), 'in English, only the English names')
})

// ── Italian ────────────────────────────────────────────────────────────────

test('Italian is offered: the browser picks it with its region\'s flag, its zones nudge, and t() in Italian', () => {
  const IT = LANGUAGES.find(l => l.code === 'it')
  assert.deepEqual({ ...IT, load: undefined, loadData: undefined, offer: undefined },
    { code: 'it', name: 'Italiano', flag: 'it', load: undefined, loadData: undefined, offer: undefined })
  assert.deepEqual(IT.offer, ['Globalio è disponibile anche in italiano', 'Cambia'])
  const offered = offeredLanguages().map(l => l.code)
  assert.ok(offered.includes('it') && complete('it'))
  // An Italian browser opens in Italian, Italy's or Ticino's.
  assert.deepEqual(detectLanguage(null, ['it-IT', 'en'], offered), { lang: 'it', auto: true })
  assert.deepEqual(detectLanguage(null, ['it-CH', 'de'], offered), { lang: 'it', auto: true })
  assert.deepEqual(detectLanguage(null, ['en-US', 'it-IT'], offered), { lang: 'en', auto: true }, 'the first language the browser lists wins')
  assert.deepEqual(detectLanguage('it', ['en-US'], offered), { lang: 'it', auto: false }, 'a ?lang=it link (a saved choice) opens it')
  assert.deepEqual(detectLanguage('en', ['it-IT'], offered), { lang: 'en', auto: false }, 'a saved English beats an Italian browser')
  assert.deepEqual(langFromQuery('?lang=it&play=flagle', LANGUAGES.map(l => l.code)), { code: 'it', search: '?play=flagle' })
  // An English browser in Rome's time zone, or one that also lists Italian, is nudged towards it.
  assert.deepEqual(H.decideLanguage(null, ['en-US'], 'Europe/Rome', offered), { lang: 'en', auto: true, nudge: 'it' })
  assert.deepEqual(H.decideLanguage(null, ['en-US', 'it-IT'], 'America/New_York', offered), { lang: 'en', auto: true, nudge: 'it' })
  // In the picker, the sheet and Settings, from any language.
  for (const now of ['en', 'de', 'es', 'pt', 'fr', 'it', 'pl']) assert.ok(pickerLanguages(now).some(l => l.code === 'it'), now)
  // Italy's flag by default; a player's own region shows its flag.
  const flag = browser => flagFor('it', IT.flag, browser)
  for (const [browser, want] of [[['it-IT'], 'it'], [['it'], 'it'], [['en-US'], 'it'], [['it-CH'], 'ch'], [['it-SM'], 'sm'], [['it-VA'], 'va']])
    assert.equal(flag(browser), want, String(browser))
  // Its zones (Italy, San Marino, the Vatican) wake the day it's offered ...
  for (const [zone, country] of [['Europe/Rome', 'it'], ['Europe/San_Marino', 'sm'], ['Europe/Vatican', 'va']]) {
    assert.equal(H.nudgeFor('en', ['en-US'], zone, ['en', 'it']), 'it', zone)
    assert.equal(H.zoneFlag('it', ['en-US'], zone), country, zone)
  }
  // ... and Switzerland stays German's zone: a Swiss browser that lists Italian is nudged by its languages.
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Zurich', ['en', 'de', 'it']), 'de')
  assert.equal(H.nudgeFor('en', ['en-US', 'it-CH'], 'Europe/Zurich', ['en', 'de', 'it']), 'it')
  withBrowser(['it-IT'], () => {
    I.usePack('it', PACKS.it)
    try {
      assert.equal(I.t('Settings'), 'Impostazioni')
      assert.equal(I.t('{n} games await', { n: 1 }), '1 gioco ti aspetta')
      assert.equal(I.t('{n} games await', { n: 59 }), '59 giochi ti aspettano')
      assert.equal(I.t('{n}-day streak', { n: 1 }), '1 giorno di fila')
      assert.equal(I.t('{n}-day streak', { n: 0 }), '0 giorni di fila', 'zero is plural in Italian, as Intl has it: no PLURAL_OF_ZERO')
      assert.equal(I.t('A sentence nobody translated'), 'A sentence nobody translated')
      assert.equal(I.t('View all {games} games and {tools} tools, A to Z', { games: 90, tools: 3 }), 'Vedi tutti i 90 giochi e i 3 strumenti, dalla A alla Z', '"dalla A alla Z" stays')
      assert.equal(I.t('{name}’s picture', { name: 'Alice' }), 'Immagine di Alice')
      assert.equal(I.locale(), 'it-IT')
      assert.equal(I.num(5000), '5.000', 'Italian groups four digits, where Intl writes 5000')
      assert.equal(I.num(50000), '50.000')
      assert.equal(I.num(1234567), '1.234.567')
      assert.equal(I.num(999), '999')
      assert.equal(I.num(3.5), '3,5')
      assert.equal(I.localDate('2026-12-08'), '8 dicembre 2026')
      assert.equal(I.localDate('2026-12-01'), '1 dicembre 2026')
      assert.equal(I.localShortDate('2026-12-01'), (new Date(2026, 11, 1)).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }))
      assert.equal(I.localMonthYear('November 2026'), 'novembre 2026')
      assert.equal(`${I.t('Language')}${I.punct(':')} Italiano`, 'Lingua: Italiano', 'no space before a colon in Italian')
    } finally {
      I.usePack('en', null)
    }
  })
  withBrowser(['it-CH'], () => {
    I.usePack('it', PACKS.it)
    try {
      assert.equal(I.locale(), 'it-CH')
      assert.notEqual(I.num(5000), '5000', 'Ticino groups four digits too, its own way')
    } finally {
      I.usePack('en', null)
    }
  })
  // Only Italian forces the grouping: Spain still writes 5000.
  withBrowser(['es-ES'], () => { I.usePack('es', PACKS.es); try { assert.equal(I.num(5000), '5000') } finally { I.usePack('en', null) } })
})

test('Italian country names, places and capitals: the press\'s and atlases\' names, with the overrides', () => {
  I.usePack('it', PACKS.it)
  const name = code => P.countryName(code, FLAGS.find(f => f.code === code).name)
  const sample = {
    IT: 'Italia', DE: 'Germania', US: 'Stati Uniti', GB: 'Regno Unito', NL: 'Paesi Bassi', ES: 'Spagna', FR: 'Francia',
    JP: 'Giappone', MX: 'Messico', BR: 'Brasile', ZA: 'Sudafrica', EG: 'Egitto', AE: 'Emirati Arabi Uniti', CH: 'Svizzera', SM: 'San Marino',
    // overrides
    CD: 'RD Congo', CG: 'Repubblica del Congo', CI: 'Costa d’Avorio', MM: 'Myanmar', PS: 'Palestina', XK: 'Kosovo', CZ: 'Repubblica Ceca',
    MK: 'Macedonia del Nord', SZ: 'Eswatini', BY: 'Bielorussia', TR: 'Turchia', TL: 'Timor Est', KG: 'Kirghizistan', KZ: 'Kazakistan',
    VA: 'Città del Vaticano',
  }
  for (const [code, want] of Object.entries(sample)) assert.equal(name(code), want, code)
  for (const f of FLAGS) assert.ok(name(f.code).length > 2 && name(f.code) !== f.code, f.code)
  for (const [en, it] of [['England', 'Inghilterra'], ['Scotland', 'Scozia'], ['Wales', 'Galles'], ['Northern Ireland', 'Irlanda del Nord'],
    ['Falkland Islands', 'Isole Falkland'], ['Greenland', 'Groenlandia'], ['Puerto Rico', 'Porto Rico'], ['Gibraltar', 'Gibilterra'],
    ['French Guiana', 'Guyana francese'], ['New Caledonia', 'Nuova Caledonia'], ['Faroe Islands', 'Isole Fær Øer'], ['Hong Kong', 'Hong Kong']])
    assert.equal(P.placeName(en), it, en)
  for (const [en, it] of [['London', 'Londra'], ['Paris', 'Parigi'], ['Berlin', 'Berlino'], ['Beijing', 'Pechino'], ['Moscow', 'Mosca'],
    ['Vienna', 'Vienna'], ['Rome', 'Roma'], ['Mexico City', 'Città del Messico'], ['New Delhi', 'Nuova Delhi'], ['Tokyo', 'Tokyo'],
    ['Washington, D.C.', 'Washington'], ['Cairo', 'Il Cairo'], ['Havana', 'L’Avana'], ['Brussels', 'Bruxelles'], ['Copenhagen', 'Copenaghen'],
    ['Warsaw', 'Varsavia'], ['Lisbon', 'Lisbona'], ['Zagreb', 'Zagabria'], ['Kyiv', 'Kiev'], ['Santiago', 'Santiago'], ['Lima', 'Lima']])
    assert.equal(P.capitalName(en), it, en)
  // A capital's name also names the cities and regions spelt like it: the Dominican Republic's Santiago stays Santiago.
  assert.equal(P.cityName('Santiago'), 'Santiago')
  assert.equal(P.regionName('Santiago'), 'Santiago')
  I.usePack('en', null)
})

test('Italian grammar: every country has its article, gender and in/to form, and t() joins article and preposition after filling', async () => {
  const { contractItalian, IT_IN_ARTICLE, IT_AT_ALLE, IT_AT_A } = await src('i18n/grammar.ts')
  const { nameIn, caseOf, IT } = await src('i18n/countryCase.ts')
  // The rule on its own.
  assert.equal(contractItalian('la bandiera di il Brasile e di gli Stati Uniti'), 'la bandiera del Brasile e degli Stati Uniti')
  assert.equal(contractItalian('di lo Yemen, di l’Italia, di i Paesi Bassi, di le Filippine, di la Francia'), 'dello Yemen, dell’Italia, dei Paesi Bassi, delle Filippine, della Francia')
  assert.equal(contractItalian('a il Brasile, da gli Stati Uniti, su la Francia, a l’Italia, da lo Yemen'), 'al Brasile, dagli Stati Uniti, sulla Francia, all’Italia, dallo Yemen')
  assert.equal(contractItalian("di l'Italia"), "dell'Italia", 'a straight apostrophe too')
  assert.equal(contractItalian('in la Francia, in il Brasile, in l’Iran, in lo Yemen'), 'in Francia, in Brasile, in Iran, in Yemen', 'a singular name drops its article after "in"')
  assert.equal(contractItalian('in il Regno Unito, in la Repubblica Ceca, in la Città del Vaticano'), 'nel Regno Unito, nella Repubblica Ceca, nella Città del Vaticano', 'but not these')
  assert.equal(contractItalian('in gli Stati Uniti, in i Paesi Bassi, in le Filippine, in le Maldive, in le Bahamas'), 'negli Stati Uniti, nei Paesi Bassi, nelle Filippine, alle Maldive, alle Bahamas')
  assert.equal(contractItalian('in Cuba, in Malta, in Singapore, in Haiti, in Antigua e Barbuda'), 'a Cuba, a Malta, a Singapore, ad Haiti, ad Antigua e Barbuda', 'island and city states')
  assert.equal(contractItalian('in Israele, in Andorra, in El Salvador, in Europa, in Baviera'), 'in Israele, in Andorra, in El Salvador, in Europa, in Baviera')
  assert.equal(contractItalian('di Il Cairo, a L’Avana, a La Valletta, di La Paz'), 'del Cairo, all’Avana, a La Valletta, di La Paz', 'a capital\'s own article: Il and L’ join, La stays')
  assert.equal(contractItalian('a Amsterdam, a Atene, a Berlino, a Haiti'), 'ad Amsterdam, ad Atene, a Berlino, ad Haiti')
  assert.equal(contractItalian('Di il Brasile. In la Francia. In Cuba. In gli Stati Uniti. A Amsterdam.'), 'Del Brasile. In Francia. A Cuba. Negli Stati Uniti. Ad Amsterdam.', 'a capital at a sentence start stays')
  assert.equal(contractItalian('di lo stesso, a la carte, dalla A alla Z, di Alice, da i tuoi amici, indipendente, Italia il'), 'di lo stesso, a la carte, dalla A alla Z, di Alice, da i tuoi amici, indipendente, Italia il', 'only an article before a name, whole words')
  // Every country Globalio uses has its article, gender and in/to form, under the name shown.
  assert.deepEqual(FLAGS.filter(f => !IT[f.code]).map(f => f.code), [], 'countryCase.ts → IT')
  for (const [code, e] of Object.entries(IT)) {
    assert.match(e.gender, /^(m|f|mp|fp)$/, code)
    assert.match(e.at, /^(in|nel|nella|nei|negli|nelle|a|ad|alle) /, code)
    const bare = e.forms[0] === e.name
    assert.equal(bare && /^(a|ad) /.test(e.at), IT_AT_A.includes(e.name), `${code}: IT_AT_A`)
    assert.equal(e.at.startsWith('alle '), IT_AT_ALLE.includes(e.name), `${code}: IT_AT_ALLE`)
    assert.equal(/^(nel|nella) /.test(e.at), IT_IN_ARTICLE.includes(e.name), `${code}: IT_IN_ARTICLE`)
    assert.equal(e.gender.endsWith('p'), /^(i|gli|le) /.test(e.forms[0]), `${code}: a plural takes i, gli or le`)
  }
  // In t(), once the placeholders are in: "in {country}" gives every country's in/to form ...
  const key = '{country} (test)'
  I.usePack('it', { ...PACKS.it, messages: { ...PACKS.it.messages, [key]: 'in {country}' } })
  try {
    const off = FLAGS.map(f => [f.code, I.t(key, { country: nameIn(f.code, f.name, 'dat') })]).filter(([code, got]) => got !== IT[code].at)
    assert.deepEqual(off, [], 'grammar.ts and countryCase.ts → IT agree')
    // ... and "di", "a" and "più grande di" read right for the ones that trip people up.
    I.usePack('it', { ...PACKS.it, messages: { ...PACKS.it.messages, [key]: 'la bandiera di {country} · in {country} · a {country} · più grande di {country}' } })
    const say = code => I.t(key, { country: nameIn(code, FLAGS.find(f => f.code === code).name, 'dat') })
    for (const [code, want] of [
      ['IT', 'la bandiera dell’Italia · in Italia · all’Italia · più grande dell’Italia'],
      ['FR', 'la bandiera della Francia · in Francia · alla Francia · più grande della Francia'],
      ['BR', 'la bandiera del Brasile · in Brasile · al Brasile · più grande del Brasile'],
      ['US', 'la bandiera degli Stati Uniti · negli Stati Uniti · agli Stati Uniti · più grande degli Stati Uniti'],
      ['NL', 'la bandiera dei Paesi Bassi · nei Paesi Bassi · ai Paesi Bassi · più grande dei Paesi Bassi'],
      ['GB', 'la bandiera del Regno Unito · nel Regno Unito · al Regno Unito · più grande del Regno Unito'],
      ['YE', 'la bandiera dello Yemen · in Yemen · allo Yemen · più grande dello Yemen'],
      ['ZW', 'la bandiera dello Zimbabwe · in Zimbabwe · allo Zimbabwe · più grande dello Zimbabwe'],
      ['PH', 'la bandiera delle Filippine · nelle Filippine · alle Filippine · più grande delle Filippine'],
      ['MV', 'la bandiera delle Maldive · alle Maldive · alle Maldive · più grande delle Maldive'],
      ['CU', 'la bandiera di Cuba · a Cuba · a Cuba · più grande di Cuba'],
      ['IL', 'la bandiera di Israele · in Israele · a Israele · più grande di Israele'],
      ['HT', 'la bandiera di Haiti · ad Haiti · ad Haiti · più grande di Haiti'],
      ['AG', 'la bandiera di Antigua e Barbuda · ad Antigua e Barbuda · ad Antigua e Barbuda · più grande di Antigua e Barbuda'],
      ['IR', 'la bandiera dell’Iran · in Iran · all’Iran · più grande dell’Iran'],
      ['HN', 'la bandiera dell’Honduras · in Honduras · all’Honduras · più grande dell’Honduras'],
      ['CZ', 'la bandiera della Repubblica Ceca · nella Repubblica Ceca · alla Repubblica Ceca · più grande della Repubblica Ceca'],
      ['SV', 'la bandiera di El Salvador · in El Salvador · a El Salvador · più grande di El Salvador'],
      ['AE', 'la bandiera degli Emirati Arabi Uniti · negli Emirati Arabi Uniti · agli Emirati Arabi Uniti · più grande degli Emirati Arabi Uniti'],
    ]) assert.equal(say(code), want, code)
    const fr = FLAGS.find(f => f.code === 'FR'), cu = FLAGS.find(f => f.code === 'CU')
    assert.equal(caseOf(fr, 'acc'), 'la Francia', 'one form, whatever the German case')
    assert.equal(caseOf(fr, 'nom', true), 'La Francia', 'a sentence start')
    assert.equal(caseOf(cu, 'nom', true), 'Cuba')
    assert.equal(nameIn('US', 'United States', 'nom', true), 'Gli Stati Uniti')
    assert.equal(nameIn('IT', 'Italy', 'nom', true), 'L’Italia')
    // The real sentences that take a name with its article read right once translated.
    I.usePack('it', { ...PACKS.it, messages: { ...PACKS.it.messages, 'Borders {country}…': 'Confina con {country}…', "{a} doesn't border {b}.": 'Nessun confine tra {a} e {b}.' } })
    assert.equal(I.t('Borders {country}…', { country: nameIn('PY', 'Paraguay', 'acc') }), 'Confina con il Paraguay…')
    assert.equal(I.t("{a} doesn't border {b}.", { a: nameIn('PT', 'Portugal', 'dat'), b: nameIn('FR', 'France', 'dat') }), 'Nessun confine tra il Portogallo e la Francia.')
  } finally {
    I.usePack('en', null)
  }
})

/** Where an Italian string breaks glossary-it.md's typography: the
 *  typographic apostrophe ’ (never ', so never "E'" for "È"), « » for quotes
 *  with no space inside, and no space before : ; ! ? or %. */
function italianTypography(s) {
  const bad = []
  const at = (i, what) => bad.push(`${what} at «${s.slice(Math.max(0, i - 12), i + 3)}»`)
  if (s.includes("'")) at(s.indexOf("'"), 'a straight apostrophe (write ’; È, not E\')')
  if (s.includes('"')) at(s.indexOf('"'), 'straight quotes (write «…»)')
  for (const m of s.matchAll(/[   ][:;!?%]/g)) at(m.index + 1, `a space before "${m[0].trim()}"`)
  for (const m of s.matchAll(/«[  ]/g)) at(m.index, 'a space after "«"')
  for (const m of s.matchAll(/[  ]»/g)) at(m.index + 1, 'a space before "»"')
  return bad
}

test('Italian typography: every Italian string has ’ for the apostrophe, « » for quotes and no space before : ; ! ? %', () => {
  // The rule itself.
  assert.deepEqual(italianTypography('Lingua: Italiano · Bravo! Pronto? Sì; «Vera o bot?» · 39% · 2:3 · l’Italia · È così'), [])
  for (const wrong of ['Lingua : Italiano', 'Bravo !', 'Pronto ?', '« Vera »', '39 %', 'l\'Italia', "E' così", 'dice "sì"'])
    assert.ok(italianTypography(wrong).length > 0, wrong)
  // Every Italian string, in every part (an English text kept on purpose, as Demonyms' subtitle, is left alone).
  const bad = []
  for (const [k, v] of Object.entries(PACKS.it.messages)) {
    if (v === k) continue
    for (const form of typeof v === 'string' ? [v] : Object.values(v)) for (const b of italianTypography(form)) bad.push(`${k}: ${b}`)
  }
  for (const names of [PACKS.it.countryNames, PACKS.it.placeNames, PACKS.it.capitals])
    for (const n of Object.values(names)) if (n.includes("'")) bad.push(`${n}: a straight apostrophe (write ’)`)
  assert.deepEqual(bad, [], 'glossary-it.md → Typography')
})

test('typed answers take the Italian and the English name, ignoring case, accents, hyphens and apostrophes', async () => {
  I.usePack('it', PACKS.it)
  const list = FLAGS.map(f => ({ ...f }))
  const by = code => list.find(f => f.code === code)
  const exact = (code, typed) => PICK.isExactName(by(code), typed)
  for (const [code, typed] of [
    ['IT', ['Italia', 'italia', 'ITALIA', 'Italy']], ['DE', ['Germania', 'germania', 'Germany']],
    ['US', ['Stati Uniti', 'stati uniti', 'gli Stati Uniti', 'USA', 'America', 'United States']],
    ['GB', ['Regno Unito', 'il Regno Unito', 'Gran Bretagna', 'Inghilterra', 'United Kingdom']],
    ['NL', ['Paesi Bassi', 'i Paesi Bassi', 'Olanda', 'Netherlands']], ['JP', ['Giappone', 'Japan']],
    ['CI', ['Costa d’Avorio', "Costa d'Avorio", 'costa d avorio', 'Ivory Coast']], ['CD', ['RD Congo', 'RDC', 'Repubblica Democratica del Congo', 'Congo-Kinshasa', 'DR Congo']],
    ['CG', ['Repubblica del Congo', 'Congo-Brazzaville']], ['MM', ['Myanmar', 'Birmania']],
    ['VA', ['Città del Vaticano', 'Citta del Vaticano', 'Vaticano', 'Santa Sede', 'Vatican City']], ['AE', ['Emirati Arabi Uniti', 'EAU', 'UAE']],
    ['CZ', ['Repubblica Ceca', 'Cechia', 'Czechia']], ['PE', ['Perù', 'Peru', "Peru'"]], ['ZA', ['Sudafrica', 'Sud Africa', 'South Africa']],
    ['MU', ['Mauritius', 'isola di Mauritius']], ['TR', ['Turchia', 'Türkiye', 'Turkey']], ['CH', ['Svizzera', 'Switzerland']],
  ]) for (const t of typed) assert.ok(exact(code, t), `${code}: ${t}`)
  assert.equal(PICK.pickOnEnter(PICK.matchNames(list, 'stati uniti'), 'stati uniti')?.code, 'US')
  assert.equal(PICK.matchNames(list, 'Germ')[0]?.code, 'DE')
  assert.ok(PICK.matchNames(list, 'Svi').some(f => f.code === 'CH'))
  assert.deepEqual(PICK.didYouMean(list, 'Germaina').map(f => f.code), ['DE'], 'a typo in Italian still finds it')
  const { judgeLineage } = await src('utils/lineage.ts')
  for (const [code, typed] of [['AT', 'Austria'], ['HU', 'Ungheria'], ['HU', 'Hungary']]) assert.equal(judgeLineage(code, typed).correct, true, typed)
  I.usePack('en', null)
  assert.ok(!PICK.isExactName(FLAGS.map(f => ({ ...f })).find(f => f.code === 'DE'), 'Germania'), 'in English, only the English names')
})

// ── Polish ─────────────────────────────────────────────────────────────────

test('Polish is offered: the browser picks it with Poland\'s flag, Warsaw\'s zone nudges, and t() in Polish', () => {
  const PL = LANGUAGES.find(l => l.code === 'pl')
  assert.deepEqual({ ...PL, load: undefined, loadData: undefined, offer: undefined },
    { code: 'pl', name: 'Polski', flag: 'pl', load: undefined, loadData: undefined, offer: undefined })
  assert.deepEqual(PL.offer, ['Globalio jest też po polsku', 'Zmień'])
  const offered = offeredLanguages().map(l => l.code)
  assert.ok(offered.includes('pl') && complete('pl'))
  // A Polish browser opens in Polish.
  assert.deepEqual(detectLanguage(null, ['pl-PL', 'en'], offered), { lang: 'pl', auto: true })
  assert.deepEqual(detectLanguage(null, ['pl', 'de'], offered), { lang: 'pl', auto: true })
  assert.deepEqual(detectLanguage(null, ['en-US', 'pl-PL'], offered), { lang: 'en', auto: true }, 'the first language the browser lists wins')
  assert.deepEqual(detectLanguage('pl', ['en-US'], offered), { lang: 'pl', auto: false }, 'a ?lang=pl link (a saved choice) opens it')
  assert.deepEqual(detectLanguage('en', ['pl-PL'], offered), { lang: 'en', auto: false }, 'a saved English beats a Polish browser')
  assert.deepEqual(langFromQuery('?lang=pl&play=flagle', LANGUAGES.map(l => l.code)), { code: 'pl', search: '?play=flagle' })
  // An English browser in Warsaw's time zone, or one that also lists Polish, is nudged towards it.
  assert.deepEqual(H.decideLanguage(null, ['en-US'], 'Europe/Warsaw', offered), { lang: 'en', auto: true, nudge: 'pl' })
  assert.deepEqual(H.decideLanguage(null, ['en-US', 'pl-PL'], 'America/New_York', offered), { lang: 'en', auto: true, nudge: 'pl' })
  // In the picker, the sheet and Settings, from any language.
  for (const now of ['en', 'de', 'es', 'pt', 'fr', 'it', 'pl']) assert.ok(pickerLanguages(now).some(l => l.code === 'pl'), now)
  for (const [browser, want] of [[['pl-PL'], 'pl'], [['pl'], 'pl'], [['en-US'], 'pl']]) assert.equal(flagFor('pl', PL.flag, browser), want, String(browser))
  assert.equal(H.nudgeFor('en', ['en-US'], 'Europe/Warsaw', ['en', 'pl']), 'pl')
  assert.equal(H.zoneFlag('pl', ['en-US'], 'Europe/Warsaw'), 'pl')
  withBrowser(['pl-PL'], () => {
    I.usePack('pl', PACKS.pl)
    try {
      assert.equal(I.t('Settings'), 'Ustawienia')
      assert.equal(I.t('A sentence nobody translated'), 'A sentence nobody translated')
      // Three forms for counts: one, few (2–4, 22–24, but not 12–14) and many (0, 5–21, 25…).
      const flags = n => I.t(['{n} flag', '{n} flags'], { n })
      for (const [n, want] of [[1, '1 flaga'], [2, '2 flagi'], [4, '4 flagi'], [5, '5 flag'], [11, '11 flag'], [12, '12 flag'], [14, '14 flag'],
        [21, '21 flag'], [22, '22 flagi'], [24, '24 flagi'], [25, '25 flag'], [0, '0 flag'], [102, '102 flagi'], [112, '112 flag'], [1001, '1001 flag']])
        assert.equal(flags(n), want, `${n}`)
      assert.equal(I.t('{n} games await', { n: 1 }), 'Czeka na ciebie 1 gra')
      assert.equal(I.t('{n} games await', { n: 3 }), 'Czekają na ciebie 3 gry')
      assert.equal(I.t('{n} games await', { n: 59 }), 'Czeka na ciebie 59 gier')
      assert.equal(I.t('{n}-day streak', { n: 1 }), '1 dzień z rzędu')
      assert.equal(I.t('{n}-day streak', { n: 3 }), '3 dni z rzędu')
      assert.equal(I.t('{n}-day streak', { n: 0 }), '0 dni z rzędu', 'zero takes "many", as Intl has it: no PLURAL_OF_ZERO')
      assert.equal(I.t('Last {n} days', { n: 1 }), 'Ostatni dzień', 'a singular may drop {n}')
      assert.equal(I.t('{n} guesses left', { n: 2 }), 'Zostały 2 próby')
      assert.equal(I.t('{n} guesses left', { n: 5 }), 'Zostało 5 prób')
      assert.equal(I.t('View all {games} games and {tools} tools, A to Z', { games: 90, tools: 3 }), 'Zobacz wszystkie gry (90) i narzędzia (3) od A do Z')
      assert.equal(I.t('{name}’s picture', { name: 'Alice' }), 'Zdjęcie profilowe: Alice')
      assert.equal(I.locale(), 'pl-PL')
      // Polish groups from five digits, with a no-break space, as Intl writes it and Polish style has it.
      assert.equal(I.num(5000), '5000', 'four digits stay together')
      assert.equal(I.num(50000), '50 000')
      assert.equal(I.num(1234567), '1 234 567')
      assert.equal(I.num(3.5), '3,5')
      assert.equal(I.localDate('2026-12-08'), '8 grudnia 2026', 'the month in the genitive')
      assert.equal(I.localDate('2026-12-01'), '1 grudnia 2026')
      assert.equal(I.localShortDate('2026-12-01'), (new Date(2026, 11, 1)).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' }))
      assert.equal(I.localMonthYear('November 2026'), 'listopad 2026', 'a month and year stand alone, in the nominative')
      assert.equal(I.t('Playing since {month}', { month: I.localMonthYear('November 2026') }), 'W grze od: listopad 2026')
      assert.equal(`${I.t('Language')}${I.punct(':')} Polski`, 'Język: Polski', 'no space before a colon in Polish')
    } finally {
      I.usePack('en', null)
    }
  })
  // Every Polish part but the shell and places waits for its translator or is done: empty, or
  // every key of its German counterpart (the completeness test checks a started one).
  for (const [f, part] of PARTS.pl) if (!['pl.ts', 'pl/places.ts'].includes(f)) {
    const ref = PARTS[REF].find(([g]) => partName(REF, g) === partName('pl', f))[1]
    const n = Object.keys(part.messages ?? {}).length
    assert.ok(n === 0 || n >= Object.keys(ref.messages).filter(k => !DATA_NAMES.has(k)).length, `${f}: empty, or complete`)
  }
})

test('Polish plurals: every one has its one, few and many forms (and other, for fractions)', () => {
  const bad = []
  for (const [k, v] of Object.entries(PACKS.pl.messages)) {
    if (typeof v === 'string') continue
    for (const form of ['one', 'few', 'many', 'other']) if (!v[form]) bad.push(`${k}: no "${form}" (write plural(one, few, many) from src/i18n/types.ts)`)
    if (Object.keys(v).some(form => !['one', 'few', 'many', 'other'].includes(form))) bad.push(`${k}: Polish has one, few, many and other`)
  }
  assert.deepEqual(bad, [])
  // The rule the forms follow is Intl's.
  const r = new Intl.PluralRules('pl')
  assert.deepEqual([1, 2, 3, 4, 5, 12, 13, 22, 23, 25, 0].map(n => r.select(n)), ['one', 'few', 'few', 'few', 'many', 'many', 'many', 'few', 'few', 'many', 'many'])
})

test('a placeholder\'s form ({country:gen}) is Polish\'s alone, and names a case Polish has', async () => {
  const { POLISH_CASES } = await src('i18n/countryCase.ts')
  const bad = []
  for (const l of TRANSLATED) {
    for (const [k, v] of Object.entries(PACKS[l.code].messages)) {
      for (const form of typeof v === 'string' ? [v] : Object.values(v)) for (const m of form.matchAll(/\{(\w+):([a-z]+)\}/g)) {
        if (l.code !== 'pl') bad.push(`${l.code}: ${k}: ${m[0]} (only Polish declines)`)
        else if (!POLISH_CASES.includes(m[2])) bad.push(`pl: ${k}: ${m[0]} (the forms are ${POLISH_CASES.join(', ')})`)
      }
    }
  }
  assert.deepEqual(bad, [])
  // fill() reads a form from the pack; any other value, and English, stay as they are.
  I.usePack('pl', { ...PACKS.pl, messages: { ...PACKS.pl.messages, 'The flag of {country} (test)': 'Flaga {country:gen}' } })
  try {
    assert.equal(I.t('The flag of {country} (test)', { country: 'Węgry' }), 'Flaga Węgier')
    assert.equal(I.t('The flag of {country} (test)', { country: 'Atlantyda' }), 'Flaga Atlantyda', 'a name with no forms stays')
    assert.equal(I.t('The flag of {country} (test)'), 'Flaga {country:gen}', 'a placeholder with no value stays')
    assert.equal(I.fill('{country:gen} and {x}', { country: 'Polska', x: 1 }), 'Polski and 1')
  } finally {
    I.usePack('en', null)
  }
  assert.equal(I.fill('{country:gen}', { country: 'Polska' }), 'Polska', 'English declines nothing')
})

/** src/i18n/react.tsx, loaded as Node can: TypeScript stripped (it has no
 *  JSX), its own imports pointed at the modules the tests already use. */
async function reactHelpers() {
  const { createRequire } = await import('node:module')
  const { pathToFileURL } = await import('node:url')
  const ts = createRequire(import.meta.url)('typescript')
  const js = ts.transpileModule(read('src/i18n/react.tsx'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX } }).outputText
    .replace(/from "\.\/(\w+)"/g, (_, f) => `from "${pathToFileURL(path.join(ROOT, 'src/i18n', f + '.ts')).href}"`)
  // Beside node_modules, so "react" resolves as the app's.
  const dir = path.join(ROOT, 'node_modules', '.cache')
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, `i18n-react-${process.pid}.mjs`)
  fs.writeFileSync(file, js)
  try { return await import(pathToFileURL(file).href) } finally { fs.rmSync(file, { force: true }) }
}

test('tr() gives a bold country its form and its preposition, as t() gives a plain one', async () => {
  const { tr } = await reactHelpers()
  const { createElement: h } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const html = (key, vars) => renderToStaticMarkup(h('p', null, tr(key, vars)))
  const b = name => h('b', null, name)
  const keys = {
    'One detail of the {country} flag is wrong. (test)': 'Jeden szczegół flagi {country:gen} jest błędny.',
    'Made in {country} (test)': 'Zrobione w {country:loc}',
    'Off to {country} (test)': 'Jedziemy do {country:gen}',
    'With {country} and {link} (test)': 'Razem z {country:ins} i {link}: {country}',
  }
  I.usePack('pl', { ...PACKS.pl, messages: { ...PACKS.pl.messages, ...keys } })
  try {
    assert.equal(html('One detail of the {country} flag is wrong. (test)', { country: b('Włochy') }), '<p>Jeden szczegół flagi <b>Włoch</b> jest błędny.</p>', 'not "flagi Włochy"')
    assert.equal(html('Made in {country} (test)', { country: b('Węgry') }), '<p>Zrobione na <b>Węgrzech</b></p>')
    assert.equal(html('Made in {country} (test)', { country: b('Francja') }), '<p>Zrobione we <b>Francji</b></p>')
    assert.equal(html('Off to {country} (test)', { country: b('Kuba') }), '<p>Jedziemy na <b>Kubę</b></p>')
    assert.equal(html('Off to {country} (test)', { country: 'Kuba' }), '<p>Jedziemy na Kubę</p>', 'a plain name as ever')
    // Two placeholders, one element around a name and one around more markup, each where the translation puts it.
    const link = h('a', { href: '/x/' }, h('i', null, 'Codex'))
    assert.equal(html('With {country} and {link} (test)', { country: h('b', { className: 'c' }, 'Szwecja'), link }),
      '<p>Razem ze <b class="c">Szwecją</b> i <a href="/x/"><i>Codex</i></a>: <b class="c">Szwecja</b></p>')
    // A name with no forms stays; a number in an element is left alone.
    assert.equal(html('Off to {country} (test)', { country: b('Atlantyda') }), '<p>Jedziemy do <b>Atlantyda</b></p>')
    assert.equal(html('{n} / {total} countries lit up', { n: h('span', null, 7), total: 197 }), '<p>Rozświetlone kraje: <span>7</span> / 197</p>')
  } finally {
    I.usePack('en', null)
  }
  // English: the element as it was, no marks left behind.
  assert.equal(html('Draw the {country} flag from memory.', { country: b('Italy') }), '<p>Draw the <b>Italy</b> flag from memory.</p>')
  assert.equal(html('Unlocked {achievement}', { achievement: b('First Steps') }), '<p>Unlocked <b>First Steps</b></p>')
})

test('every tr() key in the app has its Polish, with the English\'s placeholders', async () => {
  // A form on an element's placeholder needs the element to wrap a name tr() can
  // decline: checked by the case above. Here, every literal tr() key in the app
  // has its Polish, and its placeholders are the English's.
  const keys = new Set()
  for (const f of fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter(f => /\.tsx?$/.test(f))) {
    for (const m of fs.readFileSync(path.join(ROOT, 'src', f), 'utf8').matchAll(/\btr\(\s*"((?:[^"\\]|\\.)*)"/g)) keys.add(JSON.parse(`"${m[1]}"`))
  }
  assert.ok(keys.size > 30)
  const names = s => [...s.matchAll(/\{(\w+)(?::[a-z]+)?\}/g)].map(m => m[1]).sort().join()
  for (const k of keys) {
    const v = PACKS.pl.messages[k]
    assert.ok(v, `pl: ${k}`)
    for (const form of typeof v === 'string' ? [v] : Object.values(v)) assert.equal(names(form), names(k), `pl: ${k}`)
  }
})

test('Polish country names, places and capitals: KSNG\'s names, with the overrides', () => {
  I.usePack('pl', PACKS.pl)
  const name = code => P.countryName(code, FLAGS.find(f => f.code === code).name)
  const sample = {
    PL: 'Polska', DE: 'Niemcy', US: 'Stany Zjednoczone', ES: 'Hiszpania', FR: 'Francja', IT: 'Włochy', HU: 'Węgry', JP: 'Japonia',
    MX: 'Meksyk', BR: 'Brazylia', EG: 'Egipt', AE: 'Zjednoczone Emiraty Arabskie', CH: 'Szwajcaria', FJ: 'Fidżi', PH: 'Filipiny',
    // overrides and decisions (glossary-pl.md → Names)
    GB: 'Wielka Brytania', NL: 'Holandia', CD: 'DR Konga', CG: 'Republika Konga', CI: 'Wybrzeże Kości Słoniowej', MM: 'Mjanma',
    PS: 'Palestyna', XK: 'Kosowo', CZ: 'Czechy', MK: 'Macedonia Północna', SZ: 'Eswatini', TL: 'Timor Wschodni', KG: 'Kirgistan',
    CV: 'Republika Zielonego Przylądka', ZA: 'Republika Południowej Afryki', CF: 'Republika Środkowoafrykańska', KR: 'Korea Południowa',
    DO: 'Dominikana', SV: 'Salwador', VA: 'Watykan', AD: 'Andora',
  }
  for (const [code, want] of Object.entries(sample)) assert.equal(name(code), want, code)
  for (const f of FLAGS) assert.ok(name(f.code).length > 2 && name(f.code) !== f.code, f.code)
  for (const [en, pl] of [['England', 'Anglia'], ['Scotland', 'Szkocja'], ['Wales', 'Walia'], ['Northern Ireland', 'Irlandia Północna'],
    ['Falkland Islands', 'Falklandy'], ['Greenland', 'Grenlandia'], ['Puerto Rico', 'Portoryko'], ['Gibraltar', 'Gibraltar'],
    ['French Guiana', 'Gujana Francuska'], ['Faroe Islands', 'Wyspy Owcze'], ['Hong Kong', 'Hongkong'], ['Bermuda', 'Bermudy']])
    assert.equal(P.placeName(en), pl, en)
  for (const [en, pl] of [['Warsaw', 'Warszawa'], ['London', 'Londyn'], ['Paris', 'Paryż'], ['Berlin', 'Berlin'], ['Beijing', 'Pekin'],
    ['Moscow', 'Moskwa'], ['Vienna', 'Wiedeń'], ['Rome', 'Rzym'], ['Mexico City', 'Meksyk'], ['New Delhi', 'Nowe Delhi'], ['Tokyo', 'Tokio'],
    ['Washington, D.C.', 'Waszyngton'], ['Cairo', 'Kair'], ['Havana', 'Hawana'], ['Brussels', 'Bruksela'], ['Copenhagen', 'Kopenhaga'],
    ['Vilnius', 'Wilno'], ['Kyiv', 'Kijów'], ['Lisbon', 'Lizbona'], ['Santiago', 'Santiago'], ['Lima', 'Lima'], ['Victoria', 'Victoria']])
    assert.equal(P.capitalName(en), pl, en)
  assert.equal(P.cityName('Santiago'), 'Santiago')
  I.usePack('en', null)
})

test('Polish grammar: every country has its five other cases, gender and prepositions, and t() reads "w", "do" and "z" after filling', async () => {
  const { prepositionsPolish, PL_ON } = await src('i18n/grammar.ts')
  const { nameIn, caseOf, PL, POLISH_CASES } = await src('i18n/countryCase.ts')
  // The rule on its own.
  assert.equal(prepositionsPolish('w Węgrzech, w Kubie, w Filipinach, w Polsce, w Niemczech'), 'na Węgrzech, na Kubie, na Filipinach, w Polsce, w Niemczech')
  assert.equal(prepositionsPolish('do Węgier, do Kuby, do Ukrainy, do Haiti, do Polski'), 'na Węgry, na Kubę, na Ukrainę, na Haiti, do Polski')
  assert.equal(prepositionsPolish('w Francji, w Włoszech, w Wietnamie, w Wenezueli, w Wielkiej Brytanii'), 'we Francji, we Włoszech, w Wietnamie, w Wenezueli, w Wielkiej Brytanii')
  assert.equal(prepositionsPolish('z Szwecji, z Słowacji, z Stanów Zjednoczonych, z Sri Lanki, z Zjednoczonych Emiratów Arabskich'), 'ze Szwecji, ze Słowacji, ze Stanów Zjednoczonych, ze Sri Lanki, ze Zjednoczonych Emiratów Arabskich')
  assert.equal(prepositionsPolish('z Serbii, z Senegalu, z Zambii, z Szanghaju, z Polski'), 'z Serbii, z Senegalu, z Zambii, z Szanghaju, z Polski')
  assert.equal(prepositionsPolish('W Kubie. W Francji. Do Węgier. Z Szwecji.'), 'Na Kubie. We Francji. Na Węgry. Ze Szwecji.', 'a capital at a sentence start stays')
  assert.equal(prepositionsPolish('w ogóle, z flagą, do końca, w wieku, z Kubą'), 'w ogóle, z flagą, do końca, w wieku, z Kubą', 'only before a name, whole words')
  // Every country Globalio uses has its forms, under the name shown.
  assert.deepEqual(FLAGS.filter(f => !PL[f.code]).map(f => f.code), [], 'countryCase.ts → PL')
  for (const [code, e] of Object.entries(PL)) {
    assert.match(e.gender, /^(m|f|n|p)$/, code)
    assert.deepEqual(Object.keys(e.cases), POLISH_CASES, code)
    for (const c of POLISH_CASES) assert.ok(e.cases[c] && e.cases[c].trim() === e.cases[c], `${code} ${c}`)
    assert.match(e.at, /^(w|we|na) /, code)
    assert.match(e.from, /^(z|ze) /, code)
    assert.deepEqual(e.forms, [e.name, e.name, e.name], `${code}: nameIn() gives the nominative, whatever the German case`)
  }
  // grammar.ts's "na" countries are the table's.
  assert.deepEqual(PL_ON.map(r => r.join(' / ')).sort(),
    Object.values(PL).filter(e => e.at.startsWith('na ')).map(e => [e.cases.loc, e.cases.gen, e.cases.acc].join(' / ')).sort(), 'grammar.ts → PL_ON')
  // Plural names, and names that never change.
  for (const code of ['DE', 'HU', 'CZ', 'IT', 'CN', 'IN', 'US', 'AE', 'PH', 'MV', 'KM', 'BS', 'SC', 'MH', 'SB', 'ST', 'VC'])
    assert.equal(PL[code].gender, 'p', `${code} is plural`)
  for (const code of ['FJ', 'PE', 'HT', 'CL', 'TG', 'MC', 'SM', 'BI', 'ZW', 'CD'])
    assert.ok(POLISH_CASES.every(c => PL[code].cases[c] === PL[code].name), `${code} never changes`)
  // In t(), once the placeholders are in: every country's in, to and from, and every case ...
  const key = '{country} (test)'
  I.usePack('pl', { ...PACKS.pl, messages: { ...PACKS.pl.messages, [key]: 'w {country:loc} · do {country:gen} · z {country:gen}' } })
  try {
    const off = FLAGS.map(f => [f.code, I.t(key, { country: nameIn(f.code, f.name, 'dat') })]).filter(([code, got]) => got !== `${PL[code].at} · ${PL[code].to} · ${PL[code].from}`)
    assert.deepEqual(off, [], 'grammar.ts and countryCase.ts → PL agree')
    I.usePack('pl', { ...PACKS.pl, messages: { ...PACKS.pl.messages, [key]: '{country}|{country:gen}|{country:dat}|{country:acc}|{country:ins}|{country:loc}' } })
    for (const f of FLAGS) {
      const e = PL[f.code]
      assert.equal(I.t(key, { country: P.nameOf(f) }), [e.name, ...POLISH_CASES.map(c => e.cases[c])].join('|'), `${f.code}: nameOf() too`)
    }
    // ... and the ones that trip people up read right.
    I.usePack('pl', { ...PACKS.pl, messages: { ...PACKS.pl.messages, [key]: 'flaga {country:gen} · w {country:loc} · do {country:gen} · z {country:gen} · graniczy z {country:ins} · dzięki {country:dat} · za {country:acc}' } })
    const say = code => I.t(key, { country: nameIn(code, FLAGS.find(f => f.code === code).name, 'acc') })
    for (const [code, want] of [
      ['PL', 'flaga Polski · w Polsce · do Polski · z Polski · graniczy z Polską · dzięki Polsce · za Polskę'],
      ['DE', 'flaga Niemiec · w Niemczech · do Niemiec · z Niemiec · graniczy z Niemcami · dzięki Niemcom · za Niemcy'],
      ['HU', 'flaga Węgier · na Węgrzech · na Węgry · z Węgier · graniczy z Węgrami · dzięki Węgrom · za Węgry'],
      ['FR', 'flaga Francji · we Francji · do Francji · z Francji · graniczy z Francją · dzięki Francji · za Francję'],
      ['IT', 'flaga Włoch · we Włoszech · do Włoch · z Włoch · graniczy z Włochami · dzięki Włochom · za Włochy'],
      ['US', 'flaga Stanów Zjednoczonych · w Stanach Zjednoczonych · do Stanów Zjednoczonych · ze Stanów Zjednoczonych · graniczy ze Stanami Zjednoczonymi · dzięki Stanom Zjednoczonym · za Stany Zjednoczone'],
      ['SE', 'flaga Szwecji · w Szwecji · do Szwecji · ze Szwecji · graniczy ze Szwecją · dzięki Szwecji · za Szwecję'],
      ['UA', 'flaga Ukrainy · na Ukrainie · na Ukrainę · z Ukrainy · graniczy z Ukrainą · dzięki Ukrainie · za Ukrainę'],
      ['CU', 'flaga Kuby · na Kubie · na Kubę · z Kuby · graniczy z Kubą · dzięki Kubie · za Kubę'],
      ['PH', 'flaga Filipin · na Filipinach · na Filipiny · z Filipin · graniczy z Filipinami · dzięki Filipinom · za Filipiny'],
      ['FJ', 'flaga Fidżi · na Fidżi · na Fidżi · z Fidżi · graniczy z Fidżi · dzięki Fidżi · za Fidżi'],
      ['GB', 'flaga Wielkiej Brytanii · w Wielkiej Brytanii · do Wielkiej Brytanii · z Wielkiej Brytanii · graniczy z Wielką Brytanią · dzięki Wielkiej Brytanii · za Wielką Brytanię'],
      ['CI', 'flaga Wybrzeża Kości Słoniowej · na Wybrzeżu Kości Słoniowej · na Wybrzeże Kości Słoniowej · z Wybrzeża Kości Słoniowej · graniczy z Wybrzeżem Kości Słoniowej · dzięki Wybrzeżu Kości Słoniowej · za Wybrzeże Kości Słoniowej'],
      ['LK', 'flaga Sri Lanki · na Sri Lance · na Sri Lankę · ze Sri Lanki · graniczy ze Sri Lanką · dzięki Sri Lance · za Sri Lankę'],
      ['MX', 'flaga Meksyku · w Meksyku · do Meksyku · z Meksyku · graniczy z Meksykiem · dzięki Meksykowi · za Meksyk'],
      ['CD', 'flaga DR Konga · w DR Konga · do DR Konga · z DR Konga · graniczy z DR Konga · dzięki DR Konga · za DR Konga'],
    ]) assert.equal(say(code), want, code)
    const fr = FLAGS.find(f => f.code === 'FR')
    assert.equal(caseOf(fr, 'acc'), 'Francja', 'the nominative, whatever the German case')
    assert.equal(caseOf(fr, 'nom', true), 'Francja')
    // A sentence's start, two countries, and a place that isn't a country (the UK's nations).
    I.usePack('pl', { ...PACKS.pl, messages: { ...PACKS.pl.messages, [key]: 'W {country:loc} i między {a:ins} a {b:ins}, z {c:gen}.' } })
    assert.equal(I.t(key, { country: 'Węgry', a: 'Francja', b: 'Niemcy', c: P.placeName('Scotland') }), 'Na Węgrzech i między Francją a Niemcami, ze Szkocji.')
  } finally {
    I.usePack('en', null)
  }
})

/** Where a Polish string breaks glossary-pl.md's typography: „…” for quotes
 *  (never " or « »), the en dash with spaces for a dash (never a spaced
 *  hyphen), and no space before : ; ! ? or %. */
function polishTypography(s) {
  const bad = []
  const at = (i, what) => bad.push(`${what} at „${s.slice(Math.max(0, i - 12), i + 3)}”`)
  if (s.includes('"')) at(s.indexOf('"'), 'straight quotes (write „…”)')
  if (/[«»“]/.test(s.replace(/„[^„”]*”/g, ''))) at(s.search(/[«»“]/), 'other quotes (write „…”)')
  if ((s.match(/„/g) ?? []).length !== (s.match(/”/g) ?? []).length) at(s.indexOf('„'), 'an unclosed „')
  if (s.includes("'")) at(s.indexOf("'"), 'a straight apostrophe (write ’)')
  for (const m of s.matchAll(/ - /g)) at(m.index + 1, 'a hyphen as a dash (write –)')
  for (const m of s.matchAll(/[   ][:;!?%]/g)) at(m.index + 1, `a space before "${m[0].trim()}"`)
  return bad
}

test('Polish typography: every Polish string has „…” for quotes, – for a dash and no space before : ; ! ? %', () => {
  // The rule itself.
  assert.deepEqual(polishTypography('Język: Polski · Brawo! Gotowe? Tak; „Prawdziwa czy bot?” · 39% · 2:3 · Na dziś zrobione – wróć jutro · Nuku’alofa'), [])
  for (const wrong of ['Język : Polski', 'Brawo !', 'Gotowe ?', '"Tak"', '« Tak »', '“Tak”', '„Tak', '39 %', 'Rock\'n\'roll', 'zrobione - wróć'])
    assert.ok(polishTypography(wrong).length > 0, wrong)
  // Every Polish string, in every part (an English text kept on purpose, as Demonyms' subtitle, is left alone).
  const bad = []
  for (const [k, v] of Object.entries(PACKS.pl.messages)) {
    if (v === k) continue
    for (const form of typeof v === 'string' ? [v] : Object.values(v)) for (const b of polishTypography(form)) bad.push(`${k}: ${b}`)
  }
  for (const names of [PACKS.pl.countryNames, PACKS.pl.placeNames, PACKS.pl.capitals])
    for (const n of Object.values(names)) if (n.includes("'")) bad.push(`${n}: a straight apostrophe (write ’)`)
  assert.deepEqual(bad, [], 'glossary-pl.md → Typography')
})

test('a count num() has written picks the plural form as the number does', () => {
  assert.deepEqual(['1145', '50 000', '50\u00a0000', '5.000', '5,000', '5’000', '12', '0'].map(I.countOf), [1145, 50000, 50000, 5000, 5000, 5000, 12, 0])
  assert.deepEqual(['3,5', '1.5', '12a', '', 'Polska', '1 2'].map(I.countOf), [undefined, undefined, undefined, undefined, undefined, undefined])
  withBrowser(['pl-PL'], () => {
    I.usePack('pl', PACKS.pl)
    try {
      const peoples = n => I.t('{n} flags of peoples, cultures & nations · by region', { n: I.num(n) })
      assert.match(peoples(1145), /^1145 flag narodów/, 'not "1145 flagi"')
      assert.match(peoples(1142), /^1142 flagi narodów/)
      assert.match(peoples(21), /^21 flag narodów/)
      assert.match(I.t(['{n} flag', '{n} flags'], { n: I.num(12500) }), /^12\s500 flag$/)
    } finally {
      I.usePack('en', null)
    }
  })
  assert.equal(I.t(['{n} flag', '{n} flags'], { n: '1' }), '1 flag', 'English too')
})

test('typed answers take the Polish and the English name, ignoring case, accents, ł, hyphens and apostrophes', async () => {
  I.usePack('pl', PACKS.pl)
  const list = FLAGS.map(f => ({ ...f }))
  const by = code => list.find(f => f.code === code)
  const exact = (code, typed) => PICK.isExactName(by(code), typed)
  for (const [code, typed] of [
    ['PL', ['Polska', 'polska', 'POLSKA', 'Poland']], ['HU', ['Węgry', 'Wegry', 'wegry', 'Hungary']], ['LV', ['Łotwa', 'Lotwa', 'lotwa', 'Latvia']],
    ['BY', ['Białoruś', 'Bialorus', 'Belarus']], ['DE', ['Niemcy', 'RFN', 'Germany']], ['US', ['Stany Zjednoczone', 'USA', 'Ameryka', 'United States']],
    ['GB', ['Wielka Brytania', 'Zjednoczone Królestwo', 'Anglia', 'UK', 'United Kingdom']], ['NL', ['Holandia', 'Niderlandy', 'Netherlands']],
    ['CI', ['Wybrzeże Kości Słoniowej', 'Wybrzeze Kosci Sloniowej', "Côte d'Ivoire", 'Ivory Coast']], ['CD', ['DR Konga', 'Demokratyczna Republika Konga', 'DRK', 'DR Congo']],
    ['CG', ['Republika Konga', 'Kongo', 'Kongo-Brazzaville']], ['ZA', ['Republika Południowej Afryki', 'RPA', 'South Africa']], ['MM', ['Mjanma', 'Birma', 'Myanmar']],
    ['CZ', ['Czechy', 'Republika Czeska', 'Czechia']], ['CH', ['Szwajcaria', 'Switzerland']], ['SV', ['Salwador', 'El Salvador']], ['FJ', ['Fidżi', 'Fidzi', 'Fiji']],
    ['ST', ['Wyspy Świętego Tomasza i Książęca', 'Wyspy Swietego Tomasza i Ksiazeca', 'São Tomé i Príncipe']], ['CV', ['Republika Zielonego Przylądka', 'Wyspy Zielonego Przylądka', 'Cape Verde']],
    // Lower case and without diacritics, as people type on a phone.
    ['DE', ['niemcy']], ['CZ', ['czechy']], ['GB', ['wielka brytania', 'zjednoczone krolestwo']], ['NL', ['holandia', 'niderlandy']],
    ['CI', ['wybrzeze kosci sloniowej']], ['LV', ['LOTWA']], ['IT', ['Włochy', 'Wlochy']], ['ES', ['Hiszpania']], ['UA', ['Ukraina']],
  ]) for (const t of typed) assert.ok(exact(code, t), `${code}: ${t}`)
  assert.equal(PICK.pickOnEnter(PICK.matchNames(list, 'wegry'), 'wegry')?.code, 'HU')
  assert.equal(PICK.matchNames(list, 'Niem')[0]?.code, 'DE')
  assert.ok(PICK.matchNames(list, 'Szwaj').some(f => f.code === 'CH'))
  assert.deepEqual(PICK.didYouMean(list, 'Niemczy').map(f => f.code), ['DE'], 'a typo in Polish still finds it')
  const { judgeLineage } = await src('utils/lineage.ts')
  for (const [code, typed] of [['AT', 'Austria'], ['HU', 'Węgry'], ['HU', 'Wegry'], ['HU', 'Hungary']]) assert.equal(judgeLineage(code, typed).correct, true, typed)
  I.usePack('en', null)
  assert.ok(!PICK.isExactName(FLAGS.map(f => ({ ...f })).find(f => f.code === 'DE'), 'Niemcy'), 'in English, only the English names')
})

test('no name or alias in any language is another country\'s name', () => {
  const owner = new Map()
  for (const f of FLAGS) {
    for (const n of [f.name, ...(PICK.COUNTRY_ALIASES[f.code] ?? [])]) owner.set(PICK.normName(n), f.code)
  }
  const clash = []
  for (const l of TRANSLATED) {
    I.usePack(l.code, PACKS[l.code])
    const mine = new Map()
    for (const f of FLAGS) {
      for (const n of P.localNames(f.code)) {
        const key = PICK.normName(n)
        const o = owner.get(key)
        if (o && o !== f.code) clash.push(`${l.code}: ${f.code} ${n} = ${o}`)
        if (mine.has(key) && mine.get(key) !== f.code) clash.push(`${l.code}: ${f.code} ${n} = ${mine.get(key)} (in ${l.code})`)
        mine.set(key, f.code)
      }
    }
  }
  I.usePack('en', null)
  assert.deepEqual(clash, [])
})

test('Abroad and Native Names: each difficulty\'s example is a real name of that tier the language still plays; the posters speak it', async () => {
  const CN = await src('utils/countryNames.ts')
  const CA = await src('utils/citiesAbroad.ts')
  const cities = await src('data/citiesAbroad.ts')
  const countries = await src('data/countriesAbroad.ts')
  const natives = await src('data/nativeNames.ts')
  const poster = read('src/components/GamePoster.tsx')
  for (const l of TRANSLATED) {
    I.usePack(l.code, PACKS[l.code])
    const games = [
      ['Cities Abroad', CA.TIER_SAMPLES_IN[l.code] ?? CA.TIER_SAMPLES, cities.ABROAD_NAMES, CA.playableCityNames(cities.ABROAD_NAMES, cities.ABROAD_CITIES)],
      ['Countries Abroad', CN.COUNTRIES_ABROAD_SAMPLES_IN[l.code] ?? CN.COUNTRIES_ABROAD_SAMPLES, countries.NAMES, CN.playableNames(countries.NAMES)],
      ['Native Names', CN.NATIVE_NAMES_SAMPLES_IN[l.code] ?? CN.NATIVE_NAMES_SAMPLES, natives.NAMES, CN.playableNames(natives.NAMES, true)],
    ]
    for (const [game, samples, names, playable] of games) {
      for (const [tier, s] of Object.entries(samples)) {
        const n = names.find(x => x.name === s.name && x.langs.includes(s.lang))
        assert.equal(n?.tier, tier, `${l.code} ${game}: ${s.name} is a ${tier} name in ${s.lang}`)
        assert.ok(playable.includes(n), `${l.code} ${game}: ${s.name} gives the answer away in ${l.name}`)
      }
    }
    assert.match(poster, new RegExp(`\\n  ${l.code}: \\{\\n    stamps: \\{`), `GamePoster.tsx: STAMPS_IN.${l.code}`)
  }
  I.usePack('en', null)
  assert.match(read('src/components/CountriesAbroadScreen.tsx'), /localSamples: COUNTRIES_ABROAD_SAMPLES_IN/)
})

// ── The note to players ────────────────────────────────────────────────────

test('the translation note: in Settings under the picker, with a prefilled report link, in every language', async () => {
  const settings = read('src/components/SettingsScreen.tsx')
  const at = k => settings.indexOf(k)
  assert.ok(at('<LanguageList />') > 0 && at('<LanguageList />') < at('<TranslationNote') && at('<TranslationNote') < at('{SUPPORTER_LIVE &&'), 'picker first, then the note')
  const R = await src('i18n/report.ts')
  for (const l of TRANSLATED) {
    I.usePack(l.code, PACKS[l.code])
    R.noteScreen('play tab'); R.noteScreen('settings')
    const href = R.reportHref()
    const question = I.t('What reads oddly or looks wrong? Copy the words if you can:')
    I.usePack('en', null)
    assert.ok(href.startsWith(`mailto:sjoudrie@gmail.com?subject=${encodeURIComponent(`Globalio translation (${l.name})`)}&body=`), href)
    const body = decodeURIComponent(href.split('&body=')[1])
    assert.ok(body.includes(`Language: ${l.name} (${l.code})`), body)
    assert.match(body, /Screen: play tab/, 'the screen before Settings')
    assert.ok(body.includes(question) && question !== 'What reads oddly or looks wrong? Copy the words if you can:', `${l.code}: the question in the language`)
  }
  assert.match(DE.messages['This translation is new.'], /^Globalio auf Deutsch ist neu\./)
  assert.match(PACKS.es.messages['This translation is new.'], /^Globalio en español es nuevo\./)
  // The About page (in English, like every content page) names the offered
  // translations in one English paragraph and points to this note in the app,
  // rather than repeating it in every language.
  const about = read('scripts/prerender.mjs')
  const aboutPage = about.slice(about.indexOf('function aboutPage()'), about.indexOf('function contactPage()'))
  assert.match(aboutPage, /<h2>Languages<\/h2>/)
  assert.match(aboutPage, /OFFERED\.filter\(l => l\.code !== 'en'\)/)
  assert.match(aboutPage, /Settings → Language/)
  assert.doesNotMatch(aboutPage, /<section lang=/)
})

// ── Data text shown in play (src/i18n/de/content.ts) ───────────────────────

test('Codex overviews, World Cup blurbs, Flag News stories and Atlas hints and clues are translated in every complete language, wired where shown', async () => {
  const { CODEX_SUMMARIES } = await src('data/codex.ts')
  const { WORLD_CUP_2026, WC_BLURB } = await src('data/worldCup2026.ts')
  const N = await src('data/flagNews.ts')
  const { FLAG_NEWS_LATEST } = await src('data/flagNewsLatest.ts')
  const { STRINGS, ROWS } = await src('data/atlasWhen.ts')
  // Every World Cup team has an overview or blurb (never the fun-fact fallback).
  assert.deepEqual(WORLD_CUP_2026.filter(team => !CODEX_SUMMARIES[team.code] && !WC_BLURB[team.code]).map(team => team.code), [])
  const sets = {
    'Codex overview': Object.values(CODEX_SUMMARIES),
    'World Cup blurb': Object.values(WC_BLURB),
    'Flag News': [FLAG_NEWS_LATEST.title, ...N.FLAG_NEWS.flatMap(n => [
      n.title, n.body, n.oldLabel, n.newLabel, n.oldFlag && N.oldAltOf(n), n.newFlag && N.newAltOf(n),
    ])],
    'Atlas': ROWS.flatMap(r => [STRINGS[r[4]], ...r[5].map(c => STRINGS[c[0]])]),
  }
  for (const [set, texts] of Object.entries(sets)) assert.ok(texts.filter(Boolean).length > 0, `${set}: no texts found`)
  for (const l of COMPLETE) {
    const missing = Object.entries(sets).flatMap(([set, texts]) =>
      [...new Set(texts.filter(Boolean))].filter(k => typeof PACKS[l.code].messages[k] !== 'string' || PACKS[l.code].messages[k] === k).map(k => `${set}: ${k}`))
    assert.deepEqual(missing, [], `add these to src/i18n/${l.code}/content.ts`)
  }
  // Each is translated where it's shown.
  for (const [f, re] of [
    ['src/components/CodexCountry.tsx', /\{t\(entry\.summary\)\}/],
    ['src/components/WorldCupScreen.tsx', /\{t\(summary\)\}/],
    ['src/components/FlagNewsCard.tsx', /\{t\(n\.title\)\}/],
    ['src/components/FlagNewsScreen.tsx', /\{t\(item\.title\)\}[\s\S]*\{t\(item\.body\)\}/],
    ['src/components/FlagNewsScreen.tsx', /t\(item\.oldLabel\)[\s\S]*t\(item\.newLabel\)[\s\S]*alt=\{t\(oldAltOf\(item\)\)\}[\s\S]*alt=\{t\(newAltOf\(item\)\)\}/],
    ['src/components/AtlasScreen.tsx', /\{t\(map\.hint\)\}[\s\S]*\{t\(c\.text\)\}/],
  ]) assert.match(read(f), re, `${f} shows the text through t()`)
})

// ── Data text: country facts and tips (src/i18n/de/facts.ts) ───────────────

test('every country\'s fun fact and tip is translated in every complete language, and reaches the screen through t()', async () => {
  const english = FLAGS.flatMap(f => [f.funFact, f.distinguishingTip])
  const have = new Set(english)
  for (const l of TRANSLATED) {
    const facts = (await src(`i18n/${l.code}/facts.ts`)).default.messages
    // A new country, or a fact whose English changed, needs its translation here.
    const missing = FLAGS.flatMap(f => [f.funFact, f.distinguishingTip].filter(k => !facts[k]).map(k => `${f.code}: ${k}`))
    if (COMPLETE.includes(l)) assert.deepEqual(missing, [], `add the translation to src/i18n/${l.code}/facts.ts, keyed by the exact English`)
    // And nothing left over from an English text that has since changed.
    assert.deepEqual(Object.keys(facts).filter(k => !have.has(k)), [], `${l.code}: a fact or tip that is no longer in src/data/flags.ts`)
  }
  I.usePack('de', DE)
  const at = FLAGS.find(f => f.code === 'AT')
  assert.match(I.t(at.funFact), /Akkon/)
  assert.match(I.t(at.distinguishingTip), /Rot-Weiß-Rot/)
  I.usePack('en', null)
  assert.equal(I.t(at.funFact), at.funFact, 'English is untouched')
  // Each screen that shows them translates them where they're shown.
  const shown = {
    'src/components/QuizScreen.tsx': [/t\(q\.target\.funFact\)/, /t\(q\.target\.distinguishingTip\)/],
    'src/components/CodexCountry.tsx': [/t\(flag\.funFact\)/, /t\(flag\.distinguishingTip\)/],
    'src/components/MainTabs.tsx': [/t\(fotd\.funFact\)/],
    'src/components/FunFactScreen.tsx': [/t\(card\.fact\)/, /t\(card\.tip\)/],
    'src/components/FlagGachaScreen.tsx': [/t\(f\.funFact\)/],
    'src/components/FlashcardsScreen.tsx': [/t\(f\.funFact\)/, /t\(f\.distinguishingTip\)/],
    'src/components/DescribeItScreen.tsx': [/t\(target\.distinguishingTip\)/],
    'src/components/FlagIdentifierScreen.tsx': [/t\(country\.distinguishingTip\)/],
    'src/components/WorldCupScreen.tsx': [/t\(rec\.funFact\)/],
    'src/components/ConfusablesScreen.tsx': [/t\(round\.target\.distinguishingTip\)/],
    'src/components/TheComposerScreen.tsx': [/t\(target\.distinguishingTip\)/],
    'src/components/FlagOutlineScreen.tsx': [/t\(answer\.funFact\)/],
  }
  for (const [f, res] of Object.entries(shown)) for (const re of res) assert.match(read(f), re, f)
})
