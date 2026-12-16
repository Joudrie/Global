// Trailer, the games: films the real app playing itself. Each clip opens a game
// (?play=<id>) in a phone-shaped window, runs its scripted taps, and saves every
// frame at 60 a second: trailer/.cache/clips/<clip>/0000.jpg…
//   npx vite --port 5199 &      (the app, locally)
//   node trailer/capture.mjs [clip…]       all the clips, or the ones named
//
// Smoothness: a headless browser can't paint this app at 1080×1920 sixty times a
// second, so the app is run in slow motion (SLOW times slower: its clocks, timers,
// animation frames and CSS animations all stretched) and one frame is taken every
// SLOW/60 s. Played back at 60 a second that is the app at its real speed, with
// no frame missing. The script's own waits are stretched the same way.
import { mkdir, rm, writeFile, rename } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import { execSync } from "node:child_process"
const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require("playwright")) } catch { ({ chromium } = require(join(execSync("npm root -g").toString().trim(), "playwright"))) }

const APP = process.env.TRAILER_APP ?? "http://localhost:5199/"
const VW = 432, VH = 768, FPS = 60 // a 9:16 phone; ×2.5 = 1080×1920
const SLOW = +(process.env.TRAILER_SLOW ?? 6)
const out = fileURLToPath(new URL("./.cache/clips/", import.meta.url))
const sleep = ms => new Promise(r => setTimeout(r, ms))
/** Wait this long in the app's (slowed) time. */
const wait = ms => sleep(ms * SLOW)
const ease = e => e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2

// Slow motion: the page's clocks and timers, stretched (CSS animations are slowed through DevTools, below).
const SLOWMO = K => {
  const real = performance.now.bind(performance), date = Date.now.bind(Date), d0 = date()
  const now = () => real() / K
  performance.now = now
  Date.now = () => d0 + (date() - d0) / K
  const st = window.setTimeout, si = window.setInterval, raf = window.requestAnimationFrame
  window.setTimeout = (fn, d = 0, ...a) => st(fn, d * K, ...a)
  window.setInterval = (fn, d = 0, ...a) => si(fn, d * K, ...a)
  window.requestAnimationFrame = cb => raf(() => cb(now()))
}

// A fingertip that shows where the script touches (the app never sees it).
const FINGER = () => {
  const dot = document.createElement("div")
  dot.style.cssText = "position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(40,28,10,.28);border:2.5px solid rgba(255,255,255,.85);box-shadow:0 2px 10px rgba(0,0,0,.25);pointer-events:none;z-index:2147483647;opacity:0;transform:translate(-99px,-99px)"
  // A tap shows for half a second and fades without any script running (a tap that makes the app load something
  // big would otherwise leave it on screen until the app is free again). A drag keeps it until the finger lifts.
  const css = document.createElement("style")
  css.textContent = "@keyframes trailer-tap{0%,55%{opacity:1}100%{opacity:0}}"
  let down = false, dragging = false
  const at = e => { dot.style.transform = `translate(${e.clientX}px,${e.clientY}px) scale(${down ? 0.86 : 1})` }
  addEventListener("DOMContentLoaded", () => { document.head.appendChild(css); document.documentElement.appendChild(dot) })
  addEventListener("pointerdown", e => { down = true; dragging = false; at(e); dot.style.animation = "none"; void dot.offsetWidth; dot.style.animation = "trailer-tap .5s forwards" }, true)
  addEventListener("pointermove", e => { if (down && !dragging) { dragging = true; dot.style.animation = "none"; dot.style.opacity = "1" } at(e) }, true)
  addEventListener("pointerup", e => { down = false; at(e); if (dragging) { dot.style.transition = "opacity .18s"; dot.style.opacity = "0"; window.setTimeout(() => { dot.style.transition = "" }, 250) } dragging = false }, true)
}

/** Press, drag through the points (each [x, y, ms to get there]), release. */
async function drag(p, pts, { hold = 120 } = {}) {
  const [x0, y0] = pts[0]
  await p.mouse.move(x0, y0); await p.mouse.down(); await wait(hold)
  let [x, y] = [x0, y0]
  for (const [nx, ny, ms] of pts.slice(1)) {
    const n = Math.max(2, Math.round(ms / 16))
    for (let i = 1; i <= n; i++) { const e = ease(i / n); await p.mouse.move(x + (nx - x) * e, y + (ny - y) * e); await wait(ms / n) }
    ;[x, y] = [nx, ny]
  }
  await wait(60); await p.mouse.up()
}
async function tap(p, target) {
  const box = await (typeof target === "string" ? p.locator(target).first() : target).boundingBox()
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p.mouse.down(); await wait(110); await p.mouse.up()
}

// Each clip: the game, how long to film (in the app's time), and what the script does once filming starts.
const CLIPS = {
  realorbot: { play: "realorbot", seconds: 5.4, async act(p, log) {
    await wait(450)
    for (let i = 0; i < 3; i++) {
      // Real flags are the app's own files; the fakes are drawn on the spot (a data: image). Swipe the right way.
      const src = await p.locator("img").evaluateAll(a => a.map(i => i.currentSrc || i.src).filter(Boolean))
      const top = src[src.length - 1] ?? "", fake = /^data:|fake|bot/i.test(top)
      log(`card ${i + 1}:`, top.slice(0, 50), fake ? "→ bot" : "→ real")
      const c = { x: VW / 2, y: VH * 0.47 }, dx = fake ? -210 : 210
      await drag(p, [[c.x, c.y], [c.x + dx * 0.35, c.y - 4, 230], [c.x + dx, c.y + 10, 380]], { hold: 90 })
      await wait(520)
    }
  } },
  thepeel: { play: "thepeel", seconds: 4.4, async act(p) {
    const b = await p.locator("canvas").first().boundingBox()
    await wait(400)
    const X = f => b.x + b.width * f, Y = f => b.y + b.height * f
    await drag(p, [[X(0.12), Y(0.22)], [X(0.88), Y(0.3), 500], [X(0.14), Y(0.5), 500], [X(0.86), Y(0.62), 500], [X(0.2), Y(0.82), 480], [X(0.8), Y(0.86), 420]], { hold: 60 })
  } },
  dailydig: { play: "dailydig", seconds: 5.6, async act(p) {
    await wait(350)
    const input = p.locator("input[type=text], input:not([type])").first()
    await tap(p, input)
    await p.keyboard.type(process.env.TRAILER_DIG ?? "Jamaica", { delay: 85 * SLOW })
    await wait(250)
    await tap(p, p.getByRole("button", { name: /^Drill/ }))
  } },
  // Its 3D pin stalls under begin-frame control, so this one is filmed from Chrome's screencast.
  gacha: { play: "gacha", seconds: 5, screencast: true, async act(p) {
    await wait(500)
    await tap(p, p.getByRole("button", { name: /Pull a flag/ }))
  } },
  // The burst: one still of each (the trailer shows frame 5).
  ...Object.fromEntries(["flagle", "tierlist", "borderchain", "flagfusion"].map(id => [id, { play: id, seconds: 0.15, async act() {} }])),
}

const BEGIN_FRAME = ["--enable-begin-frame-control", "--run-all-compositor-stages-before-draw", "--disable-new-content-rendering-timeout", "--disable-threaded-animation", "--disable-threaded-scrolling", "--disable-checker-imaging"]
const name4 = i => String(i).padStart(4, "0") + ".jpg"

for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CLIPS)) {
  const clip = CLIPS[name]
  const dir = join(out, name)
  await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true })
  // The window is the phone, at a true device scale: begin-frame and screencast frames are the window's real pixels
  // (an emulated scale would give 432×768 frames).
  const browser = await chromium.launch({ args: [`--force-device-scale-factor=${1080 / VW}`, `--window-size=${VW},${VH}`, ...(clip.screencast ? [] : BEGIN_FRAME)] })
  const ctx = await browser.newContext({ viewport: null, locale: "en-US", timezoneId: "America/New_York" })
  await ctx.addInitScript(SLOWMO, SLOW)
  await ctx.addInitScript(FINGER)
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  const log = (...a) => console.log(`  [${name}]`, ...a)
  const n = Math.round(clip.seconds * FPS), every = (SLOW * 1000) / FPS // real ms between frames
  let failed = null, note = ""
  const slowCss = async () => { await cdp.send("Animation.enable"); await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / SLOW }) }

  if (clip.screencast) {
    await page.goto(APP + "?play=" + clip.play, { waitUntil: "networkidle", timeout: 90000 }).catch(() => {})
    await sleep(2500); await slowCss(); await sleep(500)
    // Chrome sends a frame whenever the page changes, each stamped; the clip takes the newest one at each frame's moment.
    const got = []
    cdp.on("Page.screencastFrame", f => { got.push([f.metadata.timestamp, Buffer.from(f.data, "base64")]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}) })
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 96, everyNthFrame: 1 })
    await sleep(300)
    const start = Date.now() / 1000
    const acting = clip.act(page, log).catch(e => { failed = e })
    await sleep(n * every + 300); await acting
    await cdp.send("Page.stopScreencast")
    let k = 0
    for (let i = 0; i < n; i++) {
      const at = start + (i * every) / 1000
      while (k + 1 < got.length && got[k + 1][0] <= at) k++
      await writeFile(join(dir, name4(i)), got[k][1])
    }
    // Screencast frames may be smaller than the window's pixels: bring them to 1080×1920.
    execSync(`ffmpeg -y -loglevel error -i ${join(dir, "%04d.jpg")} -vf scale=1080:1920:flags=lanczos -q:v 2 ${join(dir, "big-%04d.jpg")}`)
    for (let i = 0; i < n; i++) await rename(join(dir, "big-" + name4(i + 1)), join(dir, name4(i)))
    note = `, ${got.length} screencast frames`
  } else {
    const t0 = performance.now()
    const frame = shot => cdp.send("HeadlessExperimental.beginFrame", { frameTimeTicks: performance.now() - t0 + 1000, interval: every, ...(shot ? { screenshot: { format: "jpeg", quality: 93 } } : {}) })
    // The page only draws when asked to, so keep asking while it loads and settles.
    let settling = true
    const pump = async () => { while (settling) { await frame(false); await sleep(16) } }
    let pumping = pump()
    await page.goto(APP + "?play=" + clip.play, { waitUntil: "networkidle", timeout: 90000 }).catch(() => {})
    await sleep(2500); await slowCss(); await sleep(500)
    settling = false; await pumping
    const acting = clip.act(page, log).catch(e => { failed = e })
    const start = performance.now()
    let last = null, late = 0
    for (let i = 0; i < n; i++) {
      const due = start + i * every
      if (performance.now() < due) await sleep(due - performance.now()); else if (i) late++
      const r = await frame(true)
      if (r.screenshotData) last = Buffer.from(r.screenshotData, "base64") // none: nothing changed since the frame before
      if (last) await writeFile(join(dir, name4(i)), last)
    }
    note = late ? `, ${late} frames late` : ""
    settling = true; pumping = pump()
    await Promise.race([acting, sleep(3000)]); settling = false; await pumping
  }
  console.log(`${name}: ${n} frames (${clip.seconds}s at ${FPS} a second, filmed ${SLOW}× slow)${note}${failed ? "  SCRIPT FAILED: " + failed.message.split("\n")[0] : ""}`)
  await browser.close()
}
