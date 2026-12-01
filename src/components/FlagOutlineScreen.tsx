import { useState, useMemo, useRef } from "react"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, PrimaryButton, SecondaryButton, DidYouMean } from "./gameUi"
import { didYouMean, isExactName, matchNames, normName, pickOnEnter } from "../utils/pickOnEnter"
import { nameOf } from "../i18n/places"
import { t } from "../i18n"
import { tr } from "../i18n/react"

const ACC = ACCENT.codex
const MAX = 6


function shuffle<X>(a: X[]): X[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}
function makeDealer() {
  let bag: FlagRecord[] = []
  return () => { if (!bag.length) bag = shuffle(FLAGS); return bag.pop()! }
}
const deal = makeDealer()

// The country a guess names: its name, another name ("USA", "Ivory Coast") or its code.
// A past guess (kept by its English name) as the language in use names it.
const shownName = (english: string) => { const f = FLAGS.find(x => x.name === english); return f ? nameOf(f) : english }

const countryNamed = (input: string): FlagRecord | undefined =>
  FLAGS.find(f => isExactName(f, input)) ?? FLAGS.find(f => f.code.toLowerCase() === normName(input))

export default function FlagOutlineScreen({ onBack }: { onBack: () => void }) {
  const [answer, setAnswer] = useState(deal)
  const [guesses, setGuesses] = useState<string[]>([])
  const [input, setInput] = useState("")
  const [status, setStatus] = useState<"play" | "won" | "lost">("play")
  const [wins, setWins] = useState(0)
  const [note, setNote] = useState("")
  // Names close to a guess that isn't on the list ("Papua New Guinae").
  const [maybe, setMaybe] = useState<FlagRecord[]>([])
  // The suggestion list under the box, as in the other type-in games.
  const [showDrop, setShowDrop] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const matches = useMemo(() => matchNames(FLAGS.filter(f => !guesses.includes(f.name)), input, 6), [input, guesses])
  const wrong = guesses.length
  // Start barely visible (mostly outline), bleed colour in with each miss.
  const reveal = status === "play" ? Math.min(1, 0.1 + wrong * (0.9 / MAX)) : 1
  const src = `/flags/${answer.code.toLowerCase()}.svg`
  const fid = `fo-edge-${answer.code}`

  const submit = () => {
    if (status !== "play" || !input.trim()) return
    // Only a real country costs a guess, and only once. A near miss offers
    // the names it might be, for free.
    const country = pickOnEnter(matches, input) ?? countryNamed(input)
    if (!country) {
      const close = didYouMean(FLAGS, input)
      const fresh = close.filter(f => !guesses.includes(f.name))
      setMaybe(fresh)
      setNote(fresh.length ? "" : close.length ? t("Already guessed {country}", { country: nameOf(close[0]) }) : t("That's not a country on the list"))
      return
    }
    guess(country)
  }
  const guess = (country: FlagRecord) => {
    if (status !== "play") return
    setMaybe([]); setShowDrop(false)
    if (country.code === answer.code) { setStatus("won"); setWins(w => w + 1); setNote(""); return }
    if (guesses.includes(country.name)) { setNote(t("Already guessed {country}", { country: nameOf(country) })); return }
    setNote("")
    const g = [...guesses, country.name]
    setGuesses(g); setInput("")
    if (g.length >= MAX) setStatus("lost")
    else inputRef.current?.focus()
  }
  const giveUp = () => setStatus("lost")
  const giveUpNote = status === "lost" && wrong < MAX
  const next = () => { setAnswer(deal()); setGuesses([]); setInput(""); setNote(""); setMaybe([]); setShowDrop(false); setStatus("play") }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <ScreenHeader title={t("Flag Outline")} subtitle={status === "play" ? t(["{n} guess left", "{n} guesses left"], { n: MAX - wrong }) : nameOf(answer)} onBack={onBack}
        // The flags named this visit: a count, like Province Roulette's "Hits" ("Solved" is a verdict elsewhere).
        right={<HeaderStat label={t("Hits")} accent={ACC}>{wins}</HeaderStat>} />

      <div className="flex-1 flex flex-col items-center px-5 pt-2 pb-10 gap-4">
        <p className="text-sm text-center" style={{ color: T.muted }}>
          {tr("Only the flag's {outlines} show. Guess the country — each miss reveals more colour.", { outlines: <span style={{ color: ACC, fontWeight: 700 }}>{t("outlines")}</span> })}
        </p>

        {/* The flag: edge-filtered outline layer + a colour layer that fades in.
            4:3, the flag artwork's own shape, so it fills the frame with no bars. */}
        <div style={{ width: "100%", maxWidth: 340, aspectRatio: "4 / 3", borderRadius: 10, overflow: "hidden", border: `1px solid ${T.line}`, boxShadow: `0 8px 24px -12px ${tint(T.text, 0.5)}`, background: "#0b0b10" }}>
          <svg viewBox="0 0 320 240" width="100%" height="100%" style={{ display: "block" }}>
            <defs>
              <filter id={fid} x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
                <feColorMatrix type="saturate" values="0" result="g" />
                <feConvolveMatrix in="g" order="3" preserveAlpha="true" kernelMatrix="1 1 1 1 -8 1 1 1 1" result="e" />
                <feComponentTransfer in="e">
                  <feFuncR type="linear" slope="3" /><feFuncG type="linear" slope="3" /><feFuncB type="linear" slope="3" />
                </feComponentTransfer>
              </filter>
            </defs>
            {status === "play" && (
              <image href={src} x="0" y="0" width="320" height="240" preserveAspectRatio="xMidYMid slice" filter={`url(#${fid})`} />
            )}
            <image href={src} x="0" y="0" width="320" height="240" preserveAspectRatio="xMidYMid slice" opacity={reveal} />
          </svg>
        </div>

        {status === "play" ? (
          <>
            {/* Guess box with the app's suggestion list (names only: a flag
                in the list would give the answer away) */}
            <div className="w-full max-w-sm flex gap-2 relative">
              <input ref={inputRef} value={input}
                onChange={e => { setInput(e.target.value); setShowDrop(true); setNote(""); setMaybe([]) }}
                onKeyDown={e => {
                  if (e.key === "Enter") submit()
                  if (e.key === "Escape") { setShowDrop(false); setMaybe([]) }
                }}
                onFocus={() => setShowDrop(true)} onBlur={() => setTimeout(() => setShowDrop(false), 150)}
                placeholder={t("Type a country…")} aria-label={t("Guess the country")} autoComplete="off"
                style={{ flex: 1, minWidth: 0, padding: "0 14px", height: 46, borderRadius: 12, background: T.surface, border: `1px solid ${T.line}`, color: T.text, fontSize: 16 }} />
              <button onClick={submit} disabled={!input.trim()}
                className="px-5 rounded-xl font-bold transition-all active:scale-95"
                style={{ background: input.trim() ? ACC : T.surface, border: input.trim() ? "none" : `1px solid ${T.line}`, color: input.trim() ? T.onAccent : T.dim, fontFamily: FONT.display }}>
                {t("Guess")}
              </button>
              {showDrop && matches.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 rounded-xl overflow-hidden z-10"
                  style={{ background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 8px 32px ${tint(T.text, 0.18)}` }}>
                  {matches.map(f => (
                    <button key={f.code} onMouseDown={() => guess(f)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:brightness-95 transition-all"
                      style={{ background: "transparent", borderBottom: `1px solid ${T.line}` }}>
                      <span style={{ color: T.text, fontWeight: 600 }}>{nameOf(f)}</span>
                      <span style={{ color: T.dim, fontSize: 11, marginLeft: "auto", fontFamily: FONT.mono }}>{f.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {note && <p role="status" className="w-full max-w-sm text-xs" style={{ color: T.muted, marginTop: -8 }}>{note}</p>}
            <DidYouMean options={maybe} onPick={guess} accent={ACC} style={{ width: "100%", maxWidth: 384, marginTop: -8 }} />

            {/* Past wrong guesses */}
            {guesses.length > 0 && (
              <div className="w-full max-w-sm flex flex-col gap-1.5">
                {guesses.map((g, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: T.surface, border: `1px solid ${tint(T.danger, 0.3)}` }}>
                    <span style={{ color: T.danger, fontWeight: 800 }}>✗</span>
                    <span className="text-sm" style={{ color: T.muted }}>{shownName(g)}</span>
                  </div>
                ))}
              </div>
            )}

            <SecondaryButton onClick={giveUp} style={{ maxWidth: 384 }}>{t("Give up")}</SecondaryButton>
          </>
        ) : (
          <div className="w-full max-w-sm flex flex-col gap-3">
            <ResultCard share={{ score: status === "won" ? t("Got it in {n}", { n: wrong + 1 }) : t("Not this time") }}>
              <ResultHeader icon={status === "won" ? "trophy" : "flagoutline"} accent={status === "won" ? T.green : T.danger}
                eyebrow={status === "won" ? t("Got it in {n}", { n: wrong + 1 }) : giveUpNote ? t("The answer") : t("Out of guesses")}
                title={nameOf(answer)} score={t(answer.funFact)} />
            </ResultCard>
            <PrimaryButton onClick={next} accent={ACC}>{t("Next flag →")}</PrimaryButton>
            <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
          </div>
        )}
      </div>
    </div>
  )
}
