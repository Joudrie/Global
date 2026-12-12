import { useState, useEffect, useRef } from "react"
import { FLAGS } from "../data/flags"
import { HISTORICAL_FLAGS } from "../data/historicalFlags"
import { T, ACCENT, FONT, ink } from "../ui/tokens"
import { advanceDelay, advanceTimer } from "../utils/autoAdvance"
import type { AdvanceTimer } from "../utils/autoAdvance"
import { LineIcon } from "./icons"
import { ScreenHeader } from "./ui"
import { HeaderStat, PrimaryButton, ResultCard, ResultHeader } from "./gameUi"
import { t } from "../i18n"
import { nameOf } from "../i18n/places"

interface Props { onBack: () => void }

// `code`: a country's, so its name shows in the language in use (historical names stay English).
interface Card { flagUrl: string; name: string; alive: boolean; sub: string; code?: string }

const ALIVE: Card[] = FLAGS.map(f => ({ flagUrl: f.flagUrl, name: f.name, alive: true, sub: f.region, code: f.code }))
// The game asks whether a flag is still flown today, so a
// "dead" card must not show a flag that is still flown. Entries whose era ends
// "present" are alive and never dealt. These are left out too, because the flag
// shown is still in use or looks the same as one that is (the notes in
// historicalFlags.ts say which; scripts/data.test.mjs checks the list):
const MISLEADING = new Set([
  // the first set: identical to a modern flag (Weimar = Germany, Czechoslovakia
  // = Czechia, Kingdom of Libya = Libya), the Order of Malta and Gouda (they
  // exist), and flags flown now (the Wiphala, the Ainu flag, Buganda's)
  "weimar", "smom", "gouda", "inca-wiphala", "czechoslovakia", "kingdom-libya", "ainu", "buganda",
  // still a city or town flag
  "genoa", "florence", "siena", "noli", "duchy-of-ferrara", "free-city-hamburg", "free-city-bremen",
  "free-city-lubeck", "free-city-frankfurt", "free-city-krakow", "duchy-anhalt", "state-of-cartagena",
  "lares", "madawaska",
  // still the flag of a region, state, island or emirate
  "duchy-of-savoy", "county-nice", "county-provence", "duchy-brittany", "duchy-lorraine", "duchy-burgundy",
  "styria", "bavaria", "kingdom-saxony", "electorate-hesse", "kingdom-galicia", "kingdom-navarre",
  "crown-aragon", "principality-catalonia", "kingdom-leon", "kingdom-asturias", "kingdom-majorca",
  "kingdom-valencia", "margraviate-moravia", "scania", "kingdom-england", "kingdom-scotland", "kingdom-mann",
  "republic-geneva", "hawaii", "texas-republic", "california-republic", "acre", "state-of-bolivar",
  "malacca", "dubai-trucial", "abu-dhabi-trucial", "mangareva", "north-solomons", "newfoundland",
  // still flown by a people, a government-in-exile, a movement or a military service
  "south-vietnam", "tibet", "ashanti", "crimean-pr", "pontus", "first-east-turkestan", "south-maluku",
  "belarusian-pr", "patani-pulo", "patriotes-lower-canada", "vermont-republic", "empire-japan",
  "empire-japan-naval", "north-ingria", "olonets-government", "karelian-united-government",
  // still an official national flag, or the same design as one
  "entre-rios", "treinta-y-tres", "grand-duchy-lithuania", "kingdom-bulgaria", "kingdom-romania",
  "first-republic-armenia", "azerbaijan-democratic-republic", "old-swiss-confederacy", "dutch-republic",
  "transjordan", "united-provinces-rio-plata",
  // looks the same as a flag in use today (Turkey, South Korea, the Philippines,
  // Nepal, Finland, Yemen, Guinea, Russia, the Netherlands, Poland, Indonesia
  // and Monaco, Austria, England, Palestine)
  "arab-federation", "ottoman", "ottoman-egypt", "hatay", "korean-empire", "korean-provisional-gov",
  "first-philippine-republic", "kingdom-nepal", "kingdom-finland", "libyan-arab-republic", "kingdom-rwanda",
  "first-slovak-republic", "eastern-rumelia", "duchy-warsaw", "polish-peoples-republic", "kingdom-bohemia",
  "gorizia", "grand-duchy-berg", "courland", "carinthia", "grand-duchy-hesse", "kingdom-tahiti",
  "kingdom-georgia", "republic-of-aras", "yettishar",
])
const DEAD: Card[]  = HISTORICAL_FLAGS.filter(h => !MISLEADING.has(h.id) && !/present/i.test(h.era))
  .map(h => ({ flagUrl: h.flagUrl, name: h.name, alive: false, sub: h.era }))

function nextCard(): Card {
  // ~50/50 alive vs dead
  const pool = Math.random() < 0.5 ? ALIVE : DEAD
  return pool[Math.floor(Math.random() * pool.length)]
}

/** "1380s–1893", "medieval–1658" in the language in use. */
const eraText = (era: string) => era.replace(/medieval/g, () => t("medieval")).replace(/\b(\d{3,4})s\b/g, (_, d: string) => t("{decade}s", { decade: d }))

export default function DeadOrAliveScreen({ onBack }: Props) {
  const [card, setCard] = useState<Card>(nextCard)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem("globalio_doa_best") ?? 0) } catch { return 0 }
  })
  const [reveal, setReveal] = useState<null | { correct: boolean }>(null)
  // The answer on screen right now; cleared the moment the game moves on, so
  // the timer and the Next button can't both move it on.
  const shown = useRef<null | { correct: boolean }>(null)
  // The next flag, drawn and loading while the answer shows.
  const upcoming = useRef<Card | null>(null)
  const timer = useRef<AdvanceTimer | null>(null)
  // A tap meant for Next can land on an answer button as the next flag
  // appears; answers are ignored for a moment after it does.
  const readyAt = useRef(0)

  const guess = (guessAlive: boolean) => {
    if (shown.current || performance.now() < readyAt.current) return
    const correct = guessAlive === card.alive
    shown.current = { correct }
    setReveal({ correct })
    if (correct) {
      const s = streak + 1
      setStreak(s)
      if (s > best) { setBest(s); try { localStorage.setItem("globalio_doa_best", String(s)) } catch { /* ignore */ } }
      const n = nextCard()
      upcoming.current = n
      try { new Image().src = n.flagUrl } catch { /* not a browser */ }
    }
  }

  const cont = () => {
    const was = shown.current
    if (!was) return
    shown.current = null
    timer.current?.cancel()
    if (!was.correct) setStreak(0)
    setCard(upcoming.current ?? nextCard())
    upcoming.current = null
    setReveal(null)
    readyAt.current = performance.now() + 350
  }

  // After an answer, move on by itself (1.2 s after a right one). A wrong
  // answer ends the run, so its result stays. Paused while the tab is hidden;
  // Next skips the wait.
  useEffect(() => {
    if (!reveal) return
    const ms = advanceDelay({ correct: reveal.correct, ended: !reveal.correct })
    if (ms === null) return
    const t = advanceTimer(cont, ms)
    timer.current = t
    const onVisibility = () => (document.hidden ? t.pause() : t.resume())
    if (document.hidden) t.pause()
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      t.cancel()
      document.removeEventListener("visibilitychange", onVisibility)
      if (timer.current === t) timer.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal])

  const border = reveal ? (card.alive ? T.green : T.warm) : T.lineHi

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <ScreenHeader title={t("Dead or Alive")} subtitle={t("Best {n}", { n: best })} onBack={onBack}
        right={<HeaderStat label={t("Streak")} accent={ACCENT.play}>{streak}</HeaderStat>} />

      <div className="flex-1 flex flex-col items-center justify-center px-5 gap-5">
        <p style={{ fontSize: 13, color: T.muted }}>{t("Is this flag still flown today?")}</p>

        <div className="transition-[border-color] duration-200 motion-reduce:transition-none" style={{
          width: 300, maxWidth: "100%", aspectRatio: "3 / 2", borderRadius: 14, overflow: "hidden",
          border: `2.5px solid ${border}`, background: "#fff", position: "relative",
        }}>
          <img src={card.flagUrl} alt={t("mystery flag")}
            style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
            onError={e => { (e.target as HTMLImageElement).style.opacity = "0.15" }} />
          {reveal && (
            <div className="carto-slide-up" data-reveal style={{
              position: "absolute", bottom: 0, left: 0, right: 0,
              background: T.text, padding: "8px 12px", textAlign: "center",
            }}>
              <div style={{ color: "#fff", fontWeight: 800 }}>{card.code ? nameOf({ code: card.code, name: card.name }) : card.name}</div>
              {/* the accent lightened so it reads on the dark band */}
              <div style={{ color: `color-mix(in srgb, ${card.alive ? T.green : T.warm} 45%, #fff)`, fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                {card.alive
                  ? <><LineIcon name="check" size={13} strokeWidth={2} /> {t("Still flying today")}</>
                  : <><LineIcon name="skull" size={13} /> {t("Vanished · {era}", { era: eraText(card.sub) })}</>}
              </div>
            </div>
          )}
        </div>

        {!reveal ? (
          <div className="flex gap-3 w-full max-w-sm">
            <button onClick={() => guess(false)} className="geo-tap flex-1 py-4 rounded-xl"
              style={{ background: T.warm, color: T.onAccent, fontFamily: FONT.display, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <LineIcon name="skull" size={18} /> {t("Vanished")}
            </button>
            <button onClick={() => guess(true)} className="geo-tap flex-1 py-4 rounded-xl"
              style={{ background: ink(T.green, T.onAccent), color: T.onAccent, fontFamily: FONT.display, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <LineIcon name="check" size={18} strokeWidth={2} /> {t("Current")}
            </button>
          </div>
        ) : (
          <div className="w-full max-w-sm flex flex-col gap-3">
            {reveal.correct
              ? <div className="geo-display" style={{ fontSize: 17, fontWeight: 700, color: ink(T.green), textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <LineIcon name="check" size={18} strokeWidth={2} /> {t("Correct!")}
                </div>
              : <ResultCard share={{ score: t("Streak {n}", { n: streak }), details: [t("best {n}", { n: best })] }}>
                  <ResultHeader icon="skull" accent={T.warm} eyebrow={t("Run over")}
                    title={t(["You survived {n}", "You survived {n}"], { n: streak })} score={t("Best streak: {n}", { n: best })} />
                </ResultCard>}
            <PrimaryButton onClick={cont} accent={ACCENT.play}>
              {reveal.correct ? t("Next →") : t("Try again")}
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  )
}
