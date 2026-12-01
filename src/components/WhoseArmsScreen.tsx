import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties, FormEvent } from "react"
import { flushSync } from "react-dom"
import { Check, ChevronDown, X } from "lucide-react"
import type { CountryArms } from "../data/coatsOfArms"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import { ARMS_ROUNDS, ARMS_TIERS, armsScore, armsTitleIn, countryOf, dealArmsRounds, nextArmsBest } from "../utils/whoseArms"
import type { ArmsRound, ArmsTier } from "../utils/whoseArms"
import { didYouMean, matchNames, pickOnEnter } from "../utils/pickOnEnter"
import { T, ACCENT, tint } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { AnswerMark, DidYouMean, FlagLoadFailed, HeaderStat, MAX_FLAG_RETRIES, PrimaryButton, ResultCard, ResultDots, ResultHeader, SecondaryButton, answerTone, answerWords } from "./gameUi"
import { ABROAD_STYLES } from "./AbroadScreen"
import { PALE_BACKING } from "./CodexHistory"
import { GamePoster } from "./GamePoster"
import FlagImage from "./FlagImage"
import { nameOf } from "../i18n/places"
import { caseOf } from "../i18n/countryCase"
import { t, msg } from "../i18n"

/* Whose Arms?: a country's current coat of arms (or emblem, or seal), and the
   player names the country. Easy and medium give four choices (well-known
   countries; any country with the wrong ones from its region); hard is typed.
   Ten rounds, a point each, a best score per difficulty. After each answer:
   the flag beside the arms, what they're called, and the Codex's entry for
   them (former arms and all) one tap away.

   Rules: utils/whoseArms.ts. Data: data/coatsOfArms.ts, the Codex's (built by
   scripts/arms/fetch.mjs), loaded when the game opens. */

const ID = "whosearms"
const TITLE = msg("Whose Arms?")
const ACC = ACCENT.codex
const PRESS_MS = 240
/** Spare rounds dealt with each game, for an image that won't load. */
const SPARES = MAX_FLAG_RETRIES

// The Codex's entry for a country's arms: its own chunk, opened from the reveal.
const ArmsDetail = lazy(() => import("./CodexArms"))

const TIER_META: Record<ArmsTier, { label: string; color: string; sample: string; start: string }> = {
  easy:   { label: msg("Easy"),   color: T.green,  sample: msg("Well-known countries"), start: msg("Start Easy: well-known countries") },
  medium: { label: msg("Medium"), color: T.gold,   sample: msg("Any country, one region"), start: msg("Start Medium: any country, one region") },
  hard:   { label: msg("Hard"),   color: T.danger, sample: msg("Type the country"), start: msg("Start Hard: type the country") },
}
const ASK: Record<CountryArms["kind"], string> = {
  arms: msg("Whose coat of arms?"), emblem: msg("Whose emblem?"), seal: msg("Whose seal?"), crest: msg("Whose crest?"),
}
// The image's alt text before an answer: what it is, never whose (utils/whoseArms armsNoun).
const ALT: Record<CountryArms["kind"], string> = {
  arms: msg("A coat of arms. Name its country."), emblem: msg("An emblem. Name its country."),
  seal: msg("A seal. Name its country."), crest: msg("A crest. Name its country."),
}

const read = <V,>(key: string, fallback: V): V => { try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback } catch { return fallback } }
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* not saved */ } }
const PREFS_KEY = "globalio_whosearms_prefs"
const BEST_KEY = "globalio_whosearms_best"
type Best = Partial<Record<ArmsTier, number>>
const loadTier = (): ArmsTier | null => {
  const t = read<{ tier?: unknown }>(PREFS_KEY, {}).tier
  return ARMS_TIERS.includes(t as ArmsTier) ? t as ArmsTier : null
}
const loadBest = (): Best => {
  const b = read<Record<string, unknown>>(BEST_KEY, {})
  return Object.fromEntries(ARMS_TIERS.filter(t => typeof b[t] === "number").map(t => [t, b[t] as number]))
}

const srOnly: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }

interface Answer { correct: boolean; given: string; givenCode: string | null }
interface Game { id: number; tier: ArmsTier; rounds: ArmsRound[]; spares: ArmsRound[] }
interface Outcome { rounds: ArmsRound[]; answers: Answer[]; best: number; beat: boolean }

const STYLES = `
  .wa-drop button:hover, .wa-drop button:focus-visible { background: ${T.surfaceHi}; }
  .wa-link:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; border-radius: 4px; }
`

// The Codex's data file, loaded once when the game opens.
let armsData: Promise<CountryArms[]> | null = null
const loadArms = () => (armsData ??= import("../data/coatsOfArms").then(m => m.COATS_OF_ARMS).catch(e => { armsData = null; throw e }))

interface Props { onBack: () => void; onFinish?: () => void }

export default function WhoseArmsScreen({ onBack, onFinish }: Props) {
  const [arms, setArms] = useState<CountryArms[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [tier, setTier] = useState<ArmsTier | null>(loadTier)
  const [run, setRun] = useState<Game | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  const fetchArms = () => {
    setFailed(false)
    loadArms().then(setArms, () => setFailed(true))
  }
  useEffect(fetchArms, [])

  const begin = (t: ArmsTier) => {
    if (!arms) return
    setTier(t)
    write(PREFS_KEY, { tier: t })
    setOutcome(null)
    const dealt = dealArmsRounds(t, arms, Math.random, ARMS_ROUNDS + SPARES)
    setRun(g => ({ id: (g?.id ?? 0) + 1, tier: t, rounds: dealt.slice(0, ARMS_ROUNDS), spares: dealt.slice(ARMS_ROUNDS) }))
    window.scrollTo({ top: 0 })
  }
  const finish = (g: Game, rounds: ArmsRound[], answers: Answer[]) => {
    const all = loadBest()
    const prev = all[g.tier]
    const score = armsScore(answers)
    write(BEST_KEY, nextArmsBest(all, g.tier, score))
    setOutcome({ rounds, answers, best: Math.max(prev ?? 0, score), beat: prev !== undefined && score > prev })
    onFinish?.()
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <style>{ABROAD_STYLES}{STYLES}</style>
      {!run && <Start ready={!!arms} failed={failed} onRetry={fetchArms} last={tier} onBack={onBack} onStart={begin} />}
      {run && !outcome && <Play key={run.id} game={run} onBack={onBack} onDone={(r, a) => finish(run, r, a)} />}
      {run && outcome && <Result game={run} outcome={outcome} onBack={onBack}
        onAgain={() => begin(run.tier)} onChange={() => { setRun(null); setOutcome(null) }} />}
    </div>
  )
}

/* ── Start: one tap on a difficulty starts the game. ────────────────────── */
function Start({ ready, failed, onRetry, last, onStart, onBack }:
  { ready: boolean; failed: boolean; onRetry: () => void; last: ArmsTier | null; onStart: (t: ArmsTier) => void; onBack: () => void }) {
  const [pressed, setPressed] = useState<ArmsTier | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const keyProxy = useRef<HTMLInputElement>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const best = loadBest()
  const press = (tier: ArmsTier) => {
    if (pressed || !ready) return
    setPressed(tier)
    // iPhone raises the keyboard only from a tap: focus a box now, and Hard's
    // answer box takes the focus over when it appears.
    if (tier === "hard") keyProxy.current?.focus({ preventScroll: true })
    timer.current = setTimeout(() => onStart(tier), PRESS_MS)
  }
  return (
    <>
      <ScreenHeader title={t(TITLE)} onBack={onBack} />
      <div className="w-full mx-auto flex flex-col" style={{ maxWidth: 720, padding: "4px 16px 32px", gap: 20 }}>
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div aria-hidden style={{ position: "relative", height: 112, borderRadius: 16, overflow: "hidden", border: `1px solid ${T.line}` }}>
            <GamePoster id={ID} accent={ACC} variant="hero" />
          </div>
          <div>
            <h2 className="geo-display" style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: 1.2, color: T.text }}>{t("Name the country from its coat of arms.")}</h2>
            <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.5, color: T.muted }}>
              {t("Ten countries' coats of arms, emblems and seals, the ones they use today. After each answer you see the flag beside them and what they're called.")}
            </p>
          </div>
        </section>

        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="geo-micro" style={{ fontSize: 11, color: T.muted }}>{t("Difficulty · tap to start")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
            {ARMS_TIERS.map(tier => {
              const m = TIER_META[tier]
              const on = pressed === tier
              const b = best[tier]
              return (
                <div key={tier} style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                  <button type="button" onClick={() => press(tier)} disabled={!ready || (!!pressed && !on)} data-on={on || undefined}
                    aria-label={`${t(m.start)}${last === tier ? t(", last played") : ""}${b !== undefined ? t(", best {n} of {total}", { n: b, total: ARMS_ROUNDS }) : ""}`}
                    className="ca-tap ca-tier"
                    style={{ minHeight: 96, padding: "12px 8px", borderRadius: 12, cursor: !ready || pressed ? "default" : "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, textAlign: "center",
                      background: on ? m.color : T.surface, border: `1px solid ${on ? m.color : T.line}`, color: on ? T.onAccent : T.text, opacity: ready ? 1 : 0.6 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span aria-hidden style={{ width: 8, height: 8, borderRadius: 999, background: on ? T.onAccent : m.color }} />
                      <span className="geo-display" style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.1 }}>{t(m.label)}</span>
                    </span>
                    <span style={{ fontSize: 13, lineHeight: 1.25, color: on ? T.onAccent : T.muted }}>{t(m.sample)}</span>
                    <span className="geo-mono" style={{ fontSize: 12, color: on ? T.onAccent : T.dim }}>{b !== undefined ? t("Best {n}/{total}", { n: b, total: ARMS_ROUNDS }) : t("Best —")}</span>
                  </button>
                  <span aria-hidden className="geo-micro" style={{ fontSize: 10, textAlign: "center", color: last === tier ? T.muted : "transparent" }}>{t("Last played")}</span>
                </div>
              )
            })}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: T.muted }}>{t("Easy and medium: pick from four. Hard: type the country.")}</p>
          {!ready && !failed && <p role="status" style={{ margin: 0, fontSize: 13, color: T.muted }}>{t("Loading the coats of arms…")}</p>}
          {failed && (
            <div role="alert" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", fontSize: 13, color: T.text }}>
              <span>{t("The coats of arms didn't load. Check your connection.")}</span>
              <button type="button" onClick={onRetry} className="ca-tap"
                style={{ minHeight: 40, padding: "0 16px", borderRadius: 999, fontWeight: 700, fontSize: 14, cursor: "pointer",
                  background: T.surface, color: T.text, border: `1.5px solid ${tint(ACC, 0.55)}` }}>{t("Try again")}</button>
            </div>
          )}
        </section>
        <input ref={keyProxy} aria-hidden tabIndex={-1} autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false}
          style={{ position: "fixed", top: 0, left: 0, width: 1, height: 1, padding: 0, border: 0, opacity: 0, fontSize: 16, pointerEvents: "none" }} />
      </div>
    </>
  )
}

/* ── The arms, large: on a slate backing when pale (Afghanistan's). ─────── */
function ArmsImage({ a, alt, height, onError }: { a: CountryArms; alt: string; height: number; onError?: () => void }) {
  return (
    <img src={a.src} alt={alt} onError={onError} draggable={false}
      style={{ display: "block", margin: "0 auto", height, maxWidth: "100%", objectFit: "contain",
        ...(a.light ? { background: PALE_BACKING, borderRadius: 12, padding: 12, boxSizing: "border-box" } : {}) }} />
  )
}

/* ── A game: ten rounds, then the result. ───────────────────────────────── */
function Play({ game, onBack, onDone }: { game: Game; onBack: () => void; onDone: (rounds: ArmsRound[], a: Answer[]) => void }) {
  const { tier } = game
  const [rounds, setRounds] = useState(game.rounds)
  const spares = useRef([...game.spares])
  const [broken, setBroken] = useState(false)
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [typed, setTyped] = useState("")
  const [picked, setPicked] = useState<string | null>(null)
  const [drop, setDrop] = useState(false)
  const [maybe, setMaybe] = useState<FlagRecord[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const nextWrap = useRef<HTMLDivElement>(null)
  const locked = useRef(false) // one answer per round, however fast the taps

  const round = rounds[idx]
  const a = round.arms
  const country = countryOf(a.code)
  const answer = answers[idx] as Answer | undefined
  const answered = !!answer
  const score = armsScore(answers)
  const last = idx + 1 >= rounds.length
  const m = TIER_META[tier]
  const typing = tier === "hard"
  const matches = useMemo(() => (typed.trim().length >= 2 ? matchNames(FLAGS, typed, 6) : []), [typed])

  useEffect(() => { if (typing && !answered) inputRef.current?.focus({ preventScroll: true }) }, [idx, typing, answered])
  useEffect(() => { if (answered) nextWrap.current?.querySelector("button")?.focus({ preventScroll: true }) }, [answered])

  // An image that won't load: swap in a spare round, or give up after a few.
  const onImageError = () => {
    if (answered) return
    const spare = spares.current.shift()
    if (!spare) { setBroken(true); return }
    setRounds(rs => rs.map((r, i) => (i === idx ? spare : r)))
  }

  const submit = (given: string, givenCode: string | null) => {
    if (answered || locked.current) return
    locked.current = true
    setDrop(false); setMaybe([])
    setAnswers(prev => [...prev, { correct: givenCode === a.code, given, givenCode }])
  }
  const submitCountry = (c: FlagRecord) => submit(nameOf(c), c.code) // shown in the box as the player's language names it
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (answered || !typed.trim()) return
    const pick = pickOnEnter(matches.length ? matches : matchNames(FLAGS, typed, 6), typed)
    if (pick) { submitCountry(pick); return }
    setMaybe(didYouMean(FLAGS, typed))
    setDrop(false)
  }
  const pick = (code: string) => {
    if (answered || locked.current) return
    setPicked(code)
    submit(nameOf(countryOf(code)), code)
  }
  const next = () => {
    if (!answered) return
    if (last) { onDone(rounds, answers); return }
    locked.current = false
    flushSync(() => { setIdx(i => i + 1); setTyped(""); setPicked(null); setMaybe([]) })
    if (typing) inputRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  // 1–4 pick a choice from the keyboard.
  useEffect(() => {
    if (typing || answered) return
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= round.choices.length && !e.metaKey && !e.ctrlKey && !e.altKey) pick(round.choices[n - 1])
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  if (broken) return (
    <>
      <ScreenHeader title={t(TITLE)} onBack={onBack} />
      <div className="w-full mx-auto flex flex-col items-center" style={{ maxWidth: 720, padding: "24px 16px" }}>
        <FlagLoadFailed accent={ACC} onBack={onBack} onRetry={() => { spares.current = [...game.spares]; setBroken(false) }} />
      </div>
    </>
  )

  const verdict = !answer ? "" : answer.correct ? t("Right") : t("It's {country}", { country: nameOf(country) })
  const question = t(ASK[a.kind])

  return (
    <>
      <ScreenHeader title={t(TITLE)} subtitle={t("{level} · Round {n} of {total}", { level: t(m.label), n: idx + 1, total: rounds.length })} onBack={onBack}
        right={<HeaderStat label={t("Score")} accent={ACC}>{score}</HeaderStat>} />
      <div role="progressbar" aria-label={t("Rounds")} aria-valuemin={0} aria-valuemax={rounds.length} aria-valuenow={answers.length}
        aria-valuetext={t("{n} of {total} answered", { n: answers.length, total: rounds.length })}
        style={{ margin: "0 16px", height: 4, borderRadius: 999, background: T.line, overflow: "hidden" }}>
        <div className="ca-bar" style={{ height: "100%", width: `${(answers.length / rounds.length) * 100}%`, background: m.color }} />
      </div>
      <div aria-live="polite" style={srOnly}>
        {answer ? `${verdict}. ${t("{country}: {title}.", { country: nameOf(country), title: armsTitleIn(a) })}` : t("Round {n}. {question}", { n: idx + 1, question })}
      </div>

      <div className="w-full mx-auto flex flex-col" style={{ maxWidth: 720, padding: "12px 16px 32px", gap: 12 }}>
        <section key={`${idx}-${a.code}`} className="ca-in" aria-label={question}
          style={{ padding: 16, borderRadius: 16, background: T.surface, border: `1px solid ${T.line}`, display: "flex", flexDirection: "column", gap: 12 }}>
          <span className="geo-micro" style={{ fontSize: 11, color: T.muted }}>{question}</span>
          {/* The alt text says what it is, never whose: the answer is the country. */}
          <ArmsImage a={a} height={200} onError={onImageError}
            alt={answered ? armsTitleIn(a) : t(ALT[a.kind])} />
        </section>

        {typing ? (
          <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label htmlFor="wa-guess" style={srOnly}>{t("Your answer: a country")}</label>
            <div style={{ position: "relative" }}>
              <input id="wa-guess" ref={inputRef} className="ca-input" value={answered ? answer.given : typed} readOnly={answered}
                onChange={e => { setTyped(e.target.value); setDrop(true); setMaybe([]) }}
                onFocus={() => setDrop(true)} onBlur={() => setTimeout(() => setDrop(false), 150)}
                onKeyDown={e => { if (e.key === "Escape") { setTyped(""); setDrop(false); setMaybe([]) } }}
                placeholder={t("Type a country")} autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} enterKeyHint="go"
                aria-invalid={answered && !answer.correct ? true : undefined} aria-autocomplete="list" aria-controls="wa-drop"
                style={{ width: "100%", height: 52, padding: "0 16px", borderRadius: 12, fontSize: 17, fontWeight: 600, color: T.text, background: T.surface,
                  border: `1.5px solid ${answered ? (answer.correct ? T.green : T.danger) : T.line}` }} />
              {!answered && drop && matches.length > 0 && (
                <div id="wa-drop" className="wa-drop" role="listbox" aria-label={t("Countries")}
                  style={{ position: "absolute", left: 0, right: 0, top: "100%", marginTop: 4, zIndex: 10, borderRadius: 12, overflow: "hidden",
                    background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 8px 24px -8px ${tint(T.text, 0.35)}` }}>
                  {matches.map(c => (
                    <button key={c.code} type="button" role="option" aria-selected={false} onMouseDown={e => e.preventDefault()} onClick={() => submitCountry(c)}
                      style={{ display: "block", width: "100%", textAlign: "left", minHeight: 44, padding: "0 16px", fontSize: 15, fontWeight: 600, color: T.text,
                        background: "transparent", border: "none", borderBottom: `1px solid ${T.line}`, cursor: "pointer" }}>
                      {nameOf(c)}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <DidYouMean options={maybe} onPick={submitCountry} accent={ACC} style={{ marginTop: 0 }} />
            {!answered && <PrimaryButton type="submit" accent={ACC} disabled={!typed.trim()}>{t("Check")}</PrimaryButton>}
          </form>
        ) : (
          <div role="group" aria-label={t("Choose the country")} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {round.choices.map((code, i) => {
              const c = countryOf(code)
              const isRight = code === a.code
              const look = !answered ? "idle" : isRight ? "right" : picked === code ? "wrong" : "off"
              // Marked once answered: readable colours, a check or a cross, words (gameUi).
                const mark = look === "right" || look === "wrong" ? look : null
                const tone = mark && answerTone(mark, 0.12)
              return (
                <button key={code} type="button" disabled={answered} onClick={() => pick(code)}
                  aria-label={`${nameOf(c)}${answerWords(mark)}`} aria-keyshortcuts={String(i + 1)}
                  className="ca-tap ca-choice"
                  style={{ minHeight: 56, padding: "8px 12px", borderRadius: 12, fontWeight: 600, lineHeight: 1.25, fontSize: nameOf(c).length > 22 ? 14 : 15,
                    cursor: answered ? "default" : "pointer", textAlign: "center", overflowWrap: "anywhere",
                    background: tone ? tone.wash : T.surface, border: `1.5px solid ${tone ? tone.border : T.line}`, color: tone ? tone.ink : look === "off" ? T.muted : T.text }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>{nameOf(c)}<AnswerMark verdict={mark} size={14} /></span>
                </button>
              )
            })}
          </div>
        )}

        {answer && (
          <div className="ca-fade" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Next sits right under the choices, so moving on never needs a
                scroll; the flag, name and Codex panel follow below it. */}
            <div ref={nextWrap}>
              <PrimaryButton accent={ACC} onClick={next}>{last ? t("See results") : t("Next")}</PrimaryButton>
            </div>
            <Reveal a={a} answer={answer} verdict={verdict} />
          </div>
        )}
      </div>
    </>
  )
}

/* ── After an answer: the verdict, the flag beside the arms, what they're
   called, the image's credit, and the Codex's entry one tap away. ──────── */
function Reveal({ a, answer, verdict }: { a: CountryArms; answer: Answer; verdict: string }) {
  const [codex, setCodex] = useState(false)
  const country = countryOf(a.code)
  const ok = answer.correct
  const link = { color: T.text, fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 2 } as const
  return (
    <div style={{ padding: 16, borderRadius: 12, background: T.surface, border: `1px solid ${tint(ok ? T.green : T.danger, 0.45)}`, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span aria-hidden style={{ flexShrink: 0, width: 28, height: 28, borderRadius: 999, display: "grid", placeItems: "center",
          background: tint(ok ? T.green : T.danger, 0.14), color: answerTone(ok ? "right" : "wrong", 0.14).ink }}>
          {ok ? <Check size={16} strokeWidth={2.4} /> : <X size={16} strokeWidth={2.4} />}
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: answerTone(ok ? "right" : "wrong", 0).ink }}>{verdict}</div>
          {!ok && answer.givenCode && <div style={{ marginTop: 2, fontSize: 13, color: T.muted }}>{t("You said {country}.", { country: nameOf(countryOf(answer.givenCode)) })}</div>}
        </div>
      </div>

      {/* The flag beside the arms */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, padding: 12, borderRadius: 12, background: T.surfaceHi }}>
        <img src={a.src} alt={armsTitleIn(a)} style={{ height: 72, width: 96, objectFit: "contain", flexShrink: 0,
          ...(a.light ? { background: PALE_BACKING, borderRadius: 8, padding: 6, boxSizing: "border-box" } : {}) }} />
        <FlagImage code={a.code} alt={t("Flag of {country}", { country: caseOf(country, "dat") })}
          style={{ width: 96, height: 64, objectFit: "contain", borderRadius: 6, background: T.surface, border: `1px solid ${T.line}`, flexShrink: 0 }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div className="geo-display" style={{ fontSize: 20, fontWeight: 700, color: T.text, lineHeight: 1.2 }}>{nameOf(country)}</div>
        <div style={{ fontSize: 14, color: T.text }}>
          {armsTitleIn(a)}{a.adopted ? <span style={{ color: T.muted }}> · {t("adopted {year}", { year: a.adopted })}</span> : null}
        </div>
        {a.note && <p style={{ margin: "4px 0 0", fontSize: 13, lineHeight: 1.5, color: T.muted }}>{t(a.note)}</p>}
      </div>
      {/* The image's credit (the Codex entry carries its own when open). */}
      {!codex && (
        <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: T.dim, overflowWrap: "anywhere" }}>
          {t("Image:")} <a className="wa-link" href={a.commons} target="_blank" rel="noopener noreferrer" style={link}>Wikimedia Commons</a>
          {a.author && <> · {a.author}</>} · {a.licenceUrl
            ? <a className="wa-link" href={a.licenceUrl} target="_blank" rel="noopener noreferrer" style={link}>{a.licence}</a>
            : a.licence}
        </p>
      )}

      <div>
        <button type="button" onClick={() => setCodex(v => !v)} aria-expanded={codex} className="ca-tap"
          style={{ width: "100%", minHeight: 44, padding: "0 12px", borderRadius: 10, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontSize: 14, fontWeight: 700,
            background: T.surface, color: ACC, border: `1px solid ${tint(ACC, 0.4)}` }}>
          <span>{codex ? t("Hide the Codex entry") : t("See in Codex")}</span>
          <ChevronDown size={16} strokeWidth={2} aria-hidden style={{ transform: codex ? "rotate(180deg)" : "none" }} />
        </button>
        {codex && (
          <Suspense fallback={<p role="status" style={{ margin: "8px 0 0", fontSize: 13, color: T.muted }}>{t("Loading the Codex entry…")}</p>}>
            <ArmsDetail arms={a} color={ACC} />
          </Suspense>
        )}
      </div>
    </div>
  )
}

/* ── Result: the score, the best, and every country played. ─────────────── */
function Result({ game, outcome, onBack, onAgain, onChange }:
  { game: Game; outcome: Outcome; onBack: () => void; onAgain: () => void; onChange: () => void }) {
  const { tier } = game
  const { rounds, answers, best, beat } = outcome
  const score = armsScore(answers)
  const all = score === answers.length
  return (
    <>
      <ScreenHeader title={t(TITLE)} subtitle={t("Results · {level}", { level: t(TIER_META[tier].label) })} onBack={onBack} />
      <div className="w-full mx-auto flex flex-col" style={{ maxWidth: 720, padding: "4px 16px 32px", gap: 12 }}>
        <ResultCard share={{ score, total: answers.length, details: [t(TIER_META[tier].label)], rounds: answers.map(x => x.correct) }}>
          <ResultHeader icon={score >= answers.length / 2 ? "trophy" : "shield"} accent={score >= answers.length / 2 ? T.gold : ACC}
            eyebrow={beat ? t("New best") : all ? t("Every one") : undefined}
            title={t("{n} of {total} right", { n: score, total: answers.length })}
            score={t("{level} · best {best} of {total}", { level: t(TIER_META[tier].label), best, total: answers.length })} />
          <ResultDots results={answers.map(x => x.correct)} />
        </ResultCard>
        <section aria-labelledby="wa-played" style={{ borderRadius: 16, background: T.surface, border: `1px solid ${T.line}`, padding: "16px 16px 8px" }}>
          <h3 id="wa-played" className="geo-micro" style={{ margin: "0 0 4px", fontSize: 11, color: T.muted }}>{t("You played")}</h3>
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {rounds.slice(0, answers.length).map((r, i) => {
              const x = answers[i]
              const c = countryOf(r.arms.code)
              return (
                <li key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderTop: i ? `1px solid ${T.line}` : "none" }}>
                  <span style={{ flexShrink: 0, display: "flex", color: x.correct ? T.green : T.danger }}>
                    {x.correct ? <Check size={16} strokeWidth={2.4} aria-hidden /> : <X size={16} strokeWidth={2.4} aria-hidden />}
                    <span style={srOnly}>{x.correct ? t("Right:") : t("Missed:")}</span>
                  </span>
                  <img src={r.arms.thumb} alt="" style={{ width: 40, height: 40, objectFit: "contain", flexShrink: 0,
                    ...(r.arms.light ? { background: PALE_BACKING, borderRadius: 6, padding: 3, boxSizing: "border-box" } : {}) }} />
                  <FlagImage code={c.code} alt="" style={{ width: 36, height: 24, objectFit: "contain", flexShrink: 0, borderRadius: 3, background: T.surfaceHi }} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className="geo-display" style={{ display: "block", fontSize: 16, fontWeight: 700, color: T.text }}>{nameOf(c)}</span>
                    <span style={{ display: "block", fontSize: 12, color: T.muted, marginTop: 2 }}>
                      {armsTitleIn(r.arms)}{!x.correct && x.givenCode ? t(" · you said {country}", { country: nameOf(countryOf(x.givenCode)) }) : ""}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
        </section>
        <PrimaryButton accent={ACC} onClick={onAgain}>{t("Play again")}</PrimaryButton>
        <SecondaryButton onClick={onChange}>{t("Change difficulty")}</SecondaryButton>
        <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
      </div>
    </>
  )
}

