// Flag Studio: lifting a real flag's emblem out into a layer of its own (a
// "piece", src/utils/flagStudio.ts → liftPieces) must not change how the flag
// looks until the piece is moved. For each flag below, in a real browser: lay
// the flag out, find its groups (liftParts → liftGroups), recolour the field
// and a few of the emblem's shapes, lift the emblem out, and compare the
// finished flag pixel by pixel before and after, and again after a share
// link. A moved piece must differ (it really moved).
//
// The studio's code runs as the dev server serves it, so start one first:
//   npx vite --port 5173 &
//   PLAYWRIGHT=/path/to/playwright node scripts/studio/lift-check.mjs [al,mx,es… | all]
// (BASE=http://localhost:5173 by default; PLAIN=1 leaves the colours as they
// are). Exits 1 if any flag changes. Last run: all 197 flags, 128 of them with
// something to lift, identical but for a pixel-wide seam on Belarus, Kenya,
// Malawi and Kiribati, where a stripe drawn over the emblem cuts it.
const pw = await import(process.env.PLAYWRIGHT || 'playwright')
const { chromium } = pw.chromium ? pw : pw.default
const BASE = process.env.BASE || 'http://localhost:5173'
// "all": every flag in the app.
const ROOT = new URL('../..', import.meta.url).pathname
const all = async () => [...(await import('node:fs')).readFileSync(`${ROOT}src/data/flags.ts`, 'utf8').matchAll(/f\('([a-z-]+)',/gi)].map(m => m[1].toLowerCase())
const CODES = process.argv[2] === 'all' ? await all() : (process.argv[2] || 'al,me,rs,mx,ec,es,pt,cy,kz,bt,lk,ad,md,sm,do,br,lb,af,sa,mw,ki,tr,us,jp').split(',')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
await page.goto(`${BASE}/`)
const rows = await page.evaluate(async ([codes, plain]) => {
  const S = await import('/src/utils/flagStudio.ts')
  const raster = (svg, h) => new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = 1000; c.height = h
      const x = c.getContext('2d')
      x.drawImage(img, 0, 0, 1000, h)
      resolve(x.getImageData(0, 0, 1000, h).data)
    }
    img.onerror = reject
    img.src = S.svgDataUri(svg)
  })
  const differ = (a, b) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 24) n++; return n }
  const out = []
  for (const code of codes) {
    const d = S.newDesign(S.countryBase(code), 'Check')
    const text = await S.loadBase(d)
    const { svg, h } = S.composeBase(text, d.parts, d.ratio)
    const host = document.createElement('div')
    host.style.width = '600px'
    host.innerHTML = svg
    document.body.appendChild(host)
    const got = S.liftParts(host)
    host.remove()
    const groups = got ? S.liftGroups(got.parts, got.W, got.H) : []
    const g = groups.find(x => x.emblem) ?? groups[0]
    if (!g) { out.push({ code, note: 'nothing to lift' }); continue }
    const pal = ['#5b2c83', '#8b5a2b', '#00a3e0'] // colours no flag's field has
    if (!plain) {
      d.parts[0] = { f: '#f4d03f' }
      for (const i of g.ids.slice(0, 3)) d.parts[i] = { f: pal[i % pal.length] }
    }
    const lifted = S.liftPieces(d, g, h, S.partCount(text), 'lifted', got.shared)
    const linked = S.decodeDesign(S.encodeDesign(lifted))
    const moved = { ...lifted, overlays: lifted.overlays.map(o => (o.id === 'lifted' ? { ...o, x: o.x + 120 } : o)) }
    const [a, b, c, m] = await Promise.all([d, lifted, linked, moved].map(x => raster(S.composeFull(text, x).svg, h)))
    out.push({ code, shapes: g.ids.length, emblem: g.emblem, lifted: differ(a, b), link: differ(a, c), moved: differ(a, m), px: 1000 * h, code_length: S.encodeDesign(lifted).length })
  }
  return out
}, [CODES, !!process.env.PLAIN])
await browser.close()

let bad = 0
for (const r of rows) {
  // Identical, but for a seam a pixel wide where a shape drawn over the piece
  // cuts it (Malawi's stripe across its sun): the mask's edge and the
  // stripe's own edge are smoothed separately.
  const ok = r.note || (r.lifted <= r.px * 0.001 && r.link === r.lifted && r.moved > 0)
  if (!ok) bad++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.code}${r.note ? `  ${r.note}` : `  ${r.shapes} shapes${r.emblem ? ' (emblem)' : ''}: ${r.lifted} px differ lifted, ${r.link} after a link, ${r.moved} moved; link ${r.code_length} chars`}`)
}
process.exit(bad ? 1 : 0)
