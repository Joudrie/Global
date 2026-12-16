// Real Poster Maker posters for the trailer: node trailer/prep-posters.mjs [counts]
// Needs the app's dev server: npx vite --port 5199 --strictPort
import { createRequire } from "node:module"
import { execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
const require = createRequire(import.meta.url)
let pw; try { pw = require("playwright") } catch { pw = require(path.join(execSync("npm root -g").toString().trim(), "playwright")) }
const out = path.join(import.meta.dirname, ".cache/posters"); fs.mkdirSync(out, { recursive: true })
export const POSTERS = [
  { name: "canada", preset: "ca-provinces" },
  { name: "europe", preset: "europe", style: "modern" },
  { name: "world", preset: "world", style: "spectrum" },
  { name: "usa", preset: "us-states", style: "vintage" },
  { name: "nordic", preset: "nordic", set: { background: "navy" } },
  { name: "max", custom: { keys: "sub:" }, title: "500 Flags", style: "spectrum", set: { background: "charcoal" } },
]
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy
const browser = await pw.chromium.launch(proxy ? { proxy: { server: proxy, bypass: "localhost" } } : {})
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage()
page.on("pageerror", e => console.log("page error:", e.message))
await page.goto("http://localhost:5199/trailer/posters.html")
await page.waitForFunction("window.ok", null, { timeout: 120000 })
if (process.argv[2] === "counts") console.log(JSON.stringify(await page.evaluate("window.counts()")))
else for (const p of POSTERS.filter(p => !process.argv[2] || process.argv.slice(2).includes(p.name))) {
  const t0 = Date.now()
  const r = await page.evaluate(spec => window.make(spec), p)
  fs.writeFileSync(path.join(out, p.name + ".png"), Buffer.from(r.data.split(",")[1], "base64"))
  console.log(p.name, r.n, "flags", ((Date.now() - t0) / 1000).toFixed(0) + "s")
}
await browser.close()
