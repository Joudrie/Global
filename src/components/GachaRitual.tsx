import type { CSSProperties } from "react"
import { useEffect, useState } from "react"
import { t } from "../i18n"
import { pinThumb } from "./PinStage"
import { COUNTRIES, collectedIn, readGacha } from "../utils/gacha"

/* Flag Gacha's card in Today's Daily rituals, in the game's own dress: the
   dark display case its pins sit in, with one pin turning slowly on it (the
   player's newest, else the pin of the day). The turn is CSS 3D on the baked
   pin picture (src/pins/), so Today never loads three.js: a front, a silver
   back and a few silver layers between for the pin's edge, with a steady,
   slow turn all the way round. It stays still
   under prefers-reduced-motion (index.css's .pgr- rules). */

const KEY = "globalio_gacha"
const BASE = import.meta.env.BASE_URL ?? "/"

/** Pins of the day for a player with none yet: well-known flags, wide and odd-shaped. */
const DAILY = ["us", "np", "jp", "br", "ca", "gb", "fr", "de", "it", "mx", "kr", "in", "za", "au", "ch", "ar", "se", "tr", "gr", "ke"]

/** The pin on the card: the newest country pulled, else one a day. */
function cardPin(): string {
  try {
    const have = collectedIn(readGacha(JSON.parse(localStorage.getItem(KEY) ?? "null")), COUNTRIES)
    const last = have[have.length - 1]
    if (last && /^[A-Z]{2}$/i.test(last)) return last.toLowerCase()
  } catch { /* the pin of the day */ }
  const day = Math.floor(Date.now() / 86_400_000)
  return DAILY[day % DAILY.length]
}

const EDGE = [1, 2, 3, 4, 5]

type Shape = { w: number; h: number; shape: [number, number][] }
let shapes: Promise<Record<string, Shape>> | null = null
/** The pins' flat outlines (public/pins/shapes.json), fetched once. */
const loadShapes = () => (shapes ??= fetch(`${BASE}pins/shapes.json`).then(r => r.json()).catch(() => { shapes = null; return {} }))

/** The pin's outline in silver: its back and the layers of its edge. The
 *  picture's own outline won't do, as it shows the pin turned a little, edge
 *  and all (Nepal's would come out doubled). */
function Silver({ s, className, style }: { s: Shape; className: string; style?: CSSProperties }) {
  const pts = s.shape.map(([x, y]) => `${x},${y}`).join(" ")
  return (
    <svg className={className} style={style} viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio="none">
      {/* The back is turned round to face the other way, so its outline is
          drawn flipped: seen from behind, it lines up with the front. */}
      {className === "pgr-back"
        ? <polygon points={pts} transform={`translate(${s.w} 0) scale(-1 1)`} fill="url(#pgr-silver)" />
        : <polygon points={pts} fill="url(#pgr-rim)" />}
    </svg>
  )
}

export default function GachaRitual({ onPlay, line }: { onPlay: () => void; line: string }) {
  const [code, setCode] = useState(cardPin)
  const [ok, setOk] = useState(true)
  const [shape, setShape] = useState<Shape | null>(null)
  useEffect(() => {
    let live = true
    loadShapes().then(all => { if (live) setShape(all[(ok ? code : "us").toUpperCase()] ?? null) })
    return () => { live = false }
  }, [code, ok])
  useEffect(() => {
    const again = () => setCode(cardPin())
    window.addEventListener("focus", again)
    return () => window.removeEventListener("focus", again)
  }, [])
  const src = pinThumb(ok ? code : "us")
  return (
    <button onClick={onPlay} className="pgr-card">
      <span aria-hidden className="pgr-stage">
        <span className="pgr-shadow" />
        <span className="pgr-spin">
          {shape && EDGE.map(z => <Silver key={z} s={shape} className="pgr-edge" style={{ transform: `translateZ(-${z * 0.9}px)` }} />)}
          {shape && <Silver s={shape} className="pgr-back" />}
          <span className="pgr-front" style={{ ["--pin" as string]: `url("${src}")` } as CSSProperties}>
            <img src={src} alt="" draggable={false} onError={() => setOk(false)} />
            <span className="pgr-sheen" />
          </span>
        </span>
      </span>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <defs>
          <radialGradient id="pgr-silver" cx="0.35" cy="0.3" r="0.9">
            <stop offset="0" stopColor="#fbfcfd" /><stop offset="0.45" stopColor="#c3c9d1" /><stop offset="0.8" stopColor="#8b939d" /><stop offset="1" stopColor="#b9bfc7" />
          </radialGradient>
          <linearGradient id="pgr-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9edf2" /><stop offset="0.55" stopColor="#8a929c" /><stop offset="1" stopColor="#c9ced5" />
          </linearGradient>
        </defs>
      </svg>
      <span className="pgr-title geo-display">{t("Flag Gacha")}</span>
      <span className="pgr-sub">{line}</span>
      <span className="pgr-cta">{t("Pull now")} <span aria-hidden>→</span></span>
    </button>
  )
}
