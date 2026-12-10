import { useEffect, useRef, useState } from "react"
import type { CSSProperties, FormEvent, ReactNode } from "react"
import { flushSync } from "react-dom"
import { Check, Lightbulb, X } from "lucide-react"
import { STRIKES, TARGET, TIERS, gameState, listLanguages, roundPoints } from "../utils/abroad"
import type { AbroadEntry, AbroadRound, AnswerMode, GameState, GuessField, Tier, Verdict } from "../utils/abroad"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { AnswerMark, PrimaryButton, ResultCard, ResultDots, ResultHeader, SecondaryButton, answerTone, answerWords } from "./gameUi"
import { GamePoster } from "./GamePoster"
import { unlockAchievement } from "../profile/achievements"
import { t, msg, lang } from "../i18n"

/* The screen of the Abroad games: Abroad (its Countries and Cities switches,
   see AbroadGameScreen), Native Names and Demonyms. A place's name as some language writes it
   ("Benetke", Slovenian; "Suomi", Finnish); type the English name ("Venice",
   "Finland"), or pick it from four. Demonyms turns it around (a place, and the
   word for its people) through the optional fields on AbroadRound. Ten right before three strikes wins; the further a
   name strays from English, the more it's worth. Each game's file
   (CitiesAbroadScreen, CountriesAbroadScreen, NativeNamesScreen) hands this
   screen its names, copy and rules as an AbroadGame.

   The start screen is one tap: the answer switch keeps its last setting, and
   tapping a difficulty starts the game.

   In another language the game's text is translated (its strings are marked
   with msg() in each game's file and t() here), the languages are named in
   it (languageName), and each game's rounds answer in it where it can
   (utils/countryNames.ts, utils/citiesAbroad.ts; Demonyms keeps the English
   words it asks for). */

/** What makes one Abroad game itself. Its text is English, marked with
 *  msg() where it's written and translated here. */
export interface AbroadGame {
  id: string                            // registry id: the poster and the saved settings and bests
  title: string                         // "Cities Abroad"
  headline: string                      // "Name the city from its name in another language."
  blurb: string
  noun: string                          // "city"
  plural: string                        // "cities"
  cardLabel: string                     // the card, read aloud: "The city to name"
  outOf: string                         // a game that ran out of rounds: "Out of cities"
  field: GuessField                     // the answer box: nothing in it may mention a name (iOS AutoFill)
  samples: Record<Tier, { name: string; lang: string }>
  /** Examples for another language, where `samples` are its own names (Wien). */
  localSamples?: Record<string, Record<Tier, { name: string; lang: string }>>
  languages: Record<string, string>
  rounds: (tier: Tier, rng: () => number) => AbroadRound[]
  typingNote?: string                   // under the answer switch, instead of "Small slips in spelling still count."
  choicesLabel: string                  // the four choices, read aloud
}
export type { AbroadRound }

interface Props {
  game: AbroadGame; onBack: () => void; onFinish?: () => void
  /** The header's title, when it isn't the game's own (Abroad shows "Abroad" on both switches). */
  title?: string
  /** Shown first on the start screen: Abroad's Countries / Cities switch. */
  switcher?: ReactNode
}

const ACC = ACCENT.drill
const PRESS_MS = 240 // how long a tapped difficulty shows its fill before round 1

const TIER_META: Record<Tier, { label: string; color: string }> = {
  easy:   { label: msg("Easy"),   color: T.green },
  medium: { label: msg("Medium"), color: T.gold },
  hard:   { label: msg("Hard"),   color: T.danger },
}
const MODE_LABEL: Record<AnswerMode, string> = { type: msg("Type it"), choice: msg("4 choices") }

// Storage can be missing or throw (private windows); the game works without it.
// Each game keeps its own: globalio_<id>_prefs ({ mode, tier } last chosen) and
// globalio_<id>_best ({ "easy-type": 340, … }).
const read = <V,>(key: string, fallback: V): V => { try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback } catch { return fallback } }
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* not saved */ } }
const prefsKey = (g: AbroadGame) => `globalio_${g.id}_prefs`
const bestsKey = (g: AbroadGame) => `globalio_${g.id}_best`
type Prefs = { mode: AnswerMode; tier: Tier | null }
const loadPrefs = (g: AbroadGame): Prefs => {
  const p = read<{ mode?: unknown; tier?: unknown }>(prefsKey(g), {})
  return { mode: p.mode === "choice" ? "choice" : "type", tier: TIERS.includes(p.tier as Tier) ? p.tier as Tier : null }
}
const bestKey = (tier: Tier, mode: AnswerMode) => `${tier}-${mode}`
const loadBest = (g: AbroadGame): Record<string, number> => {
  const b = read<Record<string, unknown>>(bestsKey(g), {})
  return Object.fromEntries(Object.entries(b).filter(([, v]) => typeof v === "number")) as Record<string, number>
}

const langsOf = (g: AbroadGame, n: AbroadEntry, max = 3) => listLanguages(n.langs, g.languages, max)
// "Benetke — Slovenian for Venice, Italy"; "Москва (Moskva) — Russian for Moscow, Russia"
const learnLine = (g: AbroadGame, r: AbroadRound) => r.learn ?? t("{name} — {languages} for {place}", {
  name: `${r.entry.name}${r.entry.roman ? ` (${r.entry.roman})` : ""}`, languages: langsOf(g, r.entry), place: r.learnAs,
})
const endStop = (s: string) => (/[.!?]["”]?$/.test(s) ? s : `${s}.`)

// A long one-word title ("Einwohnernamen") breaks at a syllable beside the
// strikes on a narrow phone, instead of running under them ("Einwohner-namen":
// five letters at least on each side, so it breaks between the words).
const HYPHENATE = { hyphens: "auto", WebkitHyphens: "auto", hyphenateLimitChars: "auto 5 5", fontFamily: "inherit" } as const

// Visually hidden, still read aloud.
const srOnly: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }

interface Answer extends Verdict { hinted: boolean; given: string; points: number }
interface Game { id: number; tier: Tier; mode: AnswerMode; rounds: AbroadRound[] }
interface Outcome { answers: Answer[]; state: GameState; best: number; beat: boolean }
const scoreOf = (answers: Answer[]) => answers.reduce((s, a) => s + a.points, 0)

// Motion: every animation answers a tap (difficulty fill, feedback, the next
// card, a strike); all are short and ease out, and none run under reduced motion.
const STYLES = `
  .ca-tap { transition: background-color 200ms ease-out, border-color 200ms ease-out, color 200ms ease-out; }
  .ca-tap:focus-visible, .ca-input:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
  @media (hover: hover) {
    .ca-tier:not([data-on]):not(:disabled):hover, .ca-choice:not(:disabled):hover { border-color: ${T.lineHi}; background: ${T.surfaceHi}; }
    .ca-seg:not([aria-checked="true"]):not(:disabled):hover { color: ${T.text}; }
    .ca-hint:not(:disabled):hover { border-color: ${tint(ACC, 0.7)}; }
  }
  .ca-input { outline: none; transition: border-color 150ms ease-out; }
  .ca-bar, .ca-strike { transition: width 200ms ease-out, background-color 200ms ease-out, border-color 200ms ease-out; }
  @keyframes caIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @keyframes caFade { from { opacity: 0; } to { opacity: 1; } }
  .ca-in { animation: caIn 200ms ease-out both; }
  .ca-fade { animation: caFade 160ms ease-out both; }
  @media (prefers-reduced-motion: reduce) {
    .ca-tap, .ca-input, .ca-bar, .ca-strike { transition: none; }
    .ca-in, .ca-fade { animation: none; }
  }
`

export default function AbroadScreen({ game, onBack, onFinish, title, switcher }: Props) {
  const abroad = title ? { ...game, title } : game
  const [prefs, setPrefs] = useState(() => loadPrefs(abroad))
  const [run, setRun] = useState<Game | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  const begin = (tier: Tier, mode: AnswerMode) => {
    setOutcome(null)
    setRun(g => ({ id: (g?.id ?? 0) + 1, tier, mode, rounds: abroad.rounds(tier, Math.random) }))
    window.scrollTo({ top: 0 })
  }
  const choose = (next: Partial<Prefs>) => {
    const p = { ...prefs, ...next }
    setPrefs(p)
    write(prefsKey(abroad), p)
  }
  const finish = (g: Game, answers: Answer[]) => {
    const all = loadBest(abroad)
    const key = bestKey(g.tier, g.mode)
    const prev = all[key]
    const score = scoreOf(answers)
    if (prev === undefined || score > prev) write(bestsKey(abroad), { ...all, [key]: score })
    const result = gameState(answers)
    setOutcome({ answers, state: result, best: Math.max(prev ?? 0, score), beat: prev !== undefined && score > prev })
    // Achievements for Cities Abroad (see src/data/achievements.ts).
    if (result === "won" && abroad.id === "citiesabroad") unlockAchievement("citiesabroad-win", ...(g.tier === "hard" ? ["citiesabroad-hard"] : []))
    onFinish?.()
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <style>{STYLES}</style>
      {!run && <Start abroad={abroad} prefs={prefs} onMode={mode => choose({ mode })} onBack={onBack} switcher={switcher}
        onStart={tier => { choose({ tier }); begin(tier, prefs.mode) }} />}
      {run && !outcome && <Play key={run.id} abroad={abroad} game={run} onBack={onBack} onDone={a => finish(run, a)} />}
      {run && outcome && <Result abroad={abroad} game={run} outcome={outcome} onBack={onBack}
        onAgain={() => begin(run.tier, run.mode)} onChange={() => { setRun(null); setOutcome(null) }} />}
    </div>
  )
}

/* ── Start: how to answer, then one tap on a difficulty starts the game. ── */
function Start({ abroad, prefs, onMode, onStart, onBack, switcher }:
  { abroad: AbroadGame; prefs: Prefs; onMode: (m: AnswerMode) => void; onStart: (t: Tier) => void; onBack: () => void; switcher?: ReactNode }) {
  const [pressed, setPressed] = useState<Tier | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // iOS opens the keyboard only for a focus inside the tap itself, and round 1
  // appears PRESS_MS later. So the tap focuses this stand-in box, and the
  // keyboard stays up while round 1's answer box takes the focus from it.
  // Like the answer box, it says nothing about names, so iOS offers no contacts.
  const keyProxy = useRef<HTMLInputElement>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const best = loadBest(abroad)
  const field = abroad.field
  const samples = abroad.localSamples?.[lang()] ?? abroad.samples

  const press = (t: Tier) => {
    if (pressed) return
    setPressed(t)
    if (prefs.mode === "type") keyProxy.current?.focus({ preventScroll: true })
    timer.current = setTimeout(() => onStart(t), PRESS_MS)
  }

  return (
    <>
      <ScreenHeader title={<span style={HYPHENATE}>{t(abroad.title)}</span>} onBack={onBack} />
      <div className="w-full mx-auto flex flex-col" style={{ maxWidth: 720, padding: "4px 16px 32px", gap: 20 }}>
        {switcher}
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div aria-hidden style={{ position: "relative", height: 112, borderRadius: 16, overflow: "hidden", border: `1px solid ${T.line}` }}>
            <GamePoster id={abroad.id} accent={ACC} />
          </div>
          <div>
            <h2 className="geo-display" style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: 1.2, color: T.text }}>{t(abroad.headline)}</h2>
            <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.5, color: T.muted }}>{t(abroad.blurb)}</p>
          </div>
        </section>

        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Segmented id="ca-mode" label={t("Answer")} value={prefs.mode} onChange={m => onMode(m as AnswerMode)} disabled={!!pressed}
            options={(["type", "choice"] as AnswerMode[]).map(m => ({ id: m, label: t(MODE_LABEL[m]) }))} />
          <p style={{ margin: 0, fontSize: 13, color: T.muted }}>{t(abroad.typingNote ?? msg("Typing scores double. Small slips in spelling still count."))}</p>
        </section>

        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="geo-micro" style={{ fontSize: 11, color: T.muted }}>{t("Difficulty · tap to start")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
            {TIERS.map(tier => {
              const m = TIER_META[tier]
              const on = pressed === tier
              const b = best[bestKey(tier, prefs.mode)]
              const last = prefs.tier === tier
              return (
                <div key={tier} style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                  <button type="button" onClick={() => press(tier)} disabled={!!pressed && !on} data-on={on || undefined}
                    aria-label={[t("Start {level}", { level: t(m.label) }), last && t("last played"), b !== undefined && t("best {n}", { n: b })].filter(Boolean).join(", ")}
                    className="ca-tap ca-tier"
                    style={{ minHeight: 96, padding: "12px 4px", borderRadius: 12, cursor: pressed ? "default" : "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, textAlign: "center",
                      background: on ? m.color : T.surface, border: `1px solid ${on ? m.color : T.line}`, color: on ? T.onAccent : T.text }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span aria-hidden style={{ width: 8, height: 8, borderRadius: 999, background: on ? T.onAccent : m.color }} />
                      {/* A size down on a 320px phone, so "Difficile" fits its tile. */}
                      <span className="geo-display" style={{ fontSize: "clamp(16px, 5.2vw, 19px)", fontWeight: 700, lineHeight: 1.1 }}>{t(m.label)}</span>
                    </span>
                    {/* A long one-word sample (Magyarország) a size down, so a 320px phone needn't break it. */}
                    <span lang={samples[tier].lang} style={{ fontSize: samples[tier].name.length > 10 ? 12 : 13, color: on ? T.onAccent : T.muted, fontFamily: FONT.display, overflowWrap: "anywhere" }}>{samples[tier].name}</span>
                    <span className="geo-mono" style={{ fontSize: 12, color: on ? T.onAccent : T.dim }}>{b !== undefined ? t("Best {n}", { n: b }) : t("Best —")}</span>
                  </button>
                  <span aria-hidden className="geo-micro" style={{ fontSize: 10, textAlign: "center", color: last ? T.muted : "transparent" }}>{t("Last played")}</span>
                </div>
              )
            })}
          </div>
        </section>
        <input ref={keyProxy} aria-hidden tabIndex={-1} autoComplete={field.autoComplete} autoCorrect={field.autoCorrect}
          autoCapitalize={field.autoCapitalize} spellCheck={field.spellCheck}
          style={{ position: "fixed", top: 0, left: 0, width: 1, height: 1, padding: 0, border: 0, opacity: 0, fontSize: 16, pointerEvents: "none" }} />
      </div>
    </>
  )
}

/* ── A labelled two-way switch (radio group): the answer mode, and Abroad's
   Countries / Cities. Its hover style comes from STYLES (.ca-seg). ──────── */
export function Segmented({ id, label, options, value, onChange, disabled = false }:
  { id: string; label: string; options: { id: string; label: string }[]; value: string; onChange: (id: string) => void; disabled?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div id={id} className="geo-micro" style={{ fontSize: 11, color: T.muted }}>{label}</div>
      <div role="radiogroup" aria-labelledby={id} style={{ display: "flex", gap: 4, padding: 4, borderRadius: 12, background: T.surfaceHi, border: `1px solid ${T.line}` }}>
        {options.map(o => {
          const on = value === o.id
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => { if (!on) onChange(o.id) }} disabled={disabled}
              className="ca-tap ca-seg"
              style={{ flex: 1, height: 40, borderRadius: 8, border: "none", fontSize: 15, fontWeight: 700, cursor: disabled ? "default" : "pointer",
                background: on ? T.surface : "transparent", color: on ? T.text : T.muted,
                boxShadow: on ? `0 1px 4px -2px ${tint(T.text, 0.5)}` : "none" }}>
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** The screen's styles, for a screen that shows a Segmented before AbroadScreen mounts. */
export const ABROAD_STYLES = STYLES

/* ── Three strikes in the header: hollow until used (Spoken Here uses it too). */
export function Strikes({ used }: { used: number }) {
  return (
    <span role="img" aria-label={t("{n} of {total} strikes", { n: used, total: STRIKES })} style={{ display: "inline-flex", gap: 4, flexShrink: 0 }}>
      {Array.from({ length: STRIKES }, (_, i) => {
        const on = i < used
        return (
          <span key={i} className="ca-strike" style={{ width: 24, height: 24, borderRadius: 8, display: "grid", placeItems: "center",
            background: on ? T.danger : "transparent", border: `1.5px solid ${on ? T.danger : T.line}`, color: on ? T.onAccent : "transparent" }}>
            <X size={14} strokeWidth={2.6} aria-hidden />
          </span>
        )
      })}
    </span>
  )
}

/* ── A game: rounds until ten right or three strikes, then the result. ──── */
function Play({ abroad, game, onBack, onDone }: { abroad: AbroadGame; game: Game; onBack: () => void; onDone: (a: Answer[]) => void }) {
  const { tier, mode, rounds } = game
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [typed, setTyped] = useState("")
  const [hinted, setHinted] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextWrap = useRef<HTMLDivElement>(null)
  const locked = useRef(false) // one answer per round, however fast the taps

  const r = rounds[idx]
  const answer = answers[idx] as Answer | undefined
  const answered = !!answer
  const score = scoreOf(answers)
  const right = answers.filter(a => a.correct).length
  const strikes = answers.length - right
  const state = gameState(answers)
  const over = state !== "playing" || idx + 1 >= rounds.length
  const m = TIER_META[tier]
  const worth = roundPoints(r.entry.value, mode, true, hinted)
  const field = abroad.field

  // Typing: the box takes focus each round (the start screen has none, so the
  // keyboard never opens there). After an answer, Next takes focus so Enter
  // moves on.
  useEffect(() => { if (mode === "type" && !answered) inputRef.current?.focus({ preventScroll: true }) }, [idx, mode, answered])
  useEffect(() => { if (answered) nextWrap.current?.querySelector("button")?.focus({ preventScroll: true }) }, [answered])

  const submit = (given: string, verdict: Verdict) => {
    if (answered || locked.current || !given.trim()) return
    locked.current = true
    setAnswers(a => [...a, { ...verdict, hinted, given: given.trim(), points: roundPoints(r.entry.value, mode, verdict.correct, hinted) }])
  }
  const next = () => {
    if (!answered) return
    if (over) { onDone(answers); return }
    locked.current = false
    // Render the next round now and focus the box inside this tap, so phones
    // open the keyboard for it.
    flushSync(() => { setIdx(i => i + 1); setTyped(""); setHinted(false); setPicked(null) })
    if (mode === "type") inputRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }
  const pick = (c: string) => {
    if (answered || locked.current) return
    setPicked(c)
    submit(c, { correct: r.isRight(c), misspelt: false, near: false })
  }

  // 1–4 pick a choice from the keyboard.
  useEffect(() => {
    if (mode !== "choice" || answered) return
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= 4 && !e.metaKey && !e.ctrlKey && !e.altKey) pick(r.choices[n - 1])
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const onSubmit = (e: FormEvent) => { e.preventDefault(); submit(typed, r.judge(typed)) }
  const verdict = !answer ? "" : answer.correct
    ? (answer.misspelt ? t("Right — it's spelled {answer} · +{points}", { answer: r.answer, points: answer.points }) : t("Right · +{points}", { points: answer.points }))
    : answer.vague ? t("Which one? It's {answer}", { answer: r.answer }) : answer.near ? t("Almost — it's spelled {answer}", { answer: r.answer }) : t("It's {answer}", { answer: r.answer })
  const strikeLine = answer && !answer.correct ? (strikes >= STRIKES ? t("Third strike: game over.") : t("Strike {n} of {total}.", { n: strikes, total: STRIKES })) : ""
  const aside = answer ? r.aside?.(answer.given) ?? null : null

  return (
    <>
      <ScreenHeader title={<span style={HYPHENATE}>{t(abroad.title)}</span>} subtitle={t("{level} · {n}/{total} right · {points} pts", { level: t(m.label), n: right, total: TARGET, points: score })} onBack={onBack}
        right={<Strikes used={strikes} />} />
      <div role="progressbar" aria-label={t("Right answers")} aria-valuemin={0} aria-valuemax={TARGET} aria-valuenow={right}
        aria-valuetext={t("{n} of {total} right", { n: right, total: TARGET })}
        style={{ margin: "0 16px", height: 4, borderRadius: 999, background: T.line, overflow: "hidden" }}>
        <div className="ca-bar" style={{ height: "100%", width: `${(right / TARGET) * 100}%`, background: m.color }} />
      </div>
      {/* One live region for the round and its result, so both are read aloud. */}
      <div aria-live="polite" style={srOnly}>
        {answer ? `${verdict}. ${strikeLine} ${aside ? `${aside} ` : ""}${endStop(learnLine(abroad, r))}` : `${endStop(r.spoken ?? t("{name}, in {languages}", { name: r.entry.name, languages: langsOf(abroad, r.entry) }))} ${t("Worth {n} points.", { n: worth })}`}
      </div>

      <div className="w-full mx-auto flex flex-col" style={{ maxWidth: 720, padding: "12px 16px 32px", gap: 12 }}>
        <NameCard key={idx} abroad={abroad} round={r} hinted={hinted} worth={answered ? null : worth} />

        {mode === "type" ? (
          <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label htmlFor={field.id} style={srOnly}>{t(field.label)}</label>
            <input id={field.id} ref={inputRef} className="ca-input" value={answered ? answer.given : typed} readOnly={answered}
              onChange={e => setTyped(e.target.value)} placeholder={t(field.placeholder)} autoComplete={field.autoComplete}
              autoCorrect={field.autoCorrect} autoCapitalize={field.autoCapitalize} spellCheck={field.spellCheck}
              enterKeyHint={field.enterKeyHint} aria-invalid={answered && !answer.correct ? true : undefined}
              style={{ width: "100%", height: 52, padding: "0 16px", borderRadius: 12, fontSize: 17, fontWeight: 600, color: T.text, background: T.surface,
                border: `1.5px solid ${answered ? (answer.correct ? T.green : T.danger) : T.line}` }} />
            {!answered && (
              <div style={{ display: "flex", gap: 8 }}>
                <HintButton used={hinted} onClick={() => { setHinted(true); inputRef.current?.focus({ preventScroll: true }) }} />
                <PrimaryButton type="submit" accent={ACC} disabled={!typed.trim()} style={{ flex: 1, width: "auto" }}>{t("Check")}</PrimaryButton>
              </div>
            )}
          </form>
        ) : (
          <>
            <div role="group" aria-label={t(abroad.choicesLabel)} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {r.choices.map((c, i) => {
                const isRight = r.isRight(c)
                const look = !answered ? "idle" : isRight ? "right" : picked === c ? "wrong" : "off"
                // Marked once answered: readable colours, a check or a cross, words (gameUi).
                const mark = look === "right" || look === "wrong" ? look : null
                const tone = mark && answerTone(mark, 0.12)
                return (
                  <button key={c} type="button" disabled={answered} onClick={() => pick(c)}
                    aria-label={`${c}${answerWords(mark)}`}
                    aria-keyshortcuts={String(i + 1)}
                    className="ca-tap ca-choice"
                    style={{ minHeight: 56, padding: "8px 12px", borderRadius: 12, fontWeight: 600, lineHeight: 1.25,
                      // A single long word (Liechtensteinish) a size down, so a 320px phone needn't break it.
                      fontSize: Math.max(...c.split(/\s+/).map(w => w.length)) > 14 ? 14 : 15,
                      cursor: answered ? "default" : "pointer", textAlign: "center", overflowWrap: "anywhere",
                      background: tone ? tone.wash : T.surface, border: `1.5px solid ${tone ? tone.border : T.line}`, color: tone ? tone.ink : look === "off" ? T.muted : T.text }}>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>{c}<AnswerMark verdict={mark} size={14} /></span>
                  </button>
                )
              })}
            </div>
            {!answered && <HintButton used={hinted} onClick={() => setHinted(true)} wide />}
          </>
        )}

        {answer && (
          <div className="ca-fade" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: 16, borderRadius: 12, background: T.surface,
              border: `1px solid ${tint(answer.correct ? T.green : T.danger, 0.45)}` }}>
              <span aria-hidden style={{ flexShrink: 0, width: 28, height: 28, borderRadius: 999, display: "grid", placeItems: "center",
                background: tint(answer.correct ? T.green : T.danger, 0.14), color: answerTone(answer.correct ? "right" : "wrong", 0.14).ink }}>
                {answer.correct ? <Check size={16} strokeWidth={2.4} /> : <X size={16} strokeWidth={2.4} />}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: answerTone(answer.correct ? "right" : "wrong", 0).ink }}>{verdict}</div>
                {strikeLine && <div style={{ marginTop: 2, fontSize: 13, fontWeight: 600, color: T.muted }}>{strikeLine}</div>}
                {aside && <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.45, fontWeight: 600, color: T.text, overflowWrap: "anywhere" }}>{aside}</p>}
                <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.45, color: T.text, overflowWrap: "anywhere" }}>{endStop(learnLine(abroad, r))}</p>
              </div>
            </div>
            <div ref={nextWrap}>
              <PrimaryButton accent={ACC} onClick={next}>{over ? t("See results") : t("Next")}</PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function NameCard({ abroad, round, hinted, worth }: { abroad: AbroadGame; round: AbroadRound; hinted: boolean; worth: number | null }) {
  const { entry } = round
  const lang = entry.langs[0]
  // Sized by the longest word, so a long one (Kaupmannahöfn) fits a phone
  // without breaking, and by the whole name, so a long one stays on two lines.
  const longest = Math.max(...entry.name.split(/[\s-]+/).map(w => w.length))
  const size = Math.min(entry.name.length > 22 ? 26 : entry.name.length > 14 ? 32 : 40,
    longest > 17 ? 22 : longest > 14 ? 26 : longest > 11 ? 30 : longest > 9 ? 34 : 40)
  return (
    <section className="ca-in" aria-label={t(abroad.cardLabel)}
      style={{ padding: "16px 16px 20px", borderRadius: 16, background: T.surface, border: `1px solid ${T.line}`, textAlign: "center",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ alignSelf: "stretch", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
        <span className="geo-micro" style={{ fontSize: 11, color: T.muted, textAlign: "left", minWidth: 0 }}>{round.prompt ?? t("in {languages}", { languages: langsOf(abroad, entry) })}</span>
        <span className="geo-mono" aria-hidden style={{ flexShrink: 0, fontSize: 12, color: T.muted, fontVariantNumeric: "tabular-nums" }}>
          {worth !== null ? t("{n} pts", { n: worth }) : ""}
        </span>
      </div>
      <p lang={lang} className="geo-display" style={{ margin: 0, fontSize: size, fontWeight: 700, lineHeight: 1.15, color: T.text, overflowWrap: "anywhere", hyphens: "auto" }}>
        {entry.name}
      </p>
      {round.context && <p style={{ margin: 0, fontSize: 15, color: T.muted, fontWeight: 500, overflowWrap: "anywhere" }}>{round.context}</p>}
      {entry.roman && (
        <p style={{ margin: 0, fontSize: 17, color: T.muted, fontWeight: 500, overflowWrap: "anywhere" }}>
          <span style={srOnly}>{t("In Latin letters:")} </span><span lang={`${lang}-Latn`}>{entry.roman}</span>
        </p>
      )}
      {hinted && <p className="ca-fade" style={{ margin: 0, fontSize: 14, color: ACC, fontWeight: 600 }}>{round.hint}</p>}
    </section>
  )
}

function HintButton({ used, onClick, wide = false }: { used: boolean; onClick: () => void; wide?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={used} className="ca-tap ca-hint"
      aria-label={used ? t("Hint used") : t("Hint, for half points")}
      style={{ height: 52, padding: "0 16px", borderRadius: 12, flexShrink: 0, width: wide ? "100%" : "auto",
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 14, fontWeight: 600,
        background: used ? T.surfaceHi : T.surface, border: `1px solid ${used ? T.line : tint(ACC, 0.4)}`, color: used ? T.dim : ACC,
        cursor: used ? "default" : "pointer" }}>
      <Lightbulb size={16} strokeWidth={1.8} aria-hidden /> {used ? t("Hint used") : t("Hint · half points")}
    </button>
  )
}

/* ── Result: won or out, the score, and every name played. ──────────────── */
function Result({ abroad, game, outcome, onBack, onAgain, onChange }:
  { abroad: AbroadGame; game: Game; outcome: Outcome; onBack: () => void; onAgain: () => void; onChange: () => void }) {
  const { tier, mode, rounds } = game
  const { answers, state, best, beat } = outcome
  const score = scoreOf(answers)
  const right = answers.filter(a => a.correct).length
  const strikes = answers.length - right
  const won = state === "won"
  const played = rounds.slice(0, answers.length)

  return (
    <>
      <ScreenHeader title={<span style={HYPHENATE}>{t(abroad.title)}</span>} subtitle={t("Results · {level} · {mode}", { level: t(TIER_META[tier].label), mode: t(MODE_LABEL[mode]) })} onBack={onBack} />
      <div className="w-full mx-auto flex flex-col" style={{ maxWidth: 720, padding: "4px 16px 32px", gap: 12 }}>
        <ResultCard share={{ id: abroad.id, score: t("{n} right", { n: right }), points: score, details: [t(TIER_META[tier].label), t(MODE_LABEL[mode])], rounds: answers.map(a => a.correct) }}>
          <ResultHeader icon={won ? "trophy" : "x"} accent={won ? T.gold : T.danger}
            eyebrow={beat ? t("New best") : won ? t("Ten right") : strikes >= STRIKES ? t("Three strikes") : t(abroad.outOf)}
            title={won ? t("You made it: {n} points", { n: score }) : t("Out with {n} right", { n: right })}
            score={won
              ? (strikes === 0 ? t("No strikes · best {best}", { best }) : t(["{n} strike · best {best}", "{n} strikes · best {best}"], { n: strikes, best }))
              : t("{n} points · best {best}", { n: score, best })} />
          <ResultDots results={answers.map(a => a.correct)} />
        </ResultCard>

        <section aria-labelledby="ca-learned" style={{ borderRadius: 16, background: T.surface, border: `1px solid ${T.line}`, padding: "16px 16px 8px" }}>
          <h3 id="ca-learned" className="geo-micro" style={{ margin: "0 0 4px", fontSize: 11, color: T.muted }}>{t("You learned")}</h3>
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {played.map((r, i) => {
              const a = answers[i]
              return (
                <li key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderTop: i ? `1px solid ${T.line}` : "none" }}>
                  <span style={{ flexShrink: 0, display: "flex", color: a.correct ? T.green : T.danger }}>
                    {a.correct ? <Check size={16} strokeWidth={2.4} aria-hidden /> : <X size={16} strokeWidth={2.4} aria-hidden />}
                    <span style={srOnly}>{a.correct ? t("Right:") : t("Missed:")}</span>
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span lang={r.entry.langs[0]} className="geo-display" style={{ display: "block", fontSize: 16, fontWeight: 700, color: T.text, overflowWrap: "anywhere" }}>{r.entry.name}</span>
                    <span style={{ display: "block", fontSize: 12, color: T.muted, marginTop: 2 }}>
                      {r.entry.roman && <><span lang={`${r.entry.langs[0]}-Latn`}>{r.entry.roman}</span> · </>}{r.context ?? langsOf(abroad, r.entry)}
                    </span>
                  </span>
                  <span style={{ flexShrink: 0, maxWidth: "45%", textAlign: "right", fontSize: 15, fontWeight: 700, color: T.text, overflowWrap: "anywhere" }}>
                    <span style={srOnly}>{t("is")} </span>{r.answer}
                    {r.where && <span style={{ display: "block", fontSize: 12, fontWeight: 400, color: T.muted }}>{r.where}</span>}
                  </span>
                </li>
              )
            })}
          </ol>
        </section>

        <PrimaryButton accent={ACC} onClick={onAgain}>{t("Play again")}</PrimaryButton>
        <SecondaryButton onClick={onChange}>{t("Change difficulty")}</SecondaryButton>
      </div>
    </>
  )
}
