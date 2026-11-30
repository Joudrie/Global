import { useState } from "react"
import { FLAG_NEWS_LATEST } from "../data/flagNewsLatest"
import { formatDate } from "../utils/formatDate"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { LineIcon } from "./icons"

/* ── Today: the latest Flag News headline and its date, one tap from the
   whole list. Compact on purpose: one row, no ad, no motion. Hover changes
   only the border and paper colour (.geo-row). ───────────────────────────── */
export default function FlagNewsCard({ onOpen }: { onOpen: () => void }) {
  const A = ACCENT.learn
  const [flagOk, setFlagOk] = useState(true)
  const n = FLAG_NEWS_LATEST
  return (
    // Named by its own words ("Flag News · date, headline"): a label that
    // reordered them hid the visible text from voice control (WCAG 2.5.3).
    <button onClick={onOpen} className="geo-note geo-row"
      style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 64, padding: "12px 16px", borderRadius: 16, textAlign: "left", cursor: "pointer" }}>
      <span aria-hidden style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, flexShrink: 0, borderRadius: 10,
        background: tint(A, 0.12), border: `1px solid ${tint(A, 0.34)}` }}>
        <LineIcon name="flagnews" size={18} color={A} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: T.muted }}>
          <span style={{ fontFamily: FONT.display, fontWeight: 700, color: ink(A) }}>Flag News</span> · {formatDate(n.date)}
        </span>
        <span className="geo-display" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3, color: T.text }}>{n.title}</span>
      </span>
      {flagOk && (
        <img src={n.flag} alt="" loading="lazy" decoding="async" onError={() => setFlagOk(false)}
          style={{ height: 28, width: "auto", flexShrink: 0, borderRadius: 4, border: `1px solid ${T.line}`, background: T.surfaceHi }} />
      )}
      <LineIcon name="chevronright" size={16} color={T.dim} />
    </button>
  )
}
