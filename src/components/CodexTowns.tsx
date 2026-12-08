import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FLAGS } from '../data/flags'
import { T, tint, ink, over } from '../ui/tokens'
import { t, num, punct } from '../i18n'
import { areaName } from '../flagmap/names'
import { setFlagMapAt } from '../flagmap/deepLink'
import { loadIndex, loadLevel, byFlagThenName } from '../flagmap/codexIndex'
import { flagUrl } from '../flagmap/dataUrl'
import type { Place, TownIndex, Hit } from '../flagmap/codexIndex'
import RemixButton from './RemixButton'
import { REGION_ORDER, REGION_ICONS, RegionHeader, OpenAllPill, FlagThumb, NoFlagThumb } from './CodexParts'

// The inside of the Codex's "Counties & Towns" section (test site only:
// src/features.ts → LOCAL_FLAGS_TEST), and its search results. The Codex's own
// rows, nested as City Flags nests them: a continent (the Codex's headers, in
// its order: CodexParts), a country (its flag, name and counts), then its first level (states, provinces, prefectures, cantons…),
// then the next (counties, census divisions, municipalities…), then towns
// where Flag Map goes that deep. A place with nothing below opens its flag
// large, its credit and "Show on Flag Map". Every bullet is the Codex's own
// (CodexParts → FlagThumb): the whole flag, never cropped. A country with no
// flag anywhere below it isn't listed (scripts/flagmap/codex.mjs). The places, names, flags and
// credits are Flag Map's own (flagmap/codexIndex.ts): each level is fetched as
// its row opens. Every list: flags first, A–Z; then the places without one.
// Its own chunk, loaded when the section opens or a search finds a place.

/** Rows drawn at once: long lists (Minas Gerais' 853 municipalities) grow as they're scrolled. */
const BATCH = 100
const FLAG_BY_ID = new Map(FLAGS.map(f => [f.code.toLowerCase(), f]))

/** The section's counts, once (a small file): for the rows' "N flags · N places". */
function useIndex(): TownIndex | null {
  const [index, setIndex] = useState<TownIndex | null>(null)
  useEffect(() => {
    let live = true
    loadIndex().then(i => { if (live) setIndex(i) }, () => {})
    return () => { live = false }
  }, [])
  return index
}
/** A plural with its number written the player's way ("5,596"; t() picks the form from the plain number). */
const plural = (key: [string, string], n: number) => t(key, { n }).replace(String(n), num(n))
const countsLine = (c?: [number, number]) => c
  ? `${plural(['{n} flag', '{n} flags'], c[1])} · ${plural(['{n} place', '{n} places'], c[0])}`
  : null

export default function TownsBrowser({ color, onOpenFlagMap }: { color: string; onOpenFlagMap?: () => void }) {
  const [index, setIndex] = useState<TownIndex | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const [openRegions, setOpenRegions] = useState<Set<string>>(new Set())
  useEffect(() => {
    let live = true
    setFailed(false)
    loadIndex().then(i => { if (live) setIndex(i) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [tries])
  // The countries as the Codex names them (and Flag Map: flagmap/names.ts), each
  // in its flag, under its continent as the Codex's own list places it (data/flags.ts); a territory
  // that list hasn't (Puerto Rico), in its flag on the map, under the continent its index entry gives.
  const regions = useMemo(() => {
    const countries = (index?.countries ?? []).map(c => {
      const f = FLAG_BY_ID.get(c.id)
      return { ...c, name: areaName(c.id, c.n), flag: f?.flagUrl ?? (c.f ? flagUrl(c.f, 'countries') : null), region: f?.region ?? c.r }
    })
    return REGION_ORDER.map(region => ({ region, rows: byFlagThenName(countries.filter(c => c.region === region), r => r) }))
      .filter(g => g.rows.length)
  }, [index])
  if (failed) return <LoadFailed onRetry={() => setTries(n => n + 1)} />
  if (!index) return <Loading />
  const allOpen = openRegions.size === regions.length
  const toggleAll = () => setOpenRegions(allOpen ? new Set() : new Set(regions.map(g => g.region)))
  // Accordion like the Codex's other sections; "Open all" is the override.
  const toggleRegion = (r: string) => setOpenRegions(prev => (prev.has(r) ? new Set() : new Set([r])))
  return (
    <div className="mt-2">
      <div className="flex justify-end mb-1.5">
        <OpenAllPill color={color} allOpen={allOpen} onClick={toggleAll} />
      </div>
      {regions.map(({ region, rows }) => {
        const regionOpen = openRegions.has(region)
        return (
          <div key={region} className="mb-0.5">
            <RegionHeader label={region} count={rows.length} icon={REGION_ICONS[region]} color={color} open={regionOpen} onToggle={() => toggleRegion(region)} />
            {regionOpen && (
              <div className="mt-1">
                {rows.map(c => {
                  const isOpen = open === c.id
                  return (
                    <div key={c.id} id={`codex-towns-${c.id}`}>
                      <button onClick={() => setOpen(o => (o === c.id ? null : c.id))} aria-expanded={isOpen}
                        className="geo-tap w-full flex items-center gap-3 px-1.5 py-2.5 rounded-lg transition-all active:scale-[0.99] text-left"
                        style={{ background: isOpen ? tint(color, 0.07) : 'transparent', borderBottom: `1px solid ${tint(T.line, 0.55)}` }}>
                        {c.flag ? <FlagThumb src={c.flag} /> : <NoFlagThumb />}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm truncate" style={{ color: T.text }}>{c.name}</div>
                          <div style={{ color: isOpen ? ink(T.muted, over(color, 0.07)) : T.muted, marginTop: 2, fontSize: 11 }}>{countsLine(index.counts[c.k])}</div>
                        </div>
                        <ChevronDown size={17} color={color} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
                          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                      </button>
                      {isOpen && (
                        <Nest color={color}>
                          <LevelList levelKey={c.k} path={[c.id]} trail={[c.name]} counts={index.counts} color={color} onOpenFlagMap={onOpenFlagMap} />
                        </Nest>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** A level's rows, indented under the row that opened them (as City Flags' are). */
function Nest({ color, children }: { color: string; children: React.ReactNode }) {
  return <div className="carto-slide-up" style={{ margin: '4px 0 8px 12px', paddingLeft: 8, borderLeft: `2px solid ${tint(color, 0.25)}` }}>{children}</div>
}
const Loading = () => <p className="text-xs px-1 py-3" role="status" style={{ color: T.dim }}>{t('Loading…')}</p>
function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <p className="text-xs px-1 py-3" role="alert" style={{ color: T.muted }}>
      {t('These flags couldn’t load. Check your connection.')}{' '}
      <button onClick={onRetry} className="geo-tap" style={{ minHeight: 44, padding: 0, background: 'none', border: 0, cursor: 'pointer', color: ink(T.amber), fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3, font: 'inherit' }}>
        {t('Try again')}
      </button>
    </p>
  )
}

/** One of Flag Map's levels as rows: fetched when it opens, one row open at a time. */
function LevelList({ levelKey, path, trail, counts, color, onOpenFlagMap }: {
  levelKey: string; path: string[]; trail: string[]; counts: Record<string, [number, number]>; color: string; onOpenFlagMap?: () => void
}) {
  const [places, setPlaces] = useState<Place[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const [shown, setShown] = useState(BATCH)
  useEffect(() => {
    let live = true
    setFailed(false)
    loadLevel(levelKey).then(l => { if (live) setPlaces(byFlagThenName(l, p => p)) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [levelKey, tries])
  // The next rows as the end of the list comes near (the button below does the same by hand).
  const more = useRef<HTMLDivElement>(null)
  const left = places ? places.length - shown : 0
  useEffect(() => {
    const el = more.current
    if (!el || left <= 0 || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setShown(n => n + BATCH) }, { rootMargin: '600px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [left])
  if (failed) return <LoadFailed onRetry={() => setTries(n => n + 1)} />
  if (!places) return <Loading />
  return (
    <>
      {places.slice(0, shown).map(p => (
        <PlaceRow key={p.id} place={p} levelKey={levelKey} path={path} trail={trail} color={color}
          sub={p.kids ? countsLine(counts[p.kids]) : null} counts={counts}
          open={open === p.id} onToggle={() => setOpen(o => (o === p.id ? null : p.id))} onOpenFlagMap={onOpenFlagMap} />
      ))}
      {left > 0 && (
        <div ref={more}>
          <button onClick={() => setShown(n => n + BATCH)} className="geo-tap w-full text-left px-1.5"
            style={{ minHeight: 44, background: 'transparent', border: 0, cursor: 'pointer', color: ink(color), fontSize: 12, fontWeight: 600 }}>
            {t('Show {n} more', { n: num(Math.min(BATCH, left)) })}
          </button>
        </div>
      )}
    </>
  )
}

/** A place: its flag, name and a line (its counts, or in search, where it is); open for the level below, or for its flag. */
function PlaceRow({ place: p, levelKey, path, trail, sub, counts, color, open, onToggle, onOpenFlagMap }: {
  place: Place; levelKey: string; path: string[]; trail: string[]; sub: string | null
  counts: Record<string, [number, number]> | null; color: string; open: boolean; onToggle: () => void; onOpenFlagMap?: () => void
}) {
  return (
    <div>
      <button onClick={onToggle} aria-expanded={open}
        className="geo-tap w-full flex items-center gap-3 px-1.5 py-2.5 rounded-lg transition-all active:scale-[0.99] text-left"
        style={{ background: open ? tint(color, 0.07) : 'transparent', borderBottom: `1px solid ${tint(T.line, 0.55)}` }}>
        {p.src ? <FlagThumb src={p.src} /> : <NoFlagThumb />}
        <div className="flex-1 min-w-0">
          {/* Long names wrap ("Saint-Jean-sur-Richelieu"), never cut off. */}
          <div className="font-semibold text-sm" style={{ color: T.text, lineHeight: 1.25, overflowWrap: 'break-word' }}>{p.name}</div>
          {sub && <div className="truncate" style={{ color: open ? ink(T.muted, over(color, 0.07)) : T.muted, marginTop: 2, fontSize: 11 }}>{sub}</div>}
        </div>
        <ChevronDown size={15} color={color} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
      {open && (p.kids
        ? <Nest color={color}><KidsOf place={p} path={path} trail={trail} counts={counts} color={color} onOpenFlagMap={onOpenFlagMap} /></Nest>
        : <PlaceDetail place={p} levelKey={levelKey} path={path} trail={trail} color={color} onOpenFlagMap={onOpenFlagMap} />)}
    </div>
  )
}

/** The level below a place (counts loaded first when a search hit opens it). */
function KidsOf({ place: p, path, trail, counts, color, onOpenFlagMap }: {
  place: Place; path: string[]; trail: string[]; counts: Record<string, [number, number]> | null; color: string; onOpenFlagMap?: () => void
}) {
  const index = useIndex()
  const c = counts ?? index?.counts
  if (!c) return <Loading />
  return <LevelList levelKey={p.kids!} path={[...path, p.id]} trail={[p.name, ...trail]} counts={c} color={color} onOpenFlagMap={onOpenFlagMap} />
}

/** A place's flag large, its name, where it is, the flag's credit (as Flag Map's card gives it) and the way to it on Flag Map. */
function PlaceDetail({ place, levelKey, path, trail, color, onOpenFlagMap }: {
  place: Place; levelKey: string; path: string[]; trail: string[]; color: string; onOpenFlagMap?: () => void
}) {
  // A search hit has no credit yet: its level gives it (the same file Flag Map reads).
  const [full, setFull] = useState<Place>(place)
  useEffect(() => {
    if (place.credit || !place.flag) return
    let live = true
    loadLevel(levelKey).then(l => { const x = l.find(a => a.id === place.id); if (live && x) setFull(x) }, () => {})
    return () => { live = false }
  }, [place, levelKey])
  const [err, setErr] = useState(false)
  const p = full
  const link = { color: ink(color, T.surfaceHi), fontWeight: 600 }
  const at = [...path, p.id]
  const credit = p.credit
  return (
    <div className="carto-slide-up" style={{ margin: '6px 0 10px', padding: 14, borderRadius: 14, background: T.surfaceHi, border: `1px solid ${tint(color, 0.22)}` }}>
      <div className="rounded-xl overflow-hidden mb-3" style={{ border: `1px ${p.flag && !err ? 'solid' : 'dashed'} ${T.line}`, background: T.surface }}>
        {p.src && !err
          ? <img src={p.src} alt={t('Flag of {place}', { place: p.name })} onError={() => setErr(true)}
              style={{ width: '100%', height: 180, objectFit: 'contain', display: 'block', padding: 12, boxSizing: 'border-box' }} />
          : <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.dim, fontSize: 12 }}>{t('No flag on record')}</div>}
      </div>
      <h3 className="geo-display font-bold text-sm" style={{ color: T.text, margin: 0, overflowWrap: 'break-word' }}>
        {p.name}{p.official !== p.name && <span style={{ color: T.muted, fontWeight: 400 }}> · {p.official}</span>}
      </h3>
      {trail.length > 0 && <p className="text-xs" style={{ color: T.muted, margin: '2px 0 0', lineHeight: 1.5 }}>{trail.join(', ')}</p>}
      {credit && (
        <p className="text-xs" style={{ color: T.dim, lineHeight: 1.6, marginTop: 8, overflowWrap: 'anywhere' }}>
          <a href={credit[0]} target="_blank" rel="noopener noreferrer" style={link}>{t('Flag image')}</a>
          {punct(':')} {credit[1]}{credit[2] ? ` · ${credit[2]}` : ''}
        </p>
      )}
      <a href={`${import.meta.env.BASE_URL}?play=flagmap&at=${at.map(encodeURIComponent).join('/')}`}
        onClick={e => {
          if (!onOpenFlagMap || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
          e.preventDefault()
          setFlagMapAt(at)
          onOpenFlagMap()
        }}
        className="text-xs" style={{ ...link, display: 'inline-flex', alignItems: 'center', minHeight: 44, textDecoration: 'underline', textUnderlineOffset: 3 }}>
        {t('Show on Flag Map')}
      </a>
      {p.src && <div><RemixButton url={p.src} name={p.name} style={{ marginTop: 4 }} /></div>}
    </div>
  )
}

/** The Codex's search, below the other matches: places in this section, as its rows. */
export function TownsResults({ hits, total, color, onOpenFlagMap }: { hits: Hit[]; total: number; color: string; onOpenFlagMap?: () => void }) {
  const [open, setOpen] = useState<string | null>(null)
  if (!hits.length) return null
  return (
    <div className="mt-4">
      <div aria-hidden className="flex items-center gap-3" style={{ margin: '8px 2px 8px' }}>
        <span style={{ flex: 1, height: 1, background: T.line }} />
        <span className="geo-micro" style={{ fontSize: 8.5, color: T.dim }}>{t('Counties & towns · {n}', { n: num(total) })}</span>
        <span style={{ flex: 1, height: 1, background: T.line }} />
      </div>
      {hits.map(h => {
        const k = `${h.key}:${h.place.id}`
        return (
          <PlaceRow key={k} place={h.place} levelKey={h.key} path={h.path} trail={h.trail} sub={h.trail.join(', ')} counts={null}
            color={color} open={open === k} onToggle={() => setOpen(o => (o === k ? null : k))} onOpenFlagMap={onOpenFlagMap} />
        )
      })}
      {total > hits.length && (
        <p className="text-xs px-1 pt-2" style={{ color: T.dim }}>{t('Type more of the name to see the other {n}.', { n: num(total - hits.length) })}</p>
      )}
    </div>
  )
}
