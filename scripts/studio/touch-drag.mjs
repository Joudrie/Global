// Flag Studio on a phone: every kind of layer drags with a finger (a star, a
// flag emblem, a coat of arms, a star pattern, an uploaded picture, a flag in
// the corner, which also snaps back into the corner), as added,
// recoloured, as an outline, flipped, and under another layer; and a real
// flag's own emblem (Albania's eagle, Montenegro's coat of arms) lifts out
// and moves, keeping its colours, as one undo step; and the side handles
// stretch a layer (wider, taller, turned, small), one undo step a drag, the
// corner still resizing it with its stretch. An iPhone 13 with touch,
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

// Stretch: the side handles make a layer wider (left, right) or taller (top, bottom), in its own
// frame when it's turned, each drag one undo step; the corner still resizes it, keeping its shape.
const handles = (axis) => page.$$eval(`.fs-handle.stretch.${axis} rect`, els => els.map(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }))
const sel = async () => (await draft()).overlays.find(o => o.id === (lastId ?? ''))
let lastId = null
const near = (a, b, tol = 0.04) => Math.abs(a - b) <= tol
const setSlider = (id, v) => page.$eval(id, (e, v) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })) }, v)
await template('Plain field')
await add('symbol') // a star, selected
await page.click('.fs-tabs button:has-text("Symbols")'); await page.click('button[aria-label="Add Square"]'); await wait(600)
lastId = last(await draft()).id
f = await flagBox()
let o = await sel()
let [, right] = (await handles('x')).sort((a, b) => a.x - b.x)
check('stretch: a selected layer has side handles', !!right)
await drag(right, { x: right.x + 40, y: right.y })
o = await sel()
let want = (o.size / 2 + 40 * 1000 / f.w) / (o.size / 2)
check('stretch: dragging the right handle out makes it wider', near(o.sw ?? 1, want) && !o.sh, `sw ${o.sw} want ${want.toFixed(2)}`)
const wide1 = o.sw
let [top, bottom] = (await handles('y')).sort((a, b) => a.y - b.y)
await drag(bottom, { x: bottom.x, y: bottom.y - 30 })
o = await sel()
want = (o.size / 2 - 30 * 1000 / f.w) / (o.size / 2)
check('stretch: dragging the bottom handle in makes it shorter', near(o.sh ?? 1, want) && o.sw === wide1, `sh ${o.sh} want ${want.toFixed(2)}`)
;[top] = (await handles('y')).sort((a, b) => a.y - b.y)
await drag(top, { x: top.x, y: top.y - 30 })
o = await sel()
check('stretch: the top handle works too, the other way', near(o.sh ?? 1, 1, 0.05), `sh ${o.sh}`)
await page.click('button[aria-label="Undo"]')
o = await sel()
check('stretch: one Undo per drag', near(o.sh ?? 1, want, 0.01) && o.sw === wide1, `sh ${o.sh}`)
let [left] = (await handles('x')).sort((a, b) => a.x - b.x)
await tap(left)
check('stretch: a tap on a handle changes nothing', (await sel()).sw === wide1)
await drag(left, { x: left.x - 30, y: left.y })
o = await sel()
check('stretch: the left handle widens it too', o.sw > wide1 + 0.2, `sw ${wide1} → ${o.sw}`)
// The corner resizes it and keeps its shape.
const before = o
const corner = await page.$eval('.fs-handle.resize rect', e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
await drag(corner, { x: corner.x + 20, y: corner.y + 10 })
o = await sel()
check('stretch: the corner resizes it, keeping its stretch', o.size > before.size && o.sw === before.sw && o.sh === before.sh, `size ${before.size} → ${o.size}`)
// Turned a quarter: the "width" handles run down the flag, and stretch it along its own axis.
await page.click('.fs-tabs button:has-text("Edit")')
await page.click('button:has-text("Reset shape")') // back to a square that fits the flag turned
await setSlider('#fs-size', 200)
await setSlider('#fs-rot', 90); await wait(300)
await page.evaluate(() => window.scrollTo(0, 0)); await wait(200)
const xs = (await handles('x')).sort((a, b) => a.y - b.y)
const lower = xs[xs.length - 1]
const sw0 = (await sel()).sw ?? 1
f = await flagBox()
await drag(lower, { x: lower.x, y: lower.y + 25 })
o = await sel()
check('stretch: turned, its width handle runs down the flag and widens it', o.rot === 90 && o.sw > sw0 + 0.05 && Math.abs(xs[0].x - xs[1].x) < 3, `sw ${sw0} → ${o.sw}`)
// A small star: its handles sit on a bigger box, and still stretch it as far as the finger goes.
await template('Plain field')
await add('symbol')
lastId = last(await draft()).id
await page.click('.fs-tabs button:has-text("Edit")')
await setSlider('#fs-size', 40); await wait(300)
await page.evaluate(() => window.scrollTo(0, 0)); await wait(200)
f = await flagBox()
;[, right] = (await handles('x')).sort((a, b) => a.x - b.x)
o = await sel()
const gap = right.x - onScreen(f, o).x
await drag(right, { x: right.x + 20, y: right.y })
o = await sel()
const edge = 0.951 * o.size / 2 // a five-point star's right tip, from its centre
check('stretch: a small star\'s handle sits clear of it and still stretches it', gap > 40 && near(o.sw ?? 1, (edge + 20 * 1000 / f.w) / edge, 0.08), `handle ${gap.toFixed(0)}px out, sw ${o.sw}`)
// Reset shape and a preset, in Edit.
await page.click('.fs-tabs button:has-text("Edit")')
await page.click('button:has-text("Reset shape")'); await wait(300)
o = await sel()
check('stretch: Reset shape', !('sw' in o) && !('sh' in o))

// Layer locks (Layers → the padlock beside the eye): a drag on a locked layer moves the unlocked one
// underneath; alone, a locked layer doesn't move; a locked flag's field never picks its pieces; and
// unlocking brings it all back. A lock is one undo step, like the eye.
const layers = async () => { await page.click('.fs-tabs button:has-text("Layers")'); await wait(300) }
const lockOf = n => page.locator('.fs-lgroup[aria-label="Layers on the flag"] button[aria-label^="Lock layer:"]').nth(n)
const pressed = async loc => (await loc.getAttribute('aria-pressed')) === 'true'
const top0 = () => page.evaluate(() => window.scrollTo(0, 0)).then(() => wait(200))
await template('Plain field')
await add('symbol') // a star
await add('symbol') // another, on top of it in the same place, selected
let [under, over] = (await draft()).overlays
await layers()
check('lock: a selected layer has handles before it\'s locked', !!(await page.$('.fs-handle')))
await lockOf(0).click(); await wait(300) // the top row: the star on top
d = await draft()
check('lock: the padlock locks that layer, and only it', d.overlays[1].locked === true && !d.overlays[0].locked && await pressed(lockOf(0)) && !(await pressed(lockOf(1))))
check('lock: locking the selected layer lets go of it on the flag', !(await page.$('.fs-handle')) && !(await page.$('.fs-lrow.on')))
check('lock: with Layers open, a padlock marks it on the flag', (await page.$$('.fs-lockbadge')).length === 1)
// (Not scrolled back to the top: there the flag isn't pinned yet, and the star picked by the drag
// scrolls its row into view, moving the flag under the finger.)
f = await flagBox()
let at = onScreen(f, over)
await drag(at, { x: at.x + 60, y: at.y + 30 })
d = await draft()
check('lock: a drag on a locked star moves the unlocked one underneath', Math.abs(d.overlays[0].x - under.x - 60 * 1000 / f.w) < 12 && Math.abs(d.overlays[0].y - under.y - 30 * 1000 / f.w) < 12
  && d.overlays[1].x === over.x && d.overlays[1].y === over.y, `under ${under.x.toFixed(0)} → ${d.overlays[0].x.toFixed(0)}, locked ${over.x.toFixed(0)} → ${d.overlays[1].x.toFixed(0)}`)

// A locked star alone: it doesn't move, a tap doesn't select it; one Undo unlocks it.
await template('Plain field')
await add('symbol')
const lone = (await draft()).overlays[0]
await layers()
await lockOf(0).click(); await wait(300)
check('lock: the lone star is locked', (await draft()).overlays[0].locked === true)
await page.click('button[aria-label="Undo"]'); await wait(300)
check('lock: one Undo unlocks it (one step, like the eye)', !(await draft()).overlays[0].locked && !(await pressed(lockOf(0))))
await page.click('button[aria-label="Redo"]'); await wait(300)
check('lock: Redo locks it again', (await draft()).overlays[0].locked === true)
await top0()
f = await flagBox()
at = onScreen(f, lone)
await drag(at, { x: at.x + 50, y: at.y + 20 })
let o2 = (await draft()).overlays[0]
check('lock: a locked star alone doesn\'t move', o2.x === lone.x && o2.y === lone.y, `x ${lone.x} → ${o2.x}`)
await tap(at)
check('lock: a tap on it doesn\'t select it', !(await page.$('.fs-handle')) && !(await page.$('.fs-lgroup[aria-label="Layers on the flag"] .fs-lrow.on')))
// Its row in Layers still opens it, for its colour or to unlock it: no handles, size and turn off.
await page.click('.fs-lgroup[aria-label="Layers on the flag"] .fs-lmain >> nth=0'); await wait(300)
check('lock: its row still selects it, without handles on the flag', !!(await page.$('.fs-lgroup[aria-label="Layers on the flag"] .fs-lrow.on')) && !(await page.$('.fs-handle')))
await page.click('.fs-tabs button:has-text("Edit")'); await wait(300)
check('lock: Edit says it\'s locked, with Size and Rotate off', !!(await page.$('.fs-locknote button:has-text("Unlock")')) && await page.$eval('#fs-size', e => e.disabled) && await page.$eval('#fs-rot', e => e.disabled))
await page.click('.fs-palette button[aria-label="Colour #C8102E"] >> nth=0'); await wait(300)
check('lock: a locked star still takes a new colour', (await draft()).overlays[0].color.toLowerCase() === '#c8102e')
await page.click('.fs-locknote button:has-text("Unlock")'); await wait(300)
check('lock: Unlock in Edit unlocks it, handles back', !(await draft()).overlays[0].locked && !!(await page.$('.fs-handle')) && !(await page.$eval('#fs-size', e => e.disabled)))
await top0()
f = await flagBox()
await drag(at, { x: at.x + 50, y: at.y + 20 })
o2 = (await draft()).overlays[0]
check('lock: unlocked, it drags again', Math.abs(o2.x - lone.x - 50 * 1000 / f.w) < 12, `x ${lone.x} → ${o2.x.toFixed(0)}`)

// The flag's own padlock: a tap on the field picks its piece, until the flag is locked.
await page.click('.fs-tabs button:has-text("Templates")')
await page.fill('#fs-search', '')
await page.click('.fs-card:has-text("Vertical tricolour")')
await leaveUnsaved()
await page.waitForSelector('.fs-base svg'); await wait(600)
await layers()
const pieceOn = async () => !!(await page.$('.fs-lgroup[aria-label="Pieces of the flag"] .fs-lrow.on'))
const flagLock = page.locator('button[aria-label="Lock layer: the flag"]')
await top0()
f = await flagBox()
const field = { x: f.x + f.w * 0.5, y: f.y + f.h * 0.5 }
await tap(field)
check('lock: unlocked, a tap on the field picks its piece', await pieceOn())
await flagLock.click(); await wait(300)
check('lock: locking the flag lets go of its piece', (await draft()).baseLocked === true && await pressed(flagLock) && !(await pieceOn()))
await top0()
await tap(field)
await tap({ x: f.x + f.w * 0.15, y: f.y + f.h * 0.3 })
check('lock: a locked flag\'s field never picks its pieces', !(await pieceOn()) && !(await page.$('.fs-box')))
await flagLock.click(); await wait(300)
await top0()
await tap(field)
check('lock: unlocked again, a tap picks the piece', !(await draft()).baseLocked && await pieceOn())

// Layers open and the page at the top, where the flag isn't pinned yet: a star dragged on the flag is
// picked by the drag, and its row (further down the list, off screen) is brought into view only once
// the finger lifts. Scrolling the page mid-drag would move the flag out from under the finger.
await template('Plain field')
await add('symbol') // the star to drag: the bottom layer, the last row
f = await flagBox()
let lone0 = last(await draft())
await drag(onScreen(f, lone0), { x: onScreen(f, lone0).x - f.w * 0.3, y: onScreen(f, lone0).y - f.h * 0.25 }) // out of the way of the others
for (let i = 0; i < 5; i++) await add('symbol') // five more on top, in the middle
const low = (await draft()).overlays[0]
await layers()
await top0()
f = await flagBox()
const lowRow = page.locator('.fs-lgroup[aria-label="Layers on the flag"] .fs-lrow').last()
const rowOff = await lowRow.evaluate(e => e.getBoundingClientRect().top > window.innerHeight)
at = onScreen(f, low)
const to = { x: at.x + 60, y: at.y + 40 }
const scrolls = []
await touch('touchStart', at.x, at.y)
for (let i = 1; i <= 12; i++) {
  await touch('touchMove', at.x + (to.x - at.x) * i / 12, at.y + (to.y - at.y) * i / 12); await wait(16)
  scrolls.push(await page.evaluate(() => window.scrollY))
}
const flagMid = await flagBox()
await touch('touchEnd'); await wait(500)
d = await draft()
const moved = d.overlays.find(o => o.id === low.id)
check('layers at the top: the picked row starts off screen (so this checks the bug)', rowOff)
check('layers at the top: the page doesn\'t scroll while the finger is on the flag', scrolls.every(y => y === 0) && Math.abs(flagMid.y - f.y) < 1, `scrollY ${[...new Set(scrolls)].join(',')}`)
check('layers at the top: the star lands where it was dragged', Math.abs(moved.x - low.x - 60 * 1000 / f.w) < 12 && Math.abs(moved.y - low.y - 40 * 1000 / f.w) < 12,
  `x ${low.x.toFixed(0)} → ${moved.x.toFixed(0)}, y ${low.y.toFixed(0)} → ${moved.y.toFixed(0)}`)
const shown = await page.$eval('.fs-lgroup[aria-label="Layers on the flag"] .fs-lrow.on', e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight }).catch(() => false)
check('layers at the top: once the finger lifts, the picked row is in view', shown)

// A flag in the corner (Symbols → "Put a flag in the corner"): it lands in the upper hoist quarter,
// drags like any layer and snaps snug back into the corner, its side handles stretch it and its
// corner resizes it (each drag one undo step), and Quarter in Edit puts it back as it was.
const canton = d => d.overlays.find(o => o.kind === 'canton')
await template('Plain field')
await page.click('.fs-tabs button:has-text("Symbols")')
await page.click('button:has-text("Put a flag in the corner")')
await page.fill('#fs-canton-search', 'united kingdom')
await wait(400)
await page.click('.fs-cantonpick .fs-card:has-text("United Kingdom") >> nth=0')
await page.waitForSelector('.fs-handle.resize', { timeout: 10000 })
await wait(600)
let c = canton(await draft())
check('corner: the Union Jack goes in the upper hoist quarter, selected', !!c && c.canton.from === 'real:gb' && c.x === 250 && c.y === 167 && c.size === 500 && c.ratio === 1.497,
  c ? `${c.canton.from} at ${c.x},${c.y} size ${c.size} ratio ${c.ratio}` : 'none')
await top0()
await dragLayer('corner: the flag in the corner drags with a finger', canton, 60, 40)
f = await flagBox()
c = canton(await draft())
at = onScreen(f, c)
await drag(at, { x: at.x - 55, y: at.y - 35 })
c = canton(await draft())
check('corner: dragged near the corner, it snaps snug into it', c.x === 250 && c.y === 167, `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
await page.click('button[aria-label="Undo"]'); await wait(300)
c = canton(await draft())
check('corner: one Undo per drag', Math.abs(c.x - 250) > 40, `${c.x.toFixed(0)},${c.y.toFixed(0)}`)
await page.click('button[aria-label="Redo"]'); await wait(300)
f = await flagBox()
;[, right] = (await handles('x')).sort((a, b) => a.x - b.x)
await drag(right, { x: right.x + 40, y: right.y })
c = canton(await draft())
want = (250 + 40 * 1000 / f.w) / 250
check('corner: its right handle stretches it wider', near(c.sw ?? 1, want) && !c.sh && c.size === 500, `sw ${c.sw} want ${want.toFixed(2)}`)
;[, bottom] = (await handles('y')).sort((a, b) => a.y - b.y)
await drag(bottom, { x: bottom.x, y: bottom.y + 30 })
c = canton(await draft())
want = (167 + 30 * 1000 / f.w) / 167
check('corner: its bottom handle stretches it taller', near(c.sh ?? 1, want, 0.05), `sh ${c.sh} want ${want.toFixed(2)}`)
await page.click('button[aria-label="Undo"]'); await wait(300)
c = canton(await draft())
check('corner: one Undo per stretch', !c.sh && c.sw > 1.1, `sw ${c.sw} sh ${c.sh}`)
const sizeWas = c.size
const knob = await page.$eval('.fs-handle.resize rect', e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
await drag(knob, { x: knob.x - 30, y: knob.y - 20 })
c = canton(await draft())
check('corner: its corner handle resizes it, keeping its shape and stretch', c.size < sizeWas && c.ratio === 1.497 && c.sw > 1.1, `size ${sizeWas} → ${c.size}`)
await page.click('.fs-tabs button:has-text("Edit")'); await wait(300)
await page.click('.fs-cantonctl button[role="radio"]:has-text("Quarter")'); await wait(300)
c = canton(await draft())
check('corner: Quarter in Edit puts it back in the corner, unstretched', c.x === 250 && c.y === 167 && c.size === 500 && !('sw' in c) && !('sh' in c),
  `${c.x},${c.y} size ${c.size} sw ${c.sw}`)
check('corner: Edit shows it as the Quarter', (await page.getAttribute('.fs-cantonctl button[role="radio"]:has-text("Quarter")', 'aria-checked')) === 'true')

check('no page errors', !errors.length, errors.join(' | '))
await browser.close()
console.log(`${results.filter(Boolean).length}/${results.length} passed`)
process.exit(results.every(Boolean) ? 0 : 1)
