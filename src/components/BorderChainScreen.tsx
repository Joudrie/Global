import { useState, useRef, useMemo } from "react"
import { FLAGS } from "../data/flags"
import { neighborsOf, countriesWithBorders, bfsDistances, shortestPath, extraBorder } from "../data/borders"
import { T, ACCENT } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, ResultStats, PrimaryButton, SecondaryButton, DidYouMean } from "./gameUi"
import { didYouMean, matchNames, pickOnEnter } from "../utils/pickOnEnter"
import type { FlagRecord } from "../data/flags"
import { nameOf } from "../i18n/places"
import { nameIn } from "../i18n/countryCase"
import type { Case } from "../i18n/countryCase"
import { t } from "../i18n"

interface Props { onBack: () => void }

const NAME = (code: string) => { const f = FLAGS.find(x => x.code === code); return f ? nameOf(f) : code }
/** The name as a translated sentence needs it (German: "an die Schweiz"). */
const IN = (code: string, kase: Case, start = false) => nameIn(code, FLAGS.find(x => x.code === code)?.name ?? code, kase, start)
const rand = <X,>(a: X[]): X => a[Math.floor(Math.random() * a.length)]

// Start on a well-connected country (islands are absent from the graph, so they
// can never be chosen as endpoints) and find a target 3–5 land-hops away.
interface Puzzle { start: string; target: string; par: number }
function buildPuzzle(): Puzzle {
  const starters = countriesWithBorders(2)
  for (let i = 0; i < 200; i++) {
    const start = rand(starters)
    const dist = bfsDistances(start)
    const candidates = [...dist.entries()].filter(([, d]) => d >= 3 && d <= 5).map(([c]) => c)
    if (candidates.length) {
      const target = rand(candidates)
      return { start, target, par: dist.get(target)! }
    }
  }
  return { start: "PT", target: "DE", par: shortestPath("PT", "DE")!.length - 1 }
}

function ChainGame({ onBack, onReplay }: Props & { onReplay: () => void }) {
  const [puzzle] = useState(buildPuzzle)
  const [chain, setChain] = useState<string[]>(() => [puzzle.start])
  const used = useMemo(() => new Set(chain), [chain])
  const [input, setInput] = useState("")
  const [showDrop, setShowDrop] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [maybe, setMaybe] = useState<FlagRecord[]>([])
  const [outcome, setOutcome] = useState<null | "win" | "gaveup">(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const current = chain[chain.length - 1]
  const hops = chain.length - 1
  const optimal = useMemo(() => shortestPath(puzzle.start, puzzle.target) ?? [], [puzzle])

  const matches = input.trim().length
    ? matchNames(FLAGS, input, 6)
    : []

  const submit = (code: string) => {
    if (outcome) return
    setInput(""); setShowDrop(false); setErr(null); setMaybe([])
    if (used.has(code)) { setErr(t("{a} is already in your route.", { a: IN(code, "nom", true) })); return }
    // A border only overseas or in disputed land is real, so don't deny it,
    // but routes keep to each country's own territory (EXTRA_BORDERS).
    const via = extraBorder(current, code)
    if (via) { setErr(t("{a} and {b} only meet {via}: routes here skip that border.", { a: IN(code, "nom", true), b: IN(current, "nom"), via: t(via) })); return }
    if (!neighborsOf(current).includes(code)) { setErr(t("{a} doesn't border {b}.", { a: IN(code, "nom", true), b: IN(current, "acc") })); return }
    const next = [...chain, code]
    setChain(next)
    if (code === puzzle.target) setOutcome("win")
    inputRef.current?.focus()
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      const pick = pickOnEnter(matches, input)
      if (pick) submit(pick.code); else if (!matches.length) setMaybe(didYouMean(FLAGS, input))
    }
    if (e.key === "Escape") { setInput(""); setShowDrop(false); setMaybe([]) }
  }

  const Endpoint = ({ code, label, glow }: { code: string; label: string; glow: string }) => (
    <div style={{ textAlign: "center", flex: 1 }}>
      <div className="geo-micro" style={{ fontSize: 11, color: T.dim, marginBottom: 4 }}>{label}</div>
      <div style={{ width: 84, height: 56, margin: "0 auto", borderRadius: 10, overflow: "hidden", border: `2px solid ${glow}` }}>
        <FlagImage code={code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
      <div className="geo-display" style={{ fontWeight: 700, fontSize: 13, color: T.text, marginTop: 5 }}>{NAME(code)}</div>
    </div>
  )

  // ── win / give-up summary ──
  if (outcome) {
    const win = outcome === "win"
    const perfect = win && hops === puzzle.par
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
        <ScreenHeader title={t("Border Path")} subtitle={win ? t("Connected") : t("Gave up")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ResultCard share={{ score: win ? `${hops} ${hops === 1 ? "hop" : "hops"}` : "Gave up", details: [`shortest ${puzzle.par}`] }}>
            <ResultHeader icon={perfect ? "trophy" : win ? "compass" : "x"} accent={win ? ACCENT.learn : T.warm}
              title={win ? (perfect ? t("Perfect route!") : t("Connected!")) : t("Gave up")}
              score={`${NAME(puzzle.start)} → ${NAME(puzzle.target)}`} />
            <ResultStats stats={[
              { label: t("Your hops"), value: win ? hops : "—", accent: ACCENT.learn },
              { label: t("Best route"), value: puzzle.par, accent: T.amber },
            ]} />
            {/* show the optimal route */}
            <div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
                {optimal.map((c, i) => (
                  <div key={c} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {i > 0 && <span style={{ color: T.dim, fontSize: 11 }}>→</span>}
                    <div title={NAME(c)} role="img" aria-label={NAME(c)} style={{ width: 30, height: 20, borderRadius: 3, overflow: "hidden", border: `1px solid ${T.line}` }}>
                      <FlagImage code={c} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="geo-micro" style={{ fontSize: 11, color: T.dim, marginTop: 8, textAlign: "center" }}>{t("The shortest path")}</div>
              {/* The flags alone don't say which countries the route runs through. */}
              <div style={{ fontSize: 12, color: T.muted, marginTop: 4, textAlign: "center", lineHeight: 1.5 }}>{optimal.map(NAME).join(" → ")}</div>
            </div>
          </ResultCard>
          <PrimaryButton onClick={onReplay} accent={ACCENT.learn}>{t("New pair")}</PrimaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <ScreenHeader title={t("Border Path")} subtitle={t("Best route: {n} hops", { n: puzzle.par })} onBack={onBack}
        right={<HeaderStat label={t("Hops")} accent={ACCENT.learn}>{hops}</HeaderStat>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "8px 18px 22px", gap: 14 }}>
        {/* the two endpoints to connect */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 8px", borderRadius: 14, background: T.surface, border: `1px solid ${T.line}` }}>
          <Endpoint code={puzzle.start} label={t("From")} glow={ACCENT.learn} />
          <span style={{ color: T.dim, fontSize: 20 }}>⇢</span>
          <Endpoint code={puzzle.target} label={t("To")} glow={T.amber} />
        </div>

        <div style={{ textAlign: "center", fontSize: 12, color: T.muted }}>
          {t("Hop border-to-border to connect them. Match the best route for a perfect score.")}
        </div>

        {/* chain so far */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", alignItems: "center", paddingBottom: 4 }}>
          {chain.map((c, i) => (
            <div key={c} style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              {i > 0 && <span style={{ color: T.dim }}>→</span>}
              <div title={NAME(c)} role="img" aria-label={NAME(c)} style={{ width: 46, height: 31, borderRadius: 5, overflow: "hidden", border: `1px solid ${i === chain.length - 1 ? ACCENT.learn : T.line}` }}>
                <FlagImage code={c} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
            </div>
          ))}
        </div>

        {/* current */}
        <div style={{ textAlign: "center" }}>
          <div className="geo-micro" style={{ fontSize: 11, color: T.muted, marginBottom: 8 }}>{t("Name a country bordering")}</div>
          <div style={{ width: 160, height: 107, margin: "0 auto", borderRadius: 14, overflow: "hidden", border: `1px solid ${T.lineHi}`, boxShadow: "0 12px 28px -14px rgba(31,58,60,0.45)" }}>
            <FlagImage code={current} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
          <div className="geo-display" style={{ fontWeight: 700, fontSize: 18, color: T.text, marginTop: 8 }}>{NAME(current)}</div>
          {err && <div className="geo-mono" style={{ fontSize: 11, color: T.warm, marginTop: 4 }}>{err}</div>}
        </div>

        <div style={{ position: "relative", marginTop: "auto" }}>
          <input aria-label={t("Type a country")} ref={inputRef} value={input}
            onChange={e => { setInput(e.target.value); setShowDrop(true); setMaybe([]) }} onKeyDown={onKey}
            onFocus={() => setShowDrop(true)} onBlur={() => setTimeout(() => setShowDrop(false), 150)}
            placeholder={t("Borders {country}…", { country: IN(current, "acc") })} autoComplete="off"
            style={{ width: "100%", padding: "13px 14px", borderRadius: 12, fontWeight: 600, fontSize: 16, background: T.surface, border: `1.5px solid ${T.lineHi}`, color: T.text }} />
          {showDrop && matches.length > 0 && (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: "100%", marginBottom: 6, borderRadius: 12, overflow: "hidden", background: T.surface, border: `1px solid ${T.line}`, boxShadow: "0 8px 32px rgba(0,0,0,0.25)", zIndex: 5 }}>
              {matches.map(f => (
                <button key={f.code} onMouseDown={() => submit(f.code)} className="geo-tap"
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, textAlign: "left", padding: "9px 13px", borderBottom: `1px solid ${T.line}`, color: T.text, fontWeight: 600, fontSize: 13.5, background: "transparent" }}>
                  <FlagImage code={f.code} style={{ width: 26, height: 17, objectFit: "cover", borderRadius: 3 }} />
                  {nameOf(f)}
                </button>
              ))}
            </div>
          )}
          <DidYouMean options={maybe} onPick={f => submit(f.code)} accent={ACCENT.learn} />
          <div style={{ display: "flex", justifyContent: "center", gap: 18, marginTop: 8 }}>
            {/* Out of a dead end (Spain → Portugal) without giving up. */}
            {chain.length > 1 && (
              <button onClick={() => { setChain(c => c.slice(0, -1)); setErr(null) }} className="geo-micro geo-tap"
                style={{ fontSize: 11, color: ACCENT.learn, background: "transparent", minHeight: 44 }}>{t("undo last hop")}</button>
            )}
            <button onClick={() => setOutcome("gaveup")} className="geo-micro geo-tap"
              style={{ fontSize: 11, color: T.muted, background: "transparent", minHeight: 44 }}>{t("give up · show the route")}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BorderChainScreen({ onBack }: Props) {
  const [k, setK] = useState(0)
  return <ChainGame key={k} onBack={onBack} onReplay={() => setK(n => n + 1)} />
}
