// UI regressions found in QA, checked in the source (the tests run in Node,
// with no browser): layouts that broke at 320px, focus that jumped, copy
// that pointed at a feature that's switched off.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const components = fs.readdirSync(path.join(ROOT, 'src/components')).filter(f => f.endsWith('.tsx'))

/** Every `<input …/>` / `<textarea …/>` tag in a file, with its attributes. */
const fields = s => [...s.matchAll(/<(input|textarea)\b[\s\S]*?\/>/g)].map(m => m[0])

test('a text box that flexes in a row can shrink (no sideways scroll at 320px)', () => {
  // An <input> is ~20 characters wide by default; with flex: 1 and no
  // minWidth: 0 it pushed Flag Outline's Guess button off a 320px screen.
  const bad = []
  for (const f of components) {
    for (const tag of fields(read(`src/components/${f}`))) {
      if (tag.startsWith('<input') && /\bflex: 1\b/.test(tag) && !/minWidth: 0/.test(tag)) bad.push(`${f}: ${tag.slice(0, 80)}`)
    }
  }
  assert.deepEqual(bad, [])
})

test('Edit profile sets itself up once, so saving a choice never moves the focus', () => {
  // Its setup (focus the heading, scroll to the designs, Escape) depended on
  // onClose, a new function on every render of the You tab: each saved
  // choice, the name and every sync re-ran it and the focus jumped away.
  const s = read('src/components/ProfileEditor.tsx')
  const setup = s.slice(s.indexOf('useEffect(() => {\n    const back'), s.indexOf('const save ='))
  assert.match(setup, /close\.current\(\)/, 'Escape closes through the ref')
  assert.match(setup, /\}, \[\]\)/, 'the setup effect has no dependencies')
  assert.doesNotMatch(setup, /\[onClose\]/)
})

test('profile, account and restore text boxes show a focus ring', () => {
  const css = read('src/index.css')
  assert.match(css, /\.pf-input:focus-visible \{ outline: 2px solid/)
  for (const f of ['YouProfile', 'ClaimUsernameForm', 'ProfileEditor', 'FindPlayer', 'AccountCard', 'RestoreBackup']) {
    const s = read(`src/components/${f}.tsx`)
    for (const tag of fields(s)) {
      if (/type="(file|radio|checkbox)"/.test(tag)) continue
      assert.match(tag, /className="pf-input"/, `${f}: ${tag.slice(0, 60)}`)
    }
  }
  // inputStyle() in AccountCard and the editor's choice tiles used to switch the ring off.
  assert.doesNotMatch(read('src/components/AccountCard.tsx'), /outline: "none"/)
  assert.doesNotMatch(read('src/components/ProfileEditor.tsx').match(/const choice[\s\S]*?as const\)/)[0], /outline/)
})

test('Flag Fusion: the help pill is a 44px button with a name, icon-only on narrow phones', () => {
  const s = read('src/components/FlagFusionScreen.tsx')
  const help = s.slice(s.indexOf('function HelpButton'), s.indexOf('/* ── Start'))
  assert.match(help, /aria-label=\{t\("How it works"\)\}/)
  assert.match(help, /height: 44, minWidth: 44/)
  assert.match(s, /@media \(max-width: 389px\) \{ \.ff-help \{ padding: 0; \} \.ff-help-label \{ display: none; \} \}/)
})

test('no message points to the email sign-in link while it is switched off', async () => {
  const { EMAIL_SIGNIN } = await import(path.join(ROOT, 'src/accounts.ts'))
  const s = read('src/account/service.ts')
  for (const m of s.matchAll(/^(?!\s*\/\/).*email link.*$/gm)) {
    assert.match(m[0], /EMAIL_SIGNIN \?/, `unguarded: ${m[0].trim().slice(0, 90)}`)
  }
  assert.equal(typeof EMAIL_SIGNIN, 'boolean')
})

test('the Daily Game keeps its name on the card and in Restore', () => {
  assert.match(read('src/components/ProfileView.tsx'), /label: "Daily Games"/)
  const restore = read('src/components/RestoreBackup.tsx')
  assert.doesNotMatch(restore, /[Dd]aily puzzle/)
  assert.match(restore, /"Daily Games played"/)
})

test('Today carousel: the Arcade fan shows Malaysia at the back, and its flag is self-hosted', () => {
  // Japan sat at the back, where only a white corner shows: it read as a blank flag.
  const s = read('src/components/MainTabs.tsx')
  const fan = s.slice(s.indexOf('const flagFan = ('), s.indexOf('return (', s.indexOf('const flagFan = (')))
  assert.match(fan, /\{\["my", "br", "fr"\]\.map\(/)
  assert.ok(fs.existsSync(path.join(ROOT, 'public/flags/my.svg')), 'FlagImage loads /flags/<code>.svg first')
})

test('Today carousel: Crown & Succession carries a BETA pill like the app\'s own', () => {
  const s = read('src/components/MakerSlides.tsx')
  const reign = s.slice(s.indexOf('export function ReignSlide'))
  assert.match(reign, /Crown &amp; Succession<\/span>\s*<span[^>]*color: T\.amber, background: tint\(T\.amber, 0\.1\), border: `1px solid \$\{tint\(T\.amber, 0\.35\)\}` \}\}>BETA<\/span>/)
})

test('Today carousel: a "Your ad here" slide near the end invites advertisers by email', () => {
  const s = read('src/components/MainTabs.tsx')
  const deck = s.slice(s.indexOf('<HeroDeck slides={uiSlideOrder(['), s.indexOf('])} />', s.indexOf('<HeroDeck slides={uiSlideOrder([')))
  assert.match(deck, /title: t\("Your ad here"\)/)
  assert.match(deck, /eyebrow: t\("Advertise on Globalio"\)/)
  assert.match(deck, /cta: t\("Contact us"\), href: ADVERTISE_HREF/)
  assert.ok(deck.indexOf('Your ad here') > deck.indexOf('<WordUpSlide ') && deck.indexOf('Your ad here') < deck.indexOf('eyebrow: `${t("Flag of the Day")}'), 'between WordUp and Flag of the Day')
  assert.doesNotMatch(deck, /: "Advertisement"/, "our own slide, not an ad unit")
  assert.match(s, /const ADVERTISE_HREF = "mailto:sjoudrie@gmail\.com\?subject=Advertising%20on%20Globalio"/)
  // The CTA is a real link, and the whole card opens it too.
  assert.match(s, /\{href \? \(\s*<a href=\{href\}/)
})

test('Today carousel: the slides run in the order asked for, World Cup last, no fun-fact slide', () => {
  const s = read('src/components/MainTabs.tsx')
  const deck = s.slice(s.indexOf('<HeroDeck slides={uiSlideOrder(['), s.indexOf('])} />', s.indexOf('<HeroDeck slides={uiSlideOrder([')))
  const order = ['eyebrow: t("Flag Studio")', 'eyebrow: t("The Arcade")', 'eyebrow: t("The Codex")', '<WordUpSlide ', 'title: t("Your ad here")',
    'eyebrow: `${t("Flag of the Day")}', 'id: "support"', '<ReignSlide ', 'eyebrow: t("Save your progress")', 'title: t("48 nations, one summer")']
  const at = order.map(k => deck.indexOf(k))
  assert.ok(at.every(i => i >= 0), `every slide is there: ${order.filter((_, k) => at[k] < 0)}`)
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'in this order')
  assert.doesNotMatch(deck, /Did you know\?/)
  // The UI overhaul (test site) reorders them: the maker's projects and the
  // advertisers' slide go to the back; Flag Map's and World Cup's slides are left out.
  assert.match(s, /const UI_SLIDES = \["studio", "fotd", "codex", "arcade", "save", "wordup", "support", "reign", "ad"\]\n/)
  assert.match(s, /if \(!UI\) return slides\n/)
  // The save-progress slide is for signed-out players, and opens the app's own sign-in card.
  assert.match(deck, /\.\.\.\(accounts && !signedIn \? \[\{ id: "save", accent: ACCENT\.learn, eyebrow: t\("Save your progress"\), title: t\("Connect your email"\)/)
  // The bonus it promises is the one Flag Gacha grants.
  assert.match(s, /import \{ [^}]*SIGNUP_BONUS_PULLS[^}]* \} from "\.\.\/utils\/gacha"/)
  assert.match(read('src/utils/gacha.ts'), /export const SIGNUP_BONUS_PULLS = 5\n/)
  assert.match(s, /<m\.SignInPrompt why=/)
  // The Daily Expedition keeps its streak with the header's flame.
  assert.match(s, /\{streak > 0 && <FlameIcon /)
  assert.match(s, /: t\("Start a streak: ten flags a day"\)\)/)
  // Daily rituals: Flag Gacha and the Vault (Explore); on the test site
  // Daily Dig takes the Vault's place, in its own card (DailyDigRitual.tsx).
  assert.match(s, /const dailyRituals = \["gacha", DAILY_DIG_ENABLED\(\) \? "dailydig" : "explore"\]\.map\(/)
  assert.match(s, /if \(e\.id === "dailydig"\) return <DailyDigRitual key=\{e\.id\} onPlay=\{\(\) => launch\(e\)\} \/>/)
})

test('content pages list long runs of links as bulleted lists, in columns on wider screens', () => {
  const s = read('scripts/prerender.mjs')
  assert.doesNotMatch(s, /\.join\(' · '\)/, 'no inline "A · B · C" link runs')
  assert.match(s, /const linkList = links => `<ul class="index">\$\{links\.map\(a => `<li>\$\{a\}<\/li>`\)\.join\(''\)\}<\/ul>`/)
  // The historical and identity hubs show every entry as a flag card instead.
  assert.equal(s.match(/\$\{fcards\(items\.map\(/g)?.length, 2, 'the historical and identity hubs')
  assert.match(s, /@media \(min-width:640px\)\{\.index\{columns:2\}\}/)
  assert.match(s, /@media \(min-width:960px\)\{\.index\{columns:3\}\}/)
})

test('Codex: the Mega Codex button sits at the top, above the search, and the old A–Z row is gone', () => {
  const s = read('src/components/CodexScreen.tsx')
  assert.doesNotMatch(s, /MegaCodexSection/)
  assert.equal(s.match(/<MegaCodexButton \/>/g)?.length, 1)
  const beyond = s.indexOf(">{t('Beyond countries')}<")
  const button = s.indexOf('<MegaCodexButton />')
  assert.ok(button > 0 && button < s.indexOf("placeholder={t('Search every flag…')}"), 'above the search (Sean, Dec 2026)')
  assert.ok(beyond > button && beyond < s.indexOf('<EthnicCodexSection />'), 'Beyond countries still heads the other sections')
  assert.match(s, /<LineIcon name="codex" size=\{14\} color=\{T\.muted\} \/> \{t\('Mega Codex'\)\}\n/)
})

test("the phone's Back closes an overlay on the home tabs instead of leaving the site", async () => {
  // The Mega Codex wall, Edit profile and the profile and Explore sheets sat
  // on no history entry, so Android's Back gesture left Globalio.
  const hook = read('src/utils/backClose.ts')
  assert.match(hook, /window\.history\.pushState\(\{ globalio: "overlay", overlay: id \}, ""\)/)
  assert.match(hook, /if \(window\.history\.state\?\.overlay === e\.id\) return \/\/ a sheet over this one closed/, "a sheet over an overlay closes alone")
  assert.match(hook, /if \(performance\.now\(\) - e\.at < RACE_MS\) \{ push\(e\.id\); return \}/, "a Back already on its way does not close a new overlay")
  assert.match(hook, /if \(window\.history\.state\?\.overlay === e\.id\) window\.history\.back\(\)/, 'closing by hand drops the entry')
  const uses = {
    'src/components/CodexScreen.tsx': 1, 'src/components/ProfileEditor.tsx': 1,
    'src/components/ProfileView.tsx': 2, 'src/components/ExploreParts.tsx': 1,
  }
  for (const [f, n] of Object.entries(uses)) assert.equal(read(f).match(/useBackToClose\(onClose\)/g)?.length, n, f)
  const codex = read('src/components/CodexScreen.tsx')
  const wall = codex.slice(codex.indexOf('function MegaCodexWall'), codex.indexOf('function MegaCodexButton'))
  assert.match(wall, /useBackToClose\(onClose\)/)
  assert.match(wall, /aria-label=\{t\('Back'\)\}[\s\S]{0,80}width: 44, height: 44/, 'a 44px back button like every screen header')
  assert.doesNotMatch(wall, />‹<\/button>/, 'an icon, not a text glyph')
})

test('Mega Codex: A–Z ignores leading quotes, and the count has a thousands separator', async () => {
  const { titleSortKey } = await import(path.join(ROOT, 'src/utils/pickOnEnter.ts'))
  const titles = ["'Full sun' flag", 'Aachen', "'s-Hertogenbosch", '1934 eagle redesign', 'Zambia']
  assert.deepEqual([...titles].sort((a, b) => titleSortKey(a).localeCompare(titleSortKey(b))),
    ['1934 eagle redesign', 'Aachen', "'Full sun' flag", "'s-Hertogenbosch", 'Zambia'])
  assert.match(read('src/components/CodexScreen.tsx'), /\{t\('\{n\} flags', \{ n: num\(all\.length\) \}\)\}<\/div>/)
  assert.match(read('src/index.css'), /\.mega-shuffle-label \{ display: none; \}/, 'Shuffle is an icon at 320px so the title fits')
})

test('Play: View all counts games like the header does, tools apart', () => {
  const s = read('src/components/PlayTab.tsx')
  // "58 games" in the header but "All 61" on View all read as a mistake.
  assert.doesNotMatch(s, /All \{allGamesAZ\(\)\.length\}/)
  assert.match(s, /t\("\{games\} games and \{tools\} tools, A–Z", \{ games: GAME_COUNT, tools: TOOLS\.length \}\)/)
  assert.match(s, /t\("\{games\} games and \{tools\} tools · A–Z", \{ games: GAME_COUNT, tools: TOOLS\.length \}\)/)
})

test('Today at 320px: hero art and the expedition fan make room, the CTA never wraps', () => {
  const s = read('src/components/MainTabs.tsx')
  assert.match(s, /\{art && <div className="hero-art"/)
  assert.match(s, /<span className="dx-fan"/)
  assert.equal(s.match(/fontSize: 14\.5, whiteSpace: "nowrap" \}\}>\{cta\}/g)?.length, 2)
  assert.match(read('src/index.css'), /@media \(max-width: 359px\) \{\n  \.hero-art, \.dx-fan \{ display: none !important; \}/)
  assert.match(read("src/index.css"), /\.maker-blurb \{ display: -webkit-box; -webkit-line-clamp: 2;/, "Crown & Succession's blurb ran under its button")
  // The finished expedition is not a live button that does nothing.
  assert.match(s, /onClick=\{dailyDone \? undefined : onStartDaily\} disabled=\{dailyDone\}/)
  // The footer links were 17px tall, 2px apart.
  assert.match(s, /style=\{\{ display: "inline-flex", alignItems: "center", minHeight: 32, padding: "0 8px", color: T\.dim/)
})

test('The Peel: brush sizes are drawn dots, not text glyphs', () => {
  const s = read('src/components/ThePeelScreen.tsx')
  assert.doesNotMatch(s, /'·' : sz === 'medium' \? '○' : '◯'/)
  assert.match(s, /aria-pressed=\{on\}/)
  assert.match(s, /minHeight: 40/)
})

// Sean, 2026-12-16: subdivisions are always the tile grid. Regions without a
// flag keep their square with the "no flag" mark, as if one could be placed
// there later; never a list of names in its place.
test('Codex: a country whose regions have no flags still shows the tile grid, each square marked "no flag"', () => {
  const s = read('src/components/CodexCountry.tsx')
  const grid = s.slice(s.indexOf('function SubdivisionGrid'))
  assert.doesNotMatch(grid, /subRegions\.every\(sr => !sr\.flagUrl/)
  assert.doesNotMatch(grid, /has an official flag of its own/)
  assert.doesNotMatch(grid.slice(0, grid.indexOf('\n}\n')), /<ul|<li/)
  assert.match(s, /\(sr\.noFlag \|\| confirmedNoFlags\) \? <NoFlagPlaceholder \/>/)
})

test('Flag Fusion opens without naming the same colours half a million times', async () => {
  const F = await import(path.join(ROOT, 'src/utils/flagFusion.ts'))
  assert.equal(F.colourNames('#ce1126'), F.colourNames('#ce1126'), 'remembered per shade')
  assert.match(read('src/utils/flagFusion.ts'), /const NAMES_OF = new Map<string, ColourName\[\]>\(\)/)
})

test('reduced motion stops every transition and animation, inline ones too', () => {
  const css = read('src/index.css')
  const rule = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after {'))
  for (const d of ['animation-duration: 0.01ms !important', 'animation-delay: 0s !important', 'animation-iteration-count: 1 !important',
    'transition-duration: 0.01ms !important', 'transition-delay: 0s !important']) assert.ok(rule.includes(d), d)
})

test('content pages: footer links never break inside a name, and are 44px tap targets', () => {
  assert.match(read('scripts/prerender.mjs'), /\.foot a\{display:block;padding:12px 0;line-height:1\.5;white-space:nowrap;text-decoration:none\}/)
})

test("Flag Forgery's verdict speaks of the card just judged, in the past tense", () => {
  // It shows under the next card: "that's the real Uganda" sat under China.
  const s = read('src/components/ForgeryScreen.tsx')
  assert.doesNotMatch(s, /that's the real/)
  assert.match(s, /t\("Correct — that was the real \{country\}\.", \{ country: nameOf\(card\.flag\) \}\)/)
})

test('profile banner spans the column on tablets and desktops', () => {
  // With only an aspect ratio and a max height, a wide column shrank the
  // banner to 475px and left Edit profile floating beside it.
  assert.match(read('src/components/ProfileView.tsx'), /<BannerArt id=\{data\.banner\} style=\{\{ width: "100%", aspectRatio: "18 \/ 5", minHeight: 80, maxHeight: 132/)
  assert.match(read('src/components/ProfileEditor.tsx'), /<BannerArt id=\{profile\.banner\} style=\{\{ width: "100%", aspectRatio: "18 \/ 5", minHeight: 72, maxHeight: 112/)
})

test('every text box shows the same focus ring', () => {
  // About 20 game boxes switched the outline off, so only the caret showed
  // where you were typing. One rule in index.css puts the app's ring back on
  // every text field. An inline outline: none beats any stylesheet, so text
  // fields don't carry one; a bare field inside a search bar marked
  // .field-box is the exception, as the bar takes the ring.
  const css = read('src/index.css')
  assert.match(css, /:where\(input:not\(\[type=checkbox\][^)]*\), textarea, select\):where\(:focus-visible\) \{\n  outline: 2px solid #5C8CA8;/)
  assert.match(css, /\.field-box:focus-within \{ outline: 2px solid #5C8CA8;/)
  const bad = []
  for (const f of components.filter(f => !/FlagStudio/.test(f))) {
    const s = read(`src/components/${f}`)
    for (const m of s.matchAll(/<(input|textarea)\b[\s\S]*?\/>/g)) {
      if (/type="(range|checkbox|radio|file|color)"/.test(m[0]) || !/outline: "none"/.test(m[0])) continue
      if (!/className="[^"]*\bfield-box\b/.test(s.slice(Math.max(0, m.index - 400), m.index))) bad.push(`${f}:${s.slice(0, m.index).split('\n').length}`)
    }
  }
  assert.deepEqual(bad, [], 'take outline: "none" off these text fields (or put the field in a .field-box)')
})

test("Flag Outline suggests names in the app's own list, not the browser's", () => {
  const s = read('src/components/FlagOutlineScreen.tsx')
  assert.doesNotMatch(s, /<datalist|\blist="/)
  assert.match(s, /matchNames\(FLAGS\.filter\(f => !guesses\.includes\(f\.name\)\), input, 6\)/)
  assert.match(s, /className="absolute left-0 right-0 top-full mt-1 rounded-xl overflow-hidden z-10"/)
  assert.match(s, /pickOnEnter\(matches, input\)/)
})

test('Codex rows open with drawn chevrons, not text glyphs', () => {
  for (const f of components.filter(f => /^Codex/.test(f))) {
    const s = read(`src/components/${f}`)
    assert.doesNotMatch(s, />[›‹]<|'[›‹]'/, `${f}: use lucide's ChevronDown (or ChevronLeft/Right) instead`)
  }
})

test('no screen draws a chevron with a "›" or "‹" text glyph', () => {
  // Challenge Mode, Flag Sets, Gauntlet, Flashcards, Play's View all and
  // Subdivision Stats followed the Codex onto lucide's ChevronRight (rows that
  // open a page) and ChevronDown (rows that open in place), 15px (17px where
  // the glyph was larger), stroke 1.6, in the colour the glyph had.
  const uncommented = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
  for (const f of components) assert.doesNotMatch(uncommented(read(`src/components/${f}`)), /[›‹]/, `${f}: use a lucide chevron`)
  const flags = read('src/components/FlagsScreen.tsx')
  assert.equal(flags.match(/<ChevronRight size=\{15\} color=\{ACCENT\.learn\} strokeWidth=\{1\.6\} absoluteStrokeWidth aria-hidden/g)?.length, 2)
  assert.match(read('src/components/FlashcardsScreen.tsx'), /<ChevronDown size=\{17\} color=\{ACCENT\.learn\} strokeWidth=\{1\.6\} absoluteStrokeWidth aria-hidden className="codex-chev"/)
  assert.match(read('src/components/PlayTab.tsx'), /<ChevronRight size=\{17\} color=\{ACCENT\.play\} strokeWidth=\{1\.6\} absoluteStrokeWidth aria-hidden/)
})

// ── Accessibility guards (axe + Lighthouse pass, Nov 2026) ─────────────────
const uncommentJsx = s => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
/** Every opening <tag …> in JSX source, with its attributes: braces are
 *  followed to their match, so `=>` and `{{ … }}` inside an attribute don't end the tag. */
function* jsxTags(src, tag) {
  for (const m of src.matchAll(new RegExp(`<${tag}\\b`, 'g'))) {
    let depth = 0, i = m.index + tag.length + 1
    for (; i < src.length; i++) {
      const c = src[i]
      if (c === '{') depth++
      else if (c === '}') depth--
      else if (c === '>' && depth === 0 && src[i - 1] !== '=') break
    }
    yield { at: m.index, attrs: src.slice(m.index + tag.length + 1, i), end: i + 1 }
  }
}
const lineOf = (src, at) => src.slice(0, at).split('\n').length

test('ink(): accent text reads at 4.5:1 on the paper, on its own wash and as a button fill', async () => {
  const { T, ACCENT, ink, over, contrast } = await import(path.join(ROOT, 'src/ui/tokens.ts'))
  const colours = [...new Set([...Object.values(ACCENT), T.chartreuse, T.cyan, T.green, T.amber, T.warm, T.gold, T.violet, T.danger, T.muted, T.dim, T.text])]
  for (const c of colours) {
    assert.ok(contrast(ink(c), T.bg) >= 4.5, `${c} as text on the paper`)
    assert.ok(contrast(ink(c), T.surface) >= 4.5, `${c} as text on a card`)
    assert.ok(contrast(T.onAccent, ink(c, T.onAccent)) >= 4.5, `parchment text on a ${c} button`)
    const wash = over(c, 0.12)
    assert.ok(contrast(ink(c, wash), wash) >= 4.5, `${c} text on its 12% wash`)
  }
  // Terracotta, sky and sage are the mid-tones that needed it (about 3.3:1)…
  for (const c of [T.chartreuse, T.cyan, T.green]) assert.ok(contrast(c, T.bg) < 4.5 && ink(c) !== c, c)
  // …and the tokens that already pass never move.
  for (const c of [T.text, T.muted, T.dim, T.amber, T.warm, T.danger, T.violet]) assert.equal(ink(c), c)
  assert.equal(ink('rgba(0,0,0,0.5)'), 'rgba(0,0,0,0.5)', 'only opaque #rrggbb is changed')
})

test('shared buttons and pills take ink() wherever an accent carries words', () => {
  const game = read('src/components/gameUi.tsx')
  const primary = game.slice(game.indexOf('export function PrimaryButton'), game.indexOf('export function SecondaryButton'))
  assert.match(primary, /const fill = ink\(accent, T\.onAccent\)/)
  assert.match(primary, /background: disabled \? T\.surfaceHi : fill, color: disabled \? T\.dim : T\.onAccent/)
  const stat = game.slice(game.indexOf('export function HeaderStat'), game.indexOf('/* ── Action buttons'))
  assert.match(stat, /color: ink\(accent, paper\)/)
  assert.match(stat, /color: ink\(T\.muted, paper\)/)
  const ui = read('src/components/ui.tsx')
  assert.match(ui, /color: on \? ink\(tab\.accent\) : T\.dim \}\}>\{t\(tab\.label\)\}/, 'the active tab name')
  assert.match(ui, /<nav aria-label=\{t\("Tabs"\)\}/)
})

test('one <main> per page: the home tabs carry theirs, every other screen sits in App\'s', () => {
  const app = read('src/App.tsx')
  assert.match(app, /\{screen !== "home" && <main>/)
  assert.equal(uncommentJsx(app).match(/<main>/g)?.length, 1)
  for (const f of components) {
    if (f === 'MainTabs.tsx') continue
    assert.doesNotMatch(uncommentJsx(read(`src/components/${f}`)), /<main[\s>]/, `${f}: a screen inside App's <main> uses a <div>, not a second <main>`)
  }
  assert.equal(uncommentJsx(read('src/components/MainTabs.tsx')).match(/<main\b/g)?.length, 1)
  assert.match(read('src/components/MainTabs.tsx'), /<nav aria-label=\{t\("Site"\)\}/, 'two navs on Today, each named')
  const pre = read('scripts/prerender.mjs')
  assert.match(pre, /<nav aria-label="Site">/)
  assert.match(pre, /<main>\n\$\{body\}\n<\/main>/, 'content pages put their body in <main>')
  for (const f of ['public/privacy.html', 'public/terms.html']) assert.match(read(f), /<main class="wrap">/, f)
})

test('no aria-label on an element that has no role to carry it', () => {
  // A label on a plain div or span is dropped by screen readers (axe:
  // aria-prohibited-attr). Give it a role (img, group) or say it in text.
  // Flag Studio's own pass covers its files.
  const bad = []
  for (const f of components.filter(f => !/^FlagStudio/.test(f))) {
    const s = uncommentJsx(read(`src/components/${f}`))
    for (const tag of ['div', 'span', 'p']) {
      for (const t of jsxTags(s, tag)) {
        if (/\baria-label(ledby)?=/.test(t.attrs) && !/\brole=/.test(t.attrs)) bad.push(`${f}:${lineOf(s, t.at)}`)
      }
    }
  }
  assert.deepEqual(bad, [])
})

test('every icon-only button has a name', () => {
  const bad = []
  for (const f of components) {
    const s = uncommentJsx(read(`src/components/${f}`))
    const icons = new Set((s.match(/import \{([^}]*)\} from "lucide-react"/)?.[1] ?? '').split(',').map(x => x.trim().split(' as ').pop()))
    for (const t of jsxTags(s, 'button')) {
      if (/aria-label(ledby)?=|\btitle=|\{\.\.\./.test(t.attrs) || t.attrs.endsWith('/')) continue
      const inner = s.slice(t.end, s.indexOf('</button>', t.end))
      // Drop the icons (lucide's, *Icon, plain elements), then any tags: what's
      // left is text, an {expression} that prints some, or a component that may.
      const words = inner.replace(/<([A-Za-z][\w.]*)\b(?:[^<>{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\/>/g,
        (tag, name) => (/^[a-z]/.test(name) || /Icon$/.test(name) || icons.has(name) ? '' : tag))
        .replace(/<\/?[a-z][^>]*>/g, '').trim()
      if (!words) bad.push(`${f}:${lineOf(s, t.at)}`)
    }
  }
  assert.deepEqual(bad, [], 'add an aria-label to these buttons')
})

test('modal sheets keep Tab inside, close on Escape and hand the focus back', () => {
  const trap = read('src/utils/focusTrap.ts')
  assert.match(trap, /if \(modals\.length && modals\[modals\.length - 1\] !== root\) return/, 'only the top sheet holds the keyboard')
  const sheets = { 'src/components/ExploreParts.tsx': 1, 'src/components/ProfileEditor.tsx': 1, 'src/components/ProfileView.tsx': 2, 'src/components/FlagGachaScreen.tsx': 1, 'src/components/SideMenu.tsx': 1 }
  for (const [f, n] of Object.entries(sheets)) {
    const s = read(f)
    assert.equal(s.match(/if \(e\.key === "Escape"\) close\.current\(\); else keepTabInside\(e, dialog\.current\)/g)?.length, n, f)
    assert.equal(s.match(/<div ref=\{dialog\} role="dialog" aria-modal="true"/g)?.length, n, f)
    assert.equal(s.match(/back\?\.focus\?\.\(\)/g)?.length, n, `${f}: focus returns to the opener`)
  }
})

test('Flagle says each clue in words, not only in colour', () => {
  const s = read('src/components/FlagleScreen.tsx')
  assert.match(s, /const TILE_WORD: Record<Tile, string> = \{ hit: msg\("match"\), near: msg\("partial colors"\), miss: msg\("no match"\) \}/)
  assert.match(s, /role="img" aria-label=\{t\("\{label\}: \{word\}", \{ label: t\(c\.label\), word: t\(TILE_WORD\[g\.tiles\[c\.key\]\]\) \}\)\}/)
  assert.match(s, /<p role="status" className="sr-only">\{said\}<\/p>/)
  assert.doesNotMatch(s, /title=\{c\.label\} aria-label=/)
})

test('vaulted features (src/features.ts): switched off, players can neither see nor reach them; their code stays', async () => {
  const F = await import(path.join(ROOT, 'src/features.ts'))
  const R = await import(path.join(ROOT, 'src/ui/registry.ts'))
  for (const [id, entry, on] of [['flagle', R.FLAGLE_ENTRY, F.FLAGLE_ENABLED], ['connections', R.CONNECTIONS_ENTRY, F.CONNECTIONS_ENABLED]]) {
    assert.equal(entry.id, id)
    assert.ok(entry.sandbox && entry.group === 'Beta Sandbox', `${id}: last in the Beta Sandbox when it's on`)
    // On: in the registry (Play, search, View all, favourites, patch notes, ?play=). Off: nowhere.
    assert.equal(R.REGISTRY.includes(entry), on, id)
    assert.equal(R.GAMES.includes(entry), on, id)
    assert.equal(R.SWITCHED_OFF.includes(entry), !on, id)
    assert.equal(F.SWITCHED_OFF_GAMES.includes(id), !on, id)
    assert.equal(R.currentId(id), on ? id : null, `?play=${id} opens ${on ? 'it' : 'Today'}`)
    assert.ok(!R.allGamesAZ().includes(entry) || on, `${id}: View all`)
  }
  for (const k of ['FLAGLE_ENABLED', 'CONNECTIONS_ENABLED', 'DESIGN_BRIEF_ENABLED'])
    assert.match(read('src/features.ts'), new RegExp(`export const ${k} = (true|false)\\n`), `${k} is one plain switch`)
  // The screens still exist and still load lazily, each behind its switch.
  const app = read('src/App.tsx')
  assert.match(app, /const FlagleScreen = lazy\(\(\) => import\("\.\/components\/FlagleScreen"\)\)/)
  assert.match(app, /const ConnectionsScreen = lazy\(\(\) => import\("\.\/components\/ConnectionsScreen"\)\)/)
  assert.match(app, /\{FLAGLE_ENABLED && screen === "flagle" && <FlagleScreen/)
  assert.match(app, /\{CONNECTIONS_ENABLED && screen === "connections" && <ConnectionsScreen/)
  // The daily design brief: Today's card, the Edit tab's brief and ?brief=1, each behind DESIGN_BRIEF_ENABLED.
  assert.match(app, /const BRIEF_LINK = DESIGN_BRIEF_ENABLED && \(\(\) => \{/)
  assert.match(app, /if \(!DESIGN_BRIEF_ENABLED\) return\n\s+sharedDesign\.current = null/)
  assert.match(app, /startFrom=\{studioStart\.current\} openBrief=\{studioBrief\.current\}/)
  const tabs = read('src/components/MainTabs.tsx')
  assert.match(tabs, /const FlagBriefCard = lazy\(\(\) => import\("\.\/FlagBriefCard"\)/)
  assert.match(tabs, /\{DESIGN_BRIEF_ENABLED && \(\n\s+<WhenNear minHeight=\{132\}>/)
  const studio = read('src/components/FlagStudioScreen.tsx')
  assert.match(studio, /\{DESIGN_BRIEF_ENABLED && <FlagStudioBrief brief=\{brief\}/)
  assert.match(studio, /\(\(DESIGN_BRIEF_ENABLED && openBrief\) \|\| opened \|\| store\.current \? "edit" : "templates"\)/)
  assert.match(studio, /const briefMeets = DESIGN_BRIEF_ENABLED && /, 'off, no day is marked done')
  for (const f of ['FlagleScreen.tsx', 'ConnectionsScreen.tsx', 'FlagBriefCard.tsx', 'FlagStudioBrief.tsx'])
    assert.ok(fs.existsSync(path.join(ROOT, 'src/components', f)), `${f} is kept`)
})

test('Codex rows: a flag beside its own name is decorative, and every toggle says if it is open', () => {
  const s = read('src/components/CodexScreen.tsx')
  const lists = s.slice(0, s.indexOf('function MegaCodexWall'))
  assert.doesNotMatch(lists, /alt=\{(f\.name|m\.title|row\.title|a\.name)\}/)
  for (const m of lists.matchAll(/<button\s+onClick=\{\(\) => setOpen\(o => !o\)\}[^>]*>/g)) assert.match(m[0], /aria-expanded=\{open\}/)
  assert.doesNotMatch(lists, /opacity: 0\.75 \}\}/, 'no faded muted text (it fell under 3:1)')
})

// ── Accessibility leftovers (second pass, Nov 2026) ────────────────────────
test('right and wrong answers read at 4.5:1 (words) and 3:1 (borders) on every wash the games use', async () => {
  const { T, ACCENT, contrast, over } = await import(path.join(ROOT, 'src/ui/tokens.ts'))
  const { answerTone, answerWords, VERDICT_HUE } = await import(path.join(ROOT, 'src/ui/answers.ts'))
  const cases = [['right'], ['wrong'], ['right', ACCENT.codex], ['right', ACCENT.learn], ['right', T.warm], ['wrong', T.warm]]
  for (const [v, hue = VERDICT_HUE[v]] of cases) {
    for (const wash of [0, 0.08, 0.1, 0.12, 0.13, 0.15, 0.18, 0.2]) {
      const t = answerTone(v, wash, hue === VERDICT_HUE[v] ? undefined : hue)
      const under = over(hue, wash)
      for (const [bg, where] of [[under, 'its wash'], [T.bg, 'the paper'], [T.surface, 'a card']]) {
        assert.ok(contrast(t.ink, bg) >= 4.5, `${v} ${hue} words on ${where} (${wash})`)
        if (wash === 0 || bg === under) assert.ok(contrast(t.border, bg) >= 3, `${v} ${hue} border on ${where} (${wash})`)
      }
      assert.ok(contrast(T.onAccent, t.ink) >= 4.5, `${v} ${hue}: a parchment mark on the ink badge`)
    }
  }
  // Rust already passed on its 13% wash as a border; sage's border deepens only where it must.
  assert.equal(answerTone('wrong').border, T.danger)
  assert.equal(answerTone('right').border, T.green)
  assert.notEqual(answerTone('right', 0.2).border, T.green)
  assert.equal(answerWords('right'), ', right answer')
  assert.equal(answerWords('wrong'), ', wrong answer')
  assert.equal(answerWords(null), '')
})

test('answer buttons say right or wrong in words and marks, not in colour alone', () => {
  const game = read('src/components/gameUi.tsx')
  const mark = game.slice(game.indexOf('export function AnswerMark'), game.indexOf('/* ── Image-only answer buttons'))
  assert.match(mark, /const words = <span className="sr-only"> \(\{t\(VERDICT_WORDS\[verdict\]\)\}\)<\/span>/)
  assert.match(mark, /const Icon = verdict === "right" \? Check : X/, 'a lucide check or cross')
  assert.equal(mark.match(/aria-hidden/g)?.length, 2, 'the drawn mark is hidden; the words speak')
  // Every quiz that marks its answers uses the mark (and its words).
  const quizzes = ['QuizScreen', 'ReverseQuizScreen', 'CapitalQuizScreen', 'ChallengeScreen', 'GauntletScreen', 'GeoQuizScreen',
    'LanguageQuizScreen', 'ConfusablesScreen', 'IdentityFlagScreen', 'PrideRouletteScreen', 'HistoricalFlagScreen', 'AbroadScreen',
    'SpokenHereScreen', 'WhoseArmsScreen', 'LineageScreen', 'OddOneOutScreen', 'OddBorderOutScreen', 'USCityFlagScreen',
    'TwoTruthsScreen', 'HigherLowerScreen', 'StatClashScreen', 'subdivisionUi']
  for (const q of quizzes) assert.match(read(`src/components/${q}.tsx`), /<AnswerMark /, q)
  // A button named by aria-label carries the words in its label.
  for (const q of ['ReverseQuizScreen', 'ConfusablesScreen', 'OddOneOutScreen', 'AbroadScreen', 'SpokenHereScreen', 'WhoseArmsScreen']) {
    assert.match(read(`src/components/${q}.tsx`), /aria-label=\{.*\$\{answerWords\((verdict|mark|verdictOf\(i\))\)\}/, q)
  }
  for (const f of components) {
    const s = uncommentJsx(read(`src/components/${f}`))
    // The old marks: a ✓ / ✗ text glyph, a white tick on sage (3.9:1).
    assert.doesNotMatch(s, /float: "right", color: [^}]*\}\}>[✓✗]</, `${f}: use AnswerMark`)
    assert.doesNotMatch(s, /background: T\.green, color: "#fff"/, `${f}: use AnswerMark's badge`)
  }
})

const CODEX_FILES = ['CodexScreen.tsx', 'CodexParts.tsx', 'CodexCountry.tsx', 'CodexArms.tsx', 'CodexCities.tsx', 'CodexHistory.tsx', 'CodexTowns.tsx']
test('Codex: section headings wrap their toggles (<h3><button aria-expanded>), never sit inside a button', () => {
  // A heading inside a button is no heading to a screen reader (a button's
  // contents are flattened), so the sections couldn't be reached by heading.
  for (const f of CODEX_FILES) {
    const s = uncommentJsx(read(`src/components/${f}`))
    for (const t of jsxTags(s, 'button')) {
      const inner = s.slice(t.end, s.indexOf('</button>', t.end))
      assert.doesNotMatch(inner, /<h[1-6]\b/, `${f}:${lineOf(s, t.at)}: put the heading around the button`)
    }
  }
  const codex = read('src/components/CodexScreen.tsx')
  // The shared headers: the heading first, then its toggle, which says if it's open.
  const parts = read('src/components/CodexParts.tsx')
  for (const [name, h, src] of [['SectionToggle', 'h3', codex], ['RegionHeader', 'h4', parts]]) {
    const fn = src.slice(src.indexOf(`function ${name}`))
    assert.match(fn, new RegExp(`return \\(\\n\\s*<${h} style=\\{\\{ margin: 0 \\}\\}>\\n\\s*<button onClick=\\{onToggle\\} aria-expanded=\\{open\\}`), name)
  }
  // Every Beyond-countries section uses it: Identity (Pride, Separatist, Civic,
  // Micronations…), Cities, Signal, the galleries, Coats of arms, former state flags,
  // Counties & Towns, Flag Proposals and Greek Life (test site only).
  assert.equal(codex.match(/<SectionToggle /g)?.length, 9)
  assert.match(codex, /<h3 style=\{\{ margin: 0 \}\}>\n\s*<button\n\s*onClick=\{\(\) => toggleRegion\(region\)\}\n\s*aria-expanded=\{isExpanded\}/, 'the country regions too')
  const country = read('src/components/CodexCountry.tsx')
  assert.match(country, /<h4 style=\{\{ margin: 0 \}\}>\n\s*<button\n\s*onClick=\{onToggle\}\n\s*aria-expanded=\{open\}/, "a country's parts (PartToggle)")
  assert.equal(country.match(/<PartToggle /g)?.length, 4, 'Subdivisions, Flag History, Territories, Predecessors')
  assert.match(read('src/components/CodexArms.tsx'), /<h4 style=\{\{ margin: 0 \}\}>\n\s*<button onClick=\{\(\) => setFormerOpen\(v => !v\)\} aria-expanded=\{formerOpen\}/)
  assert.match(read('src/components/CodexCities.tsx'), /<h4 style=\{\{ margin: 0 \}\}>\n\s*<button onClick=\{\(\) => \{ setContinent/)
})

test('Codex detail: accent words take ink(), nothing fades text under 4.5:1', () => {
  for (const f of CODEX_FILES) {
    const s = uncommentJsx(read(`src/components/${f}`))
    // A faded accent as text (tint(T.cyan, 0.75)) fell to 2.4:1; links at 90% too.
    assert.doesNotMatch(s, /color: tint\((T\.\w+|color|ACCENT\.\w+), 0\.\d+\)/, `${f}: use ink() for words`)
    // Sage and sky as raw text colours read at 3.5–3.9:1 on the cards.
    assert.doesNotMatch(s, /\bcolor: (T\.green|T\.cyan|T\.chartreuse)[,\s}]/, `${f}: sage, sky and terracotta words take ink()`)
  }
  const country = read('src/components/CodexCountry.tsx')
  assert.match(country, /style=\{\{ color: ink\(color, T\.surface\) \}\}>\{title\}/, 'the Subdivisions heading (3.86:1 before)')
  // A timeline fades the other flags, not their years.
  assert.doesNotMatch(read('src/components/CodexHistory.tsx'), /opacity: i === idx \? 1 : 0\.55,\n\s*transition: 'opacity/)
})

test('Mega Codex wall: a modal dialog that keeps Tab inside, closes on Escape and hands the focus back', () => {
  const codex = read('src/components/CodexScreen.tsx')
  const wall = codex.slice(codex.indexOf('function MegaCodexWall'), codex.indexOf('function MegaCodexButton'))
  assert.match(wall, /<div ref=\{dialog\} role="dialog" aria-modal="true" aria-labelledby="mega-codex-title"/)
  assert.match(wall, /<h2 id="mega-codex-title" ref=\{heading\} tabIndex=\{-1\}/)
  // Escape closes an open fact first, then empties the search field, then closes the wall.
  assert.match(wall, /if \(e\.key === 'Escape'\) \{\n\s*if \(factOpen\.current\) setOpenKey\(null\)\n\s*else if \(hasText\.current\) \{ setText\(''\); setQuery\(''\) \}\n\s*else close\.current\(\)\n\s*\}\n\s*else keepTabInside\(e, dialog\.current\)/)
  assert.match(wall, /back\?\.focus\?\.\(\)/, 'the focus returns to the Mega Codex button')
  assert.match(wall, /useBackToClose\(onClose\)/, "the phone's Back still closes it")
  assert.match(wall, /<img src=\{galleryThumb\(f\.url\)\} alt="" /, 'the name is printed under each flag')
  assert.match(wall, /onClick=\{\(\) => setOpenKey\(open \? null : f\.title\)\} aria-expanded=\{open\}/)
})

test('Flag Check: the picks pop-up is a modal dialog with a labelled text box', () => {
  const s = read('src/components/FlagDiagnosticsScreen.tsx')
  const dlg = s.slice(s.indexOf('function CopyDialog'))
  assert.match(dlg, /<div ref=\{dialog\} role="dialog" aria-modal="true" aria-labelledby="flag-picks-title"/)
  assert.match(dlg, /if \(e\.key === "Escape"\) close\.current\(\); else keepTabInside\(e, dialog\.current\)/)
  assert.match(dlg, /heading\.current\?\.focus\(\)/)
  assert.match(dlg, /back\?\.focus\?\.\(\)/, 'the focus returns to Submit')
  assert.match(dlg, /useBackToClose\(onClose\)/)
  assert.match(dlg, /<textarea readOnly value=\{text\} aria-labelledby="flag-picks-title"/)
  assert.match(s, /<div role="region" aria-label="Flag list" tabIndex=\{0\}/, 'the scrolling list can be scrolled from the keyboard')
})

test("a game opened from a content page's Play link: one Back returns to that page", () => {
  // The game used to push its extra history entry here too, so Back first
  // landed on the app's home and only a second Back left for the page.
  const s = read('src/App.tsx')
  assert.match(s, /return from\.origin === window\.location\.origin && from\.pathname !== window\.location\.pathname/)
  assert.match(s, /if \(link && FROM_CONTENT_PAGE\) leaveOnBack\.current = true/)
  assert.match(s, /if \(screen === "home"\) leaveOnBack\.current = false\n    if \(away && !backEntry\.current && !leaveOnBack\.current\) \{/)
})

// The UI overhaul's switch (src/features.ts → uiOverhaulOn): on the test site
// and in dev, off on globalio.app; ?ui=1 / ?ui=0 force it either way.
test('the UI overhaul is on for the test site and dev only', async () => {
  const { uiOverhaulOn } = await import(new URL('../src/features.ts', import.meta.url).href)
  assert.equal(uiOverhaulOn('', false, '/'), true, 'on for globalio.app')
  assert.equal(uiOverhaulOn('', false, '/Global/'), true)
  assert.equal(uiOverhaulOn('', true, '/'), true)
  assert.equal(uiOverhaulOn('?ui=1', false, '/'), true)
  assert.equal(uiOverhaulOn('?ui=0', false, '/Global/'), false)
})

// Today's Flag Map banner in the UI overhaul: the map strip on a paper sea,
// which turns only where motion is allowed.
test('the UI overhaul\'s Flag Map banner is the map itself, still under reduced motion', () => {
  const s = read('src/components/MainTabs.tsx'), css = read('src/index.css')
  assert.match(s, /className="fmb-map" style=\{\{ backgroundImage: `url\(\$\{import\.meta\.env\.BASE_URL\}today\/flagmap-banner\.webp\)` \}\}/)
  assert.ok(fs.existsSync(path.join(ROOT, 'public/today/flagmap-banner.webp')))
  // The world turns always, but only where motion is allowed, and not off screen.
  const motion = css.slice(css.indexOf('@keyframes fmbTurn'))
  assert.match(motion, /@media \(prefers-reduced-motion: no-preference\) \{\n  \.fmb-map \{ animation: fmbTurn 90s linear infinite; \}\n  \.fmb-paused \.fmb-map \{ animation-play-state: paused; \}/)
  assert.doesNotMatch(css.slice(0, css.indexOf('@keyframes fmbTurn')), /animation: fmbTurn/)
})

// Play in the UI overhaul: chips for the groups and one grid, no sideways rails.
test('the UI overhaul\'s Play shows every group in a grid, with chips to show one alone', () => {
  const s = read('src/components/PlayTab.tsx'), css = read('src/index.css')
  const slim = s.slice(s.indexOf(') : SLIM ? ('), s.indexOf('{/* Trending this week — the swipeable flag-card deck (showpiece) */}'))
  assert.match(slim, /<TrendingDeck games=\{trending\}/)
  assert.doesNotMatch(slim, /<Rail>/, 'no sideways rails')
  assert.match(slim, /className=\{activeGroup === null \? "pl-grid" : "pl-grid pl-grid-2"\}/)
  // Favorites and Creator's Picks lead the chips; the quick games and the A–Z index close them.
  assert.match(s, /const chips = \[\{ id: ALL_CHIP, label: t\("All"\) \}, \.\.\.sections\.map\(sec => \(\{ id: sec\.id, label: sec\.label \}\)\), \{ id: VIEW_ALL, label: "A–Z" \}\]/)
  assert.match(css, /\.pl-grid \{ display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/)
  assert.match(css, /@media \(max-width: 359px\) \{ \.pl-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \} \}/)
})

// Today's carousel in the UI overhaul: every slide's art has its own small
// interaction (the pointer clicks, the pieces move), and none of it runs under
// reduced motion.
test('the UI overhaul\'s carousel art moves slide by slide, and stands still under reduced motion', () => {
  const s = read('src/components/MainTabs.tsx'), css = read('src/index.css')
  for (const k of ['cz-fan', 'cz-codex-', 'cz-fotd', 'cz-save-mail', 'cz-save-bonus', 'cz-ad-horn', 'cz-ptr-fan', 'cz-ptr-codex', 'cz-ptr-save']) assert.ok(s.includes(k), k)
  assert.match(s, /<div className=\{UI \? "cz-live" : undefined\}>/)
  const at = css.indexOf("/* Today's carousel art (UI overhaul")
  const block = css.slice(at, css.indexOf('/* Game posters (UI overhaul'))
  const q = block.indexOf('@media (prefers-reduced-motion: no-preference) {'), end = block.indexOf('\n}\n', q)
  // Every animation rule sits inside the one no-preference query; outside it are only the keyframes.
  const outside = block.slice(0, q) + block.slice(end)
  assert.doesNotMatch(outside.replace(/@keyframes [^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, ''), /animation:/)
  assert.match(block.slice(0, q), /\.cz-ptr \{ display: none;/)
  for (const k of ['czFan', 'czOpen', 'czHoist', 'czShine', 'czSaveBonus', 'czHorn', 'czCall']) assert.match(css, new RegExp('@keyframes ' + k + ' '))
})

// Game posters in the UI overhaul: each moves in its own way, one at a time
// (the tile whose turn it is has .poster-live), and never under reduced motion.
test('the UI overhaul\'s game posters move one at a time, and not under reduced motion', () => {
  const css = read('src/index.css'), play = read('src/components/PlayTab.tsx'), art = read('src/components/GamePoster.tsx')
  const at = css.indexOf('/* Game posters (UI overhaul')
  const block = css.slice(at)
  const q = block.indexOf('@media (prefers-reduced-motion: no-preference) {'), end = block.indexOf('\n}\n', q)
  const rules = block.slice(q, end).split('\n').filter(l => /animation:/.test(l))
  assert.ok(rules.length >= 20, `${rules.length} rules`)
  for (const l of rules) assert.match(l, /^  \.pa-on \.poster-live \./, l)
  const outside = block.slice(0, q) + block.slice(end)
  assert.doesNotMatch(outside.replace(/@keyframes [^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, ''), /animation:/)
  // Every class the rules move is drawn by a poster.
  for (const c of new Set(rules.flatMap(l => l.match(/\.pa-[a-z0-9-]+/g) ?? []))) if (c !== '.pa-on') assert.ok(art.includes(c.slice(1)), c)
  // The turn-taking: off under reduced motion, quiet while the Trending deck is on screen.
  assert.match(play, /if \(window\.matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches\) return/)
  assert.match(play, /usePosterSpotlight\(playRef, SLIM\)/)
  assert.match(play, /const deck = el\.querySelector\("\[data-deck-live\]"\)/)
  assert.match(read('src/components/FlagTile.tsx'), /<div data-poster=""/)
})

// A hosted flag (public/cf) sized in inches, mm or pt with no viewBox is read
// as a few pixels by the Poster Maker and Flag Studio (Cascadia drew as a blank
// blue tile). Each such file needs a viewBox and plain pixel sizes.
test('hosted flags: no SVG is sized in physical units without a viewBox', () => {
  const dir = path.join(ROOT, 'public/cf')
  const bad = []
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.svg')) continue
    const tag = /<svg\b[^>]*>/s.exec(fs.readFileSync(path.join(dir, f), 'utf8').slice(0, 20000))?.[0]
    if (!tag || /viewBox/.test(tag)) continue
    if (/\s(?:width|height)="[\d.]+\s*(?:in|mm|cm|pt|pc|em|%)"/.test(tag)) bad.push(f)
  }
  assert.deepEqual(bad, [])
})
