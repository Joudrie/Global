import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { ResultCard, ResultHeader, ResultStats, PrimaryButton, SecondaryButton, HeaderStat, DidYouMean } from "./gameUi"
import { didYouMean, matchNames, pickOnEnter } from "../utils/pickOnEnter"
import { loadRecord, raiseRecord, saveRecord } from "../utils/records"
import type { BestRecord } from "../utils/records"
import { nameOf } from "../i18n/places"
import { t, msg, num } from "../i18n"

const ACC = ACCENT.play

interface Props { onBack: () => void }

// Records: a streak is flags named right in a row, its points the sum of
// their scores. The best of each is kept ({ streak, points }, synced like
// every best score).
const BEST_KEY = "globalio_thepeel_best"
const BEST_FIELDS = ["streak", "points"]
interface Run { streak: number; points: number; over: boolean }
interface RunProps {
  run: Run
  best: BestRecord
  /** Fields of the best record the last round raised. */
  raised: string[]
  onRound: (correct: boolean, points: number) => void
}

const CANVAS_W = 300
const CANVAS_H = 190

const BRUSH_SIZES = { small: 5, medium: 22, large: 38 } as const
// The dot drawn on each brush button, in px.
const BRUSH_DOTS = { small: 4, medium: 8, large: 12 } as const
type BrushSize = keyof typeof BRUSH_SIZES
const BRUSH_LABEL: Record<BrushSize, string> = { small: msg("Small"), medium: msg("Medium"), large: msg("Large") }

function scoreFromPct(pct: number): number {
  if (pct < 5)  return 1000
  if (pct < 12) return 900
  if (pct < 22) return 750
  if (pct < 35) return 600
  if (pct < 50) return 400
  if (pct < 70) return 200
  return 100
}

function ThePeelScreenGame({ onBack, onReplay, run, best, raised, onRound }: Props & RunProps & { onReplay: () => void }) {
  const [target]    = useState<FlagRecord>(() => FLAGS[Math.floor(Math.random() * FLAGS.length)])
  const [brushSize, setBrushSize] = useState<BrushSize>('medium')

  const canvasRef        = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed]   = useState(0)
  const [phase, setPhase]         = useState<'scratch' | 'guess' | 'result'>('scratch')
  const [guess, setGuess]         = useState<FlagRecord | null>(null)
  const [score, setScore]         = useState(0)
  const isPointerDown             = useRef(false)

  // Type-in
  const [input, setInput]       = useState("")
  const [showDrop, setShowDrop] = useState(false)
  const [maybe, setMaybe]       = useState<FlagRecord[]>([])
  const inputRef                = useRef<HTMLInputElement>(null)

  const matches = useMemo(() => {
    return matchNames(FLAGS, input, 6)
  }, [input])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    // Opaque scratch cover — ink-dark (game content, must hide the flag)
    ctx.fillStyle = T.text
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
  }, [])

  const scratch = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const x    = (clientX - rect.left) * (CANVAS_W / rect.width)
    const y    = (clientY - rect.top)  * (CANVAS_H / rect.height)

    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, BRUSH_SIZES[brushSize], 0, Math.PI * 2)
    ctx.fill()
    ctx.globalCompositeOperation = 'source-over'

    const data  = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data
    const step  = 8
    let cleared = 0, total = 0
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] < 128) cleared++
      total++
    }
    setRevealed(Math.round((cleared / total) * 100))
  }, [brushSize])

  // Scratching only counts in the scratch phase; "keep scratching" goes back to it.
  const onMouseDown  = (e: React.MouseEvent)  => { if (phase !== 'scratch') return; isPointerDown.current = true;  scratch(e.clientX, e.clientY) }
  const onMouseMove  = (e: React.MouseEvent)  => { if (isPointerDown.current && phase === 'scratch') scratch(e.clientX, e.clientY) }
  const onMouseUp    = ()                     => { isPointerDown.current = false }
  // No preventDefault: React's touch listeners are passive, and the canvas's
  // touch-action: none already stops the page scrolling.
  const onTouchStart = (e: React.TouchEvent) => { if (phase !== 'scratch') return; isPointerDown.current = true; scratch(e.touches[0].clientX, e.touches[0].clientY) }
  const onTouchMove  = (e: React.TouchEvent) => { if (isPointerDown.current && phase === 'scratch') scratch(e.touches[0].clientX, e.touches[0].clientY) }
  const onTouchEnd   = ()                    => { isPointerDown.current = false }

  const handleGuess = (flag: FlagRecord) => {
    const s = flag.code === target.code ? scoreFromPct(revealed) : 0
    setGuess(flag)
    setScore(s)
    setPhase('result')
    onRound(flag.code === target.code, s)
    setInput("")
    setShowDrop(false)
    setMaybe([])
  }

  const right = guess?.code === target.code
  const newBest = raised.length > 0

  return (
    <div className="min-h-screen flex flex-col"
      style={{ background: T.bg, minHeight: "100vh", color: T.text }}>

      <ScreenHeader title={t("The Peel")} onBack={onBack}
        subtitle={<>
          <span data-peel-best>{t("Best {n}", { n: best.streak })}</span>
          {" · "}
          {phase === 'scratch'
            ? <span style={{ color: ink(ACC) }}>{revealed < 5 ? t("Scratch to reveal") : t("{pct}% — guess for {points} pts", { pct: revealed, points: scoreFromPct(revealed) })}</span>
            : phase === 'result'
              ? <span style={{ fontWeight: 700, color: right ? T.green : T.danger }}>
                  {right ? t("Right · {points} pts", { points: score }) : t("Wrong flag")}
                </span>
              : <span>{t("{pct}% revealed", { pct: revealed })}</span>}
        </>}
        right={<HeaderStat label={t("Streak")} accent={ACC}>{run.over ? 0 : run.streak}</HeaderStat>} />

      <div className="flex flex-col items-center gap-4 px-5">

        {/* Flag + canvas */}
        <div style={{
          width: CANVAS_W, height: CANVAS_H, position: 'relative', borderRadius: 12,
          overflow: 'hidden',
          border: phase === 'result'
            ? `2px solid ${guess?.code === target.code ? T.green : T.danger}`
            : `2px solid ${T.line}`,
          boxShadow: `0 10px 28px -12px ${tint(T.text, 0.5)}`, userSelect: 'none',
        }}>
          <img src={target.flagUrl} alt={t("hidden flag")}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <canvas ref={canvasRef}
            width={CANVAS_W} height={CANVAS_H}
            style={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              cursor: 'crosshair', touchAction: 'none',
              display: phase === 'result' ? 'none' : 'block',
            }}
            onMouseDown={onMouseDown} onMouseMove={onMouseMove}
            onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
            onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
          />
        </div>

        {/* Brush size + score legend */}
        {phase === 'scratch' && (
          <div className="w-full max-w-sm flex flex-col gap-2">
            {/* Brush sizes: a dot drawn to scale beside each name (they were
                text glyphs, "·", "○" and "◯", that didn't line up). */}
            <div className="flex items-center gap-2" role="group" aria-label={t("Brush size")}>
              <span className="text-xs" style={{ color: T.muted }}>{t("Brush")}</span>
              {(Object.keys(BRUSH_SIZES) as BrushSize[]).map(sz => {
                const on = brushSize === sz
                return (
                  <button key={sz} onClick={() => setBrushSize(sz)} aria-pressed={on}
                    className="flex-1 flex items-center justify-center gap-2 rounded-lg text-xs font-bold transition-colors duration-150 motion-reduce:transition-none"
                    style={{
                      minHeight: 40, padding: '0 8px',
                      background: on ? ink(ACC, T.onAccent) : T.surface,
                      color: on ? T.onAccent : T.muted,
                      border: `1px solid ${on ? ink(ACC, T.onAccent) : T.line}`,
                    }}>
                    <span aria-hidden style={{ width: BRUSH_DOTS[sz], height: BRUSH_DOTS[sz], borderRadius: 999, flexShrink: 0, background: on ? T.onAccent : T.muted }} />
                    {t(BRUSH_LABEL[sz])}
                  </button>
                )
              })}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: t('<5%'), pts: '1000', color: T.green },
                { label: t('5–22%'), pts: '750–900', color: ACC },
                { label: t('22–50%'), pts: '400–600', color: T.gold },
                { label: t('50%+'), pts: '100–200', color: T.danger },
              ].map(({ label, pts, color }) => (
                <div key={label} className="rounded-lg text-center"
                  style={{ background: T.surface, border: `1px solid ${tint(color, 0.35)}`, color: ink(color), padding: '5px 3px', lineHeight: 1.25 }}>
                  <div style={{ fontSize: 10, fontWeight: 700 }}>{label}</div>
                  <div style={{ fontSize: 9.5, fontFamily: FONT.mono }}>{pts}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === 'scratch' && (
          <PrimaryButton onClick={() => setPhase('guess')} accent={ACC} style={{ maxWidth: 384 }}>
            {t("Make my guess →")}
          </PrimaryButton>
        )}

        {/* Guess phase — type-in */}
        {phase === 'guess' && (
          <div className="w-full max-w-sm relative">
            <p className="text-sm text-center mb-3 font-semibold" style={{ color: T.muted }}>
              {t("Which flag did you reveal?")}{" "}
              <button onClick={() => { setPhase('scratch'); setInput(""); setShowDrop(false); setMaybe([]) }} className="geo-tap"
                style={{ color: ACC, fontWeight: 600, background: "transparent", minHeight: 32 }}>{t("← keep scratching")}</button>
            </p>
            <input aria-label={t("Type a country")}
              ref={inputRef}
              autoFocus
              value={input}
              onChange={e => { setInput(e.target.value); setShowDrop(true); setMaybe([]) }}
              onKeyDown={e => {
                if (e.key === "Enter") {
                  const pick = pickOnEnter(matches, input)
                  if (pick) handleGuess(pick); else if (!matches.length) setMaybe(didYouMean(FLAGS, input))
                }
                if (e.key === "Escape") { setInput(""); setShowDrop(false); setMaybe([]) }
              }}
              onFocus={() => setShowDrop(true)}
              onBlur={() => setTimeout(() => setShowDrop(false), 150)}
              placeholder={t("Type a country name or code…")}
              autoComplete="off"
              className="w-full px-4 py-3.5 rounded-xl outline-none font-semibold"
              style={{ background: T.surface, border: `1.5px solid ${T.line}`, color: T.text, fontSize: 16 }}
            />
            {showDrop && matches.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 rounded-xl overflow-hidden z-10"
                style={{ background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 8px 32px ${tint(T.text, 0.25)}` }}>
                {matches.map(flag => (
                  <button key={flag.code}
                    onMouseDown={() => handleGuess(flag)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:brightness-125 transition-all"
                    style={{ background: "transparent", borderBottom: `1px solid ${T.line}` }}>
                    <span style={{ color: T.text, fontWeight: 600 }}>{nameOf(flag)}</span>
                    <span style={{ color: T.dim, fontSize: 11, marginLeft: "auto" }}>{flag.code}</span>
                  </button>
                ))}
              </div>
            )}
            <DidYouMean options={maybe} onPick={handleGuess} accent={ACC} />
          </div>
        )}

        {/* Result */}
        {phase === 'result' && (
          <div className="w-full max-w-sm flex flex-col gap-3">
            {/* Shared when the streak ends, so every right flag stays one tap from the next. */}
            <ResultCard share={right ? undefined : { score: `Streak ${run.streak}`, points: run.points }}>
              <ResultHeader icon={right ? "check" : "x"} accent={right ? T.green : T.danger}
                eyebrow={newBest ? t("New best!") : right && score === 1000 ? t("Perfect peel, under 5%") : !right && run.streak > 0 ? t("Streak over") : undefined}
                title={t("{points} pts", { points: right ? score : 0 })}
                score={right
                  ? t("{country}: you revealed {pct}%", { country: nameOf(target), pct: revealed })
                  : t("That was {country}. You guessed {guess}.", { country: nameOf(target), guess: guess ? nameOf(guess) : "" })} />
              <ResultStats stats={[
                { label: right ? t("Streak") : t("Final streak"), value: run.streak, accent: raised.includes("streak") ? T.green : ACC },
                { label: t("Streak points"), value: num(run.points), accent: raised.includes("points") ? T.green : T.text },
              ]} />
              <div data-peel-record style={{ textAlign: "center", fontSize: 13, color: T.muted, fontVariantNumeric: "tabular-nums" }}>
                {t("Best: {n} in a row · {points} pts", { n: best.streak, points: num(best.points) })}
              </div>
            </ResultCard>
            <PrimaryButton onClick={onReplay} accent={ACC}>{t("New flag")}</PrimaryButton>
            <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ThePeelScreen({ onBack }: Props) {
  const [replayKey, setReplayKey] = useState(0)
  const [run, setRun] = useState<Run>({ streak: 0, points: 0, over: false })
  const [best, setBest] = useState<BestRecord>(() => loadRecord(BEST_KEY, BEST_FIELDS))
  const [raised, setRaised] = useState<string[]>([])

  // A right guess extends the streak (and is saved straight away if it's a
  // record); a wrong one ends it, and the result shows the streak that ended.
  const onRound = (correct: boolean, points: number) => {
    if (!correct) { setRun(r => ({ ...r, over: true })); setRaised([]); return }
    const next = { streak: run.streak + 1, points: run.points + points, over: false }
    setRun(next)
    const r = raiseRecord(loadRecord(BEST_KEY, BEST_FIELDS), { streak: next.streak, points: next.points })
    if (r.raised.length) { saveRecord(BEST_KEY, r.next); setBest(r.next) }
    setRaised(r.raised)
  }
  const replay = () => {
    if (run.over) setRun({ streak: 0, points: 0, over: false })
    setRaised([])
    setReplayKey(k => k + 1)
  }

  return <ThePeelScreenGame key={replayKey} onBack={onBack} onReplay={replay}
    run={run} best={best} raised={raised} onRound={onRound} />
}
