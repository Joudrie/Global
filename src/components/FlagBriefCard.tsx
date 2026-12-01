import { ArrowRight, Check, PencilRuler } from "lucide-react"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import { briefDate, briefFor, briefStreak, readBriefsDone, ruleText } from "../utils/designBrief"
import { openTodaysBrief } from "../utils/briefEvent"
import { punct, t } from "../i18n"

/* ── Today: the day's Flag Studio design brief (utils/designBrief.ts), its
   theme and rules, one tap from the studio with the brief open. Compact like
   Flag News: one card, no motion; hover changes only the border and paper
   colour (.geo-row). Read at each render, so it's the new day's after
   midnight in New York, and done once the studio has counted it. Its own
   chunk (MainTabs loads it lazily): the themes stay out of the home bundle. */
export default function FlagBriefCard() {
  const A = ACCENT.play
  const date = briefDate()
  const brief = briefFor(date)
  const done = readBriefsDone()
  const doneToday = done.includes(date)
  const streak = briefStreak(done, date)
  const rules = brief.rules.map(r => ruleText(r).text)
  const status = doneToday ? (streak >= 2 ? t("Done · {n} days in a row", { n: streak }) : t("Done today")) : streak >= 2 ? t("{n} days in a row so far", { n: streak }) : ""
  return (
    <button onClick={openTodaysBrief} className="geo-note geo-row"
      aria-label={`${t("Today's flag brief")}${punct(":")} ${brief.theme.title}. ${rules.join(". ")}.${status ? ` ${status}.` : ""} ${doneToday ? t("Open Flag Studio") : t("Design it")}`}
      style={{ display: "flex", alignItems: "flex-start", gap: 12, width: "100%", minHeight: 64, padding: "12px 16px", borderRadius: 16, textAlign: "left", cursor: "pointer" }}>
      <span aria-hidden style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, flexShrink: 0, borderRadius: 10,
        background: tint(A, 0.12), border: `1px solid ${tint(A, 0.34)}` }}>
        <PencilRuler size={18} color={A} strokeWidth={1.8} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 8px", fontSize: 11, fontWeight: 600, color: T.muted }}>
          <span style={{ fontFamily: FONT.display, fontWeight: 700, color: A }}>{t("Today's flag brief")}</span>
          {status && <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: doneToday ? T.green : T.muted }}>
            {doneToday && <Check size={12} strokeWidth={2.5} />}{status}</span>}
        </span>
        <span className="geo-display" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3, color: T.text }}>{brief.theme.title}</span>
        <span style={{ fontSize: 12, lineHeight: 1.4, color: T.muted }}>{rules.join(" · ")}</span>
        <span style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 6, marginTop: 4, padding: "6px 12px", borderRadius: 999,
          fontFamily: FONT.display, fontWeight: 700, fontSize: 13, color: doneToday ? A : T.onAccent, background: doneToday ? "transparent" : A, border: `1px solid ${A}` }}>
          {doneToday ? t("Open Flag Studio") : t("Design it")}<ArrowRight size={14} strokeWidth={2} />
        </span>
      </span>
    </button>
  )
}
