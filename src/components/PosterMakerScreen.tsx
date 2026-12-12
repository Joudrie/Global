import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import { createPortal } from "react-dom"
import { ArrowDown, ArrowUp, Check, Download, FileText, GripVertical, Plus, Share2, X } from "lucide-react"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { t, num, lang } from "../i18n"
import { countryName, regionName, cityName, localNames, typedSpellings } from "../i18n/places"
import { ScreenHeader } from "./ui"
import { PrimaryButton, SecondaryButton } from "./gameUi"
import { FlagThumb } from "./CodexParts"
import { LineIcon } from "./icons"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import { shareOrCopy } from "../utils/share"
import { megaIndex } from "../utils/megaSearch"
import type { MegaIndex } from "../utils/megaSearch"
import type { MegaFlag } from "../data/megaCodex"
import { buildMegaTags } from "../data/megaTags"
import type { MegaTags } from "../data/megaTags"
import { rankOf } from "../data/megaKinds"
import { POSTER_PRESETS, PRESET_GROUPS, MAX_POSTER_FLAGS, resolvePreset, posterFlags } from "../data/posterPresets"
import type { PosterPreset } from "../data/posterPresets"
import { POSTER_COUNTRY_FLAGS } from "../data/posterCountryFlags"
import {
  BACKGROUNDS, DEFAULT_OPTIONS, PAPERS, POSTER_DPI, exportSize, layoutPoster, pageSize, paperOf,
} from "../utils/posterLayout"
import type { Measure, PosterLayout, PosterOptions, Shape, Fit, TextBlock } from "../utils/posterLayout"
import { fetchFlag, renderPoster, renderPreview } from "../utils/posterRender"
import type { FlagSource } from "../utils/posterRender"
import { posterCredits, creditsLine } from "../utils/posterCredits"
import type { CreditsResult } from "../utils/posterCredits"
import { LOCAL_FLAGS_TEST, FLAG_PROPOSALS_TEST, GREEK_LIFE_TEST } from "../features"
import PosterPicker, { BlockedNote } from "./PosterPicker"

/* Poster Maker (test site only: src/features.ts → POSTER_MAKER_TEST): pick
   flags (a preset, or any of the Mega Codex's), lay them out and download the
   poster at print size, as a PNG and a PDF. Built for print on demand later
   (posters, mugs): print-size files (utils/posterLayout.ts), the picture
   drawn a band at a time so phones manage (utils/posterRender.ts), the image
   credits the licenses ask for printed on the poster (utils/posterCredits.ts).
   There's no ordering or payment here yet: nothing to buy, no Order button.
   Nazi swastika flags can't be picked (data/posterBlocklist.ts). The flag
   list is a plain list of Mega Codex keys, so another screen (Flag Studio,
   later) can start a poster with its own list. No ads on this screen. */

const ACC = ACCENT.play

/** Every flag of the Mega Codex, as the Codex's wall has them (with its switches: proposals, Greek Life, towns). */
async function loadBase(): Promise<MegaFlag[]> {
  const m = await import("../data/megaCodex")
  let all = m.ALL_FLAGS_AZ
  if (FLAG_PROPOSALS_TEST()) all = (await import("../data/flagProposals")).withProposals(all)
  if (GREEK_LIFE_TEST()) all = (await import("../data/greekLife")).withGreekLife(all)
  return all
}
async function loadTowns(base: MegaFlag[]): Promise<MegaFlag[]> {
  if (!LOCAL_FLAGS_TEST()) return base
  const m = await import("../flagmap/codexIndex")
  return m.loadMegaWithTowns(base).catch(() => base)
}

/** A flag's name as the poster and the lists show it, in the language in use. */
export function shownName(f: MegaFlag): string {
  const key = f.key ?? ""
  if (key.startsWith("country:")) return countryName(key.slice(8), f.title)
  if (f.kind === "subdivision") return regionName(f.title)
  if (f.kind === "city") return cityName(f.title)
  return f.title
}
/** Other names search finds: a country's in the language in use, a state's or city's. */
function otherNames(f: MegaFlag): string[] {
  const aka = f.aka ?? []
  if (lang() === "en") return aka
  const key = f.key ?? ""
  if (key.startsWith("country:")) return localNames(key.slice(8)).flatMap(n => typedSpellings(n))
  return [...aka, regionName(f.title), cityName(f.title)]
}
/** The picture the poster draws: a country's official art (data/posterCountryFlags.ts), else the flag's own. */
export function printUrl(f: MegaFlag): string {
  const key = f.key ?? ""
  if (key.startsWith("country:")) {
    const own = POSTER_COUNTRY_FLAGS[key.slice(8)]
    if (own) return own[1]
  }
  return f.url
}
const collators = new Map<string, Intl.Collator>()
const byName = (a: MegaFlag, b: MegaFlag) => {
  let c = collators.get(lang())
  if (!c) collators.set(lang(), (c = new Intl.Collator(lang(), { sensitivity: "base", numeric: true })))
  return c.compare(shownName(a), shownName(b))
}

let measureCtx: CanvasRenderingContext2D | null = null
const measure: Measure = (text, f) => {
  measureCtx ??= document.createElement("canvas").getContext("2d")
  if (!measureCtx) return text.length * 10
  measureCtx.font = f
  return measureCtx.measureText(text).width
}

/** The flags' pictures, fetched once (preview and export share them); null: can't be drawn. */
const SOURCES = new Map<string, Promise<FlagSource | null>>()
const sourceOf = (url: string) => {
  let p = SOURCES.get(url)
  if (!p) { p = fetchFlag(url); SOURCES.set(url, p) }
  return p
}

const CSS = `
.pm { min-height: 100vh; background: ${T.bg}; color: ${T.text}; }
.pm-col { width: 100%; max-width: 560px; margin: 0 auto; padding: 0 16px 24px; }
.pm-h2 { margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; line-height: 1.15; outline: none; overflow-wrap: break-word; }
.pm-note { margin: 0; font-size: 13px; line-height: 1.45; color: ${T.muted}; }
.pm-sec { margin-top: 24px; }
.pm-label { display: block; margin: 0 0 8px; font-size: 13px; font-weight: 700; color: ${T.text}; }
.pm-micro { margin: 0 0 12px; font-size: 10px; color: ${ink(T.dim)}; }
.pm-own { width: 100%; min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; text-align: left;
  background: ${T.surface}; border: 1px solid ${ink(ACC)}; color: ${T.text}; font: inherit; cursor: pointer; }
.pm-own b { display: block; font-size: 15px; }
.pm-own span { display: block; font-size: 12.5px; color: ${T.muted}; margin-top: 2px; }
.pm-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(136px, 1fr)); gap: 8px; }
.pm-card { min-height: 112px; display: flex; flex-direction: column; gap: 8px; padding: 8px; border-radius: 12px; text-align: left;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; font: inherit; cursor: pointer; }
.pm-card:disabled { cursor: default; }
.pm-mosaic { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; }
.pm-mosaic span { aspect-ratio: 3 / 2; border-radius: 2px; background: ${T.surfaceHi}; overflow: hidden; }
.pm-mosaic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pm-card b { font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; hyphens: auto; }
.pm-card small { margin-top: auto; font-size: 11.5px; color: ${T.muted}; font-variant-numeric: tabular-nums; }
.pm-seg { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line}; }
.pm-seg button { flex: 1 1 auto; min-height: 40px; min-width: 64px; padding: 4px 8px; border-radius: 8px; border: none; background: transparent;
  color: ${T.muted}; font: inherit; font-size: 13px; font-weight: 600; line-height: 1.2; cursor: pointer; }
.pm-seg button[aria-checked="true"] { background: ${ink(ACC, T.onAccent)}; color: ${T.onAccent}; font-weight: 700; }
.pm-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pm-field { width: 100%; height: 44px; padding: 0 12px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line};
  color: ${T.text}; font: inherit; font-size: 16px; outline: none; }
.pm-field:focus { border-color: ${T.lineHi}; }
.pm-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; width: 100%; padding: 0 12px; border-radius: 12px;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; text-align: left; }
.pm-knob { width: 40px; height: 24px; flex-shrink: 0; border-radius: 999px; background: ${T.line}; position: relative; }
.pm-knob::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 999px; background: ${T.surface}; }
.pm-switch[aria-checked="true"] .pm-knob { background: ${ink(ACC, T.onAccent)}; }
.pm-switch[aria-checked="true"] .pm-knob::after { left: 19px; }
.pm-step { display: inline-flex; align-items: center; border-radius: 12px; border: 1px solid ${T.line}; background: ${T.surface}; }
.pm-step button { width: 44px; height: 44px; border: none; background: transparent; color: ${T.text}; font: inherit; font-size: 20px; cursor: pointer; }
.pm-step button:disabled { color: ${T.dim}; cursor: default; opacity: 0.5; }
.pm-step output { min-width: 32px; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; }
.pm-swatches { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.pm-swatch { min-height: 64px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border-radius: 12px; padding: 4px;
  border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.pm-swatch i { width: 28px; height: 20px; border-radius: 4px; border: 1px solid ${tint(T.text, 0.25)}; }
.pm-swatch[aria-checked="true"] { border-color: ${ink(ACC)}; box-shadow: inset 0 0 0 1px ${ink(ACC)}; }
.pm-papers { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.pm-paper { min-height: 56px; padding: 8px 12px; border-radius: 12px; text-align: left; border: 1px solid ${T.line}; background: ${T.surface};
  color: ${T.text}; font: inherit; cursor: pointer; }
.pm-paper b { display: block; font-size: 14px; }
.pm-paper small { display: block; font-size: 11.5px; color: ${T.muted}; font-variant-numeric: tabular-nums; }
.pm-paper[aria-checked="true"] { border-color: ${ink(ACC)}; box-shadow: inset 0 0 0 1px ${ink(ACC)}; }
.pm-preview { margin: 0 auto; border-radius: 4px; overflow: hidden; border: 1px solid ${T.line}; position: relative; }
.pm-meta { margin: 8px 0 0; text-align: center; font-size: 12px; color: ${T.muted}; font-variant-numeric: tabular-nums; }
.pm-list { list-style: none; margin: 8px 0 0; padding: 0; max-height: 380px; overflow-y: auto; border: 1px solid ${T.line}; border-radius: 12px; background: ${T.surface}; }
.pm-item { display: flex; align-items: center; gap: 8px; min-height: 52px; padding: 4px 4px 4px 8px; border-bottom: 1px solid ${tint(T.line, 0.7)}; }
.pm-item:last-child { border-bottom: none; }
.pm-item[data-drop="true"] { box-shadow: inset 0 2px 0 ${ink(ACC)}; }
.pm-item > span:not(.pm-btns) { flex: 1; min-width: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: break-word; hyphens: auto; }
.pm-grip { display: none; color: ${T.dim}; cursor: grab; flex-shrink: 0; }
@media (hover: hover) and (pointer: fine) and (min-width: 480px) { .pm-grip { display: block; } }
.pm-btns { display: flex; flex-shrink: 0; }
.pm-icon { width: 36px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; border: none;
  background: transparent; color: ${T.muted}; cursor: pointer; }
.pm-icon:disabled { opacity: 0.3; cursor: default; }
.pm-link { min-height: 44px; padding: 0 4px; background: none; border: none; color: ${ink(ACC)}; font: inherit; font-size: 13px; font-weight: 700;
  text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.pm-bar { position: sticky; bottom: 0; z-index: 5; margin-top: 24px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: ${T.bg};
  border-top: 1px solid ${T.line}; }
.pm-bar-in { max-width: 528px; margin: 0 auto; display: flex; gap: 8px; }
.pm-dialog { position: fixed; inset: 0; z-index: 2200; display: flex; align-items: center; justify-content: center; padding: 16px; background: ${tint(T.text, 0.45)}; }
.pm-box { width: 100%; max-width: 420px; max-height: calc(100vh - 32px); overflow-y: auto; border-radius: 16px; padding: 20px 16px 16px; background: ${T.bg};
  border: 1px solid ${T.line}; box-shadow: 0 12px 32px ${tint(T.text, 0.2)}; }
.pm-track { height: 8px; border-radius: 999px; background: ${T.surfaceHi}; border: 1px solid ${T.line}; overflow: hidden; margin: 16px 0 8px; }
.pm-fill { height: 100%; background: ${ink(ACC)}; border-radius: 999px; }
.pm-credits { margin: 12px 0 0; padding: 8px 12px; max-height: 180px; overflow-y: auto; border-radius: 8px; border: 1px solid ${T.line}; background: ${T.surface};
  font-size: 12px; line-height: 1.5; color: ${T.muted}; overflow-wrap: anywhere; }
.pm-warn { margin: 12px 0 0; padding: 8px 12px; max-height: 180px; overflow-y: auto; border-radius: 8px; border: 1px solid ${tint(T.danger, 0.4)}; background: ${tint(T.danger, 0.06)};
  font-size: 12.5px; line-height: 1.45; color: ${T.text}; }
.pm-dl { height: 52px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 16px; border-radius: 12px; text-decoration: none;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; font-size: 15px; font-weight: 600; text-align: center; }
.pm-dl-main { background: ${ink(ACC, T.onAccent)}; border-color: ${ink(ACC, T.onAccent)}; color: ${T.onAccent}; font-family: ${FONT.display}; font-size: 16px; font-weight: 700; }
@media (prefers-reduced-motion: no-preference) {
  .pm-fill { transition: width 0.2s ease-out; }
  .pm-seg button, .pm-card, .pm-paper, .pm-swatch, .pm-switch .pm-knob::after { transition: background-color 0.15s ease, border-color 0.15s ease, left 0.15s ease; }
}
@media (hover: hover) {
  .pm-card:not(:disabled):hover, .pm-paper:hover, .pm-swatch:hover, .pm-own:hover, .pm-switch:hover { border-color: ${T.lineHi}; }
  .pm-icon:not(:disabled):hover { background: ${tint(T.text, 0.05)}; color: ${T.text}; }
}
.pm :focus-visible, .pm-box :focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
`

type Item = { flag: MegaFlag; name: string; url: string }

export default function PosterMakerScreen({ onBack }: { onBack: () => void }) {
  // The Mega Codex's flags: the wall's list, then the towns when they arrive; and its tags.
  const [all, setAll] = useState<MegaFlag[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    loadBase().then(base => {
      if (!live) return
      setAll(base)
      loadTowns(base).then(full => { if (live && full !== base) setAll(full) })
    }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [])
  const tags = useMemo<MegaTags | null>(() => (all ? buildMegaTags(all) : null), [all])
  const byKey = useMemo(() => {
    const m = new Map<string, MegaFlag>()
    for (const f of all ?? []) if (f.key) m.set(f.key, f)
    return m
  }, [all])
  const indexRef = useRef<{ list: MegaFlag[]; index: MegaIndex<MegaFlag> } | null>(null)
  const getIndex = useCallback(() => {
    if (!all) throw new Error("not loaded")
    if (indexRef.current?.list !== all) indexRef.current = { list: all, index: megaIndex(all, otherNames, rankOf) }
    return indexRef.current.index
  }, [all])

  // The poster: its flags (Mega Codex keys, in order), its options, and what a preset left out.
  const [view, setView] = useState<"start" | "edit">("start")
  const [keys, setKeys] = useState<string[]>([])
  const [opts, setOpts] = useState<PosterOptions>(DEFAULT_OPTIONS)
  const [leftOut, setLeftOut] = useState<{ blocked: number; over: number }>({ blocked: 0, over: 0 })
  const [picker, setPicker] = useState<null | "start" | "edit">(null)
  const set = <K extends keyof PosterOptions>(k: K, v: PosterOptions[K]) => setOpts(o => ({ ...o, [k]: v }))

  const startPreset = (p: PosterPreset) => {
    if (!tags) return
    const r = resolvePreset(p, tags, byName)
    setKeys(r.flags.map(f => f.key!))
    setLeftOut({ blocked: r.blocked, over: r.over })
    setOpts(o => ({ ...o, title: t(p.title), subtitle: "" }))
    setView("edit")
  }
  const pickOwn = () => setPicker("start")
  const pickerDone = (next: string[]) => {
    const from = picker
    setPicker(null)
    if (from === "start") {
      if (!next.length) return
      setKeys(next)
      setLeftOut({ blocked: 0, over: 0 })
      setOpts(o => ({ ...o, title: t("My Flags"), subtitle: "" }))
      // The picker steps back off its history entry first; the editor then
      // takes its own (useBackToClose), so the phone's Back returns to the start.
      window.setTimeout(() => setView("edit"), 150)
    } else {
      setKeys(next)
    }
  }

  // The phone's Back from the editor returns to the start (App's own entry then leaves the screen).
  useBackToClose(() => setView("start"), view === "edit")
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [view])

  return (
    <div className="pm">
      <style>{CSS}</style>
      {view === "start" ? (
        <>
          <ScreenHeader title={t("Poster Maker")} subtitle={t("Lay out flags as a poster to print")} onBack={onBack} />
          <div className="pm-col">
            <h2 ref={heading} tabIndex={-1} className="pm-h2" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t("Choose your flags")}</h2>
            {failed ? (
              <p className="pm-note" role="alert">{t("The flags didn't load. Check your connection and try again.")}</p>
            ) : (
              <StartView ready={!!tags} tags={tags} keys={keys} onContinue={() => setView("edit")} onPreset={startPreset} onOwn={pickOwn} total={all?.length ?? 0} />
            )}
          </div>
        </>
      ) : (
        <Editor heading={heading} keys={keys} setKeys={setKeys} byKey={byKey} opts={opts} set={set} leftOut={leftOut}
          onBack={() => setView("start")} onPick={() => setPicker("edit")} />
      )}
      {picker && all && tags && (
        <PosterPicker all={all} tags={tags} index={getIndex} initial={picker === "edit" ? keys : []} byKey={byKey} nameOf={shownName}
          onDone={pickerDone} onCancel={() => setPicker(null)} />
      )}
    </div>
  )
}

// ── The start: presets, or your own pick ───────────────────────────────────

function StartView({ ready, tags, keys, total, onPreset, onOwn, onContinue }: {
  ready: boolean; tags: MegaTags | null; keys: string[]; total: number
  onPreset: (p: PosterPreset) => void; onOwn: () => void; onContinue: () => void
}) {
  // Each preset's flags, worked out once the tags are built (a few milliseconds each).
  const results = useMemo(() => (tags ? new Map(POSTER_PRESETS.map(p => [p.id, resolvePreset(p, tags, byName)])) : null), [tags])
  return (
    <>
      {keys.length > 0 && (
        <button type="button" className="pm-own" onClick={onContinue} style={{ marginBottom: 8, borderColor: T.line }}>
          <LineIcon name="postermaker" size={22} color={ink(ACC)} />
          <div><b>{t("Back to your poster")}</b><span>{t(["{count} flag", "{count} flags"], { n: keys.length, count: num(keys.length) })}</span></div>
        </button>
      )}
      <button type="button" className="pm-own" onClick={onOwn} disabled={!ready} aria-busy={!ready}>
        <Plus size={22} color={ink(ACC)} strokeWidth={2} aria-hidden style={{ flexShrink: 0 }} />
        <div>
          <b>{t("Pick your own flags")}</b>
          <span>{ready ? t("Up to {max} of the Mega Codex's {n} flags", { max: num(MAX_POSTER_FLAGS), n: num(total) }) : t("Loading flags…")}</span>
        </div>
      </button>
      {!ready && <p className="pm-note" role="status" style={{ marginTop: 12 }}>{t("Loading flags…")}</p>}
      {PRESET_GROUPS.map(g => (
        <section key={g.id} className="pm-sec" aria-labelledby={`pm-g-${g.id}`}>
          <h3 id={`pm-g-${g.id}`} className="pm-micro geo-micro">{t(g.label)}</h3>
          <div className="pm-cards">
            {POSTER_PRESETS.filter(p => p.group === g.id).map(p => {
              const r = results?.get(p.id)
              const n = r?.flags.length ?? 0
              if (r && !n) return null
              return (
                <button key={p.id} type="button" className="pm-card" data-preset={p.id} disabled={!r} onClick={() => onPreset(p)}
                  aria-label={r ? `${t(p.title)}, ${t(["{count} flag", "{count} flags"], { n, count: num(n) })}` : t(p.title)}>
                  <span className="pm-mosaic" aria-hidden>
                    {[0, 1, 2, 3].map(i => <span key={i}>{r?.flags[i] && <img src={thumbOf(r.flags[i])} alt="" loading="lazy" decoding="async" />}</span>)}
                  </span>
                  <b>{t(p.title)}</b>
                  <small>{r ? t(["{count} flag", "{count} flags"], { n, count: num(n) }) : " "}</small>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </>
  )
}
/** A small picture for lists: Commons' own thumbnail where the flag is hotlinked. */
export const thumbOf = (f: MegaFlag) => (f.url.includes("Special:FilePath") && !f.url.includes("?") ? `${f.url}?width=120` : f.url)

// ── The editor: the preview and the options ────────────────────────────────

function Editor({ heading, keys, setKeys, byKey, opts, set, leftOut, onBack, onPick }: {
  heading: React.RefObject<HTMLHeadingElement | null>
  keys: string[]; setKeys: (k: string[] | ((k: string[]) => string[])) => void; byKey: Map<string, MegaFlag>
  opts: PosterOptions; set: <K extends keyof PosterOptions>(k: K, v: PosterOptions[K]) => void
  leftOut: { blocked: number; over: number }; onBack: () => void; onPick: () => void
}) {
  // The poster's flags (a key the list no longer has is skipped; a blocked one never gets here).
  const items: Item[] = useMemo(() => posterFlags(keys, byKey).map(flag => ({ flag, name: shownName(flag), url: printUrl(flag) })), [keys, byKey])
  // Each picture, fetched for the preview (and kept for the export); null: it can't be drawn.
  const [sources, setSources] = useState<Map<string, FlagSource | null>>(new Map())
  useEffect(() => {
    let live = true
    const want = items.map(i => i.url).filter(u => !sources.has(u))
    if (!want.length) return
    // A few at a time; the preview fills in as they arrive.
    let at = 0
    const next = async (): Promise<void> => {
      const u = want[at++]
      if (!u || !live) return
      const s = await sourceOf(u).catch(() => null)
      if (live) setSources(m => (m.has(u) ? m : new Map(m).set(u, s)))
      return next()
    }
    Promise.all(Array.from({ length: Math.min(6, want.length) }, next))
    return () => { live = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items])
  const broken = useMemo(() => items.filter(i => sources.get(i.url) === null), [items, sources])
  const drawn = useMemo(() => items.filter(i => sources.get(i.url) !== null), [items, sources])
  const layout = useMemo(() => layoutPoster(drawn.length, opts, i => drawn[i].name, i => sources.get(drawn[i].url)?.aspect ?? 1.5, measure),
    [drawn, opts, sources])

  const [rendering, setRendering] = useState(false)
  const [shareNote, setShareNote] = useState("")
  const [sharing, setSharing] = useState(false)
  const share = async () => {
    setSharing(true); setShareNote("")
    try {
      const srcs = await Promise.all(drawn.map(i => sourceOf(i.url)))
      const blob = await renderPreview(layout, opts.shape, opts.fit, srcs, 1200)
      const file = new File([blob], `${slug(opts.title)}-preview.png`, { type: "image/png" })
      const nav = navigator as Partial<Pick<Navigator, "share" | "canShare">>
      if (typeof nav.share === "function" && nav.canShare?.({ files: [file] })) {
        const out = await shareOrCopy(t("My flag poster, made with Globalio's Poster Maker: globalio.app"), { file })
        if (out === "failed") setShareNote(t("Sharing didn't work. Try again."))
      } else {
        save(blob, file.name)
        setShareNote(t("Saved a preview picture to your downloads."))
      }
    } catch { setShareNote(t("Sharing didn't work. Try again.")) }
    setSharing(false)
  }

  const size = exportSize(opts.paper, opts.landscape)
  const n = items.length
  return (
    <>
      <ScreenHeader title={t("Poster Maker")} subtitle={opts.title || undefined} onBack={onBack} />
      <div className="pm-col">
        <h2 ref={heading} tabIndex={-1} className="pm-h2" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t("Your poster")}</h2>
        <Preview layout={layout} items={drawn} sources={sources} shape={opts.shape} fit={opts.fit} />
        <p className="pm-meta">{t(["{count} flag", "{count} flags"], { n, count: num(n) })} · {paperName(opts.paper)} · {t("{w} × {h} px", { w: num(size.w), h: num(size.h) })}</p>
        {leftOut.blocked > 0 && <BlockedNote count={leftOut.blocked} />}
        {leftOut.over > 0 && <p className="pm-note" style={{ marginTop: 8 }}>{t(["{count} more flag didn't fit: a poster holds {max}.", "{count} more flags didn't fit: a poster holds {max}."], { n: leftOut.over, count: num(leftOut.over), max: num(MAX_POSTER_FLAGS) })}</p>}
        {broken.length > 0 && (
          <p className="pm-note" style={{ marginTop: 8 }}>
            {t(["{count} flag can't be drawn on the poster and is left out: {names}.", "{count} flags can't be drawn on the poster and are left out: {names}."], { n: broken.length, count: num(broken.length), names: broken.map(b => b.name).join(", ") })}
          </p>
        )}

        <Section title={t("Flags")}>
          <div className="pm-row" style={{ justifyContent: "space-between" }}>
            <span className="pm-note">{t("{count} of {max}", { count: num(n), max: num(MAX_POSTER_FLAGS) })}</span>
            <div className="pm-row" style={{ gap: 4 }}>
              <button type="button" className="pm-link" onClick={() => setKeys(k => [...k].sort((a, b) => { const x = byKey.get(a), y = byKey.get(b); return x && y ? byName(x, y) : 0 }))} disabled={n < 2}>{t("Sort A–Z")}</button>
              <button type="button" className="pm-link" onClick={onPick}>{t("Add or remove flags")}</button>
            </div>
          </div>
          <OrderList items={items} keys={keys} setKeys={setKeys} />
        </Section>

        <Section title={t("Layout")}>
          <span className="pm-label" id="pm-shape">{t("Flag shape")}</span>
          <Seg label="pm-shape" value={opts.shape} options={[["rect", t("Rectangle")], ["square", t("Square")], ["circle", t("Circle")]]}
            onChange={(v: Shape) => { set("shape", v); set("fit", v === "rect" ? "true" : v === "square" ? "crop" : "crop") }} />
          {opts.shape !== "circle" && (
            <div style={{ marginTop: 8 }}>
              <Seg name={t("How each flag fills its tile")} value={opts.fit} options={opts.shape === "rect"
                ? [["true", t("True proportions")], ["fill", t("All 3:2")]]
                : [["crop", t("Cropped")], ["fit", t("Whole flag")]]}
                onChange={(v: Fit) => set("fit", v)} />
            </div>
          )}
          <span className="pm-label" id="pm-cols" style={{ marginTop: 16 }}>{t("Columns")}</span>
          <div className="pm-row">
            <Seg label="pm-cols" value={opts.columns ? "set" : "auto"} options={[["auto", t("Auto ({n})", { n: num(layout.columns) })], ["set", t("Choose")]]}
              onChange={(v: string) => set("columns", v === "auto" ? 0 : layout.columns)} />
            {opts.columns > 0 && (
              <div className="pm-step" role="group" aria-labelledby="pm-cols">
                <button type="button" onClick={() => set("columns", Math.max(1, opts.columns - 1))} disabled={opts.columns <= 1} aria-label={t("Fewer columns")}>−</button>
                <output aria-live="polite">{num(opts.columns)}</output>
                <button type="button" onClick={() => set("columns", Math.min(Math.max(1, n), 20, opts.columns + 1))} disabled={opts.columns >= Math.min(Math.max(1, n), 20)} aria-label={t("More columns")}>+</button>
              </div>
            )}
          </div>
          <button type="button" role="switch" aria-checked={opts.labels} className="pm-switch" style={{ marginTop: 16 }} onClick={() => set("labels", !opts.labels)}>
            {t("Names under the flags")}<span className="pm-knob" aria-hidden />
          </button>
        </Section>

        <Section title={t("Text")}>
          <label className="pm-label" htmlFor="pm-title">{t("Title")}</label>
          <input id="pm-title" className="pm-field" value={opts.title} maxLength={80} onChange={e => set("title", e.target.value)} autoComplete="off" />
          <label className="pm-label" htmlFor="pm-sub" style={{ marginTop: 12 }}>{t("Subtitle (optional)")}</label>
          <input id="pm-sub" className="pm-field" value={opts.subtitle} maxLength={120} onChange={e => set("subtitle", e.target.value)} autoComplete="off" />
        </Section>

        <Section title={t("Paper")}>
          <span className="pm-label" id="pm-size">{t("Size")}</span>
          <div className="pm-papers" role="radiogroup" aria-labelledby="pm-size">
            {PAPERS.map(p => (
              <button key={p.id} type="button" role="radio" aria-checked={opts.paper === p.id} className="pm-paper" onClick={() => set("paper", p.id)}>
                <b>{paperName(p.id)}</b><small>{paperDetail(p.id)}</small>
              </button>
            ))}
          </div>
          <span className="pm-label" id="pm-turn" style={{ marginTop: 16 }}>{t("Orientation")}</span>
          <Seg label="pm-turn" value={opts.landscape ? "l" : "p"} options={[["p", t("Portrait")], ["l", t("Landscape")]]} onChange={(v: string) => set("landscape", v === "l")} />
          <span className="pm-label" id="pm-bg" style={{ marginTop: 16 }}>{t("Background")}</span>
          <div className="pm-swatches" role="radiogroup" aria-labelledby="pm-bg">
            {BACKGROUNDS.map(b => (
              <button key={b.id} type="button" role="radio" aria-checked={opts.background === b.id} className="pm-swatch" onClick={() => set("background", b.id)}>
                <i style={{ background: b.bg }} aria-hidden />{t(b.label)}
              </button>
            ))}
          </div>
          <p className="pm-note" style={{ marginTop: 12 }}>{t("The download is {dpi} dpi at this size, ready to print. The background runs to the edge; names and flags keep a margin.", { dpi: num(POSTER_DPI) })}</p>
        </Section>
        {shareNote && <p className="pm-note" role="status" style={{ marginTop: 16 }}>{shareNote}</p>}
      </div>
      <div className="pm-bar">
        <div className="pm-bar-in">
          <PrimaryButton accent={ACC} onClick={() => setRendering(true)} disabled={!drawn.length} style={{ flex: 1 }}>
            <Download size={18} strokeWidth={2} aria-hidden /> {t("Download")}
          </PrimaryButton>
          <SecondaryButton onClick={share} disabled={!drawn.length || sharing} aria-busy={sharing} style={{ width: "auto", flex: "0 0 auto" }}>
            <Share2 size={18} strokeWidth={2} aria-hidden /> {sharing ? t("Preparing…") : t("Share")}
          </SecondaryButton>
        </div>
      </div>
      {rendering && <RenderDialog items={drawn} opts={opts} onClose={() => setRendering(false)} />}
    </>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pm-sec">
      <h3 className="pm-micro geo-micro">{title}</h3>
      {children}
    </section>
  )
}

/** A row of choices, one of them on (a radio group). */
function Seg<V extends string>({ label, name, value, options, onChange }: { label?: string; name?: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  return (
    <div className="pm-seg" role="radiogroup" aria-labelledby={label} aria-label={name}>
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} data-value={v} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  )
}

export const paperName = (id: PosterOptions["paper"]) => {
  const p = paperOf(id)
  return p.metric ? (id === "a2" ? "A2" : "A1") : t("{w} × {h} in", { w: num(p.w), h: num(p.h) })
}
const paperDetail = (id: PosterOptions["paper"]) => {
  const p = paperOf(id)
  return t("{w} × {h} cm", { w: num(Math.round(p.w * 2.54 * 10) / 10), h: num(Math.round(p.h * 2.54 * 10) / 10) })
}
const slug = (s: string) => (s.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "flag-poster").slice(0, 60)
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ── The flags' order: drag on a desktop, move buttons everywhere ───────────

function OrderList({ items, keys, setKeys }: { items: Item[]; keys: string[]; setKeys: (k: string[] | ((k: string[]) => string[])) => void }) {
  const [drag, setDrag] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [moved, setMoved] = useState("")
  const move = (from: number, to: number, focus?: "up" | "down") => {
    if (to < 0 || to >= keys.length || from === to) return
    setKeys(k => { const n = [...k]; const [x] = n.splice(from, 1); n.splice(to, 0, x); return n })
    setMoved(t("{name} moved to {pos} of {total}", { name: items[from]?.name ?? "", pos: num(to + 1), total: num(keys.length) }))
    // The focus follows the flag, onto the same button in its new row.
    if (focus) window.setTimeout(() => listRef.current?.querySelectorAll<HTMLButtonElement>(`[data-move="${focus}"]`)[to]?.focus(), 0)
  }
  const remove = (i: number) => {
    setKeys(k => k.filter((_, j) => j !== i))
    setMoved(t("{name} removed", { name: items[i]?.name ?? "" }))
    window.setTimeout(() => {
      const rows = listRef.current?.querySelectorAll<HTMLButtonElement>("[data-remove]")
      rows?.[Math.min(i, rows.length - 1)]?.focus()
    }, 0)
  }
  if (!items.length) return <p className="pm-note" style={{ marginTop: 8 }}>{t("No flags yet. Add some to start your poster.")}</p>
  return (
    <>
      <ul ref={listRef} className="pm-list" aria-label={t("Flags on the poster, in order")}>
        {items.map((it, i) => (
          <li key={keys[i] ?? i} className="pm-item" data-drop={over === i && drag !== null && drag !== i ? "true" : undefined}
            draggable onDragStart={e => { setDrag(i); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)) }}
            onDragOver={e => { if (drag !== null) { e.preventDefault(); setOver(i) } }}
            onDragLeave={() => setOver(o => (o === i ? null : o))}
            onDrop={e => { e.preventDefault(); if (drag !== null) move(drag, i); setDrag(null); setOver(null) }}
            onDragEnd={() => { setDrag(null); setOver(null) }}>
            <GripVertical size={16} className="pm-grip" aria-hidden />
            <FlagThumb src={thumbOf(it.flag)} />
            <span>{it.name}</span>
            <span className="pm-btns">
            <button type="button" className="pm-icon" data-move="up" onClick={() => move(i, i - 1, "up")} disabled={i === 0} aria-label={t("Move {name} up", { name: it.name })}><ArrowUp size={18} aria-hidden /></button>
            <button type="button" className="pm-icon" data-move="down" onClick={() => move(i, i + 1, "down")} disabled={i === items.length - 1} aria-label={t("Move {name} down", { name: it.name })}><ArrowDown size={18} aria-hidden /></button>
            <button type="button" className="pm-icon" data-remove onClick={() => remove(i)} aria-label={t("Remove {name}", { name: it.name })}><X size={18} aria-hidden /></button>
            </span>
          </li>
        ))}
      </ul>
      <p className="pm-note" role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{moved}</p>
    </>
  )
}

// ── The live preview: the layout's boxes, scaled to the screen ─────────────

function Preview({ layout: L, items, sources, shape, fit }: { layout: PosterLayout; items: Item[]; sources: Map<string, FlagSource | null>; shape: Shape; fit: Fit }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measureW = () => setWidth(el.clientWidth)
    measureW()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureW) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  }, [])
  // A landscape poster takes the column's width; a portrait one no more than 420px of it.
  const maxW = L.w > L.h ? width : Math.min(width, 420)
  const scale = maxW / L.w
  const urls = usePictureUrls(items, sources)
  const text = (b: TextBlock | undefined, key: string) => b && b.lines.map((line, i) => (
    <div key={`${key}${i}`} style={{ position: "absolute", top: b.y + i * b.lineH, left: b.align === "center" ? b.x - L.w / 2 : b.x, width: b.align === "center" ? L.w : L.w - b.x * 2,
      textAlign: b.align, font: b.font, lineHeight: `${b.size}px`, color: b.color, whiteSpace: "pre" }}>{line}</div>
  ))
  const edge = Math.max(1, Math.min(L.w, L.h) * 0.0012)
  return (
    <div ref={box} style={{ width: "100%" }}>
      <div className="pm-preview" role="img" aria-label={t("Preview of your poster")} style={{ width: maxW, height: L.h * scale }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: L.w, height: L.h, transform: `scale(${scale})`, transformOrigin: "0 0", background: L.background.bg, overflow: "hidden" }}>
          {text(L.title, "t")}
          {text(L.subtitle, "s")}
          {L.cells.map((c, i) => {
            const src = urls[i]
            const round = shape === "circle"
            const cover = round || (shape === "square" && fit === "crop")
            const style: CSSProperties = round || cover
              ? { left: c.x, top: c.y, width: c.w, height: c.h, objectFit: "cover", borderRadius: round ? "50%" : 0 }
              : { left: c.fx, top: c.fy, width: c.fw, height: c.fh, objectFit: "fill" }
            return (
              <div key={i}>
                {shape === "square" && fit === "fit" && <div style={{ position: "absolute", left: c.x, top: c.y, width: c.w, height: c.h, background: L.background.tile }} />}
                {src
                  ? <img src={src} alt="" decoding="async" style={{ position: "absolute", display: "block", boxShadow: `inset 0 0 0 ${edge}px ${L.background.edge}`, outline: `${edge}px solid ${L.background.edge}`, outlineOffset: -edge, ...style }} />
                  : <div style={{ position: "absolute", left: c.fx, top: c.fy, width: c.fw, height: c.fh, background: L.background.tile, borderRadius: round ? "50%" : 0 }} />}
                {text(c.label, `l${i}-`)}
              </div>
            )
          })}
          {text(L.footer, "f")}
        </div>
      </div>
    </div>
  )
}

/** Picture addresses for the preview: each fetched picture as a local file
 *  (an SVG set to its own size, so it stretches as the export does). */
function usePictureUrls(items: Item[], sources: Map<string, FlagSource | null>): (string | null)[] {
  const made = useRef(new Map<string, string>())
  useEffect(() => () => { for (const u of made.current.values()) URL.revokeObjectURL(u) }, [])
  return items.map(it => {
    const s = sources.get(it.url)
    if (!s) return null
    let u = made.current.get(it.url)
    if (!u) {
      const blob = s.blob ?? new Blob([previewSvg(s)], { type: "image/svg+xml" })
      u = URL.createObjectURL(blob)
      made.current.set(it.url, u)
    }
    return u
  })
}
const previewSvg = (s: FlagSource) => s.svg!.replace(/<svg\b[^>]*>/i, tag => {
  const clean = tag.replace(/\s(width|height|preserveAspectRatio)\s*=\s*["'][^"']*["']/gi, "")
  const hasBox = /\sviewBox\s*=/i.test(tag)
  const w = /\swidth\s*=\s*["']([\d.]+)/i.exec(tag)?.[1], h = /\sheight\s*=\s*["']([\d.]+)/i.exec(tag)?.[1]
  const vb = !hasBox && w && h ? ` viewBox="0 0 ${w} ${h}"` : ""
  return clean.replace(/<svg\b/i, `<svg${vb} width="${Math.round(300 * s.aspect)}" height="300" preserveAspectRatio="none"`)
})

// ── Download: progress while it draws, then the files ──────────────────────

type Stage = "load" | "credits" | "draw" | "done" | "error"
function RenderDialog({ items, opts, onClose }: { items: Item[]; opts: PosterOptions; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>("load")
  const [pct, setPct] = useState(0)
  const [detail, setDetail] = useState(() => t("Loading flags…"))
  const [files, setFiles] = useState<{ png: string; pdf: string; pngSize: number; pdfSize: number } | null>(null)
  const [credits, setCredits] = useState<CreditsResult | null>(null)
  const [left, setLeft] = useState<string[]>([])
  const box = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const ctrl = useRef(new AbortController())
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const cancel = () => { ctrl.current.abort(); closeRef.current() }
  useBackToClose(cancel)

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    heading.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); cancel() }
      else keepTabInside(e, box.current)
    }
    document.addEventListener("keydown", onKey)
    return () => { document.removeEventListener("keydown", onKey); back?.focus?.() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // A controller per run (React's StrictMode runs this twice in development).
    ctrl.current = new AbortController()
    const signal = ctrl.current.signal
    let made: string[] = []
    ;(async () => {
      try {
        // 1. Every picture (most are already here from the preview).
        const srcs: (FlagSource | null)[] = []
        let done = 0
        await Promise.all(items.map(async (it, i) => {
          srcs[i] = await sourceOf(it.url)
          done++
          if (!signal.aborted) { setPct(Math.round((done / items.length) * 30)); setDetail(t("Flags: {done} of {total}", { done: num(done), total: num(items.length) })) }
        }))
        if (signal.aborted) return
        const ok = items.filter((_, i) => srcs[i])
        setLeft(items.filter((_, i) => !srcs[i]).map(i => i.name))
        // 2. The image credits the licenses ask for.
        setStage("credits"); setDetail(t("Checking the image licenses…"))
        const cr = await posterCredits(ok, signal)
        if (signal.aborted) return
        setCredits(cr)
        setPct(35)
        // 3. The poster, a band at a time.
        setStage("draw")
        const okSrcs = srcs.filter((s): s is FlagSource => !!s)
        const L = layoutPoster(ok.length, opts, i => ok[i].name, i => okSrcs[i].aspect, measure, creditsLine(cr.credits, t("Image credits:")))
        const out = await renderPoster(L, opts.shape, opts.fit, okSrcs, {
          dpi: POSTER_DPI, page: pageSize(opts.paper, opts.landscape), title: opts.title, signal,
          onProgress: p => { setPct(35 + Math.round((p.done / p.total) * 63)); setDetail(t("Drawing: part {done} of {total}", { done: num(p.done), total: num(p.total) })) },
        })
        if (signal.aborted) return
        made = [URL.createObjectURL(out.png), URL.createObjectURL(out.pdf)]
        setFiles({ png: made[0], pdf: made[1], pngSize: out.png.size, pdfSize: out.pdf.size })
        setPct(100)
        setStage("done")
      } catch (e) {
        if ((e as Error)?.name === "AbortError" || signal.aborted) return
        setStage("error")
      }
    })()
    const mine = ctrl.current
    return () => { mine.abort(); for (const u of made) URL.revokeObjectURL(u) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { if (stage === "done" || stage === "error") heading.current?.focus() }, [stage])

  const size = exportSize(opts.paper, opts.landscape)
  const name = slug(opts.title)
  const busy = stage === "load" || stage === "credits" || stage === "draw"
  return createPortal(
    <div className="pm-dialog">
      <div ref={box} className="pm-box" role="dialog" aria-modal="true" aria-labelledby="pm-r-title">
        <h2 id="pm-r-title" ref={heading} tabIndex={-1} className="pm-h2">
          {busy ? t("Making your poster") : stage === "done" ? t("Your poster is ready") : t("That didn't work")}
        </h2>
        {busy && (
          <>
            <div className="pm-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={t("Progress")}>
              <div className="pm-fill" style={{ width: `${pct}%` }} />
            </div>
            <p className="pm-note" aria-live="polite">{t("{detail} · {pct}%", { detail, pct: num(pct) })}</p>
            <p className="pm-note" style={{ marginTop: 8 }}>{t("{w} × {h} pixels, drawn a part at a time so your phone keeps up.", { w: num(size.w), h: num(size.h) })}</p>
            <SecondaryButton onClick={cancel} style={{ marginTop: 16 }}>{t("Cancel")}</SecondaryButton>
          </>
        )}
        {stage === "error" && (
          <>
            <p className="pm-note" style={{ marginTop: 8 }}>{t("The poster didn't finish. Try again, or try a smaller paper size.")}</p>
            <SecondaryButton onClick={cancel} style={{ marginTop: 16 }}>{t("Close")}</SecondaryButton>
          </>
        )}
        {stage === "done" && files && (
          <>
            <p className="pm-note" style={{ marginTop: 8 }}>{paperName(opts.paper)} · {t("{w} × {h} px", { w: num(size.w), h: num(size.h) })} · {t("{dpi} dpi", { dpi: num(POSTER_DPI) })}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 16 }}>
              <a className="pm-dl pm-dl-main" href={files.png} download={`${name}.png`}>
                <Download size={18} strokeWidth={2} aria-hidden /> {t("Download PNG ({size})", { size: megabytes(files.pngSize) })}
              </a>
              <a className="pm-dl" href={files.pdf} download={`${name}.pdf`}>
                <FileText size={18} strokeWidth={2} aria-hidden /> {t("Download PDF ({size})", { size: megabytes(files.pdfSize) })}
              </a>
            </div>
            {left.length > 0 && (
              <p className="pm-warn">{t(["{count} flag couldn't be drawn and was left out: {names}.", "{count} flags couldn't be drawn and were left out: {names}."], { n: left.length, count: num(left.length), names: left.join(", ") })}</p>
            )}
            {credits && credits.unchecked.length > 0 && (
              <p className="pm-warn">{t(["We couldn't check the image license of {count} flag: {names}. Check it before you print or share the poster.", "We couldn't check the image licenses of {count} flags: {names}. Check them before you print or share the poster."], { n: credits.unchecked.length, count: num(credits.unchecked.length), names: credits.unchecked.join(", ") })}</p>
            )}
            {credits && (credits.credits.length > 0 || !credits.unchecked.length) && (
              <div className="pm-credits">
                {credits.credits.length
                  ? <>{t(["The poster credits {count} flag picture whose license asks for it:", "The poster credits {count} flag pictures whose licenses ask for it:"], { n: credits.credits.length, count: num(credits.credits.length) })} {credits.credits.map(c => `${c.name}: ${c.author}, ${c.license}`).join("; ")}.</>
                  : t("No flag picture on this poster asks for a credit.")}
              </div>
            )}
            <SecondaryButton onClick={() => closeRef.current()} style={{ marginTop: 16 }}><Check size={18} aria-hidden /> {t("Done")}</SecondaryButton>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
const megabytes = (bytes: number) => t("{n} MB", { n: num(Math.max(0.1, Math.round(bytes / 1e5) / 10)) })
