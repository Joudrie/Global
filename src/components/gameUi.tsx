import { Fragment, useContext, useEffect, useRef, useState } from "react"
import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, MouseEventHandler, ReactNode } from "react"
import { X, Timer, TrendingDown, Scissors, Star, Plus, Shield, Rows3, Columns3, Hourglass, Anchor, Share2, Check } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { T, FONT, tint, ink, over } from "../ui/tokens"
import { answerTone, VERDICT_WORDS } from "../ui/answers"
import type { Verdict } from "../ui/answers"
import { GameContext } from "../ui/gameContext"
import { t, msg } from "../i18n"
import { countryName } from "../i18n/places"
import { shareOrCopy } from "../utils/share"
import { shareResultText } from "../utils/resultShare"
import type { ShareResultInput } from "../utils/resultShare"
import { countShare } from "../utils/gameCounts"
import { LineIcon } from "./icons"

/* Shared chrome for game screens: header stat pill, action buttons, the result
   layout and the flag-load failure panel. It lives apart from ui.tsx so the
   home screen's first-load bundle doesn't carry it; every game screen is
   code-split and pulls this in on demand. ScreenHeader stays in ui.tsx. */

/* ── Line icons only games use (the rest come from LineIcon's map). ──────── */
const GAME_ICONS: Record<string, LucideIcon> = {
  x: X, timer: Timer, hourglass: Hourglass, "trending-down": TrendingDown, scissors: Scissors,
  star: Star, plus: Plus, shield: Shield, rows: Rows3, columns: Columns3, anchor: Anchor,
}

export function GameIcon({ name, size = 21, strokeWidth = 1.6, color = "currentColor" }:
  { name: string; size?: number; strokeWidth?: number; color?: string }) {
  const Icon = GAME_ICONS[name]
  if (!Icon) return <LineIcon name={name} size={size} strokeWidth={strokeWidth} color={color} />
  return <Icon size={size} strokeWidth={strokeWidth} color={color} absoluteStrokeWidth />
}

/* ── The one pill for a ScreenHeader's right slot: round counter, score,
   streak. Same mono type and tinted pill in every game. ───────────────── */
export function HeaderStat({ children, label, accent = T.muted }:
  { children: ReactNode; label?: string; accent?: string }) {
  // The pill's tint darkens the paper a little, so its words take ink() for it.
  const paper = over(accent, 0.1)
  return (
    <span style={{
      display: "inline-flex", alignItems: "baseline", gap: 4, flexShrink: 0, whiteSpace: "nowrap",
      fontFamily: FONT.mono, fontVariantNumeric: "tabular-nums", fontWeight: 700, fontSize: 14, color: ink(accent, paper),
      padding: "4px 12px", borderRadius: 999, background: tint(accent, 0.1), border: `1px solid ${tint(accent, 0.3)}`,
    }}>
      {label && <span style={{ fontSize: 11, fontWeight: 600, color: ink(T.muted, paper) }}>{label}</span>}
      {children}
    </span>
  )
}

/* ── Action buttons: the main call to action in every game (Next, Submit,
   Play again…). Fixed 52px height, one radius, token colours, and the only
   press feedback is a slight scale (skipped under reduced motion). ────── */
export const BUTTON_RADIUS = 12
const BUTTON_PRESS = "transition-transform duration-100 motion-reduce:transition-none motion-safe:enabled:active:scale-[0.97]"
type ActionButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style"> & { accent?: string; style?: CSSProperties }

/* Double taps: a tap that changes the screen often leaves a new button under
   the finger (Next where an answer was, Home where Check was), and the second
   tap of a double tap pressed it. Action buttons ignore a click that comes
   within DOUBLE_TAP_MS of the click before it, anywhere on the page. */
const DOUBLE_TAP_MS = 350
let lastClick = -Infinity
let prevClick = -Infinity
if (typeof document !== "undefined") {
  document.addEventListener("click", e => { prevClick = lastClick; lastClick = e.timeStamp }, true)
}
const guarded = (onClick?: MouseEventHandler<HTMLButtonElement>) => onClick && ((e: MouseEvent<HTMLButtonElement>) => {
  if (e.timeStamp - prevClick < DOUBLE_TAP_MS) return
  onClick(e)
})

export function PrimaryButton({ accent = T.text, disabled, className = "", style, type = "button", onClick, children, ...rest }: ActionButtonProps) {
  // Parchment words on the accent: a mid-tone accent fills a shade deeper (ink).
  const fill = ink(accent, T.onAccent)
  return (
    <button type={type} disabled={disabled} className={`${BUTTON_PRESS} ${className}`} onClick={guarded(onClick)} {...rest}
      style={{
        height: 52, width: "100%", padding: "0 20px", borderRadius: BUTTON_RADIUS, flexShrink: 0,
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        fontFamily: FONT.display, fontWeight: 700, fontSize: 16,
        background: disabled ? T.surfaceHi : fill, color: disabled ? T.dim : T.onAccent,
        border: `1px solid ${disabled ? T.line : fill}`, cursor: disabled ? "not-allowed" : "pointer",
        ...style,
      }}>
      {children}
    </button>
  )
}

export function SecondaryButton({ disabled, className = "", style, type = "button", onClick, children, ...rest }: Omit<ActionButtonProps, "accent">) {
  return (
    <button type={type} disabled={disabled} className={`${BUTTON_PRESS} ${className}`} onClick={guarded(onClick)} {...rest}
      style={{
        height: 52, width: "100%", padding: "0 20px", borderRadius: BUTTON_RADIUS, flexShrink: 0,
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        fontWeight: 600, fontSize: 15,
        background: T.surface, color: disabled ? T.dim : T.text,
        border: `1px solid ${T.line}`, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1,
        ...style,
      }}>
      {children}
    </button>
  )
}

/* ── "Did you mean Papua New Guinea?" under a type-a-country box, after
   Enter found no country by that name (didYouMean in utils/pickOnEnter).
   Showing it costs nothing; tapping a name submits that guess. The press
   keeps the focus in the box, so the keyboard stays up for the next one. ── */
export function DidYouMean<X extends { code: string; name: string }>({ options, onPick, accent = T.text, style }:
  { options: X[]; onPick: (x: X) => void; accent?: string; style?: CSSProperties }) {
  if (!options.length) return null
  return (
    <div role="status" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 8, fontSize: 13, color: T.muted, ...style }}>
      <span>{t("Did you mean")}</span>
      {options.map((o, i) => (
        <Fragment key={o.code}>
          {i > 0 && <span>{t("or")}</span>}
          <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => onPick(o)}
            className="geo-tap"
            style={{ minHeight: 40, padding: "0 12px", borderRadius: 999, cursor: "pointer", fontSize: 14, fontWeight: 700,
              color: T.text, background: T.surface, border: `1.5px solid ${tint(accent, 0.55)}` }}>
            {countryName(o.code, o.name)}
          </button>
        </Fragment>
      ))}
      <span aria-hidden style={{ marginLeft: -4 }}>?</span>
    </div>
  )
}

/* ── Result screens: one header for every game's end screen. A line icon in
   a small tinted circle, an optional eyebrow, the title and a score line. ── */
export function ResultHeader({ icon, title, eyebrow, score, accent = T.amber, titleId }:
  { icon: string; title: ReactNode; eyebrow?: ReactNode; score?: ReactNode; accent?: string; titleId?: string }) {
  return (
    <div data-result-header style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 8 }}>
      <span aria-hidden style={{
        width: 40, height: 40, borderRadius: 999, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: tint(accent, 0.14), border: `1px solid ${tint(accent, 0.3)}`,
      }}><GameIcon name={icon} size={20} color={accent} /></span>
      {eyebrow && <div className="geo-micro" style={{ fontSize: 11, color: ink(accent) }}>{eyebrow}</div>}
      <h2 id={titleId} className="geo-display" style={{ color: T.text, fontWeight: 700, fontSize: 22, lineHeight: 1.2, letterSpacing: "-0.01em", margin: 0 }}>{title}</h2>
      {score && <div style={{ color: T.muted, fontSize: 14, lineHeight: 1.4, fontVariantNumeric: "tabular-nums" }}>{score}</div>}
    </div>
  )
}

/* ── Big-number row under a ResultHeader (score, streak, best). ─────────── */
export function ResultStats({ stats }: { stats: { label: string; value: ReactNode; accent?: string }[] }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 32 }}>
      {stats.map(s => (
        <div key={s.label} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: FONT.mono, fontVariantNumeric: "tabular-nums", fontWeight: 800, fontSize: 28, lineHeight: 1.1, color: s.accent ?? T.text }}>{s.value}</div>
          <div className="geo-micro" style={{ fontSize: 11, color: T.muted, marginTop: 4 }}>{s.label}</div>
        </div>
      ))}
    </div>
  )
}

/* ── Round-by-round marks under a result (right / wrong per round). ─────── */
export function ResultDots({ results }: { results: boolean[] }) {
  return (
    <div role="img" aria-label={t("{n} of {total} right", { n: results.filter(Boolean).length, total: results.length })}
      style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 4 }}>
      {results.map((ok, i) => (
        <span key={i} style={{ width: 12, height: 12, borderRadius: 3, background: ok ? T.green : T.danger }} />
      ))}
    </div>
  )
}

/* ── The card a result screen's header and stats sit in. With `share`, the
   card ends in the Share result button, so every game has it in the same
   place: pass numbers and right/wrong marks, never the answer. ─────────── */
export function ResultCard({ children, style, share }: { children: ReactNode; style?: CSSProperties; share?: ShareResultInput }) {
  return (
    <div style={{ borderRadius: 16, padding: 24, background: T.surface, border: `1px solid ${T.line}`, display: "flex", flexDirection: "column", gap: 16, ...style }}>
      {children}
      {share && <ShareResultButton share={share} />}
    </div>
  )
}

/* ── Share result: opens the phone's share sheet with a short, spoiler-free
   text and a link to the game (utils/resultShare.ts), or copies it. The
   button says what happened ("Shared", "Copied"); if neither works, the
   text shows in a box to copy by hand. The game's name and link come from
   GameContext unless `share` names them; `text` replaces the whole text
   (Connections), and `file` adds a picture where the sheet takes one. ─── */
type ShareState = "idle" | "busy" | "shared" | "copied" | "failed"
const SHARE_LABEL: Record<ShareState, string> = {
  idle: msg("Share result"), busy: msg("Sharing…"), shared: msg("Shared"), copied: msg("Copied to clipboard"), failed: msg("Share result"),
}

// Daily games live on being shared, so their share button is the main one.
const DAILY_SHARE = new Set(["daily", "flagle", "connections", "atlas"])

export function ShareResultButton({ share, text, file, accent = T.amber, primary, buttonStyle }:
  { share?: ShareResultInput; text?: string; file?: () => Promise<File | null>; accent?: string; primary?: boolean
    /** Restyles the (secondary) button, e.g. for a dark screen. */
    buttonStyle?: CSSProperties }) {
  const game = useContext(GameContext)
  const [state, setState] = useState<ShareState>("idle")
  const [manual, setManual] = useState("")
  const box = useRef<HTMLTextAreaElement>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => { if (state === "failed") box.current?.select() }, [state])

  const id = share?.id ?? game?.id
  const title = share?.title ?? game?.title
  if (!text && !(id && title)) return null

  const onShare = async () => {
    if (state === "busy") return
    window.clearTimeout(timer.current)
    const body = text ?? shareResultText({ ...share, id: id!, title: title! })
    setState("busy")
    const picture = file ? await file().catch(() => null) : null
    const how = await shareOrCopy(body, { file: picture })
    if (how === "shared" || how === "copied") countShare(id ?? "unknown", title ?? "")
    if (how === "failed") { setManual(body); setState("failed"); return }
    if (how === "cancelled") { setState("idle"); return }
    setState(how)
    timer.current = window.setTimeout(() => setState("idle"), 2400)
  }

  const done = state === "shared" || state === "copied"
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
      {(primary ?? DAILY_SHARE.has(id ?? "")) ? (
        <PrimaryButton onClick={onShare} accent={accent} aria-busy={state === "busy"} data-share-result>
          {done
            ? <Check size={18} strokeWidth={1.8} color={T.onAccent} absoluteStrokeWidth aria-hidden />
            : <Share2 size={18} strokeWidth={1.6} color={T.onAccent} absoluteStrokeWidth aria-hidden />}
          {t(SHARE_LABEL[state])}
        </PrimaryButton>
      ) : (
        <SecondaryButton onClick={onShare} aria-busy={state === "busy"} data-share-result
          style={{ ...buttonStyle, ...(done ? { border: `1px solid ${tint(T.green, 0.6)}` } : null) }}>
          {done
            ? <Check size={18} strokeWidth={1.8} color={T.green} absoluteStrokeWidth aria-hidden />
            : <Share2 size={18} strokeWidth={1.6} color={accent} absoluteStrokeWidth aria-hidden />}
          {t(SHARE_LABEL[state])}
        </SecondaryButton>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {done ? t(SHARE_LABEL[state]) : state === "failed" ? t("Sharing isn't available here. The text is below to copy.") : ""}
      </span>
      {state === "failed" && (
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, color: T.muted, textAlign: "left" }}>
          {t("Copy this:")}
          <textarea ref={box} readOnly value={manual} rows={Math.min(7, manual.split("\n").length)} className="pf-input"
            onFocus={e => e.currentTarget.select()}
            style={{ width: "100%", resize: "none", padding: 12, borderRadius: BUTTON_RADIUS, fontSize: 16, lineHeight: 1.4,
              fontFamily: FONT.mono, color: T.text, background: T.bg, border: `1px solid ${T.line}` }} />
        </label>
      )}
    </div>
  )
}

/* ── Flag load failure: games re-roll a round whose flag image fails to load
   (so no round is unwinnable). After MAX_FLAG_RETRIES failures in a row they
   show this panel instead of a blank flag. ─────────────────────────────── */
export const MAX_FLAG_RETRIES = 5

export function FlagLoadFailed({ onRetry, onBack, accent = T.green }:
  { onRetry: () => void; onBack: () => void; accent?: string }) {
  return (
    <div role="alert" className="w-full max-w-sm" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ padding: 20, borderRadius: 16, background: T.surface, border: `1px solid ${T.line}`, textAlign: "center" }}>
        <div className="geo-display" style={{ fontWeight: 700, fontSize: 17, color: T.text }}>{t("Couldn't load flags")}</div>
        <p style={{ color: T.muted, fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>
          {t("The flag images didn't load. Check your connection and try again.")}
        </p>
      </div>
      <PrimaryButton onClick={onRetry} accent={accent}>{t("Try again")}</PrimaryButton>
      <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
    </div>
  )
}

/* ── Right and wrong answers (ui/answers.ts): readable colours, and a check
   or a cross with words, so colour is never the only sign. ─────────────── */
export { answerTone, answerWords } from "../ui/answers"
export type { Verdict } from "../ui/answers"

/** The check (right) or cross (wrong) on a marked answer, with its words for
 *  screen readers. `badge` puts it in a filled circle in the corner of an
 *  image tile (the tile needs position: relative). */
export function AnswerMark({ verdict, size, badge = false, wash = 0.13, hue, style }:
  { verdict: Verdict | null | undefined; size?: number; badge?: boolean; wash?: number; hue?: string; style?: CSSProperties }) {
  if (!verdict) return null
  const Icon = verdict === "right" ? Check : X
  const { ink: color } = answerTone(verdict, wash, hue)
  const words = <span className="sr-only"> ({t(VERDICT_WORDS[verdict])})</span>
  if (badge) return (
    <span style={{ position: "absolute", top: 6, right: 6, width: 24, height: 24, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center",
      background: color, boxShadow: `0 1px 4px ${tint(T.text, 0.35)}`, ...style }}>
      <Icon size={size ?? 15} strokeWidth={2.6} color={T.onAccent} aria-hidden />{words}
    </span>
  )
  return <><Icon size={size ?? 16} strokeWidth={2.4} color={color} aria-hidden style={{ flexShrink: 0, ...style }} />{words}</>
}

/* ── Image-only answer buttons: a screen reader hears "Flag 2 of 4", never
   the country, so the label can't give the answer away. The <img> inside
   gets alt="" (a broken image would otherwise print the name on screen). */
export const choiceLabel = (i: number, n: number, noun = "Flag") => t("{noun} {i} of {total}", { noun: t(noun), i: i + 1, total: n })
