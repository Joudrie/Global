import type { CSSProperties } from "react"
import { useEffect, useRef, useState } from "react"
import { t } from "../i18n"
import { pinThumb } from "./PinStage"

/* Flag Gacha's card in Today's Daily rituals, in the game's own dress: the
   night-blue display case its pins sit in, with pins turning slowly on it.

   PinSpinner (here, and large on Flag Gacha's own screen) is two pins back
   to back, turning in CSS 3D on the baked pin pictures (src/pins/), so Today
   never loads three.js. Whichever side is turned away changes to the next
   flag in PINS, so each half turn shows a new pin and the back is never
   blank. The PINS all have the 2:3 shape, so the silver edge between the two
   fits every one. It stays still, one pin, under prefers-reduced-motion
   (index.css's .pgr- rules). */

/** In this order, round and round. All 2:3 (public/pins/shapes.json). */
const PINS = ["jp", "za", "fr", "in", "kr", "it", "tr", "ke", "gr", "cn", "pt", "ua", "es", "co", "cl", "nl"]
/** One full turn, ms: index.css's .pgr-spin animation. */
const TURN = 12000
const EDGE = [1, 2, 3, 4, 5]

/** Which pin each side shows, from the turn's clock: the front changes half
 *  way through its time facing away, and the back likewise. */
function sides(ms: number) {
  const front = Math.floor((ms + TURN / 2) / TURN) * 2
  const back = Math.floor(ms / TURN) * 2 + 1
  return { front: PINS[front % PINS.length], back: PINS[back % PINS.length] }
}

export function PinSpinner({ size }: { size: number }) {
  const spin = useRef<HTMLSpanElement>(null)
  const [s, setS] = useState(() => sides(0))
  useEffect(() => {
    const id = window.setInterval(() => {
      const a = spin.current?.getAnimations?.()[0]
      const ms = typeof a?.currentTime === "number" ? a.currentTime : null
      if (ms == null) return
      const next = sides(ms)
      setS(cur => (cur.front === next.front && cur.back === next.back ? cur : next))
    }, 200)
    return () => window.clearInterval(id)
  }, [])
  // The next two pins, fetched before they're needed.
  useEffect(() => {
    const i = PINS.indexOf(s.back)
    for (const c of [PINS[(i + 1) % PINS.length], PINS[(i + 2) % PINS.length]]) new Image().src = pinThumb(c)
  }, [s.back])
  const face = (code: string): CSSProperties => ({ ["--pin" as string]: `url("${pinThumb(code)}")` })
  return (
    <span aria-hidden className="pgr-stage" style={{ height: size * 1.45, perspective: size * 8 }}>
      <span className="pgr-shadow" style={{ width: size * 1.15, height: size * 0.15, marginLeft: -size * 0.575, bottom: size * 0.09 }} />
      <span ref={spin} className="pgr-spin" style={{ height: size }}>
        {EDGE.map(z => (
          <svg key={z} className="pgr-edge" viewBox="0 0 1021 699" preserveAspectRatio="none" style={{ transform: `translateZ(-${(z * size) / 60}px)` }}>
            <rect width="1021" height="699" rx="30" fill="url(#pgr-rim)" />
          </svg>
        ))}
        <span className="pgr-face pgr-back" style={{ ...face(s.back), transform: `rotateY(180deg) translateZ(${size / 10}px)` }}>
          <img src={pinThumb(s.back)} alt="" draggable={false} />
          <span className="pgr-sheen" />
        </span>
        <span className="pgr-face pgr-front" style={face(s.front)}>
          <img src={pinThumb(s.front)} alt="" draggable={false} />
          <span className="pgr-sheen" />
        </span>
      </span>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="pgr-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9edf2" /><stop offset="0.55" stopColor="#8a929c" /><stop offset="1" stopColor="#c9ced5" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  )
}

export default function GachaRitual({ onPlay, line }: { onPlay: () => void; line: string }) {
  return (
    <button onClick={onPlay} className="pgr-card">
      <PinSpinner size={54} />
      <span className="pgr-title geo-display">{t("Flag Gacha")}</span>
      <span className="pgr-sub">{line}</span>
      <span className="pgr-cta">{t("Pull now")} <span aria-hidden>→</span></span>
    </button>
  )
}
