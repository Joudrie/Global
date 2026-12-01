import { useState, useMemo } from "react"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import { FLAG_ATTRIBS, STRIPES_V } from "../data/flagAttribs"
import { todayString, shuffleWithSeed } from "../utils/prng"
import { T, ACCENT, tint } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, SecondaryButton, GameIcon, DidYouMean } from "./gameUi"

import { didYouMean, matchNames, pickOnEnter } from "../utils/pickOnEnter"
import { unlockAchievement } from "../profile/achievements"
import { nameOf } from "../i18n/places"
import { t, msg, lang, locale } from "../i18n"

interface Props { onBack: () => void }

const ACC = ACCENT.today

const ELIGIBLE = FLAGS.filter(f => FLAG_ATTRIBS[f.code])
const MAX_GUESSES = 6

type Tile = "hit" | "near" | "miss"
// Wordle-style semantics kept, remapped so they read on the token palette.
const TILE_BG: Record<Tile, string> = { hit: T.green, near: T.gold, miss: T.line }
const TILE_EMOJI: Record<Tile, string> = { hit: "🟩", near: "🟨", miss: "⬛" }
// What a screen reader hears for each tile (the legend under the box, in words).
const TILE_WORD: Record<Tile, string> = { hit: msg("match"), near: msg("partial colours"), miss: msg("no match") }

const swatch = (c: string) => ({ width: 10, height: 10, borderRadius: 3, display: "inline-block", background: c })

// Attribute columns shown per guess. icon: a LineIcon name; label: what it means.
const COLS: { key: string; icon: string; label: string }[] = [
  { key: "colors",   icon: "palette", label: msg("Colours") },
  { key: "stripesH", icon: "rows",    label: msg("Horizontal stripes") },
  { key: "stripesV", icon: "columns", label: msg("Vertical stripes") },
  { key: "cross",    icon: "plus",    label: msg("Cross") },
  { key: "star",     icon: "star",    label: msg("Star") },
  { key: "crescent", icon: "moon",    label: msg("Crescent") },
  { key: "emblem",   icon: "shield",  label: msg("Emblem") },
  { key: "region",   icon: "globe",   label: msg("Region") },
]

function compare(guess: FlagRecord, target: FlagRecord): Record<string, Tile> {
  const ga = FLAG_ATTRIBS[guess.code], ta = FLAG_ATTRIBS[target.code]
  const shared = ga.colors.filter(c => ta.colors.includes(c)).length
  const colorTile: Tile =
    shared === ta.colors.length && ga.colors.length === ta.colors.length ? "hit"
    : shared > 0 ? "near" : "miss"
  const bin = (a: boolean, b: boolean): Tile => a === b ? "hit" : "miss"
  return {
    colors: colorTile,
    stripesH: bin(ga.stripes, ta.stripes),
    stripesV: bin(STRIPES_V.has(guess.code), STRIPES_V.has(target.code)),
    cross: bin(ga.cross, ta.cross),
    star: bin(ga.star, ta.star),
    crescent: bin(ga.crescent, ta.crescent),
    emblem: bin(ga.emblem, ta.emblem),
    region: guess.region === target.region ? "hit" : "miss",
  }
}

const TILE_GRID = `repeat(${COLS.length}, 1fr)`

/** "2026-12-01" as a short date in the language in use ("1. Dez. 2026"). */
function shortDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  try { return new Date(y, m - 1, d).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" }) } catch { return iso }
}

interface Guess { flag: FlagRecord; tiles: Record<string, Tile> }

// Today's guesses are kept on this device, so leaving and coming back doesn't
// hand out a fresh six tries on a puzzle that's already won or lost.
const STORE_KEY = "globalio_flagle_v1"
function loadGuesses(date: string, target: FlagRecord): Guess[] {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || "null") as { date: string; codes: string[] } | null
    if (!s || s.date !== date || !Array.isArray(s.codes)) return []
    return s.codes.map(c => ELIGIBLE.find(f => f.code === c)).filter((f): f is FlagRecord => !!f)
      .slice(0, MAX_GUESSES).map(f => ({ flag: f, tiles: compare(f, target) }))
  } catch { return [] }
}
function saveGuesses(date: string, guesses: Guess[]) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ date, codes: guesses.map(g => g.flag.code) })) } catch { /* not saved */ }
}

export default function FlagleScreen({ onBack }: Props) {
  const today = todayString()
  const target = useMemo(() => shuffleWithSeed(ELIGIBLE, "flagle-" + today)[0], [today])

  const [guesses, setGuesses] = useState<Guess[]>(() => loadGuesses(today, target))
  const [input, setInput] = useState("")
  const [showDrop, setShowDrop] = useState(false)
  const [maybe, setMaybe] = useState<FlagRecord[]>([])

  const guessedCodes = useMemo(() => new Set(guesses.map(g => g.flag.code)), [guesses])
  const won = guesses.some(g => g.flag.code === target.code)
  const finished = won || guesses.length >= MAX_GUESSES

  const matches = useMemo(() => {
    // Only flags the puzzle can compare; others used to be offered and then silently ignored.
    return matchNames(ELIGIBLE.filter(f => !guessedCodes.has(f.code)), input, 6)
  }, [input, guessedCodes])

  const submit = (f: FlagRecord) => {
    if (finished || guessedCodes.has(f.code)) return
    if (!FLAG_ATTRIBS[f.code]) return
    const next = [...guesses, { flag: f, tiles: compare(f, target) }]
    setGuesses(next); saveGuesses(today, next)
    if (f.code === target.code) unlockAchievement("flagle-win", ...(next.length <= 3 ? ["flagle-3"] : []), ...(next.length <= 2 ? ["flagle-2"] : []))
    setInput(""); setShowDrop(false); setMaybe([])
  }

  // The newest guess, read out once it's in: the tiles' colours, in words.
  const lastGuess = guesses[guesses.length - 1]
  const said = lastGuess
    ? t("{country}: {clues}.", { country: nameOf(lastGuess.flag), clues: COLS.map(c => t("{label} {word}", { label: t(c.label), word: t(TILE_WORD[lastGuess.tiles[c.key]]) })).join(", ") })
    : ""

  // Today's clue grid, one row per guess: no names, so it can't spoil the flag.
  const shareGrid = () => guesses.map(g => COLS.map(c => TILE_EMOJI[g.tiles[c.key]]).join(""))
  // The share text names the day the way the player reads dates ("Dec 1, 2026",
  // "1. Dez. 2026"); utils/resultShare.ts shows a date that isn't ISO as given.
  const shareDay = lang() === "en" ? today : shortDay(today)

  return (
    <div className="min-h-screen flex flex-col"
      style={{ background: T.bg, minHeight: "100vh", color: T.text }}>
      <ScreenHeader title={t("Flagle")} onBack={onBack} subtitle={t("Daily flag puzzle")}
        right={<HeaderStat accent={ACC}>{Math.min(guesses.length + (finished ? 0 : 1), MAX_GUESSES)} / {MAX_GUESSES}</HeaderStat>} />

      <div className="flex flex-col items-center px-4 gap-3">
        {/* Column legend */}
        <div className="grid w-full max-w-sm items-center" style={{ gridTemplateColumns: TILE_GRID, gap: 4 }}>
          {COLS.map(c => <div key={c.key} title={t(c.label)} aria-hidden style={{ display: "flex", justifyContent: "center", color: ACC }}><GameIcon name={c.icon} size={15} /></div>)}
        </div>

        {/* Guess rows */}
        {/* Guess rows: the name gets its own full-width line so it's never cut off on a phone */}
        {guesses.map((g, gi) => (
          <div key={gi} className="w-full max-w-sm flex flex-col" style={{ gap: 4 }}>
            <div className="flex items-center gap-2 min-w-0">
              <img src={g.flag.flagUrl} alt="" style={{ width: 22, height: 14, objectFit: "contain", borderRadius: 2, flexShrink: 0 }} />
              <span style={{ color: T.text, fontSize: 12, fontWeight: 600, lineHeight: 1.25, overflowWrap: "anywhere" }}>{nameOf(g.flag)}</span>
            </div>
            <div className="grid items-center" style={{ gridTemplateColumns: TILE_GRID, gap: 4 }}>
            {COLS.map(c => (
              <div key={c.key} role="img" aria-label={t("{label}: {word}", { label: t(c.label), word: t(TILE_WORD[g.tiles[c.key]]) })} style={{
                height: 28, borderRadius: 4, background: TILE_BG[g.tiles[c.key]],
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 9, color: T.onAccent, fontWeight: 700,
              }}>{g.tiles[c.key] === "hit" ? "" : g.tiles[c.key] === "near" ? "~" : ""}</div>
            ))}
            </div>
          </div>
        ))}

        {/* Empty rows */}
        {!finished && Array.from({ length: MAX_GUESSES - guesses.length }).map((_, i) => (
          <div key={i} aria-hidden className="grid w-full max-w-sm" style={{ gridTemplateColumns: TILE_GRID, gap: 4 }}>
            {COLS.map(c => <div key={c.key} style={{ height: 28, borderRadius: 4, background: T.surface, border: `1px solid ${T.line}` }} />)}
          </div>
        ))}

        <p role="status" className="sr-only">{said}</p>

        {/* Input or result */}
        {!finished ? (
          <div className="w-full max-w-sm relative mt-1">
            <input aria-label={t("Type a country")} value={input} autoComplete="off"
              onChange={e => { setInput(e.target.value); setShowDrop(true); setMaybe([]) }}
              onFocus={() => setShowDrop(true)} onBlur={() => setTimeout(() => setShowDrop(false), 150)}
              onKeyDown={e => {
                if (e.key !== "Enter") return
                const pick = pickOnEnter(matches, input)
                if (pick) submit(pick)
                // Typos checked against every flag, so a country Flagle can't
                // compare is never swapped for a lookalike name.
                else if (!matches.length) setMaybe(didYouMean(FLAGS, input).filter(f => FLAG_ATTRIBS[f.code] && !guessedCodes.has(f.code)))
              }}
              placeholder={t("Guess a country…")}
              className="w-full px-4 py-3 rounded-xl outline-none font-semibold"
              style={{ background: T.surface, border: `1.5px solid ${T.line}`, color: T.text, fontSize: 16 }} />
            {showDrop && matches.length > 0 && (
              <div className="absolute left-0 right-0 bottom-full mb-1 rounded-xl overflow-hidden z-20"
                style={{ background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 -8px 32px ${tint(T.text, 0.25)}` }}>
                {matches.map(f => (
                  <button key={f.code} onMouseDown={() => submit(f)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:brightness-125"
                    style={{ background: "transparent", borderBottom: `1px solid ${T.line}` }}>
                    <img src={f.flagUrl} alt="" style={{ width: 30, height: 20, objectFit: "cover", borderRadius: 3 }} />
                    <span style={{ color: T.text, fontWeight: 600, fontSize: 13 }}>{nameOf(f)}</span>
                  </button>
                ))}
              </div>
            )}
            <DidYouMean options={maybe} onPick={submit} accent={ACC} />
            <p className="text-xs text-center mt-2 flex items-center justify-center gap-3" style={{ color: T.muted }}>
              <span className="inline-flex items-center gap-1.5"><span style={swatch(T.green)} /> {t(TILE_WORD.hit)}</span>
              <span className="inline-flex items-center gap-1.5"><span style={swatch(T.gold)} /> {t(TILE_WORD.near)}</span>
              <span className="inline-flex items-center gap-1.5"><span style={swatch(T.line)} /> {t(TILE_WORD.miss)}</span>
            </p>
          </div>
        ) : (
          <div className="w-full max-w-sm flex flex-col items-center gap-3 mt-1">
            <ResultCard style={{ width: "100%" }}
              share={{ date: shareDay, score: won ? guesses.length : "X", total: MAX_GUESSES, grid: shareGrid() }}>
              <ResultHeader icon={won ? "trophy" : "flagle"} accent={won ? T.green : T.danger}
                eyebrow={won ? t("Solved in {n}", { n: guesses.length }) : t("Out of guesses")}
                title={nameOf(target)} />
              <img src={target.flagUrl} alt={nameOf(target)}
                style={{ width: 120, height: 80, objectFit: "cover", borderRadius: 8, margin: "0 auto", border: `1px solid ${T.line}` }} />
            </ResultCard>
            <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
            <p className="text-xs text-center" style={{ color: T.dim }}>{t("New flag every day · come back tomorrow")}</p>
          </div>
        )}
      </div>
    </div>
  )
}
