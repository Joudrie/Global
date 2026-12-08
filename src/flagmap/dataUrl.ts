// Where Flag Map's files are served from. The first level (geo/countries.json)
// and the flags it shows are the app's own (public/flagmap/), so the opening
// globe loads from the site itself. Every deeper level, and the flags under
// flagmap/f/ that it shows, is on one of four GitHub Pages sites, one per
// region, so the app stays well under GitHub Pages' 1 GB per site and the map
// can keep growing: https://joudrie.github.io/globalio-map-<region>/flagmap/…
// (Joudrie/globalio-map-americas, -europe, -asia, -africa-oceania; written by
// scripts/flagmap/publish-regions.mjs). A level belongs to its country's
// region; a flag used in several regions is in each of them.
//
// In dev (vite with the data in public/flagmap/ or the region checkouts next
// to the repo: scripts/flagmap/regions.mjs → flagmapDataPlugin) and in a build
// made with FLAGMAP_DATA=local, everything is read from the app's own server.

export type MapRegion = "americas" | "europe" | "asia" | "africa-oceania"
export const MAP_REGIONS: MapRegion[] = ["americas", "europe", "asia", "africa-oceania"]

/** Every country and territory on the map's first level (ISO 3166-1 alpha-2, and
 *  the map's own x… codes for disputed places), by region. North, Central and
 *  South America and the Caribbean; Europe; Asia with the Middle East; Africa,
 *  Oceania and the Antarctic. scripts/flagmap.test.mjs checks that every
 *  country with a deeper level is here, and that the Codex's continents agree. */
const CODES: Record<MapRegion, string> = {
  americas: "ag ai ar aw bb bl bm bo bq br bs bz ca cl co cr cu cw dm do ec fk gd gf gl gp gs gt gy hn ht jm kn ky lc mf mq ms mx ni pa pe pm pr py sr sv sx tc tt us uy vc ve vg vi xi",
  europe: "ad al at ax ba be bg by ch cy cz de dk ee es fi fo fr gb gg gi gr hr hu ie im is it je li lt lu lv mc md me mk mt nl no pl pt ro rs ru se si sj sk sm ua va xd xk",
  asia: "ae af am az bd bh bn bt cn ge hk id il in io iq ir jo jp kg kh kp kr kw kz la lb lk mm mn mo mv my np om ph pk ps qa sa sg sy th tj tl tm tr tw uz vn xg xj xs ye",
  "africa-oceania": "ao aq as au bf bi bj bv bw cc cd cf cg ci ck cm cv cx dj dz eg eh er et fj fm ga gh gm gn gq gu gw hm ke ki km lr ls ly ma mg mh ml mp mr mu mw mz na nc ne nf ng nr nu nz pf pg pn pw re rw sb sc sd sh sl sn so ss st sz td tf tg tk tn to tv tz ug vu wf ws xb yt za zm zw",
}
const REGION_OF = new Map<string, MapRegion>(MAP_REGIONS.flatMap(r => CODES[r].split(" ").map(c => [c, r] as const)))

/** A country's region, by its code ("us", "IT"), or null if the map doesn't know it. */
export const regionOfCountry = (code: string): MapRegion | null => REGION_OF.get(code.toLowerCase()) ?? null

/** The country a level's file is for: "a1/us" → "us"; the US's counties and
 *  towns "c/25", "t/25017" → "us"; a country's own folder "ca/s/3520",
 *  "br/m/35", "jp/m/13" → its code; a region's "a2/IT-25", "a2/PH18" → "it",
 *  "ph". Null for the first level ("countries") and anything else. */
export function countryOfLevel(key: string): string | null {
  const [head, rest = ""] = key.split("/", 2)
  if (head === "a1") return /^[a-z]{2}$/.test(rest) ? rest : null
  if (head === "a2") return /^[A-Z]{2}(?=[-0-9])/.test(rest) ? rest.slice(0, 2).toLowerCase() : null
  if (head === "c" || head === "t") return "us"
  return /^[a-z]{2}$/.test(head) && key.includes("/") ? head : null
}

/** The region whose site serves a level, or null: the app's own (the first level). */
export const regionOfLevel = (key: string): MapRegion | null => {
  const c = countryOfLevel(key)
  return c ? regionOfCountry(c) : null
}

// import.meta.env is Vite's; scripts and tests (node) have none: there, the
// region sites, as in production.
const ENV = import.meta.env as Record<string, unknown> | undefined
const BASE = typeof ENV?.BASE_URL === "string" ? ENV.BASE_URL : "/"
/** Everything from the app's own server (dev, or a FLAGMAP_DATA=local build). */
export const MAP_DATA_LOCAL = ENV?.VITE_FLAGMAP_DATA === "local"
/** The region sites' address, "{region}" for the region: GitHub Pages' (a
 *  build with FLAGMAP_SITE=… can try another server, another origin, first). */
const SITE = typeof ENV?.VITE_FLAGMAP_SITE === "string" && ENV.VITE_FLAGMAP_SITE ? ENV.VITE_FLAGMAP_SITE : "https://joudrie.github.io/globalio-map-{region}/"

/** A region's GitHub Pages site. */
export const regionSite = (r: MapRegion) => SITE.replace("{region}", r)

/** Where a level's files are: the app's base for the first level (and every level when local), else its region's site. */
function siteOf(key: string, base: string): string {
  const r = MAP_DATA_LOCAL ? null : regionOfLevel(key)
  return r ? regionSite(r) : base
}

/** A level's TopoJSON ("a1/us" → …/flagmap/geo/a1/us.json). */
export const levelUrl = (key: string, base = BASE) => `${siteOf(key, base)}flagmap/geo/${key}.json`

/** A flag as a level's data gives it (relative to the site's base: "flagmap/f/….webp",
 *  or one of the app's own, "cf/….svg"), shown in the level `key`: Flag Map's own
 *  flags come from that level's site, the app's from the app. */
export const flagUrl = (flag: string, key: string, base = BASE) =>
  (flag.startsWith("flagmap/f/") ? siteOf(key, base) : base) + flag
