// Reel (trailer/reel.html): the same three levels as prep.mjs (the world, a country's
// states, one state's towns), cut into the app's own globe meshes (src/flagmap/build.ts)
// so the whole Reel plays on one sphere, as Flag Map's globe does.
// Run prep.mjs first (it downloads the flags), then:
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs trailer/prep-reel.mjs
//   → trailer/.cache/reel.json (areas, draws) and reel.bin (the meshes)
import { readFile, writeFile } from "node:fs/promises"
import { buildLayer } from "../src/flagmap/build.ts"
import { eeInverse, toSphere, layerFrame, mapToSphere } from "../src/flagmap/globe.ts"
import { regionOfCountry } from "../src/flagmap/dataUrl.ts"

const OUT = new URL("./.cache/", import.meta.url)
const data = JSON.parse(await readFile(new URL("data.json", OUT), "utf8"))
const site = `https://joudrie.github.io/globalio-map-${regionOfCountry(data.cc)}/`
const get = async key => (await fetch(`${site}flagmap/geo/${key}.json`)).json()
const country = data.world.find(a => a.id === data.cc), division = data.first.find(a => a.id === data.div)
const [first, towns] = await Promise.all([get(country.k), get(division.k)])
const world = JSON.parse(await readFile(new URL("../public/flagmap/geo/countries.json", import.meta.url), "utf8"))

const chunks = []; let at = 0
const put = a => { const from = at; chunks.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); at += a.byteLength; return [from, a.length] }

/** Every border once, as quads the vertex shader widens: both ends on the unit sphere (less the
 *  area's middle, c), which side, which end. Per area, so a border grows with its flag. */
function outline(polys, c) {
  const v = [], idx = []
  for (const poly of polys) for (const ring of poly) for (let k = 0; k + 3 < ring.length; k += 2) {
    const a = mapToSphere(ring[k], ring[k + 1]), b = mapToSphere(ring[k + 2], ring[k + 3])
    const ends = [a[0] - c[0], a[1] - c[1], a[2] - c[2], b[0] - c[0], b[1] - c[1], b[2] - c[2]], q = v.length / 8
    for (const [s, e] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) v.push(...ends, s, e)
    idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2)
  }
  return { v, idx }
}

function level(topo, areas, lod) {
  const layer = buildLayer(topo, true), mesh = layer.globe[lod]
  const pos = put(mesh.pos), idx = put(mesh.idx)
  const line = [], lineIdx = []
  const out = layer.areas.map((a, i) => {
    const [x0, y0, x1, y1] = a.box
    const [lon, lat] = eeInverse((x0 + x1) / 2, (y0 + y1) / 2), c = toSphere(lon, lat)
    const src = areas.find(s => s.id === a.id)
    const o = outline(src.polys, c), from = lineIdx.length, base = line.length / 8
    for (const n of o.v) line.push(n)
    for (const n of o.idx) lineIdx.push(base + n)
    return { id: a.id, n: a.name, f: a.flag ? src.f : null, c, lon, lat, w: x1 - x0, h: y1 - y0, draws: mesh.draws[i], line: [from, o.idx.length] }
  })
  return { areas: out, pos, idx, line: put(new Float32Array(line)), lineIdx: put(new Uint32Array(lineIdx)), frame: layer.frame }
}
const outer = a => a.polys.map(p => p.map(r => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]])))
const json = {
  cc: data.cc, div: data.div,
  world: level(world, data.world, 0), first: level(first, data.first, 0), towns: level(towns, data.towns, 0),
  // Where the globe looks to show the country, and the division, whole (the app's own framing).
  frames: { country: layerFrame(outer(country)), division: layerFrame(outer(division)) },
}
await writeFile(new URL("reel.bin", OUT), Buffer.concat(chunks))
await writeFile(new URL("reel.json", OUT), JSON.stringify(json))
// The one town the Reel goes right up to, the city of São Paulo: its flag full size (public domain; the map's copy is 500 px wide).
const TOWN = "https://commons.wikimedia.org/wiki/Special:FilePath/Bandeira_da_cidade_de_S%C3%A3o_Paulo.svg"
const svg = await fetch(TOWN, { headers: { "user-agent": "flag-video-script/1.0" } }).then(r => r.ok ? r.text() : "").catch(() => "")
if (svg.includes("<svg")) await writeFile(new URL("town.svg", OUT), svg)
else console.warn("Commons didn't give São Paulo's flag (too many requests? try again in ten minutes): the Reel will use the map's 500 px copy")

for (const k of ["world", "first", "towns"]) console.log(k, json[k].areas.length, "areas,", json[k].idx[1] / 3, "triangles,", json[k].lineIdx[1] / 6, "border pieces")
console.log("bin", (at / 1e6).toFixed(1), "MB", JSON.stringify(json.frames))
