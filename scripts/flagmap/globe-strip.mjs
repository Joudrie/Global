// Today's Flag Map slide: the spinning globe's picture (public/flagmap/globe-strip.webp).
//
//   node scripts/flagmap/globe-strip.mjs
//   node scripts/flagmap/globe-strip.mjs --banner   Today's Flag Map banner (public/today/flagmap-banner.webp):
//     the same strip, larger, on a paper sea, starting at 110°W (the UI overhaul's banner, MainTabs.tsx)
//
// The world from Flag Map's own first level (public/flagmap/geo/countries.json),
// each country in its own flag as the map glues them (the flag in its rectangle,
// `fr`, over the flag stretched across the rest of the landmass), drawn as one
// turn of the globe: longitude runs straight across, latitude by its sine, as a
// globe seen side-on shows it, so the strip can scroll inside a circle
// (MainTabs.tsx → FlagGlobe) and the poles stay small. It wraps: its right edge
// meets its left. It starts at 60°W so a still globe (reduced motion) faces
// the Atlantic, Europe and Africa.
//
// Drawn by Chromium through Playwright (not a dependency: it's run by hand,
// with Playwright installed globally), then encoded as WebP by the same browser.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const BANNER = process.argv.includes('--banner')
const OUT = path.join(ROOT, BANNER ? 'public/today/flagmap-banner.webp' : 'public/flagmap/globe-strip.webp')
const H = BANNER ? 400 : 300   // pixels, pole to pole
const W = Math.round(H * 2.4)  // one full turn (the circle shows 150° of it)
const WEST = BANNER ? -110 : -60 // the strip's left edge, degrees
const SEA = BANNER ? '#EFE3C8' : '#B4C5C9', COAST = '#66502F'

const topo = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/flagmap/geo/countries.json'), 'utf8'))
const S = BANNER ? 1 : 0.5 // map units → pixels of the flat drawing the strip is taken from
const polysOf = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
const pathOf = poly => poly.map(r => 'M' + r.map(([x, y]) => `${(x * S).toFixed(1)} ${(y * S).toFixed(1)}`).join('L') + 'Z').join('')
const bbox = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [Infinity, Infinity, -Infinity, -Infinity])

// First the flat map, in Equal Earth as Flag Map draws it: each landmass clipped to its coast, its
// flag in its rectangle over the flag stretched across the whole landmass (the map's clamped
// texture, near enough at this size), and the coasts.
const [bx0, by0, bx1, by1] = topo.bbox
const flat = { x: Math.floor(bx0 * S) - 4, y: Math.floor(by0 * S) - 4 }
flat.w = Math.ceil(bx1 * S) + 4 - flat.x; flat.h = Math.ceil(by1 * S) + 4 - flat.y
const defs = [], body = [], coast = []
let n = 0
for (const obj of ['areas', 'patches']) {
  if (!topo.objects[obj]) continue
  for (const f of feature(topo, topo.objects[obj]).features) {
    const p = f.properties
    if (!f.geometry || p.id === 'aq') continue
    const polys = polysOf(f.geometry)
    const groups = p.fg ?? polys.map(() => 0)
    const rects = p.fr ?? []
    for (let gi = 0; gi < Math.max(1, rects.length); gi++) {
      const mine = polys.filter((_, j) => (groups[j] ?? 0) === gi)
      if (!mine.length) continue
      const d = mine.map(pathOf).join('')
      coast.push(d)
      if (!p.f) { body.push(`<path d="${d}" fill="#EDE6D6"/>`); continue }
      const id = `c${n++}`
      defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`)
      const href = pathToFileURL(path.join(ROOT, 'public', p.f)).href
      const img = ([x, y, w, h]) => `<image href="${href}" x="${x * S}" y="${y * S}" width="${w * S}" height="${h * S}" preserveAspectRatio="none"/>`
      const b = bbox(mine.flat(2))
      let inner = img([b[0], b[1], b[2] - b[0], b[3] - b[1]])
      if (rects[gi]) inner += img(rects[gi])
      body.push(`<g clip-path="url(#${id})">${inner}</g>`)
    }
  }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${flat.w}" height="${flat.h}" viewBox="${flat.x} ${flat.y} ${flat.w} ${flat.h}">` +
  `<defs>${defs.join('')}</defs><rect x="${flat.x}" y="${flat.y}" width="${flat.w}" height="${flat.h}" fill="${SEA}"/>` +
  `${body.join('')}<path d="${coast.join('')}" fill="none" stroke="${COAST}" stroke-width="2.4" stroke-linejoin="round"/></svg>`

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'globe-'))
const page = path.join(tmp, 'strip.html')
fs.writeFileSync(page, `<!doctype html><html><body style="margin:0">${svg}</body></html>`)
const browser = await chromium.launch()
try {
  const tab = await browser.newPage({ viewport: { width: flat.w, height: flat.h }, deviceScaleFactor: 1 })
  await tab.goto(pathToFileURL(page).href, { waitUntil: 'load' })
  await tab.waitForTimeout(500)
  const png = await tab.locator('svg').screenshot({ type: 'png' })
  // Then the strip: every pixel's longitude and latitude, found on the flat map (Equal Earth's
  // forward formula, as src/flagmap/globe.ts has it), 4×4 samples a pixel.
  const enc = await browser.newPage()
  const b64 = await enc.evaluate(async ({ src, W, H, WEST, S, ox, oy, sea }) => {
    const img = new Image(); img.src = src; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const g = c.getContext('2d'); g.drawImage(img, 0, 0)
    const from = g.getImageData(0, 0, c.width, c.height).data
    const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2, RAD = Math.PI / 180
    const out = new ImageData(W, H), N = 4
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      let r = 0, gg = 0, b = 0, k = 0
      for (let sy = 0; sy < N; sy++) for (let sx = 0; sx < N; sx++) {
        const s = 1 - 2 * (py + (sy + 0.5) / N) / H // sin(latitude)
        let lon = WEST + (px + (sx + 0.5) / N) / W * 360
        lon = ((lon + 180) % 360 + 360) % 360 - 180
        const th = Math.asin(M * Math.max(-1, Math.min(1, s))), t2 = th * th, t6 = t2 * t2 * t2
        const x = 1000 * lon * RAD * Math.cos(th) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
        const y = -1000 * th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
        const ix = Math.floor(x * S - ox), iy = Math.floor(y * S - oy)
        if (ix < 0 || iy < 0 || ix >= c.width || iy >= c.height) { r += sea[0]; gg += sea[1]; b += sea[2]; k++; continue }
        const i = (iy * c.width + ix) * 4
        r += from[i]; gg += from[i + 1]; b += from[i + 2]; k++
      }
      const o = (py * W + px) * 4
      out.data[o] = r / k; out.data[o + 1] = gg / k; out.data[o + 2] = b / k; out.data[o + 3] = 255
    }
    const d = document.createElement('canvas'); d.width = W; d.height = H
    d.getContext('2d').putImageData(out, 0, 0)
    return d.toDataURL('image/webp', 0.8).split(',')[1]
  }, { src: 'data:image/png;base64,' + png.toString('base64'), W, H, WEST, S, ox: flat.x, oy: flat.y,
    sea: [1, 3, 5].map(i => parseInt(SEA.slice(i, i + 2), 16)) })
  fs.writeFileSync(OUT, Buffer.from(b64, 'base64'))
  console.log(`${path.relative(ROOT, OUT)}: ${W}×${H}, ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`)
} finally {
  await browser.close()
  fs.rmSync(tmp, { recursive: true, force: true })
}
