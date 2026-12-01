import { Fragment, useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties, FormEvent, KeyboardEvent } from "react"
import { Columns3, Eye, EyeOff, Globe2, Leaf, Moon, Mountain, PawPrint, Plus, Rows3, Shield, Slash, Star, Sun, TreePalm, Triangle, Users, Palette } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import {
  CELLS, FLAG_GRID_DAYS_KEY, FLAG_GRID_KEY, GUESSES, MAX_SCORE, RARITY_NOTE, SIZE,
  cellAnswers, countryName, gridDate, gridFor, gridScore, gridShare, judge, progress, rarity, readDays, readSaved, rulesOf, streak,
} from "../utils/flagGrid"
import type { Criterion, Guess, Saved } from "../utils/flagGrid"
import { didYouMean, isExactName, matchNames, pickOnEnter } from "../utils/pickOnEnter"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { DidYouMean, HeaderStat, PrimaryButton, ResultHeader, ResultStats, SecondaryButton, ShareResultButton } from "./gameUi"
import FlagImage from "./FlagImage"
import { nameOf } from "../i18n/places"
import { t, lang, locale, punct } from "../i18n"
import { tr } from "../i18n/react"

/* Flag Grid: a daily 3×3 grid. Each row and column has a rule; a square takes
   a country that fits both. Tap a square, type a country (the app's own
   suggestion list, names only), nine guesses in all, each country once.
   After the game: how many countries fit each square, how rare each pick
   was, the score, Share result and Show answers.

   Rules, grids and scoring: utils/flagGrid.ts. Saved per day in
   globalio_flaggrid_v1, finished days in globalio_flaggrid_days. */

const ACC = ACCENT.today

// A small picture for each rule: a line icon, or a swatch for a colour.
const ICONS: Record<string, LucideIcon> = {
  hstripes: Rows3, vstripes: Columns3, star: Star, crescent: Moon, cross: Plus, emblem: Shield, animal: PawPrint,
  sun: Sun, plant: Leaf, hoist: Triangle, diagonal: Slash, twocolours: Palette, fourcolours: Palette,
  landlocked: Mountain, island: TreePalm, bigpop: Users, smallpop: Users,
}
// Flag pigments for the colour rules (scene colours, like a poster's).
const SWATCH: Record<string, string> = {
  red: "#CE1126", white: "#FFFFFF", blue: "#0039A6", green: "#009A44", yellow: "#FCD116", black: "#111111", orange: "#FF8200",
}

function RuleMark({ c, size = 15 }: { c: Criterion; size?: number }) {
  if (c.kind === "colour") {
    const hue = SWATCH[c.id.replace(/^no/, "")] ?? T.dim
    const not = c.id.startsWith("no")
    return (
      <span aria-hidden style={{ width: size, height: size, borderRadius: 999, flexShrink: 0, display: "inline-block",
        border: `1px solid ${tint(T.text, 0.45)}`,
        background: not ? `linear-gradient(135deg, transparent 44%, ${T.text} 44%, ${T.text} 56%, transparent 56%), ${hue}` : hue }} />
    )
  }
  const Icon = c.kind === "region" ? Globe2 : ICONS[c.id] ?? Globe2
  return <Icon aria-hidden size={size} strokeWidth={1.8} color={ACC_INK} style={{ flexShrink: 0, transform: c.id === "hoist" ? "rotate(90deg)" : undefined }} />
}
const ACC_INK = ink(ACC)

const STYLES = `
  .fg-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .fg-corner { display: none; }
  .fg-rowhead { grid-column: 1 / -1; flex-direction: row; align-items: center; padding: 6px 2px 0; }
  @media (min-width: 390px) {
    .fg-grid { grid-template-columns: clamp(72px, 20%, 112px) repeat(3, minmax(0, 1fr)); }
    .fg-corner { display: block; }
    .fg-rowhead { grid-column: auto; flex-direction: column; align-items: flex-start; justify-content: center; padding: 0 2px; }
  }
  .fg-cell { transition: border-color 150ms ease-out, background-color 150ms ease-out; }
  .fg-cell:focus-visible, .fg-tap:focus-visible, .fg-input:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
  @media (hover: hover) {
    .fg-cell:not([aria-pressed="true"]):hover { border-color: ${T.lineHi} !important; background: ${T.surfaceHi} !important; }
    .fg-drop button:hover { background: ${T.surfaceHi}; }
    .fg-link:hover { color: ${T.text}; }
  }
  .fg-drop button:focus-visible { background: ${T.surfaceHi}; outline: none; }
  .fg-input { outline: none; }
  @media (prefers-reduced-motion: reduce) { .fg-cell { transition: none; } }
`

const srOnly: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }

const load = (key: string): string | null => { try { return localStorage.getItem(key) } catch { return null } }
const store = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* not saved */ } }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
/** "2026-11-30" → "Mon, Nov 30" (in German "Mo., 30. Nov."). */
const dayLabel = (date: string) => {
  const [y, m, d] = date.split("-").map(Number)
  if (lang() !== "en") {
    try { return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale(), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) } catch { /* below */ }
  }
  return `${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${MONTHS[m - 1]} ${d}`
}
const cellLabel = (row: Criterion, col: Criterion) => t("Row: {row}, Column: {col}", { row: t(row.label), col: t(col.label) })

interface Props { onBack: () => void; onFinish?: () => void }

export default function FlagGridScreen({ onBack, onFinish }: Props) {
  const [date] = useState(() => gridDate())
  const grid = useMemo(() => gridFor(date), [date])
  const [game, setGame] = useState(() => readSaved(load(FLAG_GRID_KEY), grid))
  const { history, ended } = game
  const [days, setDays] = useState(() => readDays(load(FLAG_GRID_DAYS_KEY)))
  const [sel, setSel] = useState<number | null>(null)
  const [typed, setTyped] = useState("")
  const [drop, setDrop] = useState(false)
  const [close, setClose] = useState<FlagRecord[]>([])
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null)
  const [said, setSaid] = useState("")
  const [confirm, setConfirm] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([])
  const resultRef = useRef<HTMLHeadingElement>(null)

  const p = progress(history, ended)
  const over = p.over
  const score = gridScore(grid, history)
  const filledCount = p.used.size
  const run = streak(days, date)
  // Countries already in the grid drop out of the list.
  const matches = useMemo(() => (typed.trim() ? matchNames(FLAGS.filter(f => !p.used.has(f.code)), typed, 6) : []), [typed, history])
  // The square being filled, readable in the same tap that picked it.
  const selRef = useRef<number | null>(null)
  const choose = (cell: number | null) => { selRef.current = cell; setSel(cell) }

  // A game finished now (not one opened finished): keep the day for the
  // streak, count the play, say how it went.
  const openedOver = useRef(over)
  useEffect(() => {
    if (!over) return
    const all = readDays(load(FLAG_GRID_DAYS_KEY))
    if (!(date in all) || all[date] < score) { all[date] = score; store(FLAG_GRID_DAYS_KEY, all) }
    setDays(all)
    if (openedOver.current) return
    openedOver.current = true
    onFinish?.()
    choose(null); setDrop(false)
    setSaid(t("Grid finished: {n} of {total} squares, rarity {score}.", { n: filledCount, total: CELLS, score }))
    resultRef.current?.focus({ preventScroll: true })
  }, [over])

  const save = (next: Saved) => { store(FLAG_GRID_KEY, next); setGame({ history: next.history, ended: !!next.ended }) }

  const pickCell = (cell: number) => {
    if (over || p.filled[cell]) return
    choose(cell); setNote(null); setClose([]); setConfirm(false)
    // In the tap itself, so a phone raises its keyboard.
    inputRef.current?.focus()
  }

  const guess = (country: FlagRecord) => {
    if (over || sel === null || p.filled[sel]) return
    setDrop(false); setClose([])
    const { row, col } = rulesOf(grid, sel)
    if (p.used.has(country.code)) { setNote({ text: t("{country} is in the grid already. Each country goes in once.", { country: nameOf(country) }), bad: false }); return }
    if (history.some(g => g.cell === sel && g.code === country.code)) { setNote({ text: t("You tried {country} in this square already.", { country: nameOf(country) }), bad: false }); return }
    const verdict = judge(grid, sel, country.code)
    const next: Guess[] = [...history, { cell: sel, code: country.code, ok: verdict.ok }]
    save({ date, history: next, ...(ended ? { ended } : {}) })
    setTyped("")
    const left = Math.max(0, GUESSES - next.length)
    if (verdict.ok) {
      setNote(null)
      const cell = sel
      choose(null)
      setSaid(t(["Right: {country} fits {row} and {col}. {n} guess left.", "Right: {country} fits {row} and {col}. {n} guesses left."], { country: nameOf(country), row: t(row.label), col: t(col.label), n: left }))
      // Back on the grid, on the next empty square.
      const nextCell = [...Array(CELLS).keys()].map(i => (cell + 1 + i) % CELLS).find(i => i !== cell && !p.filled[i])
      if (nextCell !== undefined && left > 0) requestAnimationFrame(() => cellRefs.current[nextCell]?.focus({ preventScroll: true }))
      else inputRef.current?.blur()
    } else {
      const why = (verdict as { why: string }).why
      setNote({ text: why, bad: true })
      setSaid(t(["Not right: {why} {n} guess left.", "Not right: {why} {n} guesses left."], { why, n: left }))
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!typed.trim()) return
    if (sel === null) { setNote({ text: t("Tap a square first."), bad: false }); return }
    const pick = pickOnEnter(matches, typed) ?? FLAGS.find(f => isExactName(f, typed))
    if (pick) { guess(pick); return }
    const near = didYouMean(FLAGS, typed)
    setClose(near)
    setDrop(false)
    setNote(near.length ? null : { text: t("That's not a country on the list."), bad: false })
  }

  const giveUp = () => {
    setConfirm(false)
    save({ date, history, ended: true })
  }

  // Arrow keys move between the empty squares.
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SIZE, ArrowDown: SIZE }[e.key]
    if (!step) return
    const at = cellRefs.current.findIndex(b => b === document.activeElement)
    if (at < 0) return
    e.preventDefault()
    for (let i = at + step; i >= 0 && i < CELLS; i += step) {
      if (Math.abs(step) === 1 && Math.floor(i / SIZE) !== Math.floor(at / SIZE)) break
      if (!p.filled[i]) { cellRefs.current[i]?.focus(); return }
    }
  }

  const selRules = sel === null ? null : rulesOf(grid, sel)
  const share = gridShare(grid, history, run)

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <style>{STYLES}</style>
      <ScreenHeader title={t("Flag Grid")} subtitle={t("Daily · {date}", { date: dayLabel(date) })} onBack={onBack}
        right={<HeaderStat label={t("Guesses")} accent={ACC}>{p.left}</HeaderStat>} />
      <div aria-live="polite" style={srOnly}>{said}</div>

      <div className="w-full mx-auto flex flex-col" style={{ maxWidth: 560, padding: "4px 16px 32px", gap: 16 }}>
        {!over && (
          <section aria-label={t("Your guess")} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: T.muted }}>
              {selRules
                ? tr("Name a country that fits {row} and {col}.", { row: <b style={{ color: T.text }}>{t(selRules.row.label)}</b>, col: <b style={{ color: T.text }}>{t(selRules.col.label)}</b> })
                : t("Tap a square, then name a country whose flag fits its row and its column. {n} guesses; each country once.", { n: GUESSES })}
            </p>
            <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label htmlFor="fg-guess" style={srOnly}>{selRules ? t("A country for {row} and {col}", { row: t(selRules.row.label), col: t(selRules.col.label) }) : t("A country (tap a square first)")}</label>
              <div style={{ position: "relative", display: "flex", gap: 8 }}>
                <input id="fg-guess" ref={inputRef} className="fg-input" value={typed}
                  onChange={e => { setTyped(e.target.value); setDrop(true); setClose([]); setNote(null) }}
                  onFocus={() => {
                    setDrop(true)
                    // Typing with no square picked: start on the first empty one.
                    if (selRef.current === null) { const first = p.filled.findIndex(c => !c); if (first >= 0) choose(first) }
                  }}
                  onBlur={() => setTimeout(() => setDrop(false), 150)}
                  onKeyDown={e => {
                    if (e.key !== "Escape") return
                    const back = sel
                    setTyped(""); setDrop(false); setClose([]); choose(null)
                    if (back !== null) cellRefs.current[back]?.focus()
                  }}
                  placeholder={t("Type a country")} autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} enterKeyHint="go"
                  aria-autocomplete="list" aria-controls={drop && matches.length > 0 ? "fg-drop" : undefined}
                  style={{ flex: 1, minWidth: 0, height: 52, padding: "0 12px", borderRadius: 12, fontSize: 16, fontWeight: 600, color: T.text,
                    background: T.surface, border: `1.5px solid ${note?.bad ? T.danger : selRules ? ACC : T.line}` }} />
                {/* Snug padding, so a longer word ("Comprobar", "Prüfen") leaves the box room for its placeholder at 320px. */}
                <PrimaryButton type="submit" accent={ACC} disabled={!typed.trim()} style={{ width: "auto", flexShrink: 0, padding: "0 14px" }}>{t("Check")}</PrimaryButton>
                {drop && matches.length > 0 && (
                  <div id="fg-drop" className="fg-drop" role="listbox" aria-label={t("Countries")}
                    style={{ position: "absolute", left: 0, right: 0, top: "100%", marginTop: 4, zIndex: 10, borderRadius: 12, overflow: "hidden",
                      background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 8px 24px -8px ${tint(T.text, 0.35)}` }}>
                    {matches.map(c => (
                      <button key={c.code} type="button" role="option" aria-selected={false} onMouseDown={e => e.preventDefault()} onClick={() => guess(c)}
                        style={{ display: "block", width: "100%", textAlign: "left", minHeight: 44, padding: "0 16px", fontSize: 15, fontWeight: 600, color: T.text,
                          background: "transparent", border: "none", borderBottom: `1px solid ${T.line}`, cursor: "pointer" }}>
                        {nameOf(c)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <DidYouMean options={close} onPick={guess} accent={ACC} style={{ marginTop: 0 }} />
              {note && (
                <p role="status" style={{ margin: 0, fontSize: 14, lineHeight: 1.45, fontWeight: note.bad ? 600 : 400, color: note.bad ? T.danger : T.muted }}>{note.text}</p>
              )}
            </form>
          </section>
        )}

        {/* The grid. Column rules across the top; row rules down the left
            (above each row on a narrow phone). */}
        <div role="group" aria-label={t("Flag Grid, {n} of {total} squares filled", { n: filledCount, total: CELLS })} className="fg-grid" onKeyDown={onGridKey}>
          <span className="fg-corner" aria-hidden />
          {grid.cols.map(c => (
            <div key={c.id} aria-hidden style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: 4,
              textAlign: "center", padding: "0 2px 2px", minHeight: 44 }}>
              <RuleMark c={c} />
              <span style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.2, color: T.text, overflowWrap: "anywhere" }}>{t(c.label)}</span>
            </div>
          ))}
          {grid.rows.map((r, ri) => <Fragment key={r.id}>{rowCells(r, ri)}</Fragment>)}
        </div>

        {!over && (
          confirm ? (
            <div role="group" aria-label={t("Give up")} style={{ display: "flex", flexDirection: "column", gap: 8, padding: 16, borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` }}>
              <p style={{ margin: 0, fontSize: 14, color: T.text }}>{t("End today's grid? You can't play it again today.")}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <SecondaryButton onClick={giveUp} style={{ flex: "1 1 auto", width: "auto", whiteSpace: "nowrap" }}>{t("End it")}</SecondaryButton>
                <SecondaryButton onClick={() => setConfirm(false)} style={{ flex: "1 1 auto", width: "auto", whiteSpace: "nowrap" }}>{t("Keep playing")}</SecondaryButton>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className="fg-tap fg-link"
              style={{ alignSelf: "center", minHeight: 44, padding: "0 16px", background: "none", border: "none", cursor: "pointer",
                fontSize: 14, fontWeight: 600, color: T.muted, textDecoration: "underline", textUnderlineOffset: 3 }}>
              {t("Give up")}
            </button>
          )
        )}

        {over && (
          <>
            <section aria-labelledby="fg-result" style={{ borderRadius: 16, padding: 24, background: T.surface, border: `1px solid ${T.line}`, display: "flex", flexDirection: "column", gap: 16 }}>
              <ResultHeader icon={filledCount >= 7 ? "trophy" : "flaggrid"} accent={filledCount >= 7 ? T.gold : ACC} titleId="fg-result"
                eyebrow={filledCount === CELLS ? t("Every square") : dayLabel(date)}
                title={<span ref={resultRef} tabIndex={-1} style={{ outline: "none" }}>{t("{n} of {total} squares", { n: filledCount, total: CELLS })}</span>}
                score={t("Rarity {score} of {max}", { score, max: MAX_SCORE })} />
              <ResultStats stats={[
                { label: t("Squares"), value: `${filledCount}/${CELLS}` },
                { label: t("Rarity"), value: score, accent: ACC_INK },
                { label: t("Streak"), value: run },
              ]} />
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: T.muted, textAlign: "center" }}>{t(RARITY_NOTE)}</p>
              <ShareResultButton share={share} primary />
            </section>

            <section aria-labelledby="fg-squares" style={{ borderRadius: 16, background: T.surface, border: `1px solid ${T.line}`, padding: "16px 16px 8px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                <h3 id="fg-squares" className="geo-micro" style={{ margin: 0, fontSize: 11, color: T.muted }}>{t("Your squares")}</h3>
                <button type="button" onClick={() => setShowAll(v => !v)} aria-expanded={showAll} className="fg-tap"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, padding: "0 12px", borderRadius: 10, cursor: "pointer",
                    whiteSpace: "nowrap", fontSize: 14, fontWeight: 700, color: ACC_INK, background: T.surface, border: `1px solid ${tint(ACC, 0.45)}` }}>
                  {showAll ? <EyeOff size={16} strokeWidth={1.8} aria-hidden /> : <Eye size={16} strokeWidth={1.8} aria-hidden />}
                  {showAll ? t("Hide answers") : t("Show answers")}
                </button>
              </div>
              <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {[...Array(CELLS).keys()].map(cell => {
                  const { row, col } = rulesOf(grid, cell)
                  const code = p.filled[cell]
                  const { sure, all } = cellAnswers(grid, cell)
                  // The sure answers first, then any the square also takes.
                  const shown = [...sure, ...all.filter(c => !sure.includes(c))].slice(0, 6)
                  const more = all.length - shown.length
                  return (
                    <li key={cell} style={{ padding: "12px 0", borderTop: cell ? `1px solid ${T.line}` : "none", display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: T.muted }}>{t(row.label)} · {t(col.label)}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {code ? (
                          <>
                            <FlagImage code={code} alt="" style={{ width: 36, height: 24, objectFit: "cover", flexShrink: 0, borderRadius: 3, border: `1px solid ${T.line}` }} />
                            <span className="geo-display" style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 700 }}>{countryName(code)}</span>
                            <span style={{ fontFamily: FONT.mono, fontVariantNumeric: "tabular-nums", fontSize: 14, fontWeight: 700, color: ACC_INK, flexShrink: 0 }}>{t("Rarity {score}", { score: rarity(grid, cell, code) })}</span>
                          </>
                        ) : (
                          <span style={{ flex: 1, fontSize: 15, color: T.muted }}>{t("Left empty")}</span>
                        )}
                      </div>
                      <div style={{ fontSize: 13, color: T.muted }}>
                        {t(["{n} country fits", "{n} countries fit"], { n: all.length })}
                        {showAll && <>{punct(":")} {more > 0
                          ? t("{countries} and {n} more", { countries: shown.map(countryName).join(", "), n: more })
                          : shown.map(countryName).join(", ")}.</>}
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
            <p style={{ margin: 0, fontSize: 13, color: T.muted, textAlign: "center" }}>{t("A new grid every day at midnight, New York time.")}</p>
            <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
          </>
        )}
      </div>
    </div>
  )

  // One row: its rule, then its three squares.
  function rowCells(r: Criterion, ri: number) {
    return (
      <>
        <div className="fg-rowhead" aria-hidden style={{ display: "flex", gap: 6 }}>
          <RuleMark c={r} />
          <span style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.2, color: T.text, overflowWrap: "anywhere" }}>{t(r.label)}</span>
        </div>
        {grid.cols.map((c, ci) => {
          const cell = ri * SIZE + ci
          const code = p.filled[cell]
          const on = sel === cell
          const label = cellLabel(r, c)
          const box: CSSProperties = { position: "relative", aspectRatio: "1 / 1", minWidth: 0, borderRadius: 12, overflow: "hidden",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: 6,
            background: on ? tint(ACC, 0.1) : T.surface, border: `${on ? 2 : 1.5}px solid ${on ? ACC : code ? tint(T.green, 0.6) : T.line}` }
          if (code) {
            const r1 = rarity(grid, cell, code)
            return (
              <div key={cell} role="img" aria-label={over ? t("{square}: {country}, rarity {n}", { square: label, country: countryName(code), n: r1 }) : `${label}${punct(":")} ${countryName(code)}`} style={box}>
                <FlagImage code={code} alt="" style={{ width: "88%", aspectRatio: "3 / 2", objectFit: "cover", borderRadius: 4, border: `1px solid ${T.line}`, flexShrink: 0 }} />
                <span style={{ fontSize: 11, fontWeight: 700, lineHeight: 1.15, textAlign: "center", color: T.text, overflow: "hidden",
                  hyphens: "auto", overflowWrap: "anywhere", // long one-word names ("Äquatorialguinea")
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{countryName(code)}</span>
                {over && (
                  <span aria-hidden style={{ position: "absolute", top: 4, right: 4, padding: "1px 6px", borderRadius: 999, fontSize: 11, fontWeight: 800,
                    fontFamily: FONT.mono, background: T.surface, color: ACC_INK, border: `1px solid ${tint(ACC, 0.5)}` }}>{r1}</span>
                )}
              </div>
            )
          }
          if (over) {
            const n = cellAnswers(grid, cell).all.length
            return (
              <div key={cell} role="img" aria-label={t("{square}: left empty, {n} countries fit", { square: label, n })} style={{ ...box, borderStyle: "dashed" }}>
                <span style={{ fontSize: 12, color: T.muted, textAlign: "center", lineHeight: 1.3 }}>{t("{n} fit", { n })}</span>
              </div>
            )
          }
          return (
            <button key={cell} type="button" ref={el => { cellRefs.current[cell] = el }} data-cell={cell}
              onClick={() => pickCell(cell)} aria-pressed={on} aria-label={t("{square}, empty", { square: label })} className="fg-cell"
              style={{ ...box, cursor: "pointer", color: on ? ACC_INK : T.dim }}>
              <Plus size={20} strokeWidth={on ? 2.2 : 1.8} aria-hidden />
            </button>
          )
        })}
      </>
    )
  }
}
