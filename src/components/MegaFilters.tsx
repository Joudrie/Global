import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, ChevronLeft, X } from "lucide-react"
import { t, num, lang } from "../i18n"
import { countryName } from "../i18n/places"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import { foldName } from "../utils/megaSearch"
import type { MegaIndex } from "../utils/megaSearch"
import type { MegaFlag } from "../data/megaCodex"
import { countFlags, countryPlaces, isImplied, picked, selectionMask, toggleTag } from "../data/megaTags"
import type { MegaTags, Selection, BuiltGroup, TagOption } from "../data/megaTags"

export { buildMegaTags, filterFlags, picked, selectionMask } from "../data/megaTags"
export type { MegaTags, Selection } from "../data/megaTags"

/* The Mega Codex's filters (test site only: src/features.ts →
   MEGA_FILTERS_TEST; the tags are data/megaTags.ts). The Filters button
   beside the wall's search (components/CodexScreen.tsx → MegaCodexWall)
   opens this page over the wall: a drop-down section per group of tags, its
   options as chips that toggle (aria-pressed), its title counting what's
   picked ("Region · 1"), and at the bottom, always in view, "Clear all" and
   the Apply button with the live count ("Show 212 flags"). Continent, Region
   and Type start open. Back, Escape or the phone's Back closes it without
   applying; the keyboard stays inside while it's open and goes back to the
   Filters button after. No ads in it. Once applied, the picks show as chips
   under the search (FilterChips). Picks narrow in one tap (data/megaTags.ts
   → toggleTag): a continent's regions show checked, and tapping one leaves
   just that region out; picking a country drops its continent's chips. */

const ACC = ACCENT.codex
const CSS = `
.mf-page { position: fixed; inset: 0; max-width: 720px; margin: 0 auto; z-index: 2100; display: flex; flex-direction: column;
  background: ${T.bg}; color: ${T.text}; }
@media (prefers-reduced-motion: no-preference) {
  .mf-page { animation: mfIn 0.18s ease-out both; }
  .mf-chev { transition: transform 0.15s ease; }
  .mf-chip, .mf-btn { transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease; }
}
@keyframes mfIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.mf-head { flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid ${T.line}; background: ${T.bg}; }
.mf-head h2 { flex: 1; min-width: 0; margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; outline: none; }
.mf-round { width: 44px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 999px;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.muted}; cursor: pointer; }
.mf-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 0 16px; }
.mf-sec { border-bottom: 1px solid ${tint(T.line, 0.7)}; }
.mf-sec h3 { margin: 0; }
.mf-fold { width: 100%; min-height: 52px; display: flex; align-items: center; gap: 8px; padding: 8px 16px; background: transparent; border: none;
  color: ${T.text}; font: inherit; font-size: 15px; font-weight: 700; text-align: left; cursor: pointer; }
.mf-fold .mf-n { color: ${ink(ACC)}; }
.mf-inner { padding: 0 16px 16px; }
.mf-sub { margin: 12px 0 8px; font-size: 10px; color: ${T.dim}; }
.mf-sub:first-child { margin-top: 0; }
.mf-part + .mf-part { margin-top: 16px; }
.mf-sub[data-hint="true"] { color: ${ink(ACC)}; }
.mf-note { margin: 0 0 12px; font-size: 12px; line-height: 1.4; color: ${T.muted}; }
.mf-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.mf-chip { min-height: 40px; display: inline-flex; align-items: center; gap: 6px; padding: 0 12px; border-radius: 999px; max-width: 100%;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; font: inherit; font-size: 13.5px; font-weight: 500; line-height: 1.2;
  text-align: left; cursor: pointer; }
.mf-chip > span { min-width: 0; overflow-wrap: anywhere; padding: 4px 0; }
.mf-chip[data-hint="true"] { border-color: ${tint(ACC, 0.55)}; background: ${tint(ACC, 0.05)}; }
.mf-chip[aria-pressed="true"] { background: ${tint(ACC, 0.14)}; border-color: ${ACC}; font-weight: 700; }
.mf-chip[aria-pressed="true"][data-hint="true"] { background: ${tint(ACC, 0.06)}; border-color: ${tint(ACC, 0.55)}; font-weight: 600; }
.mf-swatch { width: 14px; height: 14px; flex-shrink: 0; border-radius: 999px; border: 1px solid ${tint(T.text, 0.25)}; }
.mf-find { width: 100%; height: 44px; margin-bottom: 12px; padding: 0 12px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line};
  color: ${T.text}; font: inherit; font-size: 16px; outline: none; }
.mf-foot { flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding: 12px 12px calc(12px + env(safe-area-inset-bottom));
  border-top: 1px solid ${T.line}; background: ${T.bg}; }
.mf-btn { min-height: 48px; border-radius: 12px; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; padding: 0 16px; }
.mf-clear { flex-shrink: 0; background: transparent; border: 1px solid ${T.line}; color: ${T.text}; }
.mf-apply { flex: 1; min-width: 0; background: ${ACC}; border: 1px solid ${ACC}; color: ${T.onAccent}; font-variant-numeric: tabular-nums; }
.mf-btn:disabled { cursor: default; background: ${T.surfaceHi}; border-color: ${T.line}; color: ${T.dim}; }
.mf-empty { margin: 0; padding: 32px 16px; text-align: center; font-size: 14px; color: ${T.muted}; }
@media (hover: hover) {
  .mf-chip:not([aria-pressed="true"]):hover, .mf-round:hover, .mf-clear:not(:disabled):hover { border-color: ${T.lineHi}; }
  .mf-fold:hover { background: ${tint(T.text, 0.03)}; }
}
.mf-page :focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 2px; }
.mf-fold:focus-visible { outline-offset: -2px; }
.mfc-row { display: flex; align-items: center; gap: 6px; overflow-x: auto; scrollbar-width: none; padding: 0 2px; }
.mfc-row::-webkit-scrollbar { display: none; }
.mfc-chip { flex-shrink: 0; min-height: 32px; display: inline-flex; align-items: center; gap: 4px; padding: 0 6px 0 10px; border-radius: 999px;
  background: ${tint(ACC, 0.14)}; border: 1px solid ${ACC}; color: ${T.text}; font: inherit; font-size: 12.5px; font-weight: 600; white-space: nowrap; cursor: pointer; }
.mfc-clear { flex-shrink: 0; min-height: 32px; padding: 0 8px; background: transparent; border: none; color: ${T.muted}; font: inherit; font-size: 12.5px;
  font-weight: 600; text-decoration: underline; cursor: pointer; white-space: nowrap; }
.mfc-row :focus-visible { outline: 2px solid ${T.cyan}; outline-offset: 1px; }
`
export function FiltersStyle() { return <style>{CSS}</style> }

const COLLATORS = new Map<string, Intl.Collator>()
const collator = () => {
  let c = COLLATORS.get(lang())
  if (!c) COLLATORS.set(lang(), (c = new Intl.Collator(lang(), { sensitivity: "base" })))
  return c
}

/** An option's name in the language in use (a country's from the browser's names). */
export function optionLabel(group: string, o: TagOption): string {
  return group === "country" ? (o.id === "AQ" ? t("Antarctica") : countryName(o.id, o.label)) : t(o.label)
}

/** Which sections are open, kept while the page is open (not saved). */
let openSections: Set<string> | null = null

export default function MegaFilters({ tags, index, query, applied, onApply, onClose }: {
  tags: MegaTags
  /** The wall's search index, over tags.list (counts with a search typed). */
  index: () => MegaIndex<MegaFlag>
  /** The search typed in the wall, folded ("" for none): the count includes it. */
  query: string
  applied: Selection
  onApply: (sel: Selection) => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState<Selection>(applied)
  const [open, setOpen] = useState<Set<string>>(() => openSections ?? new Set(tags.groups.filter(g => g.spec.startsOpen).map(g => g.spec.id)))
  useEffect(() => { openSections = open }, [open])
  const toggleSection = (id: string) => setOpen(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  // The countries' order ("In the places you picked" first) follows the
  // places tapped, not the ones a country pick drops, so no chip jumps away.
  const [orderPlaces, setOrderPlaces] = useState<string[]>(() => [...(applied.continent ?? []), ...(applied.region ?? [])])
  const toggle = (group: string, id: string) => {
    const next = toggleTag(tags, draft, group, id)
    setDraft(next)
    if (group === "continent" || group === "region") setOrderPlaces([...(next.continent ?? []), ...(next.region ?? [])])
  }
  const count = useMemo(() => countFlags(tags, index(), selectionMask(tags, draft), query), [tags, index, draft, query])
  const any = picked(draft) > 0

  // A modal page: its title takes the focus, Tab stays inside, Escape and the
  // phone's Back close it; the focus goes back to the Filters button.
  const page = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useBackToClose(onClose)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    heading.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close.current() }
      else keepTabInside(e, page.current)
    }
    document.addEventListener("keydown", onKey)
    return () => { document.removeEventListener("keydown", onKey); back?.focus?.() }
  }, [])

  return createPortal(
    <div ref={page} className="mf-page" role="dialog" aria-modal="true" aria-labelledby="mf-title">
      <FiltersStyle />
      <div className="mf-head">
        <button type="button" className="mf-round" onClick={() => close.current()} aria-label={t("Back")}>
          <ChevronLeft size={22} strokeWidth={1.8} aria-hidden />
        </button>
        <h2 id="mf-title" ref={heading} tabIndex={-1}>{t("Filters")}</h2>
      </div>
      <div className="mf-body">
        {tags.groups.filter(g => g.options.length).map(g => (
          <Section key={g.spec.id} group={g} open={open.has(g.spec.id)} onFold={() => toggleSection(g.spec.id)}
            n={draft[g.spec.id]?.length ?? 0}>
            <Options group={g} tags={tags} draft={draft} orderPlaces={orderPlaces} onToggle={id => toggle(g.spec.id, id)} />
          </Section>
        ))}
      </div>
      <div className="mf-foot">
        <button type="button" className="mf-btn mf-clear" disabled={!any} onClick={() => setDraft({})}>{t("Clear all")}</button>
        <button type="button" className="mf-btn mf-apply" disabled={count === 0} onClick={() => onApply(draft)}>
          {count === 0 ? t("No flags match") : t(["Show {count} flag", "Show {count} flags"], { n: count, count: num(count) })}
        </button>
      </div>
    </div>,
    document.body,
  )
}

function Section({ group, open, n, onFold, children }: { group: BuiltGroup; open: boolean; n: number; onFold: () => void; children: React.ReactNode }) {
  const id = `mf-sec-${group.spec.id}`
  return (
    <section className="mf-sec">
      <h3>
        <button type="button" className="mf-fold" aria-expanded={open} aria-controls={id} onClick={onFold}>
          <span style={{ flex: 1, minWidth: 0 }}>{t(group.spec.label)}{n > 0 && <span className="mf-n"> · {num(n)}</span>}</span>
          <ChevronDown size={18} color={T.muted} strokeWidth={1.6} absoluteStrokeWidth aria-hidden className="mf-chev"
            style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none" }} />
        </button>
      </h3>
      {open && <div id={id} className="mf-inner">{children}</div>}
    </section>
  )
}

function Chip({ on, hint, label, swatch, onClick }: { on: boolean; hint?: boolean; label: string; swatch?: string; onClick: () => void }) {
  return (
    <button type="button" className="mf-chip" aria-pressed={on} data-hint={hint || undefined} onClick={onClick}>
      {on ? <Check size={14} strokeWidth={2.5} color={ink(ACC, T.surface)} aria-hidden style={{ flexShrink: 0 }} />
        : swatch ? <span className="mf-swatch" style={{ background: swatch }} aria-hidden /> : null}
      <span>{label}</span>
    </button>
  )
}

function Options({ group, tags, draft, orderPlaces, onToggle }: { group: BuiltGroup; tags: MegaTags; draft: Selection; orderPlaces: string[]; onToggle: (id: string) => void }) {
  const gid = group.spec.id
  // A region in through its continent shows checked (lighter): tapping it leaves it out.
  const on = (id: string) => (draft[gid] ?? []).includes(id) || isImplied(draft, gid, id)
  const chips = (list: BuiltGroup["options"], hint?: (o: TagOption) => boolean) => (
    <div className="mf-chips">
      {list.map(o => <Chip key={o.id} on={on(o.id)} hint={hint?.(o)} label={optionLabel(gid, o)} swatch={o.swatch} onClick={() => onToggle(o.id)} />)}
    </div>
  )
  if (gid === "country") return <Countries group={group} places={orderPlaces} on={on} onToggle={onToggle} />
  // Region: every region, under its continent; a picked continent's are marked.
  const continents = draft.continent ?? []
  const note = gid === "design" ? <p className="mf-note">{t("Design tags cover {n} flags so far.", { n: num(tags.designed) })}</p> : null
  if (!group.spec.subs) return <>{note}{chips(group.options)}</>
  return (
    <>
      {note}
      {group.spec.subs.map(([sub, label]) => {
        const list = group.options.filter(o => o.sub === sub)
        if (!list.length) return null
        const hinted = gid === "region" && continents.includes(sub)
        return (
          <div key={sub} className="mf-part">
            <h4 className="mf-sub geo-micro" data-hint={hinted || undefined}>{t(label)}</h4>
            {hinted && <p className="mf-note">{t("All of them are in. Tap one to leave it out.")}</p>}
            {chips(list, () => hinted)}
          </div>
        )
      })}
    </>
  )
}

/** Country: its own "Find a country" box; with continents or regions picked, their countries first. */
function Countries({ group, places: picks, on, onToggle }: { group: BuiltGroup; places: string[]; on: (id: string) => boolean; onToggle: (id: string) => void }) {
  const [find, setFind] = useState("")
  const places = useMemo(() => new Set(picks), [picks])
  const named = useMemo(() => {
    const c = collator()
    return group.options.map(o => ({ o, name: optionLabel("country", o) })).sort((a, b) => c.compare(a.name, b.name))
  }, [group.options])
  const q = foldName(find)
  const shown = q ? named.filter(x => foldName(x.name).includes(q) || foldName(x.o.label).includes(q)) : named
  const inPlaces = (code: string) => {
    if (!places.size) return false
    const { continents, regions } = countryPlaces(code)
    return continents.some(c => places.has(c)) || regions.some(r => places.has(r))
  }
  const first = shown.filter(x => inPlaces(x.o.id)), rest = places.size ? shown.filter(x => !inPlaces(x.o.id)) : shown
  const row = (list: typeof shown) => (
    <div className="mf-chips">
      {list.map(({ o, name }) => <Chip key={o.id} on={on(o.id)} label={name} onClick={() => onToggle(o.id)} />)}
    </div>
  )
  return (
    <>
      <input className="mf-find" type="text" value={find} onChange={e => setFind(e.target.value)} placeholder={t("Find a country")}
        aria-label={t("Find a country")} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" />
      {first.length > 0 && <><h4 className="mf-sub geo-micro" data-hint="true">{t("In the places you picked")}</h4>{row(first)}</>}
      {rest.length > 0 && <>{first.length > 0 && <h4 className="mf-sub geo-micro">{t("Other countries")}</h4>}{row(rest)}</>}
      {!shown.length && <p className="mf-empty" role="status">{t("No country matches “{q}”", { q: find.trim() })}</p>}
    </>
  )
}

/** The applied picks, under the wall's search: each chip removes itself; "Clear all" ends the filtering. */
export function FilterChips({ tags, applied, onRemove, onClear }: {
  tags: MegaTags; applied: Selection; onRemove: (group: string, id: string) => void; onClear: () => void
}) {
  const chips = tags.groups.flatMap(g => (applied[g.spec.id] ?? []).map(id => {
    const o = g.spec.options.find(x => x.id === id)
    return o ? { group: g.spec.id, id, label: optionLabel(g.spec.id, o) } : null
  }).filter(<V,>(x: V | null): x is V => x !== null))
  return (
    <div className="mfc-row" role="group" aria-label={t("Filters")}>
      <FiltersStyle />
      {chips.map(c => (
        <button key={`${c.group}:${c.id}`} type="button" className="mfc-chip" onClick={() => onRemove(c.group, c.id)}
          aria-label={t("Remove the filter {filter}", { filter: c.label })}>
          <span>{c.label}</span><X size={14} strokeWidth={2} aria-hidden />
        </button>
      ))}
      {chips.length > 1 && <button type="button" className="mfc-clear" onClick={onClear}>{t("Clear all")}</button>}
    </div>
  )
}
