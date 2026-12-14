// A country's enamel pin, in live 3D where the phone can draw it
// (src/pins/view.ts, loaded only when first needed), else its baked picture.
// Flag Gacha's reveal ("reveal": the pull's spin and landing) and its pin
// sheet ("view": drag to turn it).
import { useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { T, ACCENT, tint } from "../ui/tokens"
import FlagImage from "./FlagImage"

type ViewModule = typeof import("../pins/view")
let viewModule: Promise<ViewModule> | null = null
/** Start loading the 3D code (Flag Gacha calls this when it opens). */
export function preloadPins(): Promise<ViewModule> {
  if (!viewModule) {
    viewModule = import("../pins/view")
    viewModule.catch(() => { viewModule = null })
  }
  return viewModule
}

const BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
/** A pin's baked picture. */
export const pinThumb = (code: string) => `${BASE}pins/${code.toLowerCase()}.webp`

/** The baked picture, or the flag itself if that's missing. */
export function PinPicture({ code, style }: { code: string; style?: CSSProperties }) {
  const [bad, setBad] = useState(false)
  useEffect(() => { setBad(false) }, [code])
  const s: CSSProperties = { width: "100%", height: "100%", objectFit: "contain", display: "block", ...style }
  if (bad) return <FlagImage code={code} style={{ ...s, objectFit: "cover", borderRadius: 4 }} />
  return <img src={pinThumb(code)} alt="" loading="lazy" decoding="async" draggable={false} style={s} onError={() => setBad(true)} />
}

interface Props {
  code: string
  mode: "reveal" | "view"
  /** The pin has landed (reveal), or is showing (view, or the picture). */
  onLand?: () => void
  /** Bumped by the screen to skip the reveal to its end. */
  skip?: number
  style?: CSSProperties
}

export default function PinStage({ code, mode, onLand, skip = 0, style }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<InstanceType<ViewModule["PinView"]> | null>(null)
  const landed = useRef(onLand)
  landed.current = onLand
  // live: drawing in 3D; flat: the picture (no WebGL, or it failed); wait: loading
  const [state, setState] = useState<"wait" | "live" | "flat">("wait")

  useEffect(() => {
    let live = true
    let done = false
    const land = () => { if (!done) { done = true; landed.current?.() } }
    setState("wait")
    const fallback = () => { if (!live) return; setState("flat"); window.setTimeout(land, mode === "reveal" ? 450 : 0) }
    preloadPins()
      .then(async m => {
        if (!live || !host.current) return
        if (!m.canDraw3D()) { fallback(); return }
        const data = await m.loadPin(code)
        if (!live || !host.current) return
        const v = new m.PinView(host.current, { interactive: true, sway: true })
        view.current = v
        v.setPin(data)
        setState("live")
        if (mode === "reveal") v.reveal(land)
        else land()
      })
      .catch(fallback)
    return () => { live = false; view.current?.dispose(); view.current = null }
  }, [code, mode])

  useEffect(() => { if (skip) view.current?.skip() }, [skip])

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", ...style }}>
      <div ref={host} aria-hidden style={{ position: "absolute", inset: 0 }} />
      {state === "flat" && (
        <div aria-hidden className={mode === "reveal" ? "pin-pop" : undefined} style={{ position: "absolute", inset: "8%" }}>
          <PinPicture code={code} />
        </div>
      )}
      {state === "wait" && (
        // Charging: a soft glow while the pin loads.
        <div aria-hidden className="pin-charge" style={{ position: "absolute", left: "50%", top: "50%", width: 96, height: 96, margin: "-48px 0 0 -48px", borderRadius: "50%",
          background: `radial-gradient(circle, ${tint(T.gold, 0.55)} 0%, ${tint(ACCENT.codex, 0.25)} 45%, transparent 70%)` }} />
      )}
    </div>
  )
}

/** The pin stage's own animations: the charging glow and the picture's pop. */
export const PIN_CSS = `
@keyframes pinCharge { 0%, 100% { transform: scale(0.85); opacity: 0.6; } 50% { transform: scale(1.1); opacity: 1; } }
@keyframes pinPop { 0% { transform: scale(0.4) rotate(-8deg); opacity: 0; } 70% { transform: scale(1.06) rotate(1deg); opacity: 1; } 100% { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: no-preference) {
  .pin-charge { animation: pinCharge 0.9s ease-in-out infinite; }
  .pin-pop { animation: pinPop 0.45s cubic-bezier(0.2, 0.8, 0.3, 1.2) both; }
}
`
