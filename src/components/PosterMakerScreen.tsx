import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import { createPortal } from "react-dom"
import { ArrowDown, ArrowDownToLine, ArrowUp, ArrowUpToLine, Check, ChevronDown, Download, FileText, GripVertical, MoreHorizontal, Plus, Share2, X } from "lucide-react"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { t, num, lang } from "../i18n"
import { ScreenHeader } from "./ui"
import { PrimaryButton, SecondaryButton } from "./gameUi"
import { FlagThumb } from "./CodexParts"
import { LineIcon } from "./icons"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import { shareOrCopy } from "../utils/share"
import type { MegaFlag } from "../data/megaCodex"
import type { MegaTags } from "../data/megaTags"
import { POSTER_PRESETS, PRESET_GROUPS, MAX_POSTER_FLAGS, SMALL_FLAGS_FROM, resolvePreset, posterFlags } from "../data/posterPresets"
import type { PosterPreset } from "../data/posterPresets"
import { printUrl, pictureUrls } from "../data/posterCountryFlags"
import {
  BACKGROUNDS, DEFAULT_OPTIONS, PAPERS, POSTER_DPI, POSTER_STYLES, backgroundOf, exportSize, layoutPoster, pageSize, paperOf, styleOf,
} from "../utils/posterLayout"
import type { Arrangement, FrameId, LayoutGroup, Measure, PosterLayout, PosterOptions, Shape, Fit, TextBlock, TitleFont } from "../utils/posterLayout"
import { SORTS, dataColors, dedupeFlags, fromShares, groupLabel, sortFlags, stripDates } from "../utils/posterSort"
import type { FlagColors, SortId } from "../utils/posterSort"
import { paintTexture, rgbOf } from "../utils/posterTexture"
import type { TextureId } from "../utils/posterTexture"
import { fetchFlag, measureColors, renderPoster, renderPreview } from "../utils/posterRender"
import type { FlagSource } from "../utils/posterRender"
import { posterCredits, creditsLine } from "../utils/posterCredits"
import type { CreditsResult } from "../utils/posterCredits"
import { useMegaCodex } from "../utils/megaCodexLoad"
import { shownName } from "../utils/megaName"
import PosterPicker, { BlockedNote } from "./PosterPicker"

/* Poster Maker (test site only: src/features.ts → POSTER_MAKER_TEST): pick
   flags (a preset, or any of the Mega Codex's), lay them out and download the
   poster at print size, as a PNG and a PDF. Built for print on demand later
   (posters, mugs): print-size files (utils/posterLayout.ts), the picture
   drawn a band at a time so phones manage (utils/posterRender.ts), the image
   credits the licenses ask for printed on the poster (utils/posterCredits.ts).
   There's no ordering or payment here yet: nothing to buy, no Order button.
   The flags take the smart order by default (utils/posterSort.ts: national,
   historical, subdivisions, cities, towns, the rest); a move by hand (drag
   handle, the row's menu, typing a place) switches it to "Your order". A
   flag's name on the poster can be changed (kept per poster), and styles
   (posterLayout.ts → POSTER_STYLES) set several options in one tap.
   Nazi swastika flags can't be picked (data/posterBlocklist.ts). The flag
   list is a plain list of Mega Codex keys, so another screen (Flag Studio,
   later) can start a poster with its own list. No ads on this screen. */

const ACC = ACCENT.play

const collators = new Map<string, Intl.Collator>()
/** Two names in the language's order. */
const compareNames = (a: string, b: string) => {
  let c = collators.get(lang())
  if (!c) collators.set(lang(), (c = new Intl.Collator(lang(), { sensitivity: "base", numeric: true })))
  return c.compare(a, b)
}
const byName = (a: MegaFlag, b: MegaFlag) => compareNames(shownName(a), shownName(b))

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
.pm-switch > span:first-child { min-width: 0; }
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
.pm-swatches { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.pm-swatch { min-height: 64px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border-radius: 12px; padding: 4px;
  border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; font: inherit; font-size: 12px; font-weight: 600; line-height: 1.2; text-align: center;
  overflow-wrap: anywhere; hyphens: auto; cursor: pointer; }
.pm-swatch i { width: 28px; height: 20px; border-radius: 4px; border: 1px solid ${tint(T.text, 0.25)}; }
.pm-swatch[aria-checked="true"] { border-color: ${ink(ACC)}; box-shadow: inset 0 0 0 1px ${ink(ACC)}; }
.pm-papers { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.pm-paper { min-height: 56px; padding: 8px 12px; border-radius: 12px; text-align: left; border: 1px solid ${T.line}; background: ${T.surface};
  color: ${T.text}; font: inherit; cursor: pointer; }
.pm-paper b { display: block; font-size: 14px; }
.pm-paper small { display: block; font-size: 11.5px; color: ${T.muted}; font-variant-numeric: tabular-nums; }
.pm-paper[aria-checked="true"] { border-color: ${ink(ACC)}; box-shadow: inset 0 0 0 1px ${ink(ACC)}; }
.pm-preview { margin: 0 auto; border-radius: 4px; overflow: hidden; border: 1px solid ${T.line}; position: relative; }
.pm-hit { position: absolute; padding: 0; border: none; background: transparent; cursor: pointer; outline-style: none; outline-color: ${ink(ACC)}; }
.pm-hit[aria-pressed="true"] { outline-style: solid; background: ${tint(ACC, 0.18)}; z-index: 1; }
.pm-preview[data-moving] .pm-hit { cursor: copy; }
.pm-edit { align-items: center; margin-bottom: 8px; padding: 4px 4px 4px 8px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${ink(ACC)}; }
.pm-edit img { width: 36px; height: 24px; object-fit: contain; flex-shrink: 0; border-radius: 2px; }
.pm-edit-name { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; line-height: 1.25; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pm-edit-btn { min-height: 40px; padding: 0 12px; flex-shrink: 0; border-radius: 999px; border: 1px solid ${T.line}; background: ${T.bg}; color: ${T.text}; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
.pm-edit-del { border-color: ${tint(T.danger, 0.5)}; color: ${ink(T.danger)}; }
.pm-meta { margin: 8px 0 0; text-align: center; font-size: 12px; color: ${T.muted}; font-variant-numeric: tabular-nums; }
.pm-list { list-style: none; margin: 8px 0 0; padding: 0; max-height: 420px; overflow-y: auto; overscroll-behavior: contain; border: 1px solid ${T.line}; border-radius: 12px; background: ${T.surface}; }
.pm-item { position: relative; border-bottom: 1px solid ${tint(T.line, 0.7)}; background: ${T.surface}; }
.pm-item:last-child { border-bottom: none; }
.pm-item[data-drag="true"] { z-index: 2; box-shadow: 0 4px 12px ${tint(T.text, 0.16)}; border-radius: 8px; }
.pm-item[data-drop="before"] { box-shadow: inset 0 3px 0 ${ink(ACC)}; }
.pm-item[data-drop="after"] { box-shadow: inset 0 -3px 0 ${ink(ACC)}; }
.pm-list[data-dragging="true"] { user-select: none; -webkit-user-select: none; }
.pm-item-row { display: flex; align-items: center; gap: 4px; min-height: 52px; padding: 4px 4px 4px 4px; }
.pm-pos { width: 36px; height: 44px; flex-shrink: 0; border: none; border-radius: 8px; background: transparent; color: ${T.muted}; font: inherit;
  font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; }
.pm-pos-in { width: 36px; height: 36px; flex-shrink: 0; margin: 4px 0; padding: 0 2px; border-radius: 8px; border: 1px solid ${ink(ACC)}; background: ${T.bg};
  color: ${T.text}; font: inherit; font-size: 16px; font-weight: 700; text-align: center; outline: none; }
.pm-grip { width: 32px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border: none; border-radius: 8px;
  background: transparent; color: ${T.dim}; cursor: grab; touch-action: none; }
.pm-list[data-dragging="true"] .pm-grip { cursor: grabbing; }
.pm-name { flex: 1; min-width: 0; min-height: 44px; display: flex; flex-direction: column; justify-content: center; padding: 4px 4px 4px 8px; border: none;
  border-radius: 8px; background: transparent; color: ${T.text}; font: inherit; text-align: left; cursor: text; }
.pm-name span { font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; hyphens: auto; }
.pm-name small { font-size: 11.5px; line-height: 1.3; color: ${T.muted}; overflow-wrap: anywhere; }
.pm-name-in { flex: 1; min-width: 0; height: 40px; margin-left: 4px; padding: 0 8px; border-radius: 8px; border: 1px solid ${ink(ACC)}; background: ${T.bg};
  color: ${T.text}; font: inherit; font-size: 16px; outline: none; }
.pm-menu { display: flex; flex-wrap: wrap; gap: 4px; padding: 0 8px 8px 40px; }
.pm-menu button { min-height: 36px; display: inline-flex; align-items: center; gap: 4px; padding: 0 10px; border-radius: 999px; border: 1px solid ${T.line};
  background: ${T.bg}; color: ${T.text}; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.pm-menu button:disabled { color: ${T.dim}; cursor: default; opacity: 0.6; }
.pm-icon { width: 36px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; border: none;
  background: transparent; color: ${T.muted}; cursor: pointer; }
.pm-icon:disabled { opacity: 0.3; cursor: default; }
.pm-fold { border-bottom: 1px solid ${T.line}; }
.pm-fold:first-of-type { margin-top: 16px; border-top: 1px solid ${T.line}; }
.pm-fold-btn { width: 100%; min-height: 52px; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 0; background: transparent;
  border: none; color: ${T.text}; font: inherit; font-size: 12px; text-align: left; cursor: pointer; }
.pm-fold-n { color: ${T.muted}; }
.pm-chev { flex-shrink: 0; color: ${T.muted}; }
.pm-fold-in { padding: 0 0 20px; }
.pm-styles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.pm-style { min-height: 64px; display: flex; align-items: center; gap: 8px; padding: 8px; border-radius: 12px; border: 1px solid ${T.line}; background: ${T.surface};
  color: ${T.text}; font: inherit; text-align: left; cursor: pointer; }
.pm-style b { display: block; font-size: 13.5px; line-height: 1.2; overflow-wrap: anywhere; hyphens: auto; }
.pm-style small { display: block; margin-top: 2px; font-size: 11.5px; line-height: 1.3; color: ${T.muted}; overflow-wrap: anywhere; hyphens: auto; }
.pm-style[aria-checked="true"] { border-color: ${ink(ACC)}; box-shadow: inset 0 0 0 1px ${ink(ACC)}; }
.pm-thumb { width: 40px; height: 48px; flex-shrink: 0; display: grid; grid-template-columns: repeat(2, 1fr); align-content: center; justify-items: center; gap: 4px;
  padding: 4px; border-radius: 4px; border: 1px solid ${T.line}; }
.pm-thumb i { width: 12px; display: block; }
@media (max-width: 359px) {
  .pm-styles { grid-template-columns: minmax(0, 1fr); }
  .pm-swatches { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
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
  .pm-seg button, .pm-card, .pm-paper, .pm-swatch, .pm-style, .pm-switch .pm-knob::after { transition: background-color 0.15s ease, border-color 0.15s ease, left 0.15s ease; }
  .pm-chev { transition: transform 0.15s ease; }
}
@media (hover: hover) {
  .pm-card:not(:disabled):hover, .pm-paper:hover, .pm-swatch:hover, .pm-own:hover, .pm-switch:hover, .pm-style:hover, .pm-menu button:not(:disabled):hover { border-color: ${T.lineHi}; }
  .pm-icon:not(:disabled):hover, .pm-grip:hover, .pm-pos:hover, .pm-name:hover { background: ${tint(T.text, 0.05)}; color: ${T.text}; }
}
.pm :focus-visible, .pm-box :focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
`

export default function PosterMakerScreen({ onBack }: { onBack: () => void }) {
  // The Mega Codex's flags: the wall's list, then the towns when they arrive; and its tags (utils/megaCodexLoad.ts).
  const { all, failed, tags, byKey, getIndex } = useMegaCodex()

  // The poster: its flags (Mega Codex keys, in order), its options, and what a preset left out.
  const [view, setView] = useState<"start" | "edit">("start")
  const [keys, setKeys] = useState<string[]>([])
  const [opts, setOpts] = useState<PosterOptions>(DEFAULT_OPTIONS)
  // Names the player gave flags on this poster (key → label); a new poster starts without.
  const [labels, setLabels] = useState<Record<string, string>>({})
  // A new poster takes the smart order again, unless a sort was chosen.
  const fresh = (o: PosterOptions): PosterOptions => (o.sort === "picked" ? { ...o, sort: "type" } : o)
  const [leftOut, setLeftOut] = useState<{ blocked: number; over: number }>({ blocked: 0, over: 0 })
  const [picker, setPicker] = useState<null | "start" | "edit">(null)
  const set = <K extends keyof PosterOptions>(k: K, v: PosterOptions[K]) => setOpts(o => ({ ...o, [k]: v }))

  const startPreset = (p: PosterPreset) => {
    if (!tags) return
    const r = resolvePreset(p, tags, byName)
    setKeys(r.flags.map(f => f.key!))
    setLeftOut({ blocked: r.blocked, over: r.over })
    setLabels({})
    setOpts(o => ({ ...fresh(o), title: t(p.title), subtitle: "" }))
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
      setLabels({})
      setOpts(o => ({ ...fresh(o), title: t("My Flags"), subtitle: "" }))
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
        <Editor heading={heading} keys={keys} setKeys={setKeys} labels={labels} setLabels={setLabels} byKey={byKey} opts={opts} set={set} setOpts={setOpts} leftOut={leftOut}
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

type Item = { key: string; flag: MegaFlag; name: string; label: string; url: string }

/** The editor's sections, closed but for Style (Sean: few taps on a phone). */
type FoldId = "style" | "flags" | "layout" | "background" | "paper"

function Editor({ heading, keys, setKeys, labels, setLabels, byKey, opts, set, setOpts, leftOut, onBack, onPick }: {
  heading: React.RefObject<HTMLHeadingElement | null>
  keys: string[]; setKeys: (k: string[] | ((k: string[]) => string[])) => void; byKey: Map<string, MegaFlag>
  labels: Record<string, string>; setLabels: (l: Record<string, string> | ((l: Record<string, string>) => Record<string, string>)) => void
  opts: PosterOptions; set: <K extends keyof PosterOptions>(k: K, v: PosterOptions[K]) => void
  setOpts: (f: (o: PosterOptions) => PosterOptions) => void
  leftOut: { blocked: number; over: number }; onBack: () => void; onPick: () => void
}) {
  // The poster's flags (a key the list no longer has is skipped; a blocked one never gets here).
  const items: Item[] = useMemo(() => posterFlags(keys, byKey).map(flag => {
    const name = shownName(flag)
    const own = labels[flag.key!]
    return { key: flag.key!, flag, name, label: own?.trim() ? own.trim() : opts.hideDates ? stripDates(name) : name, url: printUrl(flag) }
  }), [keys, byKey, labels, opts.hideDates])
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

  // Colors for the color sorts: the data's, else measured from the picture once it's here.
  const [measured, setMeasured] = useState<Map<string, FlagColors | null>>(new Map())
  const colorSort = opts.sort === "color" || opts.sort === "colors"
  useEffect(() => {
    if (!colorSort) return
    let live = true
    const todo = items.filter(i => !measured.has(i.url) && !dataColors(i.flag) && sources.get(i.url))
    ;(async () => {
      for (const i of todo) {
        const shares = await measureColors(sources.get(i.url)!).catch(() => [])
        if (!live) return
        setMeasured(m => new Map(m).set(i.url, fromShares(shares)))
      }
    })()
    return () => { live = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorSort, items, sources])

  const sortWith = useCallback(<X extends Item>(list: X[]) => sortFlags(list, opts.sort, {
    flag: x => x.flag, name: x => x.label, compare: compareNames, colors: x => dataColors(x.flag) ?? measured.get(x.url) ?? null,
  }), [opts.sort, measured])
  // The list in the poster's order, and the flags that can be drawn, with their groups.
  const shown = useMemo(() => sortWith(items).items, [items, sortWith])
  const broken = useMemo(() => items.filter(i => sources.get(i.url) === null), [items, sources])
  const drawnSorted = useMemo(() => sortWith(items.filter(i => sources.get(i.url) !== null)), [items, sources, sortWith])
  const drawn = drawnSorted.items
  const groups = useMemo(() => drawnSorted.groups?.map(g => ({ label: groupLabel(g.id), count: g.count })) ?? null, [drawnSorted])
  const layout = useMemo(() => layoutPoster(drawn.length, opts, i => drawn[i].label, i => sources.get(drawn[i].url)?.aspect ?? 1.5, measure, "", groups),
    [drawn, opts, sources, groups])

  const [open, setOpen] = useState<Set<FoldId>>(() => new Set(["style"]))
  const fold = (id: FoldId) => ({ open: open.has(id), onFold: () => setOpen(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n }) })

  // "Remove duplicates": a flag whose picture one before it already has (in the poster's order).
  const dupes = useMemo(() => dedupeFlags(shown, i => pictureUrls(i.flag)).removed, [shown])
  const [flagNote, setFlagNote] = useState("")
  const removeDupes = () => {
    const gone = new Set(dupes.map(d => d.key))
    setKeys(k => k.filter(x => !gone.has(x)))
    setFlagNote(t(["Removed {count} duplicate.", "Removed {count} duplicates."], { n: gone.size, count: num(gone.size) }))
  }
  // A move by hand keeps the order shown and switches the sort to "Your order".
  const reorder = (from: number, to: number) => {
    const order = shown.map(i => i.key)
    const [x] = order.splice(from, 1)
    order.splice(to, 0, x)
    setKeys(order)
    if (opts.sort !== "picked") set("sort", "picked")
  }

  // Editing on the poster itself: tap a flag in the preview to pick it, then
  // remove it or move it (tap the flag it should go before). Undo brings the
  // last removal or move back.
  const [picked, setPicked] = useState<string | null>(null)
  const [moving, setMoving] = useState(false)
  const [undo, setUndo] = useState<{ keys: string[]; sort: SortId; note: string } | null>(null)
  const pickedItem = picked ? shown.find(i => i.key === picked) ?? null : null
  const tapFlag = (key: string) => {
    setUndo(null)
    if (moving && pickedItem && key !== pickedItem.key) {
      const order = shown.map(i => i.key).filter(k => k !== pickedItem.key)
      order.splice(order.indexOf(key), 0, pickedItem.key)
      setUndo({ keys, sort: opts.sort, note: pickedItem.label })
      setKeys(order)
      if (opts.sort !== "picked") set("sort", "picked")
      setMoving(false); setPicked(null)
      return
    }
    setMoving(false)
    setPicked(p => (p === key ? null : key))
  }
  const removePicked = () => {
    if (!pickedItem) return
    setUndo({ keys, sort: opts.sort, note: t("Removed {name}.", { name: pickedItem.label }) })
    setKeys(k => k.filter(x => x !== pickedItem.key))
    setPicked(null); setMoving(false)
  }
  const undoLast = () => {
    if (!undo) return
    setKeys(undo.keys)
    if (opts.sort !== undo.sort) set("sort", undo.sort)
    setUndo(null)
  }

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
  // Past 200 flags, a word when they'd print under about an inch.
  const tileIn = layout.cells.length ? layout.cells[0].w / POSTER_DPI : 0
  const small = n > SMALL_FLAGS_FROM && tileIn > 0 && tileIn < 1
  const paper = paperOf(opts.paper)
  const style = styleOf(opts)
  const groupedSort = opts.sort !== "picked"
  return (
    <>
      <ScreenHeader title={t("Poster Maker")} subtitle={opts.title || undefined} onBack={onBack} />
      <div className="pm-col">
        <h2 ref={heading} tabIndex={-1} className="pm-h2" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t("Your poster")}</h2>
        <Preview layout={layout} items={drawn} sources={sources} shape={opts.shape} fit={opts.fit} picked={pickedItem?.key ?? null} moving={moving} onTap={tapFlag} />
        <p className="pm-note" style={{ marginTop: 8, textAlign: "center" }}>{t("Tap a flag on the poster to remove or move it.")}</p>
        <p className="pm-meta">{t(["{count} flag", "{count} flags"], { n, count: num(n) })} · {paperName(opts.paper)} · {t("{w} × {h} px", { w: num(size.w), h: num(size.h) })}</p>
        {small && (
          <p className="pm-note" style={{ marginTop: 8 }}>
            {t("Each flag prints about {size} wide on this paper, under an inch. A larger paper, landscape or fewer flags make them bigger.",
              { size: paper.metric ? t("{n} cm", { n: num(Math.round(tileIn * 25.4) / 10) }) : t("{n} in", { n: num(Math.round(tileIn * 10) / 10) }) })}
          </p>
        )}
        {leftOut.blocked > 0 && <BlockedNote count={leftOut.blocked} />}
        {leftOut.over > 0 && <p className="pm-note" style={{ marginTop: 8 }}>{t(["{count} more flag didn't fit: a poster holds {max}.", "{count} more flags didn't fit: a poster holds {max}."], { n: leftOut.over, count: num(leftOut.over), max: num(MAX_POSTER_FLAGS) })}</p>}
        {broken.length > 0 && (
          <p className="pm-note" style={{ marginTop: 8 }}>
            {t(["{count} flag can't be drawn on the poster and is left out: {names}.", "{count} flags can't be drawn on the poster and are left out: {names}."], { n: broken.length, count: num(broken.length), names: broken.map(b => b.label).join(", ") })}
          </p>
        )}

        <Fold id="style" title={t("Style")} {...fold("style")}>
          <div className="pm-styles" role="radiogroup" aria-label={t("Poster styles")}>
            {POSTER_STYLES.map(st => (
              <button key={st.id} type="button" role="radio" aria-checked={style?.id === st.id} className="pm-style" data-style={st.id}
                onClick={() => setOpts(o => ({ ...o, ...st.set }))}>
                <StyleThumb id={st.id} />
                <span><b>{t(st.label)}</b><small>{t(st.note)}</small></span>
              </button>
            ))}
          </div>
          <label className="pm-label" htmlFor="pm-title" style={{ marginTop: 16 }}>{t("Title")}</label>
          <input id="pm-title" className="pm-field" value={opts.title} maxLength={80} onChange={e => set("title", e.target.value)} autoComplete="off" />
          <label className="pm-label" htmlFor="pm-sub" style={{ marginTop: 12 }}>{t("Subtitle (optional)")}</label>
          <input id="pm-sub" className="pm-field" value={opts.subtitle} maxLength={120} onChange={e => set("subtitle", e.target.value)} autoComplete="off" />
          <span className="pm-label" id="pm-tf" style={{ marginTop: 12 }}>{t("Title type")}</span>
          <Seg label="pm-tf" value={opts.titleFont} options={[["serif", t("Serif")], ["sans", t("Sans serif")], ["caps", t("Capitals")]]} onChange={(v: TitleFont) => set("titleFont", v)} />
        </Fold>

        <Fold id="flags" title={t("Flags & order")} count={n} {...fold("flags")}>
          <span className="pm-label" id="pm-sort">{t("Order")}</span>
          <Seg label="pm-sort" value={opts.sort} options={SORTS.map(x => [x.id, t(x.label)] as [SortId, string])} onChange={(v: SortId) => set("sort", v)} />
          <div className="pm-row" style={{ justifyContent: "space-between", marginTop: 12 }}>
            <span className="pm-note">{t("{count} of {max}", { count: num(n), max: num(MAX_POSTER_FLAGS) })}</span>
            <div className="pm-row" style={{ gap: 4 }}>
              {dupes.length > 0 && <button type="button" className="pm-link" onClick={removeDupes}>{t(["Remove {count} duplicate", "Remove {count} duplicates"], { n: dupes.length, count: num(dupes.length) })}</button>}
              <button type="button" className="pm-link" onClick={onPick}>{t("Add or remove flags")}</button>
            </div>
          </div>
          {flagNote && <p className="pm-note" role="status">{flagNote}</p>}
          <OrderList items={shown} onMove={reorder}
            onRemove={key => setKeys(k => k.filter(x => x !== key))}
            onRename={(key, label) => setLabels(l => { const out = { ...l }; if (label.trim()) out[key] = label.trim(); else delete out[key]; return out })}
            renamed={labels} />
          <p className="pm-note" style={{ marginTop: 8 }}>{t("Drag the handle, tap a number to type a new place, or tap a name to change what the poster prints.")}</p>
        </Fold>

        <Fold id="layout" title={t("Layout")} {...fold("layout")}>
          <span className="pm-label" id="pm-arr">{t("Arrangement")}</span>
          <Seg label="pm-arr" value={opts.arrangement} options={[["grid", t("Grid")], ["circle", t("Circle")], ["bands", t("Bars")]]} onChange={(v: Arrangement) => set("arrangement", v)} />
          {opts.arrangement === "bands" && <p className="pm-note" style={{ marginTop: 8 }}>{t("One bar per group of the order: by type, continent, color or date.")}</p>}
          <span className="pm-label" id="pm-shape" style={{ marginTop: 16 }}>{t("Flag shape")}</span>
          <Seg label="pm-shape" value={opts.shape} options={[["rect", t("Rectangle")], ["square", t("Square")], ["circle", t("Circle")]]}
            onChange={(v: Shape) => setOpts(o => ({ ...o, shape: v, fit: v === "rect" ? "true" : "crop" }))} />
          {opts.shape !== "circle" && (
            <div style={{ marginTop: 8 }}>
              <Seg name={t("How each flag fills its tile")} value={opts.fit} options={opts.shape === "rect"
                ? [["true", t("True proportions")], ["fill", t("All 3:2")]]
                : [["crop", t("Cropped")], ["fit", t("Whole flag")]]}
                onChange={(v: Fit) => set("fit", v)} />
            </div>
          )}
          {opts.arrangement === "grid" && (
            <>
              <span className="pm-label" id="pm-cols" style={{ marginTop: 16 }}>{t("Columns")}</span>
              <div className="pm-row">
                <Seg label="pm-cols" value={opts.columns ? "set" : "auto"} options={[["auto", t("Auto ({n})", { n: num(layout.columns) })], ["set", t("Choose")]]}
                  onChange={(v: string) => set("columns", v === "auto" ? 0 : layout.columns)} />
                {opts.columns > 0 && (
                  <div className="pm-step" role="group" aria-labelledby="pm-cols">
                    <button type="button" onClick={() => set("columns", Math.max(1, opts.columns - 1))} disabled={opts.columns <= 1} aria-label={t("Fewer columns")}>−</button>
                    <output aria-live="polite">{num(opts.columns)}</output>
                    <button type="button" onClick={() => set("columns", Math.min(Math.max(1, n), 30, opts.columns + 1))} disabled={opts.columns >= Math.min(Math.max(1, n), 30)} aria-label={t("More columns")}>+</button>
                  </div>
                )}
              </div>
            </>
          )}
          <Switch on={opts.labels} onChange={v => set("labels", v)} style={{ marginTop: 16 }}>{t("Names under the flags")}</Switch>
          {opts.labels && <Switch on={opts.hideDates} onChange={v => set("hideDates", v)} style={{ marginTop: 8 }}>{t("Hide dates in names")}</Switch>}
          {opts.arrangement === "grid" && groupedSort && <Switch on={opts.headings} onChange={v => set("headings", v)} style={{ marginTop: 8 }}>{t("Group headings")}</Switch>}
        </Fold>

        <Fold id="background" title={t("Background")} {...fold("background")}>
          <div className="pm-swatches" role="radiogroup" aria-label={t("Background color")}>
            {BACKGROUNDS.map(b => (
              <button key={b.id} type="button" role="radio" aria-checked={opts.background === b.id} className="pm-swatch" onClick={() => set("background", b.id)}>
                <i style={{ background: b.bg }} aria-hidden />{t(b.label)}
              </button>
            ))}
          </div>
          <span className="pm-label" id="pm-tex" style={{ marginTop: 16 }}>{t("Texture")}</span>
          <Seg label="pm-tex" value={opts.texture} options={[["none", t("Plain")], ["grain", t("Paper grain")], ["linen", t("Linen")], ["vintage", t("Vintage")]]} onChange={(v: TextureId) => set("texture", v)} />
          <span className="pm-label" id="pm-frame" style={{ marginTop: 16 }}>{t("Frame")}</span>
          <Seg label="pm-frame" value={opts.frame} options={[["none", t("No frame")], ["thin", t("Thin rule")], ["double", t("Double rule")]]} onChange={(v: FrameId) => set("frame", v)} />
        </Fold>

        <Fold id="paper" title={t("Paper")} {...fold("paper")}>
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
          <p className="pm-note" style={{ marginTop: 12 }}>{t("The download is {dpi} dpi at this size, ready to print. The background runs to the edge; names and flags keep a margin.", { dpi: num(POSTER_DPI) })}</p>
        </Fold>
        {shareNote && <p className="pm-note" role="status" style={{ marginTop: 16 }}>{shareNote}</p>}
      </div>
      <div className="pm-bar">
        {(pickedItem || undo) && (
          <div className="pm-bar-in pm-edit" role="status">
            {pickedItem ? (
              <>
                <img src={thumbOf(pickedItem.flag)} alt="" />
                <span className="pm-edit-name">{moving ? t("Tap the flag it should go before.") : pickedItem.label}</span>
                {!moving && <button type="button" className="pm-edit-btn" onClick={() => setMoving(true)}>{t("Move")}</button>}
                {!moving && <button type="button" className="pm-edit-btn pm-edit-del" onClick={removePicked}>{t("Remove")}</button>}
                <button type="button" className="pm-icon" aria-label={moving ? t("Cancel") : t("Close")} onClick={() => { if (moving) setMoving(false); else setPicked(null) }}><X size={18} aria-hidden /></button>
              </>
            ) : undo && (
              <>
                <span className="pm-edit-name">{undo.note}</span>
                <button type="button" className="pm-edit-btn" onClick={undoLast}>{t("Undo")}</button>
                <button type="button" className="pm-icon" aria-label={t("Close")} onClick={() => setUndo(null)}><X size={18} aria-hidden /></button>
              </>
            )}
          </div>
        )}
        <div className="pm-bar-in">
          <PrimaryButton accent={ACC} onClick={() => setRendering(true)} disabled={!drawn.length} style={{ flex: 1 }}>
            <Download size={18} strokeWidth={2} aria-hidden /> {t("Download")}
          </PrimaryButton>
          <SecondaryButton onClick={share} disabled={!drawn.length || sharing} aria-busy={sharing} style={{ width: "auto", flex: "0 0 auto" }}>
            <Share2 size={18} strokeWidth={2} aria-hidden /> {sharing ? t("Preparing…") : t("Share")}
          </SecondaryButton>
        </div>
      </div>
      {rendering && <RenderDialog items={drawn} groups={groups} opts={opts} onClose={() => setRendering(false)} />}
    </>
  )
}

/** A section that folds: its title is the button (aria-expanded). */
function Fold({ id, title, count, open, onFold, children }: { id: string; title: string; count?: number; open: boolean; onFold: () => void; children: ReactNode }) {
  return (
    <section className="pm-fold" data-fold={id}>
      <h3 style={{ margin: 0 }}>
        <button type="button" className="pm-fold-btn" aria-expanded={open} aria-controls={`pm-fold-${id}`} onClick={onFold}>
          <span className="geo-micro">{title}{count !== undefined && <span className="pm-fold-n"> · {num(count)}</span>}</span>
          <ChevronDown size={18} strokeWidth={1.6} aria-hidden className="pm-chev" style={{ transform: open ? "rotate(180deg)" : "none" }} />
        </button>
      </h3>
      {open && <div id={`pm-fold-${id}`} className="pm-fold-in">{children}</div>}
    </section>
  )
}

function Switch({ on, onChange, style, children }: { on: boolean; onChange: (v: boolean) => void; style?: CSSProperties; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="pm-switch" style={style} onClick={() => onChange(!on)}>
      <span>{children}</span><span className="pm-knob" aria-hidden />
    </button>
  )
}

/** A style's small picture: its paper and a few flags as it lays them out. */
function StyleThumb({ id }: { id: string }) {
  const st = POSTER_STYLES.find(s => s.id === id)!
  const bg = backgroundOf(st.set.background ?? "white")
  const colors = id === "spectrum" ? ["#C8102E", "#E35205", "#F2C500", "#2E8540", "#0B5CAD", "#1B1B1B"] : ["#C8102E", "#0B5CAD", "#2E8540", "#F2C500", "#1B1B1B", "#0B5CAD"]
  const round = st.set.shape === "circle"
  return (
    <span className="pm-thumb" aria-hidden style={{ background: bg.bg, borderColor: st.set.frame && st.set.frame !== "none" ? bg.ink : undefined }}>
      {colors.map((c, i) => <i key={i} style={{ background: c, borderRadius: round ? 999 : 1, aspectRatio: round ? "1" : "3 / 2", height: round ? 8 : undefined }} />)}
    </span>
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

// ── The flags' order: a drag handle (touch and mouse), a row menu, a place to type ──

function OrderList({ items, onMove, onRemove, onRename, renamed }: {
  items: Item[]; onMove: (from: number, to: number) => void; onRemove: (key: string) => void
  onRename: (key: string, label: string) => void; renamed: Record<string, string>
}) {
  const listRef = useRef<HTMLUListElement>(null)
  const [said, setSaid] = useState("")
  const [menu, setMenu] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ key: string; what: "pos" | "name" } | null>(null)
  const [drag, setDrag] = useState<{ key: string; from: number; to: number; dy: number } | null>(null)
  const total = items.length

  /** After a change, the focus goes to the same control in the flag's (new) row. */
  const focusLater = (key: string, ctl: string) => window.setTimeout(() => {
    const row = listRef.current?.querySelector<HTMLElement>(`[data-key="${window.CSS.escape(key)}"]`)
    const el = row?.querySelector<HTMLElement>(`[data-ctl="${ctl}"]`) ?? row?.querySelector<HTMLElement>("[data-ctl]")
    el?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: "nearest" })
  }, 0)
  const move = (from: number, to: number, ctl: string) => {
    to = Math.max(0, Math.min(total - 1, to))
    const it = items[from]
    if (!it) return
    if (to !== from) onMove(from, to)
    setSaid(t("{name} moved to {pos} of {total}", { name: it.label, pos: num(to + 1), total: num(total) }))
    focusLater(it.key, ctl)
  }
  const remove = (i: number) => {
    const it = items[i]
    onRemove(it.key)
    setMenu(null)
    setSaid(t("{name} removed", { name: it.label }))
    const next = items[i + 1] ?? items[i - 1]
    if (next) focusLater(next.key, "grip")
  }

  // Dragging by the handle: pointer events, so a finger works as well as a mouse.
  const dragRef = useRef<{ key: string; from: number; to: number; startY: number; startScroll: number; mids: number[]; lastY: number; raf: number } | null>(null)
  const targetFor = (y: number) => {
    const d = dragRef.current!
    const list = listRef.current!
    const at = y + (list.scrollTop - d.startScroll)
    let to = 0
    for (let k = 0; k < d.mids.length; k++) if (at > d.mids[k]) to = k
    // Above the first row's middle: the top.
    d.to = at < d.mids[0] ? 0 : to
    return d.to
  }
  const onGripDown = (e: React.PointerEvent, i: number) => {
    if (e.button !== 0) return
    e.preventDefault()
    const list = listRef.current
    if (!list) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const rows = [...list.querySelectorAll<HTMLElement>(":scope > li")]
    const mids = rows.map(r => { const b = r.getBoundingClientRect(); return b.top + b.height / 2 })
    dragRef.current = { key: items[i].key, from: i, to: i, startY: e.clientY, startScroll: list.scrollTop, mids, lastY: e.clientY, raf: 0 }
    setDrag({ key: items[i].key, from: i, to: i, dy: 0 })
    setMenu(null)
    // Near the list's top or bottom edge, it scrolls while the finger stays there.
    const tick = () => {
      const d = dragRef.current
      if (!d) return
      const box = list.getBoundingClientRect()
      const edge = 48
      const v = d.lastY < box.top + edge ? -Math.ceil((box.top + edge - d.lastY) / 4) : d.lastY > box.bottom - edge ? Math.ceil((d.lastY - box.bottom + edge) / 4) : 0
      if (v) {
        list.scrollTop += v
        setDrag(x => x && { ...x, to: targetFor(d.lastY), dy: d.lastY - d.startY + (list.scrollTop - d.startScroll) })
      }
      d.raf = requestAnimationFrame(tick)
    }
    dragRef.current.raf = requestAnimationFrame(tick)
  }
  const onGripMove = (e: React.PointerEvent) => {
    const d = dragRef.current
    if (!d) return
    d.lastY = e.clientY
    const list = listRef.current!
    setDrag(x => x && { ...x, to: targetFor(e.clientY), dy: e.clientY - d.startY + (list.scrollTop - d.startScroll) })
  }
  const onGripUp = () => {
    const d = dragRef.current
    if (!d) return
    cancelAnimationFrame(d.raf)
    dragRef.current = null
    const to = d.to
    setDrag(null)
    move(d.from, to, "grip")
  }
  const onGripKey = (e: React.KeyboardEvent, i: number) => {
    const to = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : e.key === "Home" ? 0 : e.key === "End" ? total - 1 : null
    if (to === null) return
    e.preventDefault()
    if (to >= 0 && to < total) move(i, to, "grip")
  }

  if (!items.length) return <p className="pm-note" style={{ marginTop: 8 }}>{t("No flags yet. Add some to start your poster.")}</p>
  return (
    <>
      <ul ref={listRef} className="pm-list" aria-label={t("Flags on the poster, in order")} data-dragging={drag ? "true" : undefined}>
        {items.map((it, i) => {
          const dragging = drag?.key === it.key
          const drop = drag && !dragging && drag.to === i ? (drag.to < drag.from ? "before" : "after") : undefined
          const own = renamed[it.key]
          return (
            <li key={it.key} data-key={it.key} className="pm-item" data-drop={drop} data-drag={dragging || undefined}
              style={dragging ? { transform: `translateY(${drag!.dy}px)` } : undefined}>
              <div className="pm-item-row">
                {editing?.key === it.key && editing.what === "pos" ? (
                  <PlaceInput at={i} total={total} name={it.label}
                    onDone={v => { setEditing(null); if (v !== null) move(i, v, "pos"); else focusLater(it.key, "pos") }} />
                ) : (
                  <button type="button" className="pm-pos" data-ctl="pos" onClick={() => setEditing({ key: it.key, what: "pos" })}
                    aria-label={t("{name}: place {pos} of {total}. Tap to type a new place.", { name: it.label, pos: num(i + 1), total: num(total) })}>{num(i + 1)}</button>
                )}
                <button type="button" className="pm-grip" data-ctl="grip" onPointerDown={e => onGripDown(e, i)} onPointerMove={onGripMove}
                  onPointerUp={onGripUp} onPointerCancel={onGripUp} onKeyDown={e => onGripKey(e, i)}
                  aria-label={t("Move {name}: drag, or use the up and down arrow keys", { name: it.label })}>
                  <GripVertical size={18} aria-hidden />
                </button>
                <FlagThumb src={thumbOf(it.flag)} />
                {editing?.key === it.key && editing.what === "name" ? (
                  <NameInput value={own ?? it.label} placeholder={it.name} label={t("Name on the poster for {name}", { name: it.name })}
                    onDone={v => { setEditing(null); if (v !== null) onRename(it.key, v === it.name && !own ? "" : v); focusLater(it.key, "name") }} />
                ) : (
                  <button type="button" className="pm-name" data-ctl="name" onClick={() => setEditing({ key: it.key, what: "name" })}
                    aria-label={t("Rename {name} on the poster", { name: it.label })}>
                    <span>{it.label}</span>
                    {own && <small>{t("Was: {name}", { name: it.name })}</small>}
                  </button>
                )}
                <button type="button" className="pm-icon" data-ctl="menu" aria-expanded={menu === it.key} aria-controls={`pm-m-${i}`}
                  onClick={() => setMenu(m => (m === it.key ? null : it.key))} aria-label={t("More for {name}", { name: it.label })}>
                  <MoreHorizontal size={18} aria-hidden />
                </button>
              </div>
              {menu === it.key && (
                <div id={`pm-m-${i}`} className="pm-menu" role="group" aria-label={t("Move or remove {name}", { name: it.label })}>
                  <button type="button" disabled={i === 0} onClick={() => move(i, 0, "menu")}><ArrowUpToLine size={16} aria-hidden />{t("To the top")}</button>
                  <button type="button" disabled={i === total - 1} onClick={() => move(i, total - 1, "menu")}><ArrowDownToLine size={16} aria-hidden />{t("To the bottom")}</button>
                  <button type="button" disabled={i === 0} onClick={() => move(i, i - 1, "menu")}><ArrowUp size={16} aria-hidden />{t("Up one")}</button>
                  <button type="button" disabled={i === total - 1} onClick={() => move(i, i + 1, "menu")}><ArrowDown size={16} aria-hidden />{t("Down one")}</button>
                  <button type="button" onClick={() => remove(i)}><X size={16} aria-hidden />{t("Remove")}</button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="pm-note" role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{said}</p>
    </>
  )
}

/** The place box: type a number, Enter (or leaving the box) moves the flag there; Escape keeps it. */
function PlaceInput({ at, total, name, onDone }: { at: number; total: number; name: string; onDone: (to: number | null) => void }) {
  const [v, setV] = useState(String(at + 1))
  const done = useRef(false)
  const finish = (ok: boolean) => {
    if (done.current) return
    done.current = true
    const n = Number(v.replace(/\D/g, ""))
    onDone(ok && n >= 1 ? Math.min(total, n) - 1 : null)
  }
  return (
    <input className="pm-pos-in" type="text" inputMode="numeric" pattern="[0-9]*" autoFocus value={v} maxLength={3}
      aria-label={t("New place for {name}, 1 to {total}", { name, total: num(total) })}
      onFocus={e => e.currentTarget.select()} onChange={e => setV(e.target.value)} onBlur={() => finish(true)}
      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); finish(true) } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(false) } }} />
  )
}

/** The name box: what the poster prints under this flag; empty goes back to its own name. */
function NameInput({ value, placeholder, label, onDone }: { value: string; placeholder: string; label: string; onDone: (v: string | null) => void }) {
  const [v, setV] = useState(value)
  const done = useRef(false)
  const finish = (ok: boolean) => { if (!done.current) { done.current = true; onDone(ok ? v : null) } }
  return (
    <input className="pm-name-in" type="text" autoFocus value={v} maxLength={60} placeholder={placeholder} aria-label={label} enterKeyHint="done"
      onFocus={e => e.currentTarget.select()} onChange={e => setV(e.target.value)} onBlur={() => finish(true)}
      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); finish(true) } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(false) } }} />
  )
}

// ── The live preview: the layout's boxes, scaled to the screen ─────────────

function Preview({ layout: L, items, sources, shape, fit, picked, moving, onTap }: { layout: PosterLayout; items: Item[]; sources: Map<string, FlagSource | null>; shape: Shape; fit: Fit
  picked?: string | null; moving?: boolean; onTap?: (key: string) => void }) {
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
    <div key={`${key}${i}`} style={{ position: "absolute", top: b.y + i * b.lineH, left: b.align === "center" ? b.x - L.w / 2 : b.x, width: b.align === "center" ? L.w : L.w - b.x - L.margin,
      textAlign: b.align, font: b.font, lineHeight: `${b.size}px`, color: b.color, whiteSpace: "pre" }}>{line}</div>
  ))
  const edge = Math.max(1, Math.min(L.w, L.h) * 0.0012)
  return (
    <div ref={box} style={{ width: "100%" }}>
      <div className="pm-preview" role={onTap ? "group" : "img"} aria-label={t("Preview of your poster")} data-moving={moving || undefined} style={{ width: maxW, height: L.h * scale }}>
        {L.texture !== "none" && <Paper layout={L} width={maxW} />}
        <div style={{ position: "absolute", left: 0, top: 0, width: L.w, height: L.h, transform: `scale(${scale})`, transformOrigin: "0 0", background: L.texture !== "none" ? "transparent" : L.background.bg, overflow: "hidden" }}>
          {L.rules.map((r, i) => <div key={`r${i}`} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, background: r.color }} />)}
          {text(L.title, "t")}
          {text(L.subtitle, "s")}
          {L.headings.map((h, k) => text(h, `h${k}-`))}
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
                {/* The whole tile is the target (a flag can be a few pixels wide on a full poster). */}
                {onTap && items[i] && <button type="button" className="pm-hit" aria-label={items[i].label} aria-pressed={picked === items[i].key}
                  onClick={() => onTap(items[i].key)}
                  style={{ left: c.x, top: c.y, width: c.w, height: c.h, outlineWidth: Math.max(2, 3 / scale), outlineOffset: Math.max(1, 2 / scale) }} />}
              </div>
            )
          })}
          {text(L.footer, "f")}
        </div>
      </div>
    </div>
  )
}

/** The paper's texture under the preview: the export's own (utils/posterTexture.ts), at the screen's pixels. */
function Paper({ layout: L, width }: { layout: PosterLayout; width: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1)
  const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(width * dpr * L.h / L.w))
  useEffect(() => {
    const ctx = ref.current?.getContext("2d")
    if (!ctx) return
    const img = ctx.createImageData(w, h)
    paintTexture(img.data, w, h, rgbOf(L.background.bg), L.texture, L.w, L.h, 0, 0, L.w / w)
    ctx.putImageData(img, 0, 0)
  }, [w, h, L.w, L.h, L.texture, L.background.bg])
  return <canvas ref={ref} width={w} height={h} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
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
function RenderDialog({ items, groups, opts, onClose }: { items: Item[]; groups: LayoutGroup[] | null; opts: PosterOptions; onClose: () => void }) {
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
        setLeft(items.filter((_, i) => !srcs[i]).map(i => i.label))
        // 2. The image credits the licenses ask for.
        setStage("credits"); setDetail(t("Checking the image licenses…"))
        const cr = await posterCredits(ok.map(i => ({ ...i, name: i.label })), signal)
        if (signal.aborted) return
        setCredits(cr)
        setPct(35)
        // 3. The poster, a band at a time.
        setStage("draw")
        const okSrcs = srcs.filter((s): s is FlagSource => !!s)
        // A flag that failed now is left out of its group too.
        const okGroups = groups && ok.length < items.length ? regroup(groups, items.map((_, i) => !!srcs[i])) : groups
        const L = layoutPoster(ok.length, opts, i => ok[i].label, i => okSrcs[i].aspect, measure, creditsLine(cr.credits, t("Image credits:")), okGroups)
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
/** The groups' counts with some flags gone (kept[i]: flag i stays). */
function regroup(groups: LayoutGroup[], kept: boolean[]): LayoutGroup[] {
  let at = 0
  return groups.map(g => { const count = kept.slice(at, at + g.count).filter(Boolean).length; at += g.count; return { ...g, count } }).filter(g => g.count > 0)
}
const megabytes = (bytes: number) => t("{n} MB", { n: num(Math.max(0.1, Math.round(bytes / 1e5) / 10)) })
