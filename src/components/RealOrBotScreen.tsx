import { useState, useRef } from "react"
import type { FlagRecord } from "../data/flags"
import { BOT_TOTAL, botFlag, pickRealFlag } from "../data/botFlags"
import { T, ACCENT, tint, ink } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { LineIcon } from "./icons"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, ResultStats, PrimaryButton, SecondaryButton } from "./gameUi"
import { t } from "../i18n"
import { tr } from "../i18n/react"

interface Props { onBack: () => void }

const BEST_KEY = "globalio_realorbot_best"
const loadBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0 } catch { return 0 } }
const saveBest = (n: number) => { try { localStorage.setItem(BEST_KEY, String(n)) } catch { /* ignore */ } }

// A card is either a real country flag or a synthetic "bot" flag.
interface Card { real: boolean; flag?: FlagRecord; botSrc?: string; uid?: number }
// Each card gets its own key, so the next card mounts in place instead of
// sliding back from where the last one left.
let serial = 0

// Cards shown lately, so the same flag doesn't come straight back.
const recent: string[] = []
const RECENT_MAX = 24

// Any of the 1,500 bot flags, drawn only when it comes up (see botFlags.ts).
const randomBot = () => botFlag(Math.floor(Math.random() * BOT_TOTAL))

function drawCard(): Card {
  // 50/50 real or bot, drawn independently so a run can't be predicted — you
  // can hit several real ones in a row. Real flags come from REAL_POOL, which
  // leaves out the coat-of-arms giveaways (see botFlags.ts).
  if (Math.random() < 0.5) return { real: true, flag: pickRealFlag() }
  return { real: false, botSrc: randomBot() }
}

function makeCard(): Card {
  let c = drawCard()
  for (let i = 0; i < 8; i++) {
    const key = c.real ? c.flag!.code : c.botSrc!
    if (!recent.includes(key)) break
    // Redraw within the same side so the 50/50 split stays exact.
    c = c.real ? { real: true, flag: pickRealFlag() } : { real: false, botSrc: randomBot() }
  }
  recent.push(c.real ? c.flag!.code : c.botSrc!)
  if (recent.length > RECENT_MAX) recent.shift()
  return { ...c, uid: ++serial }
}

function RealOrBotGame({ onBack, onReplay }: Props & { onReplay: () => void }) {
  const [card, setCard] = useState<Card>(makeCard)
  const [nextCard, setNextCard] = useState<Card>(makeCard)   // the card waiting underneath
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(loadBest)
  const [over, setOver] = useState<null | { wasReal: boolean }>(null)
  const [exit, setExit] = useState<null | "left" | "right">(null)
  const startX = useRef<number | null>(null)
  const dragging = useRef(false)
  const [dx, setDx] = useState(0)
  const locked = useRef(false)

  // swipe right => "real", swipe left => "bot"
  const answer = (guessReal: boolean) => {
    if (over || locked.current) return
    locked.current = true
    const correct = guessReal === card.real
    setExit(guessReal ? "right" : "left")
    if (correct) {
      const ns = streak + 1
      window.setTimeout(() => {
        setStreak(ns)
        if (ns > best) { setBest(ns); saveBest(ns) }
        // the card that was peeking underneath becomes the active card
        setCard(nextCard); setNextCard(makeCard()); setDx(0); setExit(null); locked.current = false
      }, 240)
    } else {
      window.setTimeout(() => {
        if (streak > best) { setBest(streak); saveBest(streak) }
        setOver({ wasReal: card.real })
      }, 240)
    }
  }

  // The underneath card rises toward full as you drag the top card away.
  const peek = Math.min(Math.abs(dx) / 120, 1)
  const nextFlag = (c: Card) => c.real && c.flag
    ? <FlagImage code={c.flag.code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }} />
    : <img src={c.botSrc} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }} />

  const onDown = (x: number) => { if (over) return; startX.current = x; dragging.current = true }
  const onMove = (x: number) => { if (!dragging.current || startX.current === null) return; setDx(x - startX.current) }
  const onUp = () => {
    if (!dragging.current) return
    dragging.current = false
    if (Math.abs(dx) > 70) answer(dx > 0)
    else setDx(0)
    startX.current = null
  }

  const cardTransform = exit === "right" ? "translateX(120%) rotate(14deg)" : exit === "left" ? "translateX(-120%) rotate(-14deg)"
    : `translateX(${dx}px) rotate(${dx * 0.03}deg)`

  if (over) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg, overflowX: "clip" }}>
        <ScreenHeader title={t("Real or Bot")} subtitle={t("Run over")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ResultCard share={{ score: t("Streak {n}", { n: streak }), details: [t("best {n}", { n: best })] }}>
            <ResultHeader icon={over.wasReal ? "flag" : "bot"} accent={ACCENT.play}
              eyebrow={streak >= 8 ? t("Great run") : streak >= 3 ? t("Nice job") : t("Good try")}
              title={over.wasReal ? t("That one was a real flag") : t("That one was an AI fake")}
              score={over.wasReal ? t("You called a genuine flag a bot.") : t("A fabricated flag slipped past you.")} />
            <ResultStats stats={[
              { label: t("Streak"), value: streak, accent: ACCENT.play },
              { label: t("Best"), value: best, accent: T.amber },
            ]} />
          </ResultCard>
          <PrimaryButton onClick={onReplay} accent={ACCENT.play}>{t("Go again")}</PrimaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, overflowX: "clip" }}>
      <ScreenHeader title={t("Real or Bot")} subtitle={t("Best {n}", { n: best })} onBack={onBack}
        right={<HeaderStat label={t("Streak")} accent={ACCENT.play}>{streak}</HeaderStat>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 24px 20px", position: "relative" }}>
        {/* swipe hints: faint icons that light up, with their word, as the card
            is dragged (a word at a quarter strength couldn't be read anyway);
            the buttons below say the same to a screen reader */}
        <div aria-hidden style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 8px", pointerEvents: "none" }}>
          <div style={{ opacity: dx < -30 ? 1 : 0.25, transition: "opacity 0.15s", textAlign: "center", color: T.warm }}>
            <div style={{ display: "flex", justifyContent: "center" }}><LineIcon name="bot" size={26} /></div><div className="geo-micro" style={{ fontSize: 11, marginTop: 4, opacity: dx < -30 ? 1 : 0 }}>{t("Bot")}</div>
          </div>
          <div style={{ opacity: dx > 30 ? 1 : 0.25, transition: "opacity 0.15s", textAlign: "center", color: ink(ACCENT.learn) }}>
            <div style={{ display: "flex", justifyContent: "center" }}><LineIcon name="check" size={26} /></div><div className="geo-micro" style={{ fontSize: 11, marginTop: 4, opacity: dx > 30 ? 1 : 0 }}>{t("Real")}</div>
          </div>
        </div>

        {/* the flag card — the actual NEXT flag peeks through underneath, rising
            toward full as you swipe the current one away */}
        <div style={{ position: "relative", width: 300, height: 200 }}>
          <div style={{
            position: "absolute", inset: 0, zIndex: 1,
            transform: `translateY(${10 - peek * 10}px) scale(${0.95 + peek * 0.05})`,
            borderRadius: 16, overflow: "hidden", border: `1px solid ${T.lineHi}`, background: "#fff",
            opacity: 0.45 + peek * 0.45,
          }}>
            {nextFlag(nextCard)}
          </div>
          <div key={card.uid}
            onMouseDown={e => onDown(e.clientX)} onMouseMove={e => onMove(e.clientX)} onMouseUp={onUp} onMouseLeave={onUp}
            onTouchStart={e => onDown(e.touches[0].clientX)} onTouchMove={e => onMove(e.touches[0].clientX)} onTouchEnd={onUp}
            style={{
              position: "relative", zIndex: 2,
              width: 300, height: 200, borderRadius: 16, overflow: "hidden", border: `1px solid ${T.lineHi}`,
              boxShadow: "0 14px 34px -16px rgba(31,58,60,0.5)",
              background: "#fff", cursor: "grab", touchAction: "pan-y",
              transform: cardTransform, transition: exit || !dragging.current ? "transform 0.24s ease" : "none",
            }}>
            {card.real && card.flag
              ? <FlagImage code={card.flag.code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }} />
              : <img src={card.botSrc} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }} />}
          </div>
        </div>

        <p style={{ color: T.muted, fontSize: 12, marginTop: 18, textAlign: "center", maxWidth: 280 }}>
          {tr("Swipe {right} if it's a real flag, {left} if it's an AI fake.", {
            right: <b style={{ color: ink(ACCENT.learn) }}>{t("right")}</b>,
            left: <b style={{ color: T.warm }}>{t("left")}</b>,
          })}
        </p>

        {/* tap fallbacks */}
        <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
          <button onClick={() => answer(false)} aria-label={t("AI fake")} className="geo-tap" style={{ width: 64, height: 64, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: tint(T.warm, 0.14), border: `1.5px solid ${tint(T.warm, 0.5)}`, color: T.warm }}><LineIcon name="bot" size={26} /></button>
          <button onClick={() => answer(true)} aria-label={t("Real flag")} className="geo-tap" style={{ width: 64, height: 64, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: tint(ACCENT.learn, 0.14), border: `1.5px solid ${tint(ACCENT.learn, 0.5)}`, color: ACCENT.learn }}><LineIcon name="check" size={26} /></button>
        </div>
      </div>
    </div>
  )
}

export default function RealOrBotScreen({ onBack }: Props) {
  const [k, setK] = useState(0)
  return <RealOrBotGame key={k} onBack={onBack} onReplay={() => setK(n => n + 1)} />
}
