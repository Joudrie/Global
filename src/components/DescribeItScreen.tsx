import { useState, useMemo } from "react"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import { FLAG_ATTRIBS, STRIPES_V } from "../data/flagAttribs"
import { T, ACCENT, tint } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, ResultDots, PrimaryButton, SecondaryButton, DidYouMean } from "./gameUi"

import { didYouMean, matchNames, pickOnEnter } from "../utils/pickOnEnter"
import { nameOf } from "../i18n/places"
import { t, num } from "../i18n"

interface Props { onBack: () => void }

const ELIGIBLE = FLAGS.filter(f => FLAG_ATTRIBS[f.code])
const ROUNDS = 5

// Build the descriptive clue lines for a flag (visual only, no name). Every
// line must be true of the flag as drawn (public/flags/<code>.svg), in the
// sense FLAG_ATTRIBS gives it: its colours are the main ones (a colour only
// in a coat of arms isn't listed, so the line says "Main colours"); its
// stripes include bicolours like Poland's and Malta's; its crosses include
// saltires and the Union Jack; its crescents include Iran's stylised ones,
// not only moons.
function describe(f: FlagRecord): string[] {
  const a = FLAG_ATTRIBS[f.code]
  const lines: string[] = []
  if (a.colors.length === 1) lines.push(t("A solid {colour} field.", { colour: t(a.colors[0]) }))
  else lines.push(t("Main colors: {colours}.", { colours: a.colors.map(c => t(c)).join(", ") }))
  if (a.stripes) lines.push(t("It has horizontal stripes."))
  if (STRIPES_V.has(f.code)) lines.push(t("It has vertical stripes."))
  if (a.cross) lines.push(t("There is a cross (upright or diagonal)."))
  if (a.star) lines.push(t("There is at least one star."))
  if (a.crescent) lines.push(t("There is a crescent."))
  if (a.emblem) lines.push(t("It carries a coat of arms or emblem."))
  return lines
}

interface Round { target: FlagRecord; clues: string[] }

// A tip that names the country ("the Bolivian coat of arms", "a map of
// Kosovo", "Chad's is a darker indigo") would hand over the answer, so such
// tips are left out. A name word's stem is enough to catch "Omani", "Fijian".
// The shown tip may be translated (de/facts.ts, es/facts.ts, pt/facts.ts,
// fr/facts.ts, it/facts.ts, pl/facts.ts), so it's checked against the name in
// the language in use too ("spanischen Wappen", "escudo español", "brasão
// espanhol", "armoiries espagnoles", "stemma spagnolo", "herb Hiszpanii":
// a stem catches Polish's cases too). The words that don't tell a country apart are listed in
// English and in each language Globalio speaks.
const NAME_FILLER = new RegExp(`^(${[
  "and|the|of|republic|islands?|saint|north|south|east|west|united|democratic|central|guinea|kingdom|states",
  "und|der|die|das|von|republik|inseln|insel|sankt|nord|süd|ost|west|vereinigte|vereinigtes|demokratische|königreich|staaten",
  "del|las|los|república|islas?|san|santa|santo|norte|sur|este|oeste|unidos?|democrática|central|reino|estados",
  "ilhas?|norte|leste|oeste|unidos?|democrática|central|reino|estados|guiné|nova",
  "îles?|république|saint|sainte|nord|ouest|unis|unie|démocratique|centrale|guinée|royaume|états?|fédération|fédérés|orientale?|pays|nouvelle",
  "isole|isola|repubblica|santa|della|delle|degli|ovest|uniti|democratica|centrale|regno|stati|federati|nuova|paesi",
  "wyspy|wysp|republika|republiki|demokratyczna|północna|południowa|południowy|wschodni|zjednoczone|stany|nowa|gwinea|świętego",
].join("|")})$`, "iu")
// A word's start: no letter before it (\b knows only ASCII: "Ägypten").
function namesCountry(tip: string, name: string): boolean {
  return name.split(/[\s,()'’-]+/).filter(w => w.length > 3 && !NAME_FILLER.test(w))
    .some(w => new RegExp(`(?<!\\p{L})${w.slice(0, Math.max(4, w.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "iu").test(tip))
}

function buildRounds(): Round[] {
  return [...ELIGIBLE].sort(() => Math.random() - 0.5).slice(0, ROUNDS).map(target => {
    const clues = describe(target)
    // region + fun-fact as deeper hints
    clues.push(t("Region: {region}.", { region: t(target.region) }))
    const tip = t(target.distinguishingTip)
    if (target.distinguishingTip && !namesCountry(target.distinguishingTip, target.name) && !namesCountry(tip, nameOf(target))) clues.push(t("Tip: {tip}", { tip }))
    return { target, clues }
  })
}

function DescribeItGame({ onBack, onReplay }: Props & { onReplay: () => void }) {
  const [rounds] = useState(buildRounds)
  const [idx, setIdx] = useState(0)
  const [shown, setShown] = useState(2)         // clue lines revealed
  const [input, setInput] = useState("")
  const [showDrop, setShowDrop] = useState(false)
  const [maybe, setMaybe] = useState<FlagRecord[]>([])
  const [result, setResult] = useState<null | { correct: boolean }>(null)
  const [wrongGuesses, setWrongGuesses] = useState<string[]>([])   // this round's misses, shown so they aren't repeated
  const [scores, setScores] = useState<number[]>([])
  const [done, setDone] = useState(false)

  const round = rounds[idx]

  const matches = useMemo(() => {
    return matchNames(FLAGS.filter(f => !wrongGuesses.includes(f.name)), input, 5)
  }, [input, wrongGuesses])

  const submit = (f: FlagRecord) => {
    if (result) return
    const correct = f.code === round.target.code
    setInput(""); setShowDrop(false); setMaybe([])
    if (correct) {
      const pts = Math.max(100, 600 - (shown - 2) * 100)
      setScores(s => [...s, pts]); setResult({ correct: true })
    } else {
      if (wrongGuesses.includes(f.name)) return   // a repeat costs nothing
      setWrongGuesses(w => [...w, f.name])
      // reveal one more clue; if out of clues, fail the round
      if (shown < round.clues.length) setShown(s => s + 1)
      else { setScores(s => [...s, 0]); setResult({ correct: false }) }
    }
  }

  const next = () => {
    if (idx + 1 >= ROUNDS) { setDone(true); return }
    setIdx(i => i + 1); setShown(2); setInput(""); setResult(null); setWrongGuesses([])
  }

  if (done) {
    const total = scores.reduce((a, b) => a + b, 0)
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
        <ScreenHeader title={t("Describe-It")} subtitle={t("Results")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8 flex flex-col gap-3">
          <ResultCard share={{ score: scores.filter(s => s > 0).length, total: ROUNDS, points: total, rounds: scores.map(s => s > 0) }}>
            <ResultHeader icon="describeit" accent={ACCENT.play}
              title={t("{n} pts", { n: num(total) })}
              score={t("{n} of {total} solved", { n: scores.filter(s => s > 0).length, total: ROUNDS })} />
            <ResultDots results={scores.map(s => s > 0)} />
          </ResultCard>
          <PrimaryButton onClick={onReplay} accent={ACCENT.play}>{t("Play again")}</PrimaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <ScreenHeader title={t("Describe-It")} subtitle={t("Name the flag from its clues")} onBack={onBack}
        right={<HeaderStat accent={ACCENT.play}>{idx + 1} / {ROUNDS}</HeaderStat>} />

      <div className="flex flex-col items-center px-5 gap-4">
        <p className="text-xs text-center" style={{ color: T.muted }}>{t("No image — name the flag from its description. Each wrong guess reveals another clue.")}</p>

        {/* Clue card */}
        <div className="w-full max-w-sm rounded-2xl p-5" style={{ background: T.surface, border: `1px solid ${T.line}` }}>
          {round.clues.slice(0, shown).map((c, i) => (
            <p key={i} className="text-base leading-relaxed" style={{ color: i === 0 ? T.text : T.muted, marginBottom: 8 }}>
              <span style={{ color: ACCENT.play }}>•</span> {c}
            </p>
          ))}
          {!result && shown < round.clues.length && (
            <p className="text-xs mt-1" style={{ color: T.dim }}>{t(["{n} more clue on a wrong guess", "{n} more clues on a wrong guess"], { n: round.clues.length - shown })}</p>
          )}
        </div>

        {result ? (
          <>
            {/* reveal the flag now that the round is over */}
            <div style={{ width: 220, height: 147, borderRadius: 12, overflow: "hidden", border: `2px solid ${result.correct ? T.green : T.danger}`, boxShadow: `0 6px 18px ${tint(T.text, 0.18)}` }}>
              <img src={round.target.flagUrl} alt={nameOf(round.target)}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                onError={e => { (e.target as HTMLImageElement).style.opacity = "0.3" }} />
            </div>
            <div className="w-full max-w-sm px-4 py-3 rounded-xl"
              style={{ background: T.surface, border: `1px solid ${tint(result.correct ? T.green : T.danger, 0.4)}` }}>
              <p className="text-sm font-bold" style={{ color: result.correct ? T.green : T.danger }}>
                {result.correct ? t("✓ {country} — +{n}", { country: nameOf(round.target), n: scores[scores.length - 1] }) : t("✗ It was {country}", { country: nameOf(round.target) })}
              </p>
            </div>
            <PrimaryButton onClick={next} accent={ACCENT.play} style={{ maxWidth: 384 }}>
              {idx + 1 >= ROUNDS ? t("See results →") : t("Next →")}
            </PrimaryButton>
          </>
        ) : (
          <div className="w-full max-w-sm relative">
            {wrongGuesses.length > 0 && (
              <p className="text-xs mb-2" style={{ color: T.danger }}>✗ {wrongGuesses.map(n => { const f = FLAGS.find(x => x.name === n); return f ? nameOf(f) : n }).join(" · ")}</p>
            )}
            <input aria-label={t("Type a country")} value={input} autoFocus autoComplete="off"
              onChange={e => { setInput(e.target.value); setShowDrop(true); setMaybe([]) }}
              onFocus={() => setShowDrop(true)} onBlur={() => setTimeout(() => setShowDrop(false), 150)}
              onKeyDown={e => {
                if (e.key !== "Enter") return
                const pick = pickOnEnter(matches, input)
                if (pick) submit(pick)
                else if (!matches.length) setMaybe(didYouMean(FLAGS, input).filter(f => !wrongGuesses.includes(f.name)))
              }}
              placeholder={t("Type a country name or code…")}
              className="w-full px-4 py-3.5 rounded-xl outline-none font-semibold"
              style={{ background: T.surface, border: `1.5px solid ${T.line}`, color: T.text, fontSize: 16 }} />
            {showDrop && matches.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 rounded-xl overflow-hidden z-20"
                style={{ background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 8px 32px ${tint(T.text, 0.18)}` }}>
                {matches.map(f => (
                  <button key={f.code} onMouseDown={() => submit(f)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:brightness-95"
                    style={{ background: "transparent", borderBottom: `1px solid ${T.line}` }}>
                    <img src={f.flagUrl} alt="" style={{ width: 32, height: 21, objectFit: "cover", borderRadius: 3 }} />
                    <span style={{ color: T.text, fontWeight: 600 }}>{nameOf(f)}</span>
                  </button>
                ))}
              </div>
            )}
            <DidYouMean options={maybe} onPick={submit} accent={ACCENT.play} />
          </div>
        )}
      </div>
    </div>
  )
}

export default function DescribeItScreen({ onBack }: Props) {
  const [replayKey, setReplayKey] = useState(0)
  return <DescribeItGame key={replayKey} onBack={onBack} onReplay={() => setReplayKey(k => k + 1)} />
}
