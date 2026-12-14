import { useEffect, useState } from "react"
import { t } from "../i18n"
import FlagImage from "./FlagImage"
import { readProfile, PROFILE_EVENT } from "../profile/local"
import { DIG_KEY, DIG_PIC_KEY, DIG_QUESTIONS, dayOf, loadDigFonts } from "../dailydig/shared"

/* Daily Dig's card in Today's Daily rituals, in the game's own dress: dark
   grainy earth, a cream hand-lettered tag and the orange button. Its art is
   the game in small: the player's flag in a miner's helmet on the drill,
   with the ground's layers sliding up past it as it digs (the motion stops
   under prefers-reduced-motion; the CSS is index.css's .dgr- rules). Once
   today's dig is done it shows the score instead of the call to dig. */

const read = (key: string): unknown => { try { return JSON.parse(localStorage.getItem(key) ?? "null") } catch { return null } }

/** What the game would dig with: the picture chosen there (a country, or
 *  the player's own image), else the profile's flag, else the browser's
 *  country, else the UK's. A picture of something other than a country
 *  needs the game's question bank to draw; here the profile's flag stands in. */
function digPicture(): { code: string } | { src: string } {
  const saved = read(DIG_PIC_KEY) as { id?: unknown; custom?: unknown } | null
  if (saved?.id === "custom" && typeof saved.custom === "string" && saved.custom.startsWith("data:image/")) return { src: saved.custom }
  if (typeof saved?.id === "string" && /^[A-Z]{2}$/.test(saved.id)) return { code: saved.id.toLowerCase() }
  const pic = readProfile().picture
  if (pic?.kind === "flag") return { code: pic.code.toLowerCase() }
  for (const l of typeof navigator !== "undefined" ? navigator.languages ?? [] : []) {
    const region = l.split("-")[1]
    if (region && /^[A-Za-z]{2}$/.test(region)) return { code: region.toLowerCase() }
  }
  return { code: "gb" }
}

/** Today's points, once all of today's questions are answered. */
function todaysScore(): number | null {
  const saved = read(DIG_KEY) as { day?: unknown; ans?: unknown } | null
  if (!saved || saved.day !== dayOf(new Date()) || !Array.isArray(saved.ans) || saved.ans.length < DIG_QUESTIONS) return null
  return saved.ans.reduce((s: number, a: { p?: unknown }) => s + (typeof a?.p === "number" ? a.p : 0), 0)
}

export default function DailyDigRitual({ onPlay }: { onPlay: () => void }) {
  const [pic, setPic] = useState(digPicture)
  const [score, setScore] = useState(todaysScore)
  useEffect(() => {
    loadDigFonts()
    const again = () => { setPic(digPicture()); setScore(todaysScore()) }
    window.addEventListener(PROFILE_EVENT, again)
    window.addEventListener("focus", again)
    return () => { window.removeEventListener(PROFILE_EVENT, again); window.removeEventListener("focus", again) }
  }, [])
  const done = score !== null
  return (
    <button onClick={onPlay} className="dgr-card">
      <DigArt pic={pic} done={done} />
      <span className="dgr-tag">{t("Daily Dig")}</span>
      <span className="dgr-sub">{t("Rare answers dig deeper")}</span>
      <span className={done ? "dgr-cta done" : "dgr-cta"}>
        {done ? t("Today: {pts} pts", { pts: score }) : <>{t("Start digging")} <span aria-hidden>↓</span></>}
      </span>
    </button>
  )
}

function DigArt({ pic, done }: { pic: { code: string } | { src: string }; done: boolean }) {
  return (
    <span aria-hidden className={done ? "dgr-art done" : "dgr-art"}>
      <span className="dgr-ground" />
      <span className="dgr-core" />
      <span className="dgr-shaft" />
      <span className="dgr-rig">
        <span className="dgr-bit" />
        <span className="dgr-collar" />
        <span className="dgr-head">
          {"src" in pic
            ? <img src={pic.src} alt="" />
            : <FlagImage code={pic.code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
        </span>
        <svg className="dgr-hat" viewBox="0 0 50 30">
          <path d="M-0 26 Q1 1 25 0 Q49 1 50 26 Q25 21 0 26Z" fill="#e8b64a" stroke="#2b1d14" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="8" y="5" width="10" height="3" rx="1.5" fill="rgba(255,250,220,.55)" />
          <circle cx="25" cy="11" r="5.5" fill="#fff6d0" stroke="#2b1d14" strokeWidth="2.2" />
        </svg>
      </span>
      <span className="dgr-dust a" /><span className="dgr-dust b" /><span className="dgr-dust c" />
    </span>
  )
}
