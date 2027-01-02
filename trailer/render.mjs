// Trailer: records trailer/dive.html (or another page, --page) frame by frame into a video.
//   node trailer/render.mjs                      → trailer/out/dive-1080x1920.mp4
//   node trailer/render.mjs --w 1920 --h 1080    the wide cut
//   node trailer/render.mjs --stills 2,6,12      PNGs of those seconds (no video)
//   --page reel                                  trailer/reel.html instead (the Instagram Reel)
//   --audio trailer/out/voice.wav                puts a soundtrack on the video
//   --query silent                               extra settings for the page (reel.html: the cut with no voice)
//   --jobs 4                                     records with four browsers at once (one per core)
//   --fps 60 (default)  --scale 0.5 (a quick half-size preview)  --from 9 --to 14 (part of it)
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
const W = Math.round(+arg("w", 1080) * scale), H = Math.round(+arg("h", 1920) * scale), FPS = +arg("fps", 60)
const PAGE = arg("page", "dive"), AUDIO = arg("audio", null)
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

/** A browser with the page open and its data loaded: what paints the frames. */
async function open() {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  page.on("pageerror", e => console.error("page error:", e.message))
  page.on("console", m => { if (m.type() === "warning" && !m.text().includes("GL Driver Message")) console.log(m.text()) })
  await page.goto(`http://localhost:${port}/trailer/${PAGE}.html?w=${W}&h=${H}&still&${arg("query", "")}`)
  await page.waitForFunction("window.ready === true", null, { timeout: 180000 })
  const frame = (t, type) => page.evaluate(async ([t, type]) => { await window.prepare?.(t); window.draw(t); return document.getElementById("c").toDataURL(type, 0.95).split(",")[1] }, [t, type])
  return { browser, page, frame }
}
const jobs = await Promise.all(Array.from({ length: +arg("jobs", 1) }, open))
const { page, frame } = jobs[0]
const duration = await page.evaluate("window.DURATION")

const stills = arg("stills", null)
if (stills) {
  for (const s of stills.split(",")) await writeFile(join(out, `${PAGE === "dive" ? "" : PAGE + "-"}still-${s}.png`), Buffer.from(await frame(+s, "image/png"), "base64"))
  console.log(`stills → ${out}`)
} else {
  const from = +arg("from", 0), to = +arg("to", duration)
  const file = join(out, arg("name", `${PAGE}-${W}x${H}`) + ".mp4")
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    ...(AUDIO ? ["-ss", String(from), "-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "256k", "-t", String(to - from)] : []),
    // The frames are JPEGs (BT.601, full range); players take HD video as BT.709, so convert and say so, or the flags' colours shift.
    "-vf", "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:v", "libx264", "-preset", "slow", "-crf", arg("crf", "19"), "-pix_fmt", "yuv420p", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] })
  const n = Math.round((to - from) * FPS)
  // The browsers take the frames in turn, one each at a time; they're written in order.
  const coming = []; let asked = 0
  for (let i = 0; i < n; i++) {
    for (; asked < n && coming.length < jobs.length; asked++) coming.push(jobs[asked % jobs.length].frame(from + asked / FPS, "image/jpeg"))
    const buf = Buffer.from(await coming.shift(), "base64")
    if (!ff.stdin.write(buf)) await new Promise(ok => ff.stdin.once("drain", ok))
    if (i % 90 === 0) console.log(`${i}/${n}`)
  }
  ff.stdin.end()
  await new Promise(ok => ff.on("close", ok))
  console.log(file)
}
await Promise.all(jobs.map(j => j.browser.close()))
server.close()
