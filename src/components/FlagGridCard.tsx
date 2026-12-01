import { ArrowRight, Check } from "lucide-react"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { FLAG_GRID_DAYS_KEY, FLAG_GRID_KEY, gridCardText, gridDate, gridSummary } from "../utils/flagGridDay"
import { t } from "../i18n"

/* ── Today: the day's Flag Grid, in the Daily Expedition's family. A 3×3 of
   today's squares (filled ones green, as in its shared result), one line on
   where the player stands, and Go, Continue or Done; a finished grid opens
   on its result. It reads the saves only (utils/flagGridDay.ts): the rules
   and the flag tables they need load with the game, not with Today. Hover
   changes only the border (.tg-card in index.css); nothing moves. Read at
   each render, so it's the new day's grid after midnight in New York. */

const A = ACCENT.today

const load = (key: string): string | null => { try { return localStorage.getItem(key) } catch { return null } }

export default function FlagGridCard({ onOpen }: { onOpen: () => void }) {
  const saved = load(FLAG_GRID_KEY)
  // With no save it's a fresh grid whatever the day, so a first visit skips
  // working out New York's date: a browser's first time-zone lookup costs
  // a phone tens of milliseconds, in the middle of Today's first paint.
  const summary = saved === null ? gridSummary(null, null, "") : gridSummary(saved, load(FLAG_GRID_DAYS_KEY), gridDate())
  const { action, line, label } = gridCardText(summary, t)
  const done = action === "Done"
  return (
    <button type="button" onClick={onOpen} aria-label={label} className="tg-card"
      style={{ display: "flex", alignItems: "center", width: "100%", minHeight: 72, borderRadius: 16, textAlign: "left", cursor: "pointer",
        ["--tg-line" as string]: tint(A, 0.4), ["--tg-line-hi" as string]: A,
        background: `linear-gradient(150deg, ${tint(A, 0.16)}, ${T.surface} 72%)`,
        boxShadow: "0 1px 2px rgba(31,58,60,0.05), 0 8px 20px -14px rgba(31,58,60,0.25)" }}>
      {/* Today's squares: 3×3, a filled one green, in the space the
          Expedition's flag fan takes, so the two titles line up. */}
      <span aria-hidden className="tg-art" style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <span style={{ display: "grid", gridTemplateColumns: "repeat(3, 12px)", gridAutoRows: "12px", gap: 3 }}>
          {summary.filled.map((on, i) => (
            <span key={i} style={{ borderRadius: 3, background: on ? T.green : T.surface, border: `1px solid ${on ? T.green : T.lineHi}` }} />
          ))}
        </span>
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span className="geo-display" style={{ display: "block", fontWeight: 800, fontSize: 19, letterSpacing: "-0.01em", color: T.text }}>{t("Flag Grid")}</span>
        <span style={{ display: "block", color: T.muted, fontSize: 11.5, marginTop: 2 }}>{line}</span>
      </span>
      <span aria-hidden className="tg-pill" style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, flexShrink: 0,
        fontFamily: FONT.display, fontWeight: 700, fontSize: 14,
        background: done ? "transparent" : A, color: done ? ink(T.green) : T.onAccent, border: `1px solid ${done ? ink(T.green) : A}` }}>
        {done && <Check size={14} strokeWidth={2.4} />}
        {t(action)}
        {!done && <ArrowRight className="tg-arrow" size={14} strokeWidth={2} />}
      </span>
    </button>
  )
}
