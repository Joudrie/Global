// Trailer: records trailer/dive.html frame by frame into a video.
//   node trailer/render.mjs                      → trailer/out/dive-1080x1920.mp4
//   node trailer/render.mjs --w 1920 --h 1080    the wide cut
//   node trailer/render.mjs --stills 2,6,12      PNGs of those seconds (no video)
//   --fps 30 (default)  --scale 0.5 (a quick half-size preview)  --from 9 --to 14 (part of it)
import { createServer } from "node:http"
import { readFile, mkdir, writeFile } from "node:fs/promises"
import { spawn } from "node:child_process"
import { extname, join, normalize } from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import { execSync } from "node:child_process"
// Playwright is installed globally in cloud sessions, or locally with npm i -D playwright.
const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require("playwright")) } catch { ({ chromium } = require(join(execSync("npm root -g").toString().trim(), "playwright"))) }

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : process.argv[i + 1] }
const scale = +arg("scale", 1)
const W = Math.round(+arg("w", 1080) * scale), H = Math.round(+arg("h", 1920) * scale), FPS = +arg("fps", 30)
const root = fileURLToPath(new URL("..", import.meta.url))
const out = join(root, "trailer/out")
await mkdir(out, { recursive: true })

const TYPES = { ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg" }
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname))
  try {
    const body = await readFile(join(root, path))
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }); res.end(body)
  } catch { res.writeHead(404); res.end() }
}).listen(0)
const port = server.address().port

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
page.on("pageerror", e => console.error("page error:", e.message))
page.on("console", m => { if (m.type() === "warning") console.log(m.text()) })
await page.goto(`http://localhost:${port}/trailer/dive.html?w=${W}&h=${H}&still`)
await page.waitForFunction("window.ready === true", null, { timeout: 180000 })
const duration = await page.evaluate("window.DURATION")
const frame = (t, type) => page.evaluate(async ([t, type]) => { await window.prepare?.(t); window.draw(t); return document.getElementById("c").toDataURL(type, 0.95).split(",")[1] }, [t, type])

const stills = arg("stills", null)
if (stills) {
  for (const s of stills.split(",")) await writeFile(join(out, `still-${s}.png`), Buffer.from(await frame(+s, "image/png"), "base64"))
  console.log(`stills → ${out}`)
} else {
  const from = +arg("from", 0), to = +arg("to", duration)
  const file = join(out, arg("name", `dive-${W}x${H}`) + ".mp4")
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] })
  const n = Math.round((to - from) * FPS)
  for (let i = 0; i < n; i++) {
    const buf = Buffer.from(await frame(from + i / FPS, "image/jpeg"), "base64")
    if (!ff.stdin.write(buf)) await new Promise(ok => ff.stdin.once("drain", ok))
    if (i % 90 === 0) console.log(`${i}/${n}`)
  }
  ff.stdin.end()
  await new Promise(ok => ff.on("close", ok))
  console.log(file)
}
await browser.close()
server.close()
