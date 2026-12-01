import { useEffect, useRef, useState } from "react"
import { HISTORICAL_FLAGS, sameLook } from "../data/historicalFlags"
import type { HistoricalEntity, HistoricalRegion } from "../data/historicalFlags"
import { T, ACCENT, tint, ink, over } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, ResultDots, PrimaryButton, SecondaryButton, AnswerMark, answerTone } from "./gameUi"
import type { Verdict } from "./gameUi"
import { LineIcon } from "./icons"
import { t, num } from "../i18n"

interface Props { onBack: () => void; region?: HistoricalRegion }

const ROUNDS = 6
const PTS = 1000
const A = ACCENT.learn

function pickChoices(target: HistoricalEntity): HistoricalEntity[] {
  // A flag that looks the same as the target's is never offered as a wrong answer.
  const fair = (h: HistoricalEntity) => h.id !== target.id && !sameLook(h.id, target.id)
  const sameRegion = HISTORICAL_FLAGS.filter(h => fair(h) && h.region === target.region)
  const shuffled = [...sameRegion].sort(() => Math.random() - 0.5)
  const distractors = shuffled.slice(0, 3)
  if (distractors.length < 3) {
    const extra = HISTORICAL_FLAGS
      .filter(h => fair(h) && !distractors.some(d => d.id === h.id))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3 - distractors.length)
    distractors.push(...extra)
  }
  return [target, ...distractors].sort(() => Math.random() - 0.5)
}

interface Round { target: HistoricalEntity; choices: HistoricalEntity[] }

function buildRounds(region?: HistoricalRegion): Round[] {
  const pool = region ? HISTORICAL_FLAGS.filter(h => h.region === region) : HISTORICAL_FLAGS
  const usePool = pool.length >= 4 ? pool : HISTORICAL_FLAGS
  return [...usePool].sort(() => Math.random() - 0.5)
    .slice(0, ROUNDS)
    .map(target => ({ target, choices: pickChoices(target) }))
}

function FlagImg({ src, alt }: { src: string; alt: string }) {
  return (
    <div style={{ width: 300, height: 200, borderRadius: 12, overflow: "hidden", border: `2px solid ${tint(A, 0.3)}`, position: "relative", background: T.surfaceHi }}>
      <img src={src} alt={alt}
        style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
        onError={e => {
          const el = e.target as HTMLImageElement
          el.style.display = "none"
          const ph = el.parentElement?.querySelector(".ph") as HTMLElement
          if (ph) ph.style.display = "flex"
        }} />
      <div className="ph" style={{ display: "none", position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}>
        <span style={{ opacity: 0.4, display: "flex" }}><LineIcon name="flag" size={48} color={T.dim} /></span>
      </div>
    </div>
  )
}

function HistoricalFlagScreenGame({ onBack, onReplay, region }: Props & { onReplay: () => void }) {
  const [rounds] = useState(() => buildRounds(region))
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [scores, setScores] = useState<{ correct: boolean }[]>([])
  const [done, setDone] = useState(false)

  const round = rounds[idx]
  const answered = selected !== null

  // On a phone the answer note and Next land below the fold: bring them up.
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!answered) return
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    endRef.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" })
  }, [answered, idx])

  const handlePick = (id: string) => {
    if (answered) return
    setSelected(id)
    setScores(prev => [...prev, { correct: id === round.target.id }])
  }

  const handleNext = () => {
    if (idx + 1 >= rounds.length) { setDone(true); return }
    setIdx(i => i + 1)
    setSelected(null)
  }

  if (done) {
    const correct = scores.filter(s => s.correct).length
    const totalPts = correct * PTS
    const maxPts = ROUNDS * PTS
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
        <ScreenHeader title={t("Historical Flag")} subtitle={t("Results")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8 flex flex-col gap-3">
          <ResultCard share={{ score: correct, total: ROUNDS, points: totalPts, rounds: scores.map(s => s.correct) }}>
            <ResultHeader icon={correct >= ROUNDS * 0.8 ? "crown" : correct >= ROUNDS * 0.5 ? "scroll" : "landmark"} accent={A}
              title={t("{n} of {total} correct", { n: correct, total: ROUNDS })}
              score={t("{points} pts · max {max}", { points: num(totalPts), max: num(maxPts) })} />
            <ResultDots results={scores.map(s => s.correct)} />
          </ResultCard>
          <PrimaryButton onClick={onReplay} accent={A}>{t("Play again")}</PrimaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col"
      style={{ background: T.bg, color: T.text }}>

      <ScreenHeader title={t("Historical Flag")} subtitle={t("{n} correct so far", { n: scores.filter(s => s.correct).length })} onBack={onBack}
        right={<HeaderStat accent={A}>{idx + 1} / {ROUNDS}</HeaderStat>} />

      <div className="mx-5 h-1.5 rounded-full overflow-hidden mb-4" style={{ background: T.line }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${(scores.length / ROUNDS) * 100}%`, background: A }} />
      </div>

      <div className="flex flex-col items-center px-5 gap-4">
        <div className="text-sm font-semibold" style={{ color: ink(A) }}>{t("Which vanished state flew this flag?")}</div>

        <FlagImg src={round.target.flagUrl} alt={t("mystery historical flag")} />

        <div className="grid grid-cols-1 gap-2.5 w-full max-w-sm">
          {round.choices.map(ent => {
            const isTarget = ent.id === round.target.id
            const isChosen = selected === ent.id
            // Marked once answered: a readable border, a check or a cross, words
            // (gameUi). The right answer wears the game's sky.
            const verdict: Verdict | null = !answered ? null : isTarget ? "right" : isChosen ? "wrong" : null
            const border = verdict ? `2px solid ${answerTone(verdict, 0, verdict === "right" ? A : undefined).border}` : `1.5px solid ${T.line}`
            return (
              <button key={ent.id} onClick={() => handlePick(ent.id)}
                disabled={answered}
                className="py-3 px-4 rounded-xl font-semibold text-sm transition-all active:scale-95"
                style={{ background: T.surface, border, color: T.text, textAlign: "left" }}>
                {ent.name}
                <span style={{ float: "right", display: "inline-flex", marginTop: 1 }}><AnswerMark verdict={verdict} hue={verdict === "right" ? A : undefined} /></span>
              </button>
            )
          })}
        </div>

        {answered && (
          <>
            <div className="w-full max-w-sm px-4 py-3 rounded-xl"
              style={{ background: T.surface, border: `1px solid ${tint(selected === round.target.id ? A : T.danger, 0.35)}` }}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-sm font-bold" style={{ color: ink(selected === round.target.id ? A : T.danger, T.surface) }}>
                  {selected === round.target.id ? "✓ " : "✗ "}{round.target.name}
                </p>
                <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{ background: tint(A, 0.13), color: ink(A, over(A, 0.13)), border: `1px solid ${tint(A, 0.3)}`, whiteSpace: "nowrap" }}>
                  {round.target.era}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: T.muted, lineHeight: 1.6 }}>{round.target.note}</p>
            </div>
            <PrimaryButton onClick={handleNext} accent={A} style={{ maxWidth: 384 }}>
              {idx + 1 >= ROUNDS ? t("See results →") : t("Next →")}
            </PrimaryButton>
            <div ref={endRef} aria-hidden />
          </>
        )}
      </div>
    </div>
  )
}

export default function HistoricalFlagScreen({ onBack, region }: Props) {
  const [replayKey, setReplayKey] = useState(0)
  return <HistoricalFlagScreenGame key={replayKey} onBack={onBack} region={region} onReplay={() => setReplayKey(k => k + 1)} />
}
