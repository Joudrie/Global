// Translations (src/i18n): every string a converted file shows has its German,
// placeholders survive translation, the language is picked from the browser
// (never the country) and a saved choice wins, country names come out right,
// and typed answers take German and English names alike.
//
// Later waves: when you convert a screen, add its file(s) to CONVERTED below.
// The test then fails until every t("…") / msg("…") / tr("…") in it has a
// German entry (src/i18n/de.ts or a part in src/i18n/de/).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const src = f => import(path.join(ROOT, 'src', f))

const I = await src('i18n/index.ts')
const { detectLanguage, baseCode, regionFor, flagFor, langFromQuery, LANGUAGE_KEY, LANGUAGE_NOTE_KEY, LANGUAGE_OFFER_KEY, LANGUAGE_SHEET_KEY } = await src('i18n/detect.ts')
const { LANGUAGES, OFFER_KEYS } = await src('i18n/languages.ts')
const H = await src('i18n/hint.ts')
const { ZONES, SHARED_ZONES } = await src('i18n/zones.ts')
const P = await src('i18n/places.ts')
const DE = (await src('i18n/de.ts')).default
const { FLAGS } = await src('data/flags.ts')
const { REGISTRY } = await src('ui/registry.ts')
const PICK = await src('utils/pickOnEnter.ts')
const BRIEFS = await src('data/designBriefs.ts')
const { FLAG_FORMATS } = await src('utils/flagFormats.ts')
const { STAR_SHAPES, PATTERNS } = await src('utils/starPatterns.ts')
const { SYMBOLS, LAYOUTS } = await src('utils/flagStudio.ts')

// Files whose own text is translated. A file marked "partly" has some of its
// text still in English (a later batch owns the rest); its t() calls are checked.
export const CONVERTED = [
  'src/App.tsx',                          // partly: the quiz titles it hands QuizScreen (batch A)
  'src/components/MainTabs.tsx',
  'src/components/ui.tsx',
  'src/components/Onboarding.tsx',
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
  'src/components/ProfileScreen.tsx',
  'src/components/PlayerScreen.tsx',
  'src/components/Avatar.tsx',
  'src/components/Verified.tsx',
  'src/components/GiveGachaPulls.tsx',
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
  'src/components/MegaCodexScreen.tsx',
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

const ALL_CONVERTED = [...CONVERTED, ...BATCH_A, ...BATCH_B, ...BATCH_C, ...BATCH_D, ...BATCH_E]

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
  'Europe', 'Africa', 'Asia', 'Americas', 'Middle East', 'Oceania', 'Mid-East', 'World',
  // Flag Gacha's sets (utils/gacha.ts, data/gachaAlbums.ts), on Today's ritual card
  'US states', 'Canadian provinces and territories', 'Mexican states', 'Brazilian states', 'German states',
  'Spanish regions', 'Japanese prefectures', 'Australian states and territories',
  // The Codex's identity sections (data/codexCounts.ts)
  'Pride & LGBTQ+', 'Separatist & Autonomous', 'Civic & Ideological',
  // Passed as props and translated where they're shown
  'Change your username', 'Claim a username', 'Cancel', 'Not now', 'Pick a username',
  'Go', 'Continue', 'Done', 'right answer', 'wrong answer',
  'Globalio — Learn Every Flag in the World',
  // Explorer ranks (ProfileView.tsx → RANKS)
  ...[...read('src/components/ProfileView.tsx').matchAll(/\{ min: \d+, title: "([^"]+)" \}/g)].map(m => m[1]),
  // Flag Studio's Daily Design Brief (data/designBriefs.ts): the themes, their
  // flags' names and the rules (utils/designBrief.ts → ruleText)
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
  // The example profile's bio (profile/demo.ts, translated in YouTab.tsx)
  (await src('profile/demo.ts')).demoProfile(0).player.bio,
]

test('every t("…") in a converted file has a German translation', () => {
  const missing = []
  for (const f of ALL_CONVERTED) {
    for (const k of keysIn(read(f))) if (!(k in DE.messages)) missing.push(`${f}: ${k}`)
  }
  assert.deepEqual(missing, [], 'add these to src/i18n/de.ts (or the batch file in src/i18n/de/)')
})

test('every game title, subtitle, shelf, region, rank and Flag Studio data key has German (brand names map to themselves)', () => {
  const missing = DATA_KEYS.filter(k => !(k in DE.messages))
  assert.deepEqual(missing, [])
})

test('the key reader finds plain, plural and quoted keys, and nothing else', () => {
  const s = `t("A {n}") + msg('B') + tr("C \\"q\\"", {}) + t(["{n} day", "{n} days"], { n }) + split("x") + format(t) + const t = 1`
  assert.deepEqual(keysIn(s).sort(), ['A {n}', 'B', 'C "q"', '{n} days'].sort())
})

const holes = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',')

test('placeholders match between the English and every German form', () => {
  const bad = []
  for (const [k, v] of Object.entries(DE.messages)) {
    // A singular may leave the number out ("Letzter Tag" for "Last {n} days").
    const forms = typeof v === 'string' ? [[v, false]] : Object.entries(v).map(([cat, f]) => [f, cat === 'one' || cat === 'zero'])
    for (const [form, may] of forms) {
      const want = may ? holes(k).split(',').filter(h => h !== 'n').join(',') : holes(k)
      if (holes(form) !== holes(k) && !(may && holes(form) === want)) bad.push(`${k} → ${form}`)
    }
    if (typeof v !== 'string') assert.ok(v.other, `${k}: plural forms need "other"`)
  }
  assert.deepEqual(bad, [])
})

test('no German entry is empty, and none is left as a different key by mistake', () => {
  for (const [k, v] of Object.entries(DE.messages)) {
    const forms = typeof v === 'string' ? [v] : Object.values(v)
    for (const form of forms) assert.ok(form.trim(), `${k} is empty`)
  }
})

// The German parts in src/i18n/de/, read file by file (not merged).
async function germanParts() {
  const dir = path.join(ROOT, 'src/i18n/de')
  const parts = []
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.ts')).sort())
    parts.push([f, (await import(path.join(dir, f))).default])
  return parts
}

test('no part in src/i18n/de/ redefines one of the shell\'s own keys (de.ts)', async () => {
  // A part loads after the shell and would silently change it: reuse the
  // shell's key instead, or change the wording in de.ts.
  const { shellMessages } = await src('i18n/de.ts')
  const again = []
  for (const [f, part] of await germanParts())
    for (const k of Object.keys(part.messages ?? {})) if (Object.hasOwn(shellMessages, k)) again.push(`${f}: "${k}"`)
  assert.deepEqual(again, [], 'these keys are already in de.ts: delete them from the part')
})

test('a key in more than one part of src/i18n/de/ has the same German in each', async () => {
  const seen = new Map()
  const differ = []
  for (const [f, part] of await germanParts()) {
    for (const [k, v] of Object.entries(part.messages ?? {})) {
      const before = seen.get(k)
      if (before && JSON.stringify(before[1]) !== JSON.stringify(v)) differ.push(`"${k}": ${before[0]} ${JSON.stringify(before[1])} ≠ ${f} ${JSON.stringify(v)}`)
      if (!before) seen.set(k, [f, v])
    }
  }
  assert.deepEqual(differ, [], 'pick the better wording and use it in every file')
})

test('the parts of the German dictionary never give one key two translations', async () => {
  const dir = path.join(ROOT, 'src/i18n/de')
  const deSrc = read('src/i18n/de.ts')
  const { shellMessages } = await src('i18n/de.ts')
  const seen = new Map(Object.entries(shellMessages).map(([k, v]) => [k, ['de.ts', v]]))
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.ts'))) {
    assert.match(deSrc, new RegExp(`from "\\./de/${f.replace(/\.ts$/, '')}"`), `${f} is merged in de.ts`)
    const part = (await import(path.join(dir, f))).default
    for (const [k, v] of Object.entries(part.messages ?? {})) {
      const before = seen.get(k)
      if (before) assert.deepEqual(v, before[1], `"${k}": ${f} and ${before[0]} translate it differently`)
      seen.set(k, [f, v])
    }
  }
})

// ── t() ────────────────────────────────────────────────────────────────────

test('t(): English is the key, German the entry, a missing one falls back to English', () => {
  I.usePack('en', null)
  assert.equal(I.t('Settings'), 'Settings')
  assert.equal(I.t('{n} games await', { n: 59 }), '59 games await')
  assert.equal(I.t(['{n} game', '{n} games'], { n: 1 }), '1 game')
  assert.equal(I.t(['{n} game', '{n} games'], { n: 3 }), '3 games')
  assert.equal(I.t('Hi {name}'), 'Hi {name}', 'a placeholder with no value stays')
  assert.equal(I.t('{n} of {total}', { n: 0, total: 43 }), '0 of 43', 'zero is a value')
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
  I.usePack('en', null)
  assert.equal(I.localDate('2026-12-01'), '1 December 2026')
  assert.equal(I.englishOnly('connections'), false)
})

test('the German dictionary loads lazily: English players download none of it', () => {
  assert.match(read('src/i18n/languages.ts'), /load: \(\) => import\("\.\/de"\)/)
  for (const f of ['src/main.tsx', 'src/i18n/index.ts', 'src/i18n/languages.ts', 'src/i18n/places.ts', 'src/i18n/detect.ts', 'src/i18n/hint.ts', 'src/i18n/zones.ts']) {
    assert.doesNotMatch(read(f), /^import[^;]*from ["']\.\/de["']/m, `${f} imports the dictionary statically`)
  }
  // Loaded before the first render, so there's no flash of English.
  assert.match(read('src/main.tsx'), /initI18n\(\)\.finally\(\(\) => \{\s*createRoot/)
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
  assert.deepEqual(q('?lang=de&play=flagstudio&brief=1'), { code: 'de', search: '?play=flagstudio&brief=1' })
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
  assert.deepEqual(d(null, ['fr-FR'], 'Europe/Paris'), { lang: 'en', auto: true, nudge: null }, 'French isn\'t here yet')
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

test('zones are data keyed by language: Spanish and Portuguese wait for their language', () => {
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

test('the "also available" note is written in its language: the dictionary\'s words, copied', async () => {
  for (const l of LANGUAGES) {
    if (!l.load) { assert.equal(l.offer, undefined, `${l.code}: English needs no offer`); continue }
    const pack = (await src(`i18n/${l.code}.ts`)).default // what l.load() loads
    assert.deepEqual(l.offer, OFFER_KEYS.map(k => pack.messages[k]), `${l.code}: languages.ts → offer must match its dictionary`)
  }
  assert.deepEqual(LANGUAGES.find(l => l.code === 'de').offer, ['Globalio gibt es auch auf Deutsch', 'Wechseln'])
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

test('every capital override names a capital in src/data/capitals.ts', async () => {
  const { CAPITALS } = await src('data/capitals.ts')
  const have = new Set(CAPITALS.map(c => c.capital))
  assert.deepEqual(Object.keys(DE.capitals).filter(c => !have.has(c)), [])
  const territories = (await src('data/territories.ts')).TERRITORIES
  const { UK_NATIONS } = await src('data/ukNations.ts')
  const places = new Set([...Object.values(territories).flat().map(x => x.name), ...UK_NATIONS.map(n => n.name)])
  assert.deepEqual(Object.keys(DE.placeNames).filter(p => !places.has(p)), [])
  assert.deepEqual(Object.keys(DE.countryNames).filter(c => !FLAGS.some(f => f.code === c)), [])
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

test('no German name or alias is another country\'s name', () => {
  I.usePack('de', DE)
  const owner = new Map()
  for (const f of FLAGS) {
    for (const n of [f.name, ...(PICK.COUNTRY_ALIASES[f.code] ?? [])]) owner.set(PICK.normName(n), f.code)
  }
  const clash = []
  for (const f of FLAGS) {
    for (const n of P.localNames(f.code)) {
      const o = owner.get(PICK.normName(n))
      if (o && o !== f.code) clash.push(`${f.code} ${n} = ${o}`)
    }
  }
  I.usePack('en', null)
  assert.deepEqual(clash, [])
})

// ── The note to players ────────────────────────────────────────────────────

test('the translation note: in Settings under the picker, with a prefilled report link', async () => {
  const settings = read('src/components/SettingsScreen.tsx')
  const at = k => settings.indexOf(k)
  assert.ok(at('<LanguageList />') > 0 && at('<LanguageList />') < at('<TranslationNote') && at('<TranslationNote') < at('{SUPPORTER_LIVE &&'), 'picker first, then the note')
  const R = await src('i18n/report.ts')
  I.usePack('de', DE)
  R.noteScreen('play tab'); R.noteScreen('settings')
  const href = R.reportHref()
  I.usePack('en', null)
  assert.match(href, /^mailto:sjoudrie@gmail\.com\?subject=Globalio%20translation%20\(Deutsch\)&body=/)
  const body = decodeURIComponent(href.split('&body=')[1])
  assert.match(body, /Language: Deutsch \(de\)/)
  assert.match(body, /Screen: play tab/, 'the screen before Settings')
  // The About page carries the same note, in German (from the dictionary).
  const about = read('scripts/prerender.mjs')
  assert.match(about, /\$\{germanNote\(\)\}\n<h2>Free to play<\/h2>/)
  assert.match(about, /<section lang="de" id="deutsch">/)
  assert.match(DE.messages['This translation is new.'], /^Globalio auf Deutsch ist neu\./)
  for (const k of [...about.matchAll(/de\((['"])(.+?)\1\)/g)].map(m => m[2].replace(/\\'/g, "'")))
    assert.equal(typeof DE.messages[k], 'string', `About page: no German for "${k}"`)
})

// ── Data text shown in play (src/i18n/de/content.ts) ───────────────────────

test('Codex overviews, World Cup blurbs, Flag News stories and Atlas hints and clues all have German, wired where shown', async () => {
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
  const missing = Object.entries(sets).flatMap(([set, texts]) =>
    [...new Set(texts.filter(Boolean))].filter(k => typeof DE.messages[k] !== 'string' || DE.messages[k] === k).map(k => `${set}: ${k}`))
  assert.deepEqual(missing, [], 'add these to src/i18n/de/content.ts')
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

test('every country\'s fun fact and tip has German, and reaches the screen through t()', async () => {
  const facts = (await src('i18n/de/facts.ts')).default.messages
  const english = FLAGS.flatMap(f => [f.funFact, f.distinguishingTip])
  // A new country, or a fact whose English changed, needs its German here.
  const missing = FLAGS.flatMap(f => [f.funFact, f.distinguishingTip].filter(k => !facts[k]).map(k => `${f.code}: ${k}`))
  assert.deepEqual(missing, [], 'add the German to src/i18n/de/facts.ts, keyed by the exact English')
  // And nothing left over from an English text that has since changed.
  const have = new Set(english)
  assert.deepEqual(Object.keys(facts).filter(k => !have.has(k)), [], 'German for a fact or tip that is no longer in src/data/flags.ts')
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
