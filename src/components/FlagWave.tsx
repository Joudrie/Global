// "Wave it" (Flag Studio's Export tab): the flag flying in the wind, on a
// flagpole, in a line-up of real flags, or as a hand flag, with a button to
// save the picture. Loaded only when it's opened.
//
// The flag is drawn once to a picture, then laid onto the screen each frame
// in thin vertical strips that follow the cloth (src/utils/flagWave.ts has the
// maths). Light and shade are painted onto a flat copy first, so they never
// show the strips. Each strip is drawn in two halves, the top half pinned to
// the top edge and the bottom half to the bottom edge, so both edges stay
// smooth. The sky, clouds and poles are drawn once on a canvas underneath.
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X, Download, Share2 } from "lucide-react"
import { T, ACCENT, FONT } from "../ui/tokens"
import { composeFull, ensureEmblems, loadBase, countryBase, downloadBlob, fileSlug, FLAG_W } from "../utils/flagStudio"
import type { Design } from "../utils/flagStudio"
import { clothFrame, stripCount, swayAngle, pickLineup, POLE_WIND, LINEUP_WIND, HAND_WIND } from "../utils/flagWave"
import type { ClothFrame, Wind } from "../utils/flagWave"

type Scene = "pole" | "lineup" | "hand"
const SCENES: { id: Scene; label: string }[] = [
  { id: "pole", label: "Pole" },
  { id: "lineup", label: "Line-up" },
  { id: "hand", label: "Hand flag" },
]

// ── Pictures of the flags ───────────────────────────────────────────────────

/** A flag drawn from its SVG, ready to be cut into cloth at any size. */
interface Art { key: string; img: HTMLImageElement; ratio: number }

function svgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("flag image failed")) }
    img.src = url
  })
}

// Real flags for the line-up, kept for the visit: the studio's own artwork.
const realArt = new Map<string, Promise<Art>>()
function loadReal(code: string): Promise<Art> {
  let p = realArt.get(code)
  if (!p) {
    p = loadBase({ base: countryBase(code) })
      .then(text => composeFull(text, { parts: {}, overlays: [] }))
      .then(({ svg, h }) => svgImage(svg).then(img => ({ key: code, img, ratio: FLAG_W / h })))
    p.catch(() => realArt.delete(code))
    realArt.set(code, p)
  }
  return p
}

/** A flag cut to size: its picture, a copy that takes each frame's light and
 *  shade, and the shade itself, one pixel per column. */
interface Cloth { src: HTMLCanvasElement; lit: HTMLCanvasElement; ctx: CanvasRenderingContext2D; shade: HTMLCanvasElement; px?: ImageData }

function makeCloth(art: Art, width: number): Cloth {
  let w = Math.max(16, Math.round(width)), h = Math.max(8, Math.round(w / art.ratio))
  if (h > 2048) { w = Math.round(w * 2048 / h); h = 2048 }
  const src = document.createElement("canvas")
  src.width = w; src.height = h
  const s = src.getContext("2d")!
  s.imageSmoothingQuality = "high"
  s.drawImage(art.img, 0, 0, w, h)
  const lit = document.createElement("canvas")
  lit.width = w; lit.height = h
  return { src, lit, ctx: lit.getContext("2d")!, shade: document.createElement("canvas") }
}

// ── Drawing the cloth ───────────────────────────────────────────────────────

/** A 2D transform, as canvas setTransform takes it. */
type Mat = [number, number, number, number, number, number]

/** Lay `c` onto the canvas as the cloth `f` describes; `m` takes flag pixels to canvas pixels. */
function drawCloth(ctx: CanvasRenderingContext2D, c: Cloth, f: ClothFrame, m: Mat) {
  // Light and shade first, onto a flat copy: one pixel per column (a soft
  // shadow or a sheen), stretched smoothly across the flag.
  const g = c.ctx, tw = c.lit.width, th = c.lit.height, n = f.cols + 1
  if (c.shade.width !== n) { c.shade.width = n; c.shade.height = 1; c.px = undefined }
  const sg = c.shade.getContext("2d")!
  const px = (c.px ??= sg.createImageData(n, 1)), d = px.data
  for (let i = 0; i < n; i++) {
    const l = f.light[i], o = i * 4, sheen = l > 0
    d[o] = sheen ? 255 : 18; d[o + 1] = sheen ? 255 : 26; d[o + 2] = sheen ? 255 : 30
    d[o + 3] = Math.round(255 * (sheen ? l * 0.28 : -l * 0.4))
  }
  sg.putImageData(px, 0, 0)
  const sw = tw / f.cols
  g.globalCompositeOperation = "copy"
  g.drawImage(c.src, 0, 0)
  g.globalCompositeOperation = "source-atop"
  g.imageSmoothingEnabled = true
  g.drawImage(c.shade, 0, 0, n, 1, -sw / 2, 0, n * sw, th) // texel i's middle on column i
  g.globalCompositeOperation = "source-over"

  // Then the strips. Each half strip is a parallelogram on its own edge; the
  // next strip, and the other half, overlap it a little so no gap shows.
  const [ma, mb, mc, md, me, mf] = m
  const half = th / 2, ovy = Math.min(half * 0.25, Math.max(1, th / 60))
  const set = (a: number, b: number, cc: number, d: number, e: number, ff: number) =>
    ctx.setTransform(ma * a + mc * b, mb * a + md * b, ma * cc + mc * d, mb * cc + md * d, ma * e + mc * ff + me, mb * e + md * ff + mf)
  const { top, mid, bot } = f
  for (let i = 0; i < f.cols; i++) {
    const j = i * 2, sx = i * sw
    const ov = i < f.cols - 1 ? Math.min(sw * 0.35, tw - sx - sw) : 0
    // A half strip's sides lean the average of its two edges' lean, so its
    // far corners miss the middle by a hair at most, on both sides.
    const mx = (mid[j] + mid[j + 2]) / 2, my = (mid[j + 1] + mid[j + 3]) / 2
    // Top half: from the top edge down past the middle.
    let vx = mx - (top[j] + top[j + 2]) / 2, vy = my - (top[j + 1] + top[j + 3]) / 2
    set((top[j + 2] - top[j]) / sw, (top[j + 3] - top[j + 1]) / sw, vx / half, vy / half, top[j], top[j + 1])
    ctx.drawImage(c.lit, sx, 0, sw + ov, half + ovy, 0, 0, sw + ov, half + ovy)
    // Bottom half: from the bottom edge up past the middle.
    vx = mx - (bot[j] + bot[j + 2]) / 2; vy = my - (bot[j + 1] + bot[j + 3]) / 2
    const k = 1 + ovy / half
    set((bot[j + 2] - bot[j]) / sw, (bot[j + 3] - bot[j + 1]) / sw, -vx / half, -vy / half, bot[j] + vx * k, bot[j + 1] + vy * k)
    ctx.drawImage(c.lit, sx, half - ovy, sw + ov, half + ovy, 0, 0, sw + ov, half + ovy)
  }
}

// ── The scenes ──────────────────────────────────────────────────────────────

/** One flag in a scene: where its hoist's top corner is and how big it flies (CSS pixels). */
interface Spot { art: Art; x: number; y: number; w: number; h: number; wind: Wind; frame?: ClothFrame }
interface Stage {
  scene: Scene; cw: number; ch: number; spots: Spot[]
  /** Hand flag: the stick turns about a point below the picture. */
  stick?: { px: number; py: number; len: number; w: number }
  /** Where the flags can reach, cleared each frame (x, y, w, h); everywhere when unset. */
  reach?: [number, number, number, number]
  backdrop: (ctx: CanvasRenderingContext2D) => void
}

const SKY_TOP = "#B9D0DC", SKY_LOW = "#DCE7E9"
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

function sky(ctx: CanvasRenderingContext2D, cw: number, ch: number, horizon: number) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon)
  g.addColorStop(0, SKY_TOP)
  g.addColorStop(1, SKY_LOW)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, cw, ch)
}

/** A flat-bottomed cloud, `s` across its middle puff. */
function cloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = "rgba(255,255,255,0.62)"
  ctx.beginPath()
  for (const [dx, dy, r] of [[-1.05, -0.32, 0.32], [-0.45, -0.55, 0.5], [0.3, -0.62, 0.6], [0.95, -0.36, 0.36]]) {
    ctx.moveTo(x + (dx + r) * s, y + dy * s)
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2)
  }
  ctx.rect(x - 1.05 * s, y - 0.32 * s, 2 * s, 0.32 * s)
  ctx.fill()
}

/** A metal flagpole from `top` (the ball's top) down to `foot`, `w` thick. */
function pole(ctx: CanvasRenderingContext2D, x: number, top: number, foot: number, w: number, plinth: boolean) {
  const r = w * 1.15
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
  g.addColorStop(0, "#7D878A"); g.addColorStop(0.38, "#EEF1F0"); g.addColorStop(0.62, "#C9CFD0"); g.addColorStop(1, "#7A8487")
  ctx.fillStyle = g
  ctx.fillRect(x - w / 2, top + r, w, foot - top - r)
  // The truck under the ball.
  ctx.fillStyle = "#8D9699"
  ctx.fillRect(x - w * 0.7, top + r * 1.7, w * 1.4, Math.max(1, w * 0.45))
  const b = ctx.createRadialGradient(x - r * 0.35, top + r * 0.65, r * 0.1, x, top + r, r)
  b.addColorStop(0, "#F4E4B4"); b.addColorStop(0.55, "#CBA552"); b.addColorStop(1, "#8F6F2D")
  ctx.fillStyle = b
  ctx.beginPath(); ctx.arc(x, top + r, r, 0, Math.PI * 2); ctx.fill()
  if (plinth) {
    ctx.fillStyle = "#C2BAA9"
    ctx.fillRect(x - w * 2.4, foot - w * 1.3, w * 4.8, w * 1.3)
    ctx.fillStyle = "#D6CFC0"
    ctx.fillRect(x - w * 2.4, foot - w * 1.3, w * 4.8, Math.max(1, w * 0.3))
  }
}

/** The halyard: a thin rope down the pole's flag side, from the truck to the flag and on below it. */
function halyard(ctx: CanvasRenderingContext2D, x: number, from: number, flagTop: number, flagBottom: number, to: number) {
  ctx.strokeStyle = "rgba(55,62,64,0.45)"
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x, from); ctx.lineTo(x, flagTop)
  ctx.moveTo(x, flagBottom); ctx.lineTo(x, to)
  ctx.stroke()
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function stageFor(scene: Scene, cw: number, ch: number, user: Art, others: Art[], name: string): Stage {
  const land = cw > ch * 1.05
  const m = Math.min(cw, ch)
  if (scene === "pole") {
    const r = user.ratio
    const fw = Math.min(cw * (land ? 0.46 : 0.64), ch * (land ? 0.36 : 0.3) * r)
    const fh = fw / r
    const pw = clamp(fw * 0.03, 4, 10)
    const px = Math.round((cw - pw - fw * 0.94) / 2 + pw / 2)
    const top = Math.max(12, ch * 0.08), ground = ch * 0.86
    const fy = top + pw * 1.15 * 2 + pw * 0.8
    return {
      scene, cw, ch,
      spots: [{ art: user, x: px + pw / 2 - 0.75, y: fy, w: fw, h: fh, wind: POLE_WIND }],
      reach: [px, fy - fh * 0.4, fw * 1.1, fh * 1.9],
      backdrop: ctx => {
        sky(ctx, cw, ch, ground)
        cloud(ctx, cw * 0.8, ch * 0.2, m * 0.11)
        cloud(ctx, cw * 0.2, ch * 0.6, m * 0.08)
        cloud(ctx, cw * 0.72, ch * 0.7, m * 0.06)
        // Low hills far off, then grass.
        ctx.fillStyle = "#B2C6BE"
        ctx.beginPath()
        ctx.moveTo(0, ground); ctx.lineTo(0, ground - ch * 0.045)
        ctx.bezierCurveTo(cw * 0.25, ground - ch * 0.085, cw * 0.45, ground - ch * 0.02, cw * 0.66, ground - ch * 0.055)
        ctx.bezierCurveTo(cw * 0.8, ground - ch * 0.075, cw * 0.92, ground - ch * 0.06, cw, ground - ch * 0.05)
        ctx.lineTo(cw, ground); ctx.closePath(); ctx.fill()
        ctx.fillStyle = "#B4C59C"
        ctx.fillRect(0, ground, cw, ch - ground)
        ctx.fillStyle = "#A6B98D"
        ctx.fillRect(0, ground, cw, 2)
        pole(ctx, px, top, ground + pw * 0.6, pw, true)
        halyard(ctx, px + pw / 2 + 0.5, top + pw * 2.6, fy, fy + fh, ground - Math.min(fh * 0.5, ch * 0.12))
      },
    }
  }
  if (scene === "lineup") {
    // The player's flag in the middle of a row of real ones, all the same height.
    const n = Math.min(cw < 560 ? 5 : 7, others.length + 1)
    const mid = (n - 1) >> 1
    const arts = [...others.slice(0, mid), user, ...others.slice(mid, n - 1)]
    const margin = 16
    const maxR = clamp(Math.max(...arts.map(a => a.ratio)), 1.5, 2.2)
    const s = n > 1 ? (cw - margin * 2) / (n - 1 + 0.86) : cw * 0.6
    const fh = Math.min((s * 0.84) / maxR, ch * 0.2, (cw * 0.6) / user.ratio)
    const pw = clamp(s * 0.045, 2.5, 6)
    const left = (cw - ((n - 1) * s + pw + fh * arts[n - 1].ratio * 0.94)) / 2 + pw / 2
    const top = ch * 0.2, ground = ch * 0.78
    const fy = top + pw * 1.15 * 2 + pw * 0.6
    const xs = arts.map((_, i) => Math.round(left + i * s))
    return {
      scene, cw, ch,
      spots: arts.map((art, i) => ({
        art, x: xs[i] + pw / 2 - 0.6, y: fy, w: fh * art.ratio, h: fh,
        // Each flag catches the breeze a moment apart.
        wind: { ...LINEUP_WIND, phase: i === mid ? 0 : i * 1.9 + 0.7, speed: LINEUP_WIND.speed * (i === mid ? 1 : 0.92 + ((i * 37) % 17) / 100) },
      })),
      reach: [0, fy - fh * 0.4, cw, fh * 1.9],
      backdrop: ctx => {
        sky(ctx, cw, ch, ground)
        cloud(ctx, cw * 0.18, ch * 0.12, m * 0.07)
        cloud(ctx, cw * 0.8, ch * 0.09, m * 0.09)
        // A paved plaza, with a lawn behind it.
        ctx.fillStyle = "#B9C9A6"
        ctx.fillRect(0, ground - ch * 0.03, cw, ch * 0.03)
        ctx.fillStyle = "#E4DAC6"
        ctx.fillRect(0, ground, cw, ch - ground)
        ctx.fillStyle = "#D2C5AA"
        ctx.fillRect(0, ground, cw, 2)
        for (const x of xs) pole(ctx, x, top, ground + pw, pw, true)
        // A label under the player's flag.
        const label = name.trim() || "My flag"
        const fs = clamp(m * 0.032, 12, 16)
        ctx.font = `600 ${fs}px ${FONT.mono}`
        const maxW = Math.min(cw - 32, s * 2.2)
        let text = label
        while (text.length > 1 && ctx.measureText(text).width > maxW - fs * 1.6) text = text.slice(0, -1)
        if (text !== label) text = `${text.trimEnd()}…`
        const tw = ctx.measureText(text).width + fs * 1.6, tH = fs * 2
        const lx = clamp(xs[mid] - tw / 2, 16, cw - 16 - tw), ly = ground + Math.min(ch * 0.07, 28)
        ctx.fillStyle = T.text
        roundRect(ctx, lx, ly, tw, tH, tH / 2)
        ctx.fill()
        ctx.fillStyle = T.surface
        ctx.textBaseline = "middle"
        ctx.fillText(text, lx + fs * 0.8, ly + tH / 2 + 0.5)
        // A small pointer up to the pole.
        ctx.fillStyle = T.text
        ctx.beginPath()
        ctx.moveTo(xs[mid] - fs * 0.45, ly + 0.5); ctx.lineTo(xs[mid], ly - fs * 0.45); ctx.lineTo(xs[mid] + fs * 0.45, ly + 0.5)
        ctx.fill()
      },
    }
  }
  // Hand flag: closer up, on a wooden stick that runs out of the picture.
  const r = user.ratio
  const fw = Math.min(cw * (land ? 0.5 : 0.72), ch * 0.42 * r)
  const fh = fw / r
  const sw = clamp(fw * 0.028, 3, 9)
  const hx = (cw - fw * 0.92) / 2, hy = ch * 0.2
  const py = ch + ch * 0.08
  return {
    scene, cw, ch,
    spots: [{ art: user, x: sw / 2 - 0.6, y: 0, w: fw, h: fh, wind: HAND_WIND }],
    stick: { px: hx - sw / 2, py, len: py - hy, w: sw },
    backdrop: ctx => {
      sky(ctx, cw, ch, ch)
      cloud(ctx, cw * 0.82, ch * 0.12, m * 0.13)
      cloud(ctx, cw * 0.14, ch * 0.78, m * 0.12)
      cloud(ctx, cw * 0.74, ch * 0.88, m * 0.08)
    },
  }
}

/** Draw the hand flag's stick in its own turned frame, `m` (stick pixels to canvas pixels). */
function stick(ctx: CanvasRenderingContext2D, len: number, w: number, m: Mat) {
  ctx.setTransform(...m)
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0)
  g.addColorStop(0, "#8A6238"); g.addColorStop(0.45, "#D2A46C"); g.addColorStop(1, "#946A3E")
  ctx.fillStyle = g
  ctx.fillRect(-w / 2, -len - w * 1.6, w, len + w * 4)
  const r = w * 0.95
  const b = ctx.createRadialGradient(-r * 0.35, -len - w * 1.6 - r * 0.35, r * 0.1, 0, -len - w * 1.6, r)
  b.addColorStop(0, "#F4E4B4"); b.addColorStop(0.55, "#CBA552"); b.addColorStop(1, "#8F6F2D")
  ctx.fillStyle = b
  ctx.beginPath(); ctx.arc(0, -len - w * 1.6, r, 0, Math.PI * 2); ctx.fill()
}

/** One frame of `st` at time t, `k` canvas pixels per CSS pixel: just the
 *  flags (over the backdrop's own canvas), or the whole picture. */
function paint(ctx: CanvasRenderingContext2D, st: Stage, cloths: Cloth[], t: number, k: number, whole: boolean) {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  if (whole) { ctx.setTransform(k, 0, 0, k, 0, 0); st.backdrop(ctx) }
  else if (st.reach) { const [x, y, w, h] = st.reach; ctx.clearRect(Math.floor(x * k), Math.floor(y * k), Math.ceil(w * k) + 2, Math.ceil(h * k) + 2) }
  else ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  st.spots.forEach((sp, i) => {
    sp.frame = clothFrame(stripCount(sp.w), t, sp.wind, sp.w, sp.h, sp.frame)
    let m: Mat = [k, 0, 0, k, sp.x * k, sp.y * k]
    if (st.stick) {
      const { px, py, len, w } = st.stick
      const a = 0.05 + swayAngle(t), cos = Math.cos(a), sin = Math.sin(a)
      const rot: Mat = [k * cos, k * sin, -k * sin, k * cos, k * px, k * py]
      stick(ctx, len, w, rot)
      // The hoist runs down the stick from just under its tip.
      const ox = sp.x, oy = -len
      m = [rot[0], rot[1], rot[2], rot[3], rot[0] * ox + rot[2] * oy + rot[4], rot[1] * ox + rot[3] * oy + rot[5]]
    }
    drawCloth(ctx, cloths[i], sp.frame, m)
  })
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

// ── The view ────────────────────────────────────────────────────────────────

const REDUCED = "(prefers-reduced-motion: reduce)"
function useReducedMotion() {
  const [still, setStill] = useState(() => !!window.matchMedia?.(REDUCED).matches)
  useEffect(() => {
    const q = window.matchMedia?.(REDUCED)
    if (!q) return
    const on = () => setStill(q.matches)
    q.addEventListener("change", on)
    return () => q.removeEventListener("change", on)
  }, [])
  return still
}

// The still frame shown when motion is reduced: a moment with a good ripple.
const STILL_T = 1.2
// Line-up flags to fetch: more than the row needs, in case one doesn't load.
const LINEUP_FETCH = 9

// Back closes the view. It sits on its own history entry over the studio's,
// and App.tsx stays on the studio when Back lands on the studio's own entry.
// React's development double mount closes and reopens it at once, so the
// step back off the entry waits a tick (and the reopen cancels it).
let backTimer = 0

interface Props { baseText: string; design: Design; onClose: () => void }

export default function FlagWave({ baseText, design, onClose }: Props) {
  const [scene, setScene] = useState<Scene>("pole")
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [user, setUser] = useState<Art | null>(null)
  const [userFailed, setUserFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [others, setOthers] = useState<Art[] | null>(null)
  const [busy, setBusy] = useState<"save" | "share" | null>(null)
  const [note, setNote] = useState("")
  const still = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLCanvasElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  // What's on screen now, for saving the very frame you see.
  const live = useRef<{ st: Stage; t: number } | null>(null)
  const name = design.name.trim() || "My flag"

  const [canShare] = useState(() => {
    try { return typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [new File([new Blob([""])], "flag.png", { type: "image/png" })] }) }
    catch { return false }
  })

  // Focus moves in; Escape closes; Tab stays inside; the studio's shortcuts
  // (undo, delete…) wait underneath; the page doesn't scroll behind.
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    headRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation()
      if (e.key === "Escape") { e.preventDefault(); close.current(); return }
      if (e.key !== "Tab" || !rootRef.current) return
      const els = [...rootRef.current.querySelectorAll<HTMLElement>("button:not(:disabled)")]
      if (!els.length) return
      const first = els[0], last = els[els.length - 1], at = document.activeElement
      if (e.shiftKey && (at === first || at === headRef.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener("keydown", onKey, true)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey, true)
      document.body.style.overflow = overflow
      back?.focus?.()
    }
  }, [])

  // The phone's Back button closes the view instead of leaving the studio.
  useEffect(() => {
    if (backTimer) { window.clearTimeout(backTimer); backTimer = 0 }
    else if (window.history.state?.globalio !== "studio-wave") {
      try { window.history.pushState({ globalio: "studio-wave" }, "") } catch { /* ignore */ }
    }
    const onPop = () => close.current()
    window.addEventListener("popstate", onPop)
    return () => {
      window.removeEventListener("popstate", onPop)
      backTimer = window.setTimeout(() => {
        backTimer = 0
        if (window.history.state?.globalio === "studio-wave") window.history.back()
      }, 0)
    }
  }, [])

  // The stage's size, for a sharp canvas at any width.
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) setSize(s => (s && Math.abs(s.w - r.width) < 1 && Math.abs(s.h - r.height) < 1 ? s : { w: Math.round(r.width), h: Math.round(r.height) }))
    }
    measure()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure)
      return () => window.removeEventListener("resize", measure)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The player's flag, with every emblem and coat of arms in place.
  useEffect(() => {
    let on = true
    setUserFailed(false)
    ensureEmblems(design)
      .then(() => { const { svg, h } = composeFull(baseText, design); return svgImage(svg).then(img => ({ key: "you", img, ratio: FLAG_W / h })) })
      .then(a => document.fonts?.load(`600 14px ${FONT.mono}`).catch(() => null).then(() => a) ?? a)
      .then(a => { if (on) setUser(a) })
      .catch(() => { if (on) setUserFailed(true) })
    return () => { on = false }
  }, [baseText, design, attempt])

  // A fresh line-up of real flags each time it opens.
  useEffect(() => {
    if (scene !== "lineup") return
    let on = true
    setOthers(null)
    Promise.all(pickLineup(LINEUP_FETCH).map(c => loadReal(c).catch(() => null)))
      .then(list => { if (on) setOthers(list.filter((a): a is Art => !!a)) })
    return () => { on = false }
  }, [scene])

  const ready = !!user && !!size && (scene !== "lineup" || !!others)

  // Draw: every frame while it waves, or once when motion is reduced.
  useEffect(() => {
    const canvas = canvasRef.current, bg = bgRef.current
    if (!canvas || !bg) return
    // While a scene loads, only its message shows (not the last scene).
    if (!ready || !user || !size) { for (const c of [canvas, bg]) c.getContext("2d")?.clearRect(0, 0, c.width, c.height); return }
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    const cw = size.w, ch = size.h
    for (const c of [canvas, bg]) { c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr) }
    const ctx = canvas.getContext("2d"), b = bg.getContext("2d")
    if (!ctx || !b) return
    const st = stageFor(scene, cw, ch, user, others ?? [], name)
    const k = canvas.width / cw
    b.setTransform(k, 0, 0, k, 0, 0)
    st.backdrop(b)
    const cloths = st.spots.map(sp => makeCloth(sp.art, Math.min(2048, sp.w * k)))
    const frame = { st, t: live.current?.t ?? (still ? STILL_T : 0) }
    if (still) frame.t = STILL_T
    live.current = frame
    if (still) { paint(ctx, st, cloths, frame.t, k, false); return }
    let raf = 0, last = 0
    const tick = (now: number) => {
      // Small steps only: after a pause (another tab, a slow frame) it carries on smoothly.
      if (last) frame.t += Math.min(0.05, (now - last) / 1000)
      last = now
      paint(ctx, st, cloths, frame.t, k, false)
      raf = window.requestAnimationFrame(tick)
    }
    const start = () => { if (!raf && !document.hidden) { last = 0; raf = window.requestAnimationFrame(tick) } }
    const stop = () => { window.cancelAnimationFrame(raf); raf = 0 }
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener("visibilitychange", onVis)
    start()
    return () => { stop(); document.removeEventListener("visibilitychange", onVis) }
  }, [ready, scene, size, user, others, still, name])

  // The frame on screen, redrawn large enough to post (flags cut afresh at that size).
  const picture = (): Promise<Blob> => {
    const f = live.current
    if (!f) return Promise.reject(new Error("not ready"))
    const { st, t } = f
    const k = clamp(2000 / Math.max(st.cw, st.ch), 1, 3)
    const cloths = st.spots.map(sp => makeCloth(sp.art, Math.min(2048, sp.w * k)))
    const spots = st.spots.map(sp => ({ ...sp, frame: undefined }))
    const c = document.createElement("canvas")
    c.width = Math.round(st.cw * k); c.height = Math.round(st.ch * k)
    const ctx = c.getContext("2d")
    if (!ctx) return Promise.reject(new Error("no canvas"))
    paint(ctx, { ...st, spots }, cloths, t, k, true)
    return new Promise((resolve, reject) => c.toBlob(b => (b ? resolve(b) : reject(new Error("save failed"))), "image/png"))
  }
  const file = `${fileSlug(design.name)}-waving.png`
  const save = async () => {
    if (busy) return
    setBusy("save"); setNote("")
    try { downloadBlob(await picture(), file) }
    catch { setNote("The picture didn't save. Try again.") }
    finally { setBusy(null) }
  }
  const share = async () => {
    if (busy) return
    setBusy("share"); setNote("")
    try {
      await navigator.share({ files: [new File([await picture()], file, { type: "image/png" })], title: name })
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setNote("Sharing didn't work here. Save the picture instead.")
    } finally { setBusy(null) }
  }

  const loading = userFailed ? null : !user ? "Raising your flag…" : scene === "lineup" && !others ? "Raising the flags…" : null
  const alt = scene === "pole" ? `${name} flying on a flagpole` : scene === "lineup" ? `${name} flying in a line-up of national flags` : `${name} as a hand flag`

  return createPortal(
    <div ref={rootRef} className="fw-root" role="dialog" aria-modal="true" aria-labelledby="fw-title">
      <style>{CSS}</style>
      <div className="fw-in">
        <div className="fw-head">
          <h2 id="fw-title" ref={headRef} tabIndex={-1}>Wave it</h2>
          <button className="fw-x" onClick={() => close.current()} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="fw-seg" role="radiogroup" aria-label="Scene">
          {SCENES.map(s => (
            <button key={s.id} role="radio" aria-checked={scene === s.id} className={scene === s.id ? "on" : ""} onClick={() => setScene(s.id)}>{s.label}</button>
          ))}
        </div>
        <div className="fw-stage" ref={stageRef}>
          <canvas ref={bgRef} aria-hidden="true" />
          <canvas ref={canvasRef} role="img" aria-label={alt} />
          {loading && <div className="fw-msg" role="status">{loading}</div>}
          {userFailed && (
            <div className="fw-msg" role="status">
              <span>Your flag didn't load.</span>
              <button className="fw-secondary" onClick={() => setAttempt(a => a + 1)}>Try again</button>
            </div>
          )}
        </div>
        <div className="fw-actions">
          <button className="fw-primary" onClick={save} disabled={!ready || !!busy}>
            <Download size={17} /> {busy === "save" ? "Saving…" : "Save picture"}
          </button>
          {canShare && (
            <button className="fw-secondary" onClick={share} disabled={!ready || !!busy}>
              <Share2 size={16} /> {busy === "share" ? "Getting it ready…" : "Share"}
            </button>
          )}
        </div>
        {note && <p className="fw-note" role="alert">{note}</p>}
      </div>
    </div>,
    document.body,
  )
}

const CSS = `
.fw-root { position: fixed; inset: 0; z-index: 80; background: ${T.bg}; color: ${T.text}; display: flex; overflow-y: auto; overscroll-behavior: contain;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px); }
/* A short screen (a phone on its side) scrolls rather than squash the picture. */
.fw-in { flex: 1 0 auto; min-width: 0; width: 100%; max-width: 1120px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; padding: 12px 16px 16px; box-sizing: border-box; }
.fw-head, .fw-seg, .fw-actions, .fw-note { flex: none; }
.fw-head { display: flex; align-items: center; gap: 12px; }
.fw-head h2 { flex: 1; min-width: 0; margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; color: ${T.text}; outline: none; }
.fw-x { flex: none; width: 44px; height: 44px; display: grid; place-items: center; padding: 0; border-radius: 10px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; cursor: pointer; }
.fw-x:hover { border-color: ${T.lineHi}; }
.fw-seg { display: flex; border: 1px solid ${T.line}; border-radius: 10px; overflow: hidden; background: ${T.surface}; }
.fw-seg button { flex: 1; min-height: 44px; border: 0; background: transparent; padding: 0 4px; font-size: 13px; font-weight: 600; color: ${T.muted}; cursor: pointer; }
.fw-seg button:hover:not(.on) { color: ${T.text}; }
.fw-seg button.on { background: ${T.text}; color: ${T.surface}; }
.fw-stage { flex: 1; min-height: 200px; position: relative; border-radius: 12px; overflow: hidden; background: ${SKY_LOW}; box-shadow: 0 0 0 1px ${T.line}; }
.fw-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.fw-msg { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; padding: 16px; text-align: center; font-size: 14px; font-weight: 600; color: ${T.text}; }
.fw-actions { display: flex; gap: 8px; }
.fw-actions button { flex: 1; }
.fw-primary, .fw-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; }
.fw-primary { background: ${ACCENT.play}; border: 1px solid ${ACCENT.play}; color: ${T.onAccent}; }
.fw-secondary { background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; }
.fw-secondary:hover:not(:disabled) { border-color: ${T.lineHi}; }
.fw-primary:disabled, .fw-secondary:disabled { opacity: .5; cursor: default; }
.fw-x:focus-visible, .fw-seg button:focus-visible, .fw-primary:focus-visible, .fw-secondary:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.fw-note { margin: 0; font-size: 13px; color: ${T.danger}; text-align: center; }
@media (max-height: 440px) { .fw-in { gap: 8px; padding-top: 8px; padding-bottom: 8px; } .fw-stage { min-height: 160px; } }
@media (min-width: 720px) {
  .fw-seg { align-self: center; width: 420px; }
  .fw-actions { justify-content: center; }
  .fw-actions button { flex: 0 0 220px; }
}
`
