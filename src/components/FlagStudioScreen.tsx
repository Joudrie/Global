import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from "react"
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent, ReactNode, RefObject } from "react"
import { Undo2, Redo2, Shuffle, Download, Link2, Trash2, Copy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Search, Dices, Minus, Plus, ImagePlus, RefreshCw, X, Eye, EyeOff, GripVertical, Check, Palette, ChevronDown, Layers as LayersIcon, Lock, LockOpen, FlipHorizontal2, FlipVertical2, SquareSplitHorizontal, Share2, CopyPlus, LayoutGrid, Save, Move, RotateCcw, Globe, Image as ImageIcon } from "lucide-react"
import { T, ACCENT, FONT, tint, ink, over } from "../ui/tokens"
import { keepTabInside } from "../utils/focusTrap"
import { BackButton } from "./ui"
import FlagImage from "./FlagImage"
import { useFlagTwins, TwinCard, distinctiveCheck } from "./FlagStudioTwins"
import FlagStudioBrief from "./FlagStudioBrief"
import { briefDate, briefFor, briefShareText, briefStreak, markBriefDone, readBriefsDone } from "../utils/designBrief"
import { checkBrief, briefStartDesign, startName } from "../utils/designBriefCheck"
import { meaningCheck, newName, templateTitle, isTemplateName, isLayoutName } from "../utils/designCheck"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import {
  FLAG_W, LAYOUTS, SYMBOLS, FLAG_PALETTE, RATIOS, layoutSvg, symbolOf, overlayTransform,
  newDesign, newId, loadBase, composeBase, composeFull, svgDataUri, svgToPng, downloadBlob,
  fileSlug, encodeDesign, decodeDesign, loadStore, saveStore, toHex, partNames, overlayBody,
  OUTLINE_MIN, OUTLINE_MAX, OUTLINE_DEFAULT, OUTLINE_ART_DEFAULT,
  loadEmblem, ensureEmblems, emblemPng, overlaySize, prepareUpload,
  countryBase, stripesDesign, randomDesign, baseTextSync, svgOwnRatio, FULL_WIDTH_SYMBOLS, refitOverlays, mixPlans, mixColor,
  loadArmsArt, armsReady, armsCode, armsLibrary, emblemLibrary, armsCreditLine, symbolCredit, symbolCredits, needsCredit,
  ARMS_UNIT, armsUnitInner, armsTracedParts, armsPreviewInner, armsSvgState, armsPartIds, armsPartRect, armsPartPreviewUrl, armsPartColour, armsPartName,
  armsHidePart, armsSetPartColour, armsColourList, armsRecolourAll, armsResetColours, loadArmsParts, armsPartsLoaded, pruneArmsEdits,
  overlayFlip, flipOverlay, mirrorOverlay, shuffleColours, pickContrasting, rerollKind, withDuplicate, sameRatio, patternOf,
  canLift, liftGroups, liftParts, liftPieces, canPutBack, putBackPiece, pieceSetColour, pieceThing, partCount,
  saveStateOf, hasUnsavedWork, unsavedFlags, saveDesign, saveDesigns, saveAsNew, roomToSave, MAX_SAVED,
  overlayStretch, isStretched, stretchOf, withStretch, stretchedBox, toOverlayFrame, stretchFromDrag, fitStretch, STRETCH_MAX,
  canGrab, grabOrder, unlockedIds, withLock, withBaseLock, nudgeOverlays,
  studioBase, isPictureBase, barsFor, withBars, crossXDrawn, CROSS_X_MIN, CROSS_X_MAX,
  newCanton, cantonAt, cantonBox, cantonOwnRatio, CANTON_SIZES, overlayExtent,
} from "../utils/flagStudio"
import { remixBase, remixName, remixTitle, isCodexBase } from "../utils/codexRemix"
import { t, msg, num, lang } from "../i18n"
import { tr } from "../i18n/react"
import { countryName, nameOf } from "../i18n/places"
import type { RemixStart } from "../utils/codexRemix"
import type { RemixSource } from "../data/codexRemix"
import { commonsThumb } from "../utils/commons"
import { CODEX_COUNTS } from "../data/codexCounts"
import { PATTERNS, STAR_KINDS, STAR_SHAPES, patternInfo, patternPath, patternShape, patternNote, cleanPattern, rerollPattern, rowsLayout } from "../utils/starPatterns"
import type { PatternKind, StarPattern } from "../utils/starPatterns"
import { nationCard, canvasBlob } from "../utils/nationCard"
import { rollInto, flagSigns, followFlag, typedWords, typedFact, newSeed, rolledNothing, FACTS as FACT_KEYS } from "../utils/nationRoll"
import type { FactField, FlagSigns } from "../utils/nationRoll"
import { lazy, Suspense } from "react"
import { Flag as FlagIcon, Compass } from "lucide-react"
import { profilesVisible } from "../accounts"
import { DESIGN_BRIEF_ENABLED } from "../features"
import { MAX_DESIGNS, PROFILE_EVENT, readProfile, saveProfile } from "../profile/local"
import { hasUpload } from "../profile/public"
import { FLAG_FORMATS, renderFormat } from "../utils/flagFormats"
import type { FormatId } from "../utils/flagFormats"
import { STUDIO_FLAGS } from "../data/studioFlags"
import { EMBLEMS } from "../data/emblems"
import { FLAG_PALETTES } from "../data/flagPalettes"
import type { Design, Overlay, SymbolKind, ArmsEntry, ArmsColour, LiftGroup, SaveState, CantonSize } from "../utils/flagStudio"
import type { RiffContext } from "../utils/flagVariations"
import type { ArmsCredit } from "../data/coatsOfArms"

const ACC = ACCENT.play
// The nation card's facts, in the order they show: [field, label, longest].
const NATION_ROWS: [FactField, string, number][] = [["c", msg("Capital"), 40], ["d", msg("People"), 40], ["a", msg("Anthem"), 60], ["k", msg("Colours"), 160]]
// "Wave it" (Export tab): the flag flying on a pole. Its own chunk, loaded when opened.
const FlagWave = lazy(() => import("./FlagWave"))
// Ideas: a wall of riffs on the flag (src/utils/flagVariations.ts). Its own chunk, loaded when opened.
const FlagStudioVariations = lazy(() => import("./FlagStudioVariations"))
// "Post to Explore" (Export tab): its own chunk, loaded when its button is used.
const ExplorePost = lazy(() => import("./ExplorePost"))

// A colour selection keeps the parts and symbols it was made from, so
// recolouring them (even dragging the custom picker past another flag
// colour) never loses track of which ones they are.
// Layers can pick several things at once ("multi"): symbols to move, hide,
// recolour or delete together, and pieces of the flag itself to hide or recolour.
// A coat of arms stays selected while one of its parts is (`part`, from
// Layers) or one of its colours is (`arms`, from its colour strip): the
// palette then recolours that, and the layer can still be moved. A piece
// lifted out of a real flag (the eagle) can have one of its shapes picked
// (`piece`, tapped while it's selected) to recolour just that shape, and a
// colour picked on the strip reaches its shapes too (`q`: "overlay|part|f").
type Sel =
  | { k: "part"; i: number; prop: "f" | "s" }
  | { k: "color"; hex: string; f: number[]; s: number[]; ov: string[]; q?: string[] }
  | { k: "ov"; id: string; part?: string; arms?: ArmsColour; piece?: { i: number; prop: "f" | "s" } }
  | { k: "multi"; ov: string[]; p: number[] }
  | null

type Tab = "templates" | "symbols" | "emblems" | "edit" | "layers" | "export" | "mine"

/** The overlays a selection covers, and the flag's own parts. */
const selOvIds = (s: Sel): string[] => (!s ? [] : s.k === "ov" ? [s.id] : s.k === "multi" || s.k === "color" ? s.ov : [])
const selPartIds = (s: Sel): number[] => (!s ? [] : s.k === "part" ? [s.i] : s.k === "multi" ? s.p : [])

/** Toggle one overlay or part in a multi selection, starting from whatever is selected. */
function toggleIn(s: Sel, what: { ov?: string; p?: number }): Sel {
  const ov = new Set(selOvIds(s)), p = new Set(selPartIds(s))
  if (what.ov) { if (ov.has(what.ov)) ov.delete(what.ov); else ov.add(what.ov) }
  if (what.p !== undefined) { if (p.has(what.p)) p.delete(what.p); else p.add(what.p) }
  return ov.size || p.size ? { k: "multi", ov: [...ov], p: [...p] } : null
}

/** The selection without a layer just locked: on the flag it's let go of,
 *  alone or picked with others. A colour selection keeps it (a lock doesn't
 *  stop recolouring). */
function letGo(s: Sel, id: string): Sel {
  if (s?.k === "ov" && s.id === id) return null
  if (s?.k === "multi" && s.ov.includes(id)) return s.ov.length > 1 || s.p.length ? { ...s, ov: s.ov.filter(x => x !== id) } : null
  return s
}

// What a piece of a real flag's artwork is called in Layers, by its tag.
const TAG_NAMES: Record<string, string> = { path: msg("Shape"), rect: msg("Rectangle"), circle: msg("Circle"), ellipse: msg("Oval"), polygon: msg("Shape"), polyline: msg("Line"), line: msg("Line"), use: msg("Copy"), text: msg("Text") }

/** A part's box on screen: the part you see (data-box) when it's drawn on under others. */
function partRect(el: Element): { left: number; top: number; width: number; height: number } {
  const b = el.getAttribute("data-box")
  const m = b ? (el as SVGGraphicsElement).getScreenCTM?.() : null
  if (b && m) {
    const [x, y, w, h] = b.split(" ").map(Number)
    const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => new DOMPoint(px, py).matrixTransform(m))
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y)
    return { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }
  }
  return el.getBoundingClientRect()
}

/** One piece of the flag itself, as Layers lists it. */
interface PartRow { i: number; name: string; hex: string | null; hidden: boolean; html: { __html: string }; vb: string }

const REGIONS: ("All" | FlagRecord["region"])[] = ["All", "Europe", "Africa", "Asia", "Middle East", "Americas", "Oceania"]
const EXPORT_SIZES = [600, 1200, 2400, 3840]

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

// The emblem library, A–Z by country (the data is in code order).
const EMBLEM_LIST = emblemLibrary(EMBLEMS)

// ── Names as they're shown, in the language in use ──
/** English lowercases a name in the middle of a sentence ("Download sticker"); German keeps its nouns capitalised. */
const midSentence = (s: string) => (lang() === "en" ? s.toLowerCase() : s)
/** An emblem's country, by its code (the library's names are English). */
const emblemCountry = (code: string) => countryName(code.toUpperCase(), EMBLEMS.find(e => e.code === code)?.name ?? code.toUpperCase())
/** "Albania emblem". */
const emblemName = (code?: string) => (code ? t("{country} emblem", { country: emblemCountry(code) }) : t("Emblem"))
/** A coat of arms' own name ("Coat of arms of France", from the Codex's data) in English; in other languages "Wappen (Frankreich)". */
const armsName = (a: ArmsEntry | undefined) => (!a ? undefined : lang() === "en" ? a.name : t("Coat of arms ({country})", { country: countryName(a.code, a.country) }))
/** A flag-shape button's example ("France"), in the language in use. */
const ratioExample = (example: string) => {
  const f = FLAGS.find(x => x.name === example)
  return f ? nameOf(f) : t(example)
}
/** A star pattern's name: "Ring of 12 stars" (patternName in src/utils/starPatterns.ts, in words that translate). */
function patternLabel(p: StarPattern): string {
  const n = p.n
  switch (p.kind) {
    case "ring": return t(["Ring of {n} star", "Ring of {n} stars"], { n })
    case "rows": return t(["{n} star in rows", "{n} stars in rows"], { n })
    case "arc": return t(["Arc of {n} star", "Arc of {n} stars"], { n })
    case "line": return t(["Line of {n} star", "Line of {n} stars"], { n })
    case "cross": return t("Southern Cross")
  }
}
/** The line under a pattern's count (patternNote in src/utils/starPatterns.ts, in words that translate). */
function patternHint(p: StarPattern): string {
  if (lang() === "en") return patternNote(p)
  const c = cleanPattern(p)
  if (c.kind === "cross") return c.n === 4 ? t("Four stars, as on New Zealand's flag.") : t("Five stars, as on Australia's flag.")
  if (c.kind === "rows") {
    const { rows } = rowsLayout(c.n, !c.grid)
    const sizes = [...new Set(rows)].sort((a, b) => b - a)
    const say = sizes.map(s => t("{n} of {size}", { n: rows.filter(x => x === s).length, size: s }))
    const text = rows.length === 1 ? t("One row.") : sizes.length === 1 ? t("{rows} rows of {size}.", { rows: rows.length, size: sizes[0] })
      : t("{rows} rows: {list}.", { rows: rows.length, list: say.join(t(" and ")) })
    return c.n === 50 && !c.grid ? t("{rows}, as on the US flag.", { rows: text.slice(0, -1) }) : text
  }
  if (c.kind === "ring" && c.n === 12) return t("As on the European flag.")
  if (c.kind === "ring" && c.n === 10) return t("As on Cape Verde's flag.")
  if (c.kind === "arc" && c.n === 8) return t("As on Venezuela's flag.")
  if (c.kind === "line" && c.n === 3) return t("As on Syria's flag.")
  return ""
}

// The studio's own history entry, over App's (see "The phone's and browser's
// Back"). It carries the id of App's entry for the screen, so App knows Back
// landing on it (closing "Wave it") is still the studio.
const GUARD = "studio-guard"
let guardOff = 0
function pushGuard() {
  const st = window.history.state as { globalio?: string; id?: string } | null
  if (st?.globalio === GUARD) return
  try { window.history.pushState({ globalio: GUARD, ...(st?.id ? { id: st.id } : {}) }, "") } catch { /* ignore */ }
}

// Coats of arms: their names and credits (src/data/coatsOfArms.ts, the
// Codex's data) load only when the studio needs them: the Emblems tab's
// "Coats of arms", or a design that uses one.
let armsList: ArmsEntry[] | null = null
let armsLoading: Promise<ArmsEntry[]> | null = null
function loadArmsList(): Promise<ArmsEntry[]> {
  if (!armsLoading) {
    armsLoading = import("../data/coatsOfArms").then(m => (armsList = armsLibrary(m.COATS_OF_ARMS, FLAGS)))
    armsLoading.catch(() => { armsLoading = null }) // try again next time
  }
  return armsLoading
}
function useArmsList(need: boolean) {
  const [list, setList] = useState<ArmsEntry[] | null>(armsList)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!need || list) return
    let live = true
    setFailed(false)
    loadArmsList().then(l => { if (live) setList(l) }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [need, list, attempt])
  return { list, failed, retry: () => setAttempt(a => a + 1) }
}
type ArmsState = ReturnType<typeof useArmsList>

// A coat of arms still loading, or one that couldn't load, holds its place on
// the flag as a dashed box, so it can be seen, moved and deleted. Editor
// only: exports leave it out.
function armsPlaceholder(o: Overlay) {
  const { w, h } = overlaySize(o)
  return `<rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="8" fill="rgba(31,58,60,0.1)" stroke="rgba(31,58,60,0.45)" stroke-width="1.5" stroke-dasharray="8 6" vector-effect="non-scaling-stroke"/>`
}

const colorDistance = (a: string, b: string) => {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16)
  return Math.abs((x >> 16) - (y >> 16)) + Math.abs(((x >> 8) & 255) - ((y >> 8) & 255)) + Math.abs((x & 255) - (y & 255))
}

// A symbol's real outline in its own unit coordinates, measured once by the
// browser, so the selection box hugs a scroll or a crown instead of a square.
const symbolBoxes = new Map<string, { x: number; y: number; w: number; h: number }>()
function symbolBox(kind: string, d: string) {
  let b = symbolBoxes.get(kind)
  if (b) return b
  b = { x: -1, y: -1, w: 2, h: 2 }
  try {
    const ns = "http://www.w3.org/2000/svg"
    const svg = document.createElementNS(ns, "svg")
    svg.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden")
    const path = document.createElementNS(ns, "path")
    path.setAttribute("d", d)
    svg.appendChild(path)
    document.body.appendChild(svg)
    const bb = path.getBBox()
    svg.remove()
    if (bb.width > 0 && bb.height > 0) b = { x: bb.x, y: bb.y, w: bb.width, h: bb.height }
  } catch { /* keep the square */ }
  symbolBoxes.set(kind, b)
  return b
}

/** An overlay's artwork's box in its own frame, centred on its position,
 *  before its stretch and flips. */
function naturalBox(o: Overlay) {
  if (o.kind === "emblem" || o.kind === "image" || o.kind === "arms" || o.kind === "piece" || o.kind === "canton") {
    const { w, h } = overlaySize(o)
    return { x: -w / 2, y: -h / 2, w, h }
  }
  const s = o.kind === "pattern" ? patternOf(o).box : symbolBox(o.kind, symbolOf(o.kind).d), k = o.size / 2
  return { x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }
}
/** An overlay's box in its own (unrotated) frame, centred on its position,
 *  stretched with it, and mirrored with it when it's flipped. */
const overlayBox = (o: Overlay) => stretchedBox(o, naturalBox(o))

// What a part really paints. A stroke-only line (the US's white stripes, the
// UK's diagonals) sets no fill, so the browser reports a default black it
// never shows. A <use> paints its target's own fill when the target sets one
// (Nepal's crimson behind its blue border, Brazil's stars), whatever the
// <use> itself inherits.
const setsFill = (el: Element) => el.hasAttribute("fill") || !!(el as SVGElement).style?.fill

/** Whether a part, or a group around it inside `host`, sets a fill. */
function fillSet(el: Element, host: Element) {
  for (let x: Element | null = el; x && x !== host; x = x.parentElement) if (setsFill(x)) return true
  return false
}

type FillMemo = Map<Element, string | null | undefined>

/** The fill a <use>'s target sets for itself (or a shape inside it does): a
 *  colour, null for none or a gradient, undefined when the <use>'s own shows. */
function targetFill(el: Element, host: Element, memo: FillMemo = new Map(), hops = 0): string | null | undefined {
  const id = (el.getAttribute("href") || el.getAttribute("xlink:href") || "").replace(/^#/, "")
  const t = id && hops < 8 ? host.querySelector(`[id="${window.CSS.escape(id)}"]`) : null
  if (!t) return undefined
  if (!memo.has(t)) memo.set(t, ownFill(t, host, memo, hops + 1))
  return memo.get(t)
}
function ownFill(t: Element, host: Element, memo: FillMemo, hops: number): string | null | undefined {
  if (setsFill(t)) return toHex(getComputedStyle(t).fill)
  if (t.tagName === "use") return targetFill(t, host, memo, hops)
  for (const c of Array.from(t.children)) {
    if (c.tagName === "clipPath" || c.tagName === "mask") continue
    const f = ownFill(c, host, memo, hops)
    if (f !== undefined) return f
  }
  return undefined
}

const SHIELDS = new Set(["shield", "shieldround", "shieldfrench", "shieldcurved", "cartouche", "shieldborder"])

/** A layer whose shapes keep colours of their own, each recoloured on its
 *  own: a piece lifted out of the flag (unless it's been made one colour), or
 *  a flag in the corner (whose colour is only its edge line). */
const ownShapes = (o: Overlay | undefined) => !!o && ((o.kind === "piece" && !o.color) || o.kind === "canton")

/** A flag in the corner's flag: a country's name, or the name it was picked by in the Codex. */
function cantonFlagName(o: Overlay, titles: Record<string, string>): string {
  const from = o.canton?.from ?? ""
  const code = /^(?:real|flag):([a-z]{2,3})$/.exec(from)?.[1]
  const found = code ? FLAGS.find(f => f.code.toLowerCase() === code) : undefined
  return (found ? nameOf(found) : undefined) ?? o.canton?.name ?? titles[from] ?? t("A flag")
}

function useWide() {
  const q = "(min-width: 1000px)"
  const [wide, setWide] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(q).matches)
  useEffect(() => {
    const m = window.matchMedia?.(q)
    if (!m) return
    const on = () => setWide(m.matches)
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [])
  return wide
}

interface Props {
  onBack: () => void
  /** A design from a share link (?design=…), opened instead of the last one. */
  initialDesign?: string | null
  /** A flag from the Codex ("Redesign this flag"), opened as a fresh template instead. */
  startFrom?: RemixStart | null
  /** Open Explore (at a flag just posted, if given). Without it there's no Explore here. */
  onExplore?: (postId?: number) => void
  /** Go and claim a username (for posting to Explore). */
  onPickUsername?: () => void
  /** Open on today's design brief, unfolded (Today's card, or a ?play=flagstudio&brief=1 link).
   *  Ignored while the brief is switched off (src/features.ts). */
  openBrief?: boolean
}

export default function FlagStudioScreen({ onBack, initialDesign, startFrom, onExplore, onPickUsername, openBrief }: Props) {
  const wide = useWide()
  const store = useMemo(loadStore, [])
  // A Codex flag to redesign: a fresh, untouched template of it.
  const started = useMemo(() => {
    const base = startFrom ? studioBase(startFrom.base) : ""
    return startFrom && /^((flag|real|layout):[a-z0-9-]{1,24}|stripes)$/.test(base) ? newDesign(base, startFrom.name.slice(0, 60)) : null
  }, [startFrom])
  const shared = useMemo(() => (!started && initialDesign ? decodeDesign(initialDesign) : null), [initialDesign, started])
  // Opened from outside the studio: a share link, or a flag from the Codex.
  const opened = started ?? shared
  const [design, setDesign] = useState<Design>(() => opened ?? store.current ?? newDesign(countryBase("BB"), newName(countryName("BB", "Barbados"))))
  const [saved, setSaved] = useState<Design[]>(store.saved)
  const [past, setPast] = useState<Design[]>([])
  const [future, setFuture] = useState<Design[]>([])
  const [fetched, setFetched] = useState<{ base: string; text: string } | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [sel, setSel] = useState<Sel>(null)
  const [tab, setTab] = useState<Tab>(() => ((DESIGN_BRIEF_ENABLED && openBrief) || opened || store.current ? "edit" : "templates"))
  const [strip, setStrip] = useState<{ hex: string; count: number }[]>([])
  // Colours padlocked on the strip: Shuffle leaves them as they are. For this
  // visit only; a lock goes once its colour is gone from the flag.
  const [locks, setLocks] = useState<string[]>([])
  useEffect(() => { setLocks(l => (l.every(h => strip.some(s => s.hex === h)) ? l : l.filter(h => strip.some(s => s.hex === h)))) }, [strip])
  const toggleLock = (hex: string) => setLocks(l => (l.includes(hex) ? l.filter(h => h !== hex) : [...l, hex]))
  // A short message over the flag, sometimes with one button ("Edit this flag").
  const [toast, setToast] = useState<{ text: string; action?: { label: string; run: () => void } } | null>(() =>
    started ? { text: t("{name} is yours to redesign. Tap any part of it to recolour it, or Shuffle its colours.", { name: remixTitle(started.name) }) }
    : shared ? { text: shared.overlays.some(o => o.locked) ? t("You opened a shared flag. Some of its layers are locked: unlock them in Layers to move them.")
      : t("You opened a shared flag. Change anything to make it yours.") } : initialDesign ? { text: t("That flag link didn't work.") } : null)
  const setNotice = useCallback((text: string | null, action?: { label: string; run: () => void }) => setToast(text ? { text, action } : null), [])
  // Layers' "Select several": taps (in the list or on the flag) add and remove.
  const [multiMode, setMultiMode] = useState(false)
  const [exportSize, setExportSize] = useState(1200)
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  // The Emblems tab lists the flag emblems or the coats of arms.
  const [embMode, setEmbMode] = useState<"flags" | "arms">("flags")
  const [armsFailed, setArmsFailed] = useState<string[]>([]) // codes whose picture didn't load
  const armsFailedRef = useRef<string[]>([])
  const hasArms = design.overlays.some(o => o.kind === "arms")
  const arms = useArmsList((tab === "emblems" && embMode === "arms") || hasArms)
  const armsByCode = useMemo(() => new Map((arms.list ?? []).map(a => [a.code, a])), [arms.list])
  // The coats of arms on the flag, once each, for credits.
  // Hidden ones are left out of exports, so they need no credit.
  const usedArms = useMemo(() => [...new Set(design.overlays.flatMap(o => (o.kind === "arms" && o.arms && !o.hidden ? [armsCode(o.arms)] : [])))]
    .flatMap(c => armsByCode.get(c) ?? []), [design.overlays, armsByCode])
  // Symbols drawn from Wikimedia Commons artwork (a tower, a crown…), each file once.
  const usedArt = useMemo(() => symbolCredits(design.overlays), [design.overlays])

  const baseRef = useRef<HTMLDivElement>(null)
  const ovRef = useRef<SVGSVGElement>(null)
  // The colours the browser paints: each part of the flag's fill and outline,
  // each lifted-out piece's shapes (q: overlay id → part → colours), and the
  // strip colour each one counts as.
  type PieceColours = Map<string, Map<number, { f: string | null; s: string | null }>>
  const eff = useRef<{ f: (string | null)[]; s: (string | null)[]; q: PieceColours; group: Map<string, string> }>({ f: [], s: [], q: new Map(), group: new Map() })
  const stripNow = useRef<{ hex: string; count: number }[]>([]) // the strip as just measured, before its state catches up
  const inGroup = (c: string | null | undefined, rep: string) => !!c && (eff.current.group.get(c) ?? c) === rep
  const [guides, setGuides] = useState<{ x?: number; y?: number }>({})
  const [partBoxes, setPartBoxes] = useState<{ x: number; y: number; w: number; h: number }[]>([])
  // sx, sy: where the pointer went down, on screen. A drag only starts once
  // it has moved a few pixels, so a tap never records an undo step. A move
  // carries every overlay it moves (several when they're picked together) and
  // whether it began on the artwork itself or only inside its box.
  // A "lift" waits on part of a real flag: dragged, it lifts out and moves.
  // `was`: the overlay was selected already when it was touched.
  type Drag = (
    | { mode: "move"; id: string; group: { id: string; x: number; y: number }[]; px: number; py: number; via: "paint" | "box"; was?: boolean }
    | { mode: "resize"; id: string; d0: number; size0: number }
    // A side handle: `edge` where that side was, `from` where the finger went down, along `axis` in the layer's own frame.
    | { mode: "stretch"; id: string; axis: "x" | "y"; s0: number; edge: number; from: number; natural: number }
    | { mode: "rotate"; id: string }
    | { mode: "border"; i: number }
    | { mode: "lift"; g: LiftGroup; px: number; py: number }
  ) & { started: boolean; sx: number; sy: number }
  const drag = useRef<Drag | null>(null)
  // Two-finger pinch on a selected symbol: resize and rotate together.
  const touches = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ id: string; d0: number; a0: number; size0: number; rot0: number } | null>(null)
  // Where the last finger went down. A tap's click arrives where the
  // browser's tap targeting moved it, often onto a small shape nearby (a star
  // instead of the US canton around it), so taps go by where the finger was.
  const lastTouch = useRef<{ x: number; y: number; t: number } | null>(null)
  const liveStarted = useRef(false)
  const liveFrom = useRef<Design | null>(null)

  // The studio is the one screen that uses the full width of a desktop window.
  useEffect(() => {
    document.documentElement.classList.add("fs-wide")
    return () => document.documentElement.classList.remove("fs-wide")
  }, [])

  // The desktop panels fill the window under the header, whatever its height.
  // On a phone the top bar, the flag and the tab row stack up as they stick,
  // so each one is measured for the one under it.
  const rootRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === "undefined") return
    const measure = () => {
      if (headRef.current) root.style.setProperty("--fs-head", `${headRef.current.offsetHeight}px`)
      if (barRef.current) root.style.setProperty("--fs-bar", `${barRef.current.offsetHeight}px`)
      if (stageRef.current) root.style.setProperty("--fs-stage", `${stageRef.current.offsetHeight}px`)
      if (tabsRef.current) root.style.setProperty("--fs-tabs", `${tabsRef.current.offsetHeight}px`)
    }
    const ro = new ResizeObserver(measure)
    for (const el of [headRef.current, barRef.current, stageRef.current, tabsRef.current]) if (el) ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [wide])

  // Phone: a new tab starts at its top, just under the pinned bar, flag and
  // tabs, even when the last one was scrolled far down (a long list of flags).
  const panelRef = useRef<HTMLDivElement>(null)
  const firstTab = useRef(true)
  useLayoutEffect(() => {
    if (firstTab.current) { firstTab.current = false; return }
    setToast(t => (t?.action ? null : t)) // "Edit this flag" is done with once another tab opens
    const panel = panelRef.current, tabs = tabsRef.current
    if (wide || !panel || !tabs) return
    const under = tabs.getBoundingClientRect().bottom
    const top = panel.getBoundingClientRect().top
    if (top < under - 1) window.scrollBy({ top: top - under })
  }, [tab, wide])

  // Load the template behind the design. Layouts and stripes are drawn in
  // code, so editing them (dragging a stripe border) never waits on a fetch.
  const syncText = useMemo(() => baseTextSync(design), [design.base, design.ratio, design.stripes, design.bars]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (syncText) return
    let live = true
    setLoadFailed(false)
    loadBase(design).then(t => { if (live) setFetched({ base: design.base, text: t }) }).catch(() => { if (live) setLoadFailed(true) })
    return () => { live = false }
  }, [design.base, syncText]) // eslint-disable-line react-hooks/exhaustive-deps
  const baseText = syncText ?? (fetched?.base === design.base ? fetched.text : null)
  // A Codex flag that's a picture (a PNG, or an SVG too big to edit shape by shape): nothing to recolour.
  const picture = isPictureBase(baseText)
  useEffect(() => {
    if (picture) setNotice(t("This flag is a picture, not shapes, so its own colours can't change. Add symbols and emblems over it."))
  }, [picture, design.base]) // eslint-disable-line react-hooks/exhaustive-deps
  // A Codex flag's Wikimedia Commons file, for Export's credits.
  const [flagSource, setFlagSource] = useState<{ base: string; src: RemixSource | null } | null>(null)
  useEffect(() => {
    if (!isCodexBase(design.base) || flagSource?.base === design.base) return
    let live = true
    import("../data/codexRemix").then(m => m.resolveRemix(design.base)).then(src => { if (live) setFlagSource({ base: design.base, src }) }).catch(() => { /* no credit line */ })
    return () => { live = false }
  }, [design.base]) // eslint-disable-line react-hooks/exhaustive-deps
  const flagCredit = flagSource?.base === design.base && flagSource.src?.commons ? flagSource.src : null
  // Flags from the Codex in the corner: their files (for Export's credits), and their names in a shared link.
  const [cantonSources, setCantonSources] = useState<Record<string, RemixSource | null>>({})
  const codexCantons = [...new Set(design.overlays.flatMap(o => (o.kind === "canton" && o.canton && isCodexBase(o.canton.from) ? [o.canton.from] : [])))]
  const cantonKey = codexCantons.filter(b => !(b in cantonSources)).join()
  useEffect(() => {
    if (!cantonKey) return
    let live = true
    import("../data/codexRemix").then(m => Promise.all(cantonKey.split(",").map(b => m.resolveRemix(b).catch(() => null).then(src => [b, src] as const))))
      .then(got => { if (live) setCantonSources(s => ({ ...s, ...Object.fromEntries(got) })) }).catch(() => { /* no names or credits */ })
    return () => { live = false }
  }, [cantonKey])
  const cantonTitles = useMemo(() => Object.fromEntries(Object.entries(cantonSources).flatMap(([b, s]) =>
    (s?.file ? [[b, s.file.replace(/\.\w+$/, "").replace(/_/g, " ")]] : []))), [cantonSources])
  // Those that show on the flag, each once, with a Commons page to credit.
  const cantonCredits = codexCantons.filter(b => design.overlays.some(o => o.kind === "canton" && o.canton?.from === b && !o.hidden))
    .flatMap(b => (cantonSources[b]?.commons ? [cantonSources[b]!] : []))
  // The flag's own artwork as credited (and any flag from the Codex in its corner): its Commons file's name, author and licence (when we know them).
  const flagSources = [...(flagCredit ? [flagCredit] : []), ...cantonCredits.filter(c => c.commons !== flagCredit?.commons)]
  const flagArt = flagSources.flatMap(c => (c.licence ? [{ name: (c.file ?? "").replace(/\.\w+$/, "").replace(/_/g, " "), commons: c.commons!,
    author: c.author ?? "", licence: c.licence, ...(c.licenceUrl ? { licenceUrl: c.licenceUrl } : {}) }] : []))
  // The nation card credits what it shows: arms that couldn't load are left
  // off it, and so is artwork that needs no credit (public domain, CC0).
  const cardCredit = armsCreditLine([...flagArt.filter(c => needsCredit(c.licence)), ...usedArms.filter(a => !armsFailed.includes(a.code)), ...usedArt.filter(c => needsCredit(c.licence))])

  const composed = useMemo(() => (baseText ? composeBase(baseText, design.parts, design.ratio) : null), [baseText, design.parts, design.ratio])
  const flagH = composed?.h ?? Math.round(FLAG_W * 2 / 3)
  // React 19 re-sets innerHTML whenever the {__html} object is new, which
  // rebuilt the whole flag (and dropped the selection pulse) on every pointer
  // move. The markup objects only change when the markup does.
  const baseHtml = useMemo(() => (composed ? { __html: composed.svg } : undefined), [composed])

  // Emblem and coat of arms artwork loads on demand; re-render once it
  // arrives. A coat of arms' SVG can be big (Venezuela's is 1.3 MB): its PNG
  // shows meanwhile if it's slow, and a dashed box until either arrives.
  const [emblemTick, setEmblemTick] = useState(0)
  const [armsRetry, setArmsRetry] = useState(0)
  const emblemKey = design.overlays.map(o => o.emblem ?? o.arms ?? o.piece?.from ?? o.canton?.from ?? "").join()
  useEffect(() => {
    let live = true
    const bump = () => { if (live) setEmblemTick(t => t + 1) }
    ensureEmblems(design, bump).then(() => {
      if (!live) return
      setEmblemTick(t => t + 1)
      // A shared link's edits are checked again once the coat of arms' parts are known.
      setDesign(d => pruneArmsEdits(d))
      const failed = [...new Set(design.overlays.filter(o => o.kind === "arms" && o.arms && !armsReady(o.arms)).map(o => armsCode(o.arms!)))]
      // Say so once per coat of arms, not again at every later edit that retries it.
      if (failed.some(c => !armsFailedRef.current.includes(c))) setNotice(t("A coat of arms didn't load. Check your connection and try again."))
      armsFailedRef.current = failed
      setArmsFailed(prev => (prev.join() === failed.join() ? prev : failed))
    })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emblemKey, armsRetry])

  // Layers: the coats of arms whose parts are listed (the arrow on their row).
  // The parts' names load the first time one opens.
  const [openArms, setOpenArms] = useState<string[]>([])
  const [, setPartsTick] = useState(0)
  const [partsFailed, setPartsFailed] = useState(false)
  const anyOpen = openArms.length > 0
  useEffect(() => {
    if (!anyOpen || armsPartsLoaded()) return
    let live = true
    loadArmsParts().then(() => { if (live) setPartsTick(t => t + 1) }, () => { if (live) setPartsFailed(true) })
    return () => { live = false }
  }, [anyOpen, armsRetry])
  const toggleArmsOpen = (id: string) => setOpenArms(l => (l.includes(id) ? l.filter(x => x !== id) : [...l, id]))
  // Each overlay's artwork, in its own frame. `uid` keeps the editor's clips
  // and filters apart from the Layers previews' ("lp-…"). On the flag a coat
  // of arms is drawn at one size and scaled (see ARMS_UNIT), so resizing a big
  // one never rebuilds it; in a preview it's one picture of its edited SVG.
  const innerCache = useRef(new Map<string, { o: Overlay; tick: number; html: { __html: string } }>())
  const innerHtml = (o: Overlay, uid = o.id) => {
    const preview = uid !== o.id
    const key = preview ? `${uid}|${o.id}` : o.id
    const c = innerCache.current.get(key)
    const sized = preview || o.kind !== "arms"
    if (c && c.tick === emblemTick && c.o.kind === o.kind && (!sized || c.o.size === o.size) && c.o.color === o.color && c.o.outline === o.outline && c.o.emblem === o.emblem
      && c.o.arms === o.arms && c.o.src === o.src && c.o.ratio === o.ratio && c.o.edits === o.edits && c.o.pattern === o.pattern && c.o.piece === o.piece && c.o.canton === o.canton
      // A stretch is in the layer's transform; only an outline (or a canton's edge line) is drawn differently for it (as thick all round).
      && (!(o.outline || (o.kind === "canton" && o.color)) || (c.o.sw === o.sw && c.o.sh === o.sh))) return c.html
    // A piece or a flag in the corner whose flag hasn't loaded (or isn't the file it came from) holds its place as a dashed box.
    const body = o.kind !== "arms" ? overlayBody(o, uid) || (o.kind === "piece" || o.kind === "canton" ? armsPlaceholder(o) : "")
      : preview ? armsPreviewInner(o, uid) || armsPlaceholder(o) : armsUnitInner(o, uid)
    const html = { __html: body }
    innerCache.current.set(key, { o, tick: emblemTick, html })
    return html
  }

  // An outlined, stretched coat of arms on the flag, in parts (see armsTracedParts):
  // its drawing is kept while it's stretched, and only its filter is made again.
  const tracedCache = useRef(new Map<string, { key: string; body: { __html: string }; filter: { __html: string } }>())
  const tracedHtml = (o: Overlay) => {
    const p = armsTracedParts(o)
    if (!p) return null
    const key = `${emblemTick}|${o.arms}|${JSON.stringify(o.edits ?? null)}`
    let c = tracedCache.current.get(o.id)
    if (!c || c.key !== key) tracedCache.current.set(o.id, (c = { key, body: { __html: p.body() }, filter: { __html: p.filter } }))
    else if (c.filter.__html !== p.filter) c.filter = { __html: p.filter }
    return { fid: p.fid, body: c.body, filter: c.filter }
  }

  // Read back the colours the browser actually paints, so the colour strip
  // and "every part in this colour" work for any flag file. The strip is
  // ordered by how much of the flag each colour covers, so a crest's hundred
  // tiny shades never push the main stripes out of view, and near-identical
  // shades (#000000 and #010101) count as one colour. It only runs when the
  // flag or a symbol's colour changes, not while a symbol is dragged.
  const ovColours = design.overlays.map(o => o.color.toLowerCase()).filter(Boolean).join()
  // A piece lifted out of the flag in its own colours (the eagle), or a flag in the corner, keeps them on the strip.
  const pieceKey = design.overlays.map(o => (ownShapes(o) && !o.hidden ? `${o.id}:${o.canton?.from ?? ""}:${JSON.stringify((o.piece ?? o.canton)?.cols ?? {})}` : "")).filter(Boolean).join()
  useLayoutEffect(() => {
    const host = baseRef.current
    if (!host || !composed) return
    const f: (string | null)[] = []
    const s: (string | null)[] = []
    const area = new Map<string, number>()
    const add = (c: string | null, a: number) => { if (c) area.set(c, (area.get(c) ?? 0) + a) }
    const memo: FillMemo = new Map()
    const paints = (el: Element, root: Element) => {
      const cs = getComputedStyle(el)
      const sv = cs.strokeWidth && parseFloat(cs.strokeWidth) > 0 ? toHex(cs.stroke) : null
      const own = el.tagName === "use" ? targetFill(el, root, memo) : undefined
      const fv = own !== undefined ? own
        // An outline with no fill set anywhere: the default black never shows.
        : sv && toHex(cs.fill) === "#000000" && !fillSet(el, root) ? null
          : toHex(cs.fill)
      return { f: fv, s: sv }
    }
    host.querySelectorAll("[data-p]").forEach(el => {
      const i = Number(el.getAttribute("data-p"))
      const c = paints(el, host)
      f[i] = c.f
      s[i] = c.s
      // A hidden part shows no colour; a part drawn on under others counts the part you see.
      if (el.hasAttribute("data-h")) return
      const r = partRect(el)
      const a = r.width * r.height
      add(f[i], a)
      add(s[i], a * 0.3)
    })
    const q: PieceColours = new Map()
    ovRef.current?.querySelectorAll("[data-ov] [data-q]").forEach(el => {
      const id = el.closest("[data-ov]")?.getAttribute("data-ov") ?? ""
      const o = design.overlays.find(x => x.id === id)
      if (!ownShapes(o) || o!.hidden) return
      const c = paints(el, el.closest("svg") ?? el)
      let m = q.get(id)
      if (!m) q.set(id, (m = new Map()))
      m.set(Number(el.getAttribute("data-q")), c)
      const r = el.getBoundingClientRect(), a = r.width * r.height
      add(c.f, a)
      add(c.s, a * 0.3)
    })
    for (const c of ovColours ? ovColours.split(",") : []) add(c, 1)
    const ranked = [...area.entries()].filter(([, a]) => a > 0).sort((a, b) => b[1] - a[1])
    const group = new Map<string, string>()
    const reps: { hex: string; area: number }[] = []
    for (const [hex, a] of ranked) {
      const rep = reps.find(r => colorDistance(r.hex, hex) <= 24)
      if (rep) { rep.area += a; group.set(hex, rep.hex) } else { reps.push({ hex, area: a }); group.set(hex, hex) }
    }
    eff.current = { f, s, q, group }
    const next = reps.slice(0, 10).map(r => ({ hex: r.hex, count: Math.round(r.area) }))
    stripNow.current = next
    setStrip(prev => (prev.map(x => x.hex + x.count).join() === next.map(x => x.hex + x.count).join() ? prev : next))
  }, [composed, ovColours, pieceKey, emblemTick]) // eslint-disable-line react-hooks/exhaustive-deps

  // Pulse whatever is selected on the flag itself.
  useLayoutEffect(() => {
    const host = baseRef.current
    if (!host) return
    host.querySelectorAll(".fs-sel").forEach(el => el.classList.remove("fs-sel"))
    const boxes: { x: number; y: number; w: number; h: number }[] = []
    const svg = host.querySelector("svg")
    const a = svg?.getBoundingClientRect()
    for (const i of selPartIds(sel)) {
      const el = host.querySelector(`[data-p="${i}"]`)
      if (!el) continue
      el.classList.add("fs-sel")
      // A lasting dashed outline around each selected shape, in flag units.
      if (!a) continue
      const b = partRect(el), k = FLAG_W / Math.max(1, a.width)
      if (b.width > 0 && b.height > 0) boxes.push({ x: (b.left - a.left) * k, y: (b.top - a.top) * k, w: b.width * k, h: b.height * k })
    }
    setPartBoxes(prev => (JSON.stringify(prev) === JSON.stringify(boxes) ? prev : boxes))
    // A lifted-out piece's shapes in the picked colour, or the one shape of it picked.
    const ov = ovRef.current
    ov?.querySelectorAll("[data-q].fs-sel").forEach(el => el.classList.remove("fs-sel"))
    const pulsePiece = (id: string, i: number | string) => ov?.querySelectorAll(`[data-ov="${window.CSS.escape(id)}"] [data-q="${i}"]`).forEach(el => el.classList.add("fs-sel"))
    if (sel?.k === "color") {
      const on = new Set([...sel.f, ...sel.s])
      host.querySelectorAll("[data-p]").forEach(el => { if (on.has(Number(el.getAttribute("data-p")))) el.classList.add("fs-sel") })
      for (const key of sel.q ?? []) { const [id, i] = key.split("|"); pulsePiece(id, i) }
    }
    if (sel?.k === "ov" && sel.piece) pulsePiece(sel.id, sel.piece.i)
  }, [composed, sel])

  // Part of a coat of arms picked: that part pulses, like a piece of the
  // flag. Only when it's picked, not again at each new colour, which would
  // hide the colour just chosen.
  const pulsedPart = useRef("")
  useLayoutEffect(() => {
    const svg = ovRef.current
    if (!svg) return
    const key = sel?.k === "ov" && sel.part ? `${sel.id}|${sel.part}` : ""
    const fresh = key !== pulsedPart.current
    pulsedPart.current = key
    if (!fresh) return
    svg.querySelectorAll("[data-part].fs-sel").forEach(el => el.classList.remove("fs-sel"))
    if (sel?.k === "ov" && sel.part) svg.querySelectorAll(`[data-ov="${window.CSS.escape(sel.id)}"] [data-part="${window.CSS.escape(sel.part)}"]`).forEach(el => el.classList.add("fs-sel"))
  }, [sel, design.overlays, emblemTick])

  // ── Lifting part of a real flag out ──
  // A real flag's emblem (Albania's eagle) is its own artwork, not a symbol
  // laid on it. Once the flag is laid out, its shapes are sorted into groups
  // (src/utils/flagStudio.ts → liftGroups): a drag on one lifts it out into a
  // layer of its own and moves it, as one undo step; so does "Move the eagle"
  // in Edit. Measured again only when the flag's shape or its hidden or
  // lifted parts change, not at every colour.
  const [lift, setLift] = useState<{ key: string; groups: LiftGroup[]; n: number; shared: number[] } | null>(null)
  const liftKey = composed && baseText && canLift(design.base)
    ? `${design.base}|${flagH}|${Object.entries(design.parts).filter(([, p]) => p.h || p.x).map(([k, p]) => `${k}${p.h ? "h" : ""}${p.x ? "x" : ""}`).join()}` : ""
  const [liftRetry, setLiftRetry] = useState(0)
  useLayoutEffect(() => {
    if (!liftKey || !baseText) { setLift(l => (l ? null : l)); return }
    if (lift?.key === liftKey) return
    const got = baseRef.current ? liftParts(baseRef.current) : null
    // Not laid out yet (no size): measured again a moment later.
    if (!got) { const t = window.setTimeout(() => setLiftRetry(n => n + 1), 250); return () => window.clearTimeout(t) }
    setLift({ key: liftKey, groups: liftGroups(got.parts, got.W, got.H), n: partCount(baseText), shared: got.shared })
  }, [liftKey, composed, liftRetry]) // eslint-disable-line react-hooks/exhaustive-deps
  const liftOf = (i: number) => lift?.groups.find(g => g.ids.includes(i))
  const thingOf = (g: LiftGroup) => pieceThing({ from: design.base, ids: g.ids, e: g.emblem ? 1 : undefined })
  const liftLabel = (g: LiftGroup) => (g.emblem ? t("Move the {thing}", { thing: t(thingOf(g)) }) : g.ids.length === 1 ? t("Move this shape") : t("Move these shapes"))

  // Layers lists every piece of the flag itself with a small picture of it:
  // a copy of the piece, painted the way it shows (inherited colours set on
  // it), placed in the flag's own coordinates and framed on its box.
  const [partRows, setPartRows] = useState<PartRow[]>([])
  useLayoutEffect(() => {
    if (tab !== "layers") return
    const host = baseRef.current, root = host?.querySelector("svg")
    const M = root?.getScreenCTM()
    if (!host || !root || !M || !composed) { setPartRows([]); return }
    const inv = M.inverse()
    const names = partNames(design)
    const rows: PartRow[] = []
    host.querySelectorAll("[data-p]").forEach(el => {
      // A shape kept in <defs> is never painted itself, only through its copies (<use>), listed on their own.
      if (el.closest("defs, symbol, pattern, marker")) return
      const i = Number(el.getAttribute("data-p"))
      const r = partRect(el)
      const pts = [[r.left, r.top], [r.left + r.width, r.top], [r.left, r.top + r.height], [r.left + r.width, r.top + r.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(inv))
      const x0 = Math.min(...pts.map(q => q.x)), x1 = Math.max(...pts.map(q => q.x)), y0 = Math.min(...pts.map(q => q.y)), y1 = Math.max(...pts.map(q => q.y))
      const pad = Math.max(x1 - x0, y1 - y0, 1) * 0.06
      const pm = (el.parentElement as unknown as SVGGraphicsElement | null)?.getScreenCTM?.()
      const m = pm ? inv.multiply(pm) : new DOMMatrix()
      const copy = el.cloneNode(true) as SVGElement
      for (const a of ["id", "data-p", "data-h", "data-box"]) copy.removeAttribute(a)
      copy.classList.remove("fs-sel")
      const cs = getComputedStyle(el)
      for (const prop of ["fill", "stroke", "stroke-width", "fill-opacity", "stroke-opacity", "opacity"]) copy.style.setProperty(prop, cs.getPropertyValue(prop))
      copy.style.setProperty("visibility", "visible")
      const tag = el.tagName.toLowerCase()
      const id = (el.id || "").replace(/[-_]+/g, " ").trim()
      const label = names?.[i]
        ?? (tag === "text" && el.textContent?.trim() ? t("Text “{text}”", { text: el.textContent.trim().slice(0, 24) }) : null)
        ?? (/^[a-z][a-z ]{3,}$/i.test(id) && /[aeiou]/i.test(id) ? id[0].toUpperCase() + id.slice(1) : null)
        ?? `${t(TAG_NAMES[tag] ?? "Shape")} ${i + 1}`
      rows.push({
        i, name: label, hex: eff.current.f[i] ?? eff.current.s[i] ?? null, hidden: el.hasAttribute("data-h"),
        html: { __html: `<g transform="matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => +v.toFixed(5)).join(" ")})">${copy.outerHTML}</g>` },
        vb: [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].map(v => +v.toFixed(2)).join(" "),
      })
    })
    setPartRows(rows.reverse()) // top first, like the overlays
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, composed, wide])

  // My flags holds the flags saved with Save, newest first (src/utils/flagStudio.ts
  // → "Saving on this device"). The flag being edited is a draft until it's
  // saved: "new" (not in My flags), "saved", or "changed" since it was saved.
  const saveState: SaveState = useMemo(() => saveStateOf(design, saved), [design, saved])

  // A shared link (or a Codex flag) opened over a draft that was changed and
  // never saved: that draft stays on the device until the new flag is changed
  // or another flag is opened, and the notice offers it back.
  const keepDraft = useRef<Design | null>(opened && store.current && hasUnsavedWork(store.current, store.saved) ? store.current : null)

  useEffect(() => {
    const d = keepDraft.current
    if (d) {
      const kept = d.name.trim() || t("Your last flag")
      setNotice(started ? t("You opened “{name}”. “{kept}” isn't saved, so it's kept until you change this one.", { name: started.name, kept })
        : t("You opened a shared flag. “{kept}” isn't saved, so it's kept until you change this one.", { kept }), { label: t("Open it"), run: () => switchTo(d) })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const storageWarned = useRef(false)
  // The draft is kept as it's edited, lightly debounced so dragging doesn't
  // hammer storage, and flushed when the page is hidden or closed or the
  // studio is left, so the last change is never lost. It isn't in My flags.
  const pendingSave = useRef<(() => void) | null>(null)
  useEffect(() => {
    if (keepDraft.current && (design.edited || design.id === keepDraft.current.id)) keepDraft.current = null
    const current = keepDraft.current ?? design
    const save = () => {
      pendingSave.current = null
      if (!saveStore({ current, saved }) && !storageWarned.current) {
        storageWarned.current = true
        setNotice(t("Your device's storage is full, so changes aren't being kept. Delete a few flags in My flags, or use smaller pictures."))
      }
    }
    pendingSave.current = save
    const timer = window.setTimeout(save, 250)
    return () => window.clearTimeout(timer)
  }, [design, saved])
  useEffect(() => {
    const flush = () => pendingSave.current?.()
    const onHide = () => { if (document.visibilityState === "hidden") flush() }
    window.addEventListener("pagehide", flush)
    document.addEventListener("visibilitychange", onHide)
    return () => {
      window.removeEventListener("pagehide", flush)
      document.removeEventListener("visibilitychange", onHide)
      flush()
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), toast.action ? 6000 : 4000)
    return () => window.clearTimeout(t)
  }, [toast])

  // ── Editing ──────────────────────────────────────────────────────────────

  const commit = useCallback((next: Design) => {
    setPast(p => [...p.slice(-99), design])
    setFuture([])
    setDesign({ ...next, edited: true, updated: Date.now() })
    setShareUrl(null)
  }, [design])

  // Continuous edits (dragging, sliders) record one undo step, not hundreds,
  // and only once something changes: tapping a slider records nothing.
  const beginLive = () => {
    if (liveStarted.current) return
    liveStarted.current = true
    liveFrom.current = design
  }
  const live = (fn: (d: Design) => Design) => {
    // Outside a gesture (a screen reader nudging a slider) each change is a step.
    const from = liveStarted.current ? liveFrom.current : design
    if (from) {
      liveFrom.current = null
      setPast(p => [...p.slice(-99), from])
      setFuture([])
      setShareUrl(null)
    }
    setDesign(d => ({ ...fn(d), edited: true, updated: Date.now() }))
  }
  const endLive = () => { liveStarted.current = false; liveFrom.current = null }

  // Naming a flag (even an untouched template) is a change worth saving. A
  // typed name or motto stays when the nation is rolled again (src/utils/nationRoll.ts).
  const setWords = (patch: Pick<Design, "name"> | Pick<Design, "motto">) =>
    setDesign(d => ({ ...typedWords(d, patch as { name: string } | { motto: string }), edited: true, updated: Date.now() }))

  // The name, motto and nation facts aren't undo steps, so undo and redo carry them along.
  // A name the studio gave a mix ("Sweden + Poland"): undoing the mix takes it back too.
  const autoName = useRef<string | null>(null)
  const keepWords = useCallback((d: Design): Design => ({
    ...d, name: design.name, motto: design.motto, nation: design.nation,
    edited: d.edited || d.name !== design.name || (d.motto ?? "") !== (design.motto ?? "") || d.nation !== design.nation,
  }), [design])
  // A step back across Random lands on the flag before it, which keeps its own name.
  const undo = useCallback(() => {
    if (!past.length) return
    setFuture(f => [design, ...f])
    const prev = past[past.length - 1]
    setDesign(prev.id !== design.id || autoName.current === design.name ? prev : keepWords(prev))
    setPast(p => p.slice(0, -1))
  }, [past, design, keepWords])
  const redo = useCallback(() => {
    if (!future.length) return
    setPast(p => [...p, design])
    setDesign(future[0].id !== design.id ? future[0] : keepWords(future[0]))
    setFuture(f => f.slice(1))
  }, [future, design, keepWords])

  // Opening another flag (a template, Random, a flag from My flags) never
  // asks first: it's one undo step like any other, and Undo brings back the
  // flag before it exactly as it was, name, motto and nation included (see
  // undo: a step back to another flag takes that flag whole). Only leaving the
  // studio asks (see guard). `stay` keeps the phone on the tab it's on:
  // Templates stays put, so several can be tried in a row (the flag is pinned
  // above the list).
  const switchTo = (next: Design, stay = false) => {
    keepDraft.current = null
    setPast(p => [...p.slice(-99), design])
    setFuture([])
    setDesign(next)
    setSel(null)
    setMultiMode(false)
    setShareUrl(null)
    if (!wide && !stay) setTab("edit")
  }
  const pickTemplate = (next: Design) => {
    switchTo(next, true)
    if (!wide) setNotice(isLayoutName(next.name) ? t("That layout is on the flag.") : t("{name} is on the flag.", { name: templateTitle(next.name) }), { label: t("Edit this flag"), run: () => setTab("edit") })
  }

  // Random is one undo step like any other: Undo brings back the flag before it.
  const randomize = () => switchTo(randomDesign(EMBLEMS.map(e => e.code)))

  // ── Saving ──
  // Save puts the flag in My flags (private: this device, and the player's
  // account when they're signed in), or updates the copy there. "Save as a
  // new flag" keeps that copy as it was and saves this one beside it.
  const saveFlag = (asNew = false): boolean => {
    if (asNew ? saved.length >= MAX_SAVED : !roomToSave(design, saved)) {
      setNotice(t("My flags is full ({n} flags). Delete one there to save this flag.", { n: MAX_SAVED }))
      return false
    }
    const out = asNew ? saveAsNew(saved, design) : { saved: saveDesign(saved, design), design }
    pendingSave.current = null
    keepDraft.current = null
    if (!saveStore({ current: out.design, saved: out.saved })) {
      setNotice(t("Your device's storage is full, so this flag couldn't be saved. Delete a few flags in My flags, or use smaller pictures."))
      return false
    }
    setSaved(out.saved)
    if (asNew) {
      // Undo and redo carry on with the new flag, not the one it was saved from.
      const was = design.id, as = (d: Design) => (d.id === was ? { ...d, id: out.design.id, name: out.design.name } : d)
      setPast(p => p.map(as))
      setFuture(f => f.map(as))
      setDesign(out.design)
    }
    setNotice(asNew ? t("Saved as “{name}” in My flags.", { name: out.design.name }) : saveState === "changed" ? t("Changes saved in My flags.") : t("Saved in My flags. Only you can see it."))
    return true
  }

  // Leaving the studio (and only that) with changes that aren't in My flags
  // asks first: changes to the flag being edited, or to a flag opened over
  // since, which Undo could still bring back but leaving loses (never for an
  // untouched template or a random flag). `lost`: those flags, this one
  // first. `back`: asked because the phone's Back took the studio off its
  // history entry.
  type Ask = { lost: Design[]; go: () => void; back?: boolean }
  const [ask, setAsk] = useState<Ask | null>(null)
  const latest = useRef({ design, past, saved })
  latest.current = { design, past, saved }
  const lostWork = () => unsavedFlags(latest.current.design, latest.current.past, latest.current.saved)
  function guard(go: () => void) {
    const lost = lostWork()
    if (lost.length) setAsk({ lost, go })
    else go()
  }

  // The phone's and browser's Back come through the studio's own history
  // entry, laid over App's (src/App.tsx keeps one per screen): Back takes the
  // studio off it, and leaves, or asks first when there are unsaved changes.
  // Leaving any other way steps off it first (`exitTo`), so App's own step
  // back lands where it should. "Wave it" lays its entry over this one.
  const exitTo = useRef<(() => void) | null>(null)
  const goBackRef = useRef(onBack)
  goBackRef.current = onBack
  useEffect(() => {
    if (guardOff) { window.clearTimeout(guardOff); guardOff = 0 }
    // A tick later: App lays the screen's entry down in its effect, which runs after this one.
    const on = window.setTimeout(pushGuard, 0)
    const onPop = () => {
      if (window.history.state?.globalio === GUARD) return // a view over the studio closed (Wave it)
      const then = exitTo.current
      if (then) { exitTo.current = null; then(); return }
      const lost = lostWork()
      if (lost.length) setAsk({ lost, go: () => goBackRef.current(), back: true })
      else goBackRef.current()
    }
    window.addEventListener("popstate", onPop)
    return () => {
      window.clearTimeout(on)
      window.removeEventListener("popstate", onPop)
      // React's development double mount closes and reopens the studio at once, so this waits a tick.
      guardOff = window.setTimeout(() => { guardOff = 0; if (window.history.state?.globalio === GUARD) window.history.back() }, 0)
    }
  }, [])
  /** Leave the studio: off its own history entry first, then on. */
  const leaveThen = (fn: () => void) => {
    if (window.history.state?.globalio !== GUARD) { fn(); return }
    exitTo.current = fn
    window.history.back()
  }
  /** Leave for another screen (Back, Explore…), asking first when work would be lost. */
  const leaveTo = (fn: () => void) => guard(() => leaveThen(fn))
  const goBack = () => leaveTo(onBack)
  /** "Save and leave": every flag the question was about, into My flags at once. */
  const saveLost = (lost: Design[]): boolean => {
    const out = saveDesigns(saved, lost)
    if (!out) { setNotice(lost.length > 1 ? t("My flags is full ({n} flags). Delete one there to save these flags.", { n: MAX_SAVED }) : t("My flags is full ({n} flags). Delete one there to save this flag.", { n: MAX_SAVED })); return false }
    pendingSave.current = null
    keepDraft.current = null
    if (!saveStore({ current: design, saved: out })) {
      setNotice(t("Your device's storage is full, so this flag couldn't be saved. Delete a few flags in My flags, or use smaller pictures."))
      return false
    }
    setSaved(out)
    return true
  }
  const finishAsk = (choice: "save" | "discard" | "stay") => {
    const a = ask
    if (!a) return
    if (choice === "stay") { setAsk(null); if (a.back) pushGuard(); return }
    if (choice === "save" && !saveLost(a.lost)) return
    setAsk(null)
    a.go()
  }

  // Dragging around the custom colour picker fires many changes a second;
  // changes to the same target close together count as one undo step.
  const lastColor = useRef<{ key: string; at: number }>({ key: "", at: 0 })
  // `target`: what to recolour, when it isn't the selection (a part's own colour picker in Layers).
  const applyColor = (hex: string, target?: Sel) => paint(hex.toLowerCase(), target ?? sel, !target)
  const paint = (hex: string, sel: Sel, isSel: boolean) => {
    if (!sel) { setNotice(t("Tap part of the flag, or a colour in the strip, first.")); return }
    const key = sel.k === "part" ? `p${sel.i}${sel.prop}` : sel.k === "ov" ? `o${sel.id}|${sel.part ?? ""}|${sel.piece ? `${sel.piece.i}${sel.piece.prop}` : ""}|${sel.arms ? `${sel.arms.from.join()}|${sel.arms.own.join()}` : ""}`
      : sel.k === "multi" ? `m${sel.ov.join()}|${sel.p.join()}` : `c${sel.f.join()}|${sel.s.join()}|${sel.ov.join()}`
    const now = Date.now()
    const merge = key === lastColor.current.key && now - lastColor.current.at < 700
    lastColor.current = { key, at: now }
    const put = (next: Design) => (merge ? setDesign({ ...next, edited: true, updated: now }) : commit(next))
    if (sel.k === "part") {
      const prev = design.parts[sel.i] ?? {}
      put({ ...design, parts: { ...design.parts, [sel.i]: { ...prev, [sel.prop]: hex } } })
    } else if (sel.k === "ov" && (sel.part || sel.arms)) {
      // One part of a coat of arms, or one of its colours everywhere. A coat
      // of arms made one colour shows its own colours again, so the change shows.
      put({ ...design, overlays: design.overlays.map(o => (o.id !== sel.id || o.kind !== "arms" ? o
        : { ...(sel.part ? armsSetPartColour(o, sel.part, hex) : armsRecolourAll(o, sel.arms!, hex)), color: "" })) })
      if (sel.arms && isSel) setSel({ ...sel, arms: { ...sel.arms, hex } })
    } else if (sel.k === "ov" && sel.piece) {
      // One shape of a lifted-out piece. A piece made one colour shows its own colours again, so the change shows.
      // A flag in the corner keeps its edge line.
      const { i, prop } = sel.piece
      put({ ...design, overlays: design.overlays.map(o => (o.id === sel.id ? { ...pieceSetColour(o, i, prop, hex), color: o.kind === "canton" ? o.color : "" } : o)) })
    } else if (sel.k === "ov") {
      put({ ...design, overlays: design.overlays.map(o => (o.id === sel.id ? { ...o, color: hex } : o)) })
    } else if (sel.k === "multi") {
      // Each picked part takes the colour where it shows it: its fill, or an outline-only part's line.
      const parts = { ...design.parts }
      for (const i of sel.p) parts[i] = { ...parts[i], [eff.current.f[i] || !eff.current.s[i] ? "f" : "s"]: hex }
      put({ ...design, parts, overlays: design.overlays.map(o => (sel.ov.includes(o.id) ? { ...o, color: hex } : o)) })
    } else {
      const parts = { ...design.parts }
      for (const i of sel.f) parts[i] = { ...parts[i], f: hex }
      for (const i of sel.s) parts[i] = { ...parts[i], s: hex }
      const overlays = recolourPieces(design.overlays.map(o => (sel.ov.includes(o.id) ? { ...o, color: hex } : o)), (id, i, prop) => (sel.q?.includes(`${id}|${i}|${prop}`) ? hex : undefined))
      put({ ...design, parts, overlays })
      setSel({ ...sel, hex })
      // A locked colour changed by hand stays locked in its new colour.
      setLocks(l => (l.includes(sel.hex) ? [...l.filter(h => h !== sel.hex && h !== hex), hex] : l))
    }
  }

  /** Lifted-out pieces with their shapes' colours changed: `to` gives a shape's
   *  new fill or outline colour (by overlay, part and which), or undefined to keep it. */
  const recolourPieces = (overlays: Overlay[], to: (id: string, i: number, prop: "f" | "s") => string | undefined, q: PieceColours = eff.current.q) =>
    overlays.map(o => {
      const shapes = ownShapes(o) ? q.get(o.id) : undefined
      if (!shapes) return o
      let next = o
      for (const [i, c] of shapes) for (const prop of ["f", "s"] as const) {
        const hex = c[prop] ? to(o.id, i, prop) : undefined
        if (hex) next = pieceSetColour(next, i, prop, hex)
      }
      return next
    })

  // Tapping a colour in the strip selects every part and symbol in it, and
  // every shape of a lifted-out piece in it.
  const selectColor = (hex: string) => {
    const ids = (cs: (string | null)[]) => cs.flatMap((c, i) => (inGroup(c, hex) ? [i] : []))
    const q = [...eff.current.q].flatMap(([id, shapes]) => [...shapes].flatMap(([i, c]) => (["f", "s"] as const).filter(p => inGroup(c[p], hex)).map(p => `${id}|${i}|${p}`)))
    setSel({ k: "color", hex, f: ids(eff.current.f), s: ids(eff.current.s), ov: design.overlays.filter(o => inGroup(o.color.toLowerCase(), hex)).map(o => o.id), q })
    if (!wide) setTab("edit")
  }

  // What touches what, cheaply: every shape painted on the flag (and every
  // symbol on it) by its box on screen, in its strip colour. Two boxes that
  // meet stand in for two shapes sharing an edge.
  const paintedBoxes = () => {
    const host = baseRef.current
    const out: { r: { left: number; top: number; right: number; bottom: number }; hex: string; p?: number; ov?: string }[] = []
    if (!host) return out
    const rep = (c: string | null | undefined) => (c ? eff.current.group.get(c) ?? c : null)
    const box = (r: { left: number; top: number; width: number; height: number }) => ({ left: r.left, top: r.top, right: r.left + r.width, bottom: r.top + r.height })
    host.querySelectorAll("[data-p]").forEach(el => {
      if (el.hasAttribute("data-h") || el.closest("defs, symbol, pattern, marker")) return
      const p = Number(el.getAttribute("data-p")), r = partRect(el)
      if (r.width * r.height <= 0) return
      for (const c of [eff.current.f[p], eff.current.s[p]]) { const h = rep(c); if (h) out.push({ r: box(r), hex: h, p }) }
    })
    ovRef.current?.querySelectorAll("[data-ov]").forEach(el => {
      const id = el.getAttribute("data-ov") ?? "", h = rep(design.overlays.find(o => o.id === id)?.color.toLowerCase())
      const r = el.getBoundingClientRect()
      if (h && r.width * r.height > 0) out.push({ r: box(r), hex: h, ov: id })
      // A piece in its own colours, or a flag in the corner: each of its shapes.
      const shapes = eff.current.q.get(id)
      if ((!h || design.overlays.find(o => o.id === id)?.kind === "canton") && shapes) el.querySelectorAll("[data-q]").forEach(sh => {
        const c = shapes.get(Number(sh.getAttribute("data-q"))), sr = sh.getBoundingClientRect()
        if (!c || sr.width * sr.height <= 0) return
        for (const x of [c.f, c.s]) { const hx = rep(x); if (hx) out.push({ r: box(sr), hex: hx, ov: id }) }
      })
    })
    return out
  }
  const meets = (a: { left: number; top: number; right: number; bottom: number }, b: typeof a) =>
    a.left <= b.right + 1 && b.left <= a.right + 1 && a.top <= b.bottom + 1 && b.top <= a.bottom + 1
  /** Pairs of colours in `hexes` that touch somewhere on the flag. */
  const touchingPairs = (hexes: string[]): [number, number][] => {
    const at = new Map(hexes.map((h, i) => [h, i]))
    const boxes = paintedBoxes().filter(b => at.has(b.hex)).slice(0, 1500)
    const pairs = new Set<string>()
    for (let a = 0; a < boxes.length; a++) {
      for (let b = a + 1; b < boxes.length; b++) {
        const i = at.get(boxes[a].hex)!, j = at.get(boxes[b].hex)!
        if (i !== j && meets(boxes[a].r, boxes[b].r)) pairs.add(i < j ? `${i},${j}` : `${j},${i}`)
      }
    }
    return [...pairs].map(k => k.split(",").map(Number) as [number, number])
  }
  /** The colours touching whatever `mine` picks out (some parts, or a symbol), or the box
   *  `at` when it's given, not counting `own`. */
  const touchingColours = (mine: (b: ReturnType<typeof paintedBoxes>[number]) => boolean, own: string | null, at?: { left: number; top: number; right: number; bottom: number }) => {
    const all = paintedBoxes(), these = at ? [at] : all.filter(mine).map(b => b.r)
    return [...new Set(all.filter(b => !mine(b) && b.hex !== own && these.some(t => meets(t, b.r))).map(b => b.hex))]
  }
  /** The square on screen that any symbol of this size, at any turn, fits in. */
  const squareOn = (o: Overlay) => {
    const m = ovRef.current?.getScreenCTM()
    if (!m) return undefined
    const r = o.size / 2 * Math.max(...stretchOf(o))
    const pts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy]) => new DOMPoint(o.x + dx * r, o.y + dy * r).matrixTransform(m))
    return { left: Math.min(...pts.map(p => p.x)), top: Math.min(...pts.map(p => p.y)), right: Math.max(...pts.map(p => p.x)), bottom: Math.max(...pts.map(p => p.y)) }
  }

  // Shuffle: new colours from real flags, from different families, never
  // two near-twins or white on gold where they touch. Locked colours stay.
  const shuffleColors = () => {
    if (!strip.length) return
    const reps = strip.map(s => s.hex)
    if (reps.every(h => locks.includes(h))) { setNotice(t("Every colour is locked. Unlock one to shuffle the rest.")); return }
    const next = shuffleColours(reps, { locked: locks, touching: touchingPairs(reps) })
    const map = new Map(reps.flatMap((h, i) => (next[i] !== h ? [[h, next[i]] as [string, string]] : [])))
    const parts = { ...design.parts }
    const pick = (c: string | null) => (c ? map.get(eff.current.group.get(c) ?? c) : undefined)
    eff.current.f.forEach((c, i) => { const n = pick(c); if (n) parts[i] = { ...parts[i], f: n } })
    eff.current.s.forEach((c, i) => { const n = pick(c); if (n) parts[i] = { ...parts[i], s: n } })
    const shapes = eff.current.q
    const overlays = recolourPieces(design.overlays.map(o => ({ ...o, color: pick(o.color.toLowerCase()) ?? o.color })), (id, i, prop) => pick(shapes.get(id)?.get(i)?.[prop] ?? null))
    commit({ ...design, parts, overlays })
    setSel(null)
  }

  // ── Reroll this ──
  // One new pick for the selected piece, one undo step each tap: a colour
  // that stands out against what it touches, or another symbol of its kind.
  const repOf = (c: string | null | undefined) => (c ? eff.current.group.get(c.toLowerCase()) ?? c.toLowerCase() : null)
  const rerollColour = () => {
    if (sel?.k !== "part" && sel?.k !== "color") return
    const s = sel
    const own = repOf(s.k === "part" ? (s.prop === "f" ? eff.current.f[s.i] : eff.current.s[s.i]) : s.hex)
    const mine = s.k === "part"
      ? (b: ReturnType<typeof paintedBoxes>[number]) => b.p === s.i
      : (b: ReturnType<typeof paintedBoxes>[number]) => (b.p !== undefined && (s.f.includes(b.p) || s.s.includes(b.p))) || (b.ov !== undefined && s.ov.includes(b.ov))
    const hex = pickContrasting(own ?? "", touchingColours(mine, own))
    lastColor.current = { key: "", at: 0 } // its own undo step, never merged into a pick just before
    paint(hex, s, true)
    lastColor.current = { key: "", at: 0 }
  }
  const rerollOverlay = (o: Overlay) => {
    let next: Overlay
    if (o.kind === "image" || o.kind === "piece" || o.locked) return
    if (o.kind === "canton") {
      // Another country's flag in its place, in its own colours.
      const from = o.canton?.from
      const others = FLAGS.filter(f => countryBase(f.code) !== from)
      const f = others[Math.floor(Math.random() * others.length)]
      if (!f) return
      next = { ...o, canton: { from: countryBase(f.code) } }
    } else if (o.kind === "emblem") {
      const others = EMBLEMS.filter(e => e.code !== o.emblem)
      const e = others[Math.floor(Math.random() * others.length)]
      if (!e) return
      loadEmblem(e.code).catch(() => setNotice(t("That emblem didn't load. Check your connection and try again.")))
      next = { ...o, emblem: e.code }
    } else if (o.kind === "arms") {
      const others = (arms.list ?? []).filter(a => a.code !== armsCode(o.arms ?? ""))
      const a = others[Math.floor(Math.random() * others.length)]
      if (!a) { setNotice(t("The coats of arms are still loading. Try again in a moment.")); return }
      void loadArmsArt(a.code).catch(() => { /* the effect above says so */ })
      const { edits: _edits, ...rest } = o // its edits were for the other country's parts
      next = { ...rest, arms: a.code, ratio: a.ratio }
    } else if (o.kind === "pattern") {
      // Another arrangement at a count real flags use, in the same star and colour.
      next = { ...o, pattern: rerollPattern(cleanPattern(o.pattern)) }
    } else {
      const own = repOf(o.color)
      // Measured against its whole square, not the old shape: a new symbol can reach further.
      next = { ...o, kind: rerollKind(o.kind as SymbolKind), color: pickContrasting(o.color, touchingColours(b => b.ov === o.id, own, squareOn(o))) }
    }
    commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? next : x)) })
    setSel({ k: "ov", id: o.id })
  }

  // ── Flip and mirror ──
  const flipSel = (o: Overlay, axis: "x" | "y") =>
    commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? flipOverlay(x, axis) : x)) })
  /** A flipped copy on the other side of the flag, just above the original; the copy is selected. */
  const mirrorSel = (o: Overlay) => {
    const copy = mirrorOverlay(o)
    const list = [...design.overlays]
    list.splice(list.findIndex(x => x.id === o.id) + 1, 0, copy)
    commit({ ...design, overlays: list })
    setSel({ k: "ov", id: copy.id })
    if (Math.abs(o.x - FLAG_W / 2) < 20) setNotice(t("It's in the middle, so its mirror image lands on top of it. Drag one aside."))
  }

  // ── Mixing: this flag in another flag's colours ──
  // The flag's main colours (largest first) are repainted with the other
  // flag's; "Next mix" cycles the other pairings. Every mix is painted from
  // the flag as it was before mixing, so cycling never compounds.
  type Mix = {
    from: Design; main: string[]; plans: string[][]; step: number; name: string; label: string; donor?: string
    f: (string | null)[]; s: (string | null)[]; q: PieceColours; group: Map<string, string>; result: Design
  }
  const [mix, setMix] = useState<Mix | null>(null)
  const [tplMode, setTplMode] = useState<"start" | "mix">("start")

  // First visit: a small "Click me!" on Shuffle, gone at the first tap anywhere.
  const HINT_KEY = "globalio_fs_shuffle_hint"
  const [hint, setHint] = useState(() => { try { return !opened && !localStorage.getItem(HINT_KEY) } catch { return false } })
  useEffect(() => {
    if (!hint) return
    const done = () => { setHint(false); try { localStorage.setItem(HINT_KEY, "1") } catch { /* ignore */ } }
    window.addEventListener("pointerdown", done, { capture: true, once: true })
    window.addEventListener("keydown", done, { capture: true, once: true })
    return () => { window.removeEventListener("pointerdown", done, { capture: true }); window.removeEventListener("keydown", done, { capture: true }) }
  }, [hint])
  const mixing = !!mix && mix.result === design
  const countryOf = (base: string) => FLAGS.find(f => countryBase(f.code) === base)
  const mainColours = (): string[] => {
    const country = countryOf(design.base)
    const pal = country && !Object.keys(design.parts).length ? FLAG_PALETTES[country.code]?.map(([h]) => h) : undefined
    if (pal?.length) return pal
    const total = strip.reduce((a, c) => a + c.count, 0) || 1
    return strip.filter(c => c.count / total >= 0.02).slice(0, 6).map(c => c.hex)
  }
  const paintMix = (m: Omit<Mix, "result">): Design => {
    const plan = m.plans[m.step]
    const pick = (c: string | null) => (c ? mixColor(m.group.get(c) ?? c, m.main, plan) : undefined)
    const parts = { ...m.from.parts }
    m.f.forEach((c, i) => { const n = pick(c); if (n) parts[i] = { ...parts[i], f: n } })
    m.s.forEach((c, i) => { const n = pick(c); if (n) parts[i] = { ...parts[i], s: n } })
    const overlays = recolourPieces(m.from.overlays.map(o => ({ ...o, color: pick(o.color.toLowerCase()) ?? o.color })), (id, i, prop) => pick(m.q.get(id)?.get(i)?.[prop] ?? null), m.q)
    return { ...m.from, name: m.name, parts, overlays, edited: true, updated: Date.now() }
  }
  const startMix = (code: string) => {
    const donor = FLAGS.find(f => f.code === code)
    const pal = FLAG_PALETTES[code]?.map(([h]) => h) ?? []
    const main = mainColours()
    const plans = mixPlans(main, pal)
    if (!donor || !plans.length || !strip.length) { setNotice(t("Those are already this flag's colours. Try another flag.")); return }
    const own = countryOf(design.base)
    const baseName = mixing ? mix!.label.split(" + ")[0] : own ? nameOf(own) : design.name
    const label = `${baseName} + ${nameOf(donor)}`
    const plain = isTemplateName(design.name) || design.name.includes(" + ")
    const m = { from: mixing ? mix!.from : design, main: mixing ? mix!.main : main, plans: mixing ? mixPlans(mix!.main, pal) : plans, step: 0,
      name: plain ? label : design.name, label, f: mixing ? mix!.f : [...eff.current.f], s: mixing ? mix!.s : [...eff.current.s], q: mixing ? mix!.q : new Map(eff.current.q), group: mixing ? mix!.group : new Map(eff.current.group) }
    const result = paintMix(m)
    autoName.current = plain ? label : null
    // Like commit(), but keeps this exact object so the mix bar knows it's current.
    setPast(p => [...p.slice(-99), design])
    setFuture([])
    setDesign(result)
    setShareUrl(null)
    setMix({ ...m, result, donor: code })
    setSel(null)
    // Stay in the list, so the next country is one tap away.
  }
  const nextMix = () => {
    if (!mix || !mixing) return
    const m = { ...mix, step: (mix.step + 1) % mix.plans.length }
    const result = paintMix(m)
    setDesign(result)   // one undo step for the whole cycle: Undo goes back to before the mix
    setMix({ ...m, result })
  }

  // ── Ideas ──
  // A wall of riffs on the flag. It reads the colours as measured here (like
  // Shuffle and Mix), the locks, and what's under a point of a real flag's
  // artwork; a pick is one undo step that keeps the name and motto.
  const [ideas, setIdeas] = useState(false)
  const ideaContext = (): RiffContext | null => {
    if (!composed) return null
    const hexes = stripNow.current.map(c => c.hex)
    const colourAt = (x: number, y: number) => {
      const host = baseRef.current, m = ovRef.current?.getScreenCTM()
      if (!host || !m) return null
      const p = new DOMPoint(x, y).matrixTransform(m)
      if (p.x < 0 || p.y < 0 || p.x >= window.innerWidth || p.y >= window.innerHeight) return null
      const el = document.elementsFromPoint(p.x, p.y).find(e => host.contains(e) && e.hasAttribute("data-p"))
      const c = el ? eff.current.f[Number(el.getAttribute("data-p"))] ?? eff.current.s[Number(el.getAttribute("data-p"))] : null
      return c ? eff.current.group.get(c) ?? c : null
    }
    return { strip: hexes, areas: stripNow.current.map(c => c.count), fills: eff.current.f, strokes: eff.current.s, group: eff.current.group,
      locked: locks, touching: touchingPairs(hexes), h: flagH, colourAt, emblems: EMBLEMS.map(e => e.code), arms: arms.list?.map(a => ({ code: a.code, ratio: a.ratio })) }
  }
  const pickIdea = (next: Design) => {
    commit({ ...next, id: design.id, name: design.name, motto: design.motto })
    setSel(null)
    setMultiMode(false)
  }

  const addSymbol = (kind: SymbolKind) => {
    // The colour that stands out most from everything already on the flag.
    const candidates = ["#ffffff", "#fcd116", "#c8102e", "#0b3d91", "#000000", "#007a3d"]
    const color = strip.length
      ? candidates.map(c => ({ c, d: Math.min(...strip.map(x => colorDistance(c, x.hex))) })).sort((a, b) => b.d - a.d)[0].c
      : "#ffffff"
    let o: Overlay = {
      id: newId(), kind, x: FLAG_W / 2, y: flagH / 2,
      size: FULL_WIDTH_SYMBOLS.has(kind) ? FLAG_W : kind === "scroll" || kind === "waves" || kind === "mountains" ? Math.round(FLAG_W * 0.6)
        : Math.round(flagH * (kind === "square" ? 0.5 : SYMBOLS.find(x => x.kind === kind)?.group === "crest" ? 0.5 : 0.4)),
      rot: 0, color,
    }
    // Building a crest: pieces added after a shield fit around it. A crown
    // sits on top, a scroll underneath, a laurel around, a charge inside.
    const sh = [...design.overlays].reverse().find(x => SHIELDS.has(x.kind))
    if (sh && !SHIELDS.has(kind) && !FULL_WIDTH_SYMBOLS.has(kind)) {
      const sb = overlayBox(sh)
      const top = sh.y + sb.y, bottom = sh.y + sb.y + sb.h
      const contrast = (bg: string) => candidates.map(c => ({ c, d: colorDistance(c, bg) })).sort((a, b) => b.d - a.d)[0].c
      if (kind === "crown" || kind === "muralcrown") {
        const size = sb.w * 0.62
        const cb = symbolBox(kind, symbolOf(kind).d)
        o = { ...o, x: sh.x, size: Math.round(size), y: top - (cb.y + cb.h) * size / 2 + size * 0.06, color: o.color === sh.color ? contrast(sh.color) : o.color }
      } else if (kind === "scroll") {
        const size = sb.w * 1.35
        o = { ...o, x: sh.x, size: Math.round(size), y: bottom + size * 0.1 }
      } else if (kind === "laurel") {
        o = { ...o, x: sh.x, y: sh.y + sb.y + sb.h * 0.55, size: Math.round(Math.max(sb.w, sb.h) * 1.3) }
      } else {
        o = { ...o, x: sh.x, y: sh.y + sb.y + sb.h * 0.45, size: Math.round(Math.min(sb.w, sb.h) * 0.55), color: contrast(sh.color) }
      }
      o.y = Math.max(0, Math.min(flagH, o.y)) // a crown or scroll never lands off a short flag
    }
    const list = [...design.overlays]
    const at = sh && kind === "laurel" ? list.indexOf(sh) : list.length
    list.splice(at, 0, o) // a wreath goes behind the shield it wraps
    commit({ ...design, overlays: list })
    setSel({ k: "ov", id: o.id })
    if (!wide) setTab("edit")
  }

  // ── Star patterns ──
  // A new pattern lands where its real flag has it, sized like it: the ring
  // as big as the European flag's, the Southern Cross as Australia's, an arc
  // as Venezuela's, a line as Syria's. Rows fill the Canton layout's canton,
  // or the middle of any other flag.
  const addPattern = (kind: PatternKind) => {
    const info = patternInfo(kind)
    const pattern = cleanPattern({ kind, n: info.n, star: info.star })
    const candidates = ["#ffffff", "#fcd116", "#c8102e", "#0b3d91", "#000000", "#007a3d"]
    const color = strip.length
      ? candidates.map(c => ({ c, d: Math.min(...strip.map(x => colorDistance(c, x.hex))) })).sort((a, b) => b.d - a.d)[0].c
      : "#ffffff"
    const box = patternShape(pattern).box
    // The size (its longer side) that fits its stars in a w × h space.
    const fit = (w: number, h: number) => Math.min(w / (box.w / 2), h / (box.h / 2))
    let x = FLAG_W / 2, y = flagH / 2, size: number
    if (kind === "rows") {
      const canton = design.base === "layout:canton" ? { w: FLAG_W * 400 / 900, h: flagH / 2 } : null
      if (canton) { x = canton.w / 2; y = canton.h / 2 }
      // The US flag's stars fill 91% of its canton across and 90% down.
      size = canton ? fit(canton.w * 0.91, canton.h * 0.9) : fit(FLAG_W * 0.5, flagH * 0.5)
      x -= (box.x + box.w / 2) * size / 2
      y -= (box.y + box.h / 2) * size / 2
    } else if (kind === "line") size = fit(FLAG_W * 0.68, flagH * 0.6)
    else size = flagH * (kind === "ring" ? 0.78 : kind === "cross" ? 0.81 : 0.65)
    const o: Overlay = { id: newId(), kind: "pattern", pattern, x, y, size: Math.round(size), rot: 0, color }
    commit({ ...design, overlays: [...design.overlays, o] })
    setSel({ k: "ov", id: o.id })
    if (!wide) setTab("edit")
  }
  /** A pattern's count, star or rows changed: one undo step. A line grows
   *  with its stars, so each star keeps its size; the rest keep theirs. */
  const setPattern = (o: Overlay, patch: Partial<StarPattern>) => {
    const was = cleanPattern(o.pattern), next = cleanPattern({ ...was, ...patch })
    if (next.n === was.n && next.star === was.star && !!next.grid === !!was.grid) return
    const size = next.kind === "line" && next.n !== was.n
      ? Math.round(Math.max(20, Math.min(FLAG_W, o.size * patternShape(was).r / patternShape(next).r))) : o.size
    commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? { ...x, pattern: next, size } : x)) })
  }

  const fileRef = useRef<HTMLInputElement>(null)
  const addImage = async (file: File | undefined) => {
    if (!file) return
    try {
      const { src, ratio } = await prepareUpload(file)
      const h = flagH * 0.5
      const o: Overlay = { id: newId(), kind: "image", src, ratio, x: FLAG_W / 2, y: flagH / 2, size: Math.round(ratio > 1 ? h * ratio : h), rot: 0, color: "" }
      commit({ ...design, overlays: [...design.overlays, o] })
      setSel({ k: "ov", id: o.id })
      if (!wide) setTab("edit")
    } catch (e) {
      setNotice((e as Error).message === "type" ? t("That file isn't a picture. Try a PNG, JPG, WebP or SVG.")
        : (e as Error).message === "size" ? t("That picture is too big. Try one under 20 MB.") : t("That picture couldn't be read. Try a PNG or JPG."))
    }
  }

  const addEmblem = (code: string) => {
    const e = EMBLEMS.find(x => x.code === code)
    const h = flagH * 0.6
    const o: Overlay = {
      id: newId(), kind: "emblem", emblem: code, x: FLAG_W / 2, y: flagH / 2,
      size: Math.round(e && e.ratio > 1 ? h * e.ratio : h), rot: 0, color: "",
    }
    loadEmblem(code).catch(() => setNotice(t("That emblem didn't load. Check your connection and try again.")))
    commit({ ...design, overlays: [...design.overlays, o] })
    setSel({ k: "ov", id: o.id })
    if (!wide) setTab("edit")
  }

  // A country's coat of arms: stored by its code, sized like an emblem. Its
  // drawing starts loading now; a dashed box stands in until it arrives.
  const addArms = (a: ArmsEntry) => {
    const h = flagH * 0.6
    const o: Overlay = {
      id: newId(), kind: "arms", arms: a.code, ratio: a.ratio, x: FLAG_W / 2, y: flagH / 2,
      size: Math.round(a.ratio > 1 ? h * a.ratio : h), rot: 0, color: "",
    }
    void loadArmsArt(a.code).catch(() => { /* the effect above says so */ })
    commit({ ...design, overlays: [...design.overlays, o] })
    setSel({ k: "ov", id: o.id })
    if (!wide) setTab("edit")
  }

  // ── A flag in the corner ──
  // Symbols → "Put a flag in the corner": any country's flag, or one from the
  // Codex, as one layer in the upper corner by the pole (src/utils/flagStudio.ts
  // → "A flag in the corner"). Its file loads first, for its own shape; the
  // card says so meanwhile. Added on top, selected, like an emblem.
  const [cantonOpen, setCantonOpen] = useState(false)
  const [cantonSize, setCantonSize] = useState<CantonSize>("quarter")
  const [cantonAdding, setCantonAdding] = useState<string | null>(null)
  // The flag and its height as they are when the file arrives (an edit can land meanwhile).
  const cantonNow = useRef({ design, flagH, commit })
  cantonNow.current = { design, flagH, commit }
  const addCanton = async (base: string, name: string) => {
    if (cantonAdding) return
    setCantonAdding(base)
    try {
      const text = await loadBase({ base })
      const { design: d, flagH: fh, commit: put } = cantonNow.current
      const o = newCanton(base, fh, cantonSize, svgOwnRatio(text), newId(), isCodexBase(base) ? name : undefined)
      put({ ...d, overlays: [...d.overlays, o] })
      setSel({ k: "ov", id: o.id })
      if (!wide) setTab("edit")
    } catch {
      setNotice(t("That flag didn't load. Check your connection and try again."))
    } finally { setCantonAdding(null) }
  }
  /** Back in the upper corner by the pole, at a size: square to the flag, unstretched. One undo step. */
  const placeCanton = (o: Overlay, size: CantonSize) => {
    const { w, h } = cantonBox(size, flagH, cantonOwnRatio(o.canton?.from ?? "") ?? 1.5)
    commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? cantonAt(x, w, h) : x)) })
  }
  /** Which size a canton is now, when it's one of them, in the corner and square to the flag. */
  const cantonSizeOf = (o: Overlay): CantonSize | null => {
    if (o.rot || o.sw || o.sh) return null
    const own = cantonOwnRatio(o.canton?.from ?? "") ?? 1.5
    return CANTON_SIZES.find(s => {
      const { w, h } = cantonBox(s.id, flagH, own), b = overlaySize(o)
      return Math.abs(b.w - w) < 1.5 && Math.abs(b.h - h) < 1.5 && Math.abs(o.x - w / 2) < 1.5 && Math.abs(o.y - h / 2) < 1.5
    })?.id ?? null
  }
  /** The edge line on (in the colour that stands out most from the flag) or off. One undo step. */
  const toggleCantonLine = (o: Overlay) => {
    const candidates = ["#ffffff", "#fcd116", "#c8102e", "#0b3d91", "#000000", "#007a3d"]
    const color = o.color ? "" : strip.length
      ? candidates.map(c => ({ c, d: Math.min(...strip.map(x => colorDistance(c, x.hex))) })).sort((a, b) => b.d - a.d)[0].c : "#ffffff"
    commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? { ...x, color } : x)) })
  }
  /** Its flag's own colours again. One undo step. */
  const resetCantonColours = (o: Overlay) => {
    if (!o.canton?.cols) return
    const { cols: _cols, ...canton } = o.canton
    commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? { ...x, canton } : x)) })
    setSel({ k: "ov", id: o.id })
  }

  // The template's own shape, for the "Original" ratio.
  const originalRatio = useMemo(() => {
    if (design.base === "stripes" || design.base.startsWith("layout:")) return 1.5
    return baseText && !design.ratio ? svgOwnRatio(baseText) : fetched ? svgOwnRatio(fetched.text) : 1.5
  }, [baseText, fetched, design.base, design.ratio])

  const setRatio = (value?: number) => {
    if (sameRatio(value, design.ratio)) return
    const newH = Math.round(FLAG_W / (value ?? originalRatio))
    commit({ ...design, ratio: value, overlays: refitOverlays(design.overlays, flagH, newH) })
  }

  // ── Bars: a cross layout's thickness, and where a Nordic cross's upright is ──
  const barSpec = barsFor(design.base)
  const layoutH = Math.round(900 / (design.ratio ?? 1.5)) // as layoutSvg draws it, 900 wide
  const barW = design.bars?.w ?? barSpec?.drawn(layoutH) ?? 0
  const barX = design.bars?.x ?? crossXDrawn(layoutH)

  // ── Stripes ──
  const spec = design.base === "stripes" ? design.stripes ?? { dir: "h" as const, w: [1, 1, 1] } : null
  const setStripeCount = (n: number) => {
    if (!spec || n < 2 || n > 9 || n === spec.w.length) return
    const avg = spec.w.reduce((a, b) => a + b, 0) / spec.w.length
    const w = n < spec.w.length ? spec.w.slice(0, n) : [...spec.w, ...Array(n - spec.w.length).fill(avg)]
    const parts = Object.fromEntries(Object.entries(design.parts).filter(([k]) => Number(k) < n))
    commit({ ...design, stripes: { ...spec, w }, parts })
    setSel(null)
  }
  const stripeBorders = (sp: { dir: "h" | "v"; w: number[] }) => {
    const total = sp.w.reduce((a, b) => a + b, 0)
    const len = sp.dir === "h" ? flagH : FLAG_W
    let acc = 0
    return sp.w.slice(0, -1).map(w => { acc += w; return (acc / total) * len })
  }

  const selOverlay = sel?.k === "ov" ? design.overlays.find(o => o.id === sel.id) : undefined
  const selArms = selOverlay?.kind === "arms" ? selOverlay : undefined
  const selArmsColours = useMemo(() => (selArms ? armsColourList(selArms) : null),
    [selArms?.arms, selArms?.edits, emblemTick]) // eslint-disable-line react-hooks/exhaustive-deps
  const [allArmsColours, setAllArmsColours] = useState(false)
  const overlayName = (o: Overlay) =>
    o.kind === "canton" ? t("{flag} in the corner", { flag: cantonFlagName(o, cantonTitles) }) : o.kind === "piece" ? pieceName(o) : o.kind === "emblem" ? emblemName(o.emblem) : o.kind === "image" ? t("Your picture")
      : o.kind === "arms" ? armsName(armsByCode.get(armsCode(o.arms ?? ""))) ?? t("Coat of arms")
        : o.kind === "pattern" ? patternLabel(cleanPattern(o.pattern)) : t(symbolOf(o.kind).name)

  /** "Albania's eagle", or "Shapes from Turkey's flag" for plain bits of one. */
  function pieceName(o: Overlay): string {
    const p = o.piece
    const code = p?.from.replace(/^(real|flag):/, "") ?? ""
    const found = FLAGS.find(f => f.code.toLowerCase() === code)
    const country = found ? nameOf(found) : ""
    const s = /s$/i.test(country)
    if (p?.e) {
      const thing = t(pieceThing(p))
      return !country ? t("the {thing}", { thing }) : s ? t("{country}' {thing}", { country, thing }) : t("{country}'s {thing}", { country, thing })
    }
    const one = p?.ids.length === 1
    if (!country) return one ? t("Shape from the flag") : t("Shapes from the flag")
    return one ? (s ? t("Shape from {country}' flag", { country }) : t("Shape from {country}'s flag", { country }))
      : s ? t("Shapes from {country}' flag", { country }) : t("Shapes from {country}'s flag", { country })
  }

  const updateOverlay = (id: string, patch: Partial<Overlay>) =>
    live(d => ({ ...d, overlays: d.overlays.map(o => (o.id === id ? { ...o, ...patch } : o)) }))

  const removeOverlays = useCallback((ids: string[]) => {
    if (!ids.length) return
    commit({ ...design, overlays: design.overlays.filter(o => !ids.includes(o.id)) })
    setSel(null)
  }, [commit, design])
  const removeOverlay = useCallback((id: string) => removeOverlays([id]), [removeOverlays])

  /** Copies go on top, a little down and to the right; the copies are selected. */
  const duplicateOverlays = (ids: string[]) => {
    // A copy of a locked layer is a new layer, unlocked, so it can be moved.
    const copies = design.overlays.filter(o => ids.includes(o.id)).map(o => withLock({ ...o, id: newId(), x: Math.min(FLAG_W, o.x + 40), y: Math.min(flagH, o.y + 40) }, false))
    if (!copies.length) return
    commit({ ...design, overlays: [...design.overlays, ...copies] })
    setSel(copies.length === 1 ? { k: "ov", id: copies[0].id } : { k: "multi", ov: copies.map(c => c.id), p: [] })
  }
  const duplicateOverlay = (o: Overlay) => duplicateOverlays([o.id])

  /** Raise (1) or lower (-1) overlays one step, together, keeping their order among themselves. */
  const moveLayers = (ids: string[], dir: 1 | -1) => {
    const list = [...design.overlays]
    const on = new Set(ids)
    let moved = false
    const order = list.map((_, i) => i)
    if (dir === 1) order.reverse()
    for (const i of order) {
      const j = i + dir
      if (!on.has(list[i].id) || j < 0 || j >= list.length || on.has(list[j].id)) continue
      ;[list[i], list[j]] = [list[j], list[i]]
      moved = true
    }
    if (moved) commit({ ...design, overlays: list })
  }
  const moveOverlay = (id: string, dir: 1 | -1) => moveLayers([id], dir)
  /** Drag to reorder in Layers: put an overlay at `to` (0 = bottom). */
  const placeLayer = (id: string, to: number) => {
    const list = design.overlays.filter(o => o.id !== id)
    const o = design.overlays.find(x => x.id === id)
    if (!o || design.overlays.indexOf(o) === to) return
    list.splice(Math.max(0, Math.min(list.length, to)), 0, o)
    commit({ ...design, overlays: list })
  }

  /** Hide what's picked, or show it all again when it's all hidden already. */
  const toggleHidden = (ovIds: string[], partIds: number[]) => {
    const ovs = design.overlays.filter(o => ovIds.includes(o.id))
    const allHidden = ovs.every(o => o.hidden) && partIds.every(i => design.parts[i]?.h)
    const parts = { ...design.parts }
    for (const i of partIds) {
      const { h: _h, ...rest } = parts[i] ?? {}
      if (allHidden) { if (Object.keys(rest).length) parts[i] = rest; else delete parts[i] }
      else parts[i] = { ...rest, h: 1 }
    }
    commit({ ...design, parts, overlays: design.overlays.map(o => {
      if (!ovIds.includes(o.id)) return o
      if (allHidden) { const { hidden: _x, ...rest } = o; return rest }
      return { ...o, hidden: true }
    }) })
  }

  // ── Locking a layer ──
  // The padlock next to the eye (src/utils/flagStudio.ts → "Locking a layer"):
  // one undo step, like the eye. A layer locked while it's selected is let
  // go of on the flag; unlocking keeps whatever is selected.
  const toggleLayerLock = (id: string) => {
    const o = design.overlays.find(x => x.id === id)
    if (!o) return
    const on = !o.locked
    commit({ ...design, overlays: design.overlays.map(x => (x.id === id ? withLock(x, on) : x)) })
    if (on) setSel(s => letGo(s, id))
  }
  /** The flag's own artwork, all its parts at once: its pieces are let go of when it locks. */
  const toggleBaseLock = () => {
    const on = !design.baseLocked
    commit(withBaseLock(design, on))
    if (on) setSel(s => (s?.k === "part" ? null : s?.k === "multi" && s.p.length ? (s.ov.length ? { ...s, p: [] } : null) : s))
  }
  const isLocked = (id: string) => !!design.overlays.find(o => o.id === id)?.locked

  // ── A coat of arms' parts and colours ──
  const editArms = useCallback((id: string, fn: (o: Overlay) => Overlay) =>
    commit({ ...design, overlays: design.overlays.map(o => (o.id === id && o.kind === "arms" ? fn(o) : o)) }), [commit, design])
  /** Hide a part, or (`hide` unset) hide it or show it again. */
  const hideArmsPart = useCallback((id: string, part: string, hide?: boolean) =>
    editArms(id, o => armsHidePart(o, part, hide ?? !o.edits?.hidden?.includes(part))), [editArms])
  /** Select a part (the flag shows where it is), or the whole coat of arms again. */
  const pickArmsPart = (id: string, part: string) =>
    setSel(sel?.k === "ov" && sel.id === id && sel.part === part ? { k: "ov", id } : { k: "ov", id, part })

  /** Filled (undefined) or an outline this thick, for every picked overlay. */
  const setOutline = (ids: string[], value: number | undefined) =>
    live(d => ({ ...d, overlays: d.overlays.map(o => {
      if (!ids.includes(o.id)) return o
      if (value === undefined) { const { outline: _x, ...rest } = o; return rest }
      return { ...o, outline: value }
    }) }))

  // ── Pointer input ────────────────────────────────────────────────────────

  /** The flag's own shape painted at a screen point, under any symbols. */
  const partAt = (x: number, y: number) => {
    const host = baseRef.current
    return host ? document.elementsFromPoint(x, y).find(el => el.hasAttribute("data-p") && host.contains(el)) ?? null : null
  }
  const selectPart = (el: Element, x: number, y: number) => {
    if (design.baseLocked) return // locked in Layers: its pieces are picked there, not on the flag
    const host = baseRef.current
    const i = Number(el.getAttribute("data-p"))
    const f = eff.current.f[i], s = eff.current.s[i]
    let prop: "f" | "s" = f || !s ? "f" : "s"
    // A shape with a fill and an outline (the UK's white-edged red cross):
    // whichever is under the pointer, the outline being drawn on top. A <use>
    // can't recolour a fill its target sets itself (Nepal's border), so it
    // offers its outline.
    if (f && s) {
      if (el instanceof SVGGeometryElement) {
        const m = el.getScreenCTM()
        if (m && el.isPointInStroke(new DOMPoint(x, y).matrixTransform(m.inverse()))) prop = "s"
      } else if (host && el.tagName === "use" && targetFill(el, host) !== undefined) prop = "s"
    }
    if (multiMode) { setSel(toggleIn(sel, { p: i })); return }
    setSel({ k: "part", i, prop })
    // Layers stays open (the piece lights up in the list); elsewhere, Edit opens.
    if (!wide && tab !== "layers") setTab("edit")
  }
  const onBaseClick = (e: ReactMouseEvent) => {
    // The flag locked: a tap on it lands on nothing, like one beside it.
    if (design.baseLocked) { if (!multiMode) setSel(null); return }
    const t = lastTouch.current
    const p = t && e.timeStamp - t.t < 1000 && Math.hypot(t.x - e.clientX, t.y - e.clientY) < 60 ? t : { x: e.clientX, y: e.clientY }
    const el = partAt(p.x, p.y) ?? (e.target as Element).closest?.("[data-p]")
    if (el) selectPart(el, p.x, p.y)
  }

  const svgPoint = (e: ReactPointerEvent) => {
    const svg = ovRef.current
    const ctm = svg?.getScreenCTM()
    if (!svg || !ctm) return { x: 0, y: 0 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    return { x: p.x, y: p.y }
  }

  // Every overlay can be grabbed anywhere inside its box (at least a
  // fingertip across), not just on its painted pixels: a laurel wreath or an
  // outline is mostly gaps. The artwork sits above every box, so a piece you
  // touch directly always wins over a bigger box around it. A second finger
  // joining a pinch (see onFlagPointerDown) never starts a drag or selects
  // another symbol.
  const onOverlayDown = (e: ReactPointerEvent, o: Overlay, via: "paint" | "box") => {
    if (o.locked) return // never reached: a locked layer takes no pointer (see grabOrder)
    e.stopPropagation()
    if (pinch.current) return
    const picked = selOvIds(sel)
    const was = sel?.k === "ov" && sel.id === o.id
    const together = (sel?.k === "multi" || sel?.k === "color") && picked.includes(o.id)
    // Touching artwork selects it at once (unless it's one of several picked,
    // or Layers is picking several); a touch inside its box waits to see
    // whether it's a drag or a tap.
    if (via === "paint" && !together && !multiMode) {
      // With its parts listed in Layers, touching a coat of arms picks the part under the finger.
      const part = o.kind === "arms" && tab === "layers" && openArms.includes(o.id) ? (e.target as Element).closest?.("[data-part]")?.getAttribute("data-part") : null
      setSel(part ? { k: "ov", id: o.id, part } : { k: "ov", id: o.id })
    }
    const p = svgPoint(e)
    const ids = together ? picked : [o.id]
    // Picked with locked ones (a colour picked on the strip): those stay put.
    const group = design.overlays.filter(x => ids.includes(x.id) && canGrab(x)).map(x => ({ id: x.id, x: x.x, y: x.y }))
    drag.current = { mode: "move", id: o.id, group, px: p.x, py: p.y, via, was, started: false, sx: e.clientX, sy: e.clientY }
    ovRef.current?.setPointerCapture(e.pointerId)
  }
  // Part of a real flag that can be lifted out: a tap picks the shape under
  // the finger, as on the flag itself; a drag lifts it out and moves it.
  const onLiftDown = (e: ReactPointerEvent, g: LiftGroup) => {
    e.stopPropagation()
    if (pinch.current) return
    const p = svgPoint(e)
    drag.current = { mode: "lift", g, px: p.x, py: p.y, started: false, sx: e.clientX, sy: e.clientY }
    ovRef.current?.setPointerCapture(e.pointerId)
  }
  /** Lift a group out into a layer of its own (one undo step) and select it. */
  const liftOut = (g: LiftGroup) => {
    if (!lift || design.baseLocked) return
    const id = newId()
    commit(liftPieces(design, g, flagH, lift.n, id, lift.shared))
    setSel({ k: "ov", id })
    setNotice(g.emblem ? t("The {thing} is a layer of its own now. Drag it anywhere.", { thing: t(thingOf(g)) })
      : g.ids.length === 1 ? t("That shape is a layer of its own now. Drag it anywhere.") : t("Those shapes are a layer of its own now. Drag it anywhere."))
  }
  const onHandleDown = (e: ReactPointerEvent, o: Overlay, mode: "resize" | "rotate") => {
    e.stopPropagation()
    if (pinch.current) return
    const p = svgPoint(e)
    const at = { started: false, sx: e.clientX, sy: e.clientY }
    drag.current = mode === "resize"
      ? { mode, id: o.id, d0: Math.max(1, Math.hypot(p.x - o.x, p.y - o.y)), size0: o.size, ...at }
      : { mode, id: o.id, ...at }
    ovRef.current?.setPointerCapture(e.pointerId)
  }
  const onStretchDown = (e: ReactPointerEvent, o: Overlay, axis: "x" | "y", edge: number) => {
    e.stopPropagation()
    if (pinch.current) return
    const pt = svgPoint(e), p = toOverlayFrame(o, pt.x, pt.y)
    const [sw, sh] = stretchOf(o), b = naturalBox(o)
    drag.current = { mode: "stretch", id: o.id, axis, s0: axis === "x" ? sw : sh, edge, from: axis === "x" ? p.x : p.y, natural: axis === "x" ? b.w : b.h,
      started: false, sx: e.clientX, sy: e.clientY }
    ovRef.current?.setPointerCapture(e.pointerId)
  }
  const onBorderDown = (e: ReactPointerEvent, i: number) => {
    e.stopPropagation()
    if (pinch.current) return
    drag.current = { mode: "border", i, started: false, sx: e.clientX, sy: e.clientY }
    ovRef.current?.setPointerCapture(e.pointerId)
  }
  const onOverlayMove = (e: ReactPointerEvent) => {
    const d = drag.current
    if (!d || pinch.current) return
    const p = svgPoint(e)
    if (!d.started) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 3) return
      d.started = true
      beginLive()
      if (d.mode === "lift") {
        // Lifted out where it is, then moved from the point it was grabbed by: one undo step.
        if (!lift) return
        const id = newId(), g = d.g, n = lift.n, fh = flagH, shared = lift.shared
        live(x => liftPieces(x, g, fh, n, id, shared))
        const [bx, by, bw, bh] = g.box
        drag.current = { mode: "move", id, group: [{ id, x: Math.round(bx + bw / 2), y: Math.round(by + bh / 2) }], px: d.px, py: d.py, via: "box", started: true, sx: d.sx, sy: d.sy }
        setSel({ k: "ov", id })
        return
      }
      if (d.mode === "border") setSel(null)
      // Dragging something by its box selects it, the way touching it does.
      else if (d.mode === "move" && d.group.length === 1 && !selOvIds(sel).includes(d.id)) setSel({ k: "ov", id: d.id })
    }
    if (d.mode === "lift") return
    if (d.mode === "border") {
      if (!spec) return
      const total = spec.w.reduce((a, b) => a + b, 0)
      const len = spec.dir === "h" ? flagH : FLAG_W
      const at = (spec.dir === "h" ? p.y : p.x) / len * total
      const before = spec.w.slice(0, d.i).reduce((a, b) => a + b, 0)
      const pair = spec.w[d.i] + spec.w[d.i + 1]
      const min = total * 0.04
      const a = Math.max(min, Math.min(pair - min, at - before))
      const w = [...spec.w]
      w[d.i] = a
      w[d.i + 1] = pair - a
      live(x => ({ ...x, stripes: { ...spec, w } }))
      return
    }
    const o = design.overlays.find(x => x.id === d.id)
    if (!o) return
    if (d.mode === "resize") {
      updateOverlay(o.id, { size: Math.round(Math.max(10, Math.min(3000, d.size0 * Math.hypot(p.x - o.x, p.y - o.y) / d.d0))) })
      return
    }
    if (d.mode === "stretch") {
      const q = toOverlayFrame(o, p.x, p.y)
      // Square to the flag, it snaps to the flag's full width or height.
      const level = o.rot % 180 === 0
      const s = stretchFromDrag(d.s0, d.edge, d.from, d.axis === "x" ? q.x : q.y, level ? { natural: d.natural, full: d.axis === "x" ? FLAG_W : flagH } : {})
      const [sw, sh] = stretchOf(o)
      if (s !== (d.axis === "x" ? sw : sh)) live(x => ({ ...x, overlays: x.overlays.map(v => (v.id === o.id ? withStretch(v, d.axis === "x" ? s : sw, d.axis === "y" ? s : sh) : v)) }))
      return
    }
    if (d.mode === "rotate") {
      let a = Math.atan2(p.y - o.y, p.x - o.x) * 180 / Math.PI + 90
      a = ((Math.round(a) % 360) + 360) % 360
      const snap = Math.round(a / 45) * 45
      if (Math.abs(a - snap) < 5) a = snap % 360 // snap to 0, 45, 90…
      updateOverlay(o.id, { rot: a })
      return
    }
    const clampX = (v: number) => Math.max(0, Math.min(FLAG_W, v)), clampY = (v: number) => Math.max(0, Math.min(flagH, v))
    const dx = p.x - d.px, dy = p.y - d.py
    if (d.group.length !== 1) {
      // Several picked together move as one, each kept on the flag.
      const at = new Map(d.group.map(g => [g.id, g]))
      live(x => ({ ...x, overlays: x.overlays.map(o2 => { const g = at.get(o2.id); return g ? { ...o2, x: clampX(g.x + dx), y: clampY(g.y + dy) } : o2 }) }))
      return
    }
    let x = clampX(d.group[0].x + dx)
    let y = clampY(d.group[0].y + dy)
    // Snap to the centre lines, and to the middle of the hoist (where
    // emblems usually sit on a flag with a canton or triangle). A flag in the
    // corner snaps snug into any corner (a hair over the edge, never short of it).
    const SNAP = 14
    const mover = design.overlays.find(v => v.id === d.id)
    let cx: number | undefined, cy: number | undefined
    if (mover?.kind === "canton" && mover.rot % 90 === 0) {
      const e = overlayExtent(mover), side = mover.rot % 180 !== 0
      // A fingertip's pull (16 screen pixels), at least as strong as the centre lines'.
      const hw = (side ? e.h : e.w) / 2, hh = (side ? e.w : e.h) / 2, pull = Math.max(SNAP, 16 * upp)
      cx = [Math.floor(hw), Math.ceil(FLAG_W - hw)].find(v => Math.abs(x - v) < pull)
      cy = [Math.floor(hh), Math.ceil(flagH - hh)].find(v => Math.abs(y - v) < pull)
      if (cx !== undefined) x = cx
      if (cy !== undefined) y = cy
    }
    const gx = cx !== undefined ? undefined : [FLAG_W / 2, FLAG_W / 4].find(v => Math.abs(x - v) < SNAP)
    const gy = cy !== undefined ? undefined : Math.abs(y - flagH / 2) < SNAP ? flagH / 2 : undefined
    if (gx !== undefined) x = gx
    if (gy !== undefined) y = gy
    setGuides({ x: gx, y: gy })
    updateOverlay(d.id, { x, y })
  }
  const onOverlayUp = (e?: ReactPointerEvent) => {
    const d = drag.current
    if (d?.started) endLive()
    // A tap on a stripe border, without dragging it, picks the stripe there;
    // so does one on part of a real flag that could be lifted out.
    else if (e && (d?.mode === "border" || d?.mode === "lift")) {
      const el = partAt(e.clientX, e.clientY)
      if (el) selectPart(el, e.clientX, e.clientY)
    }
    else if (e && d?.mode === "move") tapOverlay(d.id, d.via, e.clientX, e.clientY, d.was)
    drag.current = null
    setGuides({})
  }
  // A tap (no drag) on an overlay. On its artwork it's already selected. Inside
  // its box it selects it too, unless the box covers most of the flag (a
  // full-width cross): then the tap goes to the flag underneath, so the field
  // can still be tapped. While Layers picks several, a tap adds or removes it.
  // A piece lifted out of a flag in its own colours, tapped again once it's
  // selected, picks the one shape under the finger (half the eagle) to recolour.
  const tapOverlay = (id: string, via: "paint" | "box", cx: number, cy: number, was = false) => {
    const o = design.overlays.find(x => x.id === id)
    if (!o) return
    const b = overlayBox(o)
    if (via === "box" && b.w * b.h > FLAG_W * flagH * 0.6 && !design.baseLocked) {
      const el = partAt(cx, cy)
      if (el) selectPart(el, cx, cy)
      return
    }
    if (multiMode) { setSel(toggleIn(sel, { ov: id })); return }
    if (ownShapes(o) && was) {
      const shape = document.elementsFromPoint(cx, cy).find(el => el.hasAttribute("data-q") && el.closest(`[data-ov="${window.CSS.escape(id)}"]`))
      const i = shape ? Number(shape.getAttribute("data-q")) : NaN
      const c = eff.current.q.get(id)?.get(i)
      if (c) { setSel({ k: "ov", id, piece: { i, prop: c.f || !c.s ? "f" : "s" } }); if (!wide) setTab("edit"); return }
    }
    if (!selOvIds(sel).includes(id)) setSel({ k: "ov", id })
  }

  // Pinch: watch every finger on the flag. With two down and a symbol
  // selected, the spread resizes it and the twist rotates it. Fingers are
  // counted on the way down (capture), before a symbol or handle under them
  // keeps the event to itself, so a pinch can start on the symbol.
  const fingerPoint = (x: number, y: number) => {
    const ctm = ovRef.current?.getScreenCTM()
    if (!ctm) return { x: 0, y: 0 }
    const q = new DOMPoint(x, y).matrixTransform(ctm.inverse())
    return { x: q.x, y: q.y }
  }
  // A finger (or the mouse) down on the flag, until it lifts anywhere: Layers
  // waits for it before scrolling a row picked by it into view.
  const gesture = useRef(false)
  useEffect(() => {
    const up = () => { gesture.current = false }
    window.addEventListener("pointerup", up, true)
    window.addEventListener("pointercancel", up, true)
    return () => { window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true) }
  }, [])
  const onFlagPointerDown = (e: ReactPointerEvent) => {
    gesture.current = true
    if (e.pointerType !== "touch") return
    lastTouch.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }
    touches.current.set(e.pointerId, fingerPoint(e.clientX, e.clientY))
    const o = selOverlay
    if (touches.current.size === 2 && o && canGrab(o)) {
      const [a, b] = [...touches.current.values()]
      if (drag.current?.started) endLive()
      drag.current = null
      pinch.current = { id: o.id, d0: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), a0: Math.atan2(b.y - a.y, b.x - a.x), size0: o.size, rot0: o.rot }
      beginLive()
    }
  }
  const onFlagPointerMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "touch" || !touches.current.has(e.pointerId)) return
    touches.current.set(e.pointerId, fingerPoint(e.clientX, e.clientY))
    const pc = pinch.current
    if (!pc || touches.current.size < 2) return
    const [a, b] = [...touches.current.values()]
    const size = Math.round(Math.max(10, Math.min(3000, pc.size0 * Math.hypot(b.x - a.x, b.y - a.y) / pc.d0)))
    const rot = ((Math.round(pc.rot0 + (Math.atan2(b.y - a.y, b.x - a.x) - pc.a0) * 180 / Math.PI) % 360) + 360) % 360
    updateOverlay(pc.id, { size, rot })
  }
  const onFlagPointerUp = (e: ReactPointerEvent) => {
    touches.current.delete(e.pointerId)
    if (pinch.current && touches.current.size < 2) { pinch.current = null; endLive() }
  }

  // Locked layers stay put (src/utils/flagStudio.ts → nudgeOverlays).
  const nudge = useCallback((ids: string[], dx: number, dy: number) => {
    const next = nudgeOverlays(design, ids, dx, dy, flagH)
    if (next !== design) commit(next)
  }, [commit, design, flagH])

  // Touching an overlay, a handle or a stripe border must never scroll or zoom
  // the page instead: iOS Safari ignores touch-action on shapes inside an SVG,
  // so the page's own touchstart is cancelled there (and for a pinch).
  const flagRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = flagRef.current
    if (!el) return
    const onStart = (e: TouchEvent) => {
      const t = e.target as Element | null
      if (t?.closest?.(".fs-hit, [data-ov], .fs-handle, .fs-border, .fs-grip-hit") || (e.touches.length > 1 && pinch.current)) e.preventDefault()
    }
    const onMove = (e: TouchEvent) => { if (drag.current?.started || pinch.current) e.preventDefault() }
    el.addEventListener("touchstart", onStart, { passive: false })
    el.addEventListener("touchmove", onMove, { passive: false })
    return () => { el.removeEventListener("touchstart", onStart); el.removeEventListener("touchmove", onMove) }
  }, [wide])

  // Keyboard: undo/redo, delete a symbol, Escape to deselect, Space to
  // shuffle and R for a random flag.
  const keyActions = useRef({ shuffle: () => {}, random: () => {} })
  keyActions.current = { shuffle: shuffleColors, random: randomize }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      // Escape always lets go of the selection, even from a slider or a box.
      if (e.key === "Escape") { setSel(null); if (t && t.tagName === "INPUT") t.blur(); return }
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return
      const mod = e.metaKey || e.ctrlKey
      if (!mod && !e.altKey && !e.shiftKey && (e.key === " " || e.key === "r" || e.key === "R")) {
        if (e.repeat) { e.preventDefault(); return }
        if (e.key === " ") {
          // A control reached with the keyboard keeps Space, the way it presses buttons.
          const control = t?.closest?.("button, a, summary, label, [role='button'], [role='radio'], [role='tab'], [role='checkbox'], [role='switch']") as HTMLElement | null
          if (control?.matches(":focus-visible")) return
          control?.blur() // a button just clicked would press itself again on the key's release
        }
        e.preventDefault()
        if (e.key === " ") keyActions.current.shuffle(); else keyActions.current.random()
        return
      }
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo() }
      else if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo() }
      // With part of a coat of arms selected, that part goes (the eye in Layers brings it back).
      else if ((e.key === "Delete" || e.key === "Backspace") && sel?.k === "ov" && sel.part) { e.preventDefault(); hideArmsPart(sel.id, sel.part, true) }
      // Delete and the arrows leave a locked layer where it is (its own Delete button still deletes it).
      else if ((e.key === "Delete" || e.key === "Backspace") && (sel?.k === "ov" || sel?.k === "multi") && unlockedIds(design.overlays, selOvIds(sel)).length) {
        e.preventDefault(); removeOverlays(unlockedIds(design.overlays, selOvIds(sel)))
      }
      else if (e.key.startsWith("Arrow") && (sel?.k === "ov" || sel?.k === "multi") && unlockedIds(design.overlays, selOvIds(sel)).length) {
        e.preventDefault()
        const step = e.shiftKey ? 25 : 5
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0
        nudge(selOvIds(sel), dx, dy)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [undo, redo, sel, removeOverlays, nudge, hideArmsPart, design.overlays])

  // ── Export & share ───────────────────────────────────────────────────────

  // An export waits for every emblem and coat of arms (a big SVG can take a moment on a phone).
  const [busy, setBusy] = useState<"png" | "svg" | "more" | "share" | null>(null)
  const exportPng = async () => {
    if (!baseText || busy) return
    setBusy("png")
    try {
      await ensureEmblems(design) // an emblem still loading would be left out
      const { svg, h } = composeFull(baseText, design)
      downloadBlob(await svgToPng(svg, exportSize, h), `${fileSlug(design.name)}.png`)
    } catch {
      setNotice(t("That export didn't work. Try a smaller size, or download the SVG instead."))
    } finally { setBusy(null) }
  }
  const exportSvg = async () => {
    if (!baseText || busy) return
    setBusy("svg")
    try {
      await ensureEmblems(design)
      const { svg } = composeFull(baseText, design)
      downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${fileSlug(design.name)}.svg`)
    } catch {
      setNotice(t("That export didn't work. Try again."))
    } finally { setBusy(null) }
  }
  // More sizes: a sticker, an emoji, wallpapers and a square post.
  const [moreFormat, setMoreFormat] = useState<FormatId>("sticker")
  const format = FLAG_FORMATS.find(f => f.id === moreFormat) ?? FLAG_FORMATS[0]
  const exportFormat = async () => {
    if (!baseText || busy) return
    setBusy("more")
    try {
      await ensureEmblems(design)
      const canvas = await renderFormat(baseText, design, format.id, strip.map(s => s.hex))
      downloadBlob(await canvasBlob(canvas), `${fileSlug(design.name)}-${format.file}.png`)
    } catch {
      setNotice(t("That download didn't work. Try again, or download the PNG instead."))
    } finally { setBusy(null) }
  }

  const designLink = () => `${window.location.origin}${import.meta.env.BASE_URL}?play=flagstudio&design=${encodeDesign(design)}`

  // The phone's own share sheet, with the flag as a picture where the browser
  // can share files, else its link. A browser lets a share open only just
  // after a tap, so the picture is made ahead: when Export opens on a phone,
  // and as a finger lands on the button.
  const canShareSheet = typeof navigator !== "undefined" && typeof navigator.share === "function"
  const sharePic = useRef<{ key: Design; file: Promise<File>; done?: File } | null>(null)
  const prepareSharePic = (): Promise<File> | null => {
    if (!baseText || !canShareSheet) return null
    const hit = sharePic.current
    if (hit?.key === design) return hit.file
    const d = design, text = baseText
    const entry = { key: d } as { key: Design; file: Promise<File>; done?: File }
    entry.file = (async () => {
      await ensureEmblems(d)
      const { svg, h } = composeFull(text, d)
      const file = new File([await svgToPng(svg, 1200, h)], `${fileSlug(d.name)}.png`, { type: "image/png" })
      entry.done = file
      return file
    })()
    entry.file.catch(() => { if (sharePic.current === entry) sharePic.current = null })
    sharePic.current = entry
    return entry.file
  }
  useEffect(() => {
    if (!canShareSheet || wide || tab !== "export" || !baseText) return
    const t = window.setTimeout(() => { prepareSharePic()?.catch(() => { /* made again on the tap */ }) }, 900)
    return () => window.clearTimeout(t)
  }, [design, baseText, tab, wide]) // eslint-disable-line react-hooks/exhaustive-deps
  const shareSheet = async () => {
    if (!baseText || !canShareSheet || busy) return
    const title = design.name.trim() || t("My flag")
    const text = t("{name}, made in Flag Studio", { name: title })
    let file = sharePic.current?.key === design ? sharePic.current.done : undefined
    if (!file) {
      setBusy("share")
      try { file = await prepareSharePic() ?? undefined } catch { file = undefined } finally { setBusy(null) }
    }
    try {
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title, text })
      else {
        const url = designLink()
        setShareUrl(url)
        await navigator.share({ title, text, url })
      }
    } catch (e) {
      const name = (e as Error)?.name
      if (name === "AbortError") return // closed the share sheet
      setNotice(name === "NotAllowedError" ? t("Your flag is ready. Tap Share again to send it.") : t("Sharing didn't work in this browser. Copy the link instead."))
    }
  }

  const share = async () => {
    const url = designLink()
    setShareUrl(url)
    try {
      await navigator.clipboard.writeText(url)
      setNotice(design.overlays.some(o => o.kind === "image")
        ? t("Link copied. Uploaded pictures stay on your device, so they aren't in the link.")
        : t("Link copied. Anyone who opens it sees your flag and can remix it."))
    } catch {
      setNotice(t("Copy the link below to share your flag."))
    }
  }

  // ── Today's design brief (src/utils/designBrief.ts) ──
  // Switched off for now (DESIGN_BRIEF_ENABLED, src/features.ts): the Edit tab
  // shows no brief and nothing below marks a day done.
  // The day's brief as the studio opened, so one left open past midnight
  // stays the one being worked on. Its checklist reads the flag as the Design
  // check does: the colour strip's colours, and every layer Layers lists.
  const brief = useMemo(() => briefFor(briefDate()), [])
  const [briefOpen, setBriefOpen] = useState(DESIGN_BRIEF_ENABLED && !!openBrief)
  const [briefsDone, setBriefsDone] = useState(readBriefsDone)
  // The blank layout "Start this brief" laid down, until it's changed.
  const briefStart = useRef<Design | null>(null)
  const briefMet = !DESIGN_BRIEF_ENABLED ? [] : checkBrief(brief, design, { colours: strip.map(s => s.hex), height: flagH, layers: eff.current.f.length + design.overlays.length })
  const briefMeets = DESIGN_BRIEF_ENABLED && !!composed && briefMet.every(Boolean)
  const briefDone = briefsDone.includes(brief.date)
  // It counts once a change made here meets every rule: not a draft that
  // happened to meet it already, nor the blank start as it was laid down.
  const briefCounts = briefMeets && past.length > 0 && design !== briefStart.current
  useEffect(() => {
    if (!briefCounts || briefDone) return
    // A moment's wait: the colour strip is measured just after the flag is drawn.
    const t = window.setTimeout(() => setBriefsDone(markBriefDone(brief.date)), 600)
    return () => window.clearTimeout(t)
  }, [briefCounts, briefDone, brief.date])
  const briefComplete = briefMeets && (briefDone || briefCounts)
  const briefShare = useMemo(() => (briefComplete ? briefShareText(brief, designLink()) : ""), [briefComplete, design]) // eslint-disable-line react-hooks/exhaustive-deps
  // One undo step, like a template: nothing asks first.
  const startBrief = () => {
    const d = briefStartDesign(brief)
    briefStart.current = d
    switchTo(d)
    const what = startName(brief)
    setNotice(t("{what} is on the flag. Undo brings your last one back.", { what: `${what.charAt(0).toUpperCase()}${what.slice(1)}` }))
  }

  // Nation card: a live preview (debounced) and a full-size download.
  const [cardPreview, setCardPreview] = useState<string | null>(null)
  const exportVisible = wide || tab === "export"
  useEffect(() => {
    if (!baseText || !exportVisible) return
    let live = true
    const t = window.setTimeout(() => {
      ensureEmblems(design).then(() => nationCard(baseText, design, cardCredit)).then(c => { if (live) setCardPreview(c.toDataURL("image/jpeg", 0.8)) }).catch(() => {})
    }, 500)
    return () => { live = false; window.clearTimeout(t) }
  }, [baseText, design, exportVisible, cardCredit])
  // Roll a nation: a made-up country for the flag, in one tap (src/utils/nationRoll.ts).
  // Its colours line reads the flag's colours largest first; colours that cover
  // about as much (a tricolour's bands) in the order they're drawn: hoist to fly, top to bottom.
  const nationColours = (): string[] => {
    const country = countryOf(design.base)
    if (country && !Object.keys(design.parts).length && FLAG_PALETTES[country.code]?.length) return mainColours()
    const total = strip.reduce((a, c) => a + c.count, 0) || 1
    const { f, group } = eff.current
    const drawnAt = (hex: string) => { const i = f.findIndex(c => !!c && (group.get(c) ?? c) === hex); return i < 0 ? Infinity : i }
    return strip.filter(c => c.count / total >= 0.02).map(c => ({ hex: c.hex, share: Math.round((c.count / total) * 25), at: drawnAt(c.hex) }))
      .sort((a, b) => b.share - a.share || a.at - b.at).slice(0, 6).map(c => c.hex)
  }
  const nationSigns = () => flagSigns(design, nationColours())
  // Like the name and motto, a roll only changes words, so it isn't an undo
  // step (undo and redo carry it along). Words the player typed stay when they roll again.
  const rollNation = () => {
    const next = rollInto(design, nationSigns(), newSeed())
    if (rolledNothing(next)) { setNotice(t("You've written every word yourself. Clear a box to roll it again.")); return }
    setDesign({ ...next, edited: true, updated: Date.now() })
  }
  const setFact = (f: FactField, value: string) => setDesign(d => ({ ...typedFact(d, f, value), edited: true, updated: Date.now() }))
  // A rolled colours line follows the flag: repaint it, add a star, and the
  // line is made again from the same roll. Not while a mix is on the flag:
  // the mix bar knows its result by the design object itself.
  const signsKey = strip.length ? JSON.stringify(nationSigns()) : ""
  useEffect(() => {
    if (!signsKey || mixing) return
    const signs = JSON.parse(signsKey) as FlagSigns
    setDesign(d => followFlag(d, signs))
  }, [signsKey, mixing])
  const downloadCard = async () => {
    if (!baseText) return
    try {
      await ensureEmblems(design)
      // The card credits any coat of arms on the flag, so it waits for their credits.
      const list = hasArms ? await loadArmsList() : []
      const credit = armsCreditLine([
        ...flagArt.filter(c => needsCredit(c.licence)),
        ...design.overlays.flatMap(o => (o.kind === "arms" && o.arms && !o.hidden && armsReady(o.arms) ? list.filter(a => a.code === armsCode(o.arms!)) : [])),
        ...usedArt.filter(c => needsCredit(c.licence)),
      ])
      downloadBlob(await canvasBlob(await nationCard(baseText, design, credit)), `${fileSlug(design.name)}-card.png`)
    } catch { setNotice(t("The nation card didn't download. Try again.")) }
  }
  const [waving, setWaving] = useState(false)
  // Post to Explore: shown where public profiles are (src/accounts.ts).
  const exploreOn = !!onExplore && profilesVisible()
  const [posting, setPosting] = useState(false)

  // ── Render pieces ────────────────────────────────────────────────────────

  const selectedHex =
    sel?.k === "part" ? (sel.prop === "f" ? eff.current.f[sel.i] : eff.current.s[sel.i]) ?? null
      : sel?.k === "color" ? sel.hex
        : sel?.k === "ov" && sel.arms ? sel.arms.hex
          : sel?.k === "ov" && sel.piece ? eff.current.q.get(sel.id)?.get(sel.piece.i)?.[sel.piece.prop] ?? null
          : sel?.k === "ov" && sel.part && selOverlay ? armsPartColour(selOverlay, sel.part)
            : selOverlay?.color ? selOverlay.color.toLowerCase() : null

  const nameInput = (
    <input
      id="fs-name" aria-label={t("Flag name")} value={design.name} maxLength={60}
      onChange={e => setWords({ name: e.target.value })}
      className="fs-name"
      style={{ fontFamily: FONT.display, fontSize: 20, fontWeight: 700, color: T.text }}
    />
  )
  const undoRedo = (
    <>
      <IconBtn label={t("Undo")} onClick={undo} disabled={!past.length}><Undo2 size={18} /></IconBtn>
      <IconBtn label={t("Redo")} onClick={redo} disabled={!future.length}><Redo2 size={18} /></IconBtn>
    </>
  )
  const randomShuffle = (
    <>
      <IconBtn label={t("Random flag")} onClick={randomize} text={t("Random")} keys={wide ? "R" : undefined}><Dices size={16} /></IconBtn>
      <span style={{ position: "relative", display: "inline-flex" }}>
        <IconBtn label={locks.length ? t("Shuffle the colours that aren't locked") : t("Shuffle colours")} onClick={shuffleColors} disabled={!strip.length} text={t("Shuffle")}
          keys={wide ? "Space" : undefined}><Shuffle size={16} /></IconBtn>
        {hint && <span className="fs-hint" aria-hidden="true">{t("Click me!")}</span>}
      </span>
      <IconBtn label={t("Ideas: eight variations on your flag")} onClick={() => setIdeas(true)} disabled={!composed} text={t("Ideas")}><LayoutGrid size={16} /></IconBtn>
    </>
  )
  const ideasWall = ideas && (
    <Suspense fallback={<div className="fs-loading" role="status" style={{ position: "fixed", zIndex: 80, background: T.bg }}>{t("Finding ideas…")}</div>}>
      <FlagStudioVariations design={design} baseText={baseText} context={ideaContext} canUndo={past.length > 0}
        onPick={pickIdea} onUndo={undo} onClose={() => setIdeas(false)} />
    </Suspense>
  )
  const eyebrow = <span className="fs-eyebrow" style={{ color: T.muted, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>{t("Flag Studio")}</span>

  // Save: the flag into My flags (private), or its changes; "Saved" once it's there as it is.
  const saveText = saveState === "saved" ? t("Saved") : saveState === "changed" ? t("Save changes") : t("Save")
  const statusText = saveState === "saved" ? t("Saved in My flags") : saveState === "changed" ? t("Unsaved changes") : t("Not saved")
  const saveButton = (short: boolean) => (
    <button className={`fs-btn fs-save${saveState === "saved" ? " done" : ""}`} onClick={() => saveFlag()} disabled={saveState === "saved"}
      aria-label={saveState === "saved" ? t("Saved in My flags") : saveState === "changed" ? t("Save changes to My flags") : t("Save to My flags")}
      title={saveState === "saved" ? t("Saved in My flags") : t("Save to My flags: on this device, and your account if you're signed in")}>
      {saveState === "saved" ? <Check size={16} /> : <Save size={16} />}<span>{short && saveState === "changed" ? t("Save") : saveText}</span>
    </button>
  )
  const status = (
    <span className={`fs-status${saveState === "changed" || (saveState === "new" && design.edited) ? " warn" : ""}`} role="status">{statusText}</span>
  )

  const header = (
    <header ref={headRef} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: `1px solid ${T.line}`, background: T.surface, flexWrap: "wrap" }}>
      <BackButton onClick={goBack} />
      <div style={{ flex: "1 1 180px", minWidth: 0, display: "grid" }}>
        <span style={{ display: "flex", alignItems: "baseline", gap: 8, minWidth: 0 }}>{eyebrow}{status}</span>
        {nameInput}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {undoRedo}
        {saveButton(false)}
        {randomShuffle}
        <IconBtn label={t("Copy share link")} onClick={share} text={t("Share")}><Link2 size={16} /></IconBtn>
      </div>
    </header>
  )
  // Phone: the name, undo/redo and Save stay pinned at the top; Random and
  // Shuffle scroll away under them.
  const phoneBar = (
    <div className="fs-bar" ref={barRef}>
      <BackButton onClick={goBack} />
      <label htmlFor="fs-name" style={{ flex: 1, minWidth: 0, display: "grid" }}>{nameInput}{status}</label>
      {undoRedo}
      {saveButton(true)}
    </div>
  )
  const phoneTools = <div className="fs-tools">{eyebrow}<span className="fs-spacer" style={{ flex: 1 }} />{randomShuffle}</div>

  const stripEl = (
    <div className="fs-strip" role="group" aria-label={t("Colours in this flag")}>
      <span className="fs-label">{t("In this flag")}</span>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {strip.map(c => {
          const locked = locks.includes(c.hex)
          return (
            // The padlock under each colour keeps it when Shuffle runs: its own
            // fingertip-sized button, so a tap on the colour still selects it.
            <div key={c.hex} className="fs-chipcol">
              <button className={`fs-chip${sel?.k === "color" && sel.hex === c.hex ? " on" : ""}`}
                title={t("Every part in {hex}", { hex: c.hex.toUpperCase() })} aria-label={t("Select every part in {hex}", { hex: c.hex })}
                style={{ background: c.hex }} onClick={() => selectColor(c.hex)} />
              <button className={`fs-lock${locked ? " on" : ""}`} aria-pressed={locked} onClick={() => toggleLock(c.hex)}
                aria-label={t("Lock colour {hex} so Shuffle keeps it", { hex: c.hex.toUpperCase() })} title={locked ? t("Colour locked: Shuffle keeps it. Tap to unlock") : t("Lock colour: Shuffle keeps it")}>
                <span>{locked ? <Lock size={12} strokeWidth={2.5} /> : <LockOpen size={12} />}</span>
              </button>
            </div>
          )
        })}
      </div>
      <span className="fs-strip-note" style={{ color: T.muted, fontSize: 12 }}>{t("Tap a colour to change it everywhere. Lock a colour to keep it when you shuffle.")}</span>
    </div>
  )

  // A coat of arms' own colour strip, like the flag's: tap a colour, then pick
  // its new one, and it changes everywhere in the coat of arms.
  const ARMS_CHIPS = 12
  const armsStrip = (o: Overlay) => {
    const list = selArmsColours, state = armsSvgState(o.arms ?? "")
    const chips = list && (allArmsColours ? list : list.slice(0, ARMS_CHIPS))
    const on = sel?.k === "ov" ? sel.arms?.hex : undefined
    return (
      <div className="fs-astrip" role="group" aria-label={t("Colours in this coat of arms")}>
        <span className="fs-label">{t("In this coat of arms")}</span>
        {list && chips ? (
          <>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {chips.map(c => (
                <button key={c.hex} className={`fs-chip${on === c.hex ? " on" : ""}`} style={{ background: c.hex }}
                  title={t("Every {hex} in the coat of arms", { hex: c.hex.toUpperCase() })} aria-label={t("Change {hex} everywhere in the coat of arms", { hex: c.hex })} aria-pressed={on === c.hex}
                  onClick={() => setSel(on === c.hex ? { k: "ov", id: o.id } : { k: "ov", id: o.id, arms: c })} />
              ))}
              {list.length > ARMS_CHIPS && (
                <button className="fs-mini" onClick={() => setAllArmsColours(a => !a)}>{allArmsColours ? t("Fewer") : t("{n} more", { n: list.length - ARMS_CHIPS })}</button>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ color: T.muted, fontSize: 12, flex: "1 1 160px" }}>{t("Tap a colour, then pick a new one below. It changes everywhere in the coat of arms.")}</span>
              {o.edits?.recolor && (
                <button className="fs-mini" onClick={() => { editArms(o.id, armsResetColours); setSel({ k: "ov", id: o.id }) }}>
                  <RefreshCw size={12} /> {t("Reset colours")}
                </button>
              )}
            </div>
          </>
        ) : state === "failed" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ color: T.muted, fontSize: 12 }}>{t("Its colours didn't load. Check your connection.")}</span>
            <button className="fs-mini" onClick={() => setArmsRetry(n => n + 1)}><RefreshCw size={12} /> {t("Try again")}</button>
          </div>
        ) : <span role="status" style={{ color: T.muted, fontSize: 12 }}>{t("Loading its colours…")}</span>}
      </div>
    )
  }

  // Flag units per screen pixel, so handles stay finger-sized at any zoom.
  const upp = FLAG_W / Math.max(200, ovRef.current?.getBoundingClientRect().width || 760)
  const picked = new Set(selOvIds(sel))
  const partSel = sel?.k === "ov" ? sel.part : undefined
  // A part or a colour of a coat of arms picked: the whole layer doesn't pulse.
  const armsFocus = sel?.k === "ov" && !!(sel.part || sel.arms)
  const shown = design.overlays.filter(o => !o.hidden)
  // Boxes to grab by: picked ones on top of the others, all under the artwork.
  // Locked layers have none, and their artwork takes no pointer: a touch goes through.
  const hitOrder = grabOrder(design.overlays, picked)
  // The flag locked: its stripe borders and liftable artwork can't be dragged either.
  const borders = spec && !design.baseLocked ? stripeBorders(spec) : []
  // With Layers open, a small padlock marks each locked layer on the flag (and the flag, when it's locked).
  const layersOpen = tab === "layers"
  const lockBadge = (key: string, x: number, y: number) => {
    const r = 11 * upp
    const cx = Math.max(r, Math.min(FLAG_W - r, x)), cy = Math.max(r, Math.min(flagH - r, y))
    return (
      <g key={key} className="fs-lockbadge" aria-hidden="true">
        <circle cx={cx} cy={cy} r={r} />
        <Lock x={cx - 7 * upp} y={cy - 7 * upp} size={14 * upp} strokeWidth={2.25} />
      </g>
    )
  }

  const stage = (
    // On a phone the stage sticks under the top bar whatever the tab (CSS: .fs-phone .fs-stage), so a
    // template, a layer or a colour picked further down shows on the flag at once.
    <div className="fs-stage" ref={stageRef}>
      <div className="fs-table" onClick={e => { if (e.target === e.currentTarget && !multiMode) setSel(null) }}>
        <div className="fs-flag" ref={flagRef} style={{ aspectRatio: `${FLAG_W} / ${flagH}`, ["--r" as string]: (FLAG_W / flagH).toFixed(4), touchAction: (selOverlay && canGrab(selOverlay)) || sel?.k === "multi" ? "none" : undefined }}
          onPointerDownCapture={onFlagPointerDown} onPointerMove={onFlagPointerMove} onPointerUp={onFlagPointerUp} onPointerCancel={onFlagPointerUp}>
          {composed ? (
            <>
              <div ref={baseRef} className={`fs-base${design.baseLocked ? " locked" : ""}`} onClick={onBaseClick} dangerouslySetInnerHTML={baseHtml} />
              <svg
                ref={ovRef} className="fs-ov" viewBox={`0 0 ${FLAG_W} ${flagH}`}
                onPointerMove={onOverlayMove} onPointerUp={onOverlayUp} onPointerCancel={() => onOverlayUp()}
              >
                {/* Parts of a real flag that can be lifted out (the eagle): grabbed anywhere in their box, smallest on top, under every layer. */}
                {!multiMode && !design.baseLocked && [...(lift?.groups ?? [])].sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3]).map(g => {
                  const [x, y, w, h] = g.box, min = 44 * upp, bw = Math.max(w, min), bh = Math.max(h, min)
                  return <rect key={`l${g.ids[0]}`} className="fs-hit fs-lift" data-lift={g.ids[0]} x={x + w / 2 - bw / 2} y={y + h / 2 - bh / 2} width={bw} height={bh}
                    fill="rgba(0,0,0,0)" onPointerDown={e => onLiftDown(e, g)} />
                })}
                {/* Stripe borders: a band 28 screen pixels across to drag; its grip, on top of everything, is a fingertip wide. */}
                {borders.map((pos, i) => (spec!.dir === "h"
                  ? <rect key={`b${i}`} className="fs-border h" x={0} y={pos - 14 * upp} width={FLAG_W} height={28 * upp} fill="rgba(0,0,0,0)" onPointerDown={e => onBorderDown(e, i)} />
                  : <rect key={`b${i}`} className="fs-border v" x={pos - 14 * upp} y={0} width={28 * upp} height={flagH} fill="rgba(0,0,0,0)" onPointerDown={e => onBorderDown(e, i)} />
                ))}
                {hitOrder.map(o => {
                  const b = overlayBox(o), min = 44 * upp
                  const w = Math.max(b.w, min), h = Math.max(b.h, min)
                  return (
                    <rect key={`h${o.id}`} className="fs-hit" data-hit={o.id} transform={`translate(${o.x} ${o.y}) rotate(${o.rot})`}
                      x={b.x + b.w / 2 - w / 2} y={b.y + b.h / 2 - h / 2} width={w} height={h} fill="rgba(0,0,0,0)"
                      onPointerDown={e => onOverlayDown(e, o, "box")} />
                  )
                })}
                {shown.map(o => (o.kind === "arms" ? (
                  // Drawn at one size and scaled: resizing never rebuilds it.
                  <g key={o.id} data-ov={o.id} transform={overlayTransform(o, false)} className={[picked.has(o.id) && !armsFocus ? "fs-sel" : "", o.locked ? "fs-locked" : ""].filter(Boolean).join(" ") || undefined}
                    onPointerDown={o.locked ? undefined : e => onOverlayDown(e, o, "paint")}>
                    {armsReady(o.arms ?? "") ? (() => {
                      const t = o.outline && isStretched(o) ? tracedHtml(o) : null
                      if (!t) return <g transform={`scale(${+(o.size / ARMS_UNIT).toFixed(5)})`} dangerouslySetInnerHTML={innerHtml(o)} />
                      // Outlined and stretched: laid out as traced() does, so a stretch only redraws the filter.
                      const [sw, sh] = stretchOf(o)
                      return (
                        <g transform={`scale(${+(o.size / ARMS_UNIT).toFixed(5)}) scale(${+(1 / sw).toFixed(4)} ${+(1 / sh).toFixed(4)})`}>
                          <g dangerouslySetInnerHTML={t.filter} />
                          <g filter={`url(#${t.fid})`}><g transform={`scale(${sw} ${sh})`} dangerouslySetInnerHTML={t.body} /></g>
                        </g>
                      )
                    })() : <g dangerouslySetInnerHTML={{ __html: armsPlaceholder(o) }} />}
                  </g>
                ) : (
                  <g key={o.id} data-ov={o.id} transform={overlayTransform(o, false)} className={[picked.has(o.id) ? "fs-sel" : "", o.locked ? "fs-locked" : ""].filter(Boolean).join(" ") || undefined}
                    onPointerDown={o.locked ? undefined : e => onOverlayDown(e, o, "paint")} dangerouslySetInnerHTML={innerHtml(o)} />
                )))}
                {borders.map((pos, i) => (spec!.dir === "h" ? (
                  <g key={`g${i}`} className="fs-border-grip h" onPointerDown={e => onBorderDown(e, i)}>
                    <rect className="fs-grip-hit" x={FLAG_W - 48 * upp} y={pos - 22 * upp} width={48 * upp} height={44 * upp} fill="rgba(0,0,0,0)" />
                    <rect className="fs-grip" x={FLAG_W - 40 * upp} y={pos - 6 * upp} width={32 * upp} height={12 * upp} rx={6 * upp} />
                  </g>
                ) : (
                  <g key={`g${i}`} className="fs-border-grip v" onPointerDown={e => onBorderDown(e, i)}>
                    <rect className="fs-grip-hit" x={pos - 22 * upp} y={flagH - 48 * upp} width={44 * upp} height={48 * upp} fill="rgba(0,0,0,0)" />
                    <rect className="fs-grip" x={pos - 6 * upp} y={flagH - 40 * upp} width={12 * upp} height={32 * upp} rx={6 * upp} />
                  </g>
                )))}
                {guides.x !== undefined && <line className="fs-guide" x1={guides.x} x2={guides.x} y1={0} y2={flagH} />}
                {guides.y !== undefined && <line className="fs-guide" x1={0} x2={FLAG_W} y1={guides.y} y2={guides.y} />}
                {partBoxes.map((b, i) => (
                  <rect key={`pb${i}`} className="fs-box" x={Math.max(1, b.x)} y={Math.max(1, b.y)}
                    width={Math.min(FLAG_W - 2, b.w)} height={Math.min(flagH - 2, b.h)} />
                ))}
                {/* Several picked (or a hidden or locked one selected): a dashed box each, no handles.
                    A locked one's is ink dashes on a light line, so it shows on a dark field as on a light one. */}
                {design.overlays.filter(o => picked.has(o.id) && (sel?.k !== "ov" || !canGrab(o))).map(o => {
                  const b = overlayBox(o), at = `translate(${o.x} ${o.y}) rotate(${o.rot})`
                  return o.locked && !o.hidden ? (
                    <g key={`sb${o.id}`} transform={at}>
                      <rect className="fs-box under" x={b.x} y={b.y} width={b.w} height={b.h} />
                      <rect className="fs-box locked" x={b.x} y={b.y} width={b.w} height={b.h} />
                    </g>
                  ) : <rect key={`sb${o.id}`} className={`fs-box${!canGrab(o) ? " hidden" : ""}`} transform={at} x={b.x} y={b.y} width={b.w} height={b.h} />
                })}
                {/* Part of a coat of arms picked in Layers: where it is, from its box in the file. */}
                {partSel && selOverlay && !selOverlay.hidden && (() => {
                  const o = selOverlay, r = armsPartRect(o, partSel)
                  if (!r) return null
                  // A hidden part's place is only dashed, so it never reads as a white frame drawn there.
                  const off = !!o.edits?.hidden?.includes(partSel)
                  return (
                    <g key="partbox" className="fs-pbox" transform={`translate(${o.x} ${o.y}) rotate(${o.rot})${overlayFlip(o)}${overlayStretch(o)}`}>
                      {!off && <rect className="fs-box under" x={r.x} y={r.y} width={r.w} height={r.h} />}
                      <rect className={`fs-box${off ? " hidden" : ""}`} x={r.x} y={r.y} width={r.w} height={r.h} />
                    </g>
                  )
                })()}
                {selOverlay && canGrab(selOverlay) && (() => {
                  const o = selOverlay
                  // A small symbol's handles sit around a box two fingertips across, so they never cover
                  // it, and a handle halfway along each side is a fingertip clear of the corners'.
                  const b0 = overlayBox(o), min = 88 * upp
                  const bw = Math.max(b0.w, min), bh = Math.max(b0.h, min)
                  const b = { x: b0.x + b0.w / 2 - bw / 2, y: b0.y + b0.h / 2 - bh / 2, w: bw, h: bh }
                  const r = 9 * upp, hit = 22 * upp
                  const x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h, cx = b.x + b.w / 2, cy = b.y + b.h / 2
                  // Side handles stretch it (left and right: wider; top and bottom: taller).
                  const lift = 54 * upp // the turn handle stands a fingertip clear of the top one
                  const side = (axis: "x" | "y", at: number, edge: number, label: string) => {
                    const hx = axis === "x" ? at : cx, hy = axis === "y" ? at : cy
                    return (
                      <g key={`${axis}${at}`} className={`fs-handle stretch ${axis}`} role="button" aria-label={label} onPointerDown={e => onStretchDown(e, o, axis, edge)}>
                        <circle cx={hx} cy={hy} r={hit} fill="rgba(0,0,0,0)" />
                        <rect x={hx - (axis === "x" ? r * 0.6 : r * 1.5)} y={hy - (axis === "x" ? r * 1.5 : r * 0.6)} width={axis === "x" ? r * 1.2 : r * 3} height={axis === "x" ? r * 3 : r * 1.2}
                          rx={r * 0.6} className="fs-knob" />
                      </g>
                    )
                  }
                  return (
                    <g transform={`translate(${o.x} ${o.y}) rotate(${o.rot})`}>
                      <rect className="fs-box" x={x0} y={y0} width={b.w} height={b.h} />
                      <line className="fs-box" x1={cx} y1={y0} x2={cx} y2={y0 - lift} />
                      {side("x", x0, b0.x, t("Make {name} wider or narrower", { name: overlayName(o) }))}
                      {side("x", x1, b0.x + b0.w, t("Make {name} wider or narrower", { name: overlayName(o) }))}
                      {side("y", y0, b0.y, t("Make {name} taller or shorter", { name: overlayName(o) }))}
                      {side("y", y1, b0.y + b0.h, t("Make {name} taller or shorter", { name: overlayName(o) }))}
                      <g className="fs-handle" role="button" aria-label={t("Rotate {name}", { name: overlayName(o) })} onPointerDown={e => onHandleDown(e, o, "rotate")}>
                        <circle cx={cx} cy={y0 - lift} r={hit} fill="rgba(0,0,0,0)" />
                        <circle cx={cx} cy={y0 - lift} r={r} className="fs-knob round" />
                      </g>
                      <g className="fs-handle del" role="button" aria-label={t("Delete {name}", { name: overlayName(o) })}
                        onPointerDown={e => { e.stopPropagation(); if (!pinch.current) removeOverlay(o.id) }}>
                        <circle cx={x0} cy={y0} r={hit} fill="rgba(0,0,0,0)" />
                        <circle cx={x0} cy={y0} r={r * 1.25} className="fs-del" />
                        <path d={`M${x0 - r * 0.5} ${y0 - r * 0.5}L${x0 + r * 0.5} ${y0 + r * 0.5}M${x0 + r * 0.5} ${y0 - r * 0.5}L${x0 - r * 0.5} ${y0 + r * 0.5}`} className="fs-del-x" />
                      </g>
                      <g className="fs-handle resize" role="button" aria-label={t("Resize {name}", { name: overlayName(o) })} onPointerDown={e => onHandleDown(e, o, "resize")}>
                        <circle cx={x1} cy={y1} r={hit} fill="rgba(0,0,0,0)" />
                        <rect x={x1 - r} y={y1 - r} width={2 * r} height={2 * r} rx={2 * upp} className="fs-knob" />
                      </g>
                    </g>
                  )
                })()}
                {layersOpen && design.baseLocked && lockBadge("lkbase", 16 * upp, 16 * upp)}
                {layersOpen && shown.filter(o => o.locked).map(o => {
                  // At its box's top right corner, turned with it; the padlock itself stays upright.
                  const b = overlayBox(o), a = o.rot * Math.PI / 180, cx = b.x + b.w, cy = b.y
                  return lockBadge(`lk${o.id}`, o.x + cx * Math.cos(a) - cy * Math.sin(a), o.y + cx * Math.sin(a) + cy * Math.cos(a))
                })}
              </svg>
            </>
          ) : (
            <div className="fs-loading">{loadFailed ? t("This flag didn't load. Check your connection, or pick another template.") : t("Loading flag…")}</div>
          )}
        </div>
      </div>
      {mixing && (
        <div className="fs-mixbar" role="status">
          <span style={{ minWidth: 0 }}><b>{mix!.label}</b> <span style={{ color: T.muted }}>{t("· mix {n} of {total}", { n: mix!.step + 1, total: mix!.plans.length })}</span></span>
          {mix!.plans.length > 1 && <IconBtn label={t("Next mix")} onClick={nextMix} text={t("Next mix")}><RefreshCw size={15} /></IconBtn>}
          <IconBtn label={t("Close")} onClick={() => setMix(null)}><X size={15} /></IconBtn>
        </div>
      )}
      {wide && !picture && stripEl}
      {toast && (
        <div className="fs-notice" role="status">
          <span>{toast.text}</span>
          {toast.action && <button className="fs-notice-btn" onClick={() => { toast.action!.run(); setToast(null) }}>{toast.action.label}</button>}
        </div>
      )}
    </div>
  )

  // Several picked: what they are, and the one colour they share (if they do).
  const multiOvs = sel?.k === "multi" ? design.overlays.filter(o => sel.ov.includes(o.id)) : []
  const multiParts = sel?.k === "multi" ? sel.p : []
  const multiHex = (() => {
    if (sel?.k !== "multi") return null
    const hexes = new Set([...multiOvs.map(o => o.color.toLowerCase() || "own"), ...multiParts.map(i => eff.current.f[i] ?? eff.current.s[i] ?? "none")])
    const [only] = [...hexes]
    return hexes.size === 1 && /^#/.test(only) ? only : null
  })()
  const shownHex = sel?.k === "multi" ? multiHex : selectedHex
  // A picked part of a real flag that can be lifted out (half of Albania's eagle).
  const selGroup = sel?.k === "part" ? liftOf(sel.i) : undefined
  const isArt = (o: Overlay) => o.kind === "emblem" || o.kind === "image" || o.kind === "arms" || o.kind === "piece"

  // Filled or outline, for one overlay or several. Pictures and coats of arms
  // are outlined by tracing their edge, so say what that does.
  const outlineCtl = (all: Overlay[]) => {
    // A flag in the corner has its edge line instead.
    const os = all.filter(o => o.kind !== "canton")
    if (!os.length) return null
    const ids = os.map(o => o.id)
    const on = os.every(o => o.outline)
    const value = Math.round(os.find(o => o.outline)?.outline ?? (os.every(isArt) ? OUTLINE_ART_DEFAULT : OUTLINE_DEFAULT))
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <div className="fs-seg" role="radiogroup" aria-label={t("Filled or outline")}>
          <button role="radio" aria-checked={!on} className={!on ? "on" : ""} onClick={() => on && setOutline(ids, undefined)}>{t("Filled")}</button>
          <button role="radio" aria-checked={on} className={on ? "on" : ""} onClick={() => !on && setOutline(ids, value)}>{t("Outline")}</button>
        </div>
        {on && (
          <Slider id="fs-outline" label={t("Outline thickness")} min={OUTLINE_MIN} max={OUTLINE_MAX} value={value} shown={t("{n}%", { n: value })}
            onStart={beginLive} onEnd={endLive} onChange={v => setOutline(ids, v)} />
        )}
        {on && os.some(isArt) && (
          <span style={{ fontSize: 12, color: T.muted }}>
            {os.some(o => o.kind === "image")
              ? t("Traced from the picture's edge: a transparent PNG is outlined along its shape, a photo along its frame.")
              : t("Traced around its shape, in its own colours. Pick a colour above for a one-colour outline.")}
          </span>
        )}
      </div>
    )
  }
  const nudgeRow = (ids: string[]) => (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="group" aria-label={t("Move")}>
      <IconBtn label={t("Move left")} onClick={() => nudge(ids, -10, 0)}><ArrowLeft size={16} /></IconBtn>
      <IconBtn label={t("Move up")} onClick={() => nudge(ids, 0, -10)}><ArrowUp size={16} /></IconBtn>
      <IconBtn label={t("Move down")} onClick={() => nudge(ids, 0, 10)}><ArrowDown size={16} /></IconBtn>
      <IconBtn label={t("Move right")} onClick={() => nudge(ids, 10, 0)}><ArrowRight size={16} /></IconBtn>
    </div>
  )

  // Stretch: width and height of their own (a square into a bar, a disc into
  // an oval), on a scale where 100% sits in the middle: each step is the same
  // share bigger or smaller, from a fifth of its width to five times it.
  // The side handles on the flag do the same; Reset shape undoes both.
  const stretchStep = (v: number) => Math.round(100 * Math.log(v) / Math.log(STRETCH_MAX))
  const stepStretch = (t: number) => (t === 0 ? 1 : STRETCH_MAX ** (t / 100))
  const setStretch = (o: Overlay, axis: "x" | "y", v: number) => {
    const [sw, sh] = stretchOf(o)
    live(d => ({ ...d, overlays: d.overlays.map(x => (x.id === o.id ? withStretch(x, axis === "x" ? v : sw, axis === "y" ? v : sh) : x)) }))
  }
  /** A preset shape: the layer made W × H flag units (square to the flag), at (x, y). Its
   *  outline keeps its thickness when its size has to change to get there. */
  const shapeTo = (o: Overlay, W: number, H: number, at: { x?: number; y?: number } = {}) => {
    const b = naturalBox(o)
    const fit = fitStretch(o.size, b.w / o.size, b.h / o.size, W, H)
    const outline = o.outline ? Math.max(OUTLINE_MIN, Math.min(OUTLINE_MAX, +(o.outline * o.size / fit.size).toFixed(1))) : undefined
    commit({ ...design, overlays: design.overlays.map(x => (x.id !== o.id ? x
      : withStretch({ ...x, ...at, rot: 0, size: fit.size, ...(outline ? { outline } : {}) }, fit.sw, fit.sh))) })
  }
  const stretchPresets = (o: Overlay): { label: string; run: () => void }[] => {
    const b = overlayBox(o)
    // Its thickness: the shorter side as it shows now.
    const thick = Math.min(b.w, b.h)
    if (o.kind === "square" || o.kind === "stripe") return [
      { label: msg("Bar across"), run: () => shapeTo(o, FLAG_W, thick, { x: FLAG_W / 2 }) },
      { label: msg("Bar down"), run: () => shapeTo(o, thick, flagH, { y: flagH / 2 }) },
      { label: msg("Fill the flag"), run: () => shapeTo(o, FLAG_W, flagH, { x: FLAG_W / 2, y: flagH / 2 }) },
    ]
    if (o.kind === "disc" || o.kind === "ring") return [
      { label: msg("Oval"), run: () => commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? withStretch(x, 1.5, 1) : x)) }) },
      { label: msg("Tall oval"), run: () => commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? withStretch(x, 1, 1.5) : x)) }) },
    ]
    if (o.kind === "image") return [
      { label: msg("Fill the flag"), run: () => shapeTo(o, FLAG_W, flagH, { x: FLAG_W / 2, y: flagH / 2 }) },
    ]
    return []
  }
  const stretchCtl = (o: Overlay, off = false) => {
    const [sw, sh] = stretchOf(o), presets = stretchPresets(o)
    return (
      <div className="fs-stretch" role="group" aria-labelledby="fs-stretch-h">
        <div className="fs-sech">
          <h3 id="fs-stretch-h" className="fs-h3">{t("Stretch")}</h3>
          <button className="fs-mini" disabled={off || !isStretched(o)} onClick={() => commit({ ...design, overlays: design.overlays.map(x => (x.id === o.id ? withStretch(x, 1, 1) : x)) })}>
            <RotateCcw size={12} /> {t("Reset shape")}
          </button>
        </div>
        <Slider id="fs-sw" label={t("Width")} min={-100} max={100} value={stretchStep(sw)} shown={t("{n}%", { n: Math.round(sw * 100) })} disabled={off}
          onStart={beginLive} onEnd={endLive} onChange={v => setStretch(o, "x", stepStretch(v))} />
        <Slider id="fs-sh" label={t("Height")} min={-100} max={100} value={stretchStep(sh)} shown={t("{n}%", { n: Math.round(sh * 100) })} disabled={off}
          onStart={beginLive} onEnd={endLive} onChange={v => setStretch(o, "y", stepStretch(v))} />
        {presets.length > 0 && (
          <div className="fs-chips" role="group" aria-label={t("Preset shapes")}>
            {presets.map(p => <button key={p.label} className="fs-mini" disabled={off} onClick={p.run}>{t(p.label)}</button>)}
          </div>
        )}
      </div>
    )
  }

  // A star pattern's own settings: how many stars, which star, and for rows
  // whether they're offset like the US flag's or straight.
  const patternCtl = (o: Overlay) => {
    const p = cleanPattern(o.pattern), info = patternInfo(p.kind), note = patternHint(p)
    const canGrid = p.kind === "rows" && rowsLayout(p.n, true).rows.join() !== rowsLayout(p.n, false).rows.join()
    return (
      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <IconBtn label={t("Fewer stars")} onClick={() => setPattern(o, { n: p.n - 1 })} disabled={p.n <= info.min}><Minus size={16} /></IconBtn>
          <CountField key={`${o.id}-${p.n}`} value={p.n} min={info.min} max={info.max} label={t("Number of stars")} onChange={n => setPattern(o, { n })} />
          <IconBtn label={t("More stars")} onClick={() => setPattern(o, { n: p.n + 1 })} disabled={p.n >= info.max}><Plus size={16} /></IconBtn>
          <span style={{ fontSize: 13, color: T.muted }}>{t("stars")}</span>
        </div>
        {note && <span style={{ fontSize: 12, color: T.muted, marginTop: -4 }}>{note}</span>}
        <div className="fs-seg fs-stars" role="radiogroup" aria-label={t("Star")}>
          {STAR_KINDS.map(k => (
            <button key={k} role="radio" aria-checked={p.star === k} aria-label={t(STAR_SHAPES[k].name)} title={t(STAR_SHAPES[k].name)}
              className={p.star === k ? "on" : ""} onClick={() => setPattern(o, { star: k })}>
              <svg viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true"><path d={symbolOf(k).d} fill="currentColor" /></svg>
              {STAR_SHAPES[k].points}
            </button>
          ))}
        </div>
        {canGrid && (
          <div className="fs-seg" role="radiogroup" aria-label={t("Rows")}>
            <button role="radio" aria-checked={!p.grid} className={!p.grid ? "on" : ""} onClick={() => setPattern(o, { grid: false })}>{t("Offset rows")}</button>
            <button role="radio" aria-checked={!!p.grid} className={p.grid ? "on" : ""} onClick={() => setPattern(o, { grid: true })}>{t("Straight rows")}</button>
          </div>
        )}
      </div>
    )
  }

  // A flag in the corner: back in the corner at a size, its edge line, its own colours again.
  const cantonCtl = (o: Overlay) => {
    const at = cantonSizeOf(o)
    return (
      <div className="fs-cantonctl" role="group" aria-labelledby="fs-cn-h">
        <h3 id="fs-cn-h" className="fs-h3">{t("In the corner")}</h3>
        <div className="fs-seg" role="radiogroup" aria-label={t("Size in the corner")}>
          {CANTON_SIZES.map(s => (
            <button key={s.id} role="radio" aria-checked={at === s.id} className={at === s.id ? "on" : ""} disabled={o.locked} onClick={() => placeCanton(o, s.id)}>{t(s.label)}</button>
          ))}
        </div>
        <span className="fs-note">{at ? t(CANTON_SIZES.find(s => s.id === at)!.note) : t("Pick a size to put it back in the upper corner by the pole.")}</span>
        <button role="switch" aria-checked={!!o.color} className={`fs-toggle${o.color ? " on" : ""}`} onClick={() => toggleCantonLine(o)}>
          <span className="fs-toggle-text"><b>{t("Edge line")}</b><small>{o.color ? t("A thin line round it. Pick its colour above.") : t("A thin line round it, to set it off from the field.")}</small></span>
          <span className="fs-switch" aria-hidden="true" />
        </button>
        {o.canton?.cols && (
          <button className="fs-mini" onClick={() => resetCantonColours(o)}><RotateCcw size={12} /> {t("Back to its own colours")}</button>
        )}
      </div>
    )
  }

  const editPanel = (
    <div className="fs-panel">
      {DESIGN_BRIEF_ENABLED && <FlagStudioBrief brief={brief} met={briefMet} open={briefOpen} onToggle={() => setBriefOpen(o => !o)} doneToday={briefDone}
        complete={briefComplete} streak={briefStreak(briefsDone, brief.date)} onStart={startBrief} started={design.id === briefStart.current?.id} startName={startName(brief)}
        saveState={saveState} onSave={() => saveFlag()} shareText={briefShare} />}
      {/* A picture has no colours of its own to show: its note says so instead. */}
      {!wide && !picture && stripEl}
      {picture && (
        <div className="fs-locknote" role="status">
          <ImageIcon size={16} aria-hidden="true" />
          <span>{t("This flag is a picture, not shapes, so its own colours can't change. Add symbols, emblems or a coat of arms over it, or start from a flag drawn in shapes in Templates.")}</span>
        </div>
      )}
      {selArms && armsStrip(selArms)}
      <h2 className="fs-h">{t("Colour")}</h2>
      <div style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 34 }}>
        {sel ? (
          <>
            <span className="fs-swatch" style={{ background: shownHex ?? "transparent" }} />
            <div style={{ display: "grid", lineHeight: 1.3, minWidth: 0 }}>
              <b style={{ fontSize: 14, color: T.text }}>
                {sel.k === "part" ? t("This shape") : sel.k === "color" ? t("Every part in this colour") : sel.k === "multi" ? t("{n} picked", { n: multiOvs.length + multiParts.length })
                  : sel.k === "ov" && sel.piece && selOverlay ? (selOverlay.piece?.e ? t("One shape of the {thing}", { thing: t(pieceThing(selOverlay.piece)) }) : t("One shape of it"))
                  : sel.k === "ov" && sel.part && selOverlay ? armsPartName(selOverlay.arms ?? "", sel.part)
                    : sel.k === "ov" && sel.arms ? t("This colour, all through the coat of arms")
                      : selOverlay ? overlayName(selOverlay) : ""}
              </b>
              <span style={{ fontSize: 12, color: T.muted }}>{sel.k === "ov" && !sel.piece && selOverlay?.kind === "canton"
                ? (selOverlay.color ? t("Edge line · {hex}", { hex: selOverlay.color.toUpperCase() }) : t("No edge line. Pick a colour to add one"))
                : sel.k === "multi" ? (multiHex?.toUpperCase() ?? t("Mixed colours"))
                : sel.k === "ov" && sel.part ? `${t("{hex} · its main colour", { hex: selectedHex?.toUpperCase() ?? "" })}${selOverlay?.edits?.hidden?.includes(sel.part) ? t(" · hidden") : ""}`
                  : selectedHex?.toUpperCase() ?? (selOverlay?.kind === "arms" && !armsReady(selOverlay.arms ?? "")
                    ? (armsFailed.includes(armsCode(selOverlay.arms ?? "")) ? t("Didn't load") : t("Loading…"))
                    : selOverlay?.kind === "arms" && selOverlay.edits?.recolor ? t("Recoloured")
                      : selOverlay && isArt(selOverlay) ? t("Its own colours") : t("Pattern"))}</span>
            </div>
            {(sel.k === "part" || sel.k === "color") && (
              <span style={{ marginLeft: "auto" }}>
                <IconBtn label={t("Reroll: a new colour that stands out against what it touches")} text={t("Reroll")} onClick={rerollColour}><Dices size={15} /></IconBtn>
              </span>
            )}
          </>
        ) : (
          <span style={{ fontSize: 13, color: T.muted }}>{picture ? t("Add a symbol or an emblem, then pick its colour here.") : t("Tap any part of the flag, or a colour in the strip, to change it.")}</span>
        )}
      </div>
      {sel?.k === "part" && design.baseLocked && (
        <div className="fs-locknote" role="status">
          <Lock size={16} aria-hidden="true" />
          <span>{t("The flag is locked, so taps on it don't pick its pieces. You can still recolour this one here.")}</span>
          <button className="fs-mini" onClick={toggleBaseLock}><LockOpen size={14} /> {t("Unlock")}</button>
        </div>
      )}
      {selGroup && !design.baseLocked && (
        <div className="fs-liftrow">
          <button className="fs-secondary" onClick={() => liftOut(selGroup)}><Move size={16} /> {liftLabel(selGroup)}</button>
          <span>{t("It's part of the flag's own artwork. Lift it out, or just drag it on the flag, to move, resize or turn it. It looks the same until you move it.")}</span>
        </div>
      )}
      <PaletteGrid value={shownHex} onPick={c => applyColor(c)} inputId="fs-custom" />

      {selOverlay && (
        <div style={{ display: "grid", gap: 12, borderTop: `1px solid ${T.line}`, paddingTop: 14 }}>
          <h2 className="fs-h">{overlayName(selOverlay)}{selOverlay.hidden ? t(" · hidden") : ""}{selOverlay.locked ? t(" · locked") : ""}</h2>
          {selOverlay.locked && (
            <div className="fs-locknote" role="status">
              <Lock size={16} aria-hidden="true" />
              <span>{t("Locked in place: it can't be moved, resized or turned, and taps on the flag go through it. You can still recolour it.")}</span>
              <button className="fs-mini" onClick={() => toggleLayerLock(selOverlay.id)}><LockOpen size={14} /> {t("Unlock")}</button>
            </div>
          )}
          <div className={`fs-otools${selOverlay.kind === "image" || selOverlay.kind === "piece" ? " no-reroll" : ""}`} role="toolbar" aria-label={t("Reroll, flip and mirror")}>
            {selOverlay.kind !== "image" && selOverlay.kind !== "piece" && (
              <IconBtn text={t("Reroll")} onClick={() => rerollOverlay(selOverlay)} disabled={selOverlay.locked}
                label={selOverlay.locked ? t("Reroll: unlock it first") : selOverlay.kind === "emblem" ? t("Reroll: another emblem") : selOverlay.kind === "arms" ? t("Reroll: another coat of arms")
                  : selOverlay.kind === "canton" ? t("Reroll: another country's flag in the corner")
                  : selOverlay.kind === "pattern" ? t("Reroll: another star pattern") : t("Reroll: another symbol of its kind, in a new colour")}>
                <Dices size={15} />
              </IconBtn>
            )}
            <IconBtn label={t("Flip left to right")} pressed={!!selOverlay.fx} disabled={selOverlay.locked} onClick={() => flipSel(selOverlay, "x")}><FlipHorizontal2 size={15} /></IconBtn>
            <IconBtn label={t("Flip upside down")} pressed={!!selOverlay.fy} disabled={selOverlay.locked} onClick={() => flipSel(selOverlay, "y")}><FlipVertical2 size={15} /></IconBtn>
            <IconBtn label={t("Mirror: a flipped copy on the other side of the flag")} text={t("Mirror")} onClick={() => mirrorSel(selOverlay)}><SquareSplitHorizontal size={15} /></IconBtn>
          </div>
          {selOverlay.kind === "pattern" && patternCtl(selOverlay)}
          {selOverlay.kind === "canton" && cantonCtl(selOverlay)}
          {selOverlay.kind === "arms" && armsByCode.get(armsCode(selOverlay.arms ?? "")) && (
            <ArmsCreditText c={armsByCode.get(armsCode(selOverlay.arms ?? ""))!} />
          )}
          {selOverlay.kind === "arms" && (
            <button className="fs-secondary" onClick={() => { const id = selOverlay.id; setOpenArms(l => (l.includes(id) ? l : [...l, id])); setTab("layers") }}>
              <LayersIcon size={16} /> {t("Hide or recolour its parts")}{armsPartIds(selOverlay.arms ?? "") ? ` · ${armsPartIds(selOverlay.arms ?? "")!.length}` : ""}
            </button>
          )}
          {symbolCredit(selOverlay.kind) && <ArmsCreditText c={symbolCredit(selOverlay.kind)!} />}
          {isArt(selOverlay) && selOverlay.color && (
            <button className="fs-secondary" onClick={() => commit({ ...design, overlays: design.overlays.map(o => (o.id === selOverlay.id ? { ...o, color: "" } : o)) })}>
              {t("Back to its own colours")}
            </button>
          )}
          {canPutBack(design, selOverlay) && (
            <button className="fs-secondary" onClick={() => { commit(putBackPiece(design, selOverlay.id)); setSel(null) }}>
              <RotateCcw size={16} /> {t("Put it back in the flag")}
            </button>
          )}
          {outlineCtl([selOverlay])}
          <Slider id="fs-size" label={t("Size")} min={20} max={1200} value={Math.round(selOverlay.size)} disabled={selOverlay.locked}
            onStart={beginLive} onEnd={endLive} onChange={v => updateOverlay(selOverlay.id, { size: v })} />
          {stretchCtl(selOverlay, selOverlay.locked)}
          <Slider id="fs-rot" label={t("Rotate")} min={0} max={359} value={Math.round(selOverlay.rot)} suffix="°" disabled={selOverlay.locked}
            onStart={beginLive} onEnd={endLive} onChange={v => updateOverlay(selOverlay.id, { rot: v })} />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <IconBtn label={t("Duplicate")} text={t("Duplicate")} onClick={() => duplicateOverlay(selOverlay)}><Copy size={15} /></IconBtn>
            <IconBtn label={t("Bring forward")} onClick={() => moveOverlay(selOverlay.id, 1)}><ArrowUp size={15} /></IconBtn>
            <IconBtn label={t("Send backward")} onClick={() => moveOverlay(selOverlay.id, -1)}><ArrowDown size={15} /></IconBtn>
            <IconBtn label={selOverlay.hidden ? t("Show") : t("Hide")} text={selOverlay.hidden ? t("Show") : t("Hide")} onClick={() => toggleHidden([selOverlay.id], [])}>
              {selOverlay.hidden ? <Eye size={15} /> : <EyeOff size={15} />}
            </IconBtn>
            <IconBtn label={t("Delete")} text={t("Delete")} onClick={() => removeOverlay(selOverlay.id)}><Trash2 size={15} /></IconBtn>
          </div>
          <span style={{ fontSize: 12, color: T.muted }}>
            {selOverlay.locked ? t("Unlock it to move, resize, stretch, turn or flip it. Its colour, outline and place in Layers still change.")
              : selOverlay.kind === "canton"
              ? t("Drag it to move it (it snaps into the corners), pull a side handle to stretch it, pinch to resize and turn it. Tap one of its shapes to recolour just that one.")
              : selOverlay.kind === "piece" && !selOverlay.color
              ? t("Drag it to move it, pull a side handle to stretch it, pinch to resize and turn it. Pick a colour to make it one colour, or tap one of its shapes to recolour just that one.")
              : isArt(selOverlay) ? t("Drag it to move it, pull a side handle to stretch it, pinch to resize and turn it. Pick a colour to make it one colour.")
                : t("Drag the symbol on the flag to move it, pull a side handle to stretch it, or pinch to resize and turn it.")}
          </span>
        </div>
      )}

      {sel?.k === "multi" && (
        <div style={{ display: "grid", gap: 12, borderTop: `1px solid ${T.line}`, paddingTop: 14 }}>
          <h2 className="fs-h">{t("Picked together")}</h2>
          <span style={{ fontSize: 13, color: T.muted }}>
            {multiOvs.length && multiParts.length
              ? t("{layers} and {pieces} of the flag.", { layers: t(["{n} layer", "{n} layers"], { n: multiOvs.length }), pieces: t(["{n} piece", "{n} pieces"], { n: multiParts.length }) })
              : multiOvs.length ? t(["{n} layer.", "{n} layers."], { n: multiOvs.length }) : t(["{n} piece of the flag.", "{n} pieces of the flag."], { n: multiParts.length })}
            {" "}{t("A colour above changes them all.")}{multiOvs.length ? ` ${t("Drag any of them on the flag to move them together.")}` : ""}
          </span>
          {outlineCtl(multiOvs)}
          {multiOvs.length > 0 && nudgeRow(multiOvs.map(o => o.id))}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <IconBtn label={t("Hide or show them")} text={multiOvs.every(o => o.hidden) && multiParts.every(i => design.parts[i]?.h) ? t("Show") : t("Hide")}
              onClick={() => toggleHidden(multiOvs.map(o => o.id), multiParts)}><EyeOff size={15} /></IconBtn>
            {multiOvs.length > 0 && <>
              <IconBtn label={t("Duplicate them")} text={t("Duplicate")} onClick={() => duplicateOverlays(multiOvs.map(o => o.id))}><Copy size={15} /></IconBtn>
              <IconBtn label={t("Bring them forward")} onClick={() => moveLayers(multiOvs.map(o => o.id), 1)}><ArrowUp size={15} /></IconBtn>
              <IconBtn label={t("Send them backward")} onClick={() => moveLayers(multiOvs.map(o => o.id), -1)}><ArrowDown size={15} /></IconBtn>
              <IconBtn label={t("Delete them")} text={t("Delete")} onClick={() => removeOverlays(multiOvs.map(o => o.id))}><Trash2 size={15} /></IconBtn>
            </>}
          </div>
        </div>
      )}

      {spec && (
        <div style={{ display: "grid", gap: 10, borderTop: `1px solid ${T.line}`, paddingTop: 14 }}>
          <h2 className="fs-h">{t("Stripes")}</h2>
          <div className="fs-seg" role="radiogroup" aria-label={t("Stripe direction")}>
            {(["h", "v"] as const).map(dir => (
              <button key={dir} role="radio" aria-checked={spec.dir === dir} className={spec.dir === dir ? "on" : ""}
                onClick={() => spec.dir !== dir && commit({ ...design, stripes: { ...spec, dir } })}>
                {dir === "h" ? t("Horizontal") : t("Vertical")}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <IconBtn label={t("Fewer stripes")} onClick={() => setStripeCount(spec.w.length - 1)} disabled={spec.w.length <= 2}><Minus size={16} /></IconBtn>
            <span style={{ fontSize: 14, fontWeight: 600, minWidth: 74, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{t("{n} stripes", { n: spec.w.length })}</span>
            <IconBtn label={t("More stripes")} onClick={() => setStripeCount(spec.w.length + 1)} disabled={spec.w.length >= 9}><Plus size={16} /></IconBtn>
            <button className="fs-mini" style={{ marginLeft: "auto" }} disabled={spec.w.every(w => Math.abs(w - spec.w[0]) < 1e-6)}
              onClick={() => commit({ ...design, stripes: { ...spec, w: spec.w.map(() => 1) } })}>{t("Even widths")}</button>
          </div>
          <span style={{ fontSize: 12, color: T.muted }}>{t("Drag the grips on the flag's edge to make a stripe wider or narrower.")}</span>
        </div>
      )}

      {barSpec && (
        <div className="fs-bars" role="group" aria-labelledby="fs-bars-h" style={{ display: "grid", gap: 10, borderTop: `1px solid ${T.line}`, paddingTop: 14 }}>
          <div className="fs-sech">
            <h2 id="fs-bars-h" className="fs-h">{design.base === "layout:border" ? t("Border") : design.base === "layout:saltire" ? t("Saltire") : t("Cross")}</h2>
            <button className="fs-mini" disabled={!design.bars} onClick={() => commit(withBars(design, null))}><RotateCcw size={12} /> {t("Reset")}</button>
          </div>
          <Slider id="fs-bar" label={t(barSpec.label)} min={Math.round(barSpec.min * 100)} max={Math.round(barSpec.max * 100)}
            value={Math.round(barW * 100)} shown={t("{n}%", { n: Math.round(barW * 100) })} onStart={beginLive} onEnd={endLive}
            onChange={v => live(d => withBars(d, { ...d.bars, w: v / 100 }))} />
          {design.base === "layout:nordic" && (
            <Slider id="fs-barx" label={t("Cross position")} min={Math.round(CROSS_X_MIN * 100)} max={Math.round(CROSS_X_MAX * 100)}
              value={Math.round(barX * 100)} shown={t("{n}%", { n: Math.round(barX * 100) })} onStart={beginLive} onEnd={endLive}
              onChange={v => live(d => withBars(d, { ...d.bars, x: v / 100 }))} />
          )}
          <span style={{ fontSize: 12, color: T.muted }}>
            {design.base === "layout:nordic" ? t("Thickness is a share of the flag's height; position is how far across the upright sits, from the hoist.") : t("A share of the flag's height.")}
          </span>
        </div>
      )}

      <div style={{ display: "grid", gap: 8, borderTop: `1px solid ${T.line}`, paddingTop: 14 }}>
        <h2 className="fs-h">{t("Layers")}</h2>
        <button className="fs-secondary" onClick={() => setTab("layers")}>
          <LayersIcon size={16} /> {t("See every layer · {n}", { n: design.overlays.length + eff.current.f.length })}
        </button>
        <span style={{ fontSize: 12, color: T.muted }}>{t("Every symbol and every piece of the flag, top to bottom: select, hide, lock, reorder or pick several.")}</span>
      </div>

      <div style={{ display: "grid", gap: 8, borderTop: `1px solid ${T.line}`, paddingTop: 14 }}>
        <h2 className="fs-h">{t("Flag shape")}</h2>
        {/* Official shapes, height to width, each named by a flag that uses it. One row that scrolls on a phone. */}
        <div className="fs-ratios" role="radiogroup" aria-label={t("Flag shape")}>
          {RATIOS.map(r => {
            const on = sameRatio(design.ratio, r.value)
            const label = t(r.label), like = r.example ? ratioExample(r.example) : ""
            return (
              <button key={r.label} role="radio" aria-checked={on} className={`fs-ratio${on ? " on" : ""}`} onClick={() => setRatio(r.value)}
                aria-label={r.value ? t("{ratio}, like {example}", { ratio: label, example: like }) : t("{ratio}: the shape it was drawn in", { ratio: label })}>
                <b>{label}</b>{r.example && <small>{like}</small>}
              </button>
            )
          })}
        </div>
      </div>

      <DesignCheck design={design} colours={strip.length} parts={eff.current.f.length} hasText={!!baseText?.includes("<text")} baseText={baseText} />
    </div>
  )

  // Export, in four parts, from private to public: Save (My flags, only
  // yours), Download & share (files, and a link only the people you send it
  // to see), Make it public (Explore, your profile), and Extras.
  const profileShown = useProfileShown()
  const onProfile = profileShown.includes(design.id)
  const offered = useMemo(() => offeredOnProfile(saved), [saved])
  const withPicture = hasUpload(design as unknown as Record<string, unknown>)
  const canProfile = saveState !== "new" && !withPicture && (onProfile || offered.has(design.id))
  const profileNote = withPicture ? t("Flags with an uploaded picture can’t go on a profile.")
    : saveState === "new" ? t("Save it first. Your profile shows the saved flag, without its name.")
      : !offered.has(design.id) && !onProfile ? t("Only your {n} newest saved flags can go on your profile. Save it again to bring it up.", { n: MAX_DESIGNS })
        : onProfile ? `${t("On your profile under Published flags, without its name.")}${saveState === "changed" ? ` ${t("It shows the saved version: save your changes to update it.")}` : ""}`
          : t("Puts it under Published flags on your profile, without its name.")
  const exportPanel = (
    <div className="fs-panel fs-export">
      <section className="fs-sec" aria-labelledby="fs-sec-save">
        <div className="fs-sech"><h2 id="fs-sec-save" className="fs-h">{t("Save")}</h2><span className="fs-tag"><Lock size={12} aria-hidden="true" /> {t("Private")}</span></div>
        <button className={saveState === "saved" ? "fs-secondary fs-done" : "fs-primary"} onClick={() => saveFlag()} disabled={saveState === "saved"}>
          {saveState === "saved" ? <Check size={17} /> : <Save size={17} />} {saveState === "saved" ? t("Saved in My flags") : saveState === "changed" ? t("Save changes") : t("Save to My flags")}
        </button>
        {saveState !== "new" && (
          <button className="fs-mini" onClick={() => saveFlag(true)}><CopyPlus size={14} /> {t("Save as a new flag")}</button>
        )}
        <span className="fs-note">
          {saveState === "changed" ? `${t("Unsaved changes.")} ` : ""}{t("Saved flags are kept in My flags, on this device and in your account if you're signed in. Only you can see them.")}
        </span>
      </section>

      <section className="fs-sec" aria-labelledby="fs-sec-share">
        <div className="fs-sech"><h2 id="fs-sec-share" className="fs-h">{t("Download & share")}</h2></div>
        <div className="fs-seg" role="radiogroup" aria-label={t("PNG width")}>
          {EXPORT_SIZES.map(sz => (
            <button key={sz} role="radio" aria-checked={exportSize === sz} className={exportSize === sz ? "on" : ""} onClick={() => setExportSize(sz)}>
              {sz === 3840 ? "4K" : `${sz}px`}
            </button>
          ))}
        </div>
        <div className="fs-row2">
          <button className="fs-secondary" onClick={exportPng} disabled={!baseText || !!busy}>
            <Download size={16} /> {busy === "png" ? t("Making…") : "PNG"}
          </button>
          <button className="fs-secondary" onClick={exportSvg} disabled={!baseText || !!busy}>
            <Download size={16} /> {busy === "svg" ? t("Making…") : "SVG"}
          </button>
        </div>
        <div className="fs-more">
          <label htmlFor="fs-more" className="fs-label">{t("More sizes")}</label>
          <span className="fs-selectbox">
            <select id="fs-more" className="fs-select" value={moreFormat} onChange={e => setMoreFormat(e.target.value as FormatId)}>
              {FLAG_FORMATS.map(f => <option key={f.id} value={f.id}>{t(f.name)}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
          <button className="fs-secondary" onClick={exportFormat} disabled={!baseText || !!busy}>
            <Download size={16} /> {busy === "more" ? t("Making…") : t("Download {format}", { format: midSentence(t(format.name)) })}
          </button>
          <span className="fs-note">{t(format.note)}</span>
        </div>
        <div className={canShareSheet ? "fs-row2" : "fs-row1"}>
          <button className="fs-secondary" onClick={share}><Link2 size={16} /> {t("Copy share link")}</button>
          {canShareSheet && (
            <button className="fs-secondary" onClick={shareSheet} onPointerDown={() => { prepareSharePic()?.catch(() => { /* made again on the tap */ }) }}
              disabled={!baseText || !!busy} title={t("Send the picture to an app on this device")}>
              <Share2 size={16} /> {busy === "share" ? t("Making…") : t("Share…")}
            </button>
          )}
        </div>
        {shareUrl && (
          <input id="fs-share" readOnly value={shareUrl} aria-label={t("Share link")} onFocus={e => e.currentTarget.select()} className="fs-search" />
        )}
        <span className="fs-note">{t("A share link holds the whole design, no account needed. Only people you send it to can see it, and they can remix it.")}</span>
        {(hasArms || usedArt.length > 0 || flagSources.length > 0) && (
          <div className="fs-credits">
            <h3 className="fs-h">{t("Credits")}</h3>
            {flagSources.map(c => (
              <div key={c.commons}>
                <b style={{ fontSize: 13, color: T.text }}>{(c.file ?? "").replace(/\.\w+$/, "").replace(/_/g, " ")}</b>
                <span className="fs-credit">
                  {tr("Image: {link}", { link: <a href={c.commons} target="_blank" rel="noopener noreferrer">Wikimedia Commons ↗</a> })}
                  {c.licence
                    ? <>{c.author && <> · {c.author}</>}{" · "}{c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer">{c.licence}</a> : c.licence}</>
                    : t(" · its author and licence are on that page")}
                </span>
              </div>
            ))}
            {hasArms && (usedArms.length ? usedArms.map(a => (
              <div key={a.code}>
                <b style={{ fontSize: 13, color: T.text }}>{a.name}</b>
                <ArmsCreditText c={a} />
              </div>
            )) : <span style={{ fontSize: 12, color: T.muted }}>{arms.failed ? t("The credits didn't load. Check your connection.") : t("Loading credits…")}</span>)}
            {usedArt.map(c => (
              <div key={c.commons}>
                <b style={{ fontSize: 13, color: T.text }}>{c.name}</b>
                <ArmsCreditText c={c} />
              </div>
            ))}
            <span style={{ fontSize: 12, color: T.muted }}>
              {creditNote({
                flag: !flagSources.length ? "" : flagSources.some(c => !c.licence) ? "unknown" : flagSources.some(c => needsCredit(c.licence!)) ? "needs" : "free",
                flags: flagSources.length, arms: hasArms, art: usedArt.length > 0, artNeeds: usedArt.some(c => needsCredit(c.licence)),
              })}
            </span>
          </div>
        )}
      </section>

      <section className="fs-sec fs-public" aria-labelledby="fs-sec-public">
        <div className="fs-sech"><h2 id="fs-sec-public" className="fs-h">{t("Make it public")}</h2><span className="fs-tag pub"><Globe size={12} aria-hidden="true" /> {t("Public")}</span></div>
        <span className="fs-note">{t("Anyone can see a flag you put here.")}</span>
        {exploreOn && (<>
          <button className="fs-secondary" onClick={() => setPosting(true)} disabled={!baseText}><Compass size={16} /> {t("Post to Explore…")}</button>
          <span className="fs-note">{t("One flag a week goes on Explore, under your username, for everyone to see and like. It asks before anything is posted.")}</span>
          {posting && (
            <Suspense fallback={<div className="fs-loading" role="status" style={{ position: "fixed", zIndex: 80, background: T.bg }}>{t("Opening…")}</div>}>
              <ExplorePost design={design} onClose={() => setPosting(false)}
                onOpenExplore={id => { setPosting(false); leaveTo(() => onExplore?.(id)) }}
                onPickUsername={() => { setPosting(false); leaveTo(() => onPickUsername?.()) }} />
            </Suspense>
          )}
        </>)}
        <button role="switch" aria-checked={onProfile} className={`fs-toggle${onProfile ? " on" : ""}`} disabled={!canProfile && !onProfile}
          onClick={() => toggleOnProfile(design.id, profileShown, offered)}>
          <span className="fs-toggle-text"><b>{t("Show on my profile")}</b><small>{profileNote}</small></span>
          <span className="fs-switch" aria-hidden="true" />
        </button>
      </section>

      <section className="fs-sec" aria-labelledby="fs-sec-extras">
        <div className="fs-sech"><h2 id="fs-sec-extras" className="fs-h">{t("Extras")}</h2></div>
        <h3 className="fs-h3">{t("Nation card")}</h3>
        <button className="fs-secondary" onClick={rollNation}><Dices size={16} /> {design.nation ? t("Roll again") : t("Roll a nation")}</button>
        <input id="fs-motto" className="fs-search" placeholder={t("Motto (optional)")} maxLength={80} value={design.motto ?? ""}
          aria-label={t("Motto")} onChange={e => setWords({ motto: e.target.value })} />
        {design.nation && (
          <div className="fs-facts">
            {NATION_ROWS.map(([f, label, max]) => {
              const id = `fs-fact-${f}`, value = design.nation?.[FACT_KEYS[f]] ?? ""
              return [
                <label key={`l${f}`} htmlFor={id} className={f === "k" ? "top" : undefined}>{t(label)}</label>,
                f === "k"
                  ? <textarea key={f} id={id} className="fs-search fs-fact-area" rows={2} maxLength={max} value={value} onChange={e => setFact(f, e.target.value)}
                      ref={el => { if (el) { el.style.height = "auto"; el.style.height = `${el.scrollHeight + 2}px` } }} />
                  : <input key={f} id={id} className="fs-search" maxLength={max} value={value} onChange={e => setFact(f, e.target.value)} />,
              ]
            })}
          </div>
        )}
        {design.nation && <span className="fs-note">{t("Words you type stay when you roll again. Clear a box to roll it.")}</span>}
        {cardPreview && <img src={cardPreview} alt={t("Nation card for {name}", { name: design.name })} className="fs-card-preview" />}
        <button className="fs-secondary" onClick={downloadCard} disabled={!baseText}><Download size={16} /> {t("Download nation card")}</button>
        <span className="fs-note">{t("Your flag, name, motto and nation in one image, sized for posting.")}</span>
        <h3 className="fs-h3">{t("Wave it")}</h3>
        <button className="fs-secondary" onClick={() => setWaving(true)} disabled={!baseText}><FlagIcon size={16} /> {t("Wave your flag")}</button>
        <span className="fs-note">{t("Watch it fly on a flagpole, in a line-up of real flags or as a hand flag, and save the picture.")}</span>
        {waving && baseText && (
          <Suspense fallback={<div className="fs-loading" role="status" style={{ position: "fixed", zIndex: 80, background: T.bg }}>{t("Raising your flag…")}</div>}>
            <FlagWave baseText={baseText} design={design} onClose={() => setWaving(false)} />
          </Suspense>
        )}
      </section>
    </div>
  )

  const symbolGrid = (group: "basic" | "crest") => (
    <div className="fs-symbols">
      {SYMBOLS.filter(x => x.group === group).map(x => (
        <button key={x.kind} className="fs-card fs-sym" onClick={() => addSymbol(x.kind)} aria-label={t("Add {name}", { name: t(x.name) })}>
          <svg viewBox="-1.15 -1.15 2.3 2.3" aria-hidden="true"><path d={x.d} fill={T.text} fillRule={x.evenOdd ? "evenodd" : undefined} /></svg>
          <span>{t(x.name)}</span>
        </button>
      ))}
    </div>
  )
  const symbolsPanel = (
    <div className="fs-panel">
      <h2 className="fs-h" id="fs-canton-h">{t("A flag in the corner")}</h2>
      <button className="fs-secondary fs-disclose" aria-expanded={cantonOpen} aria-controls="fs-canton" onClick={() => setCantonOpen(o => !o)}>
        <FlagIcon size={17} /> {t("Put a flag in the corner")} <ChevronDown size={16} className={`fs-chev${cantonOpen ? " up" : ""}`} aria-hidden="true" />
      </button>
      <span style={{ fontSize: 12, color: T.muted, marginTop: -4 }}>{t("Any country's flag, or one from the Codex, in the upper corner by the pole, like the Union Jack on Australia's and New Zealand's flags.")}</span>
      {cantonOpen && <CantonPicker size={cantonSize} onSize={setCantonSize} onPick={addCanton} adding={cantonAdding} />}
      <h2 className="fs-h" style={{ marginTop: 4 }}>{t("Your own picture")}</h2>
      <button className="fs-secondary" onClick={() => fileRef.current?.click()}><ImagePlus size={17} /> {t("Upload a picture")}</button>
      <input ref={fileRef} id="fs-upload" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" hidden
        onChange={e => { void addImage(e.target.files?.[0]); e.target.value = "" }} />
      <span style={{ fontSize: 12, color: T.muted }}>{t("A logo, a drawing or a crest you made. Transparent PNGs work best. Pictures stay on your device.")}</span>
      <h2 className="fs-h" style={{ marginTop: 4 }}>{t("Star patterns")}</h2>
      <div className="fs-symbols fs-patterns">
        {PATTERNS.map(x => (
          <button key={x.kind} className="fs-card fs-sym" onClick={() => addPattern(x.kind)} aria-label={t("Add star pattern: {name}", { name: t(x.name) })}>
            <svg viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true"><path d={patternPath(x.kind, x.n, x.star).d} fill={T.text} /></svg>
            <span>{t(x.name)}</span>
          </button>
        ))}
      </div>
      <span style={{ fontSize: 12, color: T.muted, marginTop: -4 }}>{t("Many stars as one piece, like the European, US or Australian flag. Then pick how many and which star.")}</span>
      <h2 className="fs-h" style={{ marginTop: 4 }}>{t("Symbols")}</h2>
      {symbolGrid("basic")}
      <h2 className="fs-h" style={{ marginTop: 4 }}>{t("Build a crest")}</h2>
      <span style={{ fontSize: 12, color: T.muted, marginTop: -4 }}>{t("Start with a shield. Add a crown and it sits on top, a scroll goes underneath, a laurel goes around, and any symbol goes inside.")}</span>
      {symbolGrid("crest")}
      <span style={{ fontSize: 12, color: T.muted }}>{t("Everything lands in the middle of the flag. Drag it anywhere, then resize, rotate or recolour.")}</span>
    </div>
  )

  const kindLabel = (o: Overlay) => (o.kind === "emblem" ? t("Emblem") : o.kind === "arms" ? t("Coat of arms") : o.kind === "image" ? t("Picture") : o.kind === "pattern" ? t("Star pattern")
    : o.kind === "piece" ? t("From the flag") : o.kind === "canton" ? t("Flag in the corner") : t("Symbol"))
  const editsLabel = (o: Overlay) => {
    const n = o.edits?.hidden?.length ?? 0
    return o.kind !== "arms" || !o.edits ? "" : [o.edits.recolor && !o.color ? t("recoloured") : "", n ? t(["{n} part hidden", "{n} parts hidden"], { n }) : ""].filter(Boolean).join(" · ")
  }
  // A coat of arms' parts, under its row in Layers once its arrow is opened.
  const armsPartsList = (o: Overlay) => (
    <ArmsPartsList
      o={o} name={overlayName(o)} state={armsSvgState(o.arms ?? "")} named={armsPartsLoaded() || partsFailed}
      picked={sel?.k === "ov" && sel.id === o.id ? sel.part : undefined}
      onPick={part => pickArmsPart(o.id, part)} onHide={part => hideArmsPart(o.id, part)}
      onColour={(part, hex) => applyColor(hex, { k: "ov", id: o.id, part })}
      onReset={part => editArms(o.id, x => armsSetPartColour(x, part, null))}
      onRetry={() => { setPartsFailed(false); setArmsRetry(n => n + 1) }}
    />
  )
  const layersPanel = (
    <LayersPanel
      overlays={design.overlays} partRows={partRows} sel={sel} multi={multiMode} wide={wide}
      onMulti={on => {
        setMultiMode(on)
        // Several picked together leave out what's locked.
        if (on && sel && sel.k !== "multi") {
          const ov = unlockedIds(design.overlays, selOvIds(sel)), p = design.baseLocked ? [] : selPartIds(sel)
          setSel(ov.length || p.length ? { k: "multi", ov, p } : null)
        }
      }}
      name={overlayName} sub={o => [kindLabel(o), o.outline ? t("outline") : "", o.fx || o.fy ? t("flipped") : "", isStretched(o) ? t("stretched") : "",
        o.kind === "canton" ? [o.canton?.cols ? t("recoloured") : t("own colours"), o.color ? t("edge line {hex}", { hex: o.color.toUpperCase() }) : ""].filter(Boolean).join(" · ")
          : o.color ? o.color.toUpperCase() : o.kind === "arms" && o.edits?.recolor ? "" : t("own colours"), editsLabel(o)].filter(Boolean).join(" · ")}
      armsOpen={id => openArms.includes(id)} onArmsToggle={toggleArmsOpen} armsParts={armsPartsList}
      preview={o => {
        const b = overlayBox(o), pad = Math.max(b.w, b.h) * 0.08
        return { vb: `${(b.x - pad).toFixed(1)} ${(b.y - pad).toFixed(1)} ${(b.w + 2 * pad).toFixed(1)} ${(b.h + 2 * pad).toFixed(1)}`, html: innerHtml(o, `lp-${o.id}`), t: `${overlayFlip(o)}${overlayStretch(o)}`.trim() || undefined }
      }}
      onPickOv={id => {
        if (multiMode && isLocked(id)) { setNotice(t("{name} is locked, so it isn't picked with others. Unlock it first.", { name: overlayName(design.overlays.find(o => o.id === id)!) })); return }
        setSel(multiMode ? toggleIn(sel, { ov: id }) : { k: "ov", id })
      }}
      onPickPart={i => {
        if (multiMode && design.baseLocked) { setNotice(t("The flag is locked, so its pieces aren't picked with others. Unlock it first.")); return }
        setSel(multiMode ? toggleIn(sel, { p: i }) : { k: "part", i, prop: eff.current.f[i] || !eff.current.s[i] ? "f" : "s" })
      }}
      onClear={() => setSel(null)}
      onHide={toggleHidden} onMove={moveLayers} onPlace={placeLayer} onDuplicate={duplicateOverlays} onDelete={removeOverlays}
      onLock={toggleLayerLock} baseLocked={!!design.baseLocked} onBaseLock={toggleBaseLock}
      onEdit={() => setTab("edit")}
      liftFor={i => { const g = design.baseLocked ? undefined : liftOf(i); return g ? { label: liftLabel(g), run: () => liftOut(g) } : null }}
      picture={picture} busy={() => gesture.current}
    />
  )

  // My flags: a copy of a saved flag, right after it, saved at once.
  const duplicateSaved = (d: Design) => {
    if (saved.length >= MAX_SAVED) { setNotice(t("My flags is full ({n} flags). Delete one there first.", { n: MAX_SAVED })); return }
    const out = withDuplicate(saved, d.id)
    if (!out) return
    if (!saveStore({ current: design, saved: out.list })) { setNotice(t("Your device's storage is full, so the copy couldn't be saved.")); return }
    setSaved(out.list)
    setNotice(t("Saved “{name}” next to the original.", { name: out.copy.name }))
  }

  const content: Record<Tab, ReactNode> = {
    templates: <TemplatesPanel onPick={pickTemplate} onMix={startMix} mode={tplMode} onMode={setTplMode} mixedWith={mixing ? mix!.donor : undefined} current={design.base} mixInto={mixing ? mix!.label.split(" + ")[0] : countryOf(design.base) ? nameOf(countryOf(design.base)!) : design.name} />,
    symbols: symbolsPanel,
    emblems: <EmblemsPanel mode={embMode} onMode={setEmbMode} arms={arms} onAdd={addEmblem} onAddArms={addArms} onError={setNotice} />,
    edit: editPanel,
    layers: layersPanel,
    export: exportPanel,
    mine: <MinePanel saved={saved} current={design} state={saveState} onSave={() => saveFlag()}
      onOpen={d => (d.id === design.id ? setTab("edit") : switchTo(d))}
      onDelete={id => setSaved(saved.filter(d => d.id !== id))} onDuplicate={duplicateSaved}
      onExplore={onExplore ? () => leaveTo(() => onExplore()) : undefined} />,
  }

  const leftTabs: [Tab, string][] = [["templates", t("Templates")], ["symbols", t("Symbols")], ["emblems", t("Emblems")], ["layers", t("Layers")], ["mine", t("My flags")]]
  const phoneTabs: [Tab, string][] = [["edit", t("Edit")], ["layers", t("Layers")], ["templates", t("Templates")], ["symbols", t("Symbols")], ["emblems", t("Emblems")], ["export", t("Export")], ["mine", t("My flags")]]
  const leftTab: Tab = leftTabs.some(([id]) => id === tab) ? tab : "templates"
  const askDialog = ask && <AskDialog lost={ask.lost} current={design.id} saved={saved} onChoose={finishAsk} />
  // The page's one heading for a screen reader; the eyebrow and the name field show it.
  const heading = <h1 className="sr-only">{t("Flag Studio")}</h1>

  return wide ? (
    <div className="fs-root" ref={rootRef}>
      <style>{CSS}</style>
      {heading}
      {header}
      <div className="fs-grid">
        <aside className="fs-left" aria-label={t("Templates, symbols and layers")}>
          <TabBar tabs={leftTabs} tab={leftTab} onTab={setTab} />
          {content[leftTab]}
        </aside>
        {stage}
        <aside className="fs-right" aria-label={t("Edit and export")}>
          {editPanel}
          {exportPanel}
        </aside>
      </div>
      {ideasWall}
      {askDialog}
    </div>
  ) : (
    // Phone: the top bar, the flag and the tabs stick, one under the other, and
    // the panel scrolls under them. The page ends with room to scroll its last
    // controls clear of the browser's own bar at the bottom of the screen.
    <div className="fs-root fs-phone" ref={rootRef}>
      <style>{CSS}</style>
      {heading}
      {phoneBar}
      {phoneTools}
      {stage}
      <TabBar tabs={phoneTabs} tab={tab} onTab={setTab} innerRef={tabsRef} />
      <div ref={panelRef}>{content[tab]}</div>
      {ideasWall}
      {askDialog}
    </div>
  )
}

// ── Panels ─────────────────────────────────────────────────────────────────

// Templates → From the Codex: any of the Codex's 5,000 flags, by name, to start
// from (src/utils/codexRemix.ts). The list is the Mega Codex's (all the
// Codex's data, its own chunk): it loads the first time something is typed.
interface CodexHit { title: string; url: string; base: string; key: string }
const COUNTRY_NAMES = new Set(FLAGS.map(f => fold(f.name)))
let codexList: CodexHit[] | null = null
let codexLoading: Promise<CodexHit[]> | null = null
function loadCodexList(): Promise<CodexHit[]> {
  if (!codexLoading) {
    codexLoading = import("../data/megaCodex").then(m => (codexList = m.ALL_FLAGS_AZ.flatMap(f => {
      const base = remixBase(f.url), key = fold(f.title)
      // Countries are in the grid above already.
      return base && !COUNTRY_NAMES.has(key) ? [{ title: f.title, url: f.url, base, key }] : []
    })))
    codexLoading.catch(() => { codexLoading = null }) // try again next time
  }
  return codexLoading
}
const CODEX_SHOWN = 24
/** Codex flags whose name has `fq` in it: names that start with it first, then a word that does, then the rest. */
function codexMatches(list: CodexHit[], fq: string): CodexHit[] {
  const rank = (k: string) => (k.startsWith(fq) ? 0 : k.includes(` ${fq}`) || k.includes(`(${fq}`) ? 1 : 2)
  return list.filter(h => h.key.includes(fq)).map(h => ({ h, r: rank(h.key) }))
    .sort((a, b) => a.r - b.r || a.h.key.localeCompare(b.h.key)).map(x => x.h)
}
function useCodexSearch(fq: string) {
  const want = fq.length >= 2
  const [list, setList] = useState<CodexHit[] | null>(codexList)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!want || list) return
    let live = true
    setFailed(false)
    loadCodexList().then(l => { if (live) setList(l) }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [want, list, attempt])
  const hits = useMemo(() => (want && list ? codexMatches(list, fq) : []), [want, list, fq])
  return { want, hits, loading: want && !list && !failed, failed: want && failed, retry: () => setAttempt(a => a + 1) }
}

function TemplatesPanel({ onPick, onMix, mode, onMode: setMode, mixedWith, current, mixInto }:
  { onPick: (d: Design) => void; onMix: (code: string) => void; mode: "start" | "mix"; onMode: (m: "start" | "mix") => void
    mixedWith?: string; current: string; mixInto: string }) {
  // Tapping a flag either starts from it, or paints the current flag in its colours.
  const [q, setQ] = useState("")
  const [region, setRegion] = useState<(typeof REGIONS)[number]>("All")
  const flags = useMemo(() => {
    const fq = fold(q.trim())
    return [...FLAGS]
      .filter(f => (region === "All" || f.region === region) && (!fq || fold(nameOf(f)).includes(fq) || fold(f.name).includes(fq)))
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang()))
  }, [q, region])
  const layouts = useMemo(() => LAYOUTS.map(l => ({ ...l, uri: svgDataUri(layoutSvg(l.body)) })), [])
  const showLayouts = mode === "start" && !q.trim() && region === "All"
  // Starting from a flag, the search reaches the whole Codex too.
  const codex = useCodexSearch(mode === "start" && region === "All" ? fold(q.trim()) : "")

  return (
    <div className="fs-panel">
      <div className="fs-chips" role="radiogroup" aria-label={t("What tapping a flag does")}>
        <button role="radio" aria-checked={mode === "start"} className={`fs-pill${mode === "start" ? " on" : ""}`} onClick={() => setMode("start")}>{t("Start from a flag")}</button>
        <button role="radio" aria-checked={mode === "mix"} className={`fs-pill${mode === "mix" ? " on" : ""}`} onClick={() => setMode("mix")}>{t("Mix in its colours")}</button>
      </div>
      {mode === "mix" && (
        <span style={{ fontSize: 13, color: T.muted }}>
          {tr("Tap a flag to paint {name} in its colours. Crests and emblems keep theirs; \"Next mix\" tries other pairings.", { name: <b style={{ color: T.text }}>{mixInto}</b> })}
        </span>
      )}
      <label className="fs-searchbox">
        <Search size={16} color={T.muted} aria-hidden="true" />
        <input id="fs-search" className="fs-search bare" placeholder={t("Search {n} flags", { n: num(mode === "start" ? CODEX_COUNTS.mega : FLAGS.length) })} value={q}
          onChange={e => setQ(e.target.value)} aria-label={t("Search flags")} />
      </label>
      <div className="fs-chips" role="radiogroup" aria-label={t("Region")}>
        {REGIONS.map(r => (
          <button key={r} role="radio" aria-checked={region === r} className={`fs-pill${region === r ? " on" : ""}`} onClick={() => setRegion(r)}>{t(r)}</button>
        ))}
      </div>
      {showLayouts && (
        <>
          <h2 className="fs-h">{t("Start from a layout")}</h2>
          <div className="fs-tgrid">
            {layouts.map(l => (
              <button key={l.id} className={`fs-card${current === `layout:${l.id}` ? " on" : ""}`}
                onClick={() => onPick(l.stripes ? stripesDesign(l.stripes.dir, l.stripes.colors, t("My flag")) : newDesign(`layout:${l.id}`, t("My flag")))}>
                <img src={l.uri} alt="" className="fs-thumb" />
                <span>{t(l.name)}</span>
              </button>
            ))}
          </div>
          <h2 className="fs-h">{t("Start from a real flag")}</h2>
        </>
      )}
      <div className="fs-tgrid">
        {flags.map(f => (
          <button key={f.code} className={`fs-card${(mode === "start" ? current === countryBase(f.code) : mixedWith === f.code) ? " on" : ""}`}
            aria-label={mode === "mix" ? t("Mix in {country}'s colours", { country: nameOf(f) }) : undefined}
            onClick={() => (mode === "mix" ? onMix(f.code) : onPick(newDesign(countryBase(f.code), newName(nameOf(f)))))}>
            {STUDIO_FLAGS[f.code.toLowerCase()]
              ? <img src={STUDIO_FLAGS[f.code.toLowerCase()][0]} alt="" loading="lazy" decoding="async" className="fs-thumb" />
              : <FlagImage code={f.code} alt="" className="fs-thumb" />}
            <span>{nameOf(f)}</span>
          </button>
        ))}
      </div>
      {!flags.length && !codex.want && <span style={{ fontSize: 13, color: T.muted }}>{t("No flag matches \"{q}\". Try another name.", { q })}</span>}
      {codex.want && (
        <>
          <h2 className="fs-h">{t("From the Codex")}</h2>
          {codex.loading ? <span role="status" style={{ fontSize: 13, color: T.muted }}>{t("Searching the Codex…")}</span>
            : codex.failed ? (
              <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 13, color: T.muted }}>
                {t("The Codex didn't load. Check your connection.")}
                <button className="fs-mini" onClick={codex.retry}><RefreshCw size={12} /> {t("Try again")}</button>
              </span>
            ) : codex.hits.length ? (
              <>
                <div className="fs-tgrid">
                  {codex.hits.slice(0, CODEX_SHOWN).map(h => (
                    <button key={h.key} className={`fs-card${current === h.base ? " on" : ""}`} onClick={() => onPick(newDesign(h.base, remixName(h.title)))}>
                      <img src={commonsThumb(h.url)} alt="" loading="lazy" decoding="async" className="fs-thumb" />
                      <span>{h.title}</span>
                      {!/\.svg$/i.test(h.url) && <small className="fs-cardtag">{t("Picture: add symbols over it")}</small>}
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: 12, color: T.muted }}>
                  {codex.hits.length > CODEX_SHOWN ? `${t("The first {n} of {total}. Type more of the name to narrow it down.", { n: CODEX_SHOWN, total: num(codex.hits.length) })} ` : ""}
                  {t("Historical, pride, regional, city and other flags from the Codex. A flag drawn in shapes can be recoloured shape by shape.")}
                </span>
              </>
            ) : <span style={{ fontSize: 13, color: T.muted }}>{flags.length ? t("No other flag in the Codex matches.") : t("No flag matches \"{q}\". Try another name.", { q: q.trim() })}</span>}
        </>
      )}
    </div>
  )
}

// Symbols → "Put a flag in the corner": the size it goes in at, then any
// country's flag (A–Z, the first few until it's searched or asked for), or a
// Codex flag found by name. A tap adds it; its card says so while its file loads.
const CANTON_SHOWN = 24
function CantonPicker({ size, onSize, onPick, adding }: {
  size: CantonSize; onSize: (s: CantonSize) => void; onPick: (base: string, name: string) => void; adding: string | null
}) {
  const [q, setQ] = useState("")
  const [all, setAll] = useState(false)
  const fq = fold(q.trim())
  const flags = useMemo(() => [...FLAGS].filter(f => !fq || fold(nameOf(f)).includes(fq) || fold(f.name).includes(fq)).sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang())), [fq])
  const shown = all || fq ? flags : flags.slice(0, CANTON_SHOWN)
  const codex = useCodexSearch(fq)
  const card = (key: string, base: string, name: string, thumb: ReactNode, tag?: string) => {
    const busy = adding === base
    return (
      // Named by what it shows, like Templates' cards: the group around them says what a tap does.
      <button key={key} className="fs-card" onClick={() => onPick(base, name)} disabled={!!adding} aria-busy={busy}>
        {thumb}
        <span>{busy ? t("Adding…") : name}</span>
        {tag && <small className="fs-cardtag">{tag}</small>}
      </button>
    )
  }
  return (
    <div id="fs-canton" className="fs-cantonpick" role="group" aria-labelledby="fs-canton-h">
      <div className="fs-seg" role="radiogroup" aria-label={t("Size in the corner")}>
        {CANTON_SIZES.map(s => (
          <button key={s.id} role="radio" aria-checked={size === s.id} className={size === s.id ? "on" : ""} onClick={() => onSize(s.id)}>{t(s.label)}</button>
        ))}
      </div>
      <span className="fs-note">{t(CANTON_SIZES.find(s => s.id === size)!.note)}</span>
      <label className="fs-searchbox">
        <Search size={16} color={T.muted} aria-hidden="true" />
        <input id="fs-canton-search" className="fs-search bare" placeholder={t("Search {n} flags", { n: num(CODEX_COUNTS.mega) })} value={q}
          onChange={e => setQ(e.target.value)} aria-label={t("Search flags for the corner")} />
      </label>
      <div className="fs-tgrid">
        {shown.map(f => card(f.code, countryBase(f.code), nameOf(f), STUDIO_FLAGS[f.code.toLowerCase()]
          ? <img src={STUDIO_FLAGS[f.code.toLowerCase()][0]} alt="" loading="lazy" decoding="async" className="fs-thumb" />
          : <FlagImage code={f.code} alt="" className="fs-thumb" />))}
      </div>
      {!all && !fq && flags.length > CANTON_SHOWN && (
        <button className="fs-secondary" onClick={() => setAll(true)}>{t("Show all {n} countries", { n: flags.length })}</button>
      )}
      {!flags.length && !codex.want && <span style={{ fontSize: 13, color: T.muted }}>{t("No flag matches \"{q}\". Try another name.", { q })}</span>}
      {codex.want && (
        <>
          <h3 className="fs-h3">{t("From the Codex")}</h3>
          {codex.loading ? <span role="status" style={{ fontSize: 13, color: T.muted }}>{t("Searching the Codex…")}</span>
            : codex.failed ? (
              <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 13, color: T.muted }}>
                {t("The Codex didn't load. Check your connection.")}
                <button className="fs-mini" onClick={codex.retry}><RefreshCw size={12} /> {t("Try again")}</button>
              </span>
            ) : codex.hits.length ? (
              <>
                <div className="fs-tgrid">
                  {codex.hits.slice(0, CODEX_SHOWN).map(h => card(h.key, h.base, h.title, <img src={commonsThumb(h.url)} alt="" loading="lazy" decoding="async" className="fs-thumb" />,
                    !/\.svg$/i.test(h.url) ? t("A picture: its colours can't change") : undefined))}
                </div>
                {codex.hits.length > CODEX_SHOWN && (
                  <span style={{ fontSize: 12, color: T.muted }}>{t("The first {n} of {total}. Type more of the name to narrow it down.", { n: CODEX_SHOWN, total: num(codex.hits.length) })}</span>
                )}
              </>
            ) : <span style={{ fontSize: 13, color: T.muted }}>{flags.length ? t("No other flag in the Codex matches.") : t("No flag matches \"{q}\". Try another name.", { q: q.trim() })}</span>}
        </>
      )}
    </div>
  )
}

/** Which saved flags are on the player's profile (src/profile/local.ts →
 *  designs, the same list Edit profile chooses from), kept up to date. */
function useProfileShown(): string[] {
  const [, bump] = useState(0)
  useEffect(() => {
    const on = () => bump(n => n + 1)
    window.addEventListener(PROFILE_EVENT, on)
    return () => window.removeEventListener(PROFILE_EVENT, on)
  }, [])
  return readProfile().designs
}
/** The saved flags a profile can show: the newest MAX_DESIGNS. */
const offeredOnProfile = (saved: Design[]) =>
  new Set([...saved].sort((a, b) => (Number(b.updated) || 0) - (Number(a.updated) || 0)).slice(0, MAX_DESIGNS).map(d => d.id))
function toggleOnProfile(id: string, shown: string[], offered: Set<string>) {
  const on = shown.includes(id)
  saveProfile({ designs: on ? shown.filter(x => x !== id) : [...shown.filter(x => offered.has(x) && x !== id), id].slice(0, MAX_DESIGNS) })
}

// My flags: the flags saved with Save, newest first. The one being edited
// says so, and when it isn't saved (or has changes) the panel offers Save.
function MinePanel({ saved, current, state, onSave, onOpen, onDelete, onDuplicate, onExplore }: {
  saved: Design[]; current: Design; state: SaveState; onSave: () => void
  onOpen: (d: Design) => void; onDelete: (id: string) => void; onDuplicate: (d: Design) => void; onExplore?: () => void
}) {
  const [confirm, setConfirm] = useState<string | null>(null)
  // "Show on profile": the profile's Published flags, from the newest MAX_DESIGNS saved flags, none with an uploaded picture.
  const shown = useProfileShown()
  const offered = useMemo(() => offeredOnProfile(saved), [saved])
  const duplicate = (d: Design) => (
    <button className="fs-mini" onClick={() => onDuplicate(d)} aria-label={t("Duplicate {name}", { name: d.name || t("Untitled") })} title={t("Duplicate")}><CopyPlus size={14} /></button>
  )
  const explore = onExplore && (
    <button className="fs-secondary" onClick={onExplore}><Compass size={16} /> {t("Explore flags other players made")}</button>
  )
  const draft = state !== "saved" && (
    <div className="fs-draft" role="status">
      <span>{state === "changed" ? tr("{name} has changes that aren't saved.", { name: <b>{current.name.trim() || t("This flag")}</b> }) : tr("{name} isn't saved.", { name: <b>{current.name.trim() || t("This flag")}</b> })}</span>
      <button className="fs-mini" onClick={onSave}><Save size={14} /> {state === "changed" ? t("Save changes") : t("Save")}</button>
    </div>
  )
  if (!saved.length) {
    return (
      <div className="fs-panel">
        <h2 className="fs-h">{t("Saved flags")}</h2>
        <span style={{ fontSize: 13, color: T.muted }}>{t("No saved flags yet. Tap Save to keep a flag here, on this device and in your account if you're signed in. Only you can see them.")}</span>
        {draft}
        {explore}
      </div>
    )
  }
  return (
    <div className="fs-panel">
      <h2 className="fs-h">{t("Saved flags · {n}", { n: saved.length })}</h2>
      <span style={{ fontSize: 12, color: T.muted, marginTop: -4 }}>{t("Kept on this device, and in your account if you're signed in. Only you can see them. Tap Save to keep a flag here.")}</span>
      {draft}
      {explore}
      <span style={{ fontSize: 12, color: T.muted }}>{t("Show on profile puts a saved flag under Published flags on your profile, where anyone can see it, without its name. Flags with an uploaded picture can’t go on a profile.")}</span>
      <div className="fs-tgrid">
        {saved.map(d => (
          <div key={d.id} className={`fs-card${d.id === current.id ? " on" : ""}`} style={{ cursor: "default" }}>
            <button onClick={() => onOpen(d)} className="fs-mine-open" aria-label={d.id === current.id ? t("{name}: editing now", { name: d.name }) : t("Open {name}", { name: d.name })}>
              <DesignThumb design={d} />
              <span>{d.name || t("Untitled")}</span>
            </button>
            {d.id === current.id ? (
              <div className="fs-mine-acts">
                <span style={{ fontSize: 11, color: ACC, fontWeight: 600 }}>{state === "changed" ? t("Editing · unsaved") : t("Editing now")}</span>
                {duplicate(d)}
              </div>
            ) : confirm === d.id ? (
              <div style={{ display: "flex", gap: 4 }}>
                <button className="fs-mini danger" onClick={() => { onDelete(d.id); setConfirm(null) }}>{t("Delete")}</button>
                <button className="fs-mini" onClick={() => setConfirm(null)}>{t("Keep")}</button>
              </div>
            ) : (
              <div className="fs-mine-acts">
                <button className="fs-mini" onClick={() => setConfirm(d.id)} aria-label={t("Delete {name}", { name: d.name })}><Trash2 size={12} /> {t("Delete")}</button>
                {duplicate(d)}
              </div>
            )}
            {hasUpload(d as unknown as Record<string, unknown>)
              ? <span className="fs-mine-note">{t("Has a picture: not on profile")}</span>
              : (offered.has(d.id) || shown.includes(d.id)) && (
                <button className={`fs-mini fs-show${shown.includes(d.id) ? " on" : ""}`} aria-pressed={shown.includes(d.id)} onClick={() => toggleOnProfile(d.id, shown, offered)}
                  aria-label={t("Show {name} on my profile", { name: d.name || t("Untitled") })}>
                  {shown.includes(d.id) ? <Check size={14} /> : <Eye size={14} />} {shown.includes(d.id) ? t("On profile") : t("Show on profile")}
                </button>
              )}
          </div>
        ))}
      </div>
    </div>
  )
}

// Every layer of the design, top of the flag first: the symbols, emblems,
// coats of arms and pictures placed on it, then each piece of the flag's own
// artwork (Andorra's crest is a hundred-odd pieces). Tap to select (the flag
// lights it up; a tap on the flag lights up its row), the eye hides it, the
// grip drags it up or down, and "Select several" picks a group to hide, move,
// recolour or delete together.
const PIECES_SHOWN = 24
function LayersPanel({ overlays, partRows, sel, multi, wide, onMulti, name, sub, preview, onPickOv, onPickPart, onClear, onHide, onMove, onPlace, onDuplicate, onDelete, onEdit, onLock, baseLocked, onBaseLock, armsOpen, onArmsToggle, armsParts, liftFor, picture, busy }: {
  overlays: Overlay[]; partRows: PartRow[]; sel: Sel; multi: boolean; wide: boolean; onMulti: (on: boolean) => void
  /** The flag is a picture (a Codex flag that isn't drawn in shapes): it has no pieces. */
  picture: boolean
  /** Whether a finger (or the mouse) is down on the flag right now. */
  busy: () => boolean
  /** Lock a layer in place, or unlock it; the same for the flag's own artwork (all its pieces). */
  onLock: (id: string) => void; baseLocked: boolean; onBaseLock: () => void
  armsOpen: (id: string) => boolean; onArmsToggle: (id: string) => void; armsParts: (o: Overlay) => ReactNode
  name: (o: Overlay) => string; sub: (o: Overlay) => string; preview: (o: Overlay) => { vb: string; html: { __html: string }; t?: string }
  onPickOv: (id: string) => void; onPickPart: (i: number) => void; onClear: () => void
  onHide: (ov: string[], parts: number[]) => void; onMove: (ids: string[], dir: 1 | -1) => void; onPlace: (id: string, to: number) => void
  onDuplicate: (ids: string[]) => void; onDelete: (ids: string[]) => void; onEdit: () => void
  /** A piece of the flag that can be lifted out into a layer of its own (the eagle). */
  liftFor: (i: number) => { label: string; run: () => void } | null
}) {
  const top = [...overlays].reverse()
  const ovOn = new Set(selOvIds(sel)), partOn = new Set(selPartIds(sel))
  const [allPieces, setAllPieces] = useState(false)
  // A piece picked on the flag further down the list opens the list to it.
  const lastOn = sel?.k === "part" ? partRows.findIndex(r => r.i === sel.i) : -1
  const showAll = allPieces || lastOn >= PIECES_SHOWN || partRows.length <= PIECES_SHOWN + 4
  const pieces = showAll ? partRows : partRows.slice(0, PIECES_SHOWN)

  // Bring the selected row into view when it was picked on the flag. Picked by
  // a finger still on the flag (a layer dragged there), it waits till the
  // finger lifts: on a phone scrolled to the top the flag isn't pinned yet, so
  // scrolling the page then would move the flag out from under the finger.
  const listRef = useRef<HTMLDivElement>(null)
  const selKey = JSON.stringify(sel)
  useEffect(() => {
    const show = () => {
      const row = listRef.current?.querySelector<HTMLElement>(".fs-prow.on") ?? listRef.current?.querySelector<HTMLElement>(".fs-lrow.on")
      row?.scrollIntoView?.({ block: "nearest" })
    }
    if (!busy()) { show(); return }
    let frame = 0
    const off = () => { window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true) }
    const up = () => { off(); frame = requestAnimationFrame(show) }
    window.addEventListener("pointerup", up, true)
    window.addEventListener("pointercancel", up, true)
    return () => { off(); cancelAnimationFrame(frame) }
  }, [selKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // Drag to reorder by the grip: rows are all one height, so the finger's
  // travel says how many places it moved; the rows in between make room.
  const [drag, setDrag] = useState<{ id: string; from: number; y0: number; dy: number; h: number; block: number } | null>(null)
  const target = drag ? Math.max(0, Math.min(top.length - 1, drag.from + Math.round(drag.dy / drag.h))) : -1
  const shift = (k: number) => {
    if (!drag) return 0
    if (k === drag.from) return drag.dy
    if (drag.from < target && k > drag.from && k <= target) return -drag.block
    if (drag.from > target && k < drag.from && k >= target) return drag.block
    return 0
  }
  // iOS Safari scrolls the page under a finger on the grip unless the touch is cancelled.
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const stop = (e: TouchEvent) => { if ((e.target as Element | null)?.closest?.(".fs-lgrip")) e.preventDefault() }
    el.addEventListener("touchstart", stop, { passive: false })
    return () => el.removeEventListener("touchstart", stop)
  }, [])

  const pickedOv = top.filter(o => ovOn.has(o.id))
  const pickedParts = partRows.filter(r => partOn.has(r.i))
  const count = pickedOv.length + pickedParts.length
  const single = sel?.k === "ov" ? pickedOv[0] : undefined
  const singlePart = sel?.k === "part" ? pickedParts[0] : undefined
  const allHidden = count > 0 && pickedOv.every(o => o.hidden) && pickedParts.every(r => r.hidden)
  const ovIds = pickedOv.map(o => o.id), partIds = pickedParts.map(r => r.i)
  // A colour picked on the strip takes in locked layers too (to recolour them); deleting them together leaves those.
  const delIds = pickedOv.filter(o => !o.locked).map(o => o.id)

  const eye = (hidden: boolean, label: string, onClick: () => void) => (
    <button className="fs-leye" aria-label={hidden ? t("Show {name}", { name: label }) : t("Hide {name}", { name: label })} aria-pressed={hidden} title={hidden ? t("Show") : t("Hide")} onClick={onClick}>
      {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  )
  // "Lock layer": the padlock beside the eye. Locked, it stays put and taps on the flag go through it.
  const lock = (locked: boolean, label: string, onClick: () => void) => (
    <button className="fs-leye fs-llock" aria-label={t("Lock layer: {name}", { name: label })} aria-pressed={locked}
      title={locked ? t("Locked in place. Tap to unlock") : t("Lock layer: it stays put, and taps on the flag go through it")} onClick={onClick}>
      {locked ? <Lock size={18} /> : <LockOpen size={18} />}
    </button>
  )
  // Picking several: a locked layer shows its padlock where the tick would go.
  const check = (on: boolean, locked = false) => multi && (locked
    ? <span className="fs-lcheck locked" aria-hidden="true"><Lock size={12} /></span>
    : <span className={`fs-lcheck${on ? " on" : ""}`} aria-hidden="true">{on && <Check size={14} strokeWidth={3} />}</span>)
  const colourBtn = !wide && <IconBtn label={t("Change its colour")} text={t("Colour")} onClick={onEdit}><Palette size={15} /></IconBtn>

  return (
    <div className="fs-panel fs-layers" ref={listRef}>
      <div className="fs-lhead">
        <h2 className="fs-h">{t("Layers · top first")}</h2>
        <button className={`fs-pill${multi ? " on" : ""}`} aria-pressed={multi} onClick={() => onMulti(!multi)}>{multi ? t("Done") : t("Select several")}</button>
      </div>
      <span style={{ fontSize: 12, color: T.muted, marginTop: -4 }}>
        {multi ? t("Tap layers to pick them, here or on the flag. Then hide, recolour, move or delete them together. Locked layers stay out.")
          : t("Tap a layer to select it; drag the grip to move it up or down. The eye hides it. The padlock locks it in place: taps on the flag go through it, but it still takes new colours.")}
      </span>

      {/* Several picked: one row of actions that stays in reach while the list scrolls. */}
      {(multi || sel?.k === "multi" || sel?.k === "color") && count > 0 && (
        <div className="fs-lbar" role="toolbar" aria-label={t("Picked layers")}>
          <b>{sel?.k === "color" ? sel.hex.toUpperCase() : t("{n} picked", { n: count })}</b>
          <IconBtn label={allHidden ? t("Show them") : t("Hide them")} onClick={() => onHide(ovIds, partIds)}>{allHidden ? <Eye size={16} /> : <EyeOff size={16} />}</IconBtn>
          {delIds.length > 0 && <IconBtn label={t("Delete them")} onClick={() => onDelete(delIds)}><Trash2 size={16} /></IconBtn>}
          {!wide && <IconBtn label={t("Colour, outline and more")} onClick={onEdit}><Palette size={16} /></IconBtn>}
          <IconBtn label={t("Clear selection")} onClick={onClear}><X size={16} /></IconBtn>
        </div>
      )}

      {top.length > 0 && (
        <div className="fs-lgroup" role="list" aria-label={t("Layers on the flag")}>
          {top.map((o, k) => {
            const on = ovOn.has(o.id), p = preview(o), open = single?.id === o.id && !multi
            return (
              <div key={o.id} role="listitem" className={`fs-litem${drag?.id === o.id ? " lifted" : ""}`}
                style={drag ? { transform: `translateY(${shift(k)}px)` } : undefined}>
                <div className={`fs-lrow${on ? " on" : ""}${o.hidden ? " off" : ""}${o.locked ? " locked" : ""}`}>
                  {!multi && (
                    <button className="fs-lgrip" aria-label={t("Drag to reorder {name}", { name: name(o) })} title={t("Drag to reorder")}
                      onPointerDown={e => {
                        e.currentTarget.setPointerCapture(e.pointerId)
                        if (!on) onPickOv(o.id) // the layer being dragged is the selected one
                        setDrag({ id: o.id, from: k, y0: e.clientY, dy: 0, h: 60, block: 60 })
                      }}
                      onPointerMove={e => {
                        if (drag?.id !== o.id) return
                        // Measured as it moves (its actions have opened under it by now): rows it
                        // passes move by its own height; it moves a place per other row's height.
                        // (A coat of arms' open parts list doesn't count: its row does.)
                        const item = e.currentTarget.closest(".fs-litem") as HTMLElement
                        const other = [...(item.parentElement?.children ?? [])].find(x => x !== item)?.querySelector<HTMLElement>(".fs-lrow")
                        setDrag({ ...drag, dy: e.clientY - drag.y0, h: (other?.offsetHeight ?? 56) + 4, block: item.offsetHeight + 4 })
                      }}
                      onPointerUp={() => {
                        if (drag && target !== drag.from) onPlace(drag.id, top.length - 1 - target)
                        setDrag(null)
                      }}
                      onPointerCancel={() => setDrag(null)}>
                      <GripVertical size={18} />
                    </button>
                  )}
                  <button className="fs-lmain" aria-pressed={on} onClick={() => onPickOv(o.id)}>
                    {check(on, !!o.locked)}
                    <svg className="fs-lprev" viewBox={p.vb} aria-hidden="true"><g transform={p.t} dangerouslySetInnerHTML={p.html} /></svg>
                    <span className="fs-ltext"><b>{name(o)}</b><small>{o.hidden ? `${t("Hidden")} · ` : ""}{o.locked ? `${t("Locked")} · ` : ""}{sub(o)}</small></span>
                  </button>
                  {o.kind === "arms" && !multi && (
                    <button className="fs-lchev" aria-expanded={armsOpen(o.id)} aria-label={armsOpen(o.id) ? t("Hide the parts of {name}", { name: name(o) }) : t("Show the parts of {name}", { name: name(o) })}
                      title={armsOpen(o.id) ? t("Hide its parts") : t("Its parts: hide or recolour them")} onClick={() => onArmsToggle(o.id)}>
                      <ChevronDown size={18} />
                    </button>
                  )}
                  {lock(!!o.locked, name(o), () => onLock(o.id))}
                  {eye(!!o.hidden, name(o), () => onHide([o.id], []))}
                </div>
                {open && (
                  <div className="fs-lacts" role="toolbar" aria-label={t("{name}: actions", { name: name(o) })}>
                    <IconBtn label={t("Bring forward")} onClick={() => onMove([o.id], 1)} disabled={k === 0}><ArrowUp size={16} /></IconBtn>
                    <IconBtn label={t("Send backward")} onClick={() => onMove([o.id], -1)} disabled={k === top.length - 1}><ArrowDown size={16} /></IconBtn>
                    <IconBtn label={t("Duplicate")} onClick={() => onDuplicate([o.id])}><Copy size={16} /></IconBtn>
                    <IconBtn label={t("Delete")} onClick={() => onDelete([o.id])}><Trash2 size={16} /></IconBtn>
                    {colourBtn}
                  </div>
                )}
                {o.kind === "arms" && !multi && armsOpen(o.id) && armsParts(o)}
              </div>
            )
          })}
        </div>
      )}

      <div className="fs-lsub">
        <div className="fs-lsubhead">
          <h3 className="fs-h">{t(["The flag · {n} piece", "The flag · {n} pieces"], { n: partRows.length })}</h3>
          {lock(baseLocked, t("the flag"), onBaseLock)}
        </div>
        <span style={{ fontSize: 12, color: T.muted }}>
          {t("Its own artwork, top first. Select a piece to recolour it, or hide it to see what's under it.")}
          {" "}{baseLocked ? t("Locked: taps on the flag only pick the layers above it.") : t("The padlock locks it all, so taps on the flag only pick layers.")}
        </span>
      </div>
      <div className="fs-lgroup" role="list" aria-label={t("Pieces of the flag")}>
        {pieces.map(r => {
          const on = partOn.has(r.i)
          return (
            <div key={r.i} role="listitem" className="fs-litem">
              <div className={`fs-lrow${on ? " on" : ""}${r.hidden ? " off" : ""}`}>
                {!multi && <span className="fs-lgap" aria-hidden="true" />}
                <button className="fs-lmain" aria-pressed={on} onClick={() => onPickPart(r.i)}>
                  {check(on, baseLocked)}
                  <svg className="fs-lprev" viewBox={r.vb} aria-hidden="true"><g dangerouslySetInnerHTML={r.html} /></svg>
                  <span className="fs-ltext"><b>{r.name}</b><small>{r.hidden ? t("Hidden") : r.hex ? r.hex.toUpperCase() : t("No colour")}</small></span>
                </button>
                {eye(r.hidden, r.name, () => onHide([], [r.i]))}
              </div>
              {singlePart?.i === r.i && !multi && (() => {
                const l = liftFor(r.i)
                return (l || !wide) && (
                  <div className="fs-lacts">
                    {l && <IconBtn label={t("{action}: lift it out of the flag into a layer of its own", { action: l.label })} text={l.label} onClick={l.run}><Move size={15} /></IconBtn>}
                    {colourBtn}
                  </div>
                )
              })()}
            </div>
          )
        })}
      </div>
      {!showAll && (
        <button className="fs-secondary" onClick={() => setAllPieces(true)}>{t("Show all {n} pieces", { n: partRows.length })}</button>
      )}
      {!partRows.length && <span role="status" style={{ fontSize: 13, color: T.muted }}>{picture ? t("This flag is a picture, so it has no pieces to recolour.") : t("Loading the flag's pieces…")}</span>}
    </div>
  )
}

// A coat of arms' parts, top first (Andorra: its frame, the cows, the
// quarters…), each with a picture of it, an eye to leave it out and a swatch
// for its main colour. Tap a part to see where it is on the flag.
function ArmsPartsList({ o, name, state, named, picked, onPick, onHide, onColour, onReset, onRetry }: {
  o: Overlay; name: string; state: "ready" | "loading" | "failed"; named: boolean; picked?: string
  onPick: (part: string) => void; onHide: (part: string) => void; onColour: (part: string, hex: string) => void
  onReset: (part: string) => void; onRetry: () => void
}) {
  const [picking, setPicking] = useState<string | null>(null)
  const code = o.arms ?? ""
  const rows = useMemo(() => (state === "ready" && named ? (armsPartIds(code) ?? []).map(id => ({
    id, name: armsPartName(code, id), hidden: !!o.edits?.hidden?.includes(id), hex: armsPartColour(o, id),
    changed: typeof o.edits?.recolor?.[id] === "string", preview: armsPartPreviewUrl(o, id),
  })) : null), [code, o.edits, state, named]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!rows) {
    return (
      <div className="fs-parts">
        {state === "failed" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="fs-pnote">{t("Its parts didn't load. Check your connection.")}</span>
            <button className="fs-mini" onClick={onRetry}><RefreshCw size={12} /> {t("Try again")}</button>
          </div>
        ) : <span role="status" className="fs-pnote">{t("Loading its parts…")}</span>}
      </div>
    )
  }
  return (
    <div className="fs-parts" role="list" aria-label={t("Parts of the {name}", { name })}>
      <span className="fs-pnote">{t(["{n} part, top first. Tap one to find it on the flag.", "{n} parts, top first. Tap one to find it on the flag."], { n: rows.length })}</span>
      {rows.map(r => {
        const on = picked === r.id, open = picking === r.id
        return (
          <div key={r.id} role="listitem" className="fs-litem">
            <div className={`fs-lrow fs-prow${on ? " on" : ""}${r.hidden ? " off" : ""}`}>
              <button className="fs-lmain" aria-pressed={on} onClick={() => onPick(r.id)}>
                {r.preview ? <img className="fs-pprev" src={r.preview} alt="" decoding="async" /> : <span className="fs-pprev" />}
                <span className="fs-ltext"><b>{r.name}</b><small>{r.hidden ? t("Hidden") : `${r.hex?.toUpperCase() ?? ""}${r.changed ? t(" · changed") : ""}`}</small></span>
              </button>
              <button className="fs-pswatch" aria-expanded={open} aria-label={t("Colour of {name}", { name: r.name })} title={t("Change its colour")}
                onClick={() => { setPicking(open ? null : r.id); if (!open && !on) onPick(r.id) }}>
                <span style={{ background: r.hex ?? "transparent" }} />
              </button>
              <button className="fs-leye" aria-label={r.hidden ? t("Show {name}", { name: r.name }) : t("Hide {name}", { name: r.name })} aria-pressed={r.hidden} title={r.hidden ? t("Show") : t("Hide")} onClick={() => onHide(r.id)}>
                {r.hidden ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {(open || r.changed) && (
              <div className="fs-pacts">
                {open && <PaletteGrid value={r.hex} onPick={hex => onColour(r.id, hex)} label={t("Colours for {name}", { name: r.name })} />}
                {r.changed && (
                  <button className="fs-mini" onClick={() => onReset(r.id)} aria-label={t("Reset the colour of {name}", { name: r.name })}><RefreshCw size={12} /> {t("Reset")}</button>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function EmblemsPanel({ mode, onMode, arms, onAdd, onAddArms, onError }: {
  mode: "flags" | "arms"; onMode: (m: "flags" | "arms") => void; arms: ArmsState
  onAdd: (code: string) => void; onAddArms: (a: ArmsEntry) => void; onError: (msg: string) => void
}) {
  const [q, setQ] = useState("")
  const fq = fold(q.trim())
  // A–Z by the name shown, and found by it or the English one.
  const list = useMemo(() => EMBLEM_LIST.map(e => ({ ...e, shown: emblemCountry(e.code) })).filter(e => !fq || fold(e.shown).includes(fq) || fold(e.name).includes(fq))
    .sort((a, b) => a.shown.localeCompare(b.shown, lang())), [fq])
  // Coats of arms are listed and searched by the country's name.
  const armsList = useMemo(() => (arms.list ?? []).map(a => ({ ...a, shown: countryName(a.code, a.country) })).filter(a => !fq || fold(a.shown).includes(fq) || fold(a.country).includes(fq))
    .sort((a, b) => a.shown.localeCompare(b.shown, lang())), [arms.list, fq])
  const download = async (code: string) => {
    try {
      const { blob } = await emblemPng(code, 1024)
      downloadBlob(blob, `${code}-emblem.png`)
    } catch { onError(t("That emblem didn't download. Check your connection and try again.")) }
  }
  return (
    <div className="fs-panel">
      <div className="fs-chips" role="radiogroup" aria-label={t("Which emblems")}>
        <button role="radio" aria-checked={mode === "flags"} className={`fs-pill${mode === "flags" ? " on" : ""}`} onClick={() => onMode("flags")}>{t("Flag emblems")}</button>
        <button role="radio" aria-checked={mode === "arms"} className={`fs-pill${mode === "arms" ? " on" : ""}`} onClick={() => onMode("arms")}>{t("Coats of arms")}</button>
      </div>
      <label className="fs-searchbox">
        <Search size={16} color={T.muted} aria-hidden="true" />
        <input id="fs-emblem-search" className="fs-search bare" value={q} onChange={e => setQ(e.target.value)}
          placeholder={mode === "flags" ? t("Search {n} emblems", { n: EMBLEMS.length }) : t("Search by country")}
          aria-label={mode === "flags" ? t("Search emblems") : t("Search coats of arms by country")} />
      </label>
      {mode === "flags" ? (
        <>
          <div className="fs-egrid">
            {list.map(e => (
              <div key={e.code} className="fs-card fs-emb">
                <button className="fs-mine-open" onClick={() => onAdd(e.code)} aria-label={t("Add the {country} emblem", { country: e.shown })}>
                  <ArtTile src={`/emblems/${e.code}.svg`} light={e.light} />
                  <span>{e.shown}</span>
                </button>
                <button className="fs-mini" onClick={() => download(e.code)} aria-label={t("Download the {country} emblem as PNG", { country: e.shown })}>
                  <Download size={12} /> PNG
                </button>
              </div>
            ))}
          </div>
          {!list.length && <span style={{ fontSize: 13, color: T.muted }}>{t("No emblem matches \"{q}\".", { q })}</span>}
          <span style={{ fontSize: 12, color: T.muted }}>
            {t("Tap an emblem to put it on your flag. Emblems are cut from the flags in Globalio (flag-icons artwork, MIT licence). Real national emblems can have legal limits on use, so keep them to creative and fictional flags.")}
          </span>
        </>
      ) : !arms.list ? (
        arms.failed ? (
          <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
            <span style={{ fontSize: 13, color: T.muted }}>{t("The coats of arms didn't load. Check your connection and try again.")}</span>
            <button className="fs-mini" onClick={arms.retry}><RefreshCw size={12} /> {t("Try again")}</button>
          </div>
        ) : <span role="status" style={{ fontSize: 13, color: T.muted }}>{t("Loading coats of arms…")}</span>
      ) : (
        <>
          <div className="fs-egrid">
            {armsList.map(a => (
              <button key={a.code} className="fs-card fs-emb" onClick={() => onAddArms(a)} aria-label={t("{country}: add the {name}", { country: a.shown, name: midSentence(armsName(a)!) })} title={armsName(a)}>
                <ArtTile src={a.thumb} light={a.light} />
                <span>{a.shown}</span>
              </button>
            ))}
          </div>
          {!armsList.length && <span style={{ fontSize: 13, color: T.muted }}>{t("No country matches \"{q}\".", { q })}</span>}
          <span style={{ fontSize: 12, color: T.muted }}>
            {t("Tap a coat of arms to put it on your flag. The pictures come from Wikimedia Commons; each one's author and licence show when you select it, and under Export. Real national arms can have legal limits on use, so keep them to creative and fictional flags.")}
          </span>
        </>
      )}
    </div>
  )
}

/** Leaving the studio with changes that aren't in My flags: save first, leave
 *  without saving, or stay. `lost`: the flags it's about, the one being
 *  edited first when it's one of them; any other is a flag opened over since,
 *  which Undo could still bring back. Escape stays. */
function AskDialog({ lost, current, saved, onChoose }: { lost: Design[]; current: string; saved: Design[]; onChoose: (c: "save" | "discard" | "stay") => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const choose = useRef(onChoose)
  choose.current = onChoose
  // Focus moves in and stays inside; the studio's shortcuts wait underneath.
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>("button")?.focus()
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation()
      if (e.key === "Escape") { e.preventDefault(); choose.current("stay"); return }
      keepTabInside(e, ref.current)
    }
    window.addEventListener("keydown", onKey, true)
    return () => { window.removeEventListener("keydown", onKey, true); back?.focus?.() }
  }, [])
  const here = lost.some(d => d.id === current)
  const others = lost.filter(d => d.id !== current)
  const name = others.length === 1 ? others[0].name.trim() || t("Untitled") : ""
  const n = others.length
  const changed = here && saved.some(d => d.id === current)
  const text = !n
    ? (changed ? t("Your latest changes to this flag aren't in My flags yet.") : t("This flag isn't in My flags yet."))
    : here
      ? (n === 1 ? t("This flag and “{name}” aren't in My flags yet. Undo brings it back while you're here, but not once you leave.", { name })
        : t("This flag and {n} flags you changed earlier aren't in My flags yet. Undo brings them back while you're here, but not once you leave.", { n }))
      : n === 1 ? t("“{name}” isn't in My flags yet. Undo brings it back while you're here, but not once you leave.", { name })
        : t("{n} flags you changed earlier aren't in My flags yet. Undo brings them back while you're here, but not once you leave.", { n })
  return (
    <div className="fs-ask-layer">
      <div className="fs-ask-scrim" onClick={() => onChoose("stay")} aria-hidden="true" />
      <div ref={ref} className="fs-ask" role="alertdialog" aria-modal="true" aria-labelledby="fs-ask-title" aria-describedby="fs-ask-text">
        <h2 id="fs-ask-title">{t("Leave without saving?")}</h2>
        <p id="fs-ask-text">{text}</p>
        <button className="fs-primary" onClick={() => onChoose("save")}><Save size={17} /> {lost.length > 1 ? t("Save {n} flags and leave", { n: lost.length }) : t("Save and leave")}</button>
        <button className="fs-secondary" onClick={() => onChoose("discard")}>{t("Leave without saving")}</button>
        <button className="fs-secondary quiet" onClick={() => onChoose("stay")}>{t("Keep editing")}</button>
      </div>
    </div>
  )
}

/** A library picture on its tile: a blank, pulsing tile while it loads, and
 *  never a broken-image icon if the file is missing. */
function ArtTile({ src, light }: { src: string; light?: boolean }) {
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading")
  // A picture already in the browser's cache can finish before React listens.
  const seen = useCallback((img: HTMLImageElement | null) => { if (img?.complete && img.naturalWidth > 0) setState("ready") }, [])
  return (
    <span className={`fs-tile${light ? " light" : ""}${state === "loading" ? " loading" : ""}`}>
      {state === "missing"
        ? <span className="fs-tile-missing">{t("No picture")}</span>
        : <img ref={seen} src={src} alt="" loading="lazy" decoding="async" style={{ opacity: state === "ready" ? 1 : 0 }}
            onLoad={() => setState("ready")} onError={() => setState("missing")} />}
    </span>
  )
}

/** The line under Export's credits: what comes from Wikimedia Commons, and
 *  whether to credit it. `flag`: the flag's own artwork (a Codex flag), whose
 *  licence may be unknown here (only its Commons page says). */
function creditNote(o: { flag: "" | "unknown" | "needs" | "free"; flags?: number; arms: boolean; art: boolean; artNeeds: boolean }): string {
  const several = (o.flags ?? 1) > 1
  const things = [o.flag ? (several ? t("these flags' artwork") : t("the flag's artwork")) : "", o.arms ? t("these coats of arms") : "", o.art ? t("these symbols") : ""].filter(Boolean)
  const joined = things.length > 1 ? `${things.slice(0, -1).join(", ")}${t(" and ")}${things[things.length - 1]}` : things[0] ?? ""
  const list = `${joined.charAt(0).toUpperCase()}${joined.slice(1)}`
  const many = things.length > 1 || o.arms || o.art || several
  const out = [many ? t("{list} come from Wikimedia Commons.", { list }) : t("{list} comes from Wikimedia Commons.", { list })]
  if (o.flag === "unknown") out.push(several ? t("Each flag's page there gives its licence.") : t("The flag's page there gives its licence."))
  if (o.flag === "unknown") out.push(many ? t("Credit them when you post your flag.") : t("Credit it when you post your flag."))
  else if (o.flag === "needs" || o.arms || o.artNeeds) out.push(many ? t("Credit them when you post your flag; the nation card does it for you.") : t("Credit it when you post your flag; the nation card does it for you."))
  else out.push(many ? t("Their licences ask for no credit, though it's kind to give one.") : t("Its licence asks for no credit, though it's kind to give one."))
  return out.join(" ")
}

/** "Image: Wikimedia Commons ↗ · Sodacan · CC BY-SA 3.0", as the Codex credits a coat of arms. */
function ArmsCreditText({ c }: { c: ArmsCredit }) {
  return (
    <span className="fs-credit">
      {tr("Image: {link}", { link: <a href={c.commons} target="_blank" rel="noopener noreferrer">Wikimedia Commons ↗</a> })}
      {c.author && <> · {c.author}</>}
      {" · "}
      {c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer">{c.licence}</a> : c.licence}
    </span>
  )
}

// A friendly score against NAVA's five rules of flag design (Good Flag, Bad
// Flag), in their order, then whether it's still a template. Advice, never a
// block. A `hint` row isn't scored: meaning can only be guessed at, and the
// lookalike check takes a moment (src/components/FlagStudioTwins.tsx).
function DesignCheck({ design, colours, parts, hasText, baseText }: { design: Design; colours: number; parts: number; hasText: boolean; baseText: string | null }) {
  const total = parts + design.overlays.length
  const detailed = hasText || design.overlays.some(o => o.kind === "emblem" || o.kind === "arms" || (o.kind === "piece" && !!o.piece?.e)) || parts > 40
  const untouched = /^(flag|real):/.test(design.base) && !Object.keys(design.parts).length && !design.overlays.length && !design.ratio
  const twins = useFlagTwins(design, baseText)
  const checks: { ok: boolean; warn?: boolean; hint?: boolean; text: string }[] = [
    total <= 14
      ? { ok: true, text: t("Simple enough to draw from memory") }
      : { ok: false, warn: total <= 40, text: total <= 40 ? t("Getting busy. Fewer parts read better from far away") : t("Very detailed. Simple flags are easier to remember") },
    meaningCheck(design),
    colours >= 2 && colours <= 3
      ? { ok: true, text: t("{n} colours. Two or three is the sweet spot", { n: colours }) }
      : colours < 2
        ? { ok: false, warn: true, text: t("One colour. Add a second so it stands out") }
        : { ok: false, warn: colours === 4, text: t("{n} colours. Try cutting back to three", { n: colours }) },
    detailed
      ? { ok: false, warn: true, text: hasText ? t("Lettering is hard to read on a flag in the wind") : t("A detailed crest looks great up close but blurs from far away") }
      : { ok: true, text: t("No lettering or seals") },
    distinctiveCheck(twins.state),
    untouched
      ? { ok: false, warn: true, text: t("Still the original flag. Change something to make it yours") }
      : { ok: true, text: t("Your own design") },
  ]
  const scored = checks.filter(c => !c.hint)
  const score = Math.round(scored.reduce((n, c) => n + (c.ok ? 1 : c.warn ? 0.5 : 0), 0) / scored.length * 100)
  return (
    <div className="fs-check">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 className="fs-h">{t("Design check")}</h2>
        <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 24, color: T.text, fontVariantNumeric: "tabular-nums" }}>{score}</span>
      </div>
      <TwinCard state={twins.state} innerRef={twins.ref} />
      <ul>
        {checks.map(c => (
          <li key={c.text}><span className="fs-dot" style={c.hint ? { boxShadow: `inset 0 0 0 1.5px ${T.muted}` } : { background: c.ok ? T.green : c.warn ? T.amber : T.danger }} />{c.text}</li>
        ))}
      </ul>
      <span style={{ fontSize: 12, color: T.muted }}>{tr("The five rules of {link}, plus one: make it your own.", { link: <a href="https://nava.org/good-flag-bad-flag" target="_blank" rel="noopener noreferrer" style={{ color: T.text, fontWeight: 600 }}>Good Flag, Bad Flag ↗</a> })}</span>
    </div>
  )
}

function DesignThumb({ design }: { design: Design }) {
  const [uri, setUri] = useState<string | null>(null)
  // An object URL, not a data URL: a coat of arms can make the SVG a megabyte or more.
  useEffect(() => {
    let live = true, url = ""
    Promise.all([loadBase(design), ensureEmblems(design)])
      .then(([t]) => {
        if (!live) return
        url = URL.createObjectURL(new Blob([composeFull(t, design).svg], { type: "image/svg+xml" }))
        setUri(url)
      }).catch(() => {})
    return () => { live = false; if (url) URL.revokeObjectURL(url) }
  }, [design])
  return uri ? <img src={uri} alt="" className="fs-thumb" /> : <div className="fs-thumb" style={{ background: T.surfaceHi }} />
}

// ── Small controls ─────────────────────────────────────────────────────────

function TabBar({ tabs, tab, onTab, innerRef }: { tabs: [Tab, string][]; tab: Tab; onTab: (t: Tab) => void; innerRef?: RefObject<HTMLDivElement | null> }) {
  // Keep the active tab in view when the studio switches tabs by itself
  // (adding a symbol jumps to Edit), scrolling only the tab row sideways.
  const own = useRef<HTMLDivElement>(null)
  const ref = innerRef ?? own
  useEffect(() => {
    const row = ref.current
    const on = row?.querySelector<HTMLElement>("[aria-selected='true']")
    if (!row || !on) return
    const left = on.offsetLeft - row.offsetLeft, right = left + on.offsetWidth
    if (left < row.scrollLeft) row.scrollTo({ left: left - 8, behavior: "smooth" })
    else if (right > row.scrollLeft + row.clientWidth) row.scrollTo({ left: right - row.clientWidth + 8, behavior: "smooth" })
  }, [tab])
  return (
    <div className="fs-tabs" role="tablist" ref={ref}>
      {tabs.map(([t, label]) => (
        <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => onTab(t)}>{label}</button>
      ))}
    </div>
  )
}

/** The flag colours and a custom colour: Edit's palette, also a part's colour picker in Layers. */
function PaletteGrid({ value, onPick, inputId, label }: { value: string | null; onPick: (hex: string) => void; inputId?: string; label?: string }) {
  return (
    <div className="fs-palette" role="group" aria-label={label}>
      {FLAG_PALETTE.map(c => (
        <button key={c} className={`fs-chip big${value === c.toLowerCase() ? " on" : ""}`} style={{ background: c }}
          aria-label={t("Colour {hex}", { hex: c })} title={c} onClick={() => onPick(c)} />
      ))}
      <label className="fs-chip big fs-custom" title={t("Pick any colour")}>
        <input type="color" id={inputId} aria-label={t("Pick any colour")} value={value ?? "#888888"}
          onChange={e => onPick(e.target.value)} />
      </label>
    </div>
  )
}

/** `pressed`: an on/off button (a flip), shown pressed when on. `keys`: its keyboard shortcut. */
function IconBtn({ label, text, onClick, disabled, pressed, keys, children }:
  { label: string; text?: string; onClick: () => void; disabled?: boolean; pressed?: boolean; keys?: string; children: ReactNode }) {
  return (
    <button className={`fs-btn${pressed ? " on" : ""}`} onClick={onClick} disabled={disabled} aria-label={label} aria-pressed={pressed}
      aria-keyshortcuts={keys} title={keys ? `${label} (${keys === "Space" ? t("Space") : keys})` : label}>
      {children}{text && <span>{text}</span>}
    </button>
  )
}

/** A number to type, kept between min and max; it takes effect on Enter or
 *  when the field is left. Remount it (a new key) when the value changes elsewhere. */
function CountField({ value, min, max, label, onChange }: { value: number; min: number; max: number; label: string; onChange: (n: number) => void }) {
  const [text, setText] = useState(String(value))
  const done = () => {
    const n = parseInt(text, 10)
    if (Number.isFinite(n)) { const c = Math.max(min, Math.min(max, n)); setText(String(c)); if (c !== value) onChange(c) } else setText(String(value))
  }
  return (
    <input className="fs-count" type="text" inputMode="numeric" pattern="[0-9]*" aria-label={t("{label} ({min} to {max})", { label, min, max })} value={text}
      onChange={e => setText(e.target.value.replace(/\D/g, "").slice(0, 2))} onBlur={done}
      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); done() } }} />
  )
}

/** `shown`: what the slider's value reads as, when it isn't the number itself (a stretch's percentage). */
function Slider({ id, label, min, max, value, suffix = "", shown, disabled, onChange, onStart, onEnd }:
  { id: string; label: string; min: number; max: number; value: number; suffix?: string; shown?: string; disabled?: boolean; onChange: (v: number) => void; onStart: () => void; onEnd: () => void }) {
  return (
    <div className={disabled ? "fs-slider off" : "fs-slider"} style={{ display: "grid", gap: 4 }}>
      <label htmlFor={id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, color: T.muted }}>
        <span>{label}</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{shown ?? `${value}${suffix}`}</span>
      </label>
      <input id={id} type="range" min={min} max={max} value={value} aria-valuetext={shown} disabled={disabled}
        onPointerDown={onStart} onPointerUp={onEnd} onKeyUp={onEnd} onBlur={onEnd}
        onKeyDown={e => { if (/^(Arrow|Page|Home$|End$)/.test(e.key)) onStart() }}
        onChange={e => onChange(Number(e.target.value))} style={{ width: "100%", accentColor: ACC }} />
    </div>
  )
}

const CSS = `
.fs-root { min-height: 100vh; background: ${T.bg}; color: ${T.text}; }
.fs-name { border: 1px dashed transparent; background: transparent; border-radius: 8px; padding: 2px 6px; margin-left: -6px; min-width: 0; width: 100%; outline: none; text-overflow: ellipsis; }
.fs-name:hover, .fs-name:focus { border-color: ${T.lineHi}; background: ${T.bg}; }
.fs-btn { display: inline-flex; align-items: center; gap: 6px; height: 44px; min-width: 44px; justify-content: center; padding: 0 12px; border-radius: 10px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; font-size: 13px; font-weight: 600; cursor: pointer; flex: none; }
.fs-btn:hover:not(:disabled) { border-color: ${T.lineHi}; }
.fs-btn:disabled { opacity: .4; cursor: default; }
.fs-btn.on, .fs-btn.on:hover:not(:disabled) { border-color: ${T.text}; background: ${T.text}; color: ${T.surface}; }
/* Reroll, the two flips and Mirror: one row, even at the desktop panel's width. */
.fs-otools { display: grid; grid-template-columns: 1fr 44px 44px 1fr; gap: 6px; }
.fs-otools .fs-btn { padding: 0 8px; min-width: 0; }
.fs-otools.no-reroll { grid-template-columns: 44px 44px 1fr; }
.fs-grid { display: grid; grid-template-columns: 340px minmax(0, 1fr) 300px; min-height: calc(100vh - var(--fs-head, 78px)); }
.fs-left { border-right: 1px solid ${T.line}; background: ${T.surface}; max-height: calc(100vh - var(--fs-head, 78px)); overflow: auto; position: sticky; top: 0; }
.fs-right { border-left: 1px solid ${T.line}; background: ${T.surface}; display: grid; align-content: start; max-height: calc(100vh - var(--fs-head, 78px)); overflow: auto; position: sticky; top: 0; }
.fs-right .fs-panel + .fs-panel { border-top: 1px solid ${T.line}; }
.fs-stage { background: ${T.void}; display: flex; flex-direction: column; min-width: 0; position: relative; }
.fs-grid > .fs-stage { position: sticky; top: 0; height: calc(100vh - var(--fs-head, 78px)); align-self: start; }
.fs-table { flex: 1; display: grid; place-items: center; padding: 28px 16px; overflow: hidden;
  background-image: linear-gradient(${tint(T.text, 0.06)} 1px, transparent 1px), linear-gradient(90deg, ${tint(T.text, 0.06)} 1px, transparent 1px);
  background-size: 24px 24px; }
.fs-flag { position: relative; box-shadow: 0 12px 30px -14px rgba(31,58,60,.55); background: ${T.surfaceHi}; width: min(100%, 760px, calc(68vh * var(--r, 1.5))); }
.fs-base, .fs-base svg { display: block; width: 100%; height: 100%; }
.fs-base [data-p] { cursor: pointer; }
.fs-ov { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.fs-ov > path, .fs-ov > g { pointer-events: visiblePainted; cursor: grab; touch-action: none; }
.fs-ov > path:active, .fs-ov > g:active, .fs-ov > .fs-hit:active { cursor: grabbing; }
/* Every overlay's whole box (at least a fingertip across) can be grabbed. */
.fs-ov > .fs-hit { pointer-events: all; cursor: grab; touch-action: none; }
/* A layer locked in Layers takes no pointer: a touch goes through it. So does a locked flag's artwork. */
.fs-ov > g.fs-locked { pointer-events: none; cursor: default; }
.fs-base.locked [data-p] { cursor: default; }
.fs-lockbadge { pointer-events: none; }
.fs-lockbadge circle { fill: ${T.text}; opacity: .85; }
.fs-lockbadge svg { color: ${T.surface}; }
.fs-ov > .fs-border, .fs-ov > .fs-border-grip, .fs-ov .fs-handle { pointer-events: visiblePainted; touch-action: none; }
.fs-border.h, .fs-border-grip.h { cursor: ns-resize; } .fs-border.v, .fs-border-grip.v { cursor: ew-resize; }
.fs-grip { fill: ${T.surface}; stroke: ${T.text}; stroke-width: 1.5; vector-effect: non-scaling-stroke; opacity: .85; }
.fs-border-grip:hover .fs-grip { opacity: 1; fill: ${T.cyan}; }
.fs-box { fill: none; stroke: ${T.cyan}; stroke-width: 1.5; stroke-dasharray: 5 4; vector-effect: non-scaling-stroke; pointer-events: none; }
.fs-box.hidden { stroke: ${T.muted}; }
.fs-box.locked { stroke: ${T.text}; stroke-width: 2; stroke-dasharray: 6 4; }
.fs-knob { fill: ${T.surface}; stroke: ${T.cyan}; stroke-width: 2; vector-effect: non-scaling-stroke; }
.fs-handle { cursor: grab; } .fs-handle.resize { cursor: nwse-resize; } .fs-handle.del { cursor: pointer; }
.fs-handle.stretch.x { cursor: ew-resize; } .fs-handle.stretch.y { cursor: ns-resize; }
/* Stretch, in Edit: its heading and Reset shape on one line, then Width and Height. */
.fs-stretch { display: grid; gap: 8px; }
.fs-stretch .fs-sech .fs-h3 { margin: 0; }
.fs-del { fill: ${T.danger}; stroke: ${T.surface}; stroke-width: 2; vector-effect: non-scaling-stroke; }
.fs-del-x { stroke: ${T.surface}; stroke-width: 2; stroke-linecap: round; vector-effect: non-scaling-stroke; fill: none; }
.fs-lhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.fs-lbar { display: flex; align-items: center; gap: 4px; padding: 4px 4px 4px 12px; border: 1px solid ${T.line}; border-radius: 12px; background: ${T.bg}; z-index: 3; }
.fs-lbar > b { flex: 1; min-width: 0; font-size: 13px; color: ${T.text}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fs-lbar .fs-btn { border-color: transparent; background: transparent; }
.fs-litem { display: grid; gap: 4px; position: relative; }
.fs-litem.lifted { z-index: 2; }
.fs-lacts { display: flex; gap: 4px; flex-wrap: wrap; padding: 0 0 8px 48px; }
.fs-left .fs-lbar { position: sticky; top: 0; }
.fs-lgroup { display: grid; gap: 4px; }
.fs-lrow { display: flex; align-items: center; gap: 4px; min-height: 56px; border-radius: 10px; border: 1px solid transparent; position: relative; scroll-margin-bottom: 96px; }
.fs-lrow:hover { background: ${T.surfaceHi}; }
.fs-lrow.on { border-color: ${ACC}; background: ${T.surfaceHi}; }
.fs-litem.lifted .fs-lrow { background: ${T.surface}; border-color: ${T.lineHi}; }
.fs-lrow.off .fs-lprev, .fs-lrow.off .fs-ltext b { opacity: .45; }
.fs-lgrip, .fs-leye { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 8px; background: transparent; color: ${T.muted}; cursor: grab; touch-action: none; padding: 0; }
.fs-leye { cursor: pointer; touch-action: manipulation; }
.fs-leye[aria-pressed="true"] { color: ${T.text}; }
.fs-lgap { flex: none; width: 44px; }
.fs-lmain { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; min-height: 52px; border: 0; background: transparent; padding: 4px 0; text-align: left; color: inherit; font: inherit; cursor: pointer; }
.fs-lprev { flex: none; width: 48px; height: 36px; border-radius: 6px; background: ${tint(T.text, 0.1)}; box-shadow: 0 0 0 1px ${tint(T.text, 0.12)}; overflow: hidden; }
.fs-ltext { display: grid; min-width: 0; line-height: 1.3; }
.fs-ltext b { font-size: 13px; font-weight: 600; color: ${T.text}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fs-ltext small { font-size: 12px; color: ${T.muted}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fs-lcheck { flex: none; width: 24px; height: 24px; margin-left: 12px; border-radius: 6px; border: 2px solid ${T.lineHi}; display: grid; place-items: center; color: ${T.surface}; }
.fs-lcheck.on { background: ${T.text}; border-color: ${T.text}; }
.fs-lcheck.locked { border-color: transparent; color: ${T.muted}; }
.fs-lsub { display: grid; gap: 4px; border-top: 1px solid ${T.line}; padding-top: 12px; margin-top: 4px; }
/* The flag's own padlock sits in the rows' padlock column, left of the eyes. */
.fs-lsubhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-right: 49px; }
/* Narrow rows (a small phone, the desktop's left column): the 44px buttons sit edge to edge (their
   icons keep the space between them) and the preview is smaller, so a coat of arms' row, with its
   arrow, padlock and eye, still shows its name. */
.fs-left .fs-layers .fs-lrow { gap: 0; }
.fs-left .fs-layers .fs-lmain { gap: 8px; }
.fs-left .fs-layers .fs-lprev { width: 36px; height: 28px; }
.fs-left .fs-layers .fs-lsubhead { padding-right: 45px; }
@media (max-width: 380px) {
  .fs-layers .fs-lrow { gap: 0; }
  .fs-layers .fs-lmain { gap: 8px; }
  .fs-layers .fs-lprev { width: 36px; height: 28px; }
  .fs-layers .fs-lsubhead { padding-right: 45px; }
}
/* A coat of arms' parts, indented under its row. */
.fs-lchev { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 8px; background: transparent; color: ${T.muted}; cursor: pointer; padding: 0; touch-action: manipulation; }
.fs-lchev[aria-expanded="true"] { color: ${T.text}; }
.fs-lchev[aria-expanded="true"] svg { transform: rotate(180deg); }
.fs-lchev:hover, .fs-leye:hover, .fs-pswatch:hover { color: ${T.text}; }
.fs-parts { display: grid; gap: 4px; margin: 0 0 8px 20px; padding-left: 8px; border-left: 2px solid ${T.line}; min-width: 0; }
.fs-pnote { font-size: 12px; color: ${T.muted}; padding: 4px 0 4px 4px; }
.fs-prow { min-height: 52px; }
.fs-prow .fs-lmain { padding-left: 4px; }
.fs-pprev { flex: none; width: 40px; height: 40px; border-radius: 6px; background: ${tint(T.text, 0.1)}; box-shadow: 0 0 0 1px ${tint(T.text, 0.12)}; object-fit: contain; padding: 4px; box-sizing: border-box; display: block; }
.fs-lrow.off .fs-pprev { opacity: .45; }
.fs-pswatch { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 8px; background: transparent; cursor: pointer; padding: 0; touch-action: manipulation; }
.fs-pswatch > span { width: 28px; height: 28px; border-radius: 50%; box-shadow: 0 0 0 1px ${tint(T.text, 0.25)}; }
.fs-pswatch[aria-expanded="true"] > span { box-shadow: 0 0 0 2px ${T.surface}, 0 0 0 4px ${T.text}; }
.fs-pacts { display: grid; gap: 8px; padding: 0 0 8px 4px; justify-items: start; }
.fs-pacts .fs-palette { width: 100%; }
.fs-astrip { display: grid; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid ${T.line}; }
.fs-box.under { stroke: ${T.surface}; stroke-dasharray: none; stroke-width: 3.5; opacity: .9; }
.fs-card-preview { width: 100%; border-radius: 8px; box-shadow: 0 0 0 1px ${T.line}; display: block; }
.fs-facts { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 8px 12px; align-items: center; }
.fs-facts label { font-size: 13px; font-weight: 600; color: ${T.muted}; }
.fs-facts label.top { align-self: start; padding-top: 12px; }
.fs-fact-area { resize: none; line-height: 1.4; display: block; overflow: hidden; }
.fs-right .fs-facts { grid-template-columns: minmax(0, 1fr); gap: 4px; }
.fs-right .fs-facts label.top { padding-top: 0; }
.fs-right .fs-facts label:not(:first-child) { margin-top: 8px; }
.fs-mini:disabled { opacity: .45; cursor: default; }
.fs-guide { stroke: ${T.cyan}; stroke-width: 2; stroke-dasharray: 8 6; pointer-events: none; vector-effect: non-scaling-stroke; }
.fs-egrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; }
.fs-emb { justify-items: stretch; }
.fs-card .fs-tile { display: block; position: relative; width: 100%; aspect-ratio: 1; background: ${tint(T.text, 0.1)}; border-radius: 6px; overflow: hidden; }
.fs-card .fs-tile.light { background: ${tint(T.text, 0.32)}; }
.fs-tile img { position: absolute; inset: 0; width: 100%; height: 100%; padding: 6px; box-sizing: border-box; object-fit: contain; display: block; transition: opacity .15s; }
.fs-tile.loading { animation: fsSkel 1.2s ease-in-out infinite; }
@keyframes fsSkel { 50% { opacity: .55 } }
.fs-card .fs-tile-missing { position: absolute; inset: 0; display: grid; place-items: center; padding: 6px; font-size: 11px; color: ${T.muted}; text-align: center; }
@media (prefers-reduced-motion: reduce) { .fs-tile.loading { animation: none; } .fs-tile img { transition: none; } }
.fs-credit { display: block; font-size: 12px; color: ${T.muted}; line-height: 1.5; overflow-wrap: anywhere; }
.fs-credit a { color: ${T.text}; font-weight: 600; }
.fs-credits { display: grid; gap: 8px; border: 1px solid ${T.line}; border-radius: 12px; padding: 12px; background: ${T.bg}; }
.fs-check { border: 1px solid ${T.line}; border-radius: 12px; padding: 12px; display: grid; gap: 8px; background: ${T.bg}; }
.fs-check ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: 13px; color: ${T.text}; }
.fs-check li { display: flex; gap: 8px; align-items: flex-start; line-height: 1.35; }
.fs-dot { width: 9px; height: 9px; border-radius: 50%; margin-top: 4px; flex: none; }
.fs-sel { animation: fsPulse .9s ease-in-out 2; }
@keyframes fsPulse { 0%, 100% { opacity: 1 } 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .fs-sel { animation: none; } }
.fs-loading { position: absolute; inset: 0; display: grid; place-items: center; padding: 16px; text-align: center; color: ${T.muted}; font-size: 14px; }
.fs-strip { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; padding: 12px 16px; background: ${T.surface}; border-top: 1px solid ${T.line}; }
.fs-hint { position: absolute; top: -9px; right: -8px; padding: 2px 7px; border-radius: 999px; background: ${ink(ACCENT.play, T.onAccent)}; color: ${T.onAccent}; font-size: 10px; font-weight: 700; white-space: nowrap; pointer-events: none; box-shadow: 0 2px 6px rgba(31,58,60,.25); animation: fs-hint-bob 1.6s ease-in-out infinite; }
@keyframes fs-hint-bob { 50% { transform: translateY(-3px); } }
@media (prefers-reduced-motion: reduce) { .fs-hint { animation: none; } }
.fs-mixbar { display: flex; align-items: center; gap: 8px; padding: 8px 16px; background: ${tint(ACCENT.play, 0.1)}; border-top: 1px solid ${T.line}; font-size: 13px; color: ${T.text}; }
.fs-mixbar > span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fs-label { font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: ${T.muted}; }
.fs-chip { width: 44px; height: 44px; border-radius: 10px; border: 2px solid ${T.surface}; box-shadow: 0 0 0 1px ${tint(T.text, 0.25)}; cursor: pointer; padding: 0; }
.fs-chip.big { width: 100%; height: auto; aspect-ratio: 1; border-radius: 50%; }
/* A colour on the strip with its padlock under it: the badge sits on the chip's edge,
   and its button (the badge's top half plus 36px under the chip: a fingertip tall)
   never covers the chip itself. */
.fs-chipcol { display: grid; justify-items: center; margin-bottom: -8px; }
.fs-strip > .fs-label { line-height: 44px; }
.fs-strip > .fs-strip-note { flex-basis: 100%; }
.fs-lock { width: 44px; height: 36px; border: 0; background: transparent; padding: 0; display: flex; justify-content: center; align-items: flex-start; cursor: pointer; color: ${T.muted}; touch-action: manipulation; }
.fs-lock > span { width: 28px; height: 20px; margin-top: -8px; border-radius: 999px; display: grid; place-items: center; background: ${T.surface}; box-shadow: 0 0 0 1px ${T.line}; }
.fs-lock:hover > span { box-shadow: 0 0 0 1px ${T.lineHi}; color: ${T.text}; }
.fs-lock.on > span { background: ${T.text}; color: ${T.surface}; box-shadow: 0 0 0 1px ${T.text}; }
.fs-lock:focus-visible { outline: none; } .fs-lock:focus-visible > span { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.fs-chip.on { box-shadow: 0 0 0 2px ${T.text}; }
.fs-chip:focus-visible, .fs-btn:focus-visible, .fs-card:focus-visible, .fs-tabs button:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
/* One focus ring for everything reached with the keyboard: the cyan the handles use. */
.fs-root :is(button, a, select, textarea, input:not(.bare):not(.fs-name)):focus-visible, .fv-root :is(button, a):focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.fs-searchbox:focus-within { border-color: ${T.cyan}; box-shadow: 0 0 0 1px ${T.cyan}; }
.fs-lmain:focus-visible, .fs-seg button:focus-visible { outline-offset: -2px; }
/* A finger on a tablet's wide layout gets sliders a fingertip tall, as on a phone. */
@media (pointer: coarse) { .fs-panel input[type="range"] { height: 44px; } }
.fs-custom { position: relative; overflow: hidden; background: conic-gradient(#e4002b, #fcd116, #009639, #00a3e0, #5b2c83, #e4002b); display: block; }
.fs-custom input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; border: 0; padding: 0; }
.fs-notice { pointer-events: none; position: absolute; left: 50%; top: 12px; transform: translateX(-50%); width: max-content; max-width: calc(100% - 32px); display: flex; align-items: center; gap: 12px; background: ${T.text}; color: ${T.surface}; font-size: 13px; font-weight: 500; padding: 8px 8px 8px 16px; min-height: 44px; box-sizing: border-box; border-radius: 10px; box-shadow: 0 8px 20px -10px rgba(0,0,0,.4); z-index: 5; }
.fs-notice > span { padding: 4px 8px 4px 0; }
.fs-notice-btn { pointer-events: auto; flex: none; min-height: 36px; padding: 0 12px; border-radius: 8px; border: 0; background: ${T.surface}; color: ${T.text}; font-size: 13px; font-weight: 700; cursor: pointer; }
.fs-panel { padding: 16px; display: grid; gap: 12px; align-content: start; }
.fs-h { margin: 0; font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: ${T.muted}; }
.fs-swatch { width: 30px; height: 30px; border-radius: 8px; box-shadow: 0 0 0 1px ${tint(T.text, 0.25)}; flex: none; }
.fs-palette { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 8px; }
.fs-tabs { display: flex; gap: 2px; padding: 6px; background: ${T.surface}; border-bottom: 1px solid ${T.line}; overflow-x: auto; scrollbar-width: none; }
.fs-tabs button { flex: 1 0 auto; min-height: 44px; padding: 0 12px; border-radius: 9px; border: 0; background: transparent; color: ${T.muted}; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
.fs-tabs button.on { background: ${T.text}; color: ${T.surface}; }
/* Desktop: all five tabs fit the left column, none scrolled out of sight. */
.fs-left .fs-tabs button { flex: 1 1 auto; padding: 0 4px; }
.fs-searchbox { display: flex; align-items: center; gap: 8px; border: 1px solid ${T.line}; border-radius: 10px; padding: 0 10px; background: ${T.bg}; }
.fs-search { border: 1px solid ${T.line}; border-radius: 10px; padding: 10px 12px; min-height: 44px; box-sizing: border-box; font-size: 16px; background: ${T.bg}; color: ${T.text}; width: 100%; min-width: 0; }
.fs-search.bare { border: 0; padding: 9px 0; background: transparent; outline: none; }
.fs-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.fs-pill { min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.muted}; font-size: 12px; font-weight: 600; cursor: pointer; }
.fs-pill.on { background: ${T.text}; border-color: ${T.text}; color: ${T.surface}; }
.fs-tgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 10px; }
.fs-card { display: grid; gap: 6px; align-content: start; padding: 6px; border-radius: 10px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; font-size: 12px; font-weight: 500; text-align: left; cursor: pointer; line-height: 1.25; min-width: 0; }
.fs-card:hover { border-color: ${T.lineHi}; }
.fs-card.on { border-color: ${ACC}; box-shadow: 0 0 0 1px ${ACC}; }
.fs-card span { overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.fs-cardtag { font-size: 11px; color: ${T.muted}; line-height: 1.3; }
.fs-thumb { width: 100%; aspect-ratio: 3 / 2; object-fit: contain; background: ${T.surfaceHi}; border-radius: 4px; display: block; box-shadow: 0 0 0 1px ${tint(T.text, 0.08)}; }
.fs-mine-open { display: grid; gap: 6px; border: 0; background: transparent; padding: 0; text-align: left; color: inherit; font: inherit; cursor: pointer; min-width: 0; }
.fs-mini { display: inline-flex; align-items: center; justify-content: center; gap: 4px; justify-self: start; min-height: 44px; min-width: 44px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.muted}; border-radius: 8px; padding: 0 12px; font-size: 12px; font-weight: 600; cursor: pointer; }
.fs-mini.danger { background: ${T.danger}; border-color: ${T.danger}; color: ${T.onAccent}; }
.fs-symbols { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; }
.fs-sym { justify-items: center; text-align: center; padding: 10px 6px; }
.fs-sym svg { width: 40px; height: 40px; }
.fs-patterns { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.fs-patterns .fs-sym { padding: 8px 4px; }
.fs-patterns .fs-sym svg { width: 36px; height: 36px; }
.fs-stars button { display: inline-flex; align-items: center; justify-content: center; gap: 4px; }
.fs-stars svg { width: 16px; height: 16px; flex: none; }
.fs-count { width: 56px; height: 44px; border: 1px solid ${T.line}; border-radius: 10px; background: ${T.surface}; color: ${T.text}; font-family: inherit; font-size: 16px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.fs-count:hover { border-color: ${T.lineHi}; }
.fs-count:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.fs-seg { display: flex; border: 1px solid ${T.line}; border-radius: 10px; overflow: hidden; }
.fs-seg button { flex: 1; min-height: 44px; border: 0; background: transparent; padding: 0 4px; font-size: 12px; font-weight: 600; color: ${T.muted}; cursor: pointer; font-variant-numeric: tabular-nums; }
.fs-seg button.on { background: ${T.text}; color: ${T.surface}; }
.fs-primary, .fs-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; }
.fs-primary { background: ${ink(ACC, T.onAccent)}; border: 1px solid ${ink(ACC, T.onAccent)}; color: ${T.onAccent}; }
.fs-secondary { background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; }
.fs-primary:disabled, .fs-secondary:disabled { opacity: .5; cursor: default; }
/* Flag shape: one row of chips that scrolls sideways on a phone, edge to edge; a 3 × 3 grid on a desktop. */
.fs-ratios { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin: 0 -16px; padding: 0 16px; scroll-padding: 0 16px; }
.fs-ratios::-webkit-scrollbar { display: none; }
.fs-right .fs-ratios { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; padding: 0; overflow: visible; }
.fs-right .fs-ratio { padding: 4px 6px; min-width: 0; }
.fs-ratio { flex: none; display: grid; justify-items: center; align-content: center; min-height: 44px; min-width: 56px; padding: 4px 12px; border-radius: 10px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; cursor: pointer; line-height: 1.2; }
.fs-ratio b { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
.fs-ratio small { font-size: 11px; color: ${T.muted}; }
.fs-ratio:hover { border-color: ${T.lineHi}; }
.fs-ratio.on { background: ${T.text}; border-color: ${T.text}; color: ${T.surface}; }
.fs-ratio.on small { color: ${T.surface}; }
.fs-ratio:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
/* More sizes: what to make, then the one button that makes it. */
.fs-more { display: grid; gap: 8px; padding-top: 4px; }
.fs-selectbox { position: relative; display: block; }
.fs-selectbox > svg { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: ${T.muted}; pointer-events: none; }
.fs-select { appearance: none; -webkit-appearance: none; width: 100%; min-height: 44px; box-sizing: border-box; border: 1px solid ${T.line}; border-radius: 10px; padding: 0 40px 0 12px; background: ${T.bg}; color: ${T.text}; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.fs-select:hover { border-color: ${T.lineHi}; }
.fs-select:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.fs-mine-acts { display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap; }
.fs-mini.fs-show { justify-self: stretch; width: 100%; padding: 0 8px; }
.fs-mini.fs-show.on { border-color: ${ACC}; color: ${ACC}; }
.fs-mine-note { font-size: 11px; color: ${T.muted}; min-height: 44px; display: flex !important; align-items: center; }
/* Phone: the top bar, the flag and the tabs stick one under the other (each
   measured into --fs-bar, --fs-stage, --fs-tabs); the panel scrolls beneath. */
.fs-phone { padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px)); overflow-x: clip; }
.fs-bar { position: sticky; top: 0; z-index: 8; display: flex; align-items: center; gap: 8px; padding: 8px 16px; background: ${T.surface}; border-bottom: 1px solid ${T.line}; }
.fs-bar .fs-name { font-size: 19px !important; height: 44px; box-sizing: border-box; }
.fs-tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 16px; background: ${T.surface}; border-bottom: 1px solid ${T.line}; }
/* Random, Shuffle and Ideas stay on one row on a small phone: the name above says where you are. */
/* Without the eyebrow the buttons sit right without the spacer, whose gap a longer language needs (Sortear, Misturar, Ideias). */
@media (max-width: 420px) { .fs-tools > .fs-eyebrow, .fs-tools > .fs-spacer { display: none; } .fs-tools { justify-content: flex-end; } }
@media (max-width: 360px) { .fs-tools .fs-btn { padding: 0 10px; } }
.fs-phone .fs-stage { position: sticky; top: var(--fs-bar, 61px); z-index: 6; border-bottom: 1px solid ${T.line}; }
.fs-phone .fs-table { padding: 12px 16px; }
.fs-phone .fs-flag { width: min(100%, calc(32vh * var(--r, 1.5))); width: min(100%, calc(32svh * var(--r, 1.5))); }
.fs-phone .fs-tabs { position: sticky; top: calc(var(--fs-bar, 61px) + var(--fs-stage, 240px)); z-index: 5; }
.fs-phone .fs-lbar { position: sticky; top: calc(var(--fs-bar, 61px) + var(--fs-stage, 240px) + var(--fs-tabs, 57px) + 8px); }
.fs-phone .fs-lrow { scroll-margin-top: calc(var(--fs-bar, 61px) + var(--fs-stage, 240px) + var(--fs-tabs, 57px) + 120px); }
.fs-phone .fs-strip { padding: 0; border: 0; background: transparent; }
.fs-phone .fs-panel input[type="range"] { height: 44px; }
/* Save, in the top bar: "Saved" once the flag is in My flags as it is. */
.fs-save { padding: 0 12px; }
.fs-save:disabled, .fs-secondary.fs-done:disabled { opacity: 1; color: ${T.muted}; background: ${T.bg}; }
.fs-status { font-size: 12px; font-weight: 500; color: ${T.muted}; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.fs-status.warn { color: ${T.amber}; }
.fs-bar { gap: 4px; }
.fs-bar .fs-name { height: 32px; }
.fs-bar .fs-save { padding: 0 8px; gap: 4px; }
/* A small phone: Save is its icon (the line under the name says saved or not), so a long name has room. */
@media (max-width: 420px) {
  .fs-bar .fs-save { width: 44px; padding: 0; }
  .fs-bar .fs-save > span { display: none; }
  .fs-bar .fs-name { font-size: 18px !important; }
}
@media (max-width: 360px) { .fs-bar .fs-name { font-size: 16px !important; } }
/* Locked in Layers: what that means here, and Unlock. */
.fs-locknote { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 8px 8px 12px; border-radius: 12px; border: 1px solid ${T.line}; background: ${T.bg}; font-size: 12px; color: ${T.muted}; line-height: 1.45; }
.fs-locknote > svg { flex: none; color: ${T.text}; }
.fs-locknote > span { flex: 1 1 160px; min-width: 0; }
.fs-slider.off label { opacity: .5; }
.fs-slider.off input { opacity: .4; cursor: default; }
/* A flag in the corner: its picker in Symbols, and its settings in Edit. */
.fs-cantonpick { display: grid; gap: 12px; padding: 12px; border-radius: 12px; border: 1px solid ${T.line}; background: ${T.bg}; }
.fs-cantonpick .fs-card:disabled { cursor: default; }
.fs-cantonpick .fs-card[aria-busy="true"] { border-color: ${ACC}; }
.fs-cantonctl { display: grid; gap: 8px; }
.fs-cantonctl .fs-h3 { margin: 0; }
.fs-disclose { justify-content: flex-start; padding: 0 12px 0 16px; }
.fs-chev { margin-left: auto; flex: none; color: ${T.muted}; }
.fs-chev.up { transform: rotate(180deg); }
/* Part of a real flag that can be lifted out (Albania's eagle). */
.fs-liftrow { display: grid; gap: 8px; padding: 12px; border-radius: 12px; border: 1px solid ${T.line}; background: ${T.bg}; }
.fs-liftrow > span { font-size: 12px; color: ${T.muted}; line-height: 1.45; }
/* Export: Save, Download & share, Make it public, Extras. */
.fs-panel.fs-export { padding: 0; gap: 0; }
.fs-sec { display: grid; gap: 12px; align-content: start; padding: 16px; border-top: 1px solid ${T.line}; }
.fs-sec:first-child { border-top: 0; }
.fs-sech { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 24px; }
.fs-tag { display: inline-flex; align-items: center; gap: 4px; padding: 0 8px; min-height: 24px; border-radius: 999px; border: 1px solid ${T.line}; background: ${T.bg}; color: ${T.muted}; font-size: 11px; font-weight: 700; }
/* Make it public: a warm wash, its words dark enough to read on it (on a phone's paper too). */
.fs-tag.pub { color: ${ink(T.warm, over(T.warm, 0.08, over(T.warm, 0.04, T.bg)))}; border-color: ${tint(T.warm, 0.45)}; background: ${tint(T.warm, 0.08)}; }
.fs-sec.fs-public { background: ${tint(T.warm, 0.04)}; }
.fs-sec.fs-public :is(.fs-h, .fs-note) { color: ${ink(T.muted, over(T.warm, 0.04, T.bg))}; }
.fs-note { font-size: 12px; color: ${T.muted}; line-height: 1.45; }
.fs-row2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.fs-row1 { display: grid; }
.fs-h3 { margin: 4px 0 0; font-size: 13px; font-weight: 700; color: ${T.text}; }
.fs-toggle { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 8px 12px; border-radius: 12px; border: 1px solid ${T.line}; background: ${T.surface}; color: ${T.text}; text-align: left; font: inherit; cursor: pointer; }
.fs-toggle:hover:not(:disabled) { border-color: ${T.lineHi}; }
.fs-toggle:disabled { cursor: default; }
.fs-toggle:disabled b, .fs-toggle:disabled .fs-switch { opacity: .5; }
.fs-toggle:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.fs-toggle-text { flex: 1; display: grid; gap: 4px; min-width: 0; }
.fs-toggle-text b { font-size: 14px; font-weight: 700; }
.fs-toggle-text small { font-size: 12px; color: ${T.muted}; line-height: 1.4; }
.fs-switch { flex: none; position: relative; width: 44px; height: 24px; border-radius: 999px; background: ${T.lineHi}; }
.fs-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: ${T.surface}; transition: transform .15s; }
.fs-toggle.on .fs-switch { background: ${ACC}; }
.fs-toggle.on .fs-switch::after { transform: translateX(20px); }
@media (prefers-reduced-motion: reduce) { .fs-switch::after { transition: none; } }
/* My flags: the flag being edited, when it isn't saved. */
.fs-draft { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 8px 8px 12px; border-radius: 12px; border: 1px solid ${tint(T.amber, 0.45)}; background: ${tint(T.amber, 0.06)}; font-size: 13px; color: ${T.text}; line-height: 1.4; }
.fs-draft > span { flex: 1 1 160px; }
/* Leave without saving? */
.fs-ask-layer { position: fixed; inset: 0; z-index: 95; display: grid; place-items: center; padding: 16px; }
.fs-ask-scrim { position: absolute; inset: 0; background: ${tint(T.text, 0.45)}; }
.fs-ask { position: relative; width: min(100%, 400px); display: grid; gap: 8px; padding: 20px; border-radius: 12px; background: ${T.surface}; box-shadow: 0 12px 30px -14px rgba(31,58,60,.55); }
.fs-ask h2 { margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; color: ${T.text}; line-height: 1.25; }
.fs-ask p { margin: 0 0 8px; font-size: 14px; color: ${T.muted}; line-height: 1.5; }
.fs-secondary.quiet { border-color: transparent; background: transparent; }
.fs-secondary.quiet:hover { border-color: ${T.line}; }
`

