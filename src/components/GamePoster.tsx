import { useEffect, useRef, useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import { Pointer, MousePointer2, Search, Speech, Check, X, ArrowUp, ArrowDown, Heart, Swords, Pencil, Bird } from "lucide-react"
import { POSTER_SHAPES, POSTER_MAP_VIEWBOX, POSTER_SUB_URLS } from "../data/posterShapes"
import { FLAG_MAP_VIEWBOX, FLAG_MAP_PARTS } from "../data/flagMapPoster"
import { T, tint, GROUP_TONES } from "../ui/tokens"
import { LineIcon } from "./icons"
import { LayoutIcon } from "./LayoutIcon"
import FlagImage from "./FlagImage"
import { FlagStudioArt } from "./FlagStudioArt"
import { t, num, lang } from "../i18n"
import { languageName } from "../i18n/places"

/**
 * GamePoster — the art for a game card. Every poster *demonstrates* its game:
 * Silhouette is a black-and-white US flag, The Peel is a finger scratching a
 * dark coating off Brazil, Border Map is yellow Spain with its mystery
 * neighbours outlined, … All hand-curated per game id (no random flags),
 * composed from data we already ship plus CSS — so changing a poster is
 * editing this one file, not producing 40 image assets.
 *
 * Colours *inside* a poster are scene art (flag content, map paint), so
 * specific pigments (Spanish yellow, scratch-card grey) are allowed here;
 * chrome still uses tokens.
 *
 * Fills its parent; the caller owns size, radius and overflow:hidden.
 * variant="hero" (the Trending deck) insets full-bleed art in a framed stage
 * so the flag's edges are always visible.
 */

// Historical art: our self-hosted copies of the Commons files (the paths
// HOSTED_FLAGS / fp() in data/codex.ts resolve them to). Written out here rather
// than importing codex.ts, which would pull ~600KB of flag tables into the
// main bundle just for three posters.
const HOLY_ROMAN = "/cf/5b943eb14de874a6.svg"     // Banner_of_the_Holy_Roman_Emperor_with_haloes_(1430-1806).svg
const SOVIET = "/cf/69fdadd21e7883ae.svg"         // Flag_of_the_Soviet_Union.svg
const RUSSIAN_EMPIRE = "/cf/9719488f5bdaab5d.svg" // Flag_of_the_Russian_Empire_(black-yellow-white).svg
const DC_FLAG = "/flags/wm/flag-of-washington-d-c-388ae2.svg" // self-hosted
const KYRGYZ_1992 = "/cf/fa12ec2eef7e98c7.svg"     // Flag_of_Kyrgyzstan_(1992–2023).svg
const KYRGYZ_2023 = "/cf/b83119985f678b04.svg"     // Flag_of_Kyrgyzstan.svg

const SLATE = "#1c2e36" // deep slate backdrop for map/landmark scenes

const subUrl = (code: string): string | undefined => POSTER_SUB_URLS[code]

const FILL: CSSProperties = { width: "100%", height: "100%", objectFit: "cover", display: "block" }
const flag = (code: string, style: CSSProperties = {}) =>
  <FlagImage code={code} style={{ ...FILL, ...style }} />
// An image that falls back to a plain plate (not a broken-image icon) if it fails.
function UrlImg({ src, style }: { src: string; style?: CSSProperties }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  if (failed) return <div aria-hidden style={{ ...FILL, ...style, background: T.surfaceHi }} />
  return <img src={src} alt="" loading="lazy" decoding="async" style={{ ...FILL, ...style }} onError={() => setFailed(true)} />
}
const urlImg = (src: string, style: CSSProperties = {}) => <UrlImg src={src} style={style} />

// A small framed flag "card" used inside composed scenes.
function MiniFlag({ code, src, style, className }: { code?: string; src?: string; style?: CSSProperties; className?: string }) {
  return (
    <div className={className} style={{ aspectRatio: "3 / 2", borderRadius: 4, overflow: "hidden", border: `1px solid ${T.line}`, boxShadow: `0 2px 6px -3px ${tint(T.text, 0.55)}`, background: T.surface, ...style }}>
      {src ? urlImg(src) : code ? flag(code) : null}
    </div>
  )
}

// A country shape from the world map, auto-zoomed to its own bounding box.
function MapShape({ loc, fill = "none", stroke, dashed = false }:
  { loc: string; fill?: string; stroke?: string; dashed?: boolean }) {
  const ref = useRef<SVGPathElement>(null)
  const [vb, setVb] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const shape = POSTER_SHAPES[loc]
  useEffect(() => {
    if (!ref.current) return
    const b = ref.current.getBBox()
    const pad = Math.max(b.width, b.height) * 0.09
    setVb({ x: b.x - pad, y: b.y - pad, w: b.width + pad * 2, h: b.height + pad * 2 })
  }, [loc])
  if (!shape) return null
  const sw = vb ? vb.w * 0.014 : 1
  return (
    <svg viewBox={vb ? `${vb.x} ${vb.y} ${vb.w} ${vb.h}` : POSTER_MAP_VIEWBOX} preserveAspectRatio="xMidYMid meet"
      style={{ width: "100%", height: "100%", display: "block", opacity: vb ? 1 : 0 }}>
      <path ref={ref} d={shape} fill={fill} stroke={stroke} strokeWidth={stroke ? sw : 0}
        strokeDasharray={dashed ? `${sw * 2.6} ${sw * 1.8}` : undefined} strokeLinejoin="round" />
    </svg>
  )
}

// Border Map scene: solid-yellow Spain, its mystery neighbours (Portugal and
// southern France) outlined in white with question marks inside them.
// Framing is hardcoded to the *mainland* bounding boxes (Spain 449→484 ×
// 328→355, Portugal 448→458 × 333→352, France above from y≈296 in the world
// map's 1010×666 space) — Portugal's path includes the Azores far out in the
// Atlantic, so any auto-fit zooms out to open ocean.
function BordersScene() {
  const path = (id: string): string | undefined => POSTER_SHAPES[id]
  const es = path("es"), pt = path("pt"), fr = path("fr")
  if (!es || !pt || !fr) return null
  return (
    <svg viewBox="444 312 44 46" preserveAspectRatio="xMidYMid meet"
      style={{ width: "100%", height: "100%", display: "block" }}>
      <path d={fr} fill="none" stroke="#FFFFFF" strokeWidth={0.5} strokeLinejoin="round" />
      <path d={pt} fill="none" stroke="#FFFFFF" strokeWidth={0.5} strokeLinejoin="round" />
      <path className="pa-bm-es" d={es} fill="#F1BF00" stroke="none" />
      {/* ? inside Portugal, ? inside the visible south of France */}
      <text className="pa-bm-q" style={{ ["--i" as string]: 0 }} x={452.6} y={345} fill="#FFFFFF" fontSize={8} fontWeight={800}
        textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif">?</text>
      <text className="pa-bm-q" style={{ ["--i" as string]: 1 }} x={477} y={326} fill="#FFFFFF" fontSize={8} fontWeight={800}
        textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif">?</text>
    </svg>
  )
}

// 2×2 grid of curated flags; `ring` highlights one cell (the impostor).
function FourGrid({ codes, ring, badge, move }: { codes: string[]; ring?: number; badge?: ReactNode; move?: string }) {
  return (
    <div className={move} style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 2, background: T.line }}>
        {codes.map((c, i) => (
          <div key={c} className="pa-cell" style={{ position: "relative", overflow: "hidden", ["--i" as string]: i, ["--dx" as string]: i % 2 ? "-50%" : "50%", ["--dy" as string]: i > 1 ? "-50%" : "50%" }}>
            {flag(c)}
            {ring === i && <div className="pa-ring" style={{ position: "absolute", inset: 2, borderRadius: 4, border: `2px solid ${T.danger}` }} />}
          </div>
        ))}
      </div>
      {badge}
    </div>
  )
}

// Two flags head-to-head with a VS seal (plus optional higher/lower arrows).
// Spoken Here's poster: Switzerland's main languages (2021), as a donut. The
// labels are the languages' English names, shown with languageName().
const POSTER_PIE = [
  { label: "German", pct: 62, color: "#2E64AD" },
  { label: "French", pct: 23, color: "#B4492B" },
  { label: "Italian", pct: 8, color: "#D2917B" },
  { label: "", pct: 7, color: "#ADA493" },
]
function PosterPie({ size }: { size: number }) {
  const R = 46, r = 26, C = 50
  let at = 0
  const pt = (rad: number, a: number) => `${C + rad * Math.sin(a)} ${C - rad * Math.cos(a)}`
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden style={{ flexShrink: 0 }}>
      {POSTER_PIE.map(p => {
        const a0 = (at / 100) * Math.PI * 2, a1 = ((at + p.pct) / 100) * Math.PI * 2
        at += p.pct
        const big = a1 - a0 > Math.PI ? 1 : 0
        return <path key={p.color} d={`M${pt(R, a0)}A${R} ${R} 0 ${big} 1 ${pt(R, a1)}L${pt(r, a1)}A${r} ${r} 0 ${big} 0 ${pt(r, a0)}Z`}
          fill={p.color} stroke={T.surface} strokeWidth={2} strokeLinejoin="round" />
      })}
    </svg>
  )
}

function Versus({ a, b, accent, hero, arrows = false, focusB }: { a: string; b: string; accent: string; hero: boolean; arrows?: boolean; focusB?: string }) {
  const badge: CSSProperties = { position: "absolute", top: "8%", borderRadius: 999, padding: hero ? 4 : 2, display: "flex", background: `${T.surface}F0`, boxShadow: `0 2px 6px -2px ${tint(T.text, 0.6)}` }
  return (
    <div className="pa-vs" style={{ position: "absolute", inset: 0, display: "flex", gap: 2, background: T.line }}>
      <div className="pa-vs-a" style={{ flex: 1, overflow: "hidden" }}>{flag(a)}</div>
      <div className="pa-vs-b" style={{ flex: 1, overflow: "hidden" }}>{flag(b, focusB ? { objectPosition: focusB } : {})}</div>
      {arrows && (
        <>
          <span style={{ ...badge, left: "7%" }}><ArrowUp size={hero ? 16 : 12} color={T.green} strokeWidth={2.4} /></span>
          <span style={{ ...badge, right: "7%" }}><ArrowDown size={hero ? 16 : 12} color={T.danger} strokeWidth={2.4} /></span>
        </>
      )}
      <div className="pa-vs-seal" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: hero ? 34 : 24, height: hero ? 34 : 24, borderRadius: 999, background: accent, color: T.onAccent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: hero ? 13 : 9, boxShadow: `0 2px 8px -2px ${tint(T.text, 0.6)}` }}>VS</div>
    </div>
  )
}

// Three items in sequence with connectors (lineage / timeline).
function FlagRow({ items, accent, hero, sq = false }: { items: { code?: string; src?: string }[]; accent: string; hero: boolean; sq?: boolean }) {
  // A square tile is too narrow for three flags side by side: stack them.
  if (sq) return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, background: `radial-gradient(120% 120% at 50% 22%, ${tint(accent, 0.2)}, ${tint(accent, 0.06)})` }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, width: "34%" }}>
          {i > 0 && <span style={{ width: 2, height: 3, background: tint(accent, 0.6) }} />}
          <MiniFlag code={it.code} src={it.src} style={{ width: "100%" }} />
        </div>
      ))}
    </div>
  )
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: hero ? 8 : 4, padding: hero ? "0 14px" : "0 7px", background: `radial-gradient(120% 120% at 50% 22%, ${tint(accent, 0.2)}, ${tint(accent, 0.06)})` }}>
      {items.map((it, i) => (
        <div key={i} className="pa-row" style={{ display: "flex", alignItems: "center", gap: hero ? 8 : 4, minWidth: 0, flex: 1, ["--i" as string]: i }}>
          {i > 0 && <span className="pa-row-link" style={{ flex: "0 0 auto", width: hero ? 12 : 7, height: 2, background: tint(accent, 0.6) }} />}
          <MiniFlag className="pa-row-flag" code={it.code} src={it.src} style={{ flex: 1, minWidth: 0 }} />
        </div>
      ))}
    </div>
  )
}

// The Abroad games and Demonyms: three passport stamps, in clay, sky and ink. Each name's
// textLength pins its width, so it fits before the font loads.
interface StampText { label: string; name: string; lang: string; size: number; width: number; sub?: string; labelSize?: number; subSize?: number }
const ABROAD_STAMPS: Record<string, { rect: StampText; circle: StampText; pill: StampText }> = {
  // One city three ways: Slovenian BENETKE, Russian ВЕНЕЦИЯ, and the English VENICE the player names.
  citiesabroad: {
    rect: { label: "VSTOP", name: "BENETKE", lang: "sl", size: 9.6, width: 40, sub: "SLOVENŠČINA", subSize: 3 },
    circle: { label: "РУССКИЙ", name: "ВЕНЕЦИЯ", lang: "ru", size: 8, width: 29, labelSize: 3.2 },
    pill: { label: "ENGLISH", name: "VENICE", lang: "en", size: 11.5, width: 40 },
  },
  // One country three ways: French ALLEMAGNE, Polish NIEMCY, and the English GERMANY.
  countriesabroad: {
    rect: { label: "ENTRÉE", name: "ALLEMAGNE", lang: "fr", size: 8.6, width: 46, sub: "FRANÇAIS", subSize: 3 },
    circle: { label: "POLSKI", name: "NIEMCY", lang: "pl", size: 8, width: 28, labelSize: 3.2 },
    pill: { label: "ENGLISH", name: "GERMANY", lang: "en", size: 10.5, width: 46 },
  },
  // Three countries, each stamping its own name: SUOMI, 日本 (Nihon), MAGYARORSZÁG.
  nativenames: {
    rect: { label: "FINLAND", name: "SUOMI", lang: "fi", size: 10.5, width: 34, sub: "SUOMEKSI", subSize: 3 },
    circle: { label: "JAPAN", name: "日本", lang: "ja", size: 11, width: 22, labelSize: 3.2, sub: "NIHON", subSize: 3.2 },
    pill: { label: "HUNGARY", name: "MAGYARORSZÁG", lang: "hu", size: 8.4, width: 54 },
  },
  // Demonyms: FROM NAPLES, stamped A NEAPOLITAN; OXFORD's OXONIAN beside it.
  demonyms: {
    rect: { label: "FROM", name: "NAPLES", lang: "en", size: 10.5, width: 38, sub: "ITALY", subSize: 3 },
    circle: { label: "OXFORD", name: "OXONIAN", lang: "en", size: 8, width: 29, labelSize: 3.2 },
    pill: { label: "YOU ARE A", name: "NEAPOLITAN", lang: "en", size: 9.6, width: 52 },
  },
}
// In another language, the stamps that speak the player's language say it in
// theirs (the Abroad games and Native Names take answers in it; Demonyms asks
// for the English word, so its pill says so). Sized per word, like the above.
type Stamps = { rect: StampText; circle: StampText; pill: StampText }
const STAMPS_IN: Record<string, { stamps: Record<string, Partial<{ [K in keyof Stamps]: Partial<StampText> }>>; cities: [string, string, number, number] }> = {
  de: {
    stamps: {
      citiesabroad: { pill: { label: "DEUTSCH", name: "VENEDIG", lang: "de", size: 10.5, width: 42 } },
      countriesabroad: { pill: { label: "DEUTSCH", name: "DEUTSCHLAND", lang: "de", size: 8, width: 52 } },
      nativenames: { rect: { label: "FINNLAND" }, pill: { label: "UNGARN" } },
      demonyms: { rect: { label: "AUS", name: "NEAPEL", lang: "de", sub: "ITALIEN" }, pill: { label: "AUF ENGLISCH" } },
    },
    // The corner stamp on Abroad's poster: label, name, name's size and width.
    cities: ["+ STÄDTE", "VENEDIG", 6, 23],
  },
  es: {
    stamps: {
      citiesabroad: { pill: { label: "ESPAÑOL", name: "VENECIA", lang: "es", size: 10.5, width: 42 } },
      countriesabroad: { pill: { label: "ESPAÑOL", name: "ALEMANIA", lang: "es", size: 9.6, width: 46 } },
      nativenames: { rect: { label: "FINLANDIA" }, circle: { label: "JAPÓN" }, pill: { label: "HUNGRÍA" } },
      demonyms: { rect: { label: "DE", name: "NÁPOLES", lang: "es", sub: "ITALIA" }, pill: { label: "EN INGLÉS" } },
    },
    cities: ["+ CIUDADES", "VENECIA", 6, 23],
  },
  pt: {
    stamps: {
      citiesabroad: { pill: { label: "PORTUGUÊS", name: "VENEZA", lang: "pt", size: 11, width: 40 } },
      countriesabroad: { pill: { label: "PORTUGUÊS", name: "ALEMANHA", lang: "pt", size: 9.6, width: 46 } },
      nativenames: { rect: { label: "FINLÂNDIA" }, circle: { label: "JAPÃO" }, pill: { label: "HUNGRIA" } },
      demonyms: { rect: { label: "DE", name: "NÁPOLES", lang: "pt", sub: "ITÁLIA" }, pill: { label: "EM INGLÊS" } },
    },
    cities: ["+ CIDADES", "VENEZA", 6, 21],
  },
  // French: the French stamp becomes the one the player answers in, so the
  // foreign one is Spanish ALEMANIA.
  fr: {
    stamps: {
      citiesabroad: { pill: { label: "FRANÇAIS", name: "VENISE", lang: "fr", size: 11, width: 40 } },
      countriesabroad: {
        rect: { label: "ENTRADA", name: "ALEMANIA", lang: "es", size: 9.6, width: 46, sub: "ESPAÑOL" },
        pill: { label: "FRANÇAIS", name: "ALLEMAGNE", lang: "fr", size: 8.6, width: 46 },
      },
      nativenames: { rect: { label: "FINLANDE" }, circle: { label: "JAPON" }, pill: { label: "HONGRIE" } },
      demonyms: { rect: { label: "DE", name: "NAPLES", lang: "fr", sub: "ITALIE" }, pill: { label: "EN ANGLAIS" } },
    },
    cities: ["+ VILLES", "VENISE", 6, 21],
  },
  // Italian: Venice is Italy's own city, so its pill says VENEZIA, the name
  // the player answers with.
  it: {
    stamps: {
      citiesabroad: { pill: { label: "ITALIANO", name: "VENEZIA", lang: "it", size: 10.5, width: 42 } },
      countriesabroad: { pill: { label: "ITALIANO", name: "GERMANIA", lang: "it", size: 9.6, width: 46 } },
      nativenames: { rect: { label: "FINLANDIA" }, circle: { label: "GIAPPONE" }, pill: { label: "UNGHERIA" } },
      demonyms: { rect: { label: "DA", name: "NAPOLI", lang: "it", sub: "ITALIA" }, pill: { label: "IN INGLESE" } },
    },
    cities: ["+ CITTÀ", "VENEZIA", 6, 23],
  },
  // Polish: the Polish stamp (NIEMCY) becomes the one the player answers in,
  // so the foreign one is Spanish ALEMANIA.
  pl: {
    stamps: {
      citiesabroad: { pill: { label: "POLSKI", name: "WENECJA", lang: "pl", size: 10.5, width: 42 } },
      countriesabroad: {
        circle: { label: "ESPAÑOL", name: "ALEMANIA", lang: "es", size: 7, width: 30 },
        pill: { label: "POLSKI", name: "NIEMCY", lang: "pl", size: 10.5, width: 40 },
      },
      nativenames: { rect: { label: "FINLANDIA" }, circle: { label: "JAPONIA" }, pill: { label: "WĘGRY" } },
      demonyms: { rect: { label: "Z", name: "NEAPOLU", lang: "pl", sub: "WŁOCHY" }, pill: { label: "PO ANGIELSKU" } },
    },
    cities: ["+ MIASTA", "WENECJA", 6, 23],
  },
}
function stampsFor(id: string): Stamps {
  const base = ABROAD_STAMPS[id] ?? ABROAD_STAMPS.citiesabroad
  const local = STAMPS_IN[lang()]?.stamps[id]
  return local ? { rect: { ...base.rect, ...local.rect }, circle: { ...base.circle, ...local.circle }, pill: { ...base.pill, ...local.pill } } : base
}

// Abroad's poster is Countries Abroad's (Germany three ways: the cover people
// recognise) with one more small stamp in the corner saying cities are in it too.
function AbroadStamps({ id }: { id: string }) {
  const both = id === "abroad"
  const { rect, circle, pill } = stampsFor(both ? "countriesabroad" : id)
  const [citiesLabel, citiesName, citiesSize, citiesWidth] = STAMPS_IN[lang()]?.cities ?? ["+ CITIES", "VENICE", 6.4, 22]
  const sans = "'Inter', system-ui, sans-serif"
  const ink = { fill: "none", strokeWidth: 1.4 } as const
  const label = (y: number, text: string, color: string, size = 3.4) => (
    <text x={0} y={y} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={size} letterSpacing={1.2} fill={color}>{text}</text>
  )
  const name = (y: number, text: string, color: string, size: number, width: number, lang: string) => (
    <text x={0} y={y} lang={lang} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={size} textLength={width} lengthAdjust="spacingAndGlyphs" fill={color}>{text}</text>
  )
  const stamp: CSSProperties = { mixBlendMode: "multiply", opacity: 0.9 }
  return (
    <svg viewBox="0 0 140 72" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%", display: "block" }}>
      <g transform="translate(40 24) rotate(-8)" style={stamp}>
      <g className="pa-stamp" style={{ ["--i" as string]: 0 }}>
        <rect x={-29} y={-13} width={58} height={26} rx={3} stroke={T.warm} {...ink} />
        <rect x={-26.5} y={-10.5} width={53} height={21} rx={1.8} stroke={T.warm} fill="none" strokeWidth={0.6} />
        {label(-5.4, rect.label, T.warm)}
        {name(3.6, rect.name, T.warm, rect.size, rect.width, rect.lang)}
        {rect.sub && label(8.6, rect.sub, T.warm, rect.subSize)}
      </g>
      </g>
      <g transform="translate(103 26) rotate(11)" style={stamp}>
      <g className="pa-stamp" style={{ ["--i" as string]: 1 }}>
        <circle r={21} stroke={T.cyan} {...ink} />
        <circle r={17.6} stroke={T.cyan} fill="none" strokeWidth={0.6} />
        <line x1={-16.4} x2={16.4} y1={-6.2} y2={-6.2} stroke={T.cyan} strokeWidth={0.6} />
        <line x1={-16.4} x2={16.4} y1={6} y2={6} stroke={T.cyan} strokeWidth={0.6} />
        {label(-9.4, circle.label, T.cyan, circle.labelSize)}
        {name(circle.sub ? 3.8 : 3.1, circle.name, T.cyan, circle.size, circle.width, circle.lang)}
        {circle.sub && label(11.4, circle.sub, T.cyan, circle.subSize)}
      </g>
      </g>
      <g transform="translate(71 52) rotate(-3)" style={stamp}>
      <g className="pa-stamp" style={{ ["--i" as string]: 2 }}>
        <rect x={-32} y={-12.5} width={64} height={25} rx={12.5} stroke={T.text} fill="none" strokeWidth={1.6} />
        {label(-5.2, pill.label, T.text)}
        {name(5.4, pill.name, T.text, pill.size, pill.width, pill.lang)}
      </g>
      </g>
      {both && (
        <g transform="translate(122 60) rotate(7)" style={stamp}>
      <g className="pa-stamp" style={{ ["--i" as string]: 3 }}>
          <rect x={-15} y={-8} width={30} height={16} rx={2} stroke={T.green} fill="none" strokeWidth={1.1} />
          {label(-2.4, citiesLabel, T.green, 3)}
          {name(4.4, citiesName, T.green, citiesSize, citiesWidth, lang())}
      </g>
        </g>
      )}
    </svg>
  )
}

// id → scene. `bleed` scenes get the framed inset stage in the hero variant so
// the flag's edges always show; composed scenes already frame themselves.
// sq: the All page's square tile, which crops wide art at the sides.
/** Flag Map's tile: a landmass's flag where Flag Map glues it (FLAG_MAP_PARTS: covering its
 *  main body), and the flag's edges over any land past it (the islands and spurs left out of the
 *  main body, about a twelfth of the tile's land), as the map's clamped texture does: each cell
 *  around the flag's rectangle that has land shows a sliver of its nearest edge or corner,
 *  stretched. Drawn under the flag, a little under its rim, so no seam shows. */
function FlagMapPart({ part, i }: { part: (typeof FLAG_MAP_PARTS)[number]; i: number }) {
  const v = part.d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (let k = 0; k + 1 < v.length; k += 2) {
    x0 = Math.min(x0, v[k]); x1 = Math.max(x1, v[k]); y0 = Math.min(y0, v[k + 1]); y1 = Math.max(y1, v[k + 1])
  }
  const [rx, ry, rw, rh] = part.rect
  const RIM = 0.5     // poster units the edges reach under the flag
  const SLIVER = 0.004 // the share of the flag an edge shows, just inside its very edge
  const GAP = 1        // a strip of land narrower than this (poster units, about half a pixel) needs no edge
  // [from, to, the flag's share shown: start, size] across, then down: before, the flag, after.
  const spans = (lo: number, hi: number, at: number, size: number) => [
    lo < at - GAP ? [lo, at + RIM, SLIVER, SLIVER] : null,
    [at, at + size, 0, 1],
    hi > at + size + GAP ? [at + size - RIM, hi, 1 - 2 * SLIVER, SLIVER] : null,
  ]
  const cols = spans(x0, x1, rx, rw), rows = spans(y0, y1, ry, rh)
  const cells: ReactNode[] = []
  rows.forEach((r, ri) => cols.forEach((c, ci) => {
    if (!r || !c || (ri === 1 && ci === 1)) return
    cells.push(
      <svg key={`${ri}${ci}`} x={c[0]} y={r[0]} width={c[1] - c[0]} height={r[1] - r[0]} viewBox={`${c[2]} ${r[2]} ${c[3]} ${r[3]}`} preserveAspectRatio="none">
        <image href={part.flag} width={1} height={1} preserveAspectRatio="none" />
      </svg>)
  }))
  return (
    <g clipPath={`url(#flagmap-${i})`}>
      {cells}
      <image href={part.flag} x={rx} y={ry} width={rw} height={rh} preserveAspectRatio="none" />
    </g>
  )
}

function buildArt(id: string, accent: string, hero: boolean, sq = false): { node: ReactNode; bleed: boolean } {
  const wash = `radial-gradient(120% 120% at 50% 22%, ${tint(accent, 0.22)}, ${tint(accent, 0.07)})`
  const box: CSSProperties = { position: "absolute", inset: 0 }

  switch (id) {
    // ── Featured explorer ──
    case "worldcup":
      // The three host nations behind a gleaming trophy.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: hero ? 6 : 4 }}>
          {/* The trophy over the three hosts, all three whole (Mexico was hidden behind it). */}
          <span className="wc-cup" style={{ display: "flex", padding: hero ? 6 : 4, borderRadius: 999, background: `${T.surface}F2`, border: `1px solid ${tint(accent, 0.5)}`,
            boxShadow: `0 2px 10px -2px ${tint(T.text, 0.6)}` }}>
            <LineIcon name="worldcup" size={hero ? 22 : 15} color={accent} strokeWidth={1.6} />
          </span>
          <div style={{ display: "flex", gap: hero ? 6 : 4 }}>
            {["us", "mx", "ca"].map((c, i) => (
              <span key={c} className="wc-flag" style={{ display: "flex", ["--i" as string]: i }}><MiniFlag code={c} style={{ width: hero ? 34 : 22 }} /></span>
            ))}
          </div>
        </div>
      ) }

    // ── Daily rituals ──
    case "funfact":
      // The daily fact: a small, tilted Polish flag with a glowing bulb beside
      // it — most of the warm wash stays visible so it reads calm.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 16 : 9 }}>
          <span className="pa-bulb" style={{ display: "flex", filter: `drop-shadow(0 0 ${hero ? 8 : 5}px ${tint(T.gold, 0.85)})` }}>
            <LineIcon name="funfact" size={hero ? 34 : 22} color={T.gold} strokeWidth={1.5} />
          </span>
          <MiniFlag className="pa-fact-flag" code="ph" style={{ width: hero ? "30%" : "38%", transform: "rotate(5deg)" }} />
        </div>
      ) }
    case "gacha":
      // A present, glowing faintly — "oh, a gift" is the whole pitch.
      return { bleed: false, node: (
        <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center", background: wash }}>
          <span className="pa-gift" style={{ display: "flex", filter: `drop-shadow(0 0 ${hero ? 9 : 6}px ${tint(accent, 0.75)})` }}>
            <LineIcon name="gacha" size={hero ? 52 : 30} color={accent} strokeWidth={1.4} />
          </span>
        </div>
      ) }
    case "flagbracket":
      // A four-flag bracket: Kazakhstan & Iceland vs Canada & Brazil.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "stretch", padding: hero ? "12px 14px" : "7px 8px", gap: 4 }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "27%" }}>
            <MiniFlag className="pa-br-win" code="kz" /><MiniFlag className="pa-br-out" code="is" />
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ flex: 1, height: "100%" }}>
            {["M0 22 H30 V78 H0", "M30 50 H46", "M100 22 H70 V78 H100", "M70 50 H54"].map((d, i) => (
              <path key={d} className="pa-br-line" d={d} fill="none" stroke={tint(accent, 0.75)} strokeWidth={2} vectorEffect="non-scaling-stroke" style={{ ["--i" as string]: i % 2 }} />
            ))}
            <circle className="pa-br-dot" cx="50" cy="50" r="5" fill={accent} />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "27%" }}>
            <MiniFlag className="pa-br-out" code="ca" /><MiniFlag className="pa-br-win" code="br" />
          </div>
        </div>
      ) }
    case "tierlist":
      // Zoomed S / A tier rows with a cursor dragging Poland into S.
      return { bleed: false, node: (
        <div style={{ ...box, display: "flex", flexDirection: "column", gap: 2, background: T.line }}>
          {[{ k: "S", c: T.gold }, { k: "A", c: T.green }].map(t => (
            <div key={t.k} style={{ flex: 1, display: "flex", background: T.surfaceHi }}>
              <div style={{ width: hero ? 36 : 24, display: "flex", alignItems: "center", justifyContent: "center", background: tint(t.c, 0.3), fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: hero ? 18 : 13, color: T.text }}>{t.k}</div>
            </div>
          ))}
          <div className="pa-tier" style={{ position: "absolute", left: "46%", top: "18%", width: hero ? "26%" : "32%", transform: "rotate(-7deg)" }}>
            <MiniFlag code="pl" />
            <MousePointer2 size={hero ? 20 : 14} color={T.text} fill={T.surface} strokeWidth={1.7} style={{ position: "absolute", right: -6, bottom: -7 }} />
          </div>
        </div>
      ) }

    // ── One Glance ──
    case "silhouette":
      // The American flag drained to pure black and white, on the normal wash.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="pa-sil" style={{ width: hero ? "52%" : "64%", aspectRatio: "3 / 2", borderRadius: 4, overflow: "hidden", border: `1px solid ${T.line}`, boxShadow: `0 3px 10px -4px ${tint(T.text, 0.6)}` }}>
            {flag("us", { filter: "grayscale(1) contrast(1.6)" })}
          </div>
        </div>
      ) }
    case "thecrop":
      // Deep zoom into the Vatican flag, magnifier in the corner.
      return { bleed: true, node: (
        <div className="pa-crop" style={{ ...box, background: tint(accent, 0.1), ["--z" as string]: hero ? 3.2 : 2.8 }}>
          {flag("va", { transform: `scale(${hero ? 3.2 : 2.8})`, transformOrigin: "62% 58%" })}
          <div className="pa-crop-lens" style={{ position: "absolute", right: hero ? 10 : 5, bottom: hero ? 8 : 4, color: accent, background: `${T.surface}F0`, borderRadius: 999, padding: hero ? 6 : 4, display: "flex", border: `1px solid ${tint(accent, 0.5)}` }}>
            <Search size={hero ? 20 : 13} color={accent} strokeWidth={1.8} />
          </div>
        </div>
      ) }
    case "thepeel":
      // A solid finger scratching a zigzag path of coating off Brazil.
      return { bleed: true, node: (
        <div style={{ ...box, background: "#22282b" }}>
          <div className="pa-peel" style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", inset: 0, clipPath: "polygon(8% 58%, 28% 42%, 50% 47%, 70% 27%, 90% 16%, 92% 40%, 72% 53%, 50% 73%, 30% 68%, 12% 82%)" }}>
              {flag("br")}
            </div>
          </div>
          <Pointer className="pa-peel-hand" size={hero ? 30 : 20} color="#22282b" fill="#F2EBDB" strokeWidth={1.4} style={{ position: "absolute", right: "5%", top: "10%", transform: "rotate(-18deg)" }} />
        </div>
      ) }
    case "composer":
      // The 3×3 tile board mid-game: centre + a corner flipped, Mexico beneath.
      return { bleed: true, node: (
        <div style={{ ...box }}>
          {flag("mx")}
          <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr 1fr", gap: 1 }}>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className={[2, 4].includes(i) ? undefined : "pa-tile"} style={{ background: [2, 4].includes(i) ? "transparent" : T.surfaceHi, border: `1px solid ${T.line}`, ["--o" as string]: [0, 3, 0, 5, 0, 1, 4, 6, 2][i] }} />
            ))}
          </div>
        </div>
      ) }
    case "buildflag":
      // The French tricolore being assembled — red band still to place.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: hero ? "52%" : "66%", aspectRatio: "3 / 2", display: "flex", gap: 3 }}>
            <div style={{ flex: 1, background: "#0055A4", borderRadius: 3, boxShadow: `0 2px 6px -3px ${tint(T.text, 0.55)}` }} />
            <div style={{ flex: 1, background: "#FFFFFF", borderRadius: 3, border: `1px solid ${T.line}` }} />
            <div style={{ position: "relative", flex: 1, borderRadius: 3, border: `2px dashed ${tint(T.text, 0.45)}` }}>
              <span className="pa-build" style={{ position: "absolute", inset: -2, borderRadius: 3, background: "#EF4135", opacity: 0 }} />
            </div>
          </div>
        </div>
      ) }
    case "frankenflag":
      // Top half of one flag stitched to the bottom half of another.
      return { bleed: true, node: (
        <div style={{ ...box }}>
          <div className="pa-fk-top" style={{ position: "absolute", left: 0, right: 0, top: 0, height: "50%", overflow: "hidden" }}>
            {flag("de", { height: "200%" })}
          </div>
          <div className="pa-fk-bot" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "50%", overflow: "hidden" }}>
            {flag("br", { height: "200%", transform: "translateY(-50%)" })}
          </div>
          <div className="pa-fk-seam" style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 2, marginTop: -1, background: T.surface, opacity: 0.9 }} />
        </div>
      ) }

    case "flagfusion":
      // A real fused flag: Brazil's layout, Afghanistan's emblem, Bhutan's
      // colours (public/fusion/example.svg, from scripts/flag-fusion/poster.mjs).
      return { bleed: true, node: (
        <div className="ff" style={{ ...box, background: tint(accent, 0.1) }}>
          {/* In Play's deck (.poster-live) the three source flags slide together and fuse. */}
          <span className="ff-out" style={{ position: "absolute", inset: 0, display: "block" }}>{urlImg("/fusion/example.svg")}</span>
          {["br", "af", "bt"].map((c, i) => (
            <span key={c} className="ff-src" aria-hidden style={{ position: "absolute", top: "32%", left: `${6 + i * 32}%`, width: "24%", aspectRatio: "3 / 2",
              borderRadius: 3, overflow: "hidden", boxShadow: `0 2px 6px -2px ${tint(T.text, 0.6)}`, ["--x" as string]: `${(1 - i) * 133}%` }}>
              {flag(c, { width: "100%", height: "100%", objectFit: "cover" })}
            </span>
          ))}
        </div>
      ) }

    case "flagmap": {
      // The world (Antarctica aside), each landmass with its own country's flag glued onto
      // the land (a flag of stripes stretched to fill it, any other in its own proportions
      // covering it, centred), cropped to the coast, as Flag Map draws them (light tan
      // water, thin border). Outlines and flags: scripts/flagmap/geo.mjs.
      const [, , w, h] = FLAG_MAP_VIEWBOX.split(" ").map(Number)
      return { bleed: true, node: (
        <div className="pa-fmap" style={{ ...box, background: "#F2EAD8", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg viewBox={`-30 -30 ${w + 60} ${h + 60}`} style={{ width: "auto", height: hero ? "80%" : "88%", maxWidth: "92%", display: "block" }} aria-hidden>
            <defs>{FLAG_MAP_PARTS.map((p, i) => <clipPath key={i} id={`flagmap-${i}`}><path d={p.d} /></clipPath>)}</defs>
            {FLAG_MAP_PARTS.map((p, i) => <FlagMapPart key={i} part={p} i={i} />)}
            {FLAG_MAP_PARTS.map((p, i) => <path key={i} d={p.d} fill="none" stroke="#66502F" strokeWidth={2} strokeLinejoin="round" />)}
          </svg>
        </div>
      ) }
    }

    case "flagidentifier": {
      // The three answers (a diagonal split, three colours, an animal) and
      // the flag they found: Bhutan's dragon.
      const chip: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 4 : 3, height: hero ? 28 : 16, borderRadius: hero ? 6 : 4, background: T.surface, border: `1px solid ${T.line}` }
      const dot = (c: string) => <span key={c} style={{ width: hero ? 8 : 5, height: hero ? 8 : 5, borderRadius: 999, background: c, border: `1px solid ${tint(T.text, 0.2)}` }} />
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 12 : 7 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: hero ? 5 : 3, width: hero ? "24%" : "30%" }}>
            <div className="pa-id-chip" style={{ ...chip, ["--i" as string]: 0, ["--acc" as string]: accent }}><LayoutIcon id="diagonal" width={hero ? 28 : 16} ink={accent} /></div>
            <div className="pa-id-chip" style={{ ...chip, ["--i" as string]: 1, ["--acc" as string]: accent }}>{["#FFCD00", "#FF671F", "#FFFFFF"].map(dot)}</div>
            <div className="pa-id-chip" style={{ ...chip, ["--i" as string]: 2, ["--acc" as string]: accent }}><Bird size={hero ? 16 : 10} color={accent} strokeWidth={1.8} /></div>
          </div>
          <span className="pa-id-line" style={{ width: hero ? 16 : 9, height: 2, background: tint(accent, 0.7) }} />
          <MiniFlag className="pa-id-flag" code="bt" style={{ width: hero ? "34%" : "40%" }} />
        </div>
      ) }
    }

    case "flagnews": {
      // A news page: a masthead rule, then a flag that changed (Kyrgyzstan's
      // wavy-rayed sun, then its straightened one) above two lines of copy.
      const line = (w: number, i: number) => <span className="pa-news-line" style={{ ["--i" as string]: i, height: hero ? 3 : 2, width: `${w}%`, borderRadius: 2, background: tint(T.text, 0.28) }} />
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: hero ? "58%" : "72%", display: "flex", flexDirection: "column", gap: hero ? 6 : 4, padding: hero ? 10 : 6,
            borderRadius: 6, background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 2px 6px -3px ${tint(T.text, 0.55)}` }}>
            <span style={{ height: hero ? 4 : 3, width: "100%", borderRadius: 2, background: accent }} />
            <div style={{ display: "flex", alignItems: "center", gap: hero ? 6 : 3 }}>
              <MiniFlag className="pa-news-old" src={KYRGYZ_1992} style={{ flex: 1 }} />
              <span aria-hidden className="pa-news-arrow" style={{ display: "inline-block", color: accent, fontSize: hero ? 14 : 9, fontWeight: 700, lineHeight: 1 }}>→</span>
              <MiniFlag className="pa-news-new" src={KYRGYZ_2023} style={{ flex: 1 }} />
            </div>
            {line(92, 0)}
            {line(64, 1)}
          </div>
        </div>
      ) }
    }

    case "explore": {
      // A wall of flags players made (a Nordic cross, a tricolour with a sun,
      // a diagonal with a star, a crescent in a disc), the first one liked most.
      const star = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.38 : r
        return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`
      }).join(" ")
      const flags: ReactNode[] = [
        <><rect width={30} height={20} fill="#1F6F6B" /><rect x={8} width={4} height={20} fill="#E3B23C" /><rect y={8} width={30} height={4} fill="#E3B23C" /></>,
        <><rect width={10} height={20} fill="#2B2D77" /><rect x={10} width={10} height={20} fill="#F4E9D8" /><rect x={20} width={10} height={20} fill="#C2735A" /><circle cx={15} cy={10} r={4} fill="#946620" /></>,
        <><rect width={30} height={20} fill="#0B3D91" /><polygon points="30,0 30,20 0,20" fill="#FCD116" /><polygon points={star(8, 6.5, 3.6)} fill="#FFFFFF" /></>,
        <><rect width={30} height={20} fill="#1F3A3C" /><circle cx={15} cy={10} r={6} fill="#E3B23C" /><circle cx={16.8} cy={9} r={4.8} fill="#1F3A3C" /></>,
      ]
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: hero ? 8 : 4, width: hero ? "56%" : "68%" }}>
            {flags.map((f, i) => (
              <div key={i} className="pa-wall" style={{ aspectRatio: "3 / 2", borderRadius: 4, overflow: "hidden", border: `1px solid ${T.line}`, boxShadow: `0 2px 6px -3px ${tint(T.text, 0.55)}`, background: T.surface, ["--i" as string]: i }}>
                <svg viewBox="0 0 30 20" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>{f}</svg>
              </div>
            ))}
            <span className="pa-like" style={{ position: "absolute", left: hero ? -8 : -4, top: hero ? -8 : -4, display: "inline-flex", alignItems: "center", gap: 2,
              padding: hero ? "2px 8px" : "0 4px", borderRadius: 999, background: T.surface, border: `1px solid ${tint(accent, 0.5)}`,
              color: accent, fontSize: hero ? 12 : 8, fontWeight: 700, lineHeight: hero ? "16px" : "12px" }}>
              <Heart size={hero ? 12 : 8} fill={accent} color={accent} strokeWidth={1.8} /> 24
            </span>
          </div>
        </div>
      ) }
    }

    case "postermaker": {
      // A poster: a sheet of paper with a title line and a grid of flags
      // (components/PosterMakerScreen.tsx; test site only).
      const codes = ["fr", "jp", "br", "se", "ca", "za", "in", "mx", "ch"]
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ height: "84%", aspectRatio: "3 / 4", padding: hero ? "8px 8px" : "4px 5px", borderRadius: 3, background: "#F4EEE1",
            border: `1px solid ${T.line}`, boxShadow: `0 3px 10px -4px ${tint(T.text, 0.6)}`, display: "flex", flexDirection: "column", alignItems: "center", gap: hero ? 6 : 3 }}>
            <span className="pa-pm-title" style={{ height: hero ? 4 : 2.5, width: "60%", borderRadius: 2, background: tint(T.text, 0.7) }} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: hero ? 5 : 3, width: "100%", marginTop: "auto", marginBottom: "auto" }}>
              {codes.map((c, i) => <div key={c} className="pa-pm-cell" style={{ aspectRatio: "3 / 2", overflow: "hidden", boxShadow: `0 0 0 0.5px ${tint(T.text, 0.25)}`, ["--i" as string]: i }}>{flag(c)}</div>)}
            </div>
          </div>
        </div>
      ) }
    }

    case "flagstudio":
      // A flag being made (components/FlagStudioArt.tsx, which Today's
      // carousel draws without loading every poster).
      return { bleed: true, node: <FlagStudioArt hero={hero} /> }

    case "geopaint": {
      // The Stars & Stripes, recoloured with lime-green stripes — eye-catching,
      // and a literal hint at the game: take a flag and repaint its colours.
      const LIME = "#A3E635", NAVY = "#2B2D77"
      const sh = 53 / 13 // stripe height in a 100×53 (flag-ratio) viewBox
      return { bleed: true, node: (
        <svg viewBox="0 0 100 53" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
          {Array.from({ length: 13 }, (_, i) => (
            <rect key={i} className={i % 2 === 0 ? "gp-stripe" : undefined} x={0} y={i * sh} width={100} height={sh} fill={i % 2 === 0 ? LIME : "#FFFFFF"}
              style={i % 2 === 0 ? { ["--i" as string]: i / 2 } : undefined} />
          ))}
          <rect x={0} y={0} width={40} height={sh * 7} fill={NAVY} />
          {Array.from({ length: 4 }).flatMap((_, r) =>
            Array.from({ length: 5 }).map((_, c) => (
              <circle key={`${r}-${c}`} cx={5 + c * 7.5} cy={4.5 + r * 6.4} r={1.25} fill="#FFFFFF" />
            )))}
        </svg>
      ) }
    }

    case "sketchflag":
      // A half-drawn Japan: a dashed red circle on a white card, pencil in hand.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative", width: hero ? "52%" : "64%", aspectRatio: "3 / 2", borderRadius: 4, background: "#FFFFFF", border: `1px solid ${T.line}`, boxShadow: `0 3px 10px -4px ${tint(T.text, 0.6)}` }}>
            <svg viewBox="0 0 100 67" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
              <circle className="pa-sketch" cx="50" cy="33" r="17" fill="none" stroke="#C8102E" strokeWidth="4" strokeDasharray="4 4" strokeLinecap="round" />
            </svg>
            <Pencil className="pa-pencil" size={hero ? 26 : 18} color={T.text} fill={T.surface} strokeWidth={1.5} style={{ position: "absolute", right: -6, bottom: -7, transform: "rotate(8deg)" }} />
          </div>
        </div>
      ) }
    case "flagoutline":
      // A neon outline flag — vertical tricolour drawn as strokes only, with a ?.
      return { bleed: true, node: (
        <div style={{ ...box, background: "#0b0b10" }}>
          <svg viewBox="0 0 300 200" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
            {[6, 104, 202].map((x, i) => (
              <rect key={x} className="pa-ol" pathLength={1} x={x} y={6} width={92} height={188} fill="none" stroke={tint(accent, 0.85)} strokeWidth={3} rx={3} style={{ ["--i" as string]: i }} />
            ))}
            <text className="pa-ol-q" x="150" y="118" textAnchor="middle" fontSize="64" fontWeight="800" fill={tint(accent, 0.9)} fontFamily="'Playfair Display', Georgia, serif">?</text>
          </svg>
        </div>
      ) }

    // ── Spot It ──
    case "spoterror":
      // Italy with the wrong middle band (blue, not white), ringed in red.
      return { bleed: true, node: (
        <div style={{ ...box }}>
          <svg viewBox="0 0 300 200" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
            <rect x={0} y={0} width={100} height={200} fill="#008C45" />
            <rect className="pa-se-band" x={100} y={0} width={100} height={200} fill="#0047AB" />
            <rect x={200} y={0} width={100} height={200} fill="#CD212A" />
            <rect className="pa-se-ring" pathLength={1} x={104} y={6} width={92} height={188} fill="none" stroke={T.danger} strokeWidth={8} rx={4} />
          </svg>
        </div>
      ) }
    case "oddoneout":
      // Three Nordic crosses and one impostor, ringed.
      return { bleed: true, node: <FourGrid codes={["dk", "no", "se", "ch"]} ring={3} move="pa-odd" /> }
    case "lookalikes":
      // Four genuinely confusable tricolores.
      return { bleed: true, node: <FourGrid codes={["ro", "td", "ad", "md"]} move="pa-look" /> }
    case "flagdna":
      // The helix and a white flag bearing a big red question mark.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 16 : 9 }}>
          <span className="pa-dna" style={{ display: "flex" }}><LineIcon name="flagdna" size={hero ? 42 : 27} color={accent} strokeWidth={1.5} /></span>
          <div className="pa-dna-card" style={{ width: hero ? "30%" : "38%", aspectRatio: "3 / 2", borderRadius: 4, background: "#FFFFFF", border: `1px solid ${T.line}`, boxShadow: `0 2px 6px -3px ${tint(T.text, 0.55)}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: hero ? 26 : 18, color: "#C8102E" }}>?</div>
        </div>
      ) }
    case "symbolhunt":
      // Four star-bearing flags under the magnifier.
      return { bleed: true, node: (
        <FourGrid codes={["tr", "vn", "ma", "so"]} badge={
          <div className="pa-hunt" style={{ position: "absolute", right: hero ? 10 : 5, bottom: hero ? 8 : 4, color: accent, background: `${T.surface}F0`, borderRadius: 999, padding: hero ? 6 : 4, display: "flex", border: `1px solid ${tint(accent, 0.5)}` }}>
            <LineIcon name="symbolhunt" size={hero ? 20 : 13} color={accent} />
          </div>
        } />
      ) }
    case "flagfamilies":
      // The Nordic cross family, together.
      return { bleed: true, node: <FourGrid codes={["dk", "se", "no", "is"]} move="pa-fam" /> }

    // ── Cartographer ──
    case "geo":
      // Italy's shape, bright white on deep slate.
      return { bleed: false, node: (
        <div style={{ ...box, background: SLATE, padding: hero ? 8 : 5 }}>
          <div className="pa-geo" style={{ width: "100%", height: "100%" }}><MapShape loc="it" fill="#FFFFFF" /></div>
        </div>
      ) }
    case "bordermap":
      // Solid-yellow Spain; Portugal & southern France outlined with ?s.
      return { bleed: false, node: (
        <div style={{ ...box, background: SLATE, padding: hero ? 6 : 4 }}>
          <BordersScene />
        </div>
      ) }
    case "borderchain":
      // Greece to China, hop by hop along a dotted path.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", padding: hero ? "0 14px" : "0 8px", gap: hero ? 8 : 5 }}>
          <MiniFlag code="gr" style={{ width: "24%" }} />
          <svg className="pa-hop" viewBox="0 0 100 60" preserveAspectRatio="none" style={{ flex: 1, height: "60%" }}>
            <polyline points="2,44 26,18 50,42 74,16 98,34" fill="none" stroke={tint(accent, 0.8)} strokeWidth={2.5}
              strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
            {[[26, 18], [50, 42], [74, 16]].map(([x, y]) => (
              <circle key={`${x}`} cx={x} cy={y} r={4.5} fill={accent} stroke={T.surface} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <MiniFlag className="pa-hop-end" code="cn" style={{ width: "24%" }} />
        </div>
      ) }
    case "continentsort":
      // One flag from each corner of the world.
      return { bleed: true, node: <FourGrid codes={["jp", "br", "fr", "za"]} move="pa-sort" /> }

    // ── Sharp Recall ──
    case "reversequiz":
      // Name in mind, flags on the table: a mystery mark and Nepal's
      // unmistakable shape to find.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 18 : 10 }}>
          <span className="pa-rq-q" style={{ display: "inline-block", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: hero ? 40 : 26, color: accent }}>?</span>
          <div className="pa-rq-flag" style={{ width: hero ? "26%" : "34%", aspectRatio: "4 / 3", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FlagImage code="np" style={{ maxWidth: "100%", maxHeight: "100%", display: "block", filter: `drop-shadow(0 2px 5px ${tint(T.text, 0.45)})` }} />
          </div>
        </div>
      ) }
    case "capitalquiz":
      // The Washington Monument and the Capitol dome — unmistakably a capital.
      return { bleed: false, node: (
        <div style={{ ...box, background: SLATE, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg viewBox="0 0 130 100" preserveAspectRatio="xMidYMid meet" style={{ height: "84%" }}>
            {/* monument */}
            <g className="pa-cap-mon">
              <polygon points="38,6 33.5,17 42.5,17" fill="#FFFFFF" />
              <polygon points="34,17 42,17 45.5,78 30.5,78" fill="#FFFFFF" />
            </g>
            {/* capitol: steps, colonnade, dome, cupola */}
            <g className="pa-cap-dome">
            <rect x="68" y="72" width="48" height="6" rx="1" fill="#FFFFFF" />
            <rect x="73" y="58" width="38" height="14" fill="#FFFFFF" />
            {[78, 84, 90, 96, 102].map(x => <rect key={x} x={x} y={60} width={2.4} height={10} fill={SLATE} />)}
            <path d="M76 58 Q92 34 108 58 Z" fill="#FFFFFF" />
            <rect x="90" y="26" width="4" height="9" fill="#FFFFFF" />
            <circle cx="92" cy="24" r="2.4" fill="#FFFFFF" />
            </g>
            {/* ground */}
            <rect x="16" y="80" width="100" height="2.5" rx="1.2" fill="#FFFFFF" opacity="0.85" />
            <rect x="32" y="87" width="68" height="1.6" rx="0.8" fill="#FFFFFF" opacity="0.35" />
          </svg>
        </div>
      ) }
    case "abroad":
    case "citiesabroad":
    case "countriesabroad":
    case "nativenames":
    case "demonyms":
      // Passport stamps (ABROAD_STAMPS): one city or country stamped three
      // ways, or three countries each stamping its own name.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash }}>
          <AbroadStamps id={id} />
        </div>
      ) }
    case "statclash":
      // Largest country vs smallest.
      return { bleed: true, node: <Versus a="ru" b="va" accent={accent} hero={hero} focusB="78% 50%" /> }
    case "higherlower":
      return { bleed: true, node: <Versus a="cn" b="in" accent={accent} hero={hero} arrows /> }

    // ── Loremaster ──
    case "language":
      // Someone speaking; the bubble holds candidate flags and a mystery.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 12 : 7 }}>
          {!sq && <span className="pa-lang-voice" style={{ display: "flex" }}><Speech size={hero ? 36 : 24} color={accent} strokeWidth={1.5} /></span>}
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: hero ? 6 : 4, padding: hero ? "8px 12px" : "5px 8px", borderRadius: 12, background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 2px 6px -3px ${tint(T.text, 0.5)}` }}>
            <span style={{ position: "absolute", left: -5, top: "50%", width: 9, height: 9, transform: "translateY(-50%) rotate(45deg)", background: T.surface, borderLeft: `1px solid ${T.line}`, borderBottom: `1px solid ${T.line}` }} />
            <MiniFlag className="pa-lang-f pa-lang-f1" code="it" style={{ width: hero ? 26 : 18, boxShadow: "none" }} />
            <MiniFlag className="pa-lang-f pa-lang-f2" code="jp" style={{ width: hero ? 26 : 18, boxShadow: "none" }} />
            <span className="pa-lang-q" style={{ display: "inline-block", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: hero ? 16 : 12, color: accent }}>?</span>
          </div>
        </div>
      ) }
    case "spoken":
      // A small donut of one country's languages, labelled beside it
      // (Switzerland's: German, French, Italian). Colours are the game's
      // family tones: Germanic blue, Romance terracotta and a lighter step of it.
      return { bleed: false, node: (
        // On a tile the art keeps left and low, clear of the favourite star,
        // and the labels drop their shares.
        <div style={{ ...box, background: wash, display: "flex", flexDirection: sq ? "column" : "row", alignItems: hero || sq ? "center" : "flex-end", justifyContent: hero || sq ? "center" : "flex-start",
          gap: hero ? 16 : 6, padding: hero || sq ? 0 : "0 0 8px 10px" }}>
          <span className="pa-pie" style={{ display: "flex", flexShrink: 0 }}><PosterPie size={hero ? 76 : 40} /></span>
          <div style={{ display: "flex", flexDirection: "column", gap: hero ? 4 : 2 }}>
            {POSTER_PIE.filter(p => p.label).map((p, i) => (
              <span key={p.label} className="pa-pie-label" style={{ ["--i" as string]: i, display: "flex", alignItems: "center", gap: hero ? 6 : 3, fontSize: hero ? 13 : 8.5, fontWeight: 700, color: T.text, lineHeight: 1.1, whiteSpace: "nowrap" }}>
                <span style={{ width: hero ? 9 : 6, height: hero ? 9 : 6, borderRadius: 2, background: p.color, flexShrink: 0 }} />
                {languageName({ name: p.label })}{hero && <span style={{ fontWeight: 600, color: T.muted }}>{t("{pct}%", { pct: num(p.pct) })}</span>}
              </span>
            ))}
          </div>
        </div>
      ) }
    case "whosearms": {
      // Kenya's coat of arms and, beside it, the flag it belongs to still
      // hidden: a dashed card with a question mark. On a tile the pair sits
      // left and low, clear of the favourite star; on a square it stacks.
      const tile = !hero && !sq
      const w = hero ? 60 : sq ? 30 : 34
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", flexDirection: sq ? "column" : "row",
          alignItems: tile ? "flex-end" : "center", justifyContent: tile ? "flex-start" : "center",
          gap: hero ? 14 : sq ? 4 : 6, padding: tile ? "0 0 6px 10px" : 0 }}>
          <img className="pa-arms" src="/arms/ke.png" alt="" loading="lazy" decoding="async"
            style={{ height: hero ? "78%" : sq ? "52%" : "86%", aspectRatio: "1 / 1", objectFit: "contain", display: "block", flexShrink: 0,
              filter: `drop-shadow(0 2px 4px ${tint(T.text, 0.3)})` }} />
          {!sq && <span aria-hidden className="pa-arms-line" style={{ width: hero ? 16 : 8, height: 2, flexShrink: 0, marginBottom: tile ? w / 3 - 1 : 0, background: tint(accent, 0.6) }} />}
          <span className="pa-arms-q" style={{ width: w, aspectRatio: "3 / 2", flexShrink: 0, borderRadius: 4, border: `1.5px dashed ${tint(accent, 0.75)}`, background: `${T.surface}B0`,
            display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: w * 0.42, lineHeight: 1, color: accent }}>?</span>
        </div>
      ) }
    }
    case "twotruths":
      // Three statements about a country — two check out, one is the lie.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", flexDirection: "column", justifyContent: "center", gap: hero ? 6 : 4, padding: hero ? "0 22px" : "0 12px" }}>
          {[T.green, T.green, T.danger].map((c, i) => (
            <div key={i} className="pa-tt-row" style={{ ["--i" as string]: i, display: "flex", alignItems: "center", gap: hero ? 8 : 5, padding: hero ? "5px 9px" : "3px 6px", borderRadius: 6, background: T.surface, border: `1px solid ${T.line}` }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ height: hero ? 3 : 2, width: "82%", borderRadius: 2, background: tint(T.text, 0.3) }} />
                <span style={{ height: hero ? 3 : 2, width: "55%", borderRadius: 2, background: tint(T.text, 0.18) }} />
              </div>
              <span className="pa-tt-mark" style={{ display: "flex" }}>{c === T.danger
                ? <X size={hero ? 15 : 11} color={c} strokeWidth={2.6} />
                : <Check size={hero ? 15 : 11} color={c} strokeWidth={2.6} />}</span>
            </div>
          ))}
        </div>
      ) }
    case "forgery":
      // Two Italys side by side — one genuine, one mirrored so the red leads.
      // (Italy isn't one of the in-game forgeries, so nothing is spoiled.)
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 12 : 7 }}>
          <div style={{ position: "relative", width: hero ? "28%" : "34%" }}>
            <MiniFlag code="it" />
            <div className="pa-fg-mark pa-fg-ok" style={{ position: "absolute", right: -5, top: -5, width: hero ? 18 : 14, height: hero ? 18 : 14, borderRadius: 999, background: T.surface, border: `1.5px solid ${T.green}`, color: T.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Check size={hero ? 11 : 8} strokeWidth={3} />
            </div>
          </div>
          <div style={{ position: "relative", width: hero ? "28%" : "34%" }}>
            <MiniFlag className="pa-fg-fake" code="it" style={{ transform: "scaleX(-1)" }} />
            <div className="pa-fg-mark pa-fg-no" style={{ position: "absolute", right: -5, top: -5, width: hero ? 18 : 14, height: hero ? 18 : 14, borderRadius: 999, background: T.surface, border: `1.5px solid ${T.danger}`, color: T.danger, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <X size={hero ? 11 : 8} strokeWidth={3} />
            </div>
          </div>
        </div>
      ) }
    case "realorbot":
      // A Canada that's the wrong colour — clearly a bot's work. Zoomed in a
      // touch so the maple leaf owns the left; the bot seal sits to the right.
      return { bleed: true, node: (
        <div className="rob" style={{ ...box, background: tint(accent, 0.1) }}>
          {flag("ca", { filter: "hue-rotate(160deg) saturate(1.4)", transform: "scale(1.25)", transformOrigin: "42% 50%" })}
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,0.07) 3px 4px)" }} />
          <div className="rob-scan" aria-hidden />
          <div className="rob-seal" style={{ position: "absolute", right: "7%", top: "50%", transform: "translateY(-50%)", width: hero ? 40 : 28, height: hero ? 40 : 28, borderRadius: 999, background: `${T.surface}F2`, border: `2px solid ${accent}`, color: accent, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 10px -2px ${tint(T.text, 0.6)}` }}>
            <LineIcon name="realorbot" size={hero ? 24 : 17} color={accent} strokeWidth={1.8} />
          </div>
        </div>
      ) }
    case "deadoralive": {
      // The Soviet flag — the canonical "vanished" flag.
      return { bleed: true, node: (
        <div style={{ ...box, background: "#8a1f1f" }}>
          <div className="pa-doa" style={box}>{urlImg(SOVIET, { objectPosition: "0% 50%" })}</div>
          <div className="pa-doa-seal" style={{ position: "absolute", right: hero ? 10 : 5, bottom: hero ? 8 : 4, color: T.muted, background: `${T.surface}F0`, borderRadius: 999, padding: hero ? 6 : 4, display: "flex", border: `1px solid ${T.line}` }}>
            <LineIcon name="deadoralive" size={hero ? 18 : 12} color={T.muted} />
          </div>
        </div>
      ) }
    }
    case "timeline":
      // One country, three eras: Russian Empire → Soviet Union → Russia.
      return { bleed: false, node: <FlagRow items={[{ src: RUSSIAN_EMPIRE }, { src: SOVIET }, { code: "ru" }]} accent={accent} hero={hero} sq={sq} /> }
    case "lineage":
      // A real family tree: the Union Jack and its descendants.
      return { bleed: false, node: <FlagRow items={[{ code: "gb" }, { code: "au" }, { code: "nz" }]} accent={accent} hero={hero} sq={sq} /> }

    // ── Challenge ──
    case "gauntlet":
      // Every flag, one life: crossed swords, the march of flags, one heart.
      return { bleed: false, node: (
        <div style={{ ...box, background: SLATE, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: hero ? 8 : 5 }}>
          <span className="pa-swords" style={{ display: "flex" }}><Swords size={hero ? 30 : 20} color="#FFFFFF" strokeWidth={1.5} /></span>
          <div style={{ display: "flex", gap: hero ? 6 : 4 }}>
            {["gr", "jp", "br"].map((c, i) => <MiniFlag key={c} className="pa-march" code={c} style={{ ["--i" as string]: i, width: hero ? 30 : 21, border: "1px solid #36464e", boxShadow: "none" }} />)}
          </div>
          <Heart className="pa-heart" size={hero ? 16 : 11} color={T.danger} fill={T.danger} style={{ position: "absolute", right: "9%", top: "12%" }} />
        </div>
      ) }
    case "challenge":
      // States & provinces: Texas and Bavaria under the medal.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 12 : 7 }}>
          <span className="pa-medal" style={{ display: "flex" }}><LineIcon name="challenge" size={hero ? 32 : 21} color={accent} strokeWidth={1.5} /></span>
          <MiniFlag className="pa-ch-flag" src={subUrl("us-tx")} style={{ ["--i" as string]: 0, width: hero ? "24%" : "30%" }} />
          <MiniFlag className="pa-ch-flag" src={subUrl("de-by")} style={{ ["--i" as string]: 1, width: hero ? "24%" : "30%" }} />
        </div>
      ) }

    // ── Curriculum & subdivisions ──
    case "historical":
      // The Holy Roman Empire's eagle banner, lightly aged.
      return { bleed: true, node: (
        <div style={{ ...box, background: "#cdbb93" }}>
          <div className="pa-hist" style={box}>{urlImg(HOLY_ROMAN, { filter: "sepia(0.25)" })}</div>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(130% 130% at 50% 40%, transparent 50%, rgba(60,40,15,0.35))" }} />
        </div>
      ) }
    case "provinceroulette": {
      const src = subUrl("ca-qc") // Quebec
      if (!src) break
      return { bleed: true, node: <div style={{ ...box, background: tint(accent, 0.1), overflow: "hidden" }}><div className="pa-roul" style={box}>{urlImg(src)}</div></div> }
    }
    case "substumper": {
      const src = subUrl("us-az") // Arizona
      if (!src) break
      return { bleed: true, node: <div style={{ ...box, background: tint(accent, 0.1), overflow: "hidden" }}><div className="pa-stump" style={box}>{urlImg(src)}</div></div> }
    }
    case "identity":
    case "prideroulette":
      return { bleed: true, node: (
        <div style={{ ...box, display: "flex", flexDirection: "column" }}>
          {["#E40303", "#FF8C00", "#FFED00", "#008026", "#004CFF", "#732982"].map((c, i) => (
            <div key={c} className={id === "identity" ? "pa-stripe" : "pa-stripe-r"} style={{ ["--i" as string]: i, flex: 1, background: c }} />
          ))}
        </div>
      ) }
    case "flags":
    case "flashcards": {
      // A fanned stack of cards to learn — each deck fans its own way with its
      // own flags so the two posters read differently at a glance.
      const deck = id === "flags" ? ["us", "jp", "br"] : ["de", "ar", "ke"]
      const dir = id === "flags" ? 1 : -1
      return { bleed: false, node: (
        <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center", background: wash }}>
          <div style={{ position: "relative", width: hero ? "42%" : "58%", aspectRatio: "3 / 2" }}>
            {deck.map((c, i) => (
              <div key={c} className="pa-card" style={{ ["--i" as string]: i, position: "absolute", inset: 0, borderRadius: 5, overflow: "hidden", border: `1px solid ${T.surface}`,
                transform: "var(--fan)", ["--fan" as string]: `translate(${(i - 1) * (hero ? 9 : 5) * dir}px, ${(i - 1) * (hero ? 7 : 4)}px) rotate(${(i - 1) * 5 * dir}deg)`,
                boxShadow: `0 3px 8px -4px ${tint(T.text, 0.6)}`, zIndex: i }}>{flag(c)}</div>
            ))}
          </div>
        </div>
      ) }
    }

    // ── Beta Sandbox ──
    case "flagle":
      // Wordle tiles closing in on the answer.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: hero ? 5 : 3 }}>
          {[[tint(T.text, 0.22), T.gold, tint(T.text, 0.22), T.green, tint(T.text, 0.22)],
            [T.green, T.green, T.green, T.green, T.green]].map((row, r) => (
            <div key={r} style={{ display: "flex", gap: hero ? 5 : 3 }}>
              {row.map((c, i) => <span key={i} className="pa-fl" style={{ ["--i" as string]: r * 5 + i, width: hero ? 16 : 11, height: hero ? 16 : 11, borderRadius: 3, background: c }} />)}
            </div>
          ))}
        </div>
      ) }
    case "connections":
      // A solved board in miniature: four rows of four tiles, one row per
      // group tone, easiest (ochre) to hardest (plum), on a paper card.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div aria-hidden style={{ display: "grid", gridTemplateColumns: "repeat(4, auto)", gap: hero ? 4 : 3, padding: hero ? 8 : 5,
            borderRadius: hero ? 8 : 6, background: T.surface, border: `1px solid ${T.line}` }}>
            {GROUP_TONES.flatMap((tone, r) => [0, 1, 2, 3].map(i => (
              <span key={`${r}-${i}`} className="pa-conn" style={{ ["--i" as string]: r, width: hero ? 24 : 18, height: hero ? 14 : 9, borderRadius: 2, background: tone,
                boxShadow: `inset 0 0 0 1px ${tint(T.text, 0.12)}` }} />
            )))}
          </div>
        </div>
      ) }
    case "dailydig": {
      // A cut through the ground: sky, the crust's bands, the mantle and the
      // glowing core, with a shaft dug most of the way down and a flag at its
      // bottom (components/DailyDigScreen.tsx; test site only).
      const bands: [string, number][] = [["#86bdd8", 14], ["#5c4030", 5], ["#9a6a42", 12], ["#b08a5e", 13], ["#6e6460", 14], ["#8e2a20", 20], ["#e07c2c", 14], ["#ffd27a", 8]]
      return { bleed: false, node: (
        <div aria-hidden style={{ ...box, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {bands.map(([c, h], i) => <div key={i} style={{ height: `${h}%`, background: c }} />)}
          <div className="pa-dig-shaft" style={{ position: "absolute", left: "50%", top: "13%", width: "12%", height: "62%", translate: "-50% 0", background: "#140a06", borderRadius: "0 0 40% 40%" }} />
          <div className="pa-dig-flag" style={{ position: "absolute", left: "50%", top: "64%", width: hero ? 30 : 18, aspectRatio: "3 / 2", translate: "-50% 0", overflow: "hidden", borderRadius: 2, boxShadow: "0 0 0 1.5px #2b1d14" }}>{flag("br")}</div>
        </div>
      ) }
    }

    case "flaggrid": {
      // A grid in play: a rule mark over each column and beside each row,
      // five squares filled with flags (Japan's disc, Switzerland's cross,
      // Canada's leaf…) and four still waiting, dashed.
      const cell = hero ? 24 : sq ? 15 : 17
      const bar = hero ? 5 : 4
      const gap = hero ? 4 : 3
      const filled: (string | null)[] = ["jp", null, "br", null, "ch", "ke", "ca", null, null]
      const mark = (w: number | string, h: number | string) =>
        <span style={{ width: w, height: h, borderRadius: 2, background: tint(accent, 0.75), alignSelf: "center", justifySelf: "center" }} />
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div aria-hidden style={{ display: "grid", gridTemplateColumns: `${bar}px repeat(3, ${cell}px)`, gridTemplateRows: `${bar}px repeat(3, ${cell}px)`,
            gap, padding: hero ? 8 : 5, borderRadius: hero ? 8 : 6, background: T.surface, border: `1px solid ${T.line}` }}>
            <span />
            {[0, 1, 2].map(i => <span key={`c${i}`} style={{ display: "grid" }}>{mark("62%", bar)}</span>)}
            {[0, 1, 2].map(r => [
              <span key={`r${r}`} style={{ display: "grid" }}>{mark(bar, "62%")}</span>,
              ...filled.slice(r * 3, r * 3 + 3).map((c, i) => (
                <span key={`${r}-${i}`} className={c ? "pa-grid-cell" : undefined} style={{ borderRadius: 3, overflow: "hidden", boxSizing: "border-box",
                  background: c ? T.surfaceHi : "transparent", border: c ? `1px solid ${T.line}` : `1px dashed ${tint(accent, 0.6)}`, ["--i" as string]: r * 3 + i }}>
                  {c && <span className="pa-grid-flag" style={{ display: "block", width: "100%", height: "100%" }}>{flag(c)}</span>}
                </span>
              )),
            ])}
          </div>
        </div>
      ) }
    }
    case "uscityflags":
      // Washington, D.C. — the capital's own city flag.
      return { bleed: true, node: <div style={{ ...box, background: "#FFFFFF", overflow: "hidden" }}><div className="pa-city" style={box}>{urlImg(DC_FLAG)}</div></div> }
    case "capitalmatch":
      // Pair the flag with its capital.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 10 : 6 }}>
          <MiniFlag className="pa-cm-flag" code="fr" style={{ width: hero ? "26%" : "32%" }} />
          <span className="pa-cm-line" style={{ width: hero ? 18 : 11, height: 2, background: tint(accent, 0.7) }} />
          <span className="pa-cm-pin" style={{ display: "flex", padding: hero ? 8 : 5, borderRadius: 999, background: T.surface, border: `1px solid ${tint(accent, 0.45)}` }}>
            <LineIcon name="capitalquiz" size={hero ? 22 : 15} color={accent} strokeWidth={1.6} />
          </span>
        </div>
      ) }
    case "describeit":
      // Written clues pointing at a mystery flag.
      return { bleed: false, node: (
        <div style={{ ...box, background: wash, display: "flex", alignItems: "center", justifyContent: "center", gap: hero ? 12 : 7 }}>
          <div style={{ width: hero ? "32%" : "38%", display: "flex", flexDirection: "column", gap: hero ? 4 : 3, padding: hero ? 9 : 6, borderRadius: 6, background: T.surface, border: `1px solid ${T.line}` }}>
            {[0.85, 0.6, 0.72].map((w, i) => (
              <span key={i} className="pa-desc-line" style={{ ["--i" as string]: i, height: 2, width: `${w * 100}%`, borderRadius: 2, background: tint(T.text, 0.3) }} />
            ))}
          </div>
          <div className="pa-desc-q" style={{ width: hero ? "24%" : "30%", aspectRatio: "3 / 2", borderRadius: 4, border: `1.5px dashed ${tint(accent, 0.6)}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: hero ? 18 : 13, color: accent }}>?</div>
        </div>
      ) }
    case "oddborder":
      // Three shapes that share borders, one ocean apart — ringed.
      return { bleed: false, node: (
        // minmax(0, 1fr): a map shape is as tall as it is wide unless the row
        // can shrink it, which pushed the bottom two out of the frame.
        <div style={{ ...box, background: SLATE, display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gridTemplateRows: "minmax(0, 1fr) minmax(0, 1fr)", gap: 2, padding: 3 }}>
          {["it", "ch", "at", "jp"].map((c, i) => (
            <div key={c} className="pa-ob" style={{ ["--i" as string]: i, position: "relative", padding: 2, minWidth: 0, minHeight: 0 }}>
              <MapShape loc={c} fill="#FFFFFF" />
              {i === 3 && <div className="pa-ob-ring" style={{ position: "absolute", inset: 0, borderRadius: 4, border: `2px solid ${T.danger}` }} />}
            </div>
          ))}
        </div>
      ) }
  }

  // Default — the game's own etched glyph on a soft accent wash. Relevant and
  // calm; never a random unrelated flag.
  return { bleed: false, node: (
    <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center", background: wash }}>
      <LineIcon name={id} size={hero ? 56 : 32} color={accent} strokeWidth={1.3} />
    </div>
  ) }
}

export function GamePoster({ id, accent, variant = "tile" }:
  { id: string; accent: string; variant?: "tile" | "hero" | "square" }) {
  const hero = variant === "hero"
  const { node, bleed } = buildArt(id, accent, hero, variant === "square")
  if (hero && bleed) {
    // Inset stage: the flag art floats framed on the wash, edges fully visible.
    return (
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 120% at 50% 22%, ${tint(accent, 0.18)}, ${tint(accent, 0.06)})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", height: "calc(100% - 18px)", aspectRatio: "3 / 2", borderRadius: 8, overflow: "hidden", border: `1px solid ${T.line}`, boxShadow: `0 4px 14px -6px ${tint(T.text, 0.5)}` }}>
          {node}
        </div>
      </div>
    )
  }
  return <>{node}</>
}
