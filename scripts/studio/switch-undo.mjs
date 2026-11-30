// Flag Studio: opening another flag never asks, and Undo brings the flag
// before it back exactly; only leaving the studio asks about unsaved work.
// On an iPhone 13: a template over an edited flag, Random, a flag from My
// flags, an idea from the Ideas wall, each followed by Undo and Redo; then the
// studio's Back with unsaved changes (here, and on a flag opened over since).
//
// Against a built site (or the dev server):
//   npm run build && npx vite preview --port 4334 --strictPort &
//   PLAYWRIGHT=/path/to/playwright node scripts/studio/switch-undo.mjs
// (BASE=http://localhost:4334 by default). Exits 1 if anything is off.
const pw = await import(process.env.PLAYWRIGHT || 'playwright')
const { chromium, devices } = pw.chromium ? pw : pw.default
const BASE = process.env.BASE || 'http://localhost:4334'

const browser = await chromium.launch()
const ctx = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce' })
await ctx.addInitScript(() => { try { localStorage.setItem('globalio_onboarded', '1'); localStorage.setItem('globalio_fs_shuffle_hint', '1') } catch { /* private mode */ } })
await ctx.route(/googletagmanager|goatcounter|googlesyndication|google-analytics|doubleclick/, r => r.abort())
const page = await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e)))

const results = []
const check = (name, ok, info = '') => { results.push(ok); console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}  ${info}`) }
const wait = ms => page.waitForTimeout(ms)
const store = async () => { await wait(400); return JSON.parse(await page.evaluate(() => localStorage.getItem('globalio_flagstudio_v1'))) }
const asked = async () => { await wait(200); return !!(await page.$('.fs-ask')) }
const tab = t => page.click(`.fs-tabs button:has-text("${t}")`)
const undo = async () => { await page.click('button[aria-label="Undo"]'); return (await store()).current }
const redo = async () => { await page.click('button[aria-label="Redo"]'); return (await store()).current }
const same = (a, b) => JSON.stringify({ ...a, updated: 0 }) === JSON.stringify({ ...b, updated: 0 })
async function template(name) {
  await tab('Templates')
  // Layouts show while nothing is searched for.
  await page.fill('#fs-search', /cross|stripes|field/i.test(name) ? '' : name)
  await page.click(`.fs-tgrid .fs-card:has-text("${name}") >> nth=0`)
}

await page.goto(`${BASE}/?play=flagstudio`)
await page.waitForSelector('.fs-base svg', { timeout: 20000 })
await wait(600)

// 1. An edited flag with a name, then a real flag over it: no question, and Undo brings it all back.
await template('Japan')
await wait(500)
await tab('Edit')
const f = await page.$eval('.fs-flag', e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
await page.mouse.click(f.x + 12, f.y + 12)
await page.click('.fs-palette button[aria-label="Colour #FCD116"]')
await page.fill('#fs-name', 'Sunrise Isles')
await tab('Symbols'); await page.click('button[aria-label="Add Star"]'); await wait(300)
const mine = (await store()).current
check('an edited flag is drafted', mine.name === 'Sunrise Isles' && mine.overlays.length === 1 && mine.edited)
await template('Sweden')
check('picking a template over unsaved work never asks', !(await asked()))
const swe = (await store()).current
check('the template is on the flag', swe.base === 'real:se', swe.base)
let back = await undo()
check('Undo brings the edited flag back exactly (name, colour, star)', same(back, mine), back.name)
check('…and it still reads as not saved', (await page.textContent('.fs-status')) === 'Not saved')
let fwd = await redo()
check('Redo opens the template again', same(fwd, swe))

// 2. A layout, then Random: no question; Undo and Redo.
await template('Nordic cross')
check('a layout never asks either', !(await asked()))
const nordic = (await store()).current
await page.click('button[aria-label="Random flag"]')
check('Random never asks', !(await asked()))
const random = (await store()).current
check('Random made another flag', random.id !== nordic.id)
back = await undo()
check('Undo after Random brings the layout back', same(back, nordic))
fwd = await redo()
check('Redo brings the random flag back', same(fwd, random))

// 3. My flags: save this one, go back to the edited flag, save that, open the other from My flags.
await page.click('.fs-save'); await wait(300)
for (let i = 0; i < 3; i++) await undo()
const sunrise = (await store()).current
check('three Undos reach the first flag again', same(sunrise, mine), sunrise.name)
await page.click('.fs-save'); await wait(300)
check('saved: the status says so', (await page.textContent('.fs-status')) === 'Saved in My flags')
await tab('My flags'); await wait(300)
await page.click(`.fs-mine-open[aria-label="Open ${random.name}"]`)
check('opening a saved flag never asks', !(await asked()))
const opened = (await store()).current
check('the saved flag is open', opened.id === random.id)
back = await undo()
check('Undo after opening from My flags brings the flag before it back', same(back, { ...mine, edited: true }) || back.id === mine.id, back.name)
check('…reading as saved', (await page.textContent('.fs-status')) === 'Saved in My flags')

// 4. An idea from the Ideas wall: one undo step, no question.
await page.click('button[aria-label^="Ideas"]')
const idea = await page.waitForSelector('.fv-pick', { timeout: 15000 }).catch(() => null)
await wait(500)
if (idea) {
  const before = (await store()).current
  await idea.click(); await wait(300)
  if (await page.$('.fv-root')) { await page.click('.fv-x'); await wait(300) }
  check('an idea never asks', !(await asked()))
  check('the idea is on the flag', !same((await store()).current, before))
  back = await undo()
  check('Undo after an idea brings the flag before it back', same(back, before))
} else check('the Ideas wall shows ideas', false)

// 5. Back with unsaved changes asks; Keep editing stays.
await tab('Edit')
await page.click('button[aria-label^="Shuffle"]'); await wait(300)
await page.click('.fs-bar button[aria-label="Back"]')
check('Back with unsaved changes asks', await asked())
check('…"Leave without saving?"', /Leave without saving\?/.test(await page.textContent('.fs-ask h2')))
await page.click('.fs-ask button:has-text("Keep editing")')
check('Keep editing stays in the studio', !(await asked()) && !!(await page.$('.fs-root')))

// 6. Back over an untouched template, with the edited flag only in Undo's history: it still asks, by name.
await template('Chile')
check('a template over it still never asks', !(await asked()))
await page.click('.fs-bar button[aria-label="Back"]')
const text = (await asked()) ? await page.textContent('#fs-ask-text') : ''
check('Back asks about the changed flag Undo still holds', /Sunrise Isles/.test(text) && /Undo brings it back/.test(text), text)
await page.click('.fs-ask button:has-text("Keep editing")')
await undo()
await page.click('.fs-save'); await wait(300)
await page.click('.fs-bar button[aria-label="Back"]')
check('with everything saved, Back just leaves', !(await asked()) && !(await page.$('.fs-root')))

check('no page errors', !errors.length, errors.join(' | '))
await browser.close()
console.log(`${results.filter(Boolean).length}/${results.length} passed`)
process.exit(results.every(Boolean) ? 0 : 1)
