import { T, ACCENT, FONT, tint } from "../ui/tokens"
import { LineIcon } from "./icons"
import type { Quest } from "../profile/achievements"
import { t, lang, locale, num } from "../i18n"

/* One quest in the quest log (./AchievementsScreen.tsx) and on the You tab's
   Quest log card: the badge's icon, its name, what to do, and a thin meter
   with "23/50". A one-step goal says "Not yet"; a finished one, the day it
   unlocked. Compact (the You tab) leaves out what to do when there's a meter.
   The words are translated here: the achievement's name and how-to
   (data/achievements.ts marks them with msg()) and the meter's label
   ("Best", a region). */

const dateText = (ms: number) => new Date(ms).toLocaleDateString(lang() === "en" ? "en-GB" : locale(), { day: "numeric", month: "short", year: "numeric" })

function Face({ icon, state }: { icon: string; state: Quest["state"] }) {
  const look = state === "done"
    ? { background: tint(T.gold, 0.12), border: `1px solid ${tint(T.gold, 0.45)}` }
    : state === "active"
      ? { background: T.surfaceHi, border: `1px solid ${T.lineHi}` }
      : { background: "transparent", border: `1px dashed ${T.lineHi}` }
  return (
    <span aria-hidden style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", ...look }}>
      <LineIcon name={icon} size={16} color={state === "done" ? T.gold : state === "active" ? T.text : T.dim} />
    </span>
  )
}

/** The thin bar and its count ("Best 6/10", "Oceania 10/14"). */
export function QuestMeter({ have, need, label, done }: { have: number; need: number; label?: string; done?: boolean }) {
  const pct = need > 0 ? Math.min(100, (have / need) * 100) : 0
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span aria-hidden style={{ flex: 1, minWidth: 0, height: 4, borderRadius: 2, overflow: "hidden", background: tint(T.text, 0.08) }}>
        <span style={{ display: "block", width: `${pct}%`, height: "100%", borderRadius: 2, background: done ? T.gold : ACCENT.learn }} />
      </span>
      <span style={{ flexShrink: 0, fontFamily: FONT.mono, fontVariantNumeric: "tabular-nums", fontSize: 12, color: T.muted, whiteSpace: "nowrap" }}>
        {label && <>{t(label)} </>}{num(have)}/{num(need)}
      </span>
    </span>
  )
}

export default function QuestRow({ q, compact }: { q: Quest; compact?: boolean }) {
  const { a, state, progress, at } = q
  const status = state === "done" ? (at ? dateText(at) : t("Done")) : !progress ? t("Not yet") : null
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 12px" }}>
      <Face icon={a.icon} state={state} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.4, color: T.text, overflowWrap: "anywhere" }}>{t(a.title)}</span>
          {status && <span style={{ flexShrink: 0, fontSize: 12, color: state === "done" ? T.gold : T.dim, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{status}</span>}
        </div>
        {!(compact && progress) && <span style={{ fontSize: 13, lineHeight: 1.5, color: T.muted, overflowWrap: "anywhere" }}>{t(a.how)}</span>}
        {progress && state !== "done" && <QuestMeter {...progress} />}
      </div>
    </div>
  )
}
