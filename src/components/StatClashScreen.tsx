import { useState } from "react"
import { FLAGS } from "../data/flags"
import { STATS, STAT_CODES } from "../data/countryStats"
import { neighborsOf, neighbourCountRange } from "../data/borders"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { LineIcon } from "./icons"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, ResultStats, PrimaryButton, SecondaryButton, AnswerMark } from "./gameUi"
import { t, msg, lang, locale, num, punct } from "../i18n"
import { nameOf } from "../i18n/places"

interface Props { onBack: () => void }

const BEST_KEY = "globalio_statclash_best"
const loadBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0 } catch { return 0 } }
const saveBest = (n: number) => { try { localStorage.setItem(BEST_KEY, String(n)) } catch { /* ignore */ } }
const NAME = (c: string) => { const f = FLAGS.find(x => x.code === c); return f ? nameOf(f) : c }
const rand = () => STAT_CODES[Math.floor(Math.random() * STAT_CODES.length)]

type Metric = "pop" | "area" | "density" | "borders"
interface Q { metric: Metric; a: string; b: string }
const METRICS: Metric[] = ["pop", "area", "density", "borders"]

// Raw value for a metric. Density (people per km²) is derived from pop & area;
// borders is the land-neighbour count — both give extra question categories
// from data we already have.
const val = (metric: Metric, code: string) => {
  const s = STATS[code]
  if (metric === "density") return (s.pop * 1000) / s.area
  if (metric === "borders") return neighborsOf(code).length
  return s[metric]
}

// A neighbour count is only asked about when nobody could count it another
// way: France meets Brazil in French Guiana, Spain meets Morocco at Ceuta
// (EXTRA_BORDERS), so their counts are left out. (Counting Kosovo or not moves
// a count by one at most, which the gap of 2 below absorbs.)
const clearCount = (code: string) => neighbourCountRange(code)[1] === neighborsOf(code).length

// Only ask when the two values differ comfortably, so there's always a clear
// right answer and rounding can't mislead. Borders are small integers, so they
// get a wider absolute gap instead of a ratio.
function nextQ(): Q {
  for (let i = 0; i < 120; i++) {
    const metric = METRICS[Math.floor(Math.random() * METRICS.length)]
    const a = rand(), b = rand()
    if (a === b) continue
    const va = val(metric, a), vb = val(metric, b)
    const hi = Math.max(va, vb), lo = Math.min(va, vb)
    if (metric === "borders") {
      if (lo >= 1 && hi - lo >= 2 && clearCount(a) && clearCount(b)) return { metric, a, b }
    } else if (lo > 0 && hi / lo >= 1.25) {
      return { metric, a, b }
    }
  }
  return { metric: "pop", a: "CN", b: "TV" }
}

// Numbers as the language writes them ("1,234" / "1.234"); in English as before.
const grouped = (n: number) => (lang() === "en" ? n.toLocaleString() : num(n))
const fmt = (metric: Metric, code: string) => {
  if (metric === "density") return t("{n} /km²", { n: grouped(Math.round(val("density", code))) })
  if (metric === "borders") { const n = neighborsOf(code).length; return t(["{n} land border", "{n} land borders"], { n }) }
  const v = STATS[code][metric]
  if (metric === "pop") {
    if (v < 1) return t("{n} people", { n: grouped(Math.round(v * 1e6)) })
    const m = v % 1 ? v.toFixed(1) : String(v)
    const shown = lang() === "en" ? m : Number(m).toLocaleString(locale(), { useGrouping: false, minimumFractionDigits: m.includes(".") ? 1 : 0 })
    return t("{n} M people", { n: shown })
  }
  const km2 = v * 1000
  return `${grouped(km2 >= 1000 ? Math.round(km2) : km2)} km²`
}

// The question and the result line for each kind of number, as whole sentences.
const QUESTION: Record<Metric, string> = {
  pop: msg("Which has more people?"), area: msg("Which has the bigger area?"),
  borders: msg("Which has more land neighbours?"), density: msg("Which has more people per km²?"),
}
const WINNER: Record<Metric, string> = {
  pop: msg("{country} had more people"), area: msg("{country} had the bigger area"),
  borders: msg("{country} had more neighbours"), density: msg("{country} had higher density"),
}

function StatClashGame({ onBack, onReplay }: Props & { onReplay: () => void }) {
  const [q, setQ] = useState<Q>(nextQ)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(loadBest)
  const [reveal, setReveal] = useState<null | { correct: boolean; pick: string }>(null)

  const winner = val(q.metric, q.a) >= val(q.metric, q.b) ? q.a : q.b

  const choose = (code: string) => {
    if (reveal) return
    const correct = code === winner
    setReveal({ correct, pick: code })
    if (correct) {
      const ns = streak + 1
      setTimeout(() => {
        setStreak(ns)
        if (ns > best) { setBest(ns); saveBest(ns) }
        setQ(nextQ()); setReveal(null)
      }, 900)
    } else {
      if (streak > best) { setBest(streak); saveBest(streak) }
    }
  }

  if (reveal && !reveal.correct) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
        <ScreenHeader title={t("Stat Clash")} subtitle={t("Run over")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ResultCard share={{ score: t("Streak {n}", { n: streak }), details: [t("best {n}", { n: best })] }}>
            <ResultHeader icon="trending-down" accent={ACCENT.play}
              title={t(WINNER[q.metric], { country: NAME(winner) })}
              score={<>{NAME(q.a)}{punct(":")} {fmt(q.metric, q.a)}<br />{NAME(q.b)}{punct(":")} {fmt(q.metric, q.b)}</>} />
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

  const card = (code: string) => {
    const isPick = reveal?.pick === code
    const isWinner = code === winner
    // Constant 2px border + an animated box-shadow ring for the reveal emphasis,
    // so the highlight eases in instead of snapping the border width (reflow).
    let borderColor = T.lineHi
    let ring = "none"
    if (reveal) {
      if (isWinner) { borderColor = ACCENT.codex; ring = `0 0 0 3px ${tint(ACCENT.codex, 0.4)}` }
      else if (isPick) { borderColor = T.warm; ring = `0 0 0 3px ${tint(T.warm, 0.35)}` }
    }
    return (
      <button onClick={() => choose(code)} disabled={!!reveal} className="geo-tap"
        style={{ flex: 1, borderRadius: 14, overflow: "hidden", border: `2px solid ${borderColor}`, boxShadow: ring, background: T.surface, padding: 0, position: "relative", transition: "border-color 0.2s ease, box-shadow 0.2s ease" }}>
        <div style={{ aspectRatio: "3/2", background: "#fff" }}>
          <FlagImage code={code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
        <div style={{ padding: "9px 8px" }}>
          <div className="geo-display" style={{ fontWeight: 700, fontSize: 14, color: T.text }}>{NAME(code)}</div>
          {/* The value's line is always there (empty until the reveal), so the
              cards don't grow and jump up when the numbers appear. */}
          <div className="geo-mono" aria-hidden={!reveal} style={{ fontSize: 11, color: isWinner ? ACCENT.codex : T.muted, marginTop: 2 }}>{reveal ? fmt(q.metric, code) : "\u00a0"}</div>
        </div>
        {/* The bigger one in ochre, a wrong pick in clay, with a check or a cross (gameUi). */}
        {reveal && <AnswerMark verdict={isWinner ? "right" : isPick ? "wrong" : null} hue={isWinner ? ACCENT.codex : T.warm} wash={0} badge size={13} style={{ width: 22, height: 22 }} />}
      </button>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <ScreenHeader title={t("Stat Clash")} subtitle={t("Best {n}", { n: best })} onBack={onBack}
        right={<HeaderStat label={t("Streak")} accent={ACCENT.play}>{streak}</HeaderStat>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 18px 30px", gap: 16 }}>
        <div style={{ textAlign: "center" }}>
          <div className="geo-micro" style={{ fontSize: 11, color: q.metric === "pop" ? ACCENT.learn : ACCENT.codex, display: "inline-flex", alignItems: "center", gap: 6 }}>
            <LineIcon name={q.metric === "pop" ? "users" : q.metric === "area" ? "map" : q.metric === "borders" ? "compass" : "building"} size={14} />
            {q.metric === "pop" ? t("Population") : q.metric === "area" ? t("Area") : q.metric === "borders" ? t("Land borders") : t("Density")}
          </div>
          <div className="geo-display" style={{ fontWeight: 700, fontSize: 21, color: T.text, marginTop: 2 }}>{t(QUESTION[q.metric])}</div>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "stretch" }}>
          {card(q.a)}
          <div style={{ display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 700, color: T.dim, fontSize: 13 }}>{t("vs")}</div>
          {card(q.b)}
        </div>
      </div>
    </div>
  )
}

export default function StatClashScreen({ onBack }: Props) {
  const [k, setK] = useState(0)
  return <StatClashGame key={k} onBack={onBack} onReplay={() => setK(n => n + 1)} />
}
