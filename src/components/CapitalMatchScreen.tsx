import { useState } from "react"
import { CAPITALS } from "../data/capitals"
import type { CapitalRecord } from "../data/capitals"
import { FLAGS } from "../data/flags"
import { OTHER_CAPITALS } from "../data/countryFacts"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, PrimaryButton, SecondaryButton } from "./gameUi"
import { t } from "../i18n"
import { capitalName, countryName } from "../i18n/places"

interface Props { onBack: () => void }

const ROUNDS = 4
const PER = 5
const shuffle = <X,>(a: X[]): X[] => [...a].sort(() => Math.random() - 0.5)
const POOL = CAPITALS.filter(c => FLAGS.some(f => f.code === c.code))

// Two countries never share a round when one claims the other's capital
// (Palestine and Israel's Jerusalem): either match would be right.
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
const claims = (code: string, city: string) =>
  (OTHER_CAPITALS[code] ?? []).some(o => plain(o).includes(plain(city)) || plain(city).includes(plain(o)))
const clash = (a: CapitalRecord, b: CapitalRecord) => claims(a.code, b.capital) || claims(b.code, a.capital)

interface Round { left: CapitalRecord[]; right: CapitalRecord[] }
function buildRounds(): Round[] {
  const picks = shuffle(POOL)
  const rounds: Round[] = []
  for (let i = 0; i < ROUNDS; i++) {
    const set: CapitalRecord[] = []
    while (set.length < PER) {
      const j = picks.findIndex(p => !set.some(s => clash(s, p)))
      set.push(...picks.splice(j, 1))
    }
    rounds.push({ left: set, right: shuffle(set) })
  }
  return rounds
}

function CapitalMatchGame({ onBack, onReplay }: Props & { onReplay: () => void }) {
  const [rounds] = useState(buildRounds)
  const [idx, setIdx] = useState(0)
  const [sel, setSel] = useState<string | null>(null)        // selected flag code
  const [selCap, setSelCap] = useState<string | null>(null)  // or a capital tapped first (its country code)
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [wrong, setWrong] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [done, setDone] = useState(false)

  const round = rounds[idx]

  // Match either way round: flag then capital, or capital then flag. Tapping
  // the selected one again deselects it.
  const tryPair = (flag: string, cap: string) => {
    if (flag === cap) {
      const code = flag
      const next = new Set(matched).add(code)
      setMatched(next); setSel(null); setSelCap(null)
      if (next.size === round.left.length) {
        setTimeout(() => {
          if (idx + 1 >= rounds.length) { setDone(true); return }
          setIdx(i => i + 1); setMatched(new Set()); setSel(null); setSelCap(null)
        }, 350)
      }
    } else {
      if (wrong === cap) return   // a double tap is one mistake
      setWrong(cap); setMistakes(m => m + 1)
      setTimeout(() => setWrong(null), 600)
    }
  }
  const pickFlag = (code: string) => {
    if (matched.has(code)) return
    if (selCap) { tryPair(code, selCap); return }
    setSel(s => (s === code ? null : code))
  }
  const pickCapital = (code: string) => {
    if (matched.has(code)) return
    if (sel) { tryPair(sel, code); return }
    setSelCap(c => (c === code ? null : code))
  }

  if (done) {
    const total = ROUNDS * PER
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
        <ScreenHeader title={t("Capital Match")} subtitle={t("Round complete")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ResultCard share={{ score: t("{n} matched", { n: total }), details: [mistakes === 0 ? t("no mistakes") : t(["{n} mistake", "{n} mistakes"], { n: mistakes })] }}>
            <ResultHeader icon="capitalmatch" accent={ACCENT.learn}
              title={t("All {n} capitals matched", { n: total })}
              score={mistakes === 0 ? t("Flawless, no mistakes.") : t(["{n} mistake", "{n} mistakes"], { n: mistakes })} />
          </ResultCard>
          <PrimaryButton onClick={onReplay} accent={ACCENT.learn}>{t("Play again")}</PrimaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <ScreenHeader title={t("Capital Match")} subtitle={t("Tap a flag and its capital city")} onBack={onBack}
        right={<div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <HeaderStat accent={ACCENT.learn}>{idx + 1} / {ROUNDS}</HeaderStat>
          {/* Space kept from the start, so the first mistake doesn't push the board down.
              Stacked under the round counter, so the title keeps its width on small phones. */}
          <span aria-hidden={mistakes === 0 || undefined} style={{ display: "inline-flex", visibility: mistakes > 0 ? "visible" : "hidden" }}>
            <HeaderStat label={t("Mistakes")} accent={T.danger}>{mistakes}</HeaderStat>
          </span>
        </div>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "8px 16px 22px", gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 10, flex: 1 }}>
          {/* flags */}
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {round.left.map(c => {
              const isMatched = matched.has(c.code)
              const isSel = sel === c.code
              return (
                <button key={c.code} onClick={() => pickFlag(c.code)} aria-pressed={isSel} className="geo-tap"
                  style={{ display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", gap: 6, columnGap: 8, padding: 7, borderRadius: 10, flex: 1,
                    background: isMatched ? tint(ACCENT.learn, 0.12) : T.surface,
                    border: `2px solid ${isMatched ? ACCENT.learn : isSel ? ACCENT.codex : selCap ? tint(ACCENT.codex, 0.5) : T.line}`,
                    opacity: isMatched ? 0.55 : 1, transition: "border-color 0.15s, background 0.15s, opacity 0.2s" }}>
                  <div style={{ width: 58, height: 39, borderRadius: 5, overflow: "hidden", flexShrink: 0, border: `1px solid ${T.line}` }}>
                    <FlagImage code={c.code} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <span style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 12, color: T.text, textAlign: "left", lineHeight: 1.1, minWidth: 0, flex: "1 1 64px", hyphens: "auto" }}>{countryName(c.code, c.country)}</span>
                </button>
              )
            })}
          </div>
          {/* capitals */}
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {round.right.map(c => {
              const isMatched = matched.has(c.code)
              const isWrong = wrong === c.code
              const isSelCap = selCap === c.code
              return (
                <button key={c.code} onClick={() => pickCapital(c.code)} disabled={isMatched} aria-pressed={isSelCap} className={`geo-tap ${isWrong ? "animate-wrong-shake" : ""}`}
                  style={{ display: "flex", alignItems: "center", padding: "8px 12px", borderRadius: 10, flex: 1,
                    background: isMatched ? tint(ACCENT.learn, 0.12) : isWrong ? tint(T.danger, 0.12) : T.surface,
                    border: `2px solid ${isMatched ? ACCENT.learn : isWrong ? T.danger : isSelCap ? ACCENT.codex : sel ? tint(ACCENT.codex, 0.5) : T.line}`,
                    opacity: isMatched ? 0.55 : 1, transition: "border-color 0.15s" }}>
                  <span style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 13, color: T.text, textAlign: "left" }}>{capitalName(c.capital)}</span>
                  {isMatched && <span style={{ marginLeft: "auto", color: ACCENT.learn }}>✓</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CapitalMatchScreen({ onBack }: Props) {
  const [k, setK] = useState(0)
  return <CapitalMatchGame key={k} onBack={onBack} onReplay={() => setK(n => n + 1)} />
}
