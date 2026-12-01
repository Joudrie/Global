import { useEffect, useRef, useState } from "react"
import { IDENTITY_FLAGS, sameLook } from "../data/identityFlags"
import type { IdentityCategory, IdentityFlag } from "../data/identityFlags"
import { T, ACCENT, tint, ink, over } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, ResultDots, PrimaryButton, SecondaryButton, GameIcon, AnswerMark, answerTone } from "./gameUi"
import type { Verdict } from "./gameUi"
import { LineIcon } from "./icons"
import { t, msg } from "../i18n"

interface Props { onBack: () => void }

const ROUNDS = 6
const A = ACCENT.learn

// One deck per identity category, named and coloured like its section of the
// Codex (Pan-National & Ethnic and Indigenous Peoples sit inside Peoples &
// Cultures there), so a round never mixes types. Each deck has a line icon and
// a palette accent (no rainbow gradients).
type ModeId = "lgbtq" | "separatist" | "civic" | "micronations" | "pannational" | "indigenous" | "signal"
// Entries with no flag (noFlag, or an empty flagUrl) can't be shown — keep them out of every pool.
const inCategory = (c: IdentityCategory) => IDENTITY_FLAGS.filter(f => f.category === c && f.flagUrl && !f.noFlag)
const MODES: { id: ModeId; label: string; icon: string; pool: IdentityFlag[]; accent: string }[] = [
  { id: "lgbtq",        label: msg("Pride & LGBTQ+"),          icon: "heart",   pool: inCategory("Pride & LGBTQ+"),          accent: T.violet },
  { id: "separatist",   label: msg("Separatist & Autonomous"), icon: "pin",     pool: inCategory("Separatist & Autonomous"), accent: T.gold },
  { id: "civic",        label: msg("Civic & Ideological"),     icon: "vote",    pool: inCategory("Civic & Ideological"),     accent: T.chartreuse },
  { id: "micronations", label: msg("Micronations"),            icon: "crown",   pool: inCategory("Micronations"),            accent: T.green },
  { id: "pannational",  label: msg("Pan-National & Ethnic"),   icon: "users",   pool: inCategory("Pan-National & Ethnic"),   accent: T.warm },
  { id: "indigenous",   label: msg("Indigenous Peoples"),      icon: "feather", pool: inCategory("Indigenous Peoples"),      accent: T.amber },
  { id: "signal",       label: msg("Signal & Maritime Flags"), icon: "anchor",  pool: inCategory("Maritime & Signal"),       accent: A },
]

function pickChoices(target: IdentityFlag, pool: IdentityFlag[]): IdentityFlag[] {
  // A flag that looks the same as the target's is never offered as a wrong answer.
  const fair = (f: IdentityFlag) => f.id !== target.id && !sameLook(f.id, target.id)
  const sameCat = pool.filter(f => fair(f) && f.category === target.category)
  const shuffled = [...sameCat].sort(() => Math.random() - 0.5)
  const distractors = shuffled.slice(0, 3)
  if (distractors.length < 3) {
    const extra = pool
      .filter(f => fair(f) && !distractors.some(d => d.id === f.id))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3 - distractors.length)
    distractors.push(...extra)
  }
  return [target, ...distractors].sort(() => Math.random() - 0.5)
}

interface Round { target: IdentityFlag; choices: IdentityFlag[] }

function buildRounds(pool: IdentityFlag[]): Round[] {
  return [...pool].sort(() => Math.random() - 0.5)
    .slice(0, ROUNDS)
    .map(target => ({ target, choices: pickChoices(target, pool) }))
}

function FlagImg({ src, alt }: { src: string; alt: string }) {
  return (
    <div style={{ width: 300, height: 200, borderRadius: 12, overflow: "hidden", border: `2px solid ${tint(A, 0.3)}`, position: "relative", background: T.surfaceHi }}>
      <img src={src} alt={alt}
        style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", padding: 8 }}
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

export default function IdentityFlagScreen({ onBack }: Props) {
  const [mode, setMode] = useState<ModeId | null>(null)
  const [rounds, setRounds] = useState<Round[]>([])
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [scores, setScores] = useState<{ correct: boolean }[]>([])
  const [done, setDone] = useState(false)

  // On a phone the answer note and Next land below the fold: bring them up.
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (selected === null) return
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    endRef.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" })
  }, [selected, idx])

  const startMode = (m: ModeId) => {
    const pool = MODES.find(x => x.id === m)!.pool
    setMode(m)
    setRounds(buildRounds(pool))
    setIdx(0); setSelected(null); setScores([]); setDone(false)
  }

  const activeMode = MODES.find(m => m.id === mode)

  // ── Mode picker ─────────────────────────────────────────────────────────────
  if (!mode) {
    return (
      <div className="min-h-screen flex flex-col"
        style={{ background: T.bg, color: T.text }}>
        <ScreenHeader title={t("Identity Flags")} onBack={onBack} />
        <div className="flex-1 flex flex-col items-center justify-center px-5 pb-8 gap-3">
          <p className="text-sm text-center mb-1" style={{ color: T.muted, maxWidth: 320 }}>
            {t("Pick a deck. Each one matches a section of the Codex.")}
          </p>
          {MODES.map(m => (
            <button key={m.id} onClick={() => startMode(m.id)}
              className="geo-tap carto-card w-full max-w-sm rounded-2xl text-left"
              style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, ["--wash" as string]: tint(m.accent, 0.4) }}>
              <span style={{ width: 40, height: 40, borderRadius: 999, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: tint(m.accent, 0.14), border: `1px solid ${tint(m.accent, 0.3)}` }}>
                <GameIcon name={m.icon} size={20} color={m.accent} />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="geo-display" style={{ display: "block", fontWeight: 700, fontSize: 17, color: T.text }}>{t(m.label)}</span>
                <span style={{ display: "block", fontSize: 12, color: T.muted, marginTop: 2 }}>{t(["{n} flag", "{n} flags"], { n: m.pool.length })}</span>
              </span>
              <span style={{ color: m.accent, fontSize: 18 }}>→</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  const round = rounds[idx]
  const answered = selected !== null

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
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
        <ScreenHeader title={t(activeMode?.label ?? "Identity Flags")} subtitle={t("Results")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8 flex flex-col gap-3">
          <ResultCard share={{ score: correct, total: ROUNDS, details: [activeMode?.label], rounds: scores.map(s => s.correct) }}>
            <ResultHeader icon={activeMode?.icon ?? "flag"} accent={activeMode?.accent ?? A}
              title={t("{n} of {total} identified", { n: correct, total: ROUNDS })}
              score={correct >= ROUNDS * 0.8 ? t("You know your identity flags.") : t("Each round adds a few more to your memory.")} />
            <ResultDots results={scores.map(s => s.correct)} />
          </ResultCard>
          <PrimaryButton onClick={() => startMode(mode)} accent={activeMode?.accent ?? A}>{t("Play again")}</PrimaryButton>
          <SecondaryButton onClick={() => setMode(null)}>{t("Change deck")}</SecondaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col"
      style={{ background: T.bg, color: T.text }}>

      <ScreenHeader title={t(activeMode?.label ?? "Identity Flag")} subtitle={t("{n} correct so far", { n: scores.filter(s => s.correct).length })} onBack={onBack}
        right={<HeaderStat accent={activeMode?.accent ?? A}>{idx + 1} / {ROUNDS}</HeaderStat>} />

      <div className="mx-5 h-1.5 rounded-full overflow-hidden mb-4" style={{ background: T.line }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${(scores.length / ROUNDS) * 100}%`, background: activeMode?.accent ?? A }} />
      </div>

      <div className="flex flex-col items-center px-5 gap-4">
        <div className="px-3 py-1 rounded-full text-xs font-bold"
          style={{ background: tint(A, 0.13), color: ink(A, over(A, 0.13)), border: `1px solid ${tint(A, 0.3)}` }}>
          {t(round.target.category)}
        </div>

        <FlagImg src={round.target.flagUrl} alt={t("mystery identity flag")} />

        <div className="grid grid-cols-1 gap-2.5 w-full max-w-sm">
          {round.choices.map(f => {
            const isTarget = f.id === round.target.id
            const isChosen = selected === f.id
            // Marked once answered: a readable border, a check or a cross, words (gameUi).
            const verdict: Verdict | null = !answered ? null : isTarget ? "right" : isChosen ? "wrong" : null
            const border = verdict ? `2px solid ${answerTone(verdict).border}` : `1.5px solid ${T.line}`
            return (
              <button key={f.id} onClick={() => handlePick(f.id)}
                disabled={answered}
                className="py-3 px-4 rounded-xl font-semibold text-sm transition-all active:scale-95"
                style={{ background: T.surface, border, color: T.text, textAlign: "left" }}>
                {f.name}
                <span style={{ float: "right", display: "inline-flex", marginTop: 1 }}><AnswerMark verdict={verdict} /></span>
              </button>
            )
          })}
        </div>

        {answered && (
          <>
            <div className="w-full max-w-sm px-4 py-3 rounded-xl"
              style={{ background: T.surface, border: `1px solid ${tint(selected === round.target.id ? T.green : T.danger, 0.35)}` }}>
              <p className="text-sm font-bold mb-1" style={{ color: ink(selected === round.target.id ? T.green : T.danger, T.surface) }}>
                {selected === round.target.id ? "✓ " : "✗ "}{round.target.name}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: T.muted, lineHeight: 1.6 }}>{round.target.note}</p>
            </div>
            <PrimaryButton onClick={handleNext} accent={activeMode?.accent ?? A} style={{ maxWidth: 384 }}>
              {idx + 1 >= ROUNDS ? t("See results →") : t("Next →")}
            </PrimaryButton>
            <div ref={endRef} aria-hidden />
          </>
        )}
      </div>
    </div>
  )
}
