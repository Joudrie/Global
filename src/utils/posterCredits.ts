// Poster Maker's image credits (utils/posterRender.ts): who made each flag
// picture on a poster and under which license, so the poster carries the
// credit a license asks for (CC BY and CC BY-SA: the author and the license).
// Public-domain and CC0 pictures need none.
//
// Where it comes from: the data's own credits where it has them (the world's
// city flags, the former US state flags, Counties & Towns' flags from Flag
// Map's level files), else the picture's Wikimedia Commons page, asked once
// per poster through the Commons API (50 files a request; CORS-open). A
// picture whose license can't be checked (no Commons file on record, or the
// API didn't answer) is counted, and the download screen says so.
import type { MegaFlag } from "../data/megaCodex"
import { HOSTED_FLAGS } from "../data/hostedFlags"
import { LOCAL_FLAGS } from "../data/localFlags"
import { WORLD_CITY_FLAGS } from "../data/cityFlags"
import { FORMER_STATE_FLAGS } from "../data/formerStateFlags"
import { POSTER_COUNTRY_FLAGS } from "../data/posterCountryFlags"

export interface PosterCredit {
  /** The flag's name as the poster shows it. */
  name: string
  author: string
  license: string
  /** The Commons file, when known. */
  file?: string
}
export interface CreditsResult {
  /** Pictures whose license asks for a credit. */
  credits: PosterCredit[]
  /** Names of flags whose license couldn't be checked. */
  unchecked: string[]
}

/** Licenses that ask for the author's name and the license (CC BY, CC BY-SA, GFDL, the Free Art License). */
export const needsCredit = (license: string) => /\b(CC[ -]BY|GFDL|FAL|Free Art|Attribution)/i.test(license) && !/\bCC0\b|public domain/i.test(license)

let reverse: Map<string, string> | null = null
/** Our image address → its Commons file, from the hosted and local copies. */
function commonsFileFor(url: string): string | null {
  if (!reverse) {
    reverse = new Map()
    for (const [file, path] of Object.entries(HOSTED_FLAGS)) reverse.set(path, file)
    for (const [file, path] of Object.entries(LOCAL_FLAGS)) if (path.startsWith("/")) reverse.set(path, file)
    for (const [file, path] of Object.values(POSTER_COUNTRY_FLAGS)) reverse.set(path, file)
  }
  // The address may carry the site's base ("/Global/cf/…").
  const path = /\/(cf|flags)\/.*$/.exec(url)?.[0]
  if (path && reverse.has(path)) return reverse.get(path)!
  const m = /\/Special:FilePath\/([^?#]+)/.exec(url) ?? /upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/.exec(url)
  if (m) { try { return decodeURIComponent(m[1]).replace(/ /g, "_") } catch { return m[1] } }
  return null
}

/** Text from the Commons page's HTML author field. */
function plain(html: string): string {
  const s = html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#0?39;/g, "’").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
  return s.length > 80 ? `${s.slice(0, 79).trimEnd()}…` : s
}

const API = "https://commons.wikimedia.org/w/api.php"
interface Meta { license: string; author: string; attribution: boolean }
/** License and author of Commons files, 50 a request. Files it didn't hear about are left out. */
async function commonsMeta(files: string[], signal?: AbortSignal): Promise<Map<string, Meta>> {
  const out = new Map<string, Meta>()
  for (let i = 0; i < files.length; i += 50) {
    const batch = files.slice(i, i + 50)
    const q = new URLSearchParams({
      action: "query", format: "json", formatversion: "2", origin: "*", redirects: "1",
      prop: "imageinfo", iiprop: "extmetadata", iiextmetadatafilter: "LicenseShortName|Artist|AttributionRequired|Copyrighted",
      titles: batch.map(f => `File:${f}`).join("|"),
    })
    const res = await fetch(`${API}?${q}`, { signal })
    if (!res.ok) continue
    const json = await res.json() as {
      query?: {
        normalized?: { from: string; to: string }[]; redirects?: { from: string; to: string }[]
        pages?: { title: string; missing?: boolean; imageinfo?: { extmetadata?: Record<string, { value: string }> }[] }[]
      }
    }
    // Back from the page's title to the file asked for.
    const asked = new Map<string, string>()
    for (const f of batch) asked.set(`File:${f}`, f)
    for (const n of json.query?.normalized ?? []) if (asked.has(n.from)) asked.set(n.to, asked.get(n.from)!)
    for (const r of json.query?.redirects ?? []) if (asked.has(r.from)) asked.set(r.to, asked.get(r.from)!)
    for (const p of json.query?.pages ?? []) {
      const file = asked.get(p.title)
      const m = p.imageinfo?.[0]?.extmetadata
      if (!file || !m) continue
      const license = (m.LicenseShortName?.value ?? "").trim()
      out.set(file, {
        license: plain(license),
        author: plain(m.Artist?.value ?? ""),
        attribution: m.AttributionRequired?.value === "true" || needsCredit(license),
      })
    }
  }
  return out
}

/** Flag Map's credit for a town flag: [Commons page, license, author] from its level's file. */
async function townCredits(flags: { key: string; name: string }[]): Promise<Map<string, { license: string; author: string; file: string }>> {
  const out = new Map<string, { license: string; author: string; file: string }>()
  if (!flags.length) return out
  const { loadLevel } = await import("../flagmap/codexIndex")
  const byLevel = new Map<string, string[]>()
  for (const f of flags) {
    const [, level, id] = /^town:(.+):([^:]+)$/.exec(f.key) ?? []
    if (!level) continue
    byLevel.set(level, [...(byLevel.get(level) ?? []), id])
  }
  // A few levels at a time: each is one file.
  const levels = [...byLevel.keys()]
  for (let i = 0; i < levels.length; i += 4) {
    await Promise.all(levels.slice(i, i + 4).map(async level => {
      try {
        const places = await loadLevel(level)
        for (const p of places) {
          if (!byLevel.get(level)!.includes(p.id) || !p.credit) continue
          const [page, license = "", author = ""] = p.credit
          out.set(`town:${level}:${p.id}`, { license, author, file: page.replace(/^.*\/File:/, "") })
        }
      } catch { /* left unchecked */ }
    }))
  }
  return out
}

/**
 * The credits for a poster's flags (`name`: each flag's name as shown;
 * `url`: the picture the poster draws). Never throws: what it can't check
 * is listed in `unchecked`.
 */
export async function posterCredits(flags: { flag: MegaFlag; name: string; url: string }[], signal?: AbortSignal): Promise<CreditsResult> {
  const credits: PosterCredit[] = []
  const unchecked: string[] = []
  const cities = new Map(WORLD_CITY_FLAGS.map(c => [`wcity:${c.id}`, c]))
  const states = new Map(FORMER_STATE_FLAGS.map(x => [`fsf:${x.id}`, x]))
  const towns = await townCredits(flags.filter(f => f.flag.kind === "town" && f.flag.key).map(f => ({ key: f.flag.key!, name: f.name }))).catch(() => new Map())
  const ask: { name: string; file: string }[] = []
  for (const { flag, name, url } of flags) {
    const key = flag.key ?? ""
    const own = cities.get(key) ?? states.get(key)
    if (own) {
      if (needsCredit(own.licence)) credits.push({ name, author: own.author || "", license: own.licence })
      continue
    }
    const town = towns.get(key)
    if (town) {
      if (needsCredit(town.license)) credits.push({ name, author: town.author, license: town.license, file: town.file })
      continue
    }
    const file = commonsFileFor(url)
    if (file) ask.push({ name, file })
    else unchecked.push(name)
  }
  let meta = new Map<string, Meta>()
  if (ask.length) {
    try { meta = await commonsMeta([...new Set(ask.map(a => a.file))], signal) } catch { /* offline, or Commons is busy */ }
  }
  for (const { name, file } of ask) {
    const m = meta.get(file)
    if (!m) { unchecked.push(name); continue }
    if (m.attribution) credits.push({ name, author: m.author || "Wikimedia Commons", license: m.license || "see Wikimedia Commons", file })
  }
  return { credits, unchecked }
}

/** The credits as one line of text for the poster: "Name: author, license; …". */
export function creditsLine(credits: PosterCredit[], lead: string): string {
  if (!credits.length) return ""
  return `${lead} ${credits.map(c => `${c.name}: ${c.author}, ${c.license}`).join("; ")}.`
}
