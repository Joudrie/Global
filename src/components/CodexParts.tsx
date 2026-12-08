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

/** A row's bullet: the whole flag, letterboxed in the Codex's 46×30 tile (never cropped). */
export function FlagThumb({ src }: { src: string }) {
  return (
    <img src={src} alt="" loading="lazy" decoding="async"
      style={{ width: 46, height: 30, objectFit: 'contain', borderRadius: 5, border: `1px solid ${T.line}`, flexShrink: 0, background: T.surfaceHi }}
      onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3' }} />
  )
}

/** The bullet of a row with no flag on record. */
export function NoFlagThumb() {
  return (
    <div style={{ width: 46, height: 30, borderRadius: 5, border: `1px dashed ${T.line}`, flexShrink: 0, background: T.surfaceHi, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: 7.5, fontWeight: 700, color: T.dim, textAlign: 'center', lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{t('No flag')}</span>
    </div>
  )
}
