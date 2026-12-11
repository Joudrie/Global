import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, Castle, Sun, Mountain, Landmark, MoonStar, Sailboat } from 'lucide-react'
import { T, FONT, tint, ink, over } from '../ui/tokens'
import { t } from '../i18n'

// The Codex's shared pieces: the continents and their order, a section's
// continent headers and its "Open all" pill, and a row's flag bullet. The
// Codex's own list (CodexScreen) and Counties & Towns (CodexTowns, its own
// chunk) both draw them, so every section looks the same.

/** The continents in the Codex's order (a country's `region` in data/flags.ts). */
export const REGION_ORDER = ['Europe', 'Africa', 'Asia', 'Americas', 'Middle East', 'Oceania'] as const

// Etched line icon per continent — cartographer style, never emoji.
export const REGION_ICONS: Record<string, typeof Castle> = {
  Europe: Castle, Africa: Sun, Asia: Mountain, Americas: Landmark,
  'Middle East': MoonStar, Oceania: Sailboat,
}

// A region's header inside a themed section: icon, name, count, chevron. A
// heading one level under its section's, wrapping the toggle (44px tall).
export function RegionHeader({ label, count, icon: Icon, color, open, onToggle }: {
  label: string; count: number; icon?: typeof Castle; color: string; open: boolean; onToggle: () => void
}) {
  return (
    <h4 style={{ margin: 0 }}>
      <button onClick={onToggle} aria-expanded={open}
        className="geo-tap w-full flex items-center justify-between px-1 py-2.5 transition-all active:scale-[0.99]"
        style={{ minHeight: 44, background: 'transparent', borderBottom: `1px solid ${tint(T.line, 0.6)}` }}>
        <span className="flex items-center gap-2 min-w-0">
          {Icon && <Icon size={13} color={color} strokeWidth={1.6} absoluteStrokeWidth style={{ flexShrink: 0 }} />}
          <span className="text-xs font-bold uppercase tracking-wider truncate" style={{ color: ink(color) }}>{t(label)}</span>
          <span className="text-xs" style={{ color: T.dim, fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{count}</span>
        </span>
        <ChevronDown size={15} color={color} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
    </h4>
  )
}

// "Open all" / "Collapse all": a small pill in a 44px-tall target (the
// negative margins keep the row its old height).
export function OpenAllPill({ color, allOpen, onClick }: { color: string; allOpen: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="geo-tap active:scale-95"
      style={{ minHeight: 44, margin: '-9px 0', padding: 0, display: 'inline-flex', alignItems: 'center', background: 'transparent', border: 'none', cursor: 'pointer' }}>
      <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: ink(color, over(color, 0.1)), background: tint(color, 0.1), border: `1px solid ${tint(color, 0.4)}`, borderRadius: 999, padding: '4px 12px' }}>
        {allOpen ? t('Collapse all') : t('Open all')}
      </span>
    </button>
  )
}

/** Pale emblems (Afghanistan's) sit on slate; same tone as CodexHistory's PALE_BACKING. */
export const PALE_THUMB = tint(T.text, 0.32)

/** A row's bullet: the whole flag, letterboxed in the Codex's 46×30 tile (never
 *  cropped). Every row in the Codex has it: countries, cities, emblems, all. */
export function FlagThumb({ src, pale = false }: { src: string; pale?: boolean }) {
  return (
    <img src={src} alt="" loading="lazy" decoding="async" width={46} height={30}
      style={{ width: 46, height: 30, objectFit: 'contain', borderRadius: 5, border: `1px solid ${T.line}`, flexShrink: 0, background: pale ? PALE_THUMB : T.surfaceHi }}
      onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3' }} />
  )
}

/** The Codex's one row (CLAUDE.md, "Codex: one format"): the flag as the
 *  bullet, the name, a line under it, a chevron; tap to open what's beneath.
 *  Every list in the Codex draws these, so every section looks the same. A row
 *  with nothing to open (no onToggle) has no chevron and doesn't react. */
export function CodexRow({ id, bullet, title, sub, mono = false, color, open = false, onToggle, children }: {
  id?: string
  /** <FlagThumb/> or <NoFlagThumb/>. */
  bullet: ReactNode
  title: ReactNode
  /** The line under the name: a count, years, a place. */
  sub?: ReactNode
  /** The line in figures (years, populations). */
  mono?: boolean
  color: string
  open?: boolean
  onToggle?: () => void
  /** Shown beneath the row while it's open. */
  children?: ReactNode
}) {
  const style = { background: open ? tint(color, 0.07) : 'transparent', borderBottom: `1px solid ${tint(T.line, 0.55)}` }
  const inner = (
    <>
      {bullet}
      <div className="flex-1 min-w-0">
        {/* Long names wrap ("San Vicente y las Granadinas"), never cut off. */}
        <div className="font-semibold text-sm" style={{ color: T.text, lineHeight: 1.25, overflowWrap: 'break-word' }}>{title}</div>
        {sub != null && sub !== '' && (
          <div style={{ color: open ? ink(T.muted, over(color, 0.07)) : T.muted, marginTop: 2, fontSize: 11, lineHeight: 1.4, overflowWrap: 'break-word',
            ...(mono ? { fontFamily: FONT.mono, fontVariantNumeric: 'tabular-nums' } : {}) }}>{sub}</div>
        )}
      </div>
    </>
  )
  return (
    <div id={id}>
      {onToggle ? (
        <button type="button" onClick={onToggle} aria-expanded={open}
          className="geo-tap w-full flex items-center gap-3 px-1.5 py-2.5 rounded-lg transition-all active:scale-[0.99] text-left" style={style}>
          {inner}
          <ChevronDown size={17} color={color} strokeWidth={1.6} absoluteStrokeWidth className="codex-chev"
            style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
        </button>
      ) : (
        <div className="w-full flex items-center gap-3 px-1.5 py-2.5 rounded-lg" style={style}>
          {inner}
          <span aria-hidden style={{ width: 17, flexShrink: 0 }} />
        </div>
      )}
      {open && children}
    </div>
  )
}

/** A level's rows, indented under the row that opened them (City Flags,
 *  Counties & Towns, Former U.S. State Flags). */
export function Nest({ color, children }: { color: string; children: ReactNode }) {
  return <div className="carto-slide-up" style={{ margin: '4px 0 8px 12px', paddingLeft: 8, borderLeft: `2px solid ${tint(color, 0.25)}` }}>{children}</div>
}

/** The bullet of a row with no flag on record. */
export function NoFlagThumb() {
  return (
    <div style={{ width: 46, height: 30, borderRadius: 5, border: `1px dashed ${T.line}`, flexShrink: 0, background: T.surfaceHi, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: 7.5, fontWeight: 700, color: T.dim, textAlign: 'center', lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{t('No flag')}</span>
    </div>
  )
}

/** A former state's years (data/stateLines.ts) as the language in use writes
 *  them: "1871–1918", "c. 1390–1914", "until 1282", "1113–present", periods
 *  joined by commas. Years are never grouped ("1918", not "1.918"). */
export function stateYears(years: string): string {
  const end = (y: string) => {
    if (y === 'present') return t('present')
    const c = y.match(/^c\. (\d+)$/)
    if (c) return t('c. {year}', { year: c[1] })
    const s = y.match(/^(\d+)s$/)
    if (s) return t('{year}s', { year: s[1] })
    return y
  }
  return years.split(', ').map(p => {
    const until = p.match(/^until (.+)$/)
    if (until) return t('until {year}', { year: end(until[1]) })
    return p.split('–').map(end).join('–')
  }).join(', ')
}

/** "German grand duchy, 1806–1918": a former state's row line (a range never breaks). */
export const stateLine = (kind: string, years = '') => (years
  ? <>{t(kind)}, {stateYears(years).split(', ').map((y, i) => <Fragment key={i}>{i > 0 && ', '}<span style={{ whiteSpace: 'nowrap' }}>{y}</span></Fragment>)}</>
  : t(kind))
