import type { CSSProperties } from "react"
import { useEffect, useState } from "react"
import { t } from "../i18n"
import { pinThumb } from "./PinStage"
import { COUNTRIES, collectedIn, readGacha } from "../utils/gacha"

/* Flag Gacha's card in Today's Daily rituals, in the game's own dress: the
   dark display case its pins sit in, with one pin turning slowly on it (the
   player's newest, else the pin of the day). The turn is CSS 3D on the baked
   pin picture (src/pins/), so Today never loads three.js: a front, a silver
   back and a few silver layers between for the pin's edge, with a sway that
   shows the flag off and then a slow turn all the way round. It stays still
   under prefers-reduced-motion (index.css's .pgr- rules). */

const KEY = "globalio_gacha"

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

export default function GachaRitual({ onPlay, line }: { onPlay: () => void; line: string }) {
  const [code, setCode] = useState(cardPin)
  const [ok, setOk] = useState(true)
  useEffect(() => {
    const again = () => setCode(cardPin())
    window.addEventListener("focus", again)
    return () => window.removeEventListener("focus", again)
  }, [])
  const src = pinThumb(ok ? code : "us")
  const mask = { ["--pin" as string]: `url("${src}")` } as CSSProperties
  return (
    <button onClick={onPlay} className="pgr-card">
      <span aria-hidden className="pgr-stage">
        <span className="pgr-shadow" />
        <span className="pgr-spin">
          {EDGE.map(z => <span key={z} className="pgr-edge" style={{ ...mask, transform: `translateZ(-${z * 0.9}px)` }} />)}
          <span className="pgr-back" style={mask} />
          <span className="pgr-front">
            <img src={src} alt="" draggable={false} onError={() => setOk(false)} />
            <span className="pgr-sheen" style={mask} />
          </span>
        </span>
      </span>
      <span className="pgr-title geo-display">{t("Flag Gacha")}</span>
      <span className="pgr-sub">{line}</span>
      <span className="pgr-cta">{t("Pull now")} <span aria-hidden>→</span></span>
    </button>
  )
}
