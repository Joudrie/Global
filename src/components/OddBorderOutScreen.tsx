import { useState } from "react"
import { FLAGS } from "../data/flags"
import { neighborsOf, countriesWithBorders, bordersAtAll } from "../data/borders"
import { T, ACCENT, FONT, ink } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, PrimaryButton, SecondaryButton, AnswerMark, answerTone } from "./gameUi"
import type { Verdict } from "./gameUi"
import { t } from "../i18n"
import { tr } from "../i18n/react"
import { nameOf } from "../i18n/places"
import { nameIn } from "../i18n/countryCase"
import type { Case } from "../i18n/countryCase"

interface Props { onBack: () => void }

const ROUNDS = 6
const shuffle = <X,>(a: X[]): X[] => [...a].sort(() => Math.random() - 0.5)
const NAME = (code: string) => { const f = FLAGS.find(x => x.code === code); return f ? nameOf(f) : code }
const IN = (code: string, kase: Case, start = false) => nameIn(code, FLAGS.find(x => x.code === code)?.name ?? code, kase, start)
const REGION = (code: string) => FLAGS.find(f => f.code === code)?.region

// Targets with at least 3 neighbours so we can show 3 real borders + 1 impostor.
const TARGETS = countriesWithBorders(3)

interface Round { target: string; options: string[]; odd: string }
function buildRounds(): Round[] {
  return shuffle(TARGETS).slice(0, ROUNDS).map(target => {
    const ns = neighborsOf(target)
    const three = shuffle(ns).slice(0, 3)
    // impostor: not the target and no border of any kind, so never the UK for
    // Spain (Gibraltar) or the Netherlands for France (Saint Martin); prefer
    // same region to be sneaky
    const apart = (c: string) => c !== target && !bordersAtAll(target, c)
    const sameRegion = FLAGS.filter(f => apart(f.code) && REGION(f.code) === REGION(target))
    const pool = sameRegion.length ? sameRegion : FLAGS.filter(f => apart(f.code))
    const odd = shuffle(pool)[0].code
    return { target, options: shuffle([...three, odd]), odd }
  })
}

function OddBorderGame({ onBack, onReplay }: Props & { onReplay: () => void }) {
  const [rounds] = useState(buildRounds)
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [scores, setScores] = useState<boolean[]>([])
  const [done, setDone] = useState(false)

  const round = rounds[idx]
  const answered = picked !== null

  const choose = (code: string) => {
    if (answered) return
    setPicked(code)
    setScores(s => [...s, code === round.odd])
  }
  const next = () => {
    if (idx + 1 >= rounds.length) { setDone(true); return }
    setIdx(i => i + 1); setPicked(null)
  }

  if (done) {
    const correct = scores.filter(Boolean).length
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
        <ScreenHeader title={t("Odd Border Out")} subtitle={t("Round complete")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ResultCard share={{ score: correct, total: ROUNDS, rounds: scores }}>
            <ResultHeader icon="oddborder" accent={ACCENT.learn}
              title={t("{n} of {total} impostors spotted", { n: correct, total: ROUNDS })}
              score={t("Countries that don't share the border")} />
          </ResultCard>
          <PrimaryButton onClick={onReplay} accent={ACCENT.learn}>{t("Play again")}</PrimaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <ScreenHeader title={t("Odd Border Out")} subtitle={t("Spot the non-neighbour")} onBack={onBack}
        right={<HeaderStat accent={ACCENT.learn}>{idx + 1} / {ROUNDS}</HeaderStat>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "12px 18px 22px", gap: 14, alignItems: "center" }}>
        <p style={{ textAlign: "center", color: T.muted, fontSize: 13 }}>{tr("Which one does {not} border", { not: <b style={{ color: T.text }}>{t("NOT")}</b> })}</p>
        <div className="geo-display" style={{ fontWeight: 700, fontSize: 26, color: ACCENT.learn, marginTop: -8, textAlign: "center" }}>{t("{country}?", { country: IN(round.target, "acc") })}</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, width: "100%", maxWidth: 360, marginTop: 4 }}>
          {round.options.map(code => {
            const isOdd = code === round.odd
            const isPick = picked === code
            // Green for the impostor, red for a wrong pick, as in the other
            // quizzes: readable colours, a check or a cross, words (gameUi).
            const verdict: Verdict | null = !answered ? null : isOdd ? "right" : isPick ? "wrong" : null
            const border = verdict ? `2.5px solid ${answerTone(verdict).border}` : `1.5px solid ${T.line}`
            return (
              <button key={code} onClick={() => choose(code)} disabled={answered} className="geo-tap"
                style={{ borderRadius: 12, overflow: "hidden", border, background: T.surface, padding: 0, position: "relative" }}>
                <div style={{ aspectRatio: "3/2", background: "#fff" }}>
                  <FlagImage code={code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <div style={{ padding: "7px 8px", fontFamily: FONT.display, fontWeight: 600, fontSize: 12.5, color: T.text }}>{NAME(code)}</div>
                <AnswerMark verdict={verdict} badge size={13} style={{ width: 22, height: 22 }} />
              </button>
            )
          })}
        </div>

        {answered && (
          <p role="status" style={{ textAlign: "center", fontSize: 13, fontWeight: 600, color: ink(picked === round.odd ? T.green : T.danger) }}>
            {picked === round.odd
              ? t("✓ Right: {odd} doesn't border {target}", { odd: IN(round.odd, "nom", true), target: IN(round.target, "acc") })
              : t("✗ {picked} borders {target}. The odd one out is {odd}.", { picked: IN(picked!, "nom", true), target: IN(round.target, "acc"), odd: IN(round.odd, "nom") })}
          </p>
        )}
        {answered && (
          <PrimaryButton onClick={next} accent={ACCENT.learn} style={{ marginTop: "auto", maxWidth: 360 }}>
            {idx + 1 >= ROUNDS ? t("See result →") : t("Next →")}
          </PrimaryButton>
        )}
      </div>
    </div>
  )
}

export default function OddBorderOutScreen({ onBack }: Props) {
  const [k, setK] = useState(0)
  return <OddBorderGame key={k} onBack={onBack} onReplay={() => setK(n => n + 1)} />
}
