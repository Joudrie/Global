import { fp } from "./flagUrl"
import type { EthnicRegion } from "./ethnicFlags"
import type { ExtinctRegion } from "./extinctStates"
import type { OrgRegion } from "./orgFlags"
import type { HistoricalEntity } from "./historicalFlags"
import type { IdentityFlag } from "./identityFlags"
import type { StateLine } from "./stateLines"

// The Codex's "Beyond countries" galleries as plain rows, without React. The
// Codex loads a section's data when the section opens and builds its rows
// here; scripts/bundle.test.mjs builds them too, to keep CODEX_COUNTS (the
// counts the closed sections show) in step.

/** kind and years: a former state's one line (data/stateLines.ts), shown in
 *  its row in place of `detail`; note: the longer text its open row shows. */
export interface GRow { file: string; title: string; detail: string; kind?: string; years?: string; note?: string }
// A flag whose file is gone from Commons resolves to "" (localFlags.ts): leave
// it out rather than show an empty tile.
const shown = (rows: GRow[]): GRow[] => rows.filter(r => r.file)
/** icon: the name CodexScreen picks the region's icon by. */
export interface GRegion { label: string; icon?: string; groups: { label: string; items: GRow[] }[] }

export const rowCount = (regions: GRegion[]) =>
  regions.reduce((n, r) => n + r.groups.reduce((m, g) => m + g.items.length, 0), 0)

export const stripFlagOf = (s: string) => s.replace(/^Flag of (the )?/i, '')
export function splitParen(s: string): [string, string | null] {
  const m = s.match(/^(.*?)\s*\(([\s\S]*)\)\s*$/)
  return m ? [m[1].trim(), m[2].trim()] : [s.trim(), null]
}
// "First Flag of the Republic of Texas" sorts under Republic of Texas.
const titleKey = (s: string) => s.replace(/^(First|Second|Last) Flag of (the )?/i, '')
export const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

// "Movements & Identity" holds flags that stand for a cause or stance: Pride,
// Separatist & Autonomous, Civic & Ideological. Pan-National & Ethnic and
// Indigenous Peoples moved into "Peoples & Cultures"; Micronations stands alone.
export const isIdentityMain = (c: string) =>
  c !== 'Micronations' && c !== 'Pan-National & Ethnic' && c !== 'Indigenous Peoples'

// "Peoples & Cultures" — the full Commons ethnic/cultural gallery, merged with
// the Pan-National & Ethnic and Indigenous Peoples identity flags (E2/E3): all
// "flags of a people" now live under one top-level section.
export function peoplesRegions(ethnic: EthnicRegion[], identity: IdentityFlag[]): GRegion[] {
  const idRegion = (cat: string, label: string): GRegion => ({
    label,
    icon: cat,
    groups: [{ label: '', items: shown(identity.filter(f => f.category === cat).map(f => ({ file: f.flagUrl, title: f.name, detail: f.note }))) }],
  })
  const ethnicRegions: GRegion[] = ethnic.map(r => {
    const short = r.region.replace(/^Peoples of /, '')
    return {
      label: short,
      icon: r.region,
      groups: r.groups.map(g => ({
        label: g.label,
        items: shown(g.items.map(it => ({ file: fp(it.file), title: it.name, detail: it.note ?? g.note ?? (g.label ? `${g.label} — ${short}` : short) }))),
      })),
    }
  })
  return [
    ...ethnicRegions,
    idRegion('Pan-National & Ethnic', 'Pan-National & Ethnic'),
    idRegion('Indigenous Peoples', 'Indigenous Peoples'),
  ]
}

/** lines: data/stateLines.ts, each row's one line (what it was, and when). */
export function extinctRegions(extinct: ExtinctRegion[], historical: HistoricalEntity[],
  lines?: { EXTINCT_LINES: Record<string, StateLine>; HISTORICAL_LINES: Record<string, StateLine> }): GRegion[] {
  const line = (l?: StateLine) => (l ? { kind: l[0], years: l[1] } : {})
  // The curated extinct-states gallery, merged with every predecessor/historical
  // flag — deduped against the gallery by name so a state that lives in both
  // datasets (Two Sicilies, Ottoman, USSR, Yugoslavia, Ashanti, Tibet…) shows
  // only once. Date-parentheses are stripped only when MATCHING the curated
  // names, so distinct historical variants (e.g. two Qing flags) are preserved.
  const norm = (s: string) => stripFlagOf(splitParen(s)[0]).toLowerCase().replace(/[^a-z0-9]+/g, '')
  const curatedNames = new Set<string>()
  const histBucket: Record<string, string> = {
    Europe: 'Europe', Americas: 'Americas',
    'Africa & Middle East': 'Africa', 'Asia & Oceania': 'Asia',
  }
  const regions: GRegion[] = extinct.map(r => ({
    label: r.region,
    icon: r.region,
    groups: [{ label: '', items: shown(r.items.map(it => {
      const [pre, paren] = splitParen(it.name)
      curatedNames.add(norm(it.name))
      const title = stripFlagOf(pre)
      return { file: fp(it.file), title, detail: paren ? cap(paren) + '.' : 'A former state.', ...line(lines?.EXTINCT_LINES[title]) }
    })) }],
  }))
  const byBucket: Record<string, GRow[]> = {}
  historical.forEach(h => {
    if (curatedNames.has(norm(h.name))) return // already in the curated gallery — skip
    if (!h.flagUrl) return // no image (deleted from Commons)
    const bucket = histBucket[h.region] ?? 'Europe'
    const arr = byBucket[bucket] || (byBucket[bucket] = [])
    arr.push({ file: h.flagUrl, title: h.name, detail: `${h.era} — ${h.note}`, note: h.note, ...line(lines?.HISTORICAL_LINES[h.id]) })
  })
  regions.forEach(rg => {
    const extra = byBucket[rg.label]
    if (extra && extra.length) rg.groups.push({ label: 'Predecessor & former states', items: extra })
  })
  // The Codex's lists run A–Z (every row here has its flag).
  if (lines) for (const rg of regions) for (const g of rg.groups) g.items.sort((a, b) => titleKey(a.title).localeCompare(titleKey(b.title), 'en'))
  return regions
}

export function orgRegions(orgs: OrgRegion[]): GRegion[] {
  return orgs.map(r => ({
    label: r.region,
    groups: r.groups.map(g => ({
      label: g.label,
      items: shown(g.items.map(it => ({ file: fp(it.file), title: stripFlagOf(it.name), detail: g.label ? `${g.label} — ${r.region}` : r.region }))),
    })),
  }))
}
