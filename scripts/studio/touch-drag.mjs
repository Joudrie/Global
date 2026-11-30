// Flag Studio on a phone: every kind of layer drags with a finger (a star, a
// flag emblem, a coat of arms, a star pattern, an uploaded picture), as added,
// recoloured, as an outline, flipped, and under another layer; and a real
// flag's own emblem (Albania's eagle, Montenegro's coat of arms) lifts out
// and moves, keeping its colours, as one undo step. An iPhone 13 with touch,
// fingers sent as real touch events (Chrome DevTools Protocol).
//
// Against a built site (or the dev server):
//   npm run build && npx vite preview --port 4334 --strictPort &
//   PLAYWRIGHT=/path/to/playwright node scripts/studio/touch-drag.mjs
// (BASE=http://localhost:4334 by default). Exits 1 if anything didn't move.
import path from 'node:path'

const pw = await import(process.env.PLAYWRIGHT || 'playwright')
const { chromium, devices } = pw.chromium ? pw : pw.default
const BASE = process.env.BASE || 'http://localhost:4334'
const ROOT = path.resolve(import.meta.dirname, '../..')
const PICTURE = path.join(ROOT, 'public/icon-192.png')

const browser = await chromium.launch()
const ctx = await browser.newContext({ ...devices['iPhone 13'], hasTouch: true, reducedMotion: 'reduce' })
await ctx.addInitScript(() => { try { localStorage.setItem('globalio_onboarded', '1'); localStorage.setItem('globalio_fs_shuffle_hint', '1') } catch { /* private mode */ } })
await ctx.route(/googletagmanager|goatcounter|googlesyndication|google-analytics|doubleclick/, r => r.abort())
const page = await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e)))
const cdp = await ctx.newCDPSession(page)

const results = []
const check = (name, ok, info = '') => { results.push(ok); console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}  ${info}`) }
const wait = ms => page.waitForTimeout(ms)
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })
async function drag(from, to, steps = 12) {
  await touch('touchStart', from.x, from.y)
  for (let i = 1; i <= steps; i++) { await touch('touchMove', from.x + (to.x - from.x) * i / steps, from.y + (to.y - from.y) * i / steps); await wait(16) }
  await touch('touchEnd')
  await wait(150)
}
async function tap(p) { await touch('touchStart', p.x, p.y); await wait(40); await touch('touchEnd'); await wait(200) }
const draft = async () => { await wait(350); return JSON.parse(await page.evaluate(() => localStorage.getItem('globalio_flagstudio_v1'))).current }
const flagBox = () => page.$eval('.fs-flag', e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
const onScreen = (f, o) => ({ x: f.x + o.x * f.w / 1000, y: f.y + o.y * f.w / 1000 })
async function leaveUnsaved() { await wait(150); if (await page.$('.fs-ask')) await page.click('.fs-ask button:has-text("without saving")') }
async function template(name) {
  await page.click('.fs-tabs button:has-text("Templates")')
  await page.fill('#fs-search', name === 'Plain field' ? '' : name)
  await page.click(`.fs-card:has-text("${name}")`)
  await leaveUnsaved()
  await page.waitForSelector('.fs-base svg')
  await wait(600)
}
async function add(kind) {
  if (kind === 'symbol') { await page.click('.fs-tabs button:has-text("Symbols")'); await page.click('button[aria-label="Add Star"]') }
  if (kind === 'star pattern') { await page.click('.fs-tabs button:has-text("Symbols")'); await page.click('button[aria-label^="Add star pattern"]') }
  if (kind === 'picture') { await page.click('.fs-tabs button:has-text("Symbols")'); await page.setInputFiles('#fs-upload', PICTURE) }
  if (kind === 'emblem') { await page.click('.fs-tabs button:has-text("Emblems")'); await page.click('.fs-chips button:has-text("Flag emblems")'); await page.click('.fs-egrid .fs-emb .fs-mine-open >> nth=0') }
  if (kind === 'coat of arms') { await page.click('.fs-tabs button:has-text("Emblems")'); await page.click('.fs-chips button:has-text("Coats of arms")'); await page.waitForSelector('.fs-egrid button.fs-emb'); await page.click('.fs-egrid button.fs-emb >> nth=0') }
  await wait(900)
}
async function variant(v) {
  await page.click('.fs-tabs button:has-text("Edit")')
  await wait(200)
  if (v === 'recoloured') await page.click('.fs-palette button[aria-label="Colour #C8102E"] >> nth=0')
  if (v === 'outline') await page.click('.fs-seg button[role="radio"]:has-text("Outline")')
  if (v === 'flipped') { await page.click('button[aria-label="Flip left to right"]'); await page.click('button[aria-label="Flip upside down"]') }
  await wait(300)
}
/** Drag one layer (picked from the draft) by dx, dy screen pixels, from its centre or `from`. */
async function dragLayer(label, pick, dx = 60, dy = 30, from) {
  const f = await flagBox()
  const before = pick(await draft())
  const at = from ? from(f, before) : onScreen(f, before)
  await drag(at, { x: at.x + dx, y: at.y + dy })
  const after = (await draft()).overlays.find(o => o.id === before.id)
  const want = { x: dx * 1000 / f.w, y: dy * 1000 / f.w }
  check(label, !!after && Math.abs(after.x - before.x - want.x) < 12 && Math.abs(after.y - before.y - want.y) < 12,
    `x ${before.x.toFixed(0)} → ${after?.x.toFixed(0)}, y ${before.y.toFixed(0)} → ${after?.y.toFixed(0)}`)
}
const last = d => d.overlays[d.overlays.length - 1]
const piece = d => d.overlays.find(o => o.kind === 'piece')

await page.goto(`${BASE}/?play=flagstudio`)
await page.waitForSelector('.fs-root', { timeout: 20000 })
await wait(600)

for (const kind of ['symbol', 'emblem', 'coat of arms', 'star pattern', 'picture']) {
  for (const v of ['as added', 'recoloured', 'outline', 'flipped']) {
    await template('Plain field')
    await add(kind)
    if (v !== 'as added') await variant(v)
    await dragLayer(`${kind}, ${v}`, last)
  }
}
// A star over an emblem: the star by its artwork, the emblem by its box where the star isn't.
await template('Plain field')
await add('emblem')
await add('symbol')
await dragLayer('overlapping: the star on top', d => d.overlays[1], 50, 0)
await dragLayer('overlapping: the emblem underneath', d => d.overlays[0], -50, 20, (f, o) => ({ x: onScreen(f, o).x - 30, y: onScreen(f, o).y + 20 }))

// Albania, recoloured like the flag that started this: a yellow field, half the eagle red.
await template('Albania')
await page.click('.fs-tabs button:has-text("Edit")')
let f = await flagBox()
await tap({ x: f.x + 16, y: f.y + 16 })
await page.click('.fs-palette button[aria-label="Colour #FCD116"]')
await tap({ x: f.x + f.w * 0.56, y: f.y + f.h * 0.45 })
await page.click('.fs-palette button[aria-label="Colour #C8102E"]')
await wait(300)
const start = { x: f.x + f.w * 0.5, y: f.y + f.h * 0.45 }
await drag(start, { x: start.x + 70, y: start.y + 25 })
let d = await draft()
let p = piece(d)
check('Albania: a drag on the eagle lifts it out and moves it', !!p && d.parts[1]?.x === 1 && d.parts[2]?.x === 1 && Math.abs(p.x - p.piece.c[0] - 70 * 1000 / f.w) < 12,
  p ? `from ${p.piece.c.join(',')} to ${p.x.toFixed(0)},${p.y.toFixed(0)}` : 'no piece')
check('Albania: the eagle keeps its colours', JSON.stringify(p?.piece.cols) === JSON.stringify({ 2: { f: '#c8102e' } }), JSON.stringify(p?.piece.cols))
await page.click('button[aria-label="Undo"]')
d = await draft()
check('Albania: one Undo puts it back in the flag', !piece(d) && !d.parts[1]?.x && d.parts[2]?.f === '#c8102e')
await page.click('button[aria-label="Redo"]')
await dragLayer('Albania: the eagle drags again as a layer', piece, -40, -20)
await variant('flipped')
await dragLayer('Albania: the eagle, flipped', piece, 20, 10)
await variant('outline')
await dragLayer('Albania: the eagle, as an outline', piece, -20, 10)

// Montenegro: "Move the coat of arms" in Edit, without a drag.
await template('Montenegro')
await page.click('.fs-tabs button:has-text("Edit")')
f = await flagBox()
await tap({ x: f.x + f.w * 0.5, y: f.y + f.h * 0.45 })
const button = await page.$('.fs-liftrow button')
const label = button ? await button.innerText() : ''
if (button) await button.click()
check('Montenegro: "Move the coat of arms" lifts it out', /Move the coat of arms/.test(label) && !!piece(await draft()), label)
await dragLayer('Montenegro: the coat of arms drags', piece, 40, 0)

check('no page errors', !errors.length, errors.join(' | '))
await browser.close()
console.log(`${results.filter(Boolean).length}/${results.length} passed`)
process.exit(results.every(Boolean) ? 0 : 1)
