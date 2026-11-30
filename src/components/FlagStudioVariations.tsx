// Flag Studio's Ideas wall: the flag in the middle ("Yours") with eight riffs
// on it around it (src/utils/flagVariations.ts makes them). Tap one and it
// becomes the flag, one undo step, and the wall re-centres on it with eight
// new riffs, so you can walk from idea to idea. The dice on a tile swaps just
// that one; More ideas swaps all eight; Undo steps back to the last pick.
// Loaded only when it's opened.
import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X, Dices, Undo2, Check } from "lucide-react"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import {
  FLAG_W, composeFull, baseTextSync, loadBase, ensureEmblems, overlayBody, overlayTransform, armsPreviewInner, overlaySize,
} from "../utils/flagStudio"
import type { Design, Overlay } from "../utils/flagStudio"
import { variations, rerollRiff, riffKey, flagHeight } from "../utils/flagVariations"
import type { Riff, RiffContext } from "../utils/flagVariations"

interface Props {
  design: Design
  /** The design's base artwork, or null while it loads. */
  baseText: string | null
  /** What the studio has measured of the flag now (its colours, locks…), or null until it's drawn. */
  context: () => RiffContext | null
  canUndo: boolean
  onPick: (d: Design) => void
  onUndo: () => void
  onClose: () => void
}

const RIFFS = 8
// The eight tiles go around the middle of the 3 × 3 grid.
const CELLS = [0, 1, 2, 3, 5, 6, 7, 8]

// ── Pictures of the flags ───────────────────────────────────────────────────
// Each tile's artwork (its base, recoloured) is one picture, composed once per
// look and kept for a while; its symbols are drawn over it. A coat of arms is
// one picture of its edited SVG, as in Layers, not a second copy of its shapes.

const baseUrls = new Map<string, { url: string; h: number }>()
function baseImage(d: Design, text: string): { url: string; h: number } {
  const key = `${d.base}|${d.ratio ?? ""}|${d.stripes ? JSON.stringify(d.stripes) : ""}|${JSON.stringify(d.parts)}|${text.length}`
  const hit = baseUrls.get(key)
  if (hit) { baseUrls.delete(key); baseUrls.set(key, hit); return hit }
  const { svg, h } = composeFull(text, { ...d, overlays: [] })
  const made = { url: URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), h }
  baseUrls.set(key, made)
  while (baseUrls.size > 64) {
    const [k, old] = baseUrls.entries().next().value!
    baseUrls.delete(k)
    URL.revokeObjectURL(old.url)
  }
  return made
}

// An emblem or coat of arms still loading holds its place as a light dashed box.
function placeholder(o: Overlay) {
  const { w, h } = overlaySize(o)
  return `<rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="8" fill="rgba(31,58,60,0.1)" stroke="rgba(31,58,60,0.4)" stroke-width="2" stroke-dasharray="10 8" vector-effect="non-scaling-stroke"/>`
}

function tileMarkup(d: Design, text: string, uid: string): { html: string; h: number } {
  const { url, h } = baseImage(d, text)
  const symbols = d.overlays.filter(o => !o.hidden).map(o => {
    const id = `${uid}${o.id}`
    const body = (o.kind === "arms" ? armsPreviewInner(o, id) : overlayBody(o, id)) || (o.kind === "arms" || o.kind === "emblem" || o.kind === "piece" ? placeholder(o) : "")
    return body ? `<g transform="${overlayTransform(o, false)}">${body}</g>` : ""
  }).join("")
  return { html: `<image href="${url}" x="0" y="0" width="${FLAG_W}" height="${h}" preserveAspectRatio="none"/>${symbols}`, h }
}

/** One flag, at its own shape, fitted into a frame of the wall's shape (`frame`, width / height). */
function Thumb({ design, text, uid, frame, tick }: { design: Design; text: string | null; uid: string; frame: number; tick: number }) {
  const made = useMemo(() => (text ? tileMarkup(design, text, uid) : null), [design, text, uid, tick]) // eslint-disable-line react-hooks/exhaustive-deps
  const html = useMemo(() => (made ? { __html: made.html } : undefined), [made?.html]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!made || !html) return <span className="fv-blank" />
  const r = FLAG_W / made.h
  const size = r >= frame ? { width: "100%", height: `${(frame / r) * 100}%` } : { width: `${(r / frame) * 100}%`, height: "100%" }
  return <svg className="fv-flag" viewBox={`0 0 ${FLAG_W} ${made.h}`} preserveAspectRatio="none" style={size} aria-hidden="true" dangerouslySetInnerHTML={html} />
}

// Back closes the wall: it sits on its own history entry over the studio's
// (see FlagWave). React's development double mount closes and reopens it at
// once, so the step back off the entry waits a tick and the reopen cancels it.
let backTimer = 0

export default function FlagStudioVariations({ design, baseText, context, canUndo, onPick, onUndo, onClose }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  const ctx = useRef(context)
  ctx.current = context
  // Measured once per flag in the middle (it reads the page): More ideas and the dice reuse it.
  const measured = useRef<{ key: string; c: RiffContext } | null>(null)
  const measure = (k: string) => {
    if (measured.current?.key === k) return measured.current.c
    const got = ctx.current()
    measured.current = got ? { key: k, c: got } : null
    return got
  }

  // Walls already seen, by the flag in their middle: Undo walks back to the same ideas.
  const [walls, setWalls] = useState(() => new Map<string, Riff[]>())
  const key = riffKey(design)
  const riffs = walls.get(key)
  // Picks made here that Undo can take back.
  const [depth, setDepth] = useState(0)
  const [note, setNote] = useState("")
  const [tick, setTick] = useState(0)
  const keep = (m: Map<string, Riff[]>) => { while (m.size > 24) m.delete(m.keys().next().value!); return m }

  // The artwork behind each tile: drawn in code, the studio's own, or fetched once.
  const [texts, setTexts] = useState<Record<string, string>>({})
  const textFor = (d: Design) => baseTextSync(d) ?? (d.base === design.base && baseText ? baseText : texts[d.base] ?? null)
  const missing = [...new Set((riffs ?? []).map(r => r.design).filter(d => !textFor(d)).map(d => d.base))].join()
  useEffect(() => {
    if (!missing) return
    let live = true
    for (const base of missing.split(",")) {
      loadBase({ base }).then(t => { if (live) setTexts(m => ({ ...m, [base]: t })) }).catch(() => { /* its tile stays blank */ })
    }
    return () => { live = false }
  }, [missing])

  // A new flag in the middle (a pick, Undo, or the studio's flag drawn at
  // last) gets its eight riffs once the studio has measured its colours.
  useEffect(() => {
    if (riffs || !baseText) return
    const c = measure(key)
    if (!c) return
    setWalls(m => keep(new Map(m).set(key, variations(design, RIFFS, Math.random, c))))
  }, [key, riffs, baseText]) // eslint-disable-line react-hooks/exhaustive-deps

  // Emblems and coats of arms on the tiles load on demand; redraw as they arrive.
  useEffect(() => {
    if (!riffs) return
    let live = true
    const bump = () => { if (live) setTick(t => t + 1) }
    const need = [design, ...riffs.map(r => r.design)].filter(d => d.overlays.some(o => o.kind === "emblem" || o.kind === "arms" || o.kind === "piece"))
    if (need.length) Promise.all(need.map(d => ensureEmblems(d, bump))).then(bump)
    return () => { live = false }
  }, [riffs, design])

  const more = () => {
    const c = measure(key)
    if (!c) return
    setNote("")
    setWalls(m => keep(new Map(m).set(key, variations(design, RIFFS, Math.random, c))))
  }
  const reroll = (i: number) => {
    const c = measure(key)
    if (!riffs || !c) return
    const next = rerollRiff(design, riffs, i, Math.random, c)
    if (!next) { setNote("That's every idea of that kind for this flag. Try More ideas."); return }
    setNote("")
    setWalls(m => keep(new Map(m).set(key, riffs.map((r, j) => (j === i ? next : r)))))
  }
  const pick = (i: number) => {
    const r = riffs?.[i]
    if (!r) return
    setNote("")
    setDepth(n => n + 1)
    onPick(r.design)
  }
  const undoable = depth > 0 && canUndo
  const undo = () => {
    if (!undoable) return
    setNote("")
    setDepth(n => n - 1)
    onUndo()
  }
  const undoRef = useRef(undo)
  undoRef.current = undo

  // Focus moves in; Escape closes; Tab stays inside; Ctrl+Z (Cmd+Z) steps back
  // a pick; the studio's own shortcuts wait underneath; the page doesn't scroll behind.
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    headRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation()
      if (e.key === "Escape") { e.preventDefault(); close.current(); return }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); undoRef.current(); return }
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

  // The phone's Back button closes the wall instead of leaving the studio.
  useEffect(() => {
    if (backTimer) { window.clearTimeout(backTimer); backTimer = 0 }
    else if (window.history.state?.globalio !== "studio-ideas") {
      try { window.history.pushState({ globalio: "studio-ideas" }, "") } catch { /* ignore */ }
    }
    const onPop = () => close.current()
    window.addEventListener("popstate", onPop)
    return () => {
      window.removeEventListener("popstate", onPop)
      backTimer = window.setTimeout(() => {
        backTimer = 0
        if (window.history.state?.globalio === "studio-ideas") window.history.back()
      }, 0)
    }
  }, [])

  // Every tile has the middle flag's shape (squarest 1:1, longest 1:2), so the grid stays even.
  const centreText = textFor(design)
  const centreH = centreText ? baseImage(design, centreText).h : flagHeight(design)
  const frame = Math.max(1, Math.min(2, FLAG_W / centreH))
  const name = design.name.trim() || "your flag"

  const cells = Array.from({ length: 9 }, (_, cell) => {
    if (cell === 4) {
      return (
        <div key={`you|${key}`} className="fv-tile you" role="img" aria-label={`${name}, as it is now`}>
          <span className="fv-frame"><Thumb design={design} text={centreText} uid="fvc" frame={frame} tick={tick} /></span>
          <span className="fv-label"><span>Yours</span></span>
        </div>
      )
    }
    const i = CELLS.indexOf(cell)
    const r = riffs?.[i]
    if (!r) {
      return (
        <div key={`empty${cell}`} className="fv-tile empty" aria-hidden="true">
          <span className="fv-frame"><span className="fv-blank" /></span>
          <span className="fv-label" />
        </div>
      )
    }
    const k = riffKey(r.design)
    return (
      <div key={`${cell}|${k}`} className="fv-tile">
        <button className="fv-pick" onClick={() => pick(i)} aria-label={`Use this idea: ${r.label}`}>
          <span className="fv-frame"><Thumb design={r.design} text={textFor(r.design)} uid={`fv${cell}`} frame={frame} tick={tick} /></span>
          <span className="fv-label" title={r.label}>{r.lines.map(l => <span key={l}>{l}</span>)}</span>
        </button>
        <button className="fv-dice" onClick={() => reroll(i)} aria-label={`Another idea instead of ${r.label}`} title="Another idea"><Dices size={16} /></button>
      </div>
    )
  })

  return createPortal(
    <div ref={rootRef} className="fv-root" role="dialog" aria-modal="true" aria-labelledby="fv-title" aria-describedby="fv-sub"
      style={{ ["--fv-r" as string]: frame.toFixed(4) }}>
      <style>{CSS}</style>
      <div className="fv-in">
        <div className="fv-head">
          <div className="fv-titles">
            <h2 id="fv-title" ref={headRef} tabIndex={-1}>Ideas</h2>
            <p id="fv-sub">Eight takes on your flag. Tap one to use it, then keep going from there.</p>
          </div>
          <button className="fv-x" onClick={() => close.current()} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="fv-grid" aria-busy={!riffs}>
          {cells}
        </div>
        {!riffs && <p className="fv-note" role="status">{baseText ? "Finding ideas…" : "Your flag is still loading…"}</p>}
        {note && <p className="fv-note" role="status">{note}</p>}
        <div className="fv-actions">
          <button className="fv-secondary" onClick={undo} disabled={!undoable}><Undo2 size={16} /> Undo</button>
          <button className="fv-primary" onClick={more} disabled={!riffs}><Dices size={16} /> More ideas</button>
          <button className="fv-secondary" onClick={() => close.current()}><Check size={16} /> Done</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

// Three tiles across fit a 375px phone; on a big screen the grid grows until
// three rows of flags, their labels and the buttons fill the window's height.
const CSS = `
.fv-root { position: fixed; inset: 0; z-index: 80; background: ${T.bg}; color: ${T.text}; display: flex; overflow-y: auto; overscroll-behavior: contain;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px); }
.fv-in { flex: 1 0 auto; min-width: 0; width: 100%; max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; padding: 12px 16px 16px; box-sizing: border-box;
  --fv-w: min(100%, max(320px, calc(var(--fv-r, 1.5) * (100vh - 346px) + 58px))); }
@supports (height: 100svh) { .fv-in { --fv-w: min(100%, max(320px, calc(var(--fv-r, 1.5) * (100svh - 346px) + 58px))); } }
/* One width for the title, the grid and the buttons, so their edges line up. */
.fv-in > * { width: var(--fv-w); align-self: center; box-sizing: border-box; }
.fv-head { display: flex; align-items: flex-start; gap: 12px; }
.fv-titles { flex: 1; min-width: 0; display: grid; gap: 4px; }
.fv-head h2 { margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; color: ${T.text}; outline: none; line-height: 44px; height: 44px; }
.fv-head p { margin: 0; font-size: 13px; line-height: 1.4; color: ${T.muted}; }
.fv-x { flex: none; width: 44px; height: 44px; display: grid; place-items: center; padding: 0; border-radius: 10px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; cursor: pointer; }
.fv-x:hover { border-color: ${T.lineHi}; }
.fv-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
@media (max-width: 480px) { .fv-grid { gap: 6px; } }
.fv-tile { position: relative; display: grid; grid-template-rows: auto 44px; min-width: 0; border-radius: 10px; border: 1px solid ${T.line}; background: ${T.surface}; }
.fv-tile.you { border: 2px solid ${T.text}; margin: -1px; }
.fv-tile.empty { border-style: dashed; background: transparent; }
.fv-pick { display: grid; grid-template-rows: auto 44px; grid-row: 1 / -1; width: 100%; min-width: 0; padding: 0; border: 0; border-radius: 10px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.fv-tile:has(.fv-pick:hover) { border-color: ${T.lineHi}; }
.fv-tile:has(.fv-pick:active) { border-color: ${T.text}; }
.fv-frame { position: relative; display: block; aspect-ratio: var(--fv-r, 1.5); margin: 6px 6px 0; min-width: 0; }
/* At its own shape inside the frame, centred. */
.fv-flag { position: absolute; inset: 0; margin: auto; display: block; box-shadow: 0 0 0 1px ${tint(T.text, 0.12)}; background: ${T.surfaceHi}; animation: fvIn .18s ease-out; }
.fv-blank { position: absolute; inset: 0; display: block; border-radius: 4px; background: ${tint(T.text, 0.06)}; }
/* One line on a big tile; a long one ends in an ellipsis (the whole label is its title). */
.fv-label { display: block; align-self: center; min-width: 0; padding: 0 44px 0 8px; font-size: 13px; font-weight: 600; line-height: 1.25; color: ${T.muted};
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fv-label > span + span { margin-left: .3em; }
.fv-tile.you .fv-label { padding-right: 8px; color: ${T.text}; font-weight: 700; }
/* A phone's tiles are about 110px across: two short lines, a little smaller, so most labels fit whole. */
@media (max-width: 480px) {
  .fv-label { display: grid; font-size: 11px; padding-left: 6px; }
  .fv-label > span { overflow: hidden; text-overflow: ellipsis; }
  .fv-label > span + span { margin-left: 0; }
  .fv-tile.you .fv-label { font-size: 13px; }
}
.fv-dice { position: absolute; right: 0; bottom: 0; width: 44px; height: 44px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 10px; background: transparent; color: ${T.muted}; cursor: pointer; touch-action: manipulation; }
.fv-dice:hover { color: ${T.text}; }
/* The smallest phones (tiles about 90px across): the dice moves up onto the picture's corner, a
   small solid badge, so the label has the tile's whole width and "Azerbaijan's colours" fits. */
@media (max-width: 360px) {
  .fv-label { padding-right: 6px; }
  .fv-dice { top: 0; bottom: auto; }
  .fv-dice svg { box-sizing: content-box; padding: 4px; border-radius: 999px; background: ${T.surface}; box-shadow: 0 0 0 1px ${T.line}; }
}
.fv-note { margin: 0; font-size: 13px; color: ${T.muted}; text-align: center; }
.fv-actions { display: flex; gap: 8px; }
/* More ideas gets the most room: it's the one tapped over and over. */
.fv-actions button { flex: 1 1 0; min-width: 0; }
.fv-actions .fv-primary { flex-grow: 1.5; }
.fv-actions svg { flex: none; }
.fv-primary, .fv-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 12px; border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap; }
.fv-primary { background: ${ACCENT.play}; border: 1px solid ${ACCENT.play}; color: ${T.onAccent}; }
.fv-secondary { background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; }
.fv-secondary:hover:not(:disabled) { border-color: ${T.lineHi}; }
.fv-primary:disabled, .fv-secondary:disabled { opacity: .45; cursor: default; }
.fv-x:focus-visible, .fv-pick:focus-visible, .fv-dice:focus-visible, .fv-primary:focus-visible, .fv-secondary:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
@keyframes fvIn { from { opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .fv-flag { animation: none; } }
@media (max-width: 360px) { .fv-actions button { padding: 0 8px; font-size: 13px; } .fv-actions svg { display: none; } }
`
