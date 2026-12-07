import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { T, FONT, ACCENT, tint, ink } from '../ui/tokens'
import { t, punct, lang } from '../i18n'
import { regionName } from '../i18n/places'
import { normName } from '../utils/pickOnEnter'
import { keepTabInside } from '../utils/focusTrap'
import { setFlagMapAt } from '../flagmap/deepLink'

/**
 * Local flags (a test-site prototype, src/features.ts → LOCAL_FLAGS_TEST): in
 * the United States' Codex entry, a "Regional flags" line that opens grids of
 * flags, one level at a time: the states, then (New Hampshire only, for now)
 * its counties, then a county's towns, then a town's card with "Show on Flag
 * Map". The places, names, flags and credits are Flag Map's own
 * (public/flagmap/geo/, read as Flag Map's worker reads them: src/flagmap/types.ts
 * → AreaProps), fetched when the entry opens; no shapes are drawn. Only places
 * with a flag are shown, and a quiet line counts the rest. A county without a
 * flag of its own shows when towns in it have theirs (Flag Map's patches).
 */

/** The country's first level and the states whose levels below are wired for this test. */
const COUNTRY = { id: 'us', key: 'a1/us' }
const OPEN_STATES = new Set(['33', '25']) // New Hampshire, Massachusetts
const DC = '11'
const COMMONS_PAGE = 'https://commons.wikimedia.org/wiki/'
const HIST = 'localflags'
const A = T.cyan // Flag Map's accent

interface Place {
  id: string
  name: string
  /** The level below (its key: "c/33"), or null at the last level. */
  kids: string | null
  /** The flag, relative to the site's base. */
  flag: string | null
  aspect: number
  /** Commons page, licence, author. */
  credit: string[] | null
}
interface Level {
  places: Place[]
  /** Flagged places further down that show through places without a flag: by the id of the place they're in. */
  through: Map<string, Place[]>
}

interface Props { f?: string; fa?: number; fc?: string[]; id: string; n: string; k?: string; p?: string }
interface Topo { objects: Record<string, { geometries: { properties: Props }[] }> }

const placeOf = (p: Props): Place => ({
  id: p.id, name: p.n, kids: p.k ?? null, flag: p.f ?? null, aspect: p.fa ?? 1.5,
  credit: p.fc ? [COMMONS_PAGE + p.fc[0], ...p.fc.slice(1)] : null,
})

const levels = new Map<string, Promise<Level>>()
/** A level of Flag Map's data, once: only its areas' properties are read. */
function loadLevel(key: string): Promise<Level> {
  let p = levels.get(key)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}flagmap/geo/${key}.json`)
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Topo> })
      .then(topo => {
        const through = new Map<string, Place[]>()
        for (const g of topo.objects.patches?.geometries ?? []) {
          const pr = g.properties
          if (!pr.p || !pr.f) continue
          through.set(pr.p, [...(through.get(pr.p) ?? []), placeOf(pr)])
        }
        return { places: topo.objects.areas.geometries.map(g => placeOf(g.properties)), through }
      })
    p.catch(() => levels.delete(key)) // a blip is forgotten, so opening again retries
    levels.set(key, p)
  }
  return p
}

/** A place's name in the player's language: the states the app has names for; counties and towns as the Census writes them. */
const placeName = (p: Place) => /^\d\d$/.test(p.id) ? regionName(p.id === DC ? 'Washington, D.C.' : p.name) : p.name
const byName = (a: Place, b: Place) => placeName(a).localeCompare(placeName(b), lang())

/** The line's numbers: the states and D.C., and each wired state's counties and towns. */
interface Counts { states: number; place: string; counties: number; towns: number }
let countsP: Promise<Counts> | null = null
function loadCounts(): Promise<Counts> {
  countsP ??= (async () => {
    const top = await loadLevel(COUNTRY.key)
    const state = top.places.find(p => OPEN_STATES.has(p.id) && p.kids)!
    const counties = await loadLevel(state.kids!)
    const towns = await Promise.all(counties.places.filter(c => c.kids).map(c => loadLevel(c.kids!)))
    return {
      states: top.places.filter(p => p.id !== DC).length, place: placeName(state),
      counties: counties.places.length, towns: towns.reduce((n, l) => n + l.places.length, 0),
    }
  })()
  countsP.catch(() => { countsP = null })
  return countsP
}

/** The line in the United States' entry, and the drill-down it opens. */
export default function LocalFlagsLine({ country, onOpenFlagMap }: { country: string; onOpenFlagMap?: () => void }) {
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState<Counts | null>(null)
  useEffect(() => { loadCounts().then(setCounts, () => {}) }, [])
  return (
    <div className="mt-3">
      <button onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="geo-tap w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-left"
        style={{ minHeight: 44, background: T.surface, border: `1px solid ${tint(A, 0.35)}` }}>
        <span className="min-w-0">
          <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: ink(A, T.surface) }}>{t('Regional flags')}</span>
          <span className="block" style={{ color: T.muted, fontSize: 12, lineHeight: 1.4, marginTop: 2, minHeight: 17 }}>
            {counts ? t('{states} · {place}: {counties}, {towns}', {
              states: t(['{n} state and D.C.', '{n} states and D.C.'], { n: counts.states }),
              place: counts.place,
              counties: t(['{n} county', '{n} counties'], { n: counts.counties }),
              towns: t(['{n} town', '{n} towns'], { n: counts.towns }),
            }) : ' '}
          </span>
        </span>
        <ChevronRight size={17} color={A} strokeWidth={1.6} absoluteStrokeWidth aria-hidden style={{ flexShrink: 0 }} />
      </button>
      {open && <LocalFlagsScreen country={country} onClose={() => setOpen(false)} onOpenFlagMap={onOpenFlagMap} />}
    </div>
  )
}

/** The drill-down: a full page over the Codex, one level at a time. Each level
 *  below the first has its own history entry (as Flag Map's do), so the
 *  phone's Back goes up one; from the first it closes. */
function LocalFlagsScreen({ country, onClose, onOpenFlagMap }: { country: string; onClose: () => void; onOpenFlagMap?: () => void }) {
  // The places tapped, from the state down: depth is how many.
  const [trail, setTrail] = useState<Place[]>([])
  const depth = trail.length
  const depthRef = useRef(0)
  depthRef.current = depth
  const syncing = useRef(false)
  const leaving = useRef<(() => void) | null>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  // ── history ──
  const entryDepth = () => {
    const st = window.history.state as { globalio?: string; depth?: number } | null
    return st?.globalio === HIST ? st.depth ?? 0 : -1
  }
  useEffect(() => {
    // The screen's own entry (kept through React's StrictMode remount).
    if (entryDepth() < 0) try { window.history.pushState({ globalio: HIST, depth: 0 }, '') } catch { /* ignore */ }
    const onPop = () => {
      const at = entryDepth()
      if (leaving.current) {
        if (at < 0) { const then = leaving.current; leaving.current = null; closeRef.current(); then() }
        return
      }
      if (at < 0) { closeRef.current(); return } // Back from the first level
      if (syncing.current) { syncing.current = false; sync(); return }
      if (at < depthRef.current) setTrail(tr => tr.slice(0, at))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  /** The history follows the screen: a push per level down, a step back when it went up. */
  function sync() {
    if (syncing.current || leaving.current) return
    const at = entryDepth()
    if (at < 0) return
    const d = depthRef.current
    if (d > at) {
      try { for (let k = at + 1; k <= d; k++) window.history.pushState({ globalio: HIST, depth: k }, '') } catch { /* ignore */ }
    } else if (d < at) {
      syncing.current = true
      window.history.go(d - at)
    }
  }
  useEffect(sync, [depth])
  /** Off the screen's entries, then `then` (closing, or opening Flag Map). */
  const leave = (then: () => void) => {
    const at = entryDepth()
    if (at < 0) { closeRef.current(); then(); return }
    leaving.current = then
    window.history.go(-(at + 1))
  }
  const up = (d: number) => setTrail(tr => tr.slice(0, d))
  const back = () => (depth > 0 ? up(depth - 1) : leave(() => {}))

  // ── a modal dialog: its heading takes the focus, Tab stays inside, Escape goes up one ──
  const dialog = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const backRef = useRef(back)
  backRef.current = back
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') backRef.current()
      else keepTabInside(e, dialog.current)
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); was?.focus?.() }
  }, [])
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    scroller.current?.scrollTo({ top: 0 })
  }, [depth])

  const here = trail[depth - 1]
  const key = depth === 0 ? COUNTRY.key : here.kids
  const crumbs = [country, ...trail.map(placeName)]
  const title = crumbs[crumbs.length - 1]

  return createPortal(
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="local-flags-title"
      style={{ position: 'fixed', inset: 0, maxWidth: 720, margin: '0 auto', zIndex: 2000, background: T.bg, color: T.text }}>
      <div ref={scroller} style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 2, background: T.bg, borderBottom: `1px solid ${T.line}`, padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <button onClick={back} aria-label={depth > 0 ? t('Up one level') : t('Back')} className="geo-tap"
            style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 999, background: T.surface, border: `1px solid ${T.line}`, color: T.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <ChevronLeft size={22} color={T.muted} strokeWidth={1.8} aria-hidden />
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: ink(ACCENT.codex), lineHeight: '16px' }}>{t('Regional flags')}</div>
            <h2 id="local-flags-title" ref={heading} tabIndex={-1} className="geo-display"
              style={{ fontWeight: 700, fontSize: 20, lineHeight: 1.15, margin: '2px 0 0', outline: 'none', overflowWrap: 'break-word', hyphens: 'auto', WebkitHyphens: 'auto' }}>{title}</h2>
            {depth > 0 && (
              <nav aria-label={t('Where you are')} style={{ marginTop: 2 }}>
                <ol style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, margin: 0, padding: 0, listStyle: 'none', fontSize: 13, lineHeight: '20px' }}>
                  {crumbs.map((c, i) => {
                    const last = i === crumbs.length - 1
                    return (
                      <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
                        {i > 0 && <ChevronRight aria-hidden size={14} color={T.dim} strokeWidth={2} style={{ flexShrink: 0 }} />}
                        {last
                          ? <span aria-current="location" style={{ color: T.text, fontWeight: 600 }}>{c}</span>
                          : <button onClick={() => up(i)}
                              style={{ color: ink(A), fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3, padding: '12px 0', margin: '-12px 0', background: 'none', border: 0, cursor: 'pointer', font: 'inherit' }}>
                              {c}
                            </button>}
                      </li>
                    )
                  })}
                </ol>
              </nav>
            )}
          </div>
        </header>

        <div style={{ padding: '16px 16px 48px' }}>
          {key
            ? <LevelGrid key={key} levelKey={key} depth={depth} onPick={p => setTrail(tr => [...tr, p])} />
            : <TownCard town={here} county={trail[depth - 2]} state={trail[depth - 3]}
                onShow={onOpenFlagMap && (() => {
                  setFlagMapAt([COUNTRY.id, ...trail.map(p => p.id)])
                  leave(onOpenFlagMap)
                })} />}
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** Columns: 3 on a phone, 4 or 5 wider (the screen is at most 720 wide). */
function useCols() {
  const w = () => Math.min(typeof window === 'undefined' ? 390 : window.innerWidth, 720)
  const [width, setWidth] = useState(w)
  useEffect(() => {
    const onResize = () => setWidth(w())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return width >= 640 ? 5 : width >= 520 ? 4 : 3
}

/** One level as a grid of its flags, with a filter on top. */
function LevelGrid({ levelKey, depth, onPick }: { levelKey: string; depth: number; onPick: (p: Place) => void }) {
  const [level, setLevel] = useState<Level | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const [search, setSearch] = useState('')
  const cols = useCols()
  useEffect(() => {
    let live = true
    setFailed(false)
    loadLevel(levelKey).then(l => { if (live) setLevel(l) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [levelKey, tries])

  // Shown: places with a flag, and (where the level goes on down) places
  // whose flagged towns show through; A–Z by the name shown.
  const shown = useMemo(() => {
    if (!level) return []
    return level.places.filter(p => p.flag || (p.kids && level.through.has(p.id))).sort(byName)
  }, [level])
  const q = normName(search)
  const list = q ? shown.filter(p => normName(placeName(p)).includes(q) || normName(p.name).includes(q)) : shown

  if (failed) {
    return (
      <div role="alert" style={{ textAlign: 'center', padding: '32px 0', color: T.muted, fontSize: 14 }}>
        <p style={{ margin: '0 0 12px' }}>{t('These flags couldn’t load. Check your connection.')}</p>
        <button onClick={() => setTries(n => n + 1)} className="geo-tap"
          style={{ minHeight: 44, padding: '8px 20px', borderRadius: 999, background: ink(A, T.onAccent), color: T.onAccent, fontWeight: 700, border: 0, cursor: 'pointer' }}>
          {t('Try again')}
        </button>
      </div>
    )
  }
  if (!level) return <div role="status" style={{ textAlign: 'center', padding: '32px 0', color: T.muted, fontSize: 14 }}>{t('Loading…')}</div>

  const without = level.places.length - shown.length
  return (
    <>
      <div className="field-box flex items-center gap-2 px-4 py-2.5 rounded-xl mb-2" style={{ background: T.surface, border: `1px solid ${T.line}` }}>
        <Search size={16} color={T.dim} strokeWidth={1.6} absoluteStrokeWidth aria-hidden />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder={t('Filter by name…')} aria-label={t('Filter by name')}
          className="flex-1 bg-transparent text-base outline-none" style={{ color: T.text, minWidth: 0 }} />
        {search && (
          <button onClick={() => setSearch('')} aria-label={t('Clear search')} className="flex items-center justify-center"
            style={{ width: 44, height: 44, margin: '-12px -14px -12px 0', flexShrink: 0, color: T.dim, fontSize: 16 }}>✕</button>
        )}
      </div>
      <p style={{ color: T.muted, fontSize: 12, margin: '0 2px 12px' }}>
        {t(['{n} flag', '{n} flags'], { n: shown.length })}
      </p>

      {list.length === 0
        ? <p style={{ textAlign: 'center', color: T.muted, fontSize: 14, padding: '24px 0' }}>{t('No flags match “{q}”', { q: search.trim() })}</p>
        : (
          <ul style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: '12px 8px', margin: 0, padding: 0, listStyle: 'none' }}>
            {list.map(p => {
              // The states: only those wired for this test go on down. Below, every county with flags does, and a town opens its card.
              const tappable = depth === 0 ? OPEN_STATES.has(p.id) && !!p.kids : true
              const through = !p.flag ? level.through.get(p.id) ?? [] : []
              return (
                <li key={p.id}>
                  <FlagTile place={p} tappable={tappable} onPick={() => onPick(p)}
                    note={!p.flag ? t(['{n} town flag', '{n} town flags'], { n: through.length }) : null} />
                </li>
              )
            })}
          </ul>
        )}

      {without > 0 && (
        <p style={{ color: T.dim, fontSize: 12, textAlign: 'center', margin: '20px 0 0' }}>
          {t('+ {n} without a flag on record', { n: without })}
        </p>
      )}
    </>
  )
}

function FlagTile({ place, tappable, note, onPick }: { place: Place; tappable: boolean; note: string | null; onPick: () => void }) {
  const name = placeName(place)
  const [broken, setBroken] = useState(false)
  const inner = (
    <>
      <span style={{ width: '100%', aspectRatio: '3 / 2', borderRadius: 4, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: T.surfaceHi, border: place.flag && !broken ? `1px solid ${T.line}` : `1px dashed ${T.lineHi}` }}>
        {place.flag && !broken
          ? <img src={import.meta.env.BASE_URL + place.flag} alt={t('Flag of {place}', { place: name })} loading="lazy" decoding="async"
              onError={() => setBroken(true)} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          : <span style={{ fontSize: 10, fontWeight: 700, color: T.dim, textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'center', padding: 4 }}>{t('No flag')}</span>}
      </span>
      <span style={{ fontSize: 12, lineHeight: 1.25, fontWeight: 600, color: T.text, textAlign: 'center', overflowWrap: 'break-word', hyphens: 'auto', WebkitHyphens: 'auto', maxWidth: '100%' }}>{name}</span>
      {note && <span style={{ fontSize: 11, lineHeight: 1.25, color: T.muted, textAlign: 'center' }}>{note}</span>}
    </>
  )
  const col: React.CSSProperties = { width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 6, borderRadius: 10, minHeight: 44 }
  if (!tappable) return <div style={{ ...col, border: '1px solid transparent' }}>{inner}</div>
  return (
    <button onClick={onPick} className="geo-tap local-flag-tile"
      style={{ ...col, background: T.surface, border: `1px solid ${tint(A, 0.45)}`, cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
      {inner}
    </button>
  )
}

/** A town's card: its flag large, its name, where it is, the flag's credit, and the way to it on Flag Map. */
function TownCard({ town, county, state, onShow }: { town: Place; county?: Place; state?: Place; onShow?: () => void }) {
  const name = placeName(town)
  const [broken, setBroken] = useState(false)
  const credit = town.credit
  const where = [county, state].filter((p): p is Place => !!p).map(placeName).join(', ')
  return (
    <section aria-label={name} style={{ maxWidth: 420, margin: '0 auto', padding: 16, borderRadius: 16, background: T.surface, border: `1px solid ${T.line}` }}>
      {town.flag && !broken
        ? <img src={import.meta.env.BASE_URL + town.flag} alt={t('Flag of {place}', { place: name })} onError={() => setBroken(true)}
            style={{ width: '100%', maxHeight: 260, aspectRatio: `${Math.max(1, Math.min(2.2, town.aspect))}`, objectFit: 'contain', display: 'block', borderRadius: 6, border: `1px solid ${T.line}`, background: T.surfaceHi }} />
        : <div aria-hidden style={{ width: '100%', aspectRatio: '3 / 2', borderRadius: 6, border: `1px dashed ${T.lineHi}`, background: T.surfaceHi }} />}
      <h3 style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 22, lineHeight: 1.2, margin: '14px 0 0', overflowWrap: 'break-word' }}>{name}</h3>
      {where && <p style={{ color: T.muted, fontSize: 14, margin: '2px 0 0' }}>{where}</p>}
      {credit && (
        <p style={{ color: T.muted, fontSize: 11, margin: '10px 0 0', lineHeight: 1.4 }}>
          <a href={credit[0]} target="_blank" rel="noopener noreferrer" style={{ color: T.muted, textDecoration: 'underline' }}>{t('Flag image')}</a>
          {punct(':')} {credit[1]}{credit[2] ? ` · ${credit[2]}` : ''}
        </p>
      )}
      {onShow && (
        <button onClick={onShow} className="geo-tap"
          style={{ width: '100%', minHeight: 48, marginTop: 16, padding: '10px 16px', borderRadius: 12, border: 0, cursor: 'pointer', fontSize: 15, fontWeight: 700,
            background: ink(A, T.onAccent), color: T.onAccent, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {t('Show on Flag Map')}
        </button>
      )}
    </section>
  )
}
