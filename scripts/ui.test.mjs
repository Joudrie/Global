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
  for (const f of ['YouProfile', 'ProfileEditor', 'FindPlayer', 'AccountCard', 'RestoreBackup']) {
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
  assert.match(help, /aria-label="How it works"/)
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
  const deck = s.slice(s.indexOf('<HeroDeck slides={['), s.indexOf(']} />', s.indexOf('<HeroDeck slides={[')))
  assert.match(deck, /title: "Your ad here"/)
  assert.match(deck, /eyebrow: "Advertise on Globalio"/)
  assert.match(deck, /cta: "Contact us", href: ADVERTISE_HREF/)
  assert.ok(deck.indexOf('Your ad here') > deck.indexOf('<ReignSlide />'), 'after the maker\'s other projects, at the end')
  assert.doesNotMatch(deck, /: "Advertisement"/, "our own slide, not an ad unit")
  assert.match(s, /const ADVERTISE_HREF = "mailto:sjoudrie@gmail\.com\?subject=Advertising%20on%20Globalio"/)
  // The CTA is a real link, and the whole card opens it too.
  assert.match(s, /\{href \? \(\s*<a href=\{href\}/)
})

test('content pages list long runs of links as bulleted lists, in columns on wider screens', () => {
  const s = read('scripts/prerender.mjs')
  assert.doesNotMatch(s, /\.join\(' · '\)/, 'no inline "A · B · C" link runs')
  assert.match(s, /const linkList = links => `<ul class="index">\$\{links\.map\(a => `<li>\$\{a\}<\/li>`\)\.join\(''\)\}<\/ul>`/)
  assert.equal(s.match(/\$\{linkList\(items\.map\(/g)?.length, 2, 'the historical and identity hubs')
  assert.match(s, /@media \(min-width:640px\)\{\.index\{columns:2\}\}/)
  assert.match(s, /@media \(min-width:960px\)\{\.index\{columns:3\}\}/)
})

test('Codex: the Mega Codex button opens Beyond countries, and the old A–Z row is gone', () => {
  const s = read('src/components/CodexScreen.tsx')
  assert.doesNotMatch(s, /MegaCodexSection/)
  assert.equal(s.match(/<MegaCodexButton \/>/g)?.length, 1)
  const beyond = s.indexOf('>Beyond countries<')
  const button = s.indexOf('<MegaCodexButton />')
  assert.ok(beyond > 0 && button > beyond, 'below the divider')
  assert.ok(button < s.indexOf('<EthnicCodexSection />'), 'above every other Beyond-countries section')
  assert.match(s, /<LineIcon name="codex" size=\{14\} color=\{T\.muted\} \/> Mega Codex\n/)
})
