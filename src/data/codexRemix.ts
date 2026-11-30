// The heavy half of "Redesign this flag" (see src/utils/codexRemix.ts): a
// Codex flag's base back to its file, and the Wikimedia Commons file it came
// from, for Export's credits. Each kind of id reads only the map it needs,
// each its own chunk, loaded the first time a flag of that kind opens:
//   cf   HOSTED_FLAGS (Commons name → /cf/<16 hex>.<ext>): the hex is in the base
//   wm   LOCAL_FLAGS (Commons name → /flags/wm/<file>): a hash of <file>
//   ct   the city flags (cityFlags.ts): a hash of <cc>/<file>, with author and licence
import { CODEX_BASE, NO_REMIX, shortHash } from "../utils/codexRemix"

export interface RemixSource {
  /** The file to load. */
  url: string
  /** A raster file (PNG, JPEG, GIF, WebP): the flag is a picture, nothing to recolour. */
  picture: boolean
  /** Its Wikimedia Commons file, "Flag_of_Tirana.svg", when known. */
  file?: string
  /** That file's page on Commons (its author, source and licence). */
  commons?: string
  author?: string
  licence?: string
  licenceUrl?: string
}

const picture = (url: string) => !/\.svg$/i.test(url)
/** A Commons file's page, as the Codex links it. */
export const commonsPage = (file: string) =>
  "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file.replace(/ /g, "_")).replace(/%2C/g, ",").replace(/%28/g, "(").replace(/%29/g, ")")
const fromCommons = (url: string, file?: string): RemixSource =>
  ({ url, picture: picture(url), ...(file ? { file, commons: commonsPage(file) } : {}) })

// Built once each, the first time a flag of that kind is asked for.
let hosted: Map<string, RemixSource> | null = null
let local: Map<string, RemixSource> | null = null
let cities: Map<string, RemixSource> | null = null

async function hostedMap() {
  if (!hosted) {
    const { HOSTED_FLAGS } = await import("./hostedFlags")
    hosted = new Map()
    for (const [file, url] of Object.entries(HOSTED_FLAGS)) {
      const hex = /^\/cf\/([0-9a-f]{16})\./.exec(url)?.[1]
      if (hex && !hosted.has(hex)) hosted.set(hex, fromCommons(url, file))
    }
  }
  return hosted
}
async function localMap() {
  if (!local) {
    const { LOCAL_FLAGS } = await import("./localFlags")
    local = new Map()
    for (const [file, url] of Object.entries(LOCAL_FLAGS)) {
      const name = /^\/flags\/wm\/([^/]+)$/.exec(url)?.[1]
      const id = name && shortHash(name)
      // Several Commons names can share one copy: the first names it.
      if (id && !local.has(id)) local.set(id, fromCommons(url, file))
    }
  }
  return local
}
async function cityMap() {
  if (!cities) {
    const { EUROPE_CITY_FLAGS } = await import("./cityFlags")
    cities = new Map()
    for (const c of EUROPE_CITY_FLAGS) {
      const path = /^\/city-flags\/(.+)$/.exec(c.flagUrl)?.[1]
      if (!path) continue
      const file = decodeURIComponent(c.commons.replace(/^.*\/File:/, ""))
      cities.set(shortHash(path), {
        url: c.flagUrl, picture: picture(c.flagUrl), file, commons: c.commons,
        ...(c.author ? { author: c.author } : {}), licence: c.licence, ...(c.licenceUrl ? { licenceUrl: c.licenceUrl } : {}),
      })
    }
  }
  return cities
}

/** The file behind a Codex base (flag:cf-…, flag:wm-…, flag:ct-…), or null
 *  when it isn't one, or no flag has that id. */
export async function resolveRemix(base: string): Promise<RemixSource | null> {
  if (!CODEX_BASE.test(base)) return null
  const [kind, id] = [base.slice(5, 7), base.slice(8)]
  const map = kind === "cf" ? await hostedMap() : kind === "wm" ? await localMap() : await cityMap()
  const src = map.get(id)
  return src && !NO_REMIX.has(src.url) ? src : null
}
