import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import type { FlagRecord } from '../data/flags'
import { CODEX } from '../data/codex'
import { UK_NATIONS } from '../data/ukNations'
import type { UKNation } from '../data/ukNations'
import { TERRITORIES } from '../data/territories'
import type { Territory } from '../data/territories'
import { historicalFor } from '../data/historicalFlags'
import { CHALLENGE_CONTINENTS } from '../data/challenges'
import type { SubRegion } from '../data/challenges'
import { commonsSource } from '../utils/commons'
type Facts = typeof import('../data/curatedFacts')
import { T, ACCENT, FONT, tint, ink, over } from '../ui/tokens'
import { LineIcon } from './icons'
import { ChevronDown, Crown, X } from 'lucide-react'
import { FlagImg, FlagHistoryCard, HistoryBrowser } from './CodexHistory'
import RemixButton from './RemixButton'
import { nameOf, placeName, regionName } from '../i18n/places'
import { t } from '../i18n'
import { LOCAL_FLAGS_TEST } from '../features'

// Local flags (test site only, src/features.ts): its own chunk, fetched only where it's on.
const LocalFlagsLine = lazy(() => import('./CodexLocalFlags'))

// One country's Codex entry, opened beneath its row in the Codex list. Its own
// chunk: the codex, history and subdivision data load when a country opens
// (CodexScreen starts loading it as soon as a region is expanded).

// Look up sub-regions for a country code across all challenge continents
function getSubRegions(code: string) {
  for (const cont of CHALLENGE_CONTINENTS) {
    const country = cont.countries.find(c => c.code === code)
    if (country && country.subRegions.length > 0) return country.subRegions
  }
  return []
}

// One collapsible part of an entry (Subdivisions, Flag History…): the heading
// wraps its toggle (<h4><button aria-expanded>), so screen readers can jump
// between the parts by heading and still hear if each is open. Inside, spans
// styled as the old heading and count were; 44px tall at least.
function PartToggle({ title, color, count, open, onToggle, border = T.line }: {
  title: string; color: string; count?: ReactNode; open: boolean; onToggle: () => void; border?: string
}) {
  return (
    <h4 style={{ margin: 0 }}>
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="geo-tap w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all active:scale-[0.98]"
        style={{ minHeight: 44, background: T.surface, border: `1px solid ${border}` }}
      >
        <span className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: ink(color, T.surface) }}>{title}</span>
          {count != null && count !== false && count}
        </span>
        <ChevronDown size={15} color={color} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
    </h4>
  )
}

// ── Inline country overview — expands beneath the row so browsing never
// leaves the page. Quick-jot sized: short clamped overview up top, the deep
// dives (history · subdivisions · predecessors) as collapsibles, trivia last.
export default function CountryDetail({ flag, onOpenFlagMap }: { flag: FlagRecord; onOpenFlagMap?: () => void }) {
  const entry = CODEX[flag.code]
  const [sumExpanded, setSumExpanded] = useState(false)
  const [triviaExpanded, setTriviaExpanded] = useState(false)
  const [historyExpanded, setHistoryExpanded] = useState(false)
  const [historyIdx, setHistoryIdx] = useState(0)
  const [subdivisionsExpanded, setSubdivisionsExpanded] = useState(false)
  const [predecessorsExpanded, setPredecessorsExpanded] = useState(false)
  const history = entry?.flagHistory ?? []
  const hasHistory = history.length > 0
  const subRegions = getSubRegions(flag.code)
  const hasSubdivisions = subRegions.length > 0
  const predecessors = historicalFor(flag.code)

  return (
    <div className="carto-slide-up" style={{ margin: '6px 0 10px', padding: 14, borderRadius: 14, background: T.surfaceHi, border: `1px solid ${tint(ACCENT.codex, 0.22)}` }}>
      {/* Flag */}
      <div className="rounded-xl overflow-hidden mb-3" style={{ border: `1px solid ${T.line}` }}>
        <img
          src={flag.flagUrl}
          alt={nameOf(flag)}
          style={{ width: '100%', height: 140, objectFit: 'contain', display: 'block', background: T.surface, padding: '8px 0' }}
          onError={e => { (e.target as HTMLImageElement).style.opacity = '0' }}
        />
      </div>
      <RemixButton url={flag.flagUrl} name={flag.name} style={{ width: '100%', marginBottom: 14 }} />

      {/* Overview — short by default, tap for the full story */}
      {entry?.summary && (
        <div className="mb-4">
          <h4 className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: ACCENT.codex, margin: '0 0 6px' }}>{t('Overview')}</h4>
          <p className="text-xs leading-relaxed" style={{
            color: T.text, fontSize: 12.5, lineHeight: 1.6,
            ...(sumExpanded ? {} : { display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden' }),
          }}>
            {t(entry.summary)}
          </p>
          {/* 44px tall; the negative margins keep the old spacing. */}
          <button onClick={() => setSumExpanded(v => !v)} aria-expanded={sumExpanded} className="text-xs"
            style={{ color: ACCENT.codex, background: 'transparent', fontWeight: 600, padding: '2px 0', minHeight: 44, margin: '-8px 0 -12px', display: 'inline-flex', alignItems: 'center' }}>
            {sumExpanded ? t('show less') : t('read more')}
          </button>
        </div>
      )}

      {/* Subdivisions — collapsible */}
      {hasSubdivisions && (
        <div className="mb-3">
          <PartToggle title={t('Subdivisions')} color={T.green} border={tint(T.green, 0.3)}
            count={<span className="text-xs" style={{ color: T.muted }}>{t(['{n} region', '{n} regions'], { n: subRegions.length })}</span>}
            open={subdivisionsExpanded} onToggle={() => setSubdivisionsExpanded(v => !v)} />

          {subdivisionsExpanded && (
            <SubdivisionGrid
              subRegions={subRegions}
              confirmedNoFlags={NO_SUBDIVISION_FLAG_COUNTRIES.has(flag.code)}
              headerLabel={flag.code === 'IE' ? t('Province') : flag.code === 'GB' ? t('Nation') : undefined}
              memberLabel={flag.code === 'IE' ? t('Counties') : flag.code === 'GB' ? t('Council areas') : undefined}
            />
          )}
        </div>
      )}

      {/* United Kingdom — drill down into its four constituent nations. The one
          country that gets this treatment. */}
      {flag.code === 'GB' && <UKNationsSection />}

      {/* Flag History — collapsible */}
      <div className="mb-3">
        <PartToggle title={t('Flag History')} color={ACCENT.codex}
          count={hasHistory && <span className="text-xs" style={{ color: T.muted, fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums' }}>{t(['{n} flag', '{n} flags'], { n: history.length })}</span>}
          open={historyExpanded} onToggle={() => setHistoryExpanded(v => !v)} />

        {historyExpanded && (
          <div className="mt-3">
            {!hasHistory ? (
              <div className="rounded-2xl p-5 text-center"
                style={{ background: T.surface, border: `1px solid ${T.line}` }}>
                <div className="mb-2 flex justify-center"><LineIcon name="flags" size={30} color={T.dim} /></div>
                <p className="text-sm" style={{ color: T.muted }}>{t('No earlier national flags are recorded for {country}.', { country: nameOf(flag) })}</p>
              </div>
            ) : (
              <HistoryBrowser history={history} idx={historyIdx} onIdx={setHistoryIdx}
                footer={i => <RemixButton url={history[i].flagUrl} name={history[i].label} style={{ marginTop: 10 }} />} />
            )}
          </div>
        )}
      </div>

      {/* Territories & dependencies — present-day dependent territories */}
      {TERRITORIES[flag.code]?.length > 0 && <TerritoriesSection territories={TERRITORIES[flag.code]} />}

      {/* Predecessor & related states — collapsible */}
      {predecessors.length > 0 && (
        <div className="mb-3">
          <PartToggle title={t('Predecessor & Related States')} color={T.warm} border={tint(T.warm, 0.3)}
            count={<span className="text-xs" style={{ color: T.muted }}>{predecessors.length}</span>}
            open={predecessorsExpanded} onToggle={() => setPredecessorsExpanded(v => !v)} />

          {predecessorsExpanded && (
            <div className="mt-3">
              <p className="text-xs mb-3" style={{ color: ink(T.warm, T.surfaceHi) }}>
                {t("Vanished empires and states tied to this land's history — featured in the Historical Flag game.")}
              </p>
              <div className="space-y-2.5">
                {predecessors.map(h => (
                  <div key={h.id} className="rounded-2xl overflow-hidden" style={{ background: T.surface, border: `1px solid ${tint(T.warm, 0.2)}` }}>
                    <FlagImg src={h.flagUrl} alt={h.name} height={120} />
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="geo-display font-bold text-sm" style={{ color: T.text }}>{h.name}</div>
                        <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ background: tint(T.warm, 0.12), color: ink(T.warm, over(T.warm, 0.12, T.surface)), border: `1px solid ${tint(T.warm, 0.25)}`, whiteSpace: 'nowrap' }}>
                          {h.era}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: T.muted, lineHeight: 1.65 }}>{h.note}</p>
                      <RemixButton url={h.flagUrl} name={h.name} style={{ marginTop: 10 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Trivia — quiet expandable; just the label and an arrow until opened */}
      {(flag.funFact || flag.distinguishingTip) && (
        <div>
          <h4 style={{ margin: 0 }}>
            <button onClick={() => setTriviaExpanded(v => !v)} aria-expanded={triviaExpanded}
              className="geo-tap w-full flex items-center justify-between px-1 py-2"
              style={{ minHeight: 44, background: 'transparent' }}>
              <span className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5" style={{ color: ink(T.gold, T.surfaceHi) }}>
                <LineIcon name="funfact" size={13} color={T.gold} /> {t('Did you know?')}
              </span>
              <ChevronDown size={15} color={T.gold} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
                style={{ transform: triviaExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }} />
            </button>
          </h4>
          {triviaExpanded && (
            <div className="carto-slide-up">
              {flag.funFact && (
                <p className="text-xs leading-relaxed px-1 pt-1" style={{ color: T.text, lineHeight: 1.6 }}>{t(flag.funFact)}</p>
              )}
              {flag.distinguishingTip && (
                <div className="mt-2.5 rounded-xl" style={{ background: T.surface, border: `1px solid ${T.line}`, padding: '10px 12px' }}>
                  <div className="text-xs font-semibold mb-1" style={{ color: ACCENT.codex }}>{t('How to tell it apart')}</div>
                  <p className="text-xs leading-relaxed" style={{ color: T.muted, lineHeight: 1.6 }}>{t(flag.distinguishingTip)}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Local flags (test site only): the states, then New Hampshire's counties and towns, from Flag Map's data */}
      {flag.code === 'US' && LOCAL_FLAGS_TEST() && (
        <Suspense fallback={null}><LocalFlagsLine country={nameOf(flag)} onOpenFlagMap={onOpenFlagMap} /></Suspense>
      )}
    </div>
  )
}

// ── United Kingdom drill-down — England · Scotland · Wales · N. Ireland ──
// The UK is effectively four nations; clicking it opens a purple-outlined
// section where each constituent country expands into its own flag history
// (Wessex, Mercia, the Lion Rampant, Glyndŵr's banner…).
// The UK toggle's 8% plum wash on the entry's card, for its words' ink.
const VIOLET_WASH = over(T.violet, 0.08, T.surfaceHi)

function UKNationsSection() {
  const [open, setOpen] = useState(false)
  const [openNation, setOpenNation] = useState<string | null>(null)
  return (
    <div className="mb-3">
      <h4 style={{ margin: 0 }}>
        <button
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          className="geo-tap w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all active:scale-[0.98]"
          style={{ background: tint(T.violet, 0.08), border: `1px solid ${tint(T.violet, 0.5)}` }}
        >
          <span className="flex items-center gap-2 text-left">
            <Crown size={15} color={T.violet} strokeWidth={1.6} absoluteStrokeWidth />
            <span className="block">
              <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: ink(T.violet, VIOLET_WASH) }}>{t('Constituent Nations')}</span>
              <span className="text-xs" style={{ color: ink(T.violet, VIOLET_WASH) }}>
                {open ? t('England · Scotland · Wales · N. Ireland') : t('Click here to expand — 4 nations')}
              </span>
            </span>
          </span>
          <ChevronDown size={15} color={T.violet} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
            style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
        </button>
      </h4>

      {open && (
        <div className="mt-2.5 space-y-2">
          {UK_NATIONS.map(nation => {
            const isOpen = openNation === nation.key
            const current = nation.flagHistory[0]
            return (
              <div key={nation.key} className="rounded-xl overflow-hidden" style={{ background: T.surface, border: `1px solid ${isOpen ? tint(T.violet, 0.45) : T.line}` }}>
                <button
                  onClick={() => setOpenNation(o => o === nation.key ? null : nation.key)}
                  aria-expanded={isOpen}
                  className="geo-tap w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all active:scale-[0.99]"
                  style={{ background: isOpen ? tint(T.violet, 0.06) : 'transparent' }}
                >
                  <img src={current.flagUrl} alt=""
                    style={{ width: 46, height: 30, objectFit: 'contain', borderRadius: 5, border: `1px solid ${T.line}`, flexShrink: 0, background: T.surfaceHi }}
                    onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3' }} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm" style={{ color: T.text, lineHeight: 1.25, overflowWrap: 'break-word' }}>{placeName(nation.name)}</div>
                    {/* The count sits under the name, so the name keeps the row's width at 320px ("Inglaterra"). */}
                    <div className="text-xs" style={{ color: T.muted, marginTop: 1, lineHeight: 1.35 }}>
                      {t(nation.emblem)} · <span style={{ color: ink(T.violet, over(T.violet, 0.06, T.surface)), fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{t(['{n} flag', '{n} flags'], { n: nation.flagHistory.length })}</span>
                    </div>
                  </div>
                  <ChevronDown size={15} color={T.violet} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
                    style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                </button>
                {isOpen && (
                  <div className="px-3 pb-3 pt-1">
                    <NationHistory nation={nation} />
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

// A compact flag-history browser for one UK nation — selected card + tappable
// timeline strip, reusing the same FlagHistoryCard as the country view.
function NationHistory({ nation }: { nation: UKNation }) {
  const [idx, setIdx] = useState(0)
  const history = nation.flagHistory
  return (
    <div>
      <FlagHistoryCard hf={history[idx]} isFirst={idx === 0} />
      <div className="mt-3">
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6 }}>
          {history.map((hf, i) => (
            <button key={i} onClick={() => setIdx(i)}
              style={{
                flexShrink: 0, borderRadius: 8, overflow: 'hidden',
                border: `2px solid ${i === idx ? T.violet : T.line}`,
                transition: 'border-color 0.2s',
                background: T.surfaceHi,
              }}>
              {/* The other flags fade; their years stay readable. */}
              <img src={hf.flagUrl} alt={hf.label}
                style={{ width: 72, height: 46, objectFit: 'contain', display: 'block', background: T.surfaceHi, opacity: i === idx ? 1 : 0.55, transition: 'opacity 0.2s' }}
                onError={e => { (e.target as HTMLImageElement).style.opacity = '0.15' }} />
              <div style={{ padding: '3px 5px', textAlign: 'center', background: T.surface }}>
                <span style={{ fontSize: 9, fontFamily: FONT.mono, color: i === idx ? T.violet : T.dim, fontWeight: 600 }}>{hf.fromYear}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Territories & dependencies — present-day dependent territories ──
// Crown Dependencies & British Overseas Territories under the UK, the Caribbean
// constituent countries under the Netherlands, French overseas collectivities,
// US insular areas, etc. Grouped where the data carries a `group` label.
function TerritoriesSection({ territories }: { territories: Territory[] }) {
  const [open, setOpen] = useState(false)
  // Preserve insertion order while collecting groups.
  const groups: { label: string | undefined; items: Territory[] }[] = []
  for (const terr of territories) {
    let g = groups.find(g => g.label === terr.group)
    if (!g) { g = { label: terr.group, items: [] }; groups.push(g) }
    g.items.push(terr)
  }
  return (
    <div className="mb-3">
      <PartToggle title={t('Territories & Dependencies')} color={T.cyan} border={tint(T.cyan, 0.35)}
        count={<span className="text-xs" style={{ color: T.muted }}>{territories.length}</span>}
        open={open} onToggle={() => setOpen(v => !v)} />

      {open && (
        <div className="mt-3">
          <p className="text-xs mb-3" style={{ color: ink(T.cyan, T.surfaceHi) }}>
            {t('Present-day territories and dependencies — self-governing or administered, but not sovereign countries of their own.')}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {groups.map((g, gi) => (
              <div key={gi}>
                {g.label && (
                  <div style={{ fontSize: 10, fontWeight: 700, color: ink(T.cyan, T.surfaceHi), letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 2 }}>
                    {t(g.label)}
                  </div>
                )}
                <div className="space-y-2.5">
                  {g.items.map((terr, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden" style={{ background: T.surface, border: `1px solid ${tint(T.cyan, 0.2)}` }}>
                      <div className="flex items-stretch gap-0">
                        <div style={{ width: 96, flexShrink: 0, background: T.surfaceHi, borderRight: `1px solid ${T.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }}>
                          {terr.noFlag ? (
                            <span style={{ fontSize: 9, fontWeight: 700, color: T.dim, textAlign: 'center', lineHeight: 1.2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{t('No flag')}</span>
                          ) : (
                            <img src={terr.flagUrl} alt={placeName(terr.name)}
                              style={{ width: '100%', maxHeight: 56, objectFit: 'contain', borderRadius: 3 }}
                              onError={e => { (e.target as HTMLImageElement).style.opacity = '0.25' }} />
                          )}
                        </div>
                        <div className="p-3 min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <div className="geo-display font-bold text-sm" style={{ color: T.text }}>{placeName(terr.name)}</div>
                          </div>
                          <span className="text-xs px-2 py-0.5 rounded-full inline-block mb-1.5"
                            style={{ background: tint(T.cyan, 0.12), color: ink(T.cyan, over(T.cyan, 0.12, T.surface)), border: `1px solid ${tint(T.cyan, 0.25)}`, maxWidth: '100%' }}>
                            {t(terr.status)}
                          </span>
                          <p className="text-xs leading-relaxed" style={{ color: T.muted, lineHeight: 1.6 }}>{terr.note}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Shown when a subdivision is positively confirmed to have no flag (a
// function, so its words are translated when it's shown).
const NoFlagPlaceholder = () => (
  <div style={{ width: '100%', aspectRatio: '3/2', display: 'flex', alignItems: 'center', justifyContent: 'center', background: T.surfaceHi, border: `1px solid ${T.line}`, borderRadius: 4 }}>
    <span style={{ fontSize: 10, fontWeight: 600, color: T.dim, textAlign: 'center', lineHeight: 1.2 }}>{t('No flag')}</span>
  </div>
)

// Shown when a flag may exist but hasn't been added yet (the default for unknowns).
const UNKNOWN_FLAG_PLACEHOLDER = (
  <div style={{ width: '100%', aspectRatio: '3/2', display: 'flex', alignItems: 'center', justifyContent: 'center', background: tint(ACCENT.codex, 0.1), border: `1px dashed ${tint(ACCENT.codex, 0.3)}`, borderRadius: 4 }}>
    <LineIcon name="flag" size={16} color={T.dim} />
  </div>
)
// HTML string version for the <img> onError fallback (a broken URL = unverified, not "no flag").
const UNKNOWN_FLAG_HTML = `width:100%;aspect-ratio:3/2;display:flex;align-items:center;justify-content:center;background:${tint(ACCENT.codex, 0.1)};border:1px dashed ${tint(ACCENT.codex, 0.3)};border-radius:4px`

// Countries whose first-level subdivisions are confirmed to have NO official flags —
// their flagless tiles read "No flag" rather than the ambiguous flag-icon placeholder.
const NO_SUBDIVISION_FLAG_COUNTRIES = new Set<string>([
  // Africa — first-level subdivisions verified to have no official flags.
  'DZ', 'BJ', 'BW', 'BF', 'BI', 'CF', 'TD', 'CG', 'CD', 'CI', 'DJ', 'GQ', 'ER', 'SZ',
  'GH', 'MA', 'MZ', 'SN', 'GM', 'GN', 'GW', 'LS', 'LY', 'MW', 'ML', 'MR', 'NA', 'NE',
  'RW', 'TG', 'UG', 'ZM', 'MG', 'ZW', 'GA', 'SL', 'TN', 'SO', 'TZ', 'MU', 'ST',
  // Americas — subdivisions confirmed flagless (Cuba province flags were deleted as
  // fakes; Suriname/Haiti/DR have only a handful, handled individually).
  'CU', 'SR', 'HT', 'DO', 'BZ',
  // Caribbean island nations — parishes/districts have no flags (autonomous isles handled individually)
  'JM', 'BS', 'BB', 'LC', 'DM', 'VC', 'TT', 'KN', 'AG', 'GD',
  // Middle East — provinces/governorates with no official subdivision flags
  'TR', 'IR', 'SA', 'IL', 'JO', 'YE', 'SY', 'LB', 'OM', 'KW', 'QA', 'BH', 'PS',
  // Oceania — small island nations with no subdivision flags
  'KI', 'MH', 'NR', 'WS', 'TO', 'TV', 'NZ', 'FJ',
  // Asia — flagless subdivisions (countries with a few flagged ones keep those)
  'CN', 'IN', 'PH', 'MM', 'KH', 'LA', 'BN', 'SG', 'TL', 'KP',
  'VN', 'KZ', 'KG', 'TJ', 'TM', 'AF', 'AM', 'AZ', 'BT', 'NP', 'BD', 'MV', 'UZ', 'GE', 'PK',
  // Only unofficial/proposed designs exist for these — no official subdivision flags.
  // (Countries with SOME official flags keep their flagged tiles; only flagless ones show "No flag".)
  'AO', 'CM', 'ZA',
])

function SubRegionTile({ sr, confirmedNoFlags, onSelect, selected }: { sr: SubRegion; confirmedNoFlags?: boolean; onSelect?: (sr: SubRegion) => void; selected?: boolean }) {
  const tappable = !!sr.flagUrl && !!onSelect
  const inner = (
    <>
      {sr.flagUrl
        ? <img
            src={sr.flagUrl}
            alt=""
            style={{ width: '100%', aspectRatio: '3/2', objectFit: 'contain', borderRadius: 4, display: 'block' }}
            onError={e => { (e.target as HTMLImageElement).replaceWith(Object.assign(document.createElement('div'), { style: UNKNOWN_FLAG_HTML, innerHTML: `<span style="font-size:12px;line-height:1;color:${T.dim}">?</span>` })) }}
          />
        : (sr.noFlag || confirmedNoFlags) ? <NoFlagPlaceholder /> : UNKNOWN_FLAG_PLACEHOLDER
      }
      {/* Hyphenate long names ("Aberdeen-shire") where the browser can, rather
          than splitting them at any letter ("Aberdeenshi / re"). */}
      <span style={{ fontSize: 8.5, color: selected ? ink(T.green, over(T.green, 0.12, T.surfaceHi)) : T.muted, textAlign: 'center', lineHeight: 1.2, wordBreak: 'break-word', hyphens: 'auto', WebkitHyphens: 'auto' }}>{regionName(sr.name)}</span>
    </>
  )
  const colStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }
  if (!tappable) return <div style={colStyle}>{inner}</div>
  return (
    <button onClick={() => onSelect!(sr)} aria-expanded={selected} className="geo-tap active:scale-95"
      style={{ ...colStyle, background: selected ? tint(T.green, 0.12) : 'transparent', border: `1px solid ${selected ? tint(T.green, 0.5) : 'transparent'}`, borderRadius: 6, padding: 3, cursor: 'pointer' }}>
      {inner}
    </button>
  )
}

const SUBLABEL_STYLE: React.CSSProperties = {
  fontSize: 9, fontWeight: 700, color: ACCENT.codex, letterSpacing: '0.08em',
  textTransform: 'uppercase', margin: '0 0 6px 2px',
}
const GRID_STYLE: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px 6px' }

// Inline detail panel — a tapped subdivision shows a larger flag + a fact right
// above the grid, so detailed flags become legible without leaving the page.
function SubDetailPanel({ sr, facts, onClose }: { sr: SubRegion; facts: Facts | null; onClose: () => void }) {
  // A tile further down the grid opens this panel off screen, above it: bring it into view.
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [sr.code])
  return (
    <div ref={ref} style={{ marginBottom: 14, padding: 12, borderRadius: 12, background: T.surface, border: `1px solid ${tint(T.green, 0.4)}`, scrollMarginTop: 12 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        {sr.flagUrl && (
          <img src={sr.flagUrl} alt={regionName(sr.name)}
            style={{ width: 128, aspectRatio: '3/2', objectFit: 'contain', borderRadius: 6, border: `1px solid ${T.line}`, background: T.surfaceHi, flexShrink: 0 }} />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="font-semibold text-sm" style={{ color: T.text }}>{regionName(sr.name)}</div>
          <p className="text-xs" style={{ color: T.muted, lineHeight: 1.6, marginTop: 5 }}>
            {facts && (facts.curatedFact(sr.name) ?? facts.pickPhrase(sr.name, [
              t('The flag of {name}.', { name: regionName(sr.name) }),
              t("{name} — one of this country's subdivisions.", { name: regionName(sr.name) }),
              t('The regional flag of {name}.', { name: regionName(sr.name) }),
              t('The banner of {name}.', { name: regionName(sr.name) }),
            ]))}
          </p>
          {sr.flagUrl && commonsSource(sr.flagUrl) && (
            <a href={commonsSource(sr.flagUrl)!} target="_blank" rel="noopener noreferrer"
              className="text-xs inline-block" style={{ color: ink(T.green, T.surface), fontWeight: 600, marginTop: 6 }}>
              {t('Source: Wikimedia Commons ↗')}
            </a>
          )}
        </div>
        {/* 44px target; the negative margins keep the panel's corner where it was. */}
        <button onClick={onClose} aria-label={t('Close')} className="geo-tap"
          style={{ flexShrink: 0, width: 44, height: 44, margin: '-12px -12px -12px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.dim, background: 'none', border: 'none', cursor: 'pointer' }}>
          <X size={18} strokeWidth={1.8} aria-hidden />
        </button>
      </div>
      {sr.flagUrl && <RemixButton url={sr.flagUrl} name={sr.name} style={{ marginTop: 10, width: '100%' }} />}
    </div>
  )
}

function SubdivisionGrid({ subRegions, headerLabel, memberLabel, confirmedNoFlags }: { subRegions: SubRegion[]; headerLabel?: string; memberLabel?: string; confirmedNoFlags?: boolean }) {
  const [sel, setSel] = useState<SubRegion | null>(null)
  // The blurbs' hand-written facts are big; fetch them once the grid shows.
  const [facts, setFacts] = useState<Facts | null>(null)
  useEffect(() => { import('../data/curatedFacts').then(setFacts) }, [])
  const select = (sr: SubRegion) => setSel(p => (p?.code === sr.code ? null : sr))
  const tile = (sr: SubRegion) => <SubRegionTile key={sr.code} sr={sr} confirmedNoFlags={confirmedNoFlags} onSelect={select} selected={sel?.code === sr.code} />
  const panel = sel ? <SubDetailPanel sr={sel} facts={facts} onClose={() => setSel(null)} /> : null
  // A country whose regions have no flags at all (Algeria's 58 provinces,
  // Turkey's 81) showed a wall of identical "No flag" tiles. Say it once and
  // list the names instead.
  if (subRegions.every(sr => !sr.flagUrl && (sr.noFlag || confirmedNoFlags))) {
    return (
      <div className="mt-3" style={{ padding: '12px 14px', borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` }}>
        <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: T.muted }}>
          {subRegions.length === 1 ? t('It has no official flag of its own.') : t('None of the {n} has an official flag of its own.', { n: subRegions.length })}
        </p>
        {/* A bulleted list in two columns, not a run of "A · B · C" */}
        <ul style={{ margin: '8px 0 0', paddingLeft: 18, columns: subRegions.length > 6 ? 2 : 1, columnGap: 20, fontSize: 12.5, lineHeight: 1.6, color: T.text }}>
          {subRegions.map(sr => <li key={sr.code} style={{ breakInside: 'avoid' }}>{regionName(sr.name)}</li>)}
        </ul>
      </div>
    )
  }
  const hasGroups = subRegions.some(sr => sr.group)
  if (!hasGroups) {
    return <div className="mt-3">{panel}<div style={GRID_STYLE}>{subRegions.map(tile)}</div></div>
  }
  const groups: { label: string; items: SubRegion[] }[] = []
  for (const sr of subRegions) {
    const label = sr.group ? regionName(sr.group) : t('Other')
    let g = groups.find(g => g.label === label)
    if (!g) { g = { label, items: [] }; groups.push(g) }
    g.items.push(sr)
  }
  return (
    <div className="mt-3" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {panel}
      {groups.map(g => {
        // A "header" tile is the province/nation flag itself, shown on its own row on top.
        const headers = g.items.filter(s => s.groupHeader)
        const members = g.items.filter(s => !s.groupHeader)
        return (
          <div key={g.label}>
            <div style={{
              fontSize: 10, fontWeight: 700, color: ink(T.green, T.surfaceHi),
              letterSpacing: '0.1em', textTransform: 'uppercase',
              marginBottom: 8, paddingLeft: 2, display: 'flex', alignItems: 'center', gap: 6,
            }}>
              {g.label}
              <span style={{ color: ink(T.green, T.surfaceHi), fontWeight: 400, fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums' }}>{members.length}</span>
            </div>
            {headers.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                {headerLabel && <div style={SUBLABEL_STYLE}>{headerLabel}</div>}
                <div style={GRID_STYLE}>{headers.map(tile)}</div>
              </div>
            )}
            {headers.length > 0 && memberLabel && members.length > 0 && <div style={SUBLABEL_STYLE}>{memberLabel}</div>}
            <div style={GRID_STYLE}>{members.map(tile)}</div>
          </div>
        )
      })}
    </div>
  )
}
