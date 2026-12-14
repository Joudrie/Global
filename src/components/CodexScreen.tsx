import { useState, useMemo, useRef, useEffect, useLayoutEffect, useReducer, lazy, Suspense, createContext, useContext } from 'react'
import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'
import { FLAGS } from '../data/flags'
import { CAPITALS } from '../data/capitals'
import { CODEX_COUNTS, LOCAL_COUNTS, PROPOSAL_COUNTS, GREEK_COUNTS } from '../data/codexCounts'
import { LOCAL_FLAGS_TEST, FLAG_PROPOSALS_TEST, GREEK_LIFE_TEST, MEGA_FILTERS_TEST } from '../features'
import { rankOf } from '../data/megaKinds'
import type { Selection } from '../data/megaTags'
import { IDENTITY_SECTIONS } from '../ui/sideMenu'
import type { GRegion, GRow } from '../data/codexGalleries'
import type { MegaFlag } from '../data/megaCodex'
import type { CountryArms } from '../data/coatsOfArms'
import type { FormerStateFlag, CurrentStateFlag } from '../data/formerStateFlags'
import type { FlagProposal } from '../data/flagProposals'
import type { GreekOrg, GreekKind } from '../data/greekLife'
import { T, ACCENT, FONT, tint, ink } from '../ui/tokens'
import { normName, matchNames, titleSortKey } from '../utils/pickOnEnter'
import { commonsSource, commonsThumb } from '../utils/commons'
import SourceCredit, { commonsLines, SOURCE_LABELS } from './SourceCredit'
import { ScreenHeader } from './ui'
import AdBox from './AdBox'
import { AD_SLOTS } from '../ads'
import { LineIcon, ChevronLeftIcon } from './icons'
import { useBackToClose } from '../utils/backClose'
import { keepTabInside } from '../utils/focusTrap'
import RemixButton from './RemixButton'
import { REGION_ORDER, REGION_ICONS, RegionHeader, OpenAllPill, FlagThumb, NoFlagThumb, CodexRow, Nest, stateLine } from './CodexParts'
import { t, num, lang } from '../i18n'
import { tr } from '../i18n/react'
import { armsKind } from '../utils/whoseArms'
import { capitalName, nameOf, localNames, typedSpellings, regionName, cityName } from '../i18n/places'
import { megaIndex, megaSearch, foldName, MIN_QUERY, MEGA_LETTERS, letterOf as titleLetter } from '../utils/megaSearch'
import type { MegaIndex } from '../utils/megaSearch'
import { Search, Anchor, ChevronDown, Castle, Sun, Mountain, Landmark, MoonStar, Sailboat, Rainbow, Users, Feather, MapPin, Crown, Vote, Building2, Shield, History, Shuffle, Signpost, Lightbulb, GraduationCap } from 'lucide-react'

// The list opens on FLAGS alone. Everything else loads on demand, once: a
// country's entry (its own chunk) when a region opens, a gallery's data when
// its section opens, every flag when the reader searches or opens the Mega
// Codex. The closed sections show CODEX_COUNTS meanwhile.
interface LazyData<V> { get: () => V | undefined; load: () => Promise<V> }
function lazyData<V>(load: () => Promise<V>): LazyData<V> {
  let value: V | undefined
  let pending: Promise<V> | undefined
  // A failed fetch (a connection blip) is forgotten, so opening again retries.
  return { get: () => value, load: () => (pending ??= load().then(v => (value = v), e => { pending = undefined; throw e })) }
}
const quietly = (p: Promise<unknown>) => { p.catch(() => {}) }
/** The data once loaded; starts loading when `when` turns true. */
function useData<V>(data: LazyData<V>, when: boolean): V | undefined {
  const [, loaded] = useReducer((n: number) => n + 1, 0)
  useEffect(() => { if (when && data.get() === undefined) quietly(data.load().then(loaded)) }, [data, when])
  return data.get()
}
const loadCountry = () => import('./CodexCountry')
const CountryDetail = lazy(loadCountry)
const IDENTITY = lazyData(() => import('../data/identityFlags'))
const PEOPLES = lazyData(() => Promise.all([import('../data/codexGalleries'), import('../data/ethnicFlags'), import('../data/identityFlags')])
  .then(([g, e, i]) => g.peoplesRegions(e.ETHNIC_FLAGS, i.IDENTITY_FLAGS)))
const EXTINCT = lazyData(() => Promise.all([import('../data/codexGalleries'), import('../data/extinctStates'), import('../data/historicalFlags'), import('../data/stateLines')])
  .then(([g, e, h, l]) => g.extinctRegions(e.EXTINCT_STATES, h.HISTORICAL_FLAGS, l)))
const ORGS = lazyData(() => Promise.all([import('../data/codexGalleries'), import('../data/orgFlags')]).then(([g, o]) => g.orgRegions(o.ORG_FLAGS)))
// Flag Proposals (test site only: src/features.ts): its data when the section
// opens; with the switch on, search and the Mega Codex take its flags too
// (data/flagProposals.ts → withProposals). Off, nothing of it loads.
const PROPOSALS_ON = FLAG_PROPOSALS_TEST()
const PROPOSALS = lazyData(() => import('../data/flagProposals'))
const BASE_FLAGS = PROPOSALS_ON
  ? lazyData(() => Promise.all([import('../data/megaCodex'), PROPOSALS.load()]).then(([m, p]) => p.withProposals(m.ALL_FLAGS_AZ)))
  : lazyData(() => import('../data/megaCodex').then(m => m.ALL_FLAGS_AZ))
// Greek Life (test site only: src/features.ts): its data when the section
// opens; with the switch on, the Mega Codex takes the organizations with a
// free flag image (data/greekLife.ts → withGreekLife) and the Codex's search
// finds every organization, those without one too (greekSearchOnly). Off,
// nothing of it loads.
const GREEK_ON = GREEK_LIFE_TEST()
const GREEK = lazyData(() => import('../data/greekLife'))
const ALL_FLAGS = GREEK_ON
  ? lazyData(() => Promise.all([BASE_FLAGS.load(), GREEK.load()]).then(([all, g]) => g.withGreekLife(all)))
  : BASE_FLAGS
const SEARCH_FLAGS = GREEK_ON
  ? lazyData(() => Promise.all([ALL_FLAGS.load(), GREEK.load()]).then(([all, g]) => [...all, ...g.greekSearchOnly()]))
  : ALL_FLAGS
// Coats of arms (beta): the list when the section opens, an entry's detail
// (its own chunk) when a row opens. The images are fetched by the rows.
const ARMS = lazyData(() => import('../data/coatsOfArms').then(m => m.COATS_OF_ARMS))
const ArmsDetail = lazy(() => import('./CodexArms'))
// Former U.S. state flags: the list and today's flags, when the section opens.
const STATE_FLAGS = lazyData(() => import('../data/formerStateFlags'))
// City flags (beta): continents, countries and cities, with their data, in one
// chunk loaded when the section opens.
const CitiesBrowser = lazy(() => import('./CodexCities'))
// Counties & Towns: Flag
// Map's places below the countries, a level fetched as its row opens
// (CodexTowns, flagmap/codexIndex.ts); search reads their names from a file
// fetched when the reader first types.
const LOCAL = LOCAL_FLAGS_TEST()
const TownsBrowser = lazy(() => import('./CodexTowns'))
const TownsResults = lazy(() => import('./CodexTowns').then(m => ({ default: m.TownsResults })))
const TOWN_SEARCH = lazyData(() => import('../flagmap/codexIndex').then(m => m.loadSearch()))
const TOWNS_COLOR = T.green
// The Mega Codex wall: every flag in the app; on the test site, Counties &
// Towns' flags too (flagmap/codexIndex.ts → withTownFlags), read from the
// section's own names file when the wall opens. Search keeps to ALL_FLAGS:
// it lists the towns under their own divider.
const MEGA_WALL = LOCAL
  ? lazyData(() => Promise.all([ALL_FLAGS.load(), import('../flagmap/codexIndex')])
      .then(([all, m]) => m.loadMegaWithTowns(all).catch(() => all)))
  : ALL_FLAGS

// Same etched treatment for the identity collections.
const CAT_ICONS: Record<string, typeof Castle> = {
  'Pride & LGBTQ+': Rainbow, 'Pan-National & Ethnic': Users, 'Indigenous Peoples': Feather,
  'Separatist & Autonomous': MapPin, Micronations: Crown, 'Civic & Ideological': Vote,
}

interface Props {
  onBack?: () => void
  initialCode?: string | null
  /** Rendered inside the dashboard's Codex tab: no back button on the list
   *  view (the bottom tab bar is the navigation). */
  embedded?: boolean
  /** Opens Flag Map (Counties & Towns' "Show on Flag Map": src/features.ts). */
  onOpenFlagMap?: () => void
  /** A section to open on, open and scrolled to (the side menu, test site
   *  only: ui/sideMenu.ts → codexItems; "countries" is the list at the top). */
  initialSection?: string | null
}

// The section the Codex opened on (initialSection): that section starts open.
const JumpTo = createContext<string | null>(null)
const useJump = (section: string) => useContext(JumpTo) === section

const CAPITAL_BY_CODE = new Map(CAPITALS.map(c => [c.code, c.capital]))

// The Codex tab remembers where the reader was for this browser session
// (search, open regions, open country, scroll), so leaving the tab or opening
// a game and coming back picks up there instead of on a fresh list.
const VIEW_KEY = 'globalio_codex_view'
interface CodexView { search: string; regions: string[]; code: string | null; scroll: number }
function loadView(): CodexView | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(VIEW_KEY) || 'null')
    return v && typeof v.search === 'string' && Array.isArray(v.regions) ? v : null
  } catch { return null }
}
function saveView(v: CodexView) {
  try { sessionStorage.setItem(VIEW_KEY, JSON.stringify(v)) } catch { /* ignore */ }
}
// Nearest scrolling ancestor: the dashboard's <main> when embedded.
function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement; p; p = p.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p
  }
  return null
}
const rowId = (code: string) => `codex-${code}`

export default function CodexScreen({ onBack, initialCode, embedded = false, onOpenFlagMap, initialSection = null }: Props) {
  // A deep link (Flag of the Day → its entry, or a section from the side
  // menu) opens there; otherwise the embedded Codex restores the reader's last view.
  const [saved] = useState(() => (embedded && initialCode == null && !initialSection ? loadView() : null))
  const headRef = useRef<HTMLDivElement>(null)
  // A tapped country expands inline beneath its row — browsing never leaves
  // the page, so there's nothing to "go back" from.
  const [selectedCode, setSelectedCode] = useState<string | null>(initialCode ?? saved?.code ?? null)
  const [search, setSearch] = useState(saved?.search ?? '')
  // Regions start collapsed; store which are expanded
  const [expandedRegions, setExpandedRegions] = useState<Set<string>>(() => {
    if (saved) return new Set(saved.regions)
    const f = initialCode != null ? FLAGS.find(x => x.code === initialCode) : null
    return new Set(f ? [f.region] : [])
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const scrollTop = useRef(saved?.scroll ?? 0)
  const viewRef = useRef({ search, regions: [...expandedRegions], code: selectedCode })
  useEffect(() => {
    if (!embedded) return
    viewRef.current = { search, regions: [...expandedRegions], code: selectedCode }
    saveView({ ...viewRef.current, scroll: scrollTop.current })
  }, [embedded, search, expandedRegions, selectedCode])
  // On mount: a deep-linked entry scrolls to the top of the screen; otherwise
  // the embedded list goes back to where it was. initialCode is read once,
  // like the state above.
  useLayoutEffect(() => {
    if (initialCode) {
      document.getElementById(rowId(initialCode))?.scrollIntoView({ block: 'start' })
      // Clear the pinned header (standalone only) so the entry's top shows.
      const h = headRef.current?.offsetHeight ?? 0
      if (h) window.scrollBy(0, -h)
    }
    if (!embedded) return
    const scroller = scrollParent(rootRef.current)
    if (!scroller) return
    if (initialSection) {
      const at = rootRef.current?.querySelector<HTMLElement>(`[data-codex-section="${initialSection}"]`)
      if (at) at.scrollIntoView({ block: 'start' })
      else scroller.scrollTop = 0
      scrollTop.current = scroller.scrollTop
    } else if (!initialCode) scroller.scrollTop = scrollTop.current
    const onScroll = () => { scrollTop.current = scroller.scrollTop }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      saveView({ ...viewRef.current, scroll: scrollTop.current })
    }
  }, [])

  // A section opened from the side menu stays at the top while its rows load
  // in below it (until the reader scrolls or touches the page, or 3 seconds pass).
  useEffect(() => {
    if (!embedded || !initialSection || typeof ResizeObserver === 'undefined') return
    const root = rootRef.current
    const scroller = scrollParent(root)
    const at = root?.querySelector<HTMLElement>(`[data-codex-section="${initialSection}"]`)
    if (!root || !scroller || !at) return
    let done = false
    const quit = () => { done = true }
    const hold = new ResizeObserver(() => { if (!done) at.scrollIntoView({ block: 'start' }) })
    hold.observe(root)
    const timer = window.setTimeout(quit, 3000)
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    for (const e of events) window.addEventListener(e, quit, { passive: true, capture: true })
    return () => {
      hold.disconnect()
      window.clearTimeout(timer)
      for (const e of events) window.removeEventListener(e, quit, { capture: true })
    }
  }, [])

  // Search ignores case, accents and punctuation and knows other names
  // ("uk", "usa", "holland", "ivory coast"), like the typed-answer boxes.
  const q = normName(search)
  const filteredFlags = useMemo(() => {
    if (!q) return FLAGS
    const hits = new Set(matchNames(FLAGS, q, FLAGS.length))
    return FLAGS.filter(f => hits.has(f) || normName(f.region).includes(q) || normName(t(f.region)).includes(q))
  }, [q])
  const allFlags = useData(SEARCH_FLAGS, !!q)
  const otherFlags = useMemo(() => (allFlags ? otherFlagMatches(allFlags, q) : []), [allFlags, q])
  // Counties and towns too, from two letters.
  const townSearch = useData(TOWN_SEARCH, LOCAL && q.length >= 2)
  const towns = useMemo(() => (townSearch && q.length >= 2 ? townSearch(q) : { hits: [], total: 0 }), [townSearch, q])
  // Fetch a country's entry once the reader is heading for one.
  useEffect(() => { if (expandedRegions.size || q || selectedCode) quietly(loadCountry()) }, [expandedRegions, q, selectedCode])

  const grouped = useMemo(() => {
    return REGION_ORDER.map(region => ({
      region,
      // A–Z by the name shown: in another language, by that language's names.
      flags: lang() === 'en' ? filteredFlags.filter(f => f.region === region)
        : filteredFlags.filter(f => f.region === region).sort((x, y) => nameOf(x).localeCompare(nameOf(y), lang())),
    })).filter(g => g.flags.length > 0)
  }, [filteredFlags])

  const toggleRegion = (region: string) => {
    setExpandedRegions(prev => {
      const next = new Set(prev)
      if (next.has(region)) next.delete(region)
      else next.add(region)
      return next
    })
  }

  // Auto-expand all regions when searching
  const isSearching = !!q

  return (
    // No rise-in on a deep link: the animation's offset would throw off the
    // scroll to the opened entry.
    <JumpTo.Provider value={initialSection}>
    <div ref={rootRef} className={embedded ? (initialCode || initialSection ? undefined : 'carto-rise') : 'min-h-screen flex flex-col'} style={{ background: T.bg, color: T.text, position: 'relative', zIndex: 1 }}>
      {embedded || !onBack ? (
        <header style={{ padding: '14px 16px 10px' }}>
          <h2 className="geo-display" style={{ color: T.text, fontWeight: 700, fontSize: 20, letterSpacing: '-0.01em', lineHeight: 1.1, margin: 0 }}>{t('Codex')}</h2>
          <div style={{ color: T.muted, fontSize: 12, marginTop: 2 }}>{t('{n} countries · flags, facts and histories', { n: FLAGS.length })}</div>
        </header>
      ) : (
        // Opened on its own (from World Cup), the Codex scrolls down to the
        // nation; the header stays pinned so its Back button is always in reach.
        <div ref={headRef} style={{ position: 'sticky', top: 0, zIndex: 5, background: T.bg }}>
          <ScreenHeader title={t('Codex')} subtitle={t('{n} countries · flags, facts and histories', { n: FLAGS.length })} onBack={onBack} />
        </div>
      )}

      {/* The Mega Codex: every flag in the app, A–Z / Z–A / Shuffle, tap a
          flag for its description. Up top, above the search. */}
      <div className="px-5 mb-2.5"><MegaCodexButton /></div>

      {/* Search */}
      <div className="px-5 mb-3">
        <div className="field-box flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{ background: T.surface, border: `1px solid ${T.line}` }}>
          <Search size={16} color={T.dim} strokeWidth={1.6} absoluteStrokeWidth />
          <input
            type="text"
            placeholder={t('Search every flag…')}
            aria-label={t('Search every flag')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            onFocus={() => quietly(SEARCH_FLAGS.load())}
            className="flex-1 min-w-0 bg-transparent text-base outline-none"
            style={{ color: T.text }}
          />
          {search && (
            // 44px target; the negative margins keep the search bar its size.
            <button onClick={() => setSearch('')} aria-label={t('Clear search')} className="flex items-center justify-center"
              style={{ width: 44, height: 44, margin: '-12px -14px -12px 0', flexShrink: 0, color: T.dim, fontSize: 16 }}>✕</button>
          )}
        </div>
      </div>

      <div className={embedded ? 'px-5 pb-12' : 'flex-1 overflow-y-auto px-5 pb-12'}>
        {grouped.length === 0 ? (
          // Only when nothing at all matches; other flags may match below.
          otherFlags.length === 0 && towns.total === 0 && <div className="text-center py-12" style={{ color: T.muted }}>{t('No flags match “{q}”', { q: search.trim() })}</div>
        ) : (
          grouped.map(({ region, flags }) => {
            const isExpanded = isSearching || expandedRegions.has(region)
            return (
              <div key={region} className="mb-3">
                {/* Region header — open underline row, no box. The heading
                    wraps its toggle, so screen readers can jump between
                    regions by heading and still hear if each is open. */}
                <h3 style={{ margin: 0 }}>
                  <button
                    onClick={() => toggleRegion(region)}
                    aria-expanded={isExpanded}
                    className="geo-tap w-full flex items-center justify-between px-1 py-3 transition-all active:scale-[0.99]"
                    style={{
                      background: 'transparent',
                      borderBottom: `1px solid ${isExpanded ? tint(ACCENT.codex, 0.45) : T.line}`,
                    }}
                  >
                    <span className="flex items-center gap-2.5">
                      {(() => { const Icon = REGION_ICONS[region] ?? Landmark; return <Icon size={15} color={ACCENT.codex} strokeWidth={1.6} absoluteStrokeWidth /> })()}
                      <span className="text-sm font-bold uppercase tracking-widest" style={{ color: ACCENT.codex }}>{t(region)}</span>
                      <span className="text-xs" style={{ color: T.dim, fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums' }}>{flags.length}</span>
                    </span>
                    <ChevronDown size={17} color={ACCENT.codex} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
                      style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                  </button>
                </h3>

                {isExpanded && (
                  <div className="mt-1.5">
                    {flags.map(f => {
                      const open = selectedCode === f.code
                      const capital = CAPITAL_BY_CODE.get(f.code)
                      return (
                        <CodexRow key={f.code} id={rowId(f.code)} bullet={<FlagThumb src={f.flagUrl} />} title={nameOf(f)} color={ACCENT.codex}
                          open={open} onToggle={() => setSelectedCode(c => (c === f.code ? null : f.code))}
                          sub={capital && (
                            <span className="flex items-center gap-1 min-w-0">
                              <LineIcon name="capitalquiz" size={10} color={T.muted} />
                              <span className="truncate">{capitalName(capital)}</span>
                            </span>
                          )}>
                          <Suspense fallback={null}><CountryDetail flag={f} /></Suspense>
                        </CodexRow>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })
        )}

        {/* Universal search — every other matching flag, behind a divider (G1) */}
        {isSearching && <OtherFlagsResults matches={otherFlags} />}
        {isSearching && towns.hits.length > 0 && (
          <Suspense fallback={null}><TownsResults hits={towns.hits} total={towns.total} color={TOWNS_COLOR} onOpenFlagMap={onOpenFlagMap} /></Suspense>
        )}

        {/* Soft divide: countries above, everything-else collections below */}
        {!isSearching && (
          <div aria-hidden className="flex items-center gap-3" style={{ margin: '28px 2px 6px' }}>
            <span style={{ flex: 1, height: 1, background: T.line }} />
            <span className="geo-micro" style={{ fontSize: 8.5, color: T.dim }}>{t('Beyond countries')}</span>
            <span style={{ flex: 1, height: 1, background: T.line }} />
          </div>
        )}


        {/* Beyond-countries, ordered by likely-to-click (E8): the rich
            peoples/identity/micronation sets first, themed galleries, then
            organisations and signal flags. (The Mega Codex is up top.) */}
        {/* Peoples & Cultures — ethnic/cultural + pan-national + indigenous */}
        {!isSearching && <EthnicCodexSection />}
        {/* Movements & Identity — pride, separatist & civic causes */}
        {!isSearching && <IdentityCodexSection />}
        {/* Micronations — its own standalone section */}
        {!isSearching && <MicronationsCodexSection />}
        {/* Extinct states — the Commons "Flags of extinct states" gallery */}
        {!isSearching && <ExtinctStatesCodexSection />}
        {/* Counties & Towns — Flag Map's places below the countries, by country */}
        {!isSearching && LOCAL && <TownsCodexSection onOpenFlagMap={onOpenFlagMap} />}
        {/* City flags (beta) — by continent and country; the U.S. under North America */}
        {!isSearching && <CityFlagsCodexSection />}
        {/* International organizations — UN, NATO, EU, AU, FIFA, IOC… */}
        {!isSearching && <OrgCodexSection />}
        {/* Maritime / signal alphabet — last of the themed sections */}
        {!isSearching && <SignalCodexSection />}
        {/* Coats of arms (beta) — national emblems by region */}
        {!isSearching && <ArmsCodexSection />}
        {/* Former U.S. state flags — flags states flew before today's */}
        {!isSearching && <FormerStateFlagsSection />}
        {/* Flag Proposals (test site only) — national flags proposed and never adopted */}
        {!isSearching && PROPOSALS_ON && <FlagProposalsSection />}
        {/* Greek Life (test site only) — flags of American fraternities and sororities */}
        {!isSearching && GREEK_ON && <GreekLifeSection />}
        {/* Ad box — dormant until a publisher ID is set in src/ads.ts */}
        {!isSearching && <AdBox slot={AD_SLOTS.codexFooter} style={{ marginTop: 24 }} />}
      </div>
    </div>
    </JumpTo.Provider>
  )
}


// What an open row shows when it has a note: the note, and Remix.
function RowNote({ text, url, name }: { text: string; url?: string; name: string }) {
  return (
    <div className="carto-slide-up px-1.5 pt-2 pb-2.5">
      <p className="text-xs leading-relaxed" style={{ color: T.muted, lineHeight: 1.65, margin: 0 }}>{text}</p>
      {url && <RemixButton url={url} name={name} style={{ marginTop: 8 }} />}
    </div>
  )
}

// Universal search results — every non-country flag (peoples, historical states,
// organisations, subdivisions, cities…) matching the query, shown beneath the
// country matches behind a divider so anything in the app is findable (G1).
// `q` is already normName()d; titles are compared the same way.
// A flag's other names (historicalFlags.ts → aka) count too: "Almohads".
let azNames: string[] | null = null
let azAka: (string[] | null)[] | null = null
function otherFlagMatches(all: MegaFlag[], q: string): MegaFlag[] {
  if (!q) return []
  const names = azNames ??= all.map(f => normName(f.title))
  const aka = azAka ??= all.map(f => f.aka?.map(normName) ?? null)
  const countryNames = new Set(FLAGS.map(f => normName(f.name)))
  return all.filter((_, i) => (names[i].includes(q) || !!aka[i]?.some(n => n.includes(q))) && !countryNames.has(names[i])).slice(0, 60)
}

function OtherFlagsResults({ matches }: { matches: MegaFlag[] }) {
  const [openKey, setOpenKey] = useState<string | null>(null)
  if (!matches.length) return null
  return (
    <div className="mt-4">
      <div aria-hidden className="flex items-center gap-3" style={{ margin: '8px 2px 8px' }}>
        <span style={{ flex: 1, height: 1, background: T.line }} />
        <span className="geo-micro" style={{ fontSize: 8.5, color: T.dim }}>{t('Former states & other flags · {n}', { n: matches.length })}</span>
        <span style={{ flex: 1, height: 1, background: T.line }} />
      </div>
      <div>
        {matches.map(m => (
          // A flag known only in words (Greek Life, test site only) has no image: the "No flag" tile, no Remix.
          <CodexRow key={m.title} bullet={m.url ? <FlagThumb src={galleryThumb(m.url)} /> : <NoFlagThumb />} title={m.title} color={ACCENT.codex}
            open={openKey === m.title} onToggle={() => setOpenKey(o => o === m.title ? null : m.title)}>
            <RowNote text={m.fact} url={m.url || undefined} name={m.title} />
          </CodexRow>
        ))}
      </div>
    </div>
  )
}

// Per-category accent so each Identity subsection reads as its own colour —
// pride red, pan-ethnic clay, indigenous ochre, separatist blue, micronations
// green, civic plum. Palette tokens keep it legible (raw red/yellow would vanish
// on the light parchment skin).
// Descending warm→cool spectrum across the whole Beyond-Countries list so no two
// adjacent sections share a hue (and nothing repeats the orange of the country
// continents above). Mega Codex = red, Peoples = orange, then the causes step
// down through amber/gold/chartreuse.
const CAT_COLORS: Record<string, string> = {
  'Pride & LGBTQ+': T.violet, // muted plum: readable on parchment (the old lavender failed contrast)
  'Pan-National & Ethnic': T.warm,
  'Indigenous Peoples': T.amber,
  'Separatist & Autonomous': T.gold,
  Micronations: T.green,
  'Civic & Ideological': T.chartreuse,
}

// A Beyond-countries section's header: an underline row with the section's
// icon, name and a line about it, and a chevron. The heading wraps the toggle
// (<h3><button aria-expanded>), so screen readers can jump between sections
// by heading and still hear whether each is open; inside, spans styled as the
// old heading and blurb were, so it looks the same.
function SectionToggle({ title, blurb, icon: Icon, color, open, onToggle, iconSize = 15, gap = 8 }: {
  title: ReactNode; blurb: ReactNode; icon: IconType; color: string; open: boolean; onToggle: () => void; iconSize?: number; gap?: number
}) {
  return (
    <h3 style={{ margin: 0 }}>
      <button onClick={onToggle} aria-expanded={open}
        className="geo-tap w-full flex items-center justify-between px-1 py-3 transition-all active:scale-[0.99]"
        style={{ background: 'transparent', borderBottom: `1px solid ${open ? tint(color, 0.45) : T.line}` }}>
        <span className="block text-left">
          <span className="text-sm font-bold uppercase tracking-widest flex items-center" style={{ color: ink(color), gap }}>
            <Icon size={iconSize} color={color} strokeWidth={1.6} absoluteStrokeWidth /> {title}
          </span>
          <span className="block text-xs" style={{ color: T.dim }}>{blurb}</span>
        </span>
        <ChevronDown size={17} color={color} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
    </h3>
  )
}

// A single Identity category as its own flat, collapsible section (one row's
// description open at a time). Used for the standalone Micronations &
// Pan-National sections.
function IdentityFlatSection({ title, blurb, color, icon: Icon, category, section }: { title: string; blurb: string; color: string; icon: IconType; category: string; section: string }) {
  const [open, setOpen] = useState(useJump(section))
  const [openFlag, setOpenFlag] = useState<string | null>(null)
  const flags = useData(IDENTITY, open)?.IDENTITY_FLAGS.filter(f => f.category === category)
  return (
    <div className="mt-5" data-codex-section={section}>
      <SectionToggle title={title} blurb={blurb} icon={Icon} color={color} open={open} onToggle={() => setOpen(o => !o)} />
      {open && flags && (
        <div className="mt-1.5">
          {flags.map(f => (
            <CodexRow key={f.id} bullet={f.noFlag ? <NoFlagThumb /> : <FlagThumb src={f.flagUrl} />} title={f.name} color={color}
              open={openFlag === f.id} onToggle={() => setOpenFlag(o => o === f.id ? null : f.id)}>
              <RowNote text={f.note} url={f.noFlag ? undefined : f.flagUrl} name={f.name} />
            </CodexRow>
          ))}
        </div>
      )}
    </div>
  )
}

function MicronationsCodexSection() {
  if (!CODEX_COUNTS.micronations) return null
  return <IdentityFlatSection title={t('Micronations')} blurb={t('{n} self-declared nations', { n: num(CODEX_COUNTS.micronations) })} color={T.green} icon={Crown} category="Micronations" section="micronations" />
}

// ── Identity / cause flags (E10) ──
// No "Movements & Identity" wrapper any more: Pride, Separatist & Autonomous and
// Civic & Ideological each stand as their own top-level section, like
// Micronations — one row's description open at a time (see isIdentityMain in
// data/codexGalleries.ts for which categories).
function IdentityCodexSection() {
  return (
    <>
      {CODEX_COUNTS.identity.map(([cat, count]) => {
        if (!count) return null
        return (
          <IdentityFlatSection key={cat} title={t(cat)} blurb={t('{n} flags', { n: count })}
            color={CAT_COLORS[cat] ?? T.amber} icon={CAT_ICONS[cat] ?? Users} category={cat} section={IDENTITY_SECTIONS[cat] ?? cat} />
        )
      })}
    </>
  )
}

// ── City flags (Beta): continent → country → its cities, biggest first ──
function CityFlagsCodexSection() {
  const color = T.chartreuse
  const [open, setOpen] = useState(useJump('cities'))
  return (
    <div className="mt-5" id="codex-cities" data-codex-section="cities">
      <SectionToggle title={<>{t('City Flags')} <span style={{ color: T.dim, fontSize: 10 }}>(Beta)</span></>} icon={Building2} color={color}
        blurb={t('{n} city flags from every continent', { n: num(CODEX_COUNTS.cities) })} open={open} onToggle={() => setOpen(o => !o)} />
      {open && (
        <Suspense fallback={<p className="text-xs px-1 py-3" role="status" style={{ color: T.dim }}>{t('Loading city flags…')}</p>}>
          <CitiesBrowser color={color} />
        </Suspense>
      )}
    </div>
  )
}

// ── Counties & Towns: continent → country → its first level → the next → towns ──
function TownsCodexSection({ onOpenFlagMap }: { onOpenFlagMap?: () => void }) {
  const [open, setOpen] = useState(useJump('towns'))
  return (
    <div className="mt-5" id="codex-towns" data-codex-section="towns">
      <SectionToggle title={t('Counties & Towns')} icon={Signpost} color={TOWNS_COLOR}
        blurb={t('{n} flags of counties, municipalities and towns · by continent', { n: num(LOCAL_COUNTS.flags) })} open={open} onToggle={() => setOpen(o => !o)} />
      {open && (
        <Suspense fallback={<p className="text-xs px-1 py-3" role="status" style={{ color: T.dim }}>{t('Loading…')}</p>}>
          <TownsBrowser color={TOWNS_COLOR} onOpenFlagMap={onOpenFlagMap} />
        </Suspense>
      )}
    </div>
  )
}

// ── Maritime / international signal flags (Alpha, Bravo, Charlie …) ──
function SignalCodexSection() {
  const [open, setOpen] = useState(useJump('signal'))
  const [openFlag, setOpenFlag] = useState<string | null>(null)
  const flags = useData(IDENTITY, open)?.SIGNAL_FLAGS
  return (
    <div className="mt-3" data-codex-section="signal">
      <SectionToggle title={t('Signal & Maritime Flags')} blurb={t('{n} international code / phonetic flags', { n: num(CODEX_COUNTS.signal) })}
        icon={Anchor} iconSize={14} gap={6} color={T.cyan} open={open} onToggle={() => setOpen(o => !o)} />
      {open && flags && (
        <div className="mt-1.5">
          {flags.map(f => (
            <CodexRow key={f.id} bullet={<FlagThumb src={f.flagUrl} />} title={f.name} color={T.cyan}
              open={openFlag === f.id} onToggle={() => setOpenFlag(o => o === f.id ? null : f.id)}>
              <RowNote text={f.note} url={f.flagUrl} name={f.name} />
            </CodexRow>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Gallery sections (Ethnic & Cultural, Extinct States, Organizations) ──
// Uniform with the Identity/Cities/Signal browsers: a vertical list of flag
// rows you tap for a one-line description. Regions are sub-headers with a
// continent icon (matching the codex's top-level icons), open by default.
// The rows are built in data/codexGalleries.ts.
type IconType = typeof Castle

// Match a region name to the codex's continent icons.
function galleryIcon(name: string): IconType {
  const n = name.toLowerCase()
  if (n.includes('europe')) return Castle
  if (n.includes('middle east')) return MoonStar
  if (n.includes('africa')) return Sun
  if (n.includes('america')) return Landmark
  if (n.includes('oceania') || n.includes('australia')) return Sailboat
  if (n.includes('asia') || n.includes('eurasia') || n.includes('indian')) return Mountain
  if (n.includes('historic')) return Castle
  return Users
}
// A light raster for Commons hotlinks (utils/commons.ts). row.file is always a
// ready URL (resolved by each section via fp()).
const galleryThumb = (u: string) => commonsThumb(u)

// One flag row — the Codex's row: flag, name, and for a former state its
// one line (what it was, and when); tap to open the rest. Open state is owned
// by the parent section so only one row shows at a time.
function GalleryRow({ row, color, open, onToggle }: { row: GRow; color: string; open: boolean; onToggle: () => void }) {
  const source = commonsSource(row.file)
  // A former state says what it was and when in its row; any longer note waits
  // in the open row.
  const detail = row.kind ? row.note ?? '' : row.detail
  return (
    <CodexRow bullet={<FlagThumb src={galleryThumb(row.file)} />} title={row.title} sub={row.kind && stateLine(row.kind, row.years)}
      color={color} open={open} onToggle={onToggle}>
        <div className="carto-slide-up px-1.5 pt-2 pb-2.5">
          <div className="rounded-xl overflow-hidden mb-2" style={{ border: `1px solid ${T.line}`, background: T.surface }}>
            <img src={commonsThumb(row.file, 480)} alt="" loading="lazy"
              style={{ width: '100%', height: 140, objectFit: 'contain', display: 'block', padding: 10, boxSizing: 'border-box' }}
              onError={e => { (e.target as HTMLImageElement).style.opacity = '0' }} />
          </div>
          {detail && <p className="text-xs leading-relaxed" style={{ color: T.muted, lineHeight: 1.6 }}>{detail}</p>}
          {source && <SourceCredit lines={commonsLines({ commons: source })} color={color} style={{ marginTop: 2 }} />}
          <div><RemixButton url={row.file} name={row.title} style={{ marginTop: 4 }} /></div>
        </div>
    </CodexRow>
  )
}

// A region sub-section — controlled open state so a section's "All" can drive it.
function GalleryRegionBlock({ region, icon: Icon, color, open, onToggle, keyPrefix, openRow, setOpenRow }: {
  region: GRegion; icon?: IconType; color: string; open: boolean; onToggle: () => void
  keyPrefix: string; openRow: string | null; setOpenRow: (k: string | null) => void
}) {
  const count = region.groups.reduce((n, g) => n + g.items.length, 0)
  return (
    <div className="mb-0.5">
      <RegionHeader label={region.label} count={count} icon={Icon} color={color} open={open} onToggle={onToggle} />
      {open && (
        <div className="mt-1">
          {region.groups.map((g, gi) => (
            <div key={gi}>
              {g.label && <div style={{ fontSize: 8.5, fontWeight: 700, color: ink(color), letterSpacing: '0.07em', textTransform: 'uppercase', margin: '9px 0 1px 4px' }}>{t(g.label)}</div>}
              {g.items.map((row, ii) => {
                const k = `${keyPrefix}-${gi}-${ii}`
                return <GalleryRow key={ii} row={row} color={color} open={openRow === k} onToggle={() => setOpenRow(openRow === k ? null : k)} />
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// The collapsible top-level section (matches Identity/Cities/Signal). Regions
// start closed; an "Open all" toggle expands every one at once. Its rows load
// when it first opens; iconOf turns a region's icon name into its icon.
function GallerySection({ title, icon: Icon, color, blurb, data, iconOf, section }: {
  title: string; icon: IconType; color: string; blurb: string
  data: LazyData<GRegion[]>; iconOf: (name?: string) => IconType | undefined; section: string
}) {
  const [open, setOpen] = useState(useJump(section))
  const [openRegions, setOpenRegions] = useState<Set<number>>(new Set())
  const [openRow, setOpenRow] = useState<string | null>(null)
  const regions = useData(data, open)
  const allOpen = openRegions.size === regions?.length
  const toggleAll = () => setOpenRegions(allOpen ? new Set() : new Set(regions?.map((_, i) => i)))
  // Accordion: opening a continent closes the others, so only one is ever open
  // at a time (the "Open all" button is the explicit override).
  const toggleRegion = (i: number) => setOpenRegions(prev => prev.has(i) ? new Set() : new Set([i]))
  return (
    <div className="mt-5" data-codex-section={section}>
      <SectionToggle title={title} blurb={blurb} icon={Icon} color={color} open={open} onToggle={() => setOpen(o => !o)} />
      {open && regions && (
        <div className="mt-2">
          <div className="flex justify-end mb-1.5">
            <OpenAllPill color={color} allOpen={allOpen} onClick={toggleAll} />
          </div>
          {regions.map((r, i) => <GalleryRegionBlock key={i} region={r} icon={iconOf(r.icon)} color={color} open={openRegions.has(i)} onToggle={() => toggleRegion(i)} keyPrefix={String(i)} openRow={openRow} setOpenRow={setOpenRow} />)}
        </div>
      )}
    </div>
  )
}

// "Peoples & Cultures" — ethnic/cultural regions take a continent icon; the
// Pan-National & Ethnic and Indigenous Peoples identity groups their own.
function EthnicCodexSection() {
  return <GallerySection title={t('Peoples & Cultures')} icon={Users} color={T.warm} blurb={t('{n} flags of peoples, cultures & nations · by region', { n: num(CODEX_COUNTS.peoples) })}
    section="peoples" data={PEOPLES} iconOf={name => (name ? CAT_ICONS[name] ?? galleryIcon(name) : undefined)} />
}

function ExtinctStatesCodexSection() {
  return <GallerySection title={t('Extinct & Former States')} icon={Landmark} color={T.cyan} blurb={t('{n} flags of vanished & predecessor states · by continent', { n: num(CODEX_COUNTS.extinct) })}
    section="extinct" data={EXTINCT} iconOf={name => (name ? galleryIcon(name) : undefined)} />
}

function OrgCodexSection() {
  return <GallerySection title={t('International Organizations')} icon={Building2} color={T.green} blurb={t('{n} flags · UN, NATO, EU, AU, FIFA, the Olympics…', { n: num(CODEX_COUNTS.orgs) })}
    section="orgs" data={ORGS} iconOf={() => Building2} />
}

// ── Coats of arms (Beta) ──
// The country list again, by region, with each country's coat of arms (or
// emblem, or seal) instead of its flag; a row opens the current one large and
// its former ones (CodexArms). Built by scripts/arms/fetch.mjs.
const FLAG_BY_CODE = new Map(FLAGS.map(f => [f.code, f]))
/** "Coat of arms of Albania" → "Coat of arms"; "State Emblem of India" → "State Emblem".
 *  In another language, the kind of thing (utils/whoseArms.ts), translated. */
const armsTerm = (name: string) => {
  if (lang() === 'en') return name.replace(/ of (?!arms\b).*$/, '')
  const kind = armsKind(name)
  return kind ? t(kind) : name
}

function ArmsCodexSection() {
  const color = T.gold
  const [open, setOpen] = useState(useJump('arms'))
  const [openRegions, setOpenRegions] = useState<Set<string>>(new Set())
  const [openCode, setOpenCode] = useState<string | null>(null)
  const arms = useData(ARMS, open)
  const regions = useMemo(() => {
    if (!arms) return []
    const rows = arms.map(a => ({ a, f: FLAG_BY_CODE.get(a.code)! })).filter(r => r.f)
      .sort((x, y) => nameOf(x.f).localeCompare(nameOf(y.f), lang()))
    return REGION_ORDER.map(region => ({ region, rows: rows.filter(r => r.f.region === region) })).filter(g => g.rows.length)
  }, [arms])
  const allOpen = regions.length > 0 && openRegions.size === regions.length
  const toggleAll = () => setOpenRegions(allOpen ? new Set() : new Set(regions.map(g => g.region)))
  // Accordion like the other themed sections; "Open all" is the override.
  const toggleRegion = (r: string) => setOpenRegions(prev => (prev.has(r) ? new Set() : new Set([r])))
  return (
    <div className="mt-5" data-codex-section="arms">
      <SectionToggle title={<>{t('Coats of Arms')} <span style={{ color: T.dim, fontSize: 10 }}>(Beta)</span></>} icon={Shield} color={color}
        blurb={t('{n} national emblems · by region', { n: num(CODEX_COUNTS.arms) })} open={open} onToggle={() => setOpen(o => !o)} />
      {open && !arms && <p className="text-xs px-1 py-3" role="status" style={{ color: T.dim }}>{t('Loading coats of arms…')}</p>}
      {open && arms && (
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
                    {rows.map(({ a, f }) => (
                      <ArmsRow key={a.code} arms={a} country={nameOf(f)} color={color}
                        open={openCode === a.code} onToggle={() => setOpenCode(c => (c === a.code ? null : a.code))} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// One country: the emblem where the flag would be, its name, the kind of
// emblem; tap for the detail beneath (same as a country's row up top).
function ArmsRow({ arms: a, country, color, open, onToggle }: { arms: CountryArms; country: string; color: string; open: boolean; onToggle: () => void }) {
  return (
    <CodexRow id={`codex-arms-${a.code}`} bullet={<FlagThumb src={a.thumb} pale={a.light} />} title={country} color={color} open={open} onToggle={onToggle}
      sub={[armsTerm(a.name), a.unofficial && t('unofficial'), a.former.length > 0 && t('{n} former', { n: a.former.length })].filter(Boolean).join(' · ')}>
      <Suspense fallback={<p className="text-xs px-1.5 py-3" role="status" style={{ color: T.dim }}>{t('Loading…')}</p>}>
        <ArmsDetail arms={a} color={color} />
      </Suspense>
    </CodexRow>
  )
}

// ── Former U.S. state flags ──
// One Codex row per state, today's flag as its bullet, A–Z by the name shown;
// it opens to the state's earlier flags, oldest first, each a row of its own
// that opens to when and why it changed, beside today's. Built from
// data/formerStateFlags.ts.
function FormerStateFlagsSection() {
  const color = T.warm
  const [open, setOpen] = useState(useJump('formerstates'))
  const [openState, setOpenState] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const data = useData(STATE_FLAGS, open)
  const states = useMemo(() => {
    const by = new Map<string, FormerStateFlag[]>()
    for (const x of data?.FORMER_STATE_FLAGS ?? []) by.set(x.state, [...(by.get(x.state) ?? []), x])
    return [...by].map(([state, flags]) => ({ state, name: regionName(state), flags: [...flags].sort((x, y) => x.from - y.from) }))
      .sort((x, y) => x.name.localeCompare(y.name, lang()))
  }, [data])
  return (
    <div className="mt-5" id="codex-former-state-flags" data-codex-section="formerstates">
      <SectionToggle title={t('Former U.S. State Flags')} blurb={t('{n} earlier flags of U.S. states · A–Z', { n: num(CODEX_COUNTS.formerStates) })}
        icon={History} color={color} open={open} onToggle={() => setOpen(o => !o)} />
      {open && !data && <p className="text-xs px-1 py-3" role="status" style={{ color: T.dim }}>{t('Loading former state flags…')}</p>}
      {open && data && (
        <>
          <p className="text-xs px-1" style={{ color: T.muted, lineHeight: 1.6, margin: '10px 0 4px' }}>
            {t('{n} states, A–Z. Open one for its earlier flags, oldest first, and when and why each changed.', { n: states.length })}
          </p>
          {states.map(({ state, name, flags }) => {
            const current = data.CURRENT_STATE_FLAGS[state]
            return (
              <CodexRow key={state} id={`codex-former-${state.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                bullet={current ? <FlagThumb src={galleryThumb(current.flagUrl)} /> : <NoFlagThumb />} title={name}
                sub={t(['{n} earlier flag', '{n} earlier flags'], { n: flags.length })} color={color}
                open={openState === state} onToggle={() => { setOpenState(s => (s === state ? null : state)); setOpenId(null) }}>
                <Nest color={color}>
                  {flags.map(x => (
                    <CodexRow key={x.id} bullet={<FlagThumb src={galleryThumb(x.flagUrl)} />} color={color}
                      title={<span style={{ fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums' }}>{yearsOf(x)}</span>}
                      sub={x.side === 'reverse' ? t('back of the flag') : undefined}
                      open={openId === x.id} onToggle={() => setOpenId(id => (id === x.id ? null : x.id))}>
                      <StateFlagDetail flag={x} current={current} color={color}
                        title={stateFlagTitle(x)} commons={data.commonsPage(x.file)} licenceUrl={data.licenceUrl(x.licence)} />
                    </CodexRow>
                  ))}
                </Nest>
              </CodexRow>
            )
          })}
        </>
      )}
    </div>
  )
}

const yearsOf = (x: { from: number; to: number }) => `${x.from}–${x.to}`
/** "Georgia state flag (1879–1902)", as data/formerStateFlags.ts → stateFlagTitle writes it, in the language in use. */
const stateFlagTitle = (x: FormerStateFlag) =>
  x.side ? t('{state} state flag, reverse ({years})', { state: x.state, years: yearsOf(x) }) : t('{state} state flag ({years})', { state: x.state, years: yearsOf(x) })

function StateFlagDetail({ flag: x, current, color, title, commons, licenceUrl }: {
  flag: FormerStateFlag; current?: CurrentStateFlag; color: string; title: string; commons: string; licenceUrl?: string
}) {
  const box = { height: 112, borderRadius: 10, border: `1px solid ${T.line}`, background: T.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }
  return (
    <div className="carto-slide-up" role="region" aria-label={title}
      style={{ margin: '6px 0 10px', padding: 14, borderRadius: 14, background: T.surfaceHi, border: `1px solid ${tint(color, 0.3)}` }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <figure style={{ flex: '2 1 170px', margin: 0, minWidth: 0 }}>
          <div style={box}>
            <img src={commonsThumb(x.flagUrl, 480)} alt={title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          </div>
          <figcaption className="text-xs" style={{ color: T.muted, marginTop: 6, fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums' }}>
            {yearsOf(x)}{x.side === 'reverse' && ` · ${t('back of the flag')}`}
          </figcaption>
        </figure>
        {current && (
          <figure style={{ flex: '1 1 100px', margin: 0, minWidth: 0 }}>
            <div style={box}>
              <img src={commonsThumb(current.flagUrl, 320)} alt={t("Today's flag of {state}", { state: x.state })} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            </div>
            <figcaption className="text-xs" style={{ color: T.muted, marginTop: 6 }}>
              {tr("Today's flag, since {year}", { year: <span style={{ fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums' }}>{current.since}</span> })}
            </figcaption>
          </figure>
        )}
      </div>
      <h4 className="geo-display font-bold text-sm" style={{ color: T.text, margin: '12px 0 4px' }}>{x.side === 'reverse' ? t('Flag of {state} (back)', { state: x.state }) : t('Flag of {state}', { state: x.state })}</h4>
      <p className="text-xs" style={{ color: T.muted, lineHeight: 1.65, margin: 0 }}>{x.note}</p>
      <SourceCredit lines={commonsLines({ commons, author: x.author, licence: x.licence, licenceUrl })} color={color} style={{ marginTop: 4 }} />
      <RemixButton url={x.flagUrl} name={title} style={{ marginTop: 6 }} />
    </div>
  )
}

// ── Flag Proposals (test site only: src/features.ts) ──
// One Codex row per country, today's flag as its bullet (Antarctica has none),
// A–Z by the name shown, countries with a flag first; it opens to the
// country's proposals, oldest first, each a row of its own that opens to the
// flag large, its line, the credit and Redesign. Built from data/flagProposals.ts.
function FlagProposalsSection() {
  const color = T.violet
  const [open, setOpen] = useState(useJump('proposals'))
  const [openCountry, setOpenCountry] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const data = useData(PROPOSALS, open)
  const countries = useMemo(() => {
    const by = new Map<string, FlagProposal[]>()
    for (const x of data?.FLAG_PROPOSALS ?? []) by.set(x.country, [...(by.get(x.country) ?? []), x])
    return [...by].map(([code, list]) => {
      const flag = FLAG_BY_CODE.get(code)
      return { code, flag, name: flag ? nameOf(flag) : t('Antarctica'), list: [...list].sort((x, y) => x.year - y.year) }
    }).sort((x, y) => Number(!x.flag) - Number(!y.flag) || x.name.localeCompare(y.name, lang()))
  }, [data])
  return (
    <div className="mt-5" id="codex-flag-proposals" data-codex-section="proposals">
      <SectionToggle title={t('Flag Proposals')} blurb={t('{n} flags that were proposed but never adopted', { n: num(PROPOSAL_COUNTS.proposals) })}
        icon={Lightbulb} color={color} open={open} onToggle={() => setOpen(o => !o)} />
      {open && !data && <p className="text-xs px-1 py-3" role="status" style={{ color: T.dim }}>{t('Loading flag proposals…')}</p>}
      {open && data && (
        <>
          <p className="text-xs px-1" style={{ color: T.muted, lineHeight: 1.6, margin: '10px 0 4px' }}>
            {t('{n} countries, A–Z. Open one for its proposals, oldest first, and what became of each.', { n: countries.length })}
          </p>
          {countries.map(({ code, flag, name, list }) => (
            <CodexRow key={code} id={`codex-proposals-${code.toLowerCase()}`}
              bullet={flag ? <FlagThumb src={flag.flagUrl} /> : <NoFlagThumb />} title={name}
              sub={t(['{n} proposal', '{n} proposals'], { n: list.length })} color={color}
              open={openCountry === code} onToggle={() => { setOpenCountry(c => (c === code ? null : code)); setOpenId(null) }}>
              <Nest color={color}>
                {list.map(x => (
                  <CodexRow key={x.id} bullet={<FlagThumb src={galleryThumb(x.flagUrl)} />} color={color}
                    title={proposalName(x)} sub={proposalLine(x)} mono={!(x.name && x.designer)}
                    open={openId === x.id} onToggle={() => setOpenId(id => (id === x.id ? null : x.id))}>
                    <ProposalDetail x={x} country={name} color={color}
                      commons={data.commonsPage(x.file)} licenceUrl={data.licenceUrl(x.licence)} article={data.proposalArticle(x.country)} />
                  </CodexRow>
                ))}
              </Nest>
            </CodexRow>
          ))}
        </>
      )}
    </div>
  )
}

/** A proposal's name in its row: its own name, else its designer, else its number in its set ("Proposal 4"). */
const proposalName = (x: FlagProposal) => x.name ?? x.designer ?? (x.n ? t('Proposal {n}', { n: x.n }) : t('Unnamed proposal'))
/** The line under it: the year, and the designer when the name isn't theirs. */
const proposalLine = (x: FlagProposal) => (x.name && x.designer ? `${x.year} · ${x.designer}` : String(x.year))

function ProposalDetail({ x, country, color, commons, licenceUrl, article }: {
  x: FlagProposal; country: string; color: string; commons: string; licenceUrl?: string; article: string
}) {
  const title = t('{name}: proposed flag of {country}', { name: proposalName(x), country })
  return (
    <div className="carto-slide-up" role="region" aria-label={title}
      style={{ margin: '6px 0 10px', padding: 14, borderRadius: 14, background: T.surfaceHi, border: `1px solid ${tint(color, 0.3)}` }}>
      <div style={{ height: 140, borderRadius: 10, border: `1px solid ${T.line}`, background: T.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }}>
        <img src={commonsThumb(x.flagUrl, 480)} alt={title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          onError={e => { (e.target as HTMLImageElement).style.opacity = '0' }} />
      </div>
      <p className="text-xs" style={{ color: T.muted, lineHeight: 1.65, margin: '10px 0 0' }}>{t(x.note)}</p>
      <SourceCredit lines={commonsLines({ commons, author: x.author, licence: x.licence, licenceUrl }, { article })} color={color} style={{ marginTop: 4 }} />
      <RemixButton url={x.flagUrl} name={title} style={{ marginTop: 6 }} />
    </div>
  )
}

// ── Greek Life (test site only: src/features.ts) ──
// Two Codex rows, Fraternities and Sororities, each opening to its
// organizations: those with a free flag image first, A–Z by English name, then
// those without one, A–Z. An organization's row opens to its flag large (or,
// with no free image, the flag in words), its line, the credit and Redesign.
// Built from data/greekLife.ts. A group's bullet is its first flag.
const GREEK_KINDS: GreekKind[] = ['fraternity', 'sorority']
const greekGroupTitle = (kind: GreekKind) => (kind === 'fraternity' ? t('Fraternities') : t('Sororities'))

function GreekLifeSection() {
  const color = T.cyan
  const [open, setOpen] = useState(useJump('greek'))
  const [openKind, setOpenKind] = useState<GreekKind | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const data = useData(GREEK, open)
  const groups = useMemo(() => GREEK_KINDS.map(kind => {
    const list = data ? data.greekOrder(data.GREEK_ORGS.filter(x => x.kind === kind)) : []
    return { kind, list, flagged: list.filter(x => x.flagUrl).length }
  }), [data])
  return (
    <div className="mt-5" id="codex-greek-life" data-codex-section="greek">
      <SectionToggle title={t('Greek Life')} blurb={t('{n} American fraternities and sororities', { n: num(GREEK_COUNTS.orgs) })}
        icon={GraduationCap} color={color} open={open} onToggle={() => setOpen(o => !o)} />
      {open && !data && <p className="text-xs px-1 py-3" role="status" style={{ color: T.dim }}>{t('Loading Greek Life…')}</p>}
      {open && data && (
        <>
          <p className="text-xs px-1" style={{ color: T.muted, lineHeight: 1.6, margin: '10px 0 4px' }}>
            {t('The flags of U.S. college fraternities and sororities. Flags with a free image come first, then those known only in words.')}
          </p>
          {groups.map(({ kind, list, flagged }) => {
            const first = list.find(x => x.flagUrl)
            return (
              <CodexRow key={kind} id={`codex-greek-${kind}`}
                bullet={first?.flagUrl ? <FlagThumb src={galleryThumb(first.flagUrl)} /> : <NoFlagThumb />} title={greekGroupTitle(kind)}
                sub={t(['{n} organization · {k} with a flag image', '{n} organizations · {k} with a flag image'], { n: list.length, k: flagged })} color={color}
                open={openKind === kind} onToggle={() => { setOpenKind(k => (k === kind ? null : kind)); setOpenId(null) }}>
                <Nest color={color}>
                  {list.map(x => (
                    <CodexRow key={x.id} id={`codex-greek-${x.id}`} bullet={x.flagUrl ? <FlagThumb src={galleryThumb(x.flagUrl)} /> : <NoFlagThumb />}
                      color={color} title={x.name} sub={x.letters ? `${x.letters} · ${x.year}` : String(x.year)}
                      open={openId === x.id} onToggle={() => setOpenId(id => (id === x.id ? null : x.id))}>
                      <GreekDetail x={x} color={color} commons={x.file ? data.commonsPage(x.file) : undefined} licenceUrl={x.licence ? data.licenceUrl(x.licence) : undefined} />
                    </CodexRow>
                  ))}
                </Nest>
              </CodexRow>
            )
          })}
        </>
      )}
    </div>
  )
}

function GreekDetail({ x, color, commons, licenceUrl }: { x: GreekOrg; color: string; commons?: string; licenceUrl?: string }) {
  const title = t('Flag of {name}', { name: x.name })
  const box = { height: 140, borderRadius: 10, background: T.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }
  return (
    <div className="carto-slide-up" role="region" aria-label={title}
      style={{ margin: '6px 0 10px', padding: 14, borderRadius: 14, background: T.surfaceHi, border: `1px solid ${tint(color, 0.3)}` }}>
      {x.flagUrl ? (
        <div style={{ ...box, border: `1px solid ${T.line}` }}>
          <img src={commonsThumb(x.flagUrl, 480)} alt={title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            onError={e => { (e.target as HTMLImageElement).style.opacity = '0' }} />
        </div>
      ) : (
        // No free image: the flag in words (or, where no source describes it,
        // its colors), in the same frame, dashed like the "No flag" tile.
        <div style={{ ...box, height: 'auto', minHeight: 96, border: `1px dashed ${T.line}`, flexDirection: 'column', gap: 4, padding: '12px 14px', textAlign: 'center' }}>
          <span className="geo-micro" style={{ fontSize: 8.5, color: T.dim }}>{x.flagText ? t('No free image · the flag in words') : t('No free image of this flag')}</span>
          <p className="text-sm" style={{ color: T.text, lineHeight: 1.5, margin: 0 }}>
            {x.flagText ? t(x.flagText) : t('Not described in our sources. Its colors are {colors}.', { colors: t(x.colors ?? '') })}
          </p>
        </div>
      )}
      <p className="text-xs" style={{ color: T.muted, lineHeight: 1.65, margin: '10px 0 0' }}>{t(x.note)}</p>
      <SourceCredit lines={[...commonsLines(commons ? { commons, author: x.author, licence: x.licence, licenceUrl } : null, { article: x.article }),
        // A flag Globalio drew itself (data/greekLife.ts → drawn): said so, with no Commons page.
        ...(x.drawn ? [{ label: SOURCE_LABELS.image, text: t('Drawn by Globalio from the organization’s flag') }] : [])]} color={color} style={{ marginTop: 4 }} />
      {x.flagUrl && <RemixButton url={x.flagUrl} name={title} style={{ marginTop: 6 }} />}
    </div>
  )
}

// The overwhelmingly-massive full-page wall. Virtualised: only the rows on
// screen are mounted, so thousands of flags scroll smoothly and actually load.
const MEGA_PAD = 8
const MEGA_GAP = 8
const MEGA_MIN_TILE = 74
/** Room a tile's fact overlay needs: below the tile, or above it near the bottom. */
const MEGA_FACT_ROOM = 240
const MEGA_LABEL_H = 22
// Two rows: Back and the search field; the title, the count and the sort.
const MEGA_BAR_H = 108
// The results' count line ("Showing 200 of 3,412…"), above them.
const MEGA_STATUS_H = 36
// Typing settles this long before the search runs.
const MEGA_DEBOUNCE_MS = 150

// The wall's search also knows a flag's name in the player's language: a
// country's (and how its players type it: Oesterreich), a state's or a city's.
// Counties and towns already carry the names Flag Map shows.
let countryCodeByName: Map<string, string> | null = null
function megaOtherNames(f: MegaFlag): string[] {
  const aka = f.aka ?? []
  if (lang() === 'en') return aka
  const code = (countryCodeByName ??= new Map(FLAGS.map(c => [c.name, c.code]))).get(f.title)
  if (code) return localNames(code).flatMap(n => typedSpellings(n))
  return [...aka, regionName(f.title), cityName(f.title)]
}
// Built once per wall (the list doesn't change while it's open), when the search field is first used.
// With the filters' switch on (src/features.ts), results rank by kind first (data/megaKinds.ts).
const megaIndexes = new WeakMap<MegaFlag[], MegaIndex<MegaFlag>>()
function megaIndexFor(all: MegaFlag[]): MegaIndex<MegaFlag> {
  let index = megaIndexes.get(all)
  if (!index) megaIndexes.set(all, (index = megaIndex(all, megaOtherNames, FILTERS ? rankOf : undefined)))
  return index
}

// ── The Mega Codex's filters and A–Z letter bar (test site only: src/features.ts) ──
// The Filters button beside the search opens components/MegaFilters.tsx; its
// module (with data/megaTags.ts and the Design tags) loads a moment after the
// wall opens, or when the button is tapped. Applied, the picks show as chips
// under the search and the wall shows every flag that matches them (and the
// search, when one is typed), by kind first, with no 200 cap.
const FILTERS = MEGA_FILTERS_TEST()
const FILTERS_MODULE = lazyData(() => import('./MegaFilters'))
// The bar's letters (utils/megaSearch.ts → MEGA_LETTERS, letterOf), each flag's worked out once.
const LETTERS = MEGA_LETTERS
const letters = new WeakMap<MegaFlag, string>()
function letterOf(f: MegaFlag): string {
  let l = letters.get(f)
  if (l === undefined) letters.set(f, (l = titleLetter(f.title)))
  return l
}
/** A–Z in the language in use (its collation: Polish files Ł after L). */
const collators = new Map<string, Intl.Collator>()
function azCompare(): (a: MegaFlag, b: MegaFlag) => number {
  let c = collators.get(lang())
  if (!c) collators.set(lang(), (c = new Intl.Collator(lang(), { numeric: true })))
  const coll = c
  return (a, b) => coll.compare(titleSortKey(a.title), titleSortKey(b.title))
}
// Bar heights with the switch on: the title row, the letters, the search, and the chips once filters apply.
const MEGA_LETTERS_H = 28
const MEGA_CHIPS_H = 34
const MEGA_BAR_H_FILTERS = 8 + 44 + 6 + MEGA_LETTERS_H + 6 + 44 + 8

/** The A–Z bar: a letter with no flag is dimmed and can't be tapped; the one in view is marked. */
function LetterBar({ have, current, disabled, onJump }: { have: Set<string>; current: string | null; disabled: boolean; onJump: (l: string) => void }) {
  const row = useRef<HTMLDivElement>(null)
  // Where the row scrolls (a narrow screen), its far end fades while there's more to see.
  const [more, setMore] = useState(false)
  const measure = () => { const b = row.current; if (b) setMore(b.scrollLeft + b.clientWidth < b.scrollWidth - 2) }
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  // Keep the marked letter in view on a narrow screen, where the bar scrolls.
  useEffect(() => {
    const bar = row.current, el = current ? bar?.querySelector<HTMLElement>(`[data-letter="${current}"]`) : null
    if (!bar || !el) return
    if (el.offsetLeft < bar.scrollLeft) bar.scrollLeft = el.offsetLeft - 4
    else if (el.offsetLeft + el.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = el.offsetLeft + el.offsetWidth - bar.clientWidth + 4
  }, [current])
  return (
    <div ref={row} className="mega-letters" role="group" aria-label={t('Jump to a letter')} onScroll={measure} data-more={more || undefined}>
      {LETTERS.map(l => {
        const off = disabled || !have.has(l)
        return (
          <button key={l} type="button" data-letter={l} disabled={off} onClick={() => onJump(l)} aria-current={!off && current === l ? 'true' : undefined}
            aria-label={l === '#' ? t('Jump to names that start with a digit or another alphabet') : t('Jump to {letter}', { letter: l })}>{l}</button>
        )
      })}
    </div>
  )
}
const LETTER_CSS = `
.mega-letters { display: flex; height: ${MEGA_LETTERS_H}px; overflow-x: auto; overflow-y: hidden; overscroll-behavior: contain; touch-action: pan-x; scrollbar-width: none; gap: 2px; }
.mega-letters::-webkit-scrollbar { display: none; }
.mega-letters[data-more] { -webkit-mask-image: linear-gradient(to right, #000 85%, transparent); mask-image: linear-gradient(to right, #000 85%, transparent); }
.mega-letters button { flex: 1 0 24px; min-width: 24px; height: ${MEGA_LETTERS_H}px; padding: 0; border: none; border-radius: 6px; background: transparent;
  color: ${T.text}; font: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; }
.mega-letters button:disabled { color: ${tint(T.dim, 0.4)}; cursor: default; }
.mega-letters button[aria-current="true"] { background: ${ACCENT.codex}; color: ${T.onAccent}; }
.mega-letters button:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: -2px; }
@media (hover: hover) { .mega-letters button:not(:disabled):not([aria-current="true"]):hover { background: ${tint(T.text, 0.06)}; } }
`

function MegaCodexWall({ all, onClose, initialSort = 'az' }: { all: MegaFlag[]; onClose: () => void; initialSort?: 'az' | 'za' | 'rand' }) {
  const [sort, setSort] = useState<'az' | 'za' | 'rand'>(initialSort)
  const [shuffleKey, setShuffleKey] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const lastY = useRef(0)
  const [vw, setVw] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 390))
  const [vh, setVh] = useState(() => (typeof window !== 'undefined' ? window.innerHeight : 800))
  const [scrollTop, setScrollTop] = useState(0)
  // Which tile's fun-fact overlay is open (keyed by title). Floats below the
  // tile without shifting the grid; scrolling dismisses it.
  const [openKey, setOpenKey] = useState<string | null>(null)
  // The phone's Back closes the wall (it used to leave the site).
  useBackToClose(onClose)

  // Search: from two letters the results replace the wall (utils/megaSearch.ts).
  // `text` is the field; `query` follows it, folded, once typing settles.
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const q = foldName(text)
    if (!q) { setQuery(''); return }
    const timer = window.setTimeout(() => setQuery(q), MEGA_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [text])
  const searching = query.length >= MIN_QUERY

  // Filters (test site only): what's applied, the panel, and the tags, built once the panel first opens.
  const [applied, setApplied] = useState<Selection>({})
  const [panel, setPanel] = useState(false)
  const [loadFilters, setLoadFilters] = useState(false)
  const [tagsWanted, setTagsWanted] = useState(false)
  useEffect(() => {
    if (!FILTERS) return
    const timer = window.setTimeout(() => setLoadFilters(true), 1500)
    return () => window.clearTimeout(timer)
  }, [])
  const filtersMod = useData(FILTERS_MODULE, FILTERS && (loadFilters || tagsWanted))
  const tags = useMemo(() => (filtersMod && tagsWanted ? filtersMod.buildMegaTags(all) : null), [filtersMod, tagsWanted, all])
  const nApplied = Object.values(applied).reduce((n, ids) => n + ids.length, 0)
  const filtering = FILTERS && !!tags && !!filtersMod && nApplied > 0
  const mask = useMemo(() => (filtering ? filtersMod!.selectionMask(tags!, applied) : null), [filtering, filtersMod, tags, applied])
  const filtered = useMemo(() => (filtering ? filtersMod!.filterFlags(megaIndexFor(all), mask, searching ? query : '') : null),
    [filtering, filtersMod, mask, all, searching, query])
  // Filtered results, nothing typed: by kind ("best") or A–Z (the letter bar's order).
  const [filterSort, setFilterSort] = useState<'best' | 'az'>('best')
  const filteredAz = useMemo(() => (filtered && filterSort === 'az' && !searching ? [...filtered.hits].sort(azCompare()) : null), [filtered, filterSort, searching])
  const openFilters = () => { setTagsWanted(true); setPanel(true) }
  // The filters count and order with the search's index: fold the names once the module is here,
  const getIndex = useMemo(() => () => megaIndexFor(all), [all])
  // and build the tags (about 100 ms for 37,000 flags; slower on a phone), so Filters opens at once.
  useEffect(() => {
    if (!filtersMod) return
    const timer = window.setTimeout(() => { getIndex(); setTagsWanted(true) }, 0)
    return () => window.clearTimeout(timer)
  }, [filtersMod, getIndex])
  const panelOpen = useRef(false)
  panelOpen.current = panel
  const removeFilter = (group: string, id: string) => setApplied(a => {
    const out = { ...a }, rest = (a[group] ?? []).filter(x => x !== id)
    if (rest.length) out[group] = rest; else delete out[group]
    return out
  })
  const filtersBtn = useRef<HTMLButtonElement>(null)

  const results = useMemo(() => (filtered ? filtered : searching ? megaSearch(megaIndexFor(all), query) : null), [filtered, all, query, searching])
  // Fold the names as soon as the field is touched, so the first search is quick.
  const warmIndex = () => { window.setTimeout(() => megaIndexFor(all), 0) }
  const clearSearch = () => { setText(''); setQuery(''); searchRef.current?.focus() }
  // A new search, or new filters, start at the top, the fact overlay closed.
  const shownKey = `${searching ? query : ''}|${JSON.stringify(applied)}`
  useEffect(() => { setOpenKey(null); scrollRef.current?.scrollTo({ top: 0 }) }, [shownKey])

  // A modal dialog: its title takes the focus when it opens, Tab stays inside
  // it, Escape closes an open fact, then empties the search, then closes the
  // wall, and the focus goes back to the Mega Codex button (also after the
  // phone's Back).
  const dialog = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  const factOpen = useRef(false)
  factOpen.current = openKey !== null
  const hasText = useRef(false)
  hasText.current = text !== ''
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    heading.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (panelOpen.current) return // the filters page has the keyboard
      if (e.key === 'Escape') {
        if (factOpen.current) setOpenKey(null)
        else if (hasText.current) { setText(''); setQuery('') }
        else close.current()
      }
      else keepTabInside(e, dialog.current)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      back?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onResize = () => { setVw(window.innerWidth); setVh(window.innerHeight) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const flags = useMemo(() => {
    const a = [...all]
    // With the letter bar (FILTERS), A–Z is the language's own (azCompare).
    const az = FILTERS ? azCompare() : (x: MegaFlag, y: MegaFlag) => titleSortKey(x.title).localeCompare(titleSortKey(y.title))
    if (sort === 'az') a.sort(az)
    else if (sort === 'za') a.sort((x, y) => az(y, x))
    else for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] }
    return a
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, shuffleKey])

  // The wall portals to <body>, so it escapes the app column — cap its own
  // width to match (720) and never run wider than 6 tiles per row, or on a
  // desktop monitor the grid computes dozens of columns of giant tiles and
  // grinds the page down.
  const wallW = Math.min(vw, 720)
  const cols = Math.min(6, Math.max(3, Math.floor((wallW - MEGA_PAD * 2 + MEGA_GAP) / (MEGA_MIN_TILE + MEGA_GAP))))
  const tileW = (wallW - MEGA_PAD * 2 - MEGA_GAP * (cols - 1)) / cols
  const rowH = tileW * (2 / 3) + MEGA_LABEL_H + MEGA_GAP
  // While searching or filtering, the results take the wall's place, under their count line.
  const shown = filteredAz ?? (results ? results.hits : flags)
  const barH = FILTERS ? MEGA_BAR_H_FILTERS + (filtering ? MEGA_CHIPS_H + 6 : 0) : MEGA_BAR_H
  const top = barH + (results ? MEGA_STATUS_H : 0)
  const totalRows = Math.ceil(shown.length / cols)
  const totalHeight = MEGA_PAD * 2 + top + totalRows * rowH

  // Overscan a full screen of rows in each direction so images preload and
  // are already decoded before they scroll into view — no visible pop-in.
  const overscan = Math.ceil(vh / rowH) + 2
  const startRow = Math.max(0, Math.floor((scrollTop - top - MEGA_PAD) / rowH) - overscan)
  const endRow = Math.min(totalRows, Math.ceil((scrollTop + vh - top) / rowH) + overscan)
  const startIdx = startRow * cols
  const endIdx = Math.min(shown.length, endRow * cols)
  const visible = shown.slice(startIdx, endIdx)
  const gridTop = MEGA_PAD + top + startRow * rowH

  // The letter bar: in A–Z order (the wall sorted A–Z, or filtered results
  // A–Z) the letter in view is marked; a tap puts the list in A–Z if it
  // isn't, then scrolls to the letter's first flag. Search results keep
  // their best-first order, so the bar rests while one is shown.
  const azList = searching ? null : filtered ? filteredAz : sort === 'az' ? flags : null
  const have = useMemo(() => new Set((filtered ? filtered.hits : all).map(letterOf)), [filtered, all])
  // The letter in view: the first row's first flag's, but the letter just
  // jumped to while its row is the first (it may start after the last flags of the letter before).
  const firstRow = Math.max(0, Math.round((scrollTop - MEGA_PAD) / rowH))
  const firstInView = Math.min(shown.length - 1, firstRow * cols)
  const [landed, setLanded] = useState<{ row: number; letter: string } | null>(null)
  const current = !FILTERS || !azList || firstInView < 0 ? null
    : landed && landed.row === firstRow ? landed.letter : letterOf(azList[firstInView])
  const [jump, setJump] = useState<string | null>(null)
  useLayoutEffect(() => {
    if (!jump || !azList) return
    const i = azList.findIndex(f => letterOf(f) === jump)
    setJump(null)
    if (i < 0) return
    setOpenKey(null)
    setLanded({ row: Math.floor(i / cols), letter: jump })
    scrollRef.current?.scrollTo({ top: MEGA_PAD + Math.floor(i / cols) * rowH })
  }, [jump, azList, cols, rowH])
  const onLetter = (l: string) => {
    if (filtered) setFilterSort('az')
    else if (sort !== 'az') setSort('az')
    setJump(l)
  }

  const onScroll = () => {
    if (rafRef.current != null) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      const st = scrollRef.current ? scrollRef.current.scrollTop : 0
      setScrollTop(st)
      const dy = st - lastY.current
      if (Math.abs(dy) > 4) setOpenKey(null)  // scrolling dismisses the fact overlay
      lastY.current = st
    })
  }

  const backButton = (
    <button onClick={onClose} aria-label={t('Back')} className="geo-tap"
      style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 999, background: T.surface, border: `1px solid ${T.line}`, color: T.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
      <ChevronLeftIcon size={22} color={T.muted} strokeWidth={1.8} />
    </button>
  )
  // The Codex's own search field. Return (the keyboard's Search key) puts the keyboard away.
  const searchForm = (
    <form role="search" onSubmit={e => { e.preventDefault(); searchRef.current?.blur() }}
      className="field-box flex items-center gap-2 px-3 rounded-xl"
      style={{ flex: 1, minWidth: 0, height: 44, background: T.surface, border: `1px solid ${T.line}` }}>
      <Search size={16} color={T.dim} strokeWidth={1.6} absoluteStrokeWidth style={{ flexShrink: 0 }} />
      <input
        ref={searchRef}
        type="text"
        enterKeyHint="search"
        autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
        placeholder={FILTERS ? t('Search flags') : t('Search {n} flags', { n: num(all.length) })}
        aria-label={t('Search {n} flags', { n: num(all.length) })}
        value={text}
        onChange={e => setText(e.target.value)}
        onFocus={warmIndex}
        className="mega-search flex-1 min-w-0 bg-transparent text-base outline-none"
        style={{ color: T.text, minWidth: 0 }}
      />
      {text && (
        // 44px target; the negative margins keep the field its size.
        <button type="button" onClick={clearSearch} aria-label={t('Clear search')} className="flex items-center justify-center"
          style={{ width: 44, height: 44, margin: '0 -12px 0 0', flexShrink: 0, color: T.dim, fontSize: 16, background: 'transparent', border: 'none', cursor: 'pointer' }}>✕</button>
      )}
    </form>
  )
  const titleBlock = (
    <div style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingLeft: 2 }}>
      <h2 id="mega-codex-title" ref={heading} tabIndex={-1} className="geo-display" style={{ fontWeight: 800, fontSize: 17, color: T.text, lineHeight: 1.1, overflow: 'hidden', textOverflow: 'ellipsis', margin: 0, outline: 'none' }}>{t('Mega Codex')}</h2>
      <div style={{ fontSize: 11, color: T.muted, overflow: 'hidden', textOverflow: 'ellipsis' }}>{t('{n} flags', { n: num(all.length) })}</div>
    </div>
  )
  const pill = (on: boolean): React.CSSProperties => ({ minHeight: 36, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 700, padding: '0 8px', borderRadius: 999, border: 'none', cursor: 'pointer', background: on ? ACCENT.codex : 'transparent', color: on ? T.onAccent : T.muted })
  const pills = { display: 'flex', gap: 3, background: T.surface, borderRadius: 999, padding: 3, border: `1px solid ${T.line}`, flexShrink: 0 } as const
  // Results come best match first: the sort is the wall's alone. Filtered
  // results with nothing typed sort by type (the tiers) or A–Z.
  const sortControl = !results ? (
    <div style={pills}>
      {/* On a 320px phone Shuffle is just its icon, so the title fits beside it. */}
      {([['az', 'A–Z'], ['za', 'Z–A'], ['rand', t('Shuffle')]] as const).map(([k, label]) => (
        <button key={k} onClick={() => { setSort(k); if (k === 'rand') setShuffleKey(v => v + 1); scrollRef.current?.scrollTo({ top: 0 }) }}
          aria-pressed={sort === k} aria-label={label} style={pill(sort === k)}>
          {k === 'rand' ? <><Shuffle size={13} strokeWidth={2} aria-hidden className="mega-shuffle-icon" /><span className="mega-shuffle-label">{label}</span></> : label}
        </button>
      ))}
    </div>
  ) : filtered && !searching ? (
    <div style={pills}>
      {([['best', t('By type')], ['az', 'A–Z']] as const).map(([k, label]) => (
        <button key={k} onClick={() => { setFilterSort(k); scrollRef.current?.scrollTo({ top: 0 }) }}
          aria-pressed={filterSort === k} aria-label={label} style={pill(filterSort === k)}>{label}</button>
      ))}
    </div>
  ) : null

  // Portal to <body>: the Codex lives inside the swipeable tab wrapper (which
  // has a translateX transform), and a CSS transform makes `position: fixed`
  // resolve against that ancestor instead of the viewport — so without the
  // portal the wall (and its top sort bar) wouldn't actually cover the screen.
  return createPortal(
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="mega-codex-title"
      style={{ position: 'fixed', inset: 0, maxWidth: 720, margin: '0 auto', zIndex: 2000, background: T.bg, color: T.text }}>
      <div ref={scrollRef} onScroll={onScroll}
        style={{ position: 'absolute', inset: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ height: totalHeight, position: 'relative' }}>
          {/* How many matched; when none did, the empty state, centred below the bar. */}
          {results && (
            <p role="status" style={results.total
              ? { position: 'absolute', left: MEGA_PAD + 4, right: MEGA_PAD + 4, top: MEGA_PAD + barH, height: MEGA_STATUS_H, margin: 0, display: 'flex', alignItems: 'center', fontSize: 11.5, color: T.muted, lineHeight: 1.25 }
              : { position: 'absolute', left: MEGA_PAD, right: MEGA_PAD, top: MEGA_PAD + barH + 48, margin: 0, textAlign: 'center', fontSize: 14, color: T.muted }}>
              {filtered ? (filtered.total ? t(['{n} flag', '{n} flags'], { n: filtered.total }) : t('No flags match these filters'))
                : results.total > results.hits.length
                ? t('Showing {shown} of {total}: keep typing to narrow it', { shown: num(results.hits.length), total: num(results.total) })
                : results.total > 0 ? t(['{n} flag', '{n} flags'], { n: results.total })
                : t('No flags match “{q}”', { q: text.trim() })}
            </p>
          )}
          <div style={{ position: 'absolute', left: MEGA_PAD, right: MEGA_PAD, top: gridTop, display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: MEGA_GAP }}>
            {visible.map((f, k) => {
              const open = openKey === f.title
              const anchorRight = (startIdx + k) % cols >= cols / 2
              // Below the tile, unless that would run past the bottom of the
              // screen (the last rows): then above it, where there's room.
              const tileTop = gridTop + Math.floor(k / cols) * rowH
              const flipUp = tileTop + rowH + MEGA_FACT_ROOM > scrollTop + vh && tileTop - MEGA_FACT_ROOM > scrollTop + barH
              const factStyle: React.CSSProperties = {
                position: 'absolute', ...(flipUp ? { bottom: 'calc(100% + 2px)' } : { top: 'calc(100% + 2px)' }), zIndex: 40,
                width: 210, maxWidth: '66vw',
                background: T.surface, border: `3.5px solid ${ACCENT.codex}`, borderRadius: 12,
                padding: '10px 12px', boxShadow: `0 14px 34px -10px ${tint(T.text, 0.65)}`,
              }
              if (anchorRight) factStyle.right = 0; else factStyle.left = 0
              return (
                <div key={f.title} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                  <button onClick={() => setOpenKey(open ? null : f.title)} aria-expanded={open}
                    style={{ background: 'transparent', border: 'none', padding: 0, margin: 0, font: 'inherit', cursor: 'pointer', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                    <div style={{ width: '100%', aspectRatio: '3/2', borderRadius: 4, overflow: 'hidden', border: `${open ? 2 : 1}px solid ${open ? ACCENT.codex : T.line}`, background: T.surfaceHi, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img src={galleryThumb(f.url)} alt="" loading="eager" decoding="async"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        onError={e => {
                          const el = e.target as HTMLImageElement
                          const t = Number(el.dataset.t || '0')
                          if (t < 2) {
                            el.dataset.t = String(t + 1)
                            el.removeAttribute('src')
                            window.setTimeout(() => { el.src = t === 0 ? galleryThumb(f.url) : f.url }, 500 + t * 800 + Math.random() * 700)
                          } else { el.style.visibility = 'hidden' }
                        }} />
                    </div>
                    <span style={{ fontSize: 8, color: open ? ACCENT.codex : T.muted, fontWeight: open ? 700 : 400, textAlign: 'center', lineHeight: 1.15, height: MEGA_LABEL_H - 4, overflow: 'hidden', wordBreak: 'break-word' }}>{f.title}</span>
                  </button>
                  {open && (
                    <div style={factStyle} onClick={() => setOpenKey(null)}>
                      <div className="geo-display" style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 3, lineHeight: 1.2 }}>{f.title}</div>
                      <div style={{ fontSize: 10.5, color: T.muted, lineHeight: 1.45 }}>{f.fact}</div>
                      <RemixButton url={f.url} name={f.title} style={{ marginTop: 8, width: '100%', fontSize: 12, padding: '0 8px' }} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Top bar: Back and the search field; the title, the count and the sort below.
          With the filters' switch on: Back, the title and the sort; the letters;
          the search and Filters; the applied filters' chips. */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: barH, zIndex: 5,
        padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 6,
        background: tint(T.bg, 0.92), backdropFilter: 'blur(10px)', borderBottom: `1px solid ${T.line}`,
      }}>
        {FILTERS ? (
          <>
            <style>{LETTER_CSS}</style>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 44, flexShrink: 0 }}>
              {backButton}
              {titleBlock}
              {sortControl}
            </div>
            <LetterBar have={have} current={current} disabled={searching} onJump={onLetter} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, flexShrink: 0 }}>
              {searchForm}
              <button ref={filtersBtn} type="button" onClick={openFilters} aria-haspopup="dialog" className="geo-tap"
                aria-label={nApplied ? t('Filters, {n} on', { n: num(nApplied) }) : t('Filters')}
                style={{ height: 44, flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 12px', borderRadius: 12, cursor: 'pointer',
                  fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
                  background: nApplied ? tint(ACCENT.codex, 0.14) : T.surface, border: `1px solid ${nApplied ? ACCENT.codex : T.line}`, color: T.text }}>
                <LineIcon name="filters" size={16} color={nApplied ? ink(ACCENT.codex) : T.muted} />
                {tagsWanted && !tags ? t('Loading…') : nApplied ? `${t('Filters')} · ${num(nApplied)}` : t('Filters')}
              </button>
            </div>
            {filtering && tags && filtersMod && (
              <div style={{ height: MEGA_CHIPS_H, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                <filtersMod.FilterChips tags={tags} applied={applied} onRemove={removeFilter} onClear={() => { setApplied({}); setFilterSort('best') }} />
              </div>
            )}
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 44 }}>
              {backButton}
              {searchForm}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minHeight: 0 }}>
              {titleBlock}
              {sortControl}
            </div>
          </>
        )}
      </div>
      {FILTERS && panel && tags && filtersMod && (
        <filtersMod.default tags={tags} index={getIndex} query={searching ? query : ''} applied={applied}
          onClose={() => setPanel(false)}
          onApply={sel => { setApplied(sel); setFilterSort('best'); setPanel(false) }} />
      )}
    </div>,
    document.body
  )
}

// The "Mega Codex" button at the top of the Codex, above the search: opens the Mega Codex
// wall as a full page. Sorting lives in the wall's pinned top bar (A–Z / Z–A /
// Shuffle), always reachable above the flag grid; tap a flag to read it.
function MegaCodexButton() {
  const [open, setOpen] = useState(useJump('mega'))
  const all = useData(MEGA_WALL, open)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="geo-tap" data-codex-section="mega"
        style={{ width: "100%", minHeight: 44, padding: "8px 14px", borderRadius: 12, fontSize: 13, fontWeight: 600,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer",
          background: T.surface, border: `1px solid ${T.line}`, color: T.text }}>
        <LineIcon name="codex" size={14} color={T.muted} /> {t('Mega Codex')}
      </button>
      {/* The test site's wall waits for Counties & Towns' names file too. */}
      {LOCAL && open && !all && <p className="text-xs px-1 pt-2" role="status" style={{ color: T.dim }}>{t('Loading…')}</p>}
      {open && all && <MegaCodexWall all={all} onClose={() => setOpen(false)} />}
    </>
  )
}
