// Bakes every country's enamel pin for Flag Gacha into public/pins/:
//   pins/<cc>.webp          the still picture (collection tiles, and the
//                           reveal where a phone can't draw 3D)
//   pins/maps/<cc>.webp     the face's colour; its alpha is the pin's shape
//   pins/maps/<cc>.png      R height, G roughness, B metalness
//   pins/shapes.json        { CC: { w, h, shape } }: each outline in map pixels
// The flags are the official-proportion Commons copies Poster Maker already
// hosts (src/data/posterCountryFlags.ts), and Vatican City's from Commons. The
// maps come from src/pins/make.ts and the still from src/pins/view.ts, run in
// Chromium through Vite, so the still is the same pin the app draws.
//
//   node scripts/pins/bake.mjs            every country
//   node scripts/pins/bake.mjs np us      just these (shapes.json keeps the rest)
import { createServer } from "vite"
import { createRequire } from "node:module"
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

// Playwright: the project's, or the copy installed globally with Chromium.
const require = createRequire(import.meta.url)
let pw
try { pw = require("playwright") } catch { pw = require(join(require("node:child_process").execSync("npm root -g").toString().trim(), "playwright")) }
const { chromium } = pw

const root = join(dirname(fileURLToPath(import.meta.url)), "../..")
const out = join(root, "public/pins")
mkdirSync(join(out, "maps"), { recursive: true })

const flagsSrc = readFileSync(join(root, "src/data/flags.ts"), "utf8")
const codes = [...flagsSrc.matchAll(/f\('([A-Z]{2})'/g)].map(m => m[1])
const posterSrc = readFileSync(join(root, "src/data/posterCountryFlags.ts"), "utf8")
const hosted = Object.fromEntries([...posterSrc.matchAll(/^\s+([A-Z]{2}): \["[^"]+", "([^"]+)"\]/gm)].map(m => [m[1], m[2]]))
// Countries Poster Maker doesn't host yet: their Commons file.
const COMMONS = { VA: "Flag_of_the_Vatican_City.svg" }

async function commons(file) {
  const cache = join(root, "scripts/pins/.cache")
  mkdirSync(cache, { recursive: true })
  const p = join(cache, file)
  if (existsSync(p)) return readFileSync(p, "utf8")
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}`
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: { "User-Agent": "flag-data-check/1.0 (research script)" } })
    if (r.ok) { const t = await r.text(); writeFileSync(p, t); return t }
    await new Promise(ok => setTimeout(ok, 2000 * (i + 1)))
  }
  throw new Error(`couldn't fetch ${file}`)
}

async function svgOf(code) {
  if (hosted[code]) return readFileSync(join(root, "public", hosted[code]), "utf8")
  if (COMMONS[code]) return commons(COMMONS[code])
  throw new Error(`no official-proportion flag for ${code}`)
}

const want = process.argv.slice(2).map(s => s.toUpperCase())
const todo = want.length ? codes.filter(c => want.includes(c)) : codes
const shapesPath = join(out, "shapes.json")
const shapes = existsSync(shapesPath) ? JSON.parse(readFileSync(shapesPath, "utf8")) : {}

const server = await createServer({ root, logLevel: "error", server: { port: 5199, strictPort: false, hmr: false, watch: { ignored: ["**/*"] } } })
await server.listen()
const port = server.config.server.port
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] })
const page = await browser.newPage({ viewport: { width: 800, height: 800 } })
page.on("pageerror", e => console.error("page:", e.message))
await page.goto(`http://localhost:${server.httpServer.address().port}/scripts/pins/bake.html`)
await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 })

function save() {
  const sorted = Object.fromEntries(Object.keys(shapes).sort().map(k => [k, shapes[k]]))
  writeFileSync(shapesPath, JSON.stringify(sorted) + "\n")
}
const data = url => Buffer.from(url.slice(url.indexOf(",") + 1), "base64")
let n = 0
for (const code of todo) {
  const svg = await svgOf(code)
  const r = await page.evaluate(s => window.bake(s), svg)
  const cc = code.toLowerCase()
  writeFileSync(join(out, "maps", `${cc}.webp`), data(r.color))
  writeFileSync(join(out, "maps", `${cc}.png`), data(r.surface))
  writeFileSync(join(out, `${cc}.webp`), data(r.thumb))
  shapes[code] = { w: r.w, h: r.h, shape: r.shape }
  save() // after every pin, so a stopped bake keeps what it did
  n++
  process.stdout.write(`\r${n}/${todo.length} ${code} (${r.shape.length} points)   `)
}
console.log(`\nbaked ${n} pins`)
await browser.close()
await server.close()
