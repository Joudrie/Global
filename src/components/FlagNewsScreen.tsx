import { useEffect, useState } from "react"
import { FLAG_NEWS, isChange, kindLabel, newAltOf, newLabelOf, oldAltOf, oldLabelOf } from "../data/flagNews"
import { formatDate } from "../utils/formatDate"
import type { FlagNewsItem, FlagNewsKind } from "../data/flagNews"
import { T, ACCENT, FONT, tint, ink, over } from "../ui/tokens"
import { ScreenHeader } from "./ui"

/* ── Flag News: a short note each time a flag changes, newest first
   (data/flagNews.ts). Each card has its date, a headline, the flag before and
   after (or the one flag), one paragraph and its sources. The chips filter by
   what happened. ───────────────────────────────────────────────────────── */

const A = ACCENT.learn

type Filter = "all" | "changed" | "new" | "votes"
const FILTERS: { id: Filter; label: string; kinds: FlagNewsKind[] }[] = [
  { id: "all", label: "All", kinds: [] },
  { id: "changed", label: "Changed", kinds: ["changed", "restored"] },
  { id: "new", label: "New", kinds: ["new"] },
  { id: "votes", label: "Votes", kinds: ["vote", "proposed"] },
]
const matches = (f: Filter, item: FlagNewsItem) => f === "all" || FILTERS.find(x => x.id === f)!.kinds.includes(item.kind)

// One flag picture: a plain plate while it loads, and a labelled plate (not a
// broken-image icon) if it can't be fetched.
function NewsFlag({ src, alt, height }: { src: string; alt: string; height: number }) {
  const [state, setState] = useState<"loading" | "done" | "failed">("loading")
  useEffect(() => setState("loading"), [src])
  if (state === "failed") {
    return (
      <span role="img" aria-label={alt} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", height, width: height * 1.5,
        borderRadius: 4, border: `1px solid ${T.line}`, background: T.surfaceHi, color: T.dim, fontSize: 11, textAlign: "center", padding: 4 }}>
        Picture unavailable
      </span>
    )
  }
  // While it loads, the (invisible) image keeps a 3:2 box so lazy loading
  // still sees it, and the plate behind it shows; then it takes its own width.
  const loading = state === "loading"
  return (
    <span style={{ display: "inline-block", borderRadius: 4, background: loading ? T.surfaceHi : undefined, boxShadow: loading ? `inset 0 0 0 1px ${T.line}` : undefined }}>
      <img src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setState("done")} onError={() => setState("failed")}
        style={{ display: "block", height, width: loading ? height * 1.5 : "auto", maxWidth: "100%", opacity: loading ? 0 : 1,
          borderRadius: 4, border: `1px solid ${T.line}`, background: T.surface, boxSizing: "border-box" }} />
    </span>
  )
}

function Figure({ src, alt, label, height }: { src: string; alt: string; label: string; height: number }) {
  return (
    <figure style={{ margin: 0, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
      <NewsFlag src={src} alt={alt} height={height} />
      <figcaption style={{ fontSize: 11, lineHeight: 1.3, color: T.muted }}>{label}</figcaption>
    </figure>
  )
}

function Flags({ item }: { item: FlagNewsItem }) {
  const { oldFlag, newFlag } = item
  if (!oldFlag && !newFlag) return null
  if (!oldFlag || !newFlag) {
    const src = (newFlag ?? oldFlag)!
    return <Figure src={src} alt={newFlag ? newAltOf(item) : oldAltOf(item)} label={newFlag ? newLabelOf(item) : oldLabelOf(item)} height={72} />
  }
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 12 }}>
      <Figure src={oldFlag} alt={oldAltOf(item)} label={oldLabelOf(item)} height={60} />
      {isChange(item) && <span aria-hidden style={{ alignSelf: "flex-start", lineHeight: "60px", fontSize: 16, color: T.dim }}>→</span>}
      <Figure src={newFlag} alt={newAltOf(item)} label={newLabelOf(item)} height={60} />
    </div>
  )
}

function Article({ item }: { item: FlagNewsItem }) {
  return (
    <article id={item.id} className="geo-note" style={{ borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <time dateTime={item.date} style={{ fontSize: 12, fontWeight: 600, color: T.gold }}>{formatDate(item.date)}</time>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: 1,
          padding: "4px 8px", borderRadius: 999, color: ink(A, over(A, 0.1)), background: tint(A, 0.1), border: `1px solid ${tint(A, 0.35)}` }}>
          {kindLabel(item.kind)}
        </span>
      </div>
      <h2 className="geo-display" style={{ margin: 0, fontSize: 18, fontWeight: 700, lineHeight: 1.25, color: T.text }}>{item.title}</h2>
      <Flags item={item} />
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: T.text }}>{item.body}</p>
      <div style={{ fontSize: 12, lineHeight: 1.5, color: T.muted }}>
        <span style={{ fontWeight: 600 }}>Sources: </span>
        {item.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && " · "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: T.muted, textDecoration: "underline" }}>{s.label}</a>
          </span>
        ))}
      </div>
    </article>
  )
}

export default function FlagNewsScreen({ onBack }: { onBack: () => void }) {
  const [filter, setFilter] = useState<Filter>("all")
  const shown = FLAG_NEWS.filter(n => matches(filter, n))

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <ScreenHeader title="Flag News" onBack={onBack} subtitle="When a flag changes, it shows up here." />

      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "4px 16px 40px" }}>
        <div role="group" aria-label="Show" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {FILTERS.map(f => {
            const on = filter === f.id
            const count = FLAG_NEWS.filter(n => matches(f.id, n)).length
            return (
              // Off chips take their paper and border from .geo-note, so .geo-row's hover colours show.
              <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={on} className={on ? undefined : "geo-note geo-row"}
                style={{ minHeight: 44, padding: "8px 16px", borderRadius: 999, cursor: "pointer", fontFamily: FONT.display, fontWeight: 700, fontSize: 13,
                  color: on ? T.onAccent : T.text, ...(on ? { background: ink(A, T.onAccent), border: `1px solid ${ink(A, T.onAccent)}` } : {}) }}>
                {f.label} <span style={{ fontFamily: FONT.mono, fontWeight: 600, opacity: on ? 1 : 0.75 }}>{count}</span>
              </button>
            )
          })}
        </div>

        {shown.map(item => <Article key={item.id} item={item} />)}

        <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 12, lineHeight: 1.5, color: T.muted }}>
          Every story is checked against at least two sources. Spot a mistake, or a flag change we missed?{" "}
          <a href="/contact/" style={{ color: T.text, fontWeight: 600, textDecoration: "underline" }}>Tell us</a>
        </p>
      </div>
    </div>
  )
}
