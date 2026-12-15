import { useEffect } from "react"
import { Crown, ExternalLink } from "lucide-react"
import { T, FONT, tint } from "../ui/tokens"
import { t } from "../i18n"

// Hero-carousel slides for Sean's other projects. Each one deliberately wears
// its own app's look (not Globalio's), so it reads as "something else to try".
// Their webfonts load only when the home carousel mounts.

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=IM+Fell+English&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap"

function useMakerFonts() {
  useEffect(() => {
    if (document.querySelector(`link[data-maker-fonts]`)) return
    const l = document.createElement("link")
    l.rel = "stylesheet"; l.href = FONT_HREF; l.setAttribute("data-maker-fonts", "")
    document.head.appendChild(l)
  }, [])
}

const stop = (e: React.PointerEvent) => e.stopPropagation()
// The links out carry the app's own external-link icon (lucide), never an arrow character.

/* ── WordUp: pop art. White paper, 2.5px ink outlines, hard offset shadows. ── */
const WU = { ink: "#16161d", paper: "#ffffff", brand: "#6c3ce1", yellow: "#ffd23f", pink: "#ffb3c7", coral: "#ff6b4a", font: "'Bricolage Grotesque', system-ui, sans-serif" }

// `art`: on the short slide, show the art in its open right side (UI overhaul only).
export function WordUpSlide({ compact = false, art = false }: { compact?: boolean; art?: boolean }) {
  useMakerFonts()
  const sticker = (bg: string, rotate: number) => ({
    display: "inline-block", padding: "4px 10px", background: bg, color: WU.ink,
    border: `2.5px solid ${WU.ink}`, boxShadow: `3px 3px 0 ${WU.ink}`, borderRadius: 8,
    fontFamily: WU.font, fontWeight: 800, fontSize: 13, transform: `rotate(${rotate}deg)`,
  }) as const
  return (
    <div style={{ height: "100%", borderRadius: 16, overflow: "hidden", background: WU.yellow, padding: compact ? 7 : 10 }}>
      <div style={{ height: "100%", background: WU.paper, border: `2.5px solid ${WU.ink}`, boxShadow: `5px 5px 0 ${WU.ink}`, borderRadius: 12,
        padding: compact ? "10px 14px" : "14px 16px", display: "flex", flexDirection: "column", fontFamily: WU.font, color: WU.ink, position: "relative" }}>
        <div style={{ fontWeight: 800, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase" }}>{t("Also by the maker of Globalio")}</div>
        <div style={{ fontWeight: 800, fontSize: compact ? 26 : 38, lineHeight: 1, marginTop: 6, letterSpacing: "-0.03em" }}>
          Word<span className="cz-wu-up" style={{ display: "inline-block", color: WU.brand }}>Up</span>
        </div>
        {!compact && <>
        <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.35, marginTop: 6 }}>
          {t("Type any word. See where it came from.")}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <span className="cz-wu-word" style={sticker(WU.pink, -3)}>nausea</span>
          <span className="cz-wu-answer" style={{ ...sticker(WU.paper, 2), fontWeight: 600 }}>{t("Greek for “ship”")}</span>
        </div>
        </>}
        {/* On the short slide the two stickers sit in the open right side (not under 360px). */}
        {compact && art && (
          <div className="hero-art" aria-hidden style={{ position: "absolute", right: 14, top: 30, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 9 }}>
            <span className="cz-wu-word" style={sticker(WU.pink, -3)}>nausea</span>
            <span className="cz-wu-answer" style={{ ...sticker(WU.paper, 2), fontWeight: 600 }}>{t("Greek for “ship”")}</span>
          </div>
        )}
        <a href="https://joudrie.github.io/WordUp/" target="_blank" rel="noopener" onPointerDown={stop}
          style={{ marginTop: "auto", alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 16px", minHeight: 44,
            background: WU.brand, color: "#fff", border: `2.5px solid ${WU.ink}`, boxShadow: `4px 4px 0 ${WU.ink}`, borderRadius: 10,
            fontWeight: 800, fontSize: 15, textDecoration: "none" }}>
          {t("Try WordUp")} <ExternalLink size={16} strokeWidth={2.2} aria-hidden />
        </a>
      </div>
    </div>
  )
}

/* ── Crown & Succession, in the app's own look (joudrie.github.io/reign):
   its paper, names in IM Fell English, small-caps labels in Source Serif 4,
   crimson for the ruler being read, and its plum house colour for England.
   The art is the app's ruler card as a line of succession: England's first
   five rulers, with the names and dates the app's cards and Compare view
   give them, running off the slide's right edge the way the app's next card
   peeks in. Real names and dates, no made-up figures. ── */
const CS = { paper: "#f1ece2", card: "#fbf9f4", ink: "#231f1a", muted: "#6f665a", crimson: "#8a2432", rule: "#e2d9c8",
  house: "#7a3e65", gold: "#e8c46a",
  head: "'IM Fell English', 'Iowan Old Style', Georgia, serif", body: "'Source Serif 4', 'Iowan Old Style', Georgia, serif" }

const ENGLAND: { name: string; epithet?: string; years: string }[] = [
  { name: "Alfred", epithet: "the Great", years: "871–899" },
  { name: "Edward", epithet: "the Elder", years: "899–924" },
  { name: "Æthelstan", years: "924–939" },
  { name: "Edmund I", years: "939–946" },
  { name: "Eadred", years: "946–955" },
]

const caps = { fontFamily: CS.body, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" } as const

export function ReignSlide({ compact = false, art = false }: { compact?: boolean; art?: boolean }) {
  useMakerFonts()
  const line = () => (<>
      {/* The line of succession: each card picks up where the last one left off.
          It fades out at the slide's edge, so the line reads as running on. */}
      <ol aria-label={t("England's first rulers in Crown & Succession")}
        className={compact ? "hero-art" : undefined}
        style={{ listStyle: "none", margin: "auto 0 0", padding: "10px 0 0", display: "flex", gap: 6, overflow: "hidden",
          ...(compact ? { position: "absolute", left: 178, right: 0, bottom: 13, margin: 0 } : null),
          maskImage: "linear-gradient(90deg, #000 calc(100% - 36px), transparent)", WebkitMaskImage: "linear-gradient(90deg, #000 calc(100% - 36px), transparent)" }}>
        {ENGLAND.map((r, i) => (
          <li key={r.name} className="cz-reign-card" style={{ ["--i" as string]: i, flexShrink: 0, width: 96, padding: "6px 8px 6px 9px", borderRadius: 8, background: CS.card,
            border: `1px solid ${i === 0 ? CS.crimson : CS.rule}`, borderLeft: `3px solid ${CS.house}` }}>
            <div style={{ ...caps, fontSize: 9, lineHeight: 1.2, color: CS.muted, letterSpacing: "0.06em" }}>{r.years}</div>
            <div style={{ fontFamily: CS.head, fontSize: 17, lineHeight: 1.1, marginTop: 2, whiteSpace: "nowrap", color: i === 0 ? CS.crimson : CS.ink }}><span className="cz-reign-name">{r.name}</span></div>
            <div style={{ fontFamily: CS.head, fontSize: 12, lineHeight: 1.2, height: 14, color: CS.crimson, whiteSpace: "nowrap" }}>{r.epithet}</div>
          </li>
        ))}
      </ol>
  </>)
  return (
    <div style={{ height: "100%", borderRadius: 16, overflow: "hidden", background: CS.paper, border: `1px solid ${CS.rule}`,
      padding: "13px 0 13px 16px", display: "flex", flexDirection: "column", color: CS.ink, position: "relative" }}>
      <div style={{ ...caps, fontSize: 10.5, lineHeight: 1.2, color: CS.crimson, paddingRight: 16 }}>{t("Also by the maker of Globalio")}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, paddingRight: 16 }}>
        {/* The app's icon, a gold crown on crimson. Under 360px it goes (.hero-art),
            so the title and its pill stay on one line. */}
        <span className="hero-art" aria-hidden style={{ width: 28, height: 28, borderRadius: 7, background: CS.crimson, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Crown className="cz-reign-crown" size={16} color={CS.gold} fill={CS.gold} strokeWidth={1.6} />
        </span>
        {/* Still being built, so it carries the same BETA pill as Globalio's own beta features. */}
        <div style={{ minWidth: 0, display: "flex", alignItems: "center", flexWrap: "wrap", gap: "2px 8px" }}>
          <span style={{ fontFamily: CS.head, fontSize: "clamp(23px, 7vw, 28px)", lineHeight: 1, whiteSpace: "nowrap" }}>Crown &amp; Succession</span>
          <span style={{ fontFamily: FONT.mono, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", lineHeight: 1, padding: "3px 6px", borderRadius: 999,
            color: T.amber, background: tint(T.amber, 0.1), border: `1px solid ${tint(T.amber, 0.35)}` }}>BETA</span>
        </div>
      </div>
      {!compact && <>
      {/* Two lines at most, on a 320px phone too, so it never runs under the cards. */}
      <div className="maker-blurb" style={{ fontFamily: CS.body, fontSize: 13, lineHeight: 1.35, color: CS.muted, marginTop: 6, paddingRight: 16 }}>
        {t("Every ruler of 48 countries and empires, from the first pharaohs to today.")}
      </div>
      {line()}
      </>}
      {compact && art && line()}
      <a href="https://joudrie.github.io/reign/" target="_blank" rel="noopener" onPointerDown={stop}
        style={{ marginTop: compact ? "auto" : 10, alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, padding: "10px 20px",
          background: CS.ink, color: "#fff", borderRadius: 10, boxShadow: `0 0 0 2px ${CS.paper}, 0 0 0 3px ${CS.crimson}`,
          fontFamily: CS.body, fontWeight: 600, fontSize: 15, textDecoration: "none", whiteSpace: "nowrap" }}>
        {t("Start reading")} <ExternalLink size={16} strokeWidth={2} aria-hidden />
      </a>
    </div>
  )
}
