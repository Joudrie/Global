// Trailer, shots 1-4: gathers the map levels the dive passes through (the world,
// a country's first level, one division's towns), decodes them, works out where
// each flag is glued (the app's own fit.ts and bands.ts) and downloads the flags.
// Run: node --experimental-strip-types trailer/prep.mjs   → trailer/.cache/
import { readFile, writeFile, mkdir, access } from "node:fs/promises"
import { flagRects } from "../src/flagmap/fit.ts"
import { bandOf } from "../src/flagmap/bands.ts"
import { regionOfCountry } from "../src/flagmap/dataUrl.ts"

const CC = process.env.TRAILER_CC ?? "br"          // the country the camera dives into
const DIV = process.env.TRAILER_DIV ?? "BR-SP"     // the division inside it
const site = `https://joudrie.github.io/globalio-map-${regionOfCountry(CC)}/`
const OUT = new URL("./.cache/", import.meta.url)
await mkdir(new URL("f/", OUT), { recursive: true })

/** TopoJSON → per geometry, its polygons (outer ring, then holes) in map units. */
function decode(topo, name = "areas") {
  const { scale: [kx, ky], translate: [dx, dy] } = topo.transform
  const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([px, py]) => [(x += px) * kx + dx, (y += py) * ky + dy]) })
  const ring = ids => {
    const out = []
    for (const i of ids) {
      const pts = i < 0 ? arcs[~i].slice().reverse() : arcs[i]
      out.push(...(out.length ? pts.slice(1) : pts))
    }
    return out
  }
  return topo.objects[name].geometries.map(g => ({
    props: g.properties,
    polys: (g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []).map(p => p.map(ring)),
  }))
}

const flags = new Map() // flag path → where to fetch it
function level(geoms, flagBase) {
  return geoms.map(({ props: p, polys }) => {
    const groups = polys.map((_, i) => p.fg?.[i] ?? 0)
    let box = [Infinity, Infinity, -Infinity, -Infinity]
    for (const poly of polys) for (const [x, y] of poly[0]) box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]
    if (p.f) flags.set(p.f, p.f.startsWith("flagmap/f/") && flagBase ? flagBase + p.f : null)
    return {
      id: p.id, n: p.n, k: p.k ?? null, box, groups,
      f: p.f && p.fa ? p.f : null,
      rects: p.f && p.fa ? flagRects(polys, groups, p.fa, bandOf(p.f)) : null,
      polys: polys.map(poly => poly.map(r => r.flatMap(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]))),
    }
  })
}
const get = async key => (await fetch(`${site}flagmap/geo/${key}.json`)).json()

const world = level(decode(JSON.parse(await readFile(new URL("../public/flagmap/geo/countries.json", import.meta.url), "utf8"))), "")
const country = world.find(a => a.id === CC)
const first = level(decode(await get(country.k)), site)
const division = first.find(a => a.id === DIV)
if (!division?.k) throw new Error(`${DIV} has no deeper level; first level ids: ${first.map(a => a.id).join(" ")}`)
const towns = level(decode(await get(division.k)), site)

let n = 0
for (const [f, url] of flags) {
  if (!url) continue // the app's own (public/cf/…, public/flagmap/f/…)
  const to = new URL("f/" + f.split("/").pop(), OUT)
  try { await access(to) } catch {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`${url}: ${r.status}`)
    await writeFile(to, Buffer.from(await r.arrayBuffer())); n++
  }
}
await writeFile(new URL("data.json", OUT), JSON.stringify({ cc: CC, div: DIV, world, first, towns }))
console.log(`world ${world.length}, ${CC} ${first.length}, ${DIV} ${towns.length} (${towns.filter(a => a.f).length} flags); downloaded ${n} flags`)
console.log("country box", country.box.map(Math.round), "division box", division.box.map(v => +v.toFixed(1)))
