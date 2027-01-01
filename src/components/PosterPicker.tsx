import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronLeft, Search, SlidersHorizontal, X } from "lucide-react"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { t, num, lang } from "../i18n"
import { FlagThumb } from "./CodexParts"
import MegaFilters, { FilterChips } from "./MegaFilters"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import { foldName, MIN_QUERY } from "../utils/megaSearch"
import type { MegaIndex } from "../utils/megaSearch"
import type { MegaFlag } from "../data/megaCodex"
import { filterFlags, picked as pickedCount, selectionMask } from "../data/megaTags"
import type { MegaTags, Selection } from "../data/megaTags"
import { MAX_POSTER_FLAGS } from "../data/posterPresets"
import { isBlocked } from "../data/posterBlocklist"
import { pictureUrls } from "../data/posterCountryFlags"
import { KIND_GROUPS, KIND_GROUP_LABELS, kindGroupOf, smartOrder, dedupeFlags } from "../utils/posterSort"
import type { KindGroup } from "../utils/posterSort"

/* Poster Maker's flag picker (components/PosterMakerScreen.tsx): any flag of
   the Mega Codex, found with its search and its filters (the same Filters
   page, components/MegaFilters.tsx). Picked flags show as chips at the top,
   each removable; a list's flags can all be added at once ("every flag with
   pink"), up to MAX_POSTER_FLAGS, in the smart order (utils/posterSort.ts:
   past the limit it says how many it kept and what it left out). Kind chips
   (National, Historical, Subdivisions, Cities, Towns & counties, Other, each
   with its count) narrow a list first; towns start off when there's
   anything else, so "Canada" doesn't fill up with small-town flags. "Remove
   duplicates" drops a flag whose picture another already has. A blocked flag
   (data/posterBlocklist.ts) shows, disabled, with the note why. Back, Escape
   or the phone's Back close it without changes; Done keeps them.
   The profile's flags (components/ProfileFlagsPicker.tsx) use it too, for up
   to three: its own title, limit and notes, and no "Add all" or duplicates. */

const ACC = ACCENT.play
const PAGE = 100
const COLLATORS = new Map<string, Intl.Collator>()
const compareNames = (a: string, b: string) => {
  let c = COLLATORS.get(lang())
  if (!c) COLLATORS.set(lang(), (c = new Intl.Collator(lang(), { sensitivity: "base", numeric: true })))
  return c.compare(a, b)
}

/** Sean's words for a flag we don't print (data/posterBlocklist.ts); `n`: how many. */
export const blockMessage = (n: number) => t(["We don't print this flag. We don't think it's right to make money from it, whatever the reason you want it, historical ones included. Sorry for the inconvenience.", "We don't print these flags. We don't think it's right to make money from them, whatever the reason you want them, historical ones included. Sorry for the inconvenience."], { n })

const CSS = `
.pp { position: fixed; inset: 0; max-width: 720px; margin: 0 auto; z-index: 2000; display: flex; flex-direction: column; background: ${T.bg}; color: ${T.text}; }
.pp-head { flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding: 8px 12px; }
.pp-head h2 { flex: 1; min-width: 0; margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; outline: none; overflow-wrap: break-word; }
.pp-round { width: 44px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 999px;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.muted}; cursor: pointer; }
.pp-tools { flex-shrink: 0; display: flex; flex-direction: column; gap: 8px; padding: 0 12px 8px; border-bottom: 1px solid ${T.line}; }
.pp-find { display: flex; gap: 8px; }
.pp-search { flex: 1; min-width: 0; height: 44px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line}; }
.pp-search input { flex: 1; min-width: 0; height: 100%; border: none; background: transparent; color: ${T.text}; font: inherit; font-size: 16px; outline: none; }
.pp-filters { height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; padding: 0 12px; border-radius: 12px; background: ${T.surface};
  border: 1px solid ${T.line}; color: ${T.text}; font: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer; }
.pp-filters[data-on="true"] { border-color: ${ink(ACCENT.codex)}; background: ${tint(ACCENT.codex, 0.1)}; }
.pp-chips { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding: 2px 0; }
.pp-chips::-webkit-scrollbar { display: none; }
.pp-chip { flex-shrink: 0; height: 36px; display: inline-flex; align-items: center; gap: 6px; padding: 0 6px 0 4px; border-radius: 999px; max-width: 220px;
  background: ${tint(ACC, 0.1)}; border: 1px solid ${ink(ACC)}; color: ${T.text}; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.pp-chip img { width: 30px; height: 20px; object-fit: contain; border-radius: 3px; background: ${T.surfaceHi}; }
.pp-chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.pp-kinds { display: flex; gap: 6px; flex-wrap: wrap; }
.pp-kind { min-height: 32px; display: inline-flex; align-items: center; gap: 6px; padding: 0 10px; border-radius: 999px; background: ${T.surface};
  border: 1px solid ${T.line}; color: ${T.muted}; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.pp-kind b { font-variant-numeric: tabular-nums; font-weight: 700; }
.pp-kind[aria-pressed="true"] { background: ${tint(ACC, 0.1)}; border-color: ${ink(ACC)}; color: ${T.text}; }
.pp-picked { display: flex; align-items: center; gap: 4px 8px; flex-wrap: wrap; font-size: 12.5px; color: ${T.muted}; }
.pp-link { min-height: 36px; padding: 0 4px; background: none; border: none; color: ${ink(ACC)}; font: inherit; font-size: 12.5px; font-weight: 700;
  text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.pp-status { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 12.5px; color: ${T.muted}; }
.pp-add { min-height: 36px; padding: 0 12px; border-radius: 999px; background: transparent; border: 1px solid ${ink(ACC)}; color: ${ink(ACC)};
  font: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; }
.pp-add:disabled { border-color: ${T.line}; color: ${T.dim}; cursor: default; }
.pp-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.pp-list { list-style: none; margin: 0; padding: 0; }
.pp-row { width: 100%; min-height: 56px; display: flex; align-items: center; gap: 12px; padding: 8px 16px; background: transparent; border: none;
  border-bottom: 1px solid ${tint(T.line, 0.7)}; color: ${T.text}; font: inherit; text-align: left; cursor: pointer; }
.pp-row[aria-disabled="true"] { cursor: default; }
.pp-row[aria-disabled="true"] .pp-name { color: ${T.muted}; }
.pp-row[data-blocked] > img { opacity: 0.4; filter: grayscale(1); }
.pp-name { display: block; font-size: 14px; font-weight: 600; line-height: 1.25; overflow-wrap: anywhere; }
.pp-where { display: block; font-size: 12px; color: ${T.muted}; line-height: 1.3; margin-top: 2px; }
.pp-why { display: block; font-size: 12px; color: ${T.text}; line-height: 1.4; margin-top: 4px; padding: 6px 8px; border-radius: 8px; background: ${tint(T.danger, 0.06)}; border: 1px solid ${tint(T.danger, 0.3)}; }
.pp-box { width: 24px; height: 24px; flex-shrink: 0; margin-left: auto; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px;
  border: 1.5px solid ${T.lineHi}; background: ${T.surface}; }
.pp-row[aria-checked="true"] .pp-box { background: ${ink(ACC, T.onAccent)}; border-color: ${ink(ACC, T.onAccent)}; }
.pp-more { display: block; margin: 16px auto; min-height: 44px; padding: 0 16px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line};
  color: ${T.text}; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.pp-empty { margin: 0; padding: 32px 16px; text-align: center; font-size: 14px; color: ${T.muted}; }
.pp-foot { flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding: 12px 12px calc(12px + env(safe-area-inset-bottom)); border-top: 1px solid ${T.line}; background: ${T.bg}; }
.pp-count { flex: 1; min-width: 0; font-size: 13px; color: ${T.muted}; font-variant-numeric: tabular-nums; line-height: 1.3; }
.pp-done { min-height: 48px; padding: 0 20px; border-radius: 12px; background: ${ink(ACC, T.onAccent)}; border: 1px solid ${ink(ACC, T.onAccent)}; color: ${T.onAccent};
  font-family: ${FONT.display}; font-size: 16px; font-weight: 700; cursor: pointer; }
.pp-done:disabled { background: ${T.surfaceHi}; border-color: ${T.line}; color: ${T.dim}; cursor: default; }
.pp-clear { min-height: 48px; padding: 0 12px; border-radius: 12px; background: transparent; border: 1px solid ${T.line}; color: ${T.text}; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.pp-clear:disabled { color: ${T.dim}; cursor: default; }
.pp-note { margin: 0; font-size: 12.5px; line-height: 1.4; color: ${T.text}; }
@media (hover: hover) {
  .pp-row:not([aria-disabled="true"]):hover { background: ${tint(T.text, 0.03)}; }
  .pp-round:hover, .pp-filters:hover, .pp-more:hover, .pp-clear:not(:disabled):hover { border-color: ${T.lineHi}; }
}
@media (prefers-reduced-motion: no-preference) {
  .pp-row, .pp-box { transition: background-color 0.12s ease, border-color 0.12s ease; }
}
.pp :focus-visible:not(input) { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.pp-row:focus-visible { outline-offset: -2px; }
`

export default function PosterPicker({ all, tags, index, initial, byKey, nameOf, onDone, onCancel, max = MAX_POSTER_FLAGS, title, fullNote, blockedNote, bulk = true }: {
  all: MegaFlag[]
  tags: MegaTags
  index: () => MegaIndex<MegaFlag>
  initial: string[]
  byKey: Map<string, MegaFlag>
  nameOf: (f: MegaFlag) => string
  onDone: (keys: string[]) => void
  onCancel: () => void
  /** The most that can be picked (a poster's 200 by default). */
  max?: number
  /** The page's title ("Choose flags"). */
  title?: string
  /** Said when a pick goes past `max`. */
  fullNote?: string
  /** Under a flag that can't be picked (data/posterBlocklist.ts). */
  blockedNote?: string
  /** "Add all" and "Remove duplicates" (a poster's long lists). */
  bulk?: boolean
}) {
  const [picked, setPicked] = useState<string[]>(initial)
  const set = useMemo(() => new Set(picked), [picked])
  const [text, setText] = useState("")
  const [query, setQuery] = useState("")
  useEffect(() => {
    const q = foldName(text)
    const timer = window.setTimeout(() => setQuery(q.length >= MIN_QUERY ? q : ""), q ? 180 : 0)
    return () => window.clearTimeout(timer)
  }, [text])
  const [applied, setApplied] = useState<Selection>({})
  const [panel, setPanel] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const [note, setNote] = useState("")
  const mask = useMemo(() => selectionMask(tags, applied), [tags, applied])
  const filtering = pickedCount(applied) > 0
  const found = useMemo(() => filterFlags(index(), mask, query), [index, mask, query])
  // The kind chips: each kind's count in what the search and filters found.
  const narrowed = !!query || filtering
  const kindCounts = useMemo(() => {
    const c = new Map<KindGroup, number>()
    for (const f of found.hits) { const k = kindGroupOf(f); c.set(k, (c.get(k) ?? 0) + 1) }
    return c
  }, [found])
  const [kindChoice, setKindChoice] = useState<Partial<Record<KindGroup, boolean>>>({})
  // Towns and counties start off when the list has anything else (Canada: its provinces and cities, not 1,000 towns).
  const townsByDefault = (kindCounts.get("town") ?? 0) === found.total
  const kindOn = (k: KindGroup) => kindChoice[k] ?? (k === "town" ? townsByDefault : true)
  const kinds = KIND_GROUPS.filter(k => kindCounts.has(k))
  const results = useMemo(() => {
    if (!narrowed || kinds.every(kindOn)) return found
    const hits = found.hits.filter(f => kindOn(kindGroupOf(f)))
    return { hits, total: hits.length }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found, narrowed, kindChoice, townsByDefault])
  useEffect(() => { setLimit(PAGE); bodyRef.current?.scrollTo({ top: 0 }) }, [results])
  const full = picked.length >= max

  const toggle = (f: MegaFlag) => {
    if (!f.key || isBlocked(f)) return
    if (set.has(f.key)) { setPicked(p => p.filter(k => k !== f.key)); setNote(""); return }
    // One flag at most (the profile picture): a tap swaps it.
    if (max === 1) { setPicked([f.key]); setNote(""); return }
    if (full) { setNote(fullNote ?? t("That's {max} flags, the most a poster holds.", { max: num(MAX_POSTER_FLAGS) })); return }
    setPicked(p => [...p, f.key!])
  }
  const addable = results.hits.filter(f => f.key && !set.has(f.key) && !isBlocked(f))
  const room = Math.max(0, max - picked.length)
  const addAll = () => {
    // In the poster's own order, so past the limit the first ones by type stay.
    const order = smartOrder(addable, f => f, nameOf, compareNames)
    const add = order.slice(0, room)
    setPicked(p => [...p, ...add.map(f => f.key!)])
    if (add.length < order.length) {
      const out = new Map<KindGroup, number>()
      for (const f of order.slice(room)) { const k = kindGroupOf(f); out.set(k, (out.get(k) ?? 0) + 1) }
      const list = KIND_GROUPS.filter(k => out.has(k)).map(k => t("{kind}: {count}", { kind: t(KIND_GROUP_LABELS[k]), count: num(out.get(k)!) })).join(", ")
      setNote(t("Added {count} of {total}: a poster holds {max}. It keeps the first by type (national flags, then historical ones, subdivisions, cities, towns and counties, the rest) and leaves out {list}.",
        { count: num(add.length), total: num(order.length), max: num(MAX_POSTER_FLAGS), list }))
    } else setNote(t(["Added {count} flag.", "Added {count} flags."], { n: add.length, count: num(add.length) }))
  }
  // "Remove duplicates": a flag whose picture an earlier pick already has.
  const pickedFlags = useMemo(() => picked.map(k => byKey.get(k)).filter((f): f is MegaFlag => !!f), [picked, byKey])
  const dupes = useMemo(() => dedupeFlags(pickedFlags, pictureUrls).removed.length, [pickedFlags])
  const removeDupes = () => {
    const { kept, removed } = dedupeFlags(pickedFlags, pictureUrls)
    setPicked(kept.map(f => f.key!))
    setNote(t(["Removed {count} duplicate.", "Removed {count} duplicates."], { n: removed.length, count: num(removed.length) }))
  }

  // A modal page: its title takes the focus, Tab stays inside, Escape and the phone's Back close it.
  const page = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const filtersBtn = useRef<HTMLButtonElement>(null)
  const cancel = useRef(onCancel)
  cancel.current = onCancel
  const panelOpen = useRef(false)
  panelOpen.current = panel
  useBackToClose(onCancel)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    heading.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (panelOpen.current) return // the filters page has the keyboard
      if (e.key === "Escape") { e.stopPropagation(); cancel.current() }
      else keepTabInside(e, page.current)
    }
    document.addEventListener("keydown", onKey)
    return () => { document.removeEventListener("keydown", onKey); back?.focus?.() }
  }, [])

  const shown = results.hits.slice(0, limit)
  const chips = picked.map(k => byKey.get(k)).filter((f): f is MegaFlag => !!f)
  return createPortal(
    <div ref={page} className="pp" role="dialog" aria-modal="true" aria-labelledby="pp-title">
      <style>{CSS}</style>
      <div className="pp-head">
        <button type="button" className="pp-round" onClick={() => cancel.current()} aria-label={t("Back without changes")}>
          <ChevronLeft size={22} strokeWidth={1.8} aria-hidden />
        </button>
        <h2 id="pp-title" ref={heading} tabIndex={-1}>{title ?? t("Choose flags")}</h2>
      </div>
      <div className="pp-tools">
        <div className="pp-find">
          <form role="search" className="pp-search field-box" onSubmit={e => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur() }}>
            <Search size={16} color={T.dim} strokeWidth={1.6} aria-hidden style={{ flexShrink: 0 }} />
            <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder={t("Search flags")} aria-label={t("Search {n} flags", { n: num(all.length) })}
              enterKeyHint="search" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} />
            {text && (
              <button type="button" onClick={() => setText("")} aria-label={t("Clear search")}
                style={{ width: 44, height: 44, margin: "0 -12px 0 0", border: "none", background: "transparent", color: T.dim, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <X size={16} aria-hidden />
              </button>
            )}
          </form>
          <button ref={filtersBtn} type="button" className="pp-filters" data-on={filtering || undefined} onClick={() => setPanel(true)} aria-haspopup="dialog">
            <SlidersHorizontal size={16} strokeWidth={1.8} aria-hidden />{t("Filters")}{filtering ? ` · ${num(pickedCount(applied))}` : ""}
          </button>
        </div>
        {filtering && (
          <FilterChips tags={tags} applied={applied} onClear={() => setApplied({})}
            onRemove={(group, id) => setApplied(a => { const out = { ...a }, rest = (a[group] ?? []).filter(x => x !== id); if (rest.length) out[group] = rest; else delete out[group]; return out })} />
        )}
        {narrowed && kinds.length > 1 && (
          <div className="pp-kinds" role="group" aria-label={t("Kinds of flag")}>
            {kinds.map(k => (
              <button key={k} type="button" className="pp-kind" aria-pressed={kindOn(k)} data-kind={k}
                onClick={() => setKindChoice(c => ({ ...c, [k]: !kindOn(k) }))}>
                {kindOn(k) && <Check size={14} strokeWidth={2.5} aria-hidden />}{t(KIND_GROUP_LABELS[k])} <b>{num(kindCounts.get(k)!)}</b>
              </button>
            ))}
          </div>
        )}
        {bulk && chips.length > 0 && dupes > 0 && (
          <div className="pp-picked">
            <button type="button" className="pp-link" onClick={removeDupes}>{t(["Remove {count} duplicate", "Remove {count} duplicates"], { n: dupes, count: num(dupes) })}</button>
            <span>{t("Same picture as another pick")}</span>
          </div>
        )}
        {chips.length > 0 && (
          <div className="pp-chips" role="group" aria-label={t("Picked flags")}>
            {chips.map(f => (
              <button key={f.key} type="button" className="pp-chip" onClick={() => toggle(f)} aria-label={t("Remove {name}", { name: nameOf(f) })}>
                <img src={f.url} alt="" loading="lazy" decoding="async" /><span>{nameOf(f)}</span><X size={14} strokeWidth={2} aria-hidden style={{ flexShrink: 0 }} />
              </button>
            ))}
          </div>
        )}
        <div className="pp-status">
          <span role="status">{results.total ? t(["{count} flag", "{count} flags"], { n: results.total, count: num(results.total) }) : ""}</span>
          {bulk && (query || filtering) && results.total > 0 && (
            <button type="button" className="pp-add" onClick={addAll} disabled={!addable.length || full}>
              {!addable.length ? t("All added")
                : addable.length > room && room > 0
                  ? t("Add {count} of {total}", { count: num(room), total: num(addable.length) })
                  : t("Add all {count}", { count: num(Math.min(addable.length, room)) })}
            </button>
          )}
        </div>
        {note && <p className="pp-note" role="status">{note}</p>}
      </div>
      <div ref={bodyRef} className="pp-body">
        {!results.total ? (
          <p className="pp-empty" role="status">{query ? t("No flag matches “{q}”", { q: text.trim() }) : t("No flags match")}</p>
        ) : (
          <ul className="pp-list">
            {shown.map(f => {
              const blocked = isBlocked(f)
              const on = !!f.key && set.has(f.key)
              const name = nameOf(f)
              return (
                <li key={f.key ?? f.title}>
                  <button type="button" className="pp-row" role="checkbox" aria-checked={on} aria-disabled={blocked || (!on && full) || undefined}
                    onClick={() => toggle(f)} aria-describedby={blocked ? `pp-why-${f.key}` : undefined} data-blocked={blocked || undefined}>
                    <FlagThumb src={f.url} />
                    <span style={{ minWidth: 0 }}>
                      <span className="pp-name">{name}</span>
                      {f.where && <span className="pp-where">{f.where}</span>}
                      {blocked && <span id={`pp-why-${f.key}`} className="pp-why">{blockedNote ?? blockMessage(1)}</span>}
                    </span>
                    {!blocked && <span className="pp-box" aria-hidden>{on && <Check size={16} strokeWidth={3} color={T.onAccent} />}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {results.total > limit && (
          <button type="button" className="pp-more" onClick={() => setLimit(l => l + PAGE)}>
            {t("Show {count} more", { count: num(Math.min(PAGE, results.total - limit)) })}
          </button>
        )}
      </div>
      <div className="pp-foot">
        <span className="pp-count" role="status">{t("{count} of {max} picked", { count: num(picked.length), max: num(max) })}</span>
        <button type="button" className="pp-clear" onClick={() => { setPicked([]); setNote("") }} disabled={!picked.length}>{t("Clear")}</button>
        <button type="button" className="pp-done" onClick={() => onDone(picked)} disabled={!picked.length && !initial.length}>{t("Done")}</button>
      </div>
      {panel && (
        <MegaFilters tags={tags} index={index} query={query} applied={applied}
          onApply={sel => { setApplied(sel); setPanel(false); window.setTimeout(() => filtersBtn.current?.focus(), 0) }}
          onClose={() => { setPanel(false); window.setTimeout(() => filtersBtn.current?.focus(), 0) }} />
      )}
    </div>,
    document.body,
  )
}

/** "1 flag left out", and why, for a preset that had a flag we don't print. */
export function BlockedNote({ count }: { count: number }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ marginTop: 8 }}>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: T.muted }}>
        {t(["{count} flag left out.", "{count} flags left out."], { n: count, count: num(count) })}{" "}
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="pm-why"
          style={{ minHeight: 44, padding: "0 4px", background: "none", border: "none", color: ink(ACC), font: "inherit", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer" }}>
          {t("Why?")}
        </button>
      </p>
      {open && <p id="pm-why" style={{ margin: "4px 0 0", padding: "8px 12px", borderRadius: 8, fontSize: 12.5, lineHeight: 1.45, color: T.text, background: tint(T.danger, 0.06), border: `1px solid ${tint(T.danger, 0.3)}` }}>{blockMessage(count)}</p>}
    </div>
  )
}
