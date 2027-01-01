import { useEffect, useRef, useState } from "react"
import { ChevronRight, X } from "lucide-react"
import { T, FONT, tint, ink } from "../ui/tokens"
import { BackButton } from "./ui"
import SourceCredit, { SOURCE_LABELS, flagMapCreditLines } from "./SourceCredit"
import { t } from "../i18n"
import { FlagMapEngine } from "../flagmap/engine"
import { projectionFor, PROJECTION_KEY, type Projection } from "../flagmap/globe"
import type { CardInfo, Crumb, Mode } from "../flagmap/engine"
import { takeFlagMapAt } from "../flagmap/deepLink"
import { areaName } from "../flagmap/names"
import { countryCard } from "../flagmap/countries"
import { ALL_SUBDIVISIONS_TEST } from "../features"
import { LineIcon } from "./icons"

/**
 * Flag Map: the whole world (the Americas, Europe, Africa, Asia, Oceania and
 * Antarctica), with every area's real flag glued onto its land. Tap to go
 * down: every country and territory, then a country's states, provinces,
 * regions or departments (a US state's counties, a county's towns and cities; a Canadian
 * province's census divisions, a division's municipalities; a Brazilian
 * state's, a Dutch province's, a Swiss canton's or a Japanese prefecture's
 * municipalities; an Italian or French region's provinces or departments, a
 * Spanish community's provinces, a UK nation's counties and council areas; a
 * Moroccan region's provinces, an Ivorian district's regions, a Philippine
 * region's provinces, a Sri Lankan province's districts, the Kurdistan
 * Region's governorates, a Marshallese chain's atolls); zoom out well past
 * where you came in (pinch, wheel, −), the breadcrumb or Back to go up.
 * The map is yours to move: drag, scroll or zoom anywhere over the whole map
 * at any level. The world is a globe until the player picks the flat map
 * (Map / Globe, beside Fill / Label, remembered on this device); every level
 * is shown on either. On the flat map a tap, the breadcrumb or Back change
 * only which level is shown, at once, never where the map is (only the first
 * view is fitted); on the globe, going down glides in to show the new level
 * and going up by the breadcrumb or Back glides back out.
 * On the test site, "All subdivisions" (features.ts → allSubdivisionsOn, beside
 * Map / Globe, remembered on this device) draws every country on the world
 * level as its subdivisions, each with its own flag (flagmap/subs.ts).
 * Not a game: no score. The map is drawn by src/flagmap/engine.ts (WebGL);
 * its data is the first level here (public/flagmap/) and the rest on the region sites (flagmap/dataUrl.ts; scripts/flagmap/).
 */

const MODE_KEY = "globalio_flagmap_mode"
const SUBS_KEY = "globalio_flagmap_allsubs"
const HIST = "flagmap"
const CONTACT = "sjoudrie@gmail.com"
const A = T.cyan

function savedMode(): Mode {
  try { return localStorage.getItem(MODE_KEY) === "label" ? "label" : "fill" } catch { return "fill" }
}
/** "All subdivisions": where the switch is on (the test site), the choice saved on this device. */
function savedSubs(): boolean {
  if (!ALL_SUBDIVISIONS_TEST()) return false
  try { return localStorage.getItem(SUBS_KEY) === "1" } catch { return false }
}
/** The globe or the flat map: `?globe=` (testing), else the choice saved on this device, else the globe. */
function savedProjection(): Projection {
  let saved: string | null = null
  try { saved = localStorage.getItem(PROJECTION_KEY) } catch { /* ignore */ }
  return projectionFor(window.location.search, saved)
}

export default function FlagMapScreen({ onBack }: { onBack: () => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLCanvasElement>(null)
  const engine = useRef<FlagMapEngine | null>(null)
  const [mode, setMode] = useState<Mode>(savedMode)
  const [projection, setProjection] = useState<Projection>(savedProjection)
  const [depth, setDepth] = useState(0)
  const [crumbs, setCrumbs] = useState<Crumb[]>([])
  const [card, setCard] = useState<CardInfo | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [allSubs, setAllSubs] = useState(savedSubs)
  const [subsP, setSubsP] = useState<{ done: number; total: number } | null>(null)
  const [hintsDone, setHintsDone] = useState<number[]>([]) // the levels whose hint has faded
  const depthRef = useRef(0)
  const leaving = useRef(false)
  const syncing = useRef(false) // a history.go() of ours is under way
  const onBackRef = useRef(onBack)
  onBackRef.current = onBack

  // The engine: one per visit.
  useEffect(() => {
    if (!canvas.current || !labels.current || !wrap.current) return
    const e = new FlagMapEngine(canvas.current, labels.current, import.meta.env.BASE_URL, {
      path: (d, c) => {
        depthRef.current = d
        setDepth(d)
        setCrumbs(c)
        syncHistory()
      },
      card: setCard,
      busy: setBusy,
      failed: () => setFailed(true),
      subs: setSubsP,
    }, { globe: savedProjection() === "globe" })
    e.labelName = a => areaName(a.id, a.name, a.en)
    e.setMode(savedMode())
    e.setAllSubs(savedSubs())
    engine.current = e
    const ro = new ResizeObserver(([entry]) => e.resize(entry.contentRect.width, entry.contentRect.height))
    ro.observe(wrap.current)
    const r = wrap.current.getBoundingClientRect()
    e.resize(r.width, r.height)
    void e.start().then(() => {
      setReady(true)
      // Asked for a place (the Codex's "Show on Flag Map", a ?play=flagmap&at= link: flagmap/deepLink.ts)?
      // Taken by the engine in use only (React's StrictMode makes one and drops it first).
      if (engine.current !== e) return
      const at = takeFlagMapAt()
      if (at) void e.openPath(at)
    })
    if (import.meta.env.DEV || new URLSearchParams(window.location.search).has("fmprobe")) {
      (window as unknown as { __flagMap?: FlagMapEngine }).__flagMap = e
    }
    return () => { ro.disconnect(); e.destroy(); engine.current = null }
  }, [])

  /** Each level below the first has its own history entry (laid over App's
   *  for this screen), so the phone's Back goes up one. The map moves first;
   *  the history follows: a push per level down, a step back when it went up
   *  (by zooming out, the breadcrumb or Back). */
  function syncHistory() {
    if (syncing.current || leaving.current) return
    const st = window.history.state as { globalio?: string; id?: string; depth?: number } | null
    const at = st?.globalio === HIST ? st.depth ?? 0 : 0
    const d = depthRef.current
    if (d > at) {
      try {
        for (let k = at + 1; k <= d; k++) window.history.pushState({ globalio: HIST, depth: k, ...(st?.id ? { id: st.id } : {}) }, "")
      } catch { /* ignore */ }
    } else if (d < at) {
      syncing.current = true
      window.history.go(d - at)
    }
  }

  // The phone's and browser's Back: up one level.
  useEffect(() => {
    const onPop = (ev: PopStateEvent) => {
      const st = ev.state as { globalio?: string; depth?: number } | null
      if (leaving.current) {
        if (st?.globalio !== HIST) { leaving.current = false; onBackRef.current() }
        return
      }
      if (syncing.current) {
        // Our own step back has landed; catch up if the map moved meanwhile.
        syncing.current = false
        syncHistory()
        return
      }
      const d = st?.globalio === HIST ? st.depth ?? 0 : 0
      setCard(null)
      if (d < depthRef.current) engine.current?.goTo(d)
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  /** Up to `d`, at once; the history follows. */
  const upTo = (d: number) => {
    setCard(null)
    engine.current?.goTo(d)
  }
  const back = () => {
    if (card) { setCard(null); return }
    if (depthRef.current > 0) { upTo(depthRef.current - 1); return }
    leave()
  }
  const leave = () => {
    const st = window.history.state as { globalio?: string; depth?: number } | null
    const at = st?.globalio === HIST ? st.depth ?? 0 : 0
    if (at > 0) { leaving.current = true; window.history.go(-at) }
    else onBack()
  }

  const pickMode = (m: Mode) => {
    setMode(m)
    engine.current?.setMode(m)
    try { localStorage.setItem(MODE_KEY, m) } catch { /* ignore */ }
  }
  const pickProjection = (p: Projection) => {
    setProjection(p)
    setCard(null)
    void engine.current?.setGlobe(p === "globe")
    try { localStorage.setItem(PROJECTION_KEY, p) } catch { /* ignore */ }
  }

  const toggleSubs = () => {
    const on = !allSubs
    setAllSubs(on)
    setCard(null)
    engine.current?.setAllSubs(on)
    try { localStorage.setItem(SUBS_KEY, on ? "1" : "0") } catch { /* ignore */ }
  }

  const trail: { name: string; depth: number }[] = [{ name: t("The World"), depth: 0 }, ...crumbs.map(c => ({ name: areaName(c.id, c.name, c.en), depth: c.depth }))]

  const hint = depth === 0 ? t("Tap a country to look inside") : depth === 1 ? t("Keep going: tap a subdivision") : null

  return (
    <div className="flex flex-col" style={{ height: "100dvh", background: T.bg, color: T.text, overflow: "hidden" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px 8px" }}>
        <BackButton onClick={back} label={depth > 0 ? t("Up one level") : t("Back")} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 className="geo-display" style={{ color: T.text, fontWeight: 700, fontSize: 20, lineHeight: 1.1, margin: 0 }}>{t("Flag Map")}</h1>
          <nav aria-label={t("Where you are")} style={{ marginTop: 2 }}>
            <ol style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, margin: 0, padding: 0, listStyle: "none", fontSize: 13, lineHeight: "20px" }}>
              {trail.map((c, i) => {
                const last = i === trail.length - 1
                return (
                  <li key={i} style={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
                    {i > 0 && <ChevronRight aria-hidden size={14} color={T.dim} strokeWidth={2} style={{ flexShrink: 0 }} />}
                    {last
                      ? <span aria-current="location" style={{ color: T.text, fontWeight: 600 }}>{c.name}</span>
                      : <button onClick={() => upTo(c.depth)} className="geo-tap"
                          style={{ color: ink(A), fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3, padding: "4px 0", background: "none", border: 0, cursor: "pointer", font: "inherit" }}>
                          {c.name}
                        </button>}
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </header>

      <div ref={wrap} style={{ position: "relative", flex: 1, minHeight: 0, background: "#F2EAD8", borderTop: `1px solid ${T.line}` }}>
        <canvas ref={canvas} tabIndex={0} role="img"
          aria-label={t("Map of {place}. Tap an area to go in; pinch or scroll to zoom. Zoom out past it to go up a level.", { place: trail[trail.length - 1].name })}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "none", outline: "none", cursor: "pointer" }} />
        <canvas ref={labels} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />

        {!ready && !failed && (
          <div role="status" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: T.muted, fontSize: 14 }}>
            {t("Loading…")}
          </div>
        )}
        {busy && ready && (
          <div role="status" style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", padding: "4px 12px", borderRadius: 999, background: T.surface, border: `1px solid ${T.line}`, color: T.muted, fontSize: 12 }}>
            {t("Loading…")}
          </div>
        )}
        {/* "All subdivisions" filling in the view: the share of the countries in view that are done. */}
        {allSubs && subsP && !busy && ready && !card && (
          <div role="status" style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "4px 12px 6px", borderRadius: 999, background: T.surface, border: `1px solid ${T.line}`, color: T.muted, fontSize: 12, whiteSpace: "nowrap", pointerEvents: "none" }}>
            {t("Loading subdivisions…")}
            <span aria-hidden style={{ display: "block", width: "100%", height: 2, borderRadius: 999, background: T.line, overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${Math.round((100 * subsP.done) / Math.max(1, subsP.total))}%`, background: ink(A) }} />
            </span>
          </div>
        )}
        {/* What to tap next: a country, then one of its subdivisions. Once per level a visit; steps aside for the card and the loading notes. */}
        {hint && !hintsDone.includes(depth) && ready && !failed && !busy && !card && !(allSubs && subsP) && (
          <TapHint key={depth} text={hint} onDone={() => setHintsDone(d => [...d, depth])} />
        )}
        {failed && (
          <div role="alert" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}>
            <div style={{ fontWeight: 700 }}>{t("The map couldn’t load")}</div>
            <div style={{ color: T.muted, fontSize: 13, maxWidth: 280 }}>{t("It needs WebGL and a connection. Reloading often fixes it.")}</div>
            <button onClick={() => window.location.reload()} className="geo-tap"
              style={{ minHeight: 44, padding: "8px 20px", borderRadius: 999, background: ink(A, T.onAccent), color: T.onAccent, fontWeight: 700, border: 0 }}>
              {t("Reload")}
            </button>
          </div>
        )}

        {/* The globe or the flat map, and Fill or Label: each remembered on this device.
            Side by side where they fit; on a narrow phone, one above the other. */}
        <div style={{ position: "absolute", right: 12, left: 12, bottom: card ? undefined : 12, top: card ? 12 : undefined, display: "flex", flexWrap: card ? "wrap" : "wrap-reverse", justifyContent: "flex-end", gap: 8, pointerEvents: "none" }}>
          <Toggle label={t("Show flags")} value={mode} onPick={pickMode}
            options={[["fill", t("Fill")], ["label", t("Label")]]} />
          <Toggle label={t("Map or globe")} value={projection} onPick={pickProjection}
            options={[["map", t("Map")], ["globe", t("Globe")]]} />
          {ALL_SUBDIVISIONS_TEST() && (
            <button onClick={toggleSubs} aria-pressed={allSubs} className="geo-tap"
              style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 46, padding: "4px 14px 4px 12px", borderRadius: 999, cursor: "pointer", fontSize: 13, fontWeight: 700, pointerEvents: "auto", whiteSpace: "nowrap",
                background: allSubs ? ink(A, T.onAccent) : T.surface, color: allSubs ? T.onAccent : T.muted,
                border: `1px solid ${allSubs ? ink(A, T.onAccent) : T.line}`, boxShadow: `0 2px 8px -4px ${tint(T.text, 0.4)}` }}>
              <LineIcon name="layers" size={16} />
              {t("All subdivisions")}
            </button>
          )}
        </div>

        {card && <AreaCard card={card} onClose={() => setCard(null)} />}
      </div>
    </div>
  )
}

/** A line of plain text over the map's top right corner that fades away after a few seconds. Taps go through to the map. */
const HINT_MS = 5000
const HINT_FADE_MS = 700
function TapHint({ text, onDone }: { text: string; onDone: () => void }) {
  const [out, setOut] = useState(false)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const fade = window.setTimeout(() => setOut(true), HINT_MS)
    const end = window.setTimeout(() => done.current(), HINT_MS + (still ? 0 : HINT_FADE_MS))
    return () => { window.clearTimeout(fade); window.clearTimeout(end) }
  }, [])
  // The soft edge in the map's own color keeps it readable where flags pass under it.
  const edge = "#F2EAD8"
  return (
    <div data-flagmap-hint style={{ position: "absolute", top: 12, right: 16, maxWidth: "calc(100% - 32px)", color: T.text, fontSize: 14, fontWeight: 600, lineHeight: 1.3, textAlign: "right", pointerEvents: "none",
      textShadow: `0 0 3px ${edge}, 0 0 3px ${edge}, 0 0 6px ${edge}, 0 0 6px ${edge}`, opacity: out ? 0 : 1, transition: `opacity ${HINT_FADE_MS}ms ease-out` }}>
      {text}
    </div>
  )
}

/** A small two-way switch (Fill / Label, Map / Globe): pill buttons, the one in use filled. */
function Toggle<V extends string>({ label, value, options, onPick }: { label: string; value: V; options: [V, string][]; onPick: (v: V) => void }) {
  return (
    <div role="group" aria-label={label}
      style={{ display: "flex", padding: 4, gap: 4, borderRadius: 999, background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 2px 8px -4px ${tint(T.text, 0.4)}`, pointerEvents: "auto" }}>
      {options.map(([v, text]) => {
        const on = value === v
        return (
          <button key={v} onClick={() => onPick(v)} aria-pressed={on}
            style={{ minHeight: 36, minWidth: 56, padding: "4px 12px", borderRadius: 999, border: 0, cursor: "pointer", fontSize: 13, fontWeight: 700,
              background: on ? ink(A, T.onAccent) : "transparent", color: on ? T.onAccent : T.muted }}>
            {text}
          </button>
        )
      })}
    </div>
  )
}

/** The countries whose divisions are OCHA's (scripts/flagmap/africa.mjs, asia.mjs and oceania.mjs → `cod`),
 *  by ISO code: the office the boundaries come from, the dataset on HDX, and
 *  its licence where it isn't CC BY-IGO (Kazakhstan's, drawn from OpenStreetMap). */
const OCHA: Record<string, [string, string] | [string, string, string]> = {
  BF: ["Institut Géographique du Burkina", "bfa"], BI: ["Bureau de Centralisation de Géomatique", "bdi"], CD: ["GRID3 and the Ministry of Public Health", "cod"],
  CF: ["ICASEES", "caf"], CI: ["CNTIG", "civ"], ET: ["Central Statistics Agency and BoFED", "eth"], GH: ["Ghana Statistical Service", "gha"],
  GM: ["National Disaster Management Agency", "gmb"], GN: ["World Food Programme", "gin"], KE: ["IEBC", "ken"], MA: ["Haut-Commissariat au Plan", "mar"],
  MG: ["BNGRC", "mdg"], ML: ["Institut Géographique du Mali", "mli"], MR: ["ANSADE", "mrt"], NA: ["Namibia Statistics Agency", "nam"],
  SD: ["Sudan IMWG", "sdn"], SL: ["Statistics Sierra Leone", "sle"], SO: ["OCHA Somalia", "som"], TD: ["INSEED", "tcd"],
  TN: ["Institut National de la Statistique", "tun"], TZ: ["National Bureau of Statistics", "tza"], UG: ["Uganda Bureau of Statistics", "uga"],
  // Asia
  BD: ["Bangladesh Bureau of Statistics", "bgd"], BH: ["Ministry of Municipalities Affairs and Urban Planning", "bhr"],
  ID: ["Badan Pusat Statistik", "idn"], KG: ["Ministry of Emergency Situations", "kgz"],
  KH: ["Ministry of Land Management, Urban Planning and Construction", "khm"], KZ: ["UNHCR and OpenStreetMap contributors", "kaz", "ODbL"],
  LA: ["National Geographic Department", "lao"], LB: ["Council for Development and Reconstruction", "lbn"],
  MM: ["Myanmar Information Management Unit", "mmr"], NP: ["Survey Department of Nepal", "npl"],
  PH: ["NAMRIA and the Philippine Statistics Authority", "phl"], PS: ["Palestinian Authority Ministry of Planning", "pse"],
  VN: ["General Statistics Office of Vietnam", "vnm"], YE: ["Central Statistical Organization", "yem"],
  // Oceania
  KI: ["Pacific Community (SPC)", "kir"], MH: ["Pacific Community (SPC)", "mhl"], PG: ["Papua New Guinea National Statistics Office", "png"],
}

function AreaCard({ card, onClose }: { card: CardInfo; onClose: () => void }) {
  const name = areaName(card.id, card.name, card.en)
  // The rest of a US county outside its towns and cities ("48453r": scripts/flagmap/us_towns.py): no place of its own, no flag to report.
  const rest = /^\d{5}r$/.test(card.id)
  const subject = `Flag Map: ${card.name} (${card.id})`
  // A country built from a config (scripts/flagmap/country.mjs) brings its own lines.
  const listed = countryCard(card.id)
  const code = listed?.code ? listed.code : /^ca\d/.test(card.id) ? `Statistics Canada code ${card.id.slice(2)}`
    : /^br\d/.test(card.id) ? `IBGE code ${card.id.slice(2)}`
    : /^nl\d/.test(card.id) ? `CBS code GM${card.id.slice(2)}`
    : /^ch\d/.test(card.id) ? `BFS number ${card.id.slice(2)}`
    : /^jp\d/.test(card.id) ? `local government code ${card.id.slice(2)}`
    : /^de\d{5}$/.test(card.id) ? `Kreisschlüssel ${card.id.slice(2)}`
    : /^de\d{8}$/.test(card.id) ? `Amtlicher Gemeindeschlüssel ${card.id.slice(2)}`
    : /^mx\d/.test(card.id) ? `INEGI code ${card.id.slice(2)}`
    : /^fr(\d|2[AB])/.test(card.id) ? `INSEE code ${card.id.slice(2)}`
    : /^pl\d/.test(card.id) ? `TERYT code ${card.id.slice(2)}`
    : /^gb[ENSW]\d/.test(card.id) ? `GSS code ${card.id.slice(2)}`
    : /^gb-/.test(card.id) ? `ceremonial county ${card.name}`
    : /^es\d{5}$/.test(card.id) ? `INE code ${card.id.slice(2)}`
    : /^at\d{3}$/.test(card.id) ? `Bezirkskennziffer ${card.id.slice(2)}`
    : /^at\d{5}$/.test(card.id) ? `Gemeindekennziffer ${card.id.slice(2)}`
    : /^co\d{5}$/.test(card.id) ? `DANE code ${card.id.slice(2)}`
    : /^pt\d{4}([0-9A-Z]{2})?$/.test(card.id) ? `INE code ${card.id.slice(2)}`
    : /^ar\d{5}$/.test(card.id) ? `INDEC code ${card.id.slice(2)}`
    : /^be\d{5}$/.test(card.id) ? `NIS code ${card.id.slice(2)}`
    : /^it\d{6}$/.test(card.id) ? `ISTAT code ${card.id.slice(2)}`
    : /^cz\d{4}$/.test(card.id) ? `RÚIAN okres code ${card.id.slice(2)}`
    : /^cz\d{6}$/.test(card.id) ? `RÚIAN code ${card.id.slice(2)}`
    : /^\d/.test(card.id) ? `Census GEOID ${card.id.replace(/r$/, "")}`
    : ["xi", "xd", "xb", "xg", "xj", "xs"].includes(card.id) ? `Flag Map area ${card.id}`
    : /^[a-z]{2}$/.test(card.id) ? `ISO code ${card.id.toUpperCase()}`
    : /^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(card.id) ? `ISO 3166-2 code ${card.id}`
    : /^[A-Z]{2}\d+$/.test(card.id) ? `OCHA p-code ${card.id}`
    : `Natural Earth division ${card.id}`
  const body = `${card.name} (${code})\n\n${card.flag ? "This flag is wrong or out of date:" : "This place has a flag:"} \n`
  const [img, setImg] = useState(true)
  const credit = card.credit
  // Where the place's outline comes from. Statistics Canada's licence asks for
  // its name and the licence's, CBS's (CC BY 4.0), OCHA's (CC BY-IGO;
  // OpenStreetMap's ODbL for Kazakhstan's) and MLIT's (CC BY 4.0) likewise;
  // IBGE, swisstopo and the Census Bureau ask to be named. The ONS's
  // boundaries (Open Government Licence v3) ask for the OS's attribution, and
  // in Northern Ireland the LPS's (scripts/flagmap/uk.mjs). BKG's (Datenlizenz
  // Deutschland – Namensnennung 2.0, for Germany's districts and municipalities)
  // its own words, "© GeoBasis-DE / BKG" and the year (scripts/flagmap/common.mjs → VG250_YEAR).
  // INEGI's (Términos de Libre Uso, for Mexico's municipalities) asks for the
  // source and the edition (scripts/flagmap/common.mjs → MG_YEAR).
  // The IGN's (CC BY 4.0, Spain's municipalities) ask for "© Instituto Geográfico Nacional" (scripts/flagmap/spain.mjs).
  // IGN France's (Licence Ouverte 2.0, for France's communes) the source and the
  // date of the edition (scripts/flagmap/common.mjs → AE_EDITION).
  // DGT's CAOP (CC BY 4.0, Portugal's municipalities and parishes) the source and its edition (scripts/flagmap/portugal.mjs).
  // Statistik Austria's (CC BY 4.0, Austria's districts and municipalities) the
  // source, as its terms word it (scripts/flagmap/austria.mjs → AT_STAND).
  // GUGiK's PRG (open data, for Poland's powiaty and gminy) is credited by its
  // name and edition's year (scripts/flagmap/poland.mjs).
  // IGAC's (CC BY 4.0, Colombia's municipalities) asks for IGAC's name and
  // that changes be marked; the 18 áreas no municipalizadas are DANE's, by way
  // of geoBoundaries (CC BY 4.0: scripts/flagmap/colombia.mjs → CO_ANM).
  // ISTAT's (CC BY 4.0, Italy's comuni) is credited by its name and edition's
  // year, the shapes marked as adapted (scripts/flagmap/italy.mjs → IT_YEAR).
  // IGN Argentina's departments (free use, IGN credited: its metadata's
  // "cumpliendo con la cita adecuada"; scripts/flagmap/argentina.mjs).
  // Statbel's statistical sectors (CC BY 4.0, Belgium's provinces, arrondissements
  // and municipalities) the source and its edition (scripts/flagmap/belgium.mjs).
  // ČÚZK's (CC BY 4.0, Czechia's okresy, obce and Prague's městské části) the
  // source (scripts/flagmap/czechia.mjs → CZ_STAND).
  const ocha = /^[A-Z]{2}[-\d]/.test(card.id) ? OCHA[card.id.slice(0, 2)] : undefined
  const source: [string, string] = listed?.source ? listed.source : /^ca\d/.test(card.id) ? ["Statistics Canada · Open Government Licence – Canada", "https://open.canada.ca/en/open-government-licence-canada"]
    : ocha ? [`${ocha[0]}${ocha[0].startsWith("OCHA") ? "" : " · OCHA"} · ${ocha[2] ?? "CC BY-IGO"}`, `https://data.humdata.org/dataset/cod-ab-${ocha[1]}`]
    : /^(jp\d|JP-)/.test(card.id) ? ["MLIT National Land Numerical Information · CC BY 4.0", "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html"]
    : /^(gbN\d|GB-NIR$)/.test(card.id) ? ["ONS · Contains OS data and LPS Intellectual Property © Crown copyright and database right 2025 · OGL v3", "https://www.ons.gov.uk/methodology/geography/licences"]
    : /^(gb[ENSW-]|GB-(ENG|SCT|WLS)$)/.test(card.id) ? ["ONS · Contains OS data © Crown copyright and database right 2025 · OGL v3", "https://www.ons.gov.uk/methodology/geography/licences"]
    : /^es\d/.test(card.id) ? ["© Instituto Geográfico Nacional · CC BY 4.0", "https://www.ign.es/web/ign/portal/ide-area-nodo-ide-ign"]
    : /^(br\d|BR-)/.test(card.id) ? ["IBGE", "https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais.html"]
    : /^(nl\d|NL-)/.test(card.id) ? ["CBS · CC BY 4.0", "https://www.cbs.nl/nl-nl/dossier/nederland-regionaal/geografische-data/cbs-gebiedsindelingen"]
    : /^(ch\d|CH-)/.test(card.id) ? ["swisstopo", "https://www.swisstopo.admin.ch/en/landscape-model-swissboundaries3d"]
    : /^de\d/.test(card.id) ? ["© GeoBasis-DE / BKG (2026) · dl-de/by-2-0", "https://gdz.bkg.bund.de/index.php/default/verwaltungsgebiete-1-250-000-ebenen-stand-01-01-vg250-ebenen-01-01.html"]
    : /^mx\d/.test(card.id) ? ["INEGI, Marco Geoestadístico 2024", "https://www.inegi.org.mx/temas/mg/"]
    : /^fr(\d|2[AB])/.test(card.id) ? ["IGN – ADMIN EXPRESS COG CARTO 2026 · Licence Ouverte 2.0", "https://geoservices.ign.fr/adminexpress"]
    : /^at\d/.test(card.id) ? ["Statistik Austria – data.statistik.gv.at (2026) · CC BY 4.0", "https://data.statistik.gv.at/web/meta.jsp?dataset=OGDEXT_GEM_1"]
    : /^pl\d/.test(card.id) ? ["GUGiK – Państwowy Rejestr Granic (PRG) 2026", "https://www.geoportal.gov.pl/pl/dane/panstwowy-rejestr-granic-prg/"]
    : /^co(91(263|405|407|430|460|530|536|669|798)|9488[3-8]|97(511|777|889))$/.test(card.id) ? ["DANE – Marco Geoestadístico Nacional, via geoBoundaries (adapted) · CC BY 4.0", "https://www.geoboundaries.org/countryDownloads.html"]
    : /^(be\d|BE-)/.test(card.id) ? ["© Statbel – statistical sectors 2026 · CC BY 4.0", "https://statbel.fgov.be/en/open-data/statistical-sectors-2026"]
    : /^ar\d/.test(card.id) ? ["IGN Argentina – Departamentos de la República Argentina (adapted)", "https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG"]
    : /^co\d/.test(card.id) ? ["IGAC – Límites de entidades territoriales (adapted) · CC BY 4.0", "https://mapas2.igac.gov.co/server/rest/services/limites/limites/MapServer"]
    : /^pt\d/.test(card.id) ? ["© DGT – CAOP2025 · CC BY 4.0", "https://www.dgterritorio.gov.pt/cartografia/cartografia-tematica/caop"]
    : /^it\d{6}$/.test(card.id) ? ["ISTAT – Limiti amministrativi 2026 (adapted) · CC BY 4.0", "https://www.istat.it/notizia/confini-delle-unita-amministrative-a-fini-statistici-al-1-gennaio-2018-2/"]
    : /^cz\d/.test(card.id) ? ["ČÚZK – RÚIAN (2026) · CC BY 4.0", "https://cuzk.gov.cz/ruian/RUIAN.aspx"]
    : /^\d/.test(card.id) ? ["US Census Bureau", "https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html"]
    : ["Natural Earth", "https://www.naturalearthdata.com/"]
  return (
    <section aria-label={name} role="dialog"
      style={{ position: "absolute", left: 12, right: 12, bottom: 12, maxWidth: 420, margin: "0 auto", padding: 16, borderRadius: 16,
        background: T.surface, border: `1px solid ${T.line}`, boxShadow: `0 8px 24px -12px ${tint(T.text, 0.5)}`, display: "flex", gap: 12, alignItems: "flex-start" }}>
      <div style={{ width: 88, flexShrink: 0 }}>
        {card.flag && img
          ? <img src={card.flag} alt={t("Flag of {place}", { place: name })} onError={() => setImg(false)}
              style={{ width: 88, aspectRatio: `${Math.max(1, Math.min(2.2, card.aspect))}`, objectFit: "contain", display: "block", borderRadius: 4, border: `1px solid ${T.line}`, background: "#fff" }} />
          : <div style={{ width: 88, aspectRatio: "3 / 2", borderRadius: 4, border: `1px dashed ${T.lineHi}`, background: "#C8A878" }} aria-hidden />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h2 style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 17, margin: 0, lineHeight: 1.2, overflowWrap: "break-word", hyphens: "auto", WebkitHyphens: "auto" }}>{name}</h2>
        {!card.flag && <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{rest ? t("Unincorporated area") : t("No flag on record")}</p>}
        {card.id === "eh" && <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0", lineHeight: 1.4 }}>{t("Disputed. Both Morocco, which controls most of it, and the Sahrawi Arab Democratic Republic claim it.")}</p>}
        {/* One "Source": the flag's picture, its author and license, and the map's data. */}
        <SourceCredit lines={[...flagMapCreditLines(credit), { label: SOURCE_LABELS.mapData, text: source[0], href: source[1] }]} />
        {!rest && <a href={`mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
          style={{ display: "inline-flex", alignItems: "center", minHeight: 36, marginTop: 4, color: ink(A), fontWeight: 700, fontSize: 13, textDecoration: "underline", textUnderlineOffset: 3 }}>
          {t("Report a flag")}
        </a>}
      </div>
      <button onClick={onClose} aria-label={t("Close")} className="geo-tap"
        style={{ width: 36, height: 36, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 999, background: "transparent", border: `1px solid ${T.line}`, color: T.muted, cursor: "pointer" }}>
        <X size={16} />
      </button>
    </section>
  )
}
