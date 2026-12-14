// Daily Dig (test site only: src/features.ts → DAILY_DIG_TEST): five
// questions a day; the rarer a right answer, the deeper the drill goes,
// through the crust and mantle towards the Earth's core. The view then pulls
// back to a cut-open Earth with the player's shaft beside others'.
//
// mountDig() builds the whole game inside one element (DailyDigScreen.tsx
// mounts it) and returns a function that takes it down. It's imperative on
// purpose: one canvas drawn every frame, with a few panels over it.
//
// The questions: bank.json, made from the Codex's data (countries, regions
// and states, vanished states, territories, separatist flags) with each
// answer's points (10 for what everyone says, up to 100 for what almost
// nobody does). The colour questions use flags checked one by one by hand.
// Texts: text.ts. Five a day: two flag questions, one open to any flag, one
// geography or trivia question and one from a Codex section, in turn.
//
// Until real players answer, the points are estimates and today's average,
// the spread and the leaderboard are samples, and say so.
import { t, msg, num, locale } from "../i18n"
import { countryName, typedSpellings } from "../i18n/places"
import { QUESTIONS } from "./text"

export type Bank = {
  qs: Q[]
  ent: Record<string, [string, string[], string, string]>
  countries: Record<string, string>
}
type Q = { k: string; kind: string; s: Record<string, number>; pools: string[]; grey?: string[]; n?: Record<string, string>; near?: Record<string, string>; src: string[]; q?: string; h?: string }
type Ans = { c: string | null; p: number; miss?: boolean }

export type DigOptions = {
  bank: Bank
  /** The player's name for the greeting and the leaderboard, if they have one. */
  name: string | null
  /** The picture's id: a country code, a Codex id (h:, s:, t:, x:) or "custom". */
  pic: string
  /** A picture the player chose from their own files (a data: URL). */
  custom: string | null
  savePic: (id: string, custom: string | null) => void
  /** Saved answers for today, if any. */
  saved: { day: string; ans: Ans[] } | null
  save: (day: string, ans: Ans[]) => void
  onBack: () => void
  onFinish: () => void
  /** Opens a Codex section (sideMenu.ts's ids). */
  onCodex: (section: string) => void
  /** "x" is a perfect answer (test site and dev only). */
  cheat: boolean
}

export const DIG_KEY = "globalio_dailydig_v1"
export const DIG_PIC_KEY = "globalio_dailydig_pic"

// ── Words ───────────────────────────────────────────────────────────────────

const LAYER_NAMES: Record<string, string> = {
  Topsoil: msg("Topsoil"), Clay: msg("Clay"), Sandstone: msg("Sandstone"), Bedrock: msg("Bedrock"),
  Mantle: msg("Mantle"), "Outer core": msg("Outer core"), "Inner core": msg("Inner core"),
}
const REACHED: Record<string, string> = {
  Topsoil: msg("You reached the crust (topsoil)."), Clay: msg("You reached the crust (clay)."),
  Sandstone: msg("You reached the crust (sandstone)."), Bedrock: msg("You reached the crust (bedrock)."),
  Mantle: msg("You reached the mantle."), "Outer core": msg("You reached the outer core."), "Inner core": msg("You reached the inner core."),
}
const PCT: Record<number, string> = {
  0: "", 10: msg("about 35% of players"), 25: msg("about 14% of players"), 50: msg("about 6% of players"),
  75: msg("about 2% of players"), 100: msg("under 1% of players"),
}
const TIER: Record<number, string> = {
  0: msg("No dig"), 10: msg("Everyone said that"), 25: msg("A bit deeper"), 50: msg("Deep cut"), 75: msg("Rare find"), 100: msg("Almost nobody!"),
}
const TCOL: Record<number, string> = { 0: "#5a4a3e", 10: "#a0866a", 25: "#cdb38c", 50: "#e07c2c", 75: "#ffb347", 100: "#ffe08a" }
const SAY: Record<number, string[]> = {
  10: [msg("Classic. Half the world said that."), msg("Safe pick! Barely a scratch.")],
  25: [msg("Okay, we’re moving!"), msg("Through the clay!")],
  50: [msg("Ooh, deep cut."), msg("Now we’re digging.")],
  75: [msg("Whoa. Hardly anyone said that."), msg("Rare find!")],
  100: [msg("WHAT. Nobody said that!"), msg("Straight through the rock!")],
}
const PH: Record<string, string> = {
  country: msg("Type a country…"), open: msg("Type any flag’s name…"), vanished: msg("Type a lost state or empire…"),
  territory: msg("Type a territory…"), usstate: msg("Type a US state…"), jppref: msg("Type a prefecture…"), region: msg("Type a state or region…"),
}
/** The answer pools, as the line under the question names them. */
const POOL_NAMES: Record<string, string> = {
  countries: msg("Countries"), regions: msg("Regions & states"), vanished: msg("Vanished states"),
  territories: msg("Territories"), separatist: msg("Separatist flags"), us: msg("US states"), jp: msg("Prefectures"),
}
/** The Codex sections answers came from: their names and where they open. */
const SOURCES: Record<string, [string, string]> = {
  countries: [msg("Country flags"), "countries"],
  regions: [msg("Regions & states"), "countries"],
  vanished: [msg("Extinct & Former States"), "extinct"],
  territories: [msg("Territories"), "countries"],
  us: [msg("US states"), "countries"],
  jp: [msg("Japan’s prefectures"), "countries"],
  separatist: [msg("Separatist & Autonomous"), "separatist"],
}
type Find = { k: string; found: string; chip: string; y: number; sd: number; got: boolean }
const FINDS: Record<string, [string, string]> = {
  coin: [msg("Found an old coin!"), msg("Old coin")],
  ammo: [msg("Found an ammonite!"), msg("Ammonite")],
  fish: [msg("Found a fossil fish!"), msg("Fossil fish")],
  meteor: [msg("Found a meteorite!"), msg("Meteorite")],
  chest: [msg("Found a buried chest!"), msg("Buried chest")],
  tusk: [msg("Found a mammoth tusk!"), msg("Mammoth tusk")],
  trex: [msg("Found a T. rex skull!"), msg("T. rex skull")],
  geode: [msg("Found a crystal geode!"), msg("Crystal geode")],
  diamond: [msg("Found a diamond!"), msg("Rough diamond")],
}
const WRONG_KIND: Record<string, string> = {
  vanished: msg("{name} is still on the map! Name one that’s gone."),
  territory: msg("{name} is a country in its own right. Name a place that belongs to one."),
  usstate: msg("That’s a whole country! Name a US state."),
  jppref: msg("That’s a whole country! Name a prefecture."),
  region: msg("{name} is a whole country! Name a region inside one."),
}

// Sample players, until real players' results are kept (said so wherever they show).
const FRIENDS = [{ n: "Maya", cc: "h:hawaii", pts: 330, a: -128 }, { n: "Leo", cc: "DE", pts: 440, a: -52 }, { n: "Ana", cc: "x:catalonia-senyera", pts: 180, a: -158 }]
const PEOPLE = ["Maya", "Leo", "Ana", "Kofi", "Priya", "Tomás", "Yuki", "Sven", "Amara", "Mateo", "Chloé", "Hamid", "Ingrid", "Ravi", "Lucía", "Oskar", "Zainab", "Finn", "Mei", "Diego"]
const AVAS = ["h:hawaii", "DE", "x:catalonia-senyera", "GH", "IN", "s:mx-yuc", "JP", "SE", "NG", "AR", "FR", "IR", "NO", "s:us-wy", "ES", "PL", "x:somaliland", "IE", "s:jp-13", "h:gran-colombia"]

// ── Pure helpers (tested: scripts/dailydig.test.mjs) ────────────────────────

export const mk = (seed: number) => () => {
  seed |= 0; seed = seed + 0x6D2B79F5 | 0
  let x = Math.imul(seed ^ seed >>> 15, 1 | seed)
  x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x
  return ((x ^ x >>> 14) >>> 0) / 4294967296
}
/** Today's date where the player is: "2026-12-14". */
export const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
export const seedOf = (day: string) => [...day].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0
/** Daily Dig #1 was 2026-12-01. */
export const digNumber = (d: Date) => Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(2026, 11, 1).getTime()) / 864e5) + 1

/** The day's five questions: two flag ones, one open to any flag, one
 *  geography or trivia, and one from a Codex section (in turn, never first
 *  or second). `other` picks another day's set. */
export function pickQuestions(bank: Q[], seed: number, digNo: number, other = 0): Q[] {
  const r = mk(seed + other * 7919)
  const sh = <T,>(a: T[]) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
  const by = (k: string) => sh(bank.filter(q => q.kind === k))
  const flag = by("flag"), open = by("open"), geo = sh(bank.filter(q => q.kind === "geo" || q.kind === "trivia"))
  const cxAll = bank.filter(q => q.kind === "codex"), cx = cxAll[((digNo + other) % cxAll.length + cxAll.length) % cxAll.length]
  const qs = sh([flag[0], flag[1], open[0], geo[0], cx])
  const ci = qs.indexOf(cx)
  if (ci < 2) { qs.splice(ci, 1); qs.splice(2 + (r() * 3 | 0), 0, cx) }
  return qs
}

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’'`.,()\-]/g, " ").replace(/&/g, " and ").replace(/\s+/g, " ").trim().replace(/^the /, "")

const ALIASES: Record<string, string> = {
  uk: "GB", britain: "GB", "great britain": "GB", england: "GB", usa: "US", us: "US", america: "US", "united states of america": "US",
  uae: "AE", "united arab emirates": "AE", emirates: "AE", drc: "CD", "democratic republic of the congo": "CD", "dr congo": "CD",
  "congo kinshasa": "CD", "congo brazzaville": "CG", congo: "CG", "ivory coast": "CI", "cote divoire": "CI", "east timor": "TL",
  czechia: "CZ", burma: "MM", holland: "NL", turkiye: "TR", swaziland: "SZ", "cabo verde": "CV", macedonia: "MK", korea: "KR",
  "republic of korea": "KR", vatican: "VA", "holy see": "VA", png: "PG", car: "CF", "the gambia": "GM", bosnia: "BA", "st lucia": "LC",
  "st kitts and nevis": "KN", "saint kitts": "KN", "st vincent": "VC", "sao tome": "ST", nz: "NZ", "new zealand": "NZ", swiss: "CH",
}

const editDistance = (a: string, b: string) => {
  const m = a.length, n = b.length
  let p = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    const q = [i]
    for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    p = q
  }
  return p[n]
}

/** What a player may type, per answer pool: typed key → ids. */
export function buildPools(bank: Bank, localName: (code: string, english: string) => string = (_c, e) => e, spellings: (n: string) => string[] = n => [n]) {
  const PK: Record<string, Record<string, string[]>> = { countries: {} }
  const add = (pool: string, key: string, id: string) => {
    if (!key) return
    const m = PK[pool] ??= {}
    const l = m[key] ??= []
    if (!l.includes(id)) l.push(id)
  }
  for (const [code, english] of Object.entries(bank.countries)) {
    add("countries", norm(english), code)
    for (const s of spellings(localName(code, english))) add("countries", norm(s), code)
  }
  for (const [k, code] of Object.entries(ALIASES)) if (!PK.countries[k]) add("countries", k, code)
  const poolOf = (id: string) => id[0] === "h" ? ["vanished"] : id[0] === "t" ? ["territories"] : id[0] === "x" ? ["separatist"]
    : id.startsWith("s:us") ? ["regions", "us"] : id.startsWith("s:jp") ? ["regions", "jp"] : ["regions"]
  for (const [id, [, al]] of Object.entries(bank.ent)) for (const p of poolOf(id)) for (const a of al) add(p, a, id)
  return PK
}

/** A typed answer: {c: ids} when it names something, {s: ids} for a near
 *  spelling to offer, or null. Only the question's pools (and countries). */
export function lookup(v: string, dict: Record<string, string[]>): { c?: string[]; s?: string[] } | null {
  const k = norm(v)
  if (!k) return null
  if (dict[k]) return { c: dict[k] }
  let best = "", bd = 99
  for (const key in dict) {
    if (Math.abs(key.length - k.length) > 3) continue
    const d = editDistance(k, key)
    if (d < bd) { bd = d; best = key }
  }
  const lim = k.length <= 4 ? 1 : k.length <= 9 ? 2 : 3
  if (bd <= lim) return { s: dict[best] }
  const pre = Object.keys(dict).filter(x => k.length >= 4 && x.startsWith(k))
  if (pre.length && new Set(pre.map(x => dict[x])).size === 1) return { s: dict[pre[0]] }
  return null
}

/** Of the things a typed name could be, the one that scores best. */
export function choose(ids: string[], q: Q, isCountry: (c: string) => boolean): string {
  const f = ids.filter(i => q.s[i])
  if (f.length) return f.sort((a, b) => q.s[b] - q.s[a])[0]
  return ids.find(i => q.grey?.includes(i)) ?? ids.find(isCountry) ?? ids[0]
}

// ── The world ───────────────────────────────────────────────────────────────

const INK = "#2b1d14", BONE = "#ecdfc4", BONE2 = "#b8a582"
const CRUST = 1320, MANT = 2310, OUTER = 2970, CORE = 3300, BOT = 3540, TOP = 40, KM = 6371, PX = CORE / 500, R = 30
const LAY = [
  { y: 0, a: [92, 64, 42], b: [70, 48, 32], n: "Topsoil" },
  { y: 48, a: [154, 106, 66], b: [132, 90, 56], n: "Clay" },
  { y: 290, a: [178, 136, 90], b: [152, 112, 74], n: "Sandstone" },
  { y: 730, a: [108, 98, 94], b: [78, 70, 68], n: "Bedrock" },
  { y: CRUST, a: [104, 30, 30], b: [146, 40, 26], n: "Mantle" },
  { y: MANT, a: [208, 96, 30], b: [236, 138, 42], n: "Outer core" },
  { y: OUTER, a: [250, 182, 68], b: [255, 226, 140], n: "Inner core" },
]
export const kmAt = (y: number) => {
  y = Math.max(0, y)
  if (y <= CRUST) return y / CRUST * 35
  if (y <= MANT) return 35 + (y - CRUST) / (MANT - CRUST) * 2855
  if (y <= OUTER) return 2890 + (y - MANT) / (OUTER - MANT) * 2260
  return Math.min(KM, 5150 + (y - OUTER) / (CORE - OUTER) * 1221)
}
/** Points → the depth they reach (500 is the centre). */
export const kmForPoints = (pts: number) => kmAt(pts * PX)
const layerAt = (y: number) => { let n = LAY[0].n; for (const l of LAY) if (y >= l.y) n = l.n; return n }
const fmtKm = (k: number) => k < 10 && k > 0 ? k.toLocaleString(locale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : num(Math.round(k))

const CSS = `
.dig{--grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .1 0 0 0 0 .06 0 0 0 0 .03 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");position:relative;height:100%;width:100%;max-width:480px;margin:0 auto;overflow:clip;background:#1c120d;color:#f5e8d2;font:16px/1.45 'Rethink Sans',system-ui,sans-serif;color-scheme:dark}
.dig *{box-sizing:border-box;min-width:0}
.dig canvas.dg-c{position:absolute;inset:0;width:100%;height:100%;display:block}
.dig .dg-hud{position:absolute;top:max(10px,env(safe-area-inset-top));left:10px;right:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:8px;pointer-events:none;transition:opacity .4s}
.dig .dg-left{display:flex;gap:8px;align-items:flex-start}
.dig .dg-backb{pointer-events:auto;width:44px;height:44px;padding:0;border-radius:50%;display:grid;place-items:center;font-size:20px;background:#fbf1de;color:#2b1d14;box-shadow:2px 3px 0 rgba(20,12,8,.35)}
.dig .tag{background:#fbf1de;color:#2b1d14;border:2px solid #2b1d14;border-radius:10px 13px 9px 12px;padding:5px 11px 6px;box-shadow:2px 3px 0 rgba(20,12,8,.35);transition:background .4s,color .4s}
.dig .dg-kmTag{transform:rotate(-1.4deg)}.dig .dg-ptsTag{transform:rotate(1.6deg);font-weight:800;font-size:17px;margin-top:4px;white-space:nowrap}
.dig .dg-hud.under .tag{background:#2a1b12 var(--grain);color:#fbf1de;border-color:#0d0805}
.dig .dg-km{font-size:28px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}
.dig .dg-lay{font-size:13px;font-weight:700;opacity:.75;margin-top:3px}
.dig .dg-bub{position:absolute;max-width:min(168px,calc(50% - 44px));background:#fbf1de;color:#2b1d14;font:500 15px/1.25 'Shantell Sans',cursive;padding:8px 12px;border:2px solid #2b1d14;border-radius:16px;box-shadow:3px 3px 0 rgba(20,12,8,.35);pointer-events:none;transition:opacity .25s;white-space:pre-line}
.dig .dg-bub::after{content:'';position:absolute;left:-7px;bottom:12px;width:11px;height:11px;background:#fbf1de;border-left:2px solid #2b1d14;border-bottom:2px solid #2b1d14;transform:rotate(45deg)}
.dig .dg-bub small{display:block;font-size:13px;opacity:.75;margin-top:3px}
.dig .dg-pop{position:absolute;background:#2b1d14 var(--grain);color:#ffd36b;border:2px solid #ffd36b;border-radius:11px 9px 12px 10px;padding:6px 11px 7px;font:700 23px/1 'Shantell Sans',cursive;pointer-events:none;opacity:0;transform:rotate(-6deg);box-shadow:3px 3px 0 rgba(0,0,0,.4);text-align:center;max-width:250px}
.dig .dg-pop small{display:block;font:500 13px/1.2 'Rethink Sans',sans-serif;color:#fbf1de;margin-top:4px}
.dig .dg-pop.go{animation:dgpop 2.4s ease-out forwards}
@keyframes dgpop{0%{opacity:0;translate:0 12px;scale:.8}10%{opacity:1;translate:0 0;scale:1.05}16%{scale:1}80%{opacity:1}100%{opacity:0;translate:0 -16px}}
.dig .dg-toast{position:absolute;left:50%;top:92px;translate:-50% 0;background:#ffd36b;color:#2b1d14;border:2px solid #2b1d14;border-radius:12px;padding:7px 13px;font:700 16px/1.2 'Shantell Sans',cursive;box-shadow:3px 3px 0 rgba(0,0,0,.35);opacity:0;pointer-events:none;white-space:nowrap}
.dig .dg-toast.go{animation:dgtoast 2.6s ease-out forwards}
@keyframes dgtoast{0%{opacity:0;translate:-50% -10px}10%{opacity:1;translate:-50% 0}82%{opacity:1}100%{opacity:0}}
.dig .panel{position:absolute;left:0;right:0;bottom:0;padding:24px 18px max(18px,env(safe-area-inset-bottom));background:#2a1b12 var(--grain);transition:transform .45s cubic-bezier(.3,1.25,.5,1)}
.dig .panel .edge{position:absolute;left:0;top:-13px;width:100%;height:14px;display:block}
.dig .panel.hide{transform:translateY(112%)}
.dig .panel.tuck{transform:translateY(calc(100% - 54px))}
.dig .dg-qn{display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;color:#d9c3a0}
.dig .dg-dots{display:flex;gap:6px}
.dig .dg-dots i{width:13px;height:13px;border-radius:50% 45% 55% 50%;border:2px solid #d9c3a0;display:block}
.dig .dg-fuel{display:flex;align-items:center;gap:8px;margin:8px 0 0}.dig .dg-fbar{flex:1;height:10px;border:2px solid #0d0805;border-radius:6px 5px 7px 5px;background:#1c120d;overflow:hidden}.dig .dg-fbar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#c9762a,#ffd36b);transform-origin:left;transition:background .3s}.dig .dg-tm{font:800 14px 'Rethink Sans',sans-serif;color:#d9c3a0;min-width:30px;text-align:right}.dig .dg-fuel.low .dg-fbar i{background:#e0482a}.dig .dg-fuel.low .dg-tm{color:#ff8a5c;animation:dgtick 1s steps(2) infinite}@keyframes dgtick{50%{opacity:.45}}
.dig .dg-q{font:700 23px/1.15 'Shantell Sans',cursive;margin:12px 0 6px;color:#fbf1de}
.dig .dg-h{font-size:15px;color:#d9c3a0;margin:0 0 12px}
.dig .dg-pool{font-size:12px;color:#a8916f;margin:-8px 0 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dig form{display:flex;gap:10px}
.dig input{flex:1;height:52px;border:2px solid #0d0805;border-radius:12px;background:#f5e8d2;color:#2b1d14;font:500 17px 'Rethink Sans',sans-serif;padding:0 14px;outline:none}
.dig input:focus-visible{box-shadow:0 0 0 3px #ffb347}
.dig button{height:48px;padding:0 20px;border:2px solid #0d0805;border-radius:12px;background:#e0682a;color:#1d120b;font:800 17px 'Rethink Sans',sans-serif;box-shadow:0 4px 0 #0d0805;cursor:pointer}
.dig form button{height:52px}
.dig button:active{transform:translateY(3px);box-shadow:0 1px 0 #0d0805}
.dig button:focus-visible{outline:3px solid #ffb347;outline-offset:2px}
.dig button:disabled{opacity:.55}
.dig button.alt{background:#f5e8d2}
.dig button.link{background:none;border:0;box-shadow:none;color:#a8916f;font-weight:500;font-size:14px;text-decoration:underline;padding:0 4px;height:44px}
.dig .dg-sug{display:none;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;font-weight:700;color:#ffd36b}
.dig .dg-sug.on{display:flex}.dig .dg-sug span{flex:1 1 100%}.dig .dg-sug button{height:44px;font-size:15px;padding:0 16px}
.dig .dg-note{font-size:13px;color:#a8916f;margin:10px 0 0}
.dig .dg-note .link{height:auto;font-size:13px;padding:0;color:#ffd36b}
.dig .dg-res{max-height:56%;overflow-y:auto;overscroll-behavior:contain}
.dig .dg-res h2{font:700 25px/1.1 'Shantell Sans',cursive;margin:0;color:#fbf1de}
.dig .dg-res h3{font:700 20px 'Shantell Sans',cursive;color:#fbf1de;margin:0 0 6px}
.dig .dg-sub{margin:4px 0 10px;color:#d9c3a0}
.dig .dg-badge{display:inline-block;background:#ffd36b;color:#2b1d14;border:2px solid #0d0805;border-radius:12px 10px 13px 9px;padding:4px 12px 5px;font:700 17px 'Shantell Sans',cursive;transform:rotate(-2deg);box-shadow:0 0 22px rgba(255,200,90,.55),3px 3px 0 #0d0805;margin:0 0 12px}
.dig [hidden]{display:none!important}
.dig .dg-cmp{display:flex;gap:10px;margin:2px 0 10px}.dig .dg-cmp div{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(217,195,160,.22);border-radius:12px 10px 13px 11px;padding:8px 10px}.dig .dg-cmp b{display:block;font:800 22px 'Rethink Sans',sans-serif;color:#fbf1de}.dig .dg-cmp div:first-child b{color:#ffd36b}.dig .dg-cmp span{font-size:13px;color:#a8916f}
.dig .dg-hist{display:flex;align-items:flex-end;gap:3px;height:64px;margin:4px 0}.dig .dg-hist i{flex:1;background:#6b4f3a;border-radius:3px 3px 0 0;min-height:3px}.dig .dg-hist i.me{background:#ffd36b;box-shadow:0 0 12px rgba(255,211,107,.5)}.dig .dg-hist i.avg{background:#a8916f}
.dig .dg-pctl{font-size:14px;color:#d9c3a0;margin:4px 0 12px}.dig .dg-pctl b{color:#ffd36b}.dig .dg-pctl span{color:#a8916f}
.dig .btns{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.dig .btns.two button{flex:1}
.dig .dg-next{flex:1;font-weight:700;color:#d9c3a0;text-align:right}
.dig .dg-rows{display:grid;margin-bottom:10px}
.dig .dg-rows .r{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px dashed rgba(217,195,160,.25)}
.dig .dg-rows img{width:34px;height:23px;object-fit:cover;border-radius:3px;box-shadow:0 0 0 1.5px #0d0805;background:#555}
.dig .dg-rows b{display:block;font-weight:700;line-height:1.2}.dig .dg-rows span{display:block;font-size:13px;color:#d9c3a0;line-height:1.3}.dig .dg-rows em{font-style:normal;font-weight:800;color:#ffd36b;text-align:right}.dig .dg-rows em small{display:block;font:500 11px 'Rethink Sans',sans-serif;color:#a8916f}
.dig .dg-finds{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.dig .dg-finds b{width:100%;font-size:14px;color:#d9c3a0}
.dig .dg-finds span{font:700 14px 'Shantell Sans',cursive;background:#ffd36b;color:#2b1d14;border:2px solid #0d0805;border-radius:9px;padding:2px 9px}
.dig .dg-src{margin:2px 0 12px;font-size:14px;color:#d9c3a0}.dig .dg-src b{display:block;font:700 16px 'Shantell Sans',cursive;color:#fbf1de;margin-bottom:6px}.dig .dg-src button{height:auto;min-height:36px;margin:0 6px 6px 0;padding:0 12px;border-radius:10px 12px 9px 11px;background:#3a271a;color:#ffd36b;font-size:15px;font-weight:700;box-shadow:0 3px 0 #0d0805}
.dig .sheet{position:absolute;inset:0;background:rgba(10,6,4,.86);display:none;align-items:flex-end;justify-content:center;z-index:9}.dig .sheet.on{display:flex}
.dig .sheet .box{width:100%;max-height:86%;overflow:auto;background:#2a1b12 var(--grain);border-top:2px solid #0d0805;border-radius:18px 18px 0 0;padding:18px 16px 20px;display:flex;flex-direction:column;gap:10px}
.dig .sheet h3{margin:0;font:700 24px 'Shantell Sans',cursive;color:#fbf1de}.dig .fine{margin:0;font-size:13px;color:#a8916f}
.dig .tabs{display:flex;gap:6px}.dig .tabs button{flex:1;height:40px;font-size:15px;background:#3a271a;color:#d9c3a0;box-shadow:0 3px 0 #0d0805}.dig .tabs button[aria-selected=true]{background:#ffd36b;color:#2b1d14}
.dig .dg-lbL{list-style:none;margin:0;padding:0}.dig .dg-lbL li{display:grid;grid-template-columns:28px 34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 4px;border-bottom:1px dashed rgba(217,195,160,.25);color:#fbf1de}.dig .dg-lbL li.me{background:rgba(255,211,107,.12);border-radius:10px}.dig .dg-lbL .n{font-weight:800;color:#a8916f;text-align:right}.dig .dg-lbL img,.dig .dg-pkL img{width:34px;height:24px;object-fit:cover;border:2px solid #0d0805;border-radius:5px;background:#4e7690}.dig .dg-lbL b{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}.dig .dg-lbL span{font-size:12px;color:#a8916f;display:block}.dig .dg-lbL em{font-style:normal;font-weight:800;color:#ffd36b}.dig .dg-lbL li.gap{display:block;text-align:center;color:#a8916f;border:0}
.dig .dg-pkQ{height:46px;flex:none}.dig .dg-pkL{display:grid;gap:2px;max-height:240px;overflow:auto}.dig .dg-pkL button{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;align-items:center;text-align:left;height:auto;min-height:44px;padding:4px 8px;background:none;border:0;box-shadow:none;color:#fbf1de;font:600 15px 'Rethink Sans',sans-serif}.dig .dg-pkL button span{font-size:12px;color:#a8916f;display:block;font-weight:500}.dig .dg-pkL button[aria-pressed=true]{background:rgba(255,211,107,.15);border-radius:10px}
.dig .up{position:relative;display:flex;align-items:center;justify-content:center;min-height:46px;border:2px dashed #a8916f;border-radius:12px;color:#ffd36b;font-weight:700;cursor:pointer}.dig .up input{position:absolute;opacity:0;width:1px;height:1px}
.dig .dg-card{position:absolute;inset:0;background:rgba(10,6,4,.92);display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;z-index:9}
.dig .dg-card.on{display:flex}
.dig .dg-card img{max-width:100%;max-height:68%;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.6)}
.dig .dg-card p{margin:0;color:#d9c3a0;text-align:center}
.dig .sr{position:absolute;left:-9999px}
@media (prefers-reduced-motion:reduce){.dig .dg-pop.go,.dig .dg-toast.go{animation-duration:1.6s}.dig .panel{transition:none}}
`

const FONTS = "https://fonts.googleapis.com/css2?family=Rethink+Sans:wght@500;600;700;800&family=Shantell+Sans:wght@500;700&display=swap"

export function mountDig(root: HTMLElement, o: DigOptions): () => void {
  const { bank } = o
  const NAMES = bank.countries, ENT = bank.ent
  const BASE = import.meta.env.BASE_URL
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  const coarse = matchMedia("(pointer:coarse)").matches
  const offs: (() => void)[] = []
  const on = (el: EventTarget, ev: string, fn: (e: any) => void) => { el.addEventListener(ev, fn); offs.push(() => el.removeEventListener(ev, fn)) }

  if (!document.querySelector(`link[href="${FONTS}"]`)) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS; document.head.append(l)
  }

  const now = new Date(), DAY = dayOf(now), SEED = seedOf(DAY), DIGNO = digNumber(now)
  const ME = { name: o.name, cc: o.pic }
  const URLS: Record<string, string> = {}
  if (o.custom) URLS.custom = o.custom

  // ── The page ──
  const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)
  root.classList.add("dig")
  root.innerHTML = `<style>${CSS}</style>
  <canvas class="dg-c" role="img" aria-label="${esc(t("A drill digging through layers of earth towards the centre"))}"></canvas>
  <div class="dg-hud"><div class="dg-left"><button type="button" class="dg-backb" aria-label="${esc(t("Back"))}">←</button><div class="tag dg-kmTag"><div class="dg-km">0 km</div><div class="dg-lay"></div></div></div><div class="tag dg-ptsTag"></div></div>
  <div class="dg-toast" role="status"></div>
  <div class="dg-bub" role="status"></div>
  <div class="dg-pop" aria-hidden="true"></div>
  <div class="panel dg-ask">
    <svg class="edge" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path class="edgeQ" fill="#2a1b12"/></svg>
    <div class="dg-qn"><span class="dg-qc"></span><span class="dg-dots"></span></div>
    <div class="dg-fuel" role="timer" aria-label="${esc(t("Time left"))}"><span class="dg-fbar"><i></i></span><b class="dg-tm"></b></div>
    <div class="dg-q"></div>
    <p class="dg-h"></p><p class="dg-pool"></p>
    <form><label for="dg-a" class="sr">${esc(t("Your answer"))}</label><input id="dg-a" class="dg-a" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go"><button class="dg-go" type="submit">${esc(t("Drill"))}</button></form>
    <div class="dg-sug"><span class="dg-sugT"></span><button class="dg-sugY" type="button">${esc(t("Yes, that"))}</button><button class="dg-sugN alt" type="button">${esc(t("No"))}</button></div>
    <p class="dg-note">${esc(t("Points are estimates until real players answer."))} <button type="button" class="link dg-pick">${esc(t("Change your picture"))}</button></p>
  </div>
  <div class="panel hide dg-res">
    <svg class="edge" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path class="edgeQ" fill="#2a1b12"/></svg>
    <div class="dg-s1"><h2 class="dg-rt"></h2><p class="dg-sub dg-rs"></p><div class="dg-badge" hidden></div>
      <div class="dg-cmp"></div><div class="dg-hist" aria-hidden="true"></div><p class="dg-pctl"></p>
      <div class="btns two"><button type="button" class="alt dg-lbB">${esc(t("See leaderboard"))}</button><button type="button" class="dg-nx">${esc(t("Next"))}</button></div></div>
    <div class="dg-s2" hidden><h3>${esc(t("Your answers"))}</h3>
      <div class="dg-rows"></div><div class="dg-finds"></div><div class="dg-src"></div>
      <div class="btns"><button type="button" class="dg-share">${esc(t("Share picture"))}</button><span class="dg-next"></span></div>
      <div class="btns"><button type="button" class="link dg-back">${esc(t("Back to score"))}</button><button type="button" class="link dg-lbB2">${esc(t("Leaderboard"))}</button><button type="button" class="link dg-again">${esc(t("Replay"))}</button><button type="button" class="link dg-other">${esc(t("Another day’s questions"))}</button></div></div>
  </div>
  <div class="sheet dg-lb" aria-modal="true" role="dialog" aria-label="${esc(t("Leaderboard"))}"><div class="box"><h3>${esc(t("Today’s leaderboard"))}</h3><div class="tabs" role="tablist"><button type="button" role="tab" class="dg-tF" aria-selected="true">${esc(t("Friends"))}</button><button type="button" role="tab" class="dg-tE" aria-selected="false">${esc(t("Everyone"))}</button></div><ol class="dg-lbL"></ol><p class="fine">${esc(t("Sample players until the game launches."))}</p><button type="button" class="alt dg-lbX">${esc(t("Close"))}</button></div></div>
  <div class="sheet dg-pk" aria-modal="true" role="dialog" aria-label="${esc(t("Your picture"))}"><div class="box"><h3>${esc(t("Your picture"))}</h3><p class="fine">${esc(t("Any flag from the Codex, or your own picture."))}</p><input class="dg-pkQ" placeholder="${esc(t("Search flags…"))}" autocomplete="off" spellcheck="false" aria-label="${esc(t("Search flags…"))}"><div class="dg-pkL"></div><label class="up">${esc(t("Use my own picture"))}<input class="dg-pkF" type="file" accept="image/*"></label><button type="button" class="alt dg-pkX">${esc(t("Done"))}</button></div></div>
  <div class="dg-card" aria-modal="true" role="dialog" aria-label="${esc(t("Share picture"))}"><img class="dg-cardImg" alt="${esc(t("Your dig today as a picture"))}"><p>${esc(t("Press and hold the picture to save or share it."))}</p><div class="btns"><button type="button" class="dg-copyT">${esc(t("Copy text"))}</button><button type="button" class="alt dg-closeC">${esc(t("Close"))}</button></div></div>`
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as E
  const cv = $<HTMLCanvasElement>(".dg-c"), ctx = cv.getContext("2d")!

  // ── Questions and names ──
  let DOFF = 0, QS: Q[] = []
  const pickQs = () => { QS = pickQuestions(bank.qs, SEED, DIGNO, DOFF) }
  pickQs()
  const QAVG = () => QS.map((_, i) => { const r = mk(SEED + i * 31 + DOFF * 7); return Math.round(30 + r() * 22) })
  let AVG = 0, AVGPTS = 0
  const friendKm: number[] = []
  const stats = () => { AVGPTS = QAVG().reduce((a, b) => a + b, 0); AVG = Math.round(kmAt(AVGPTS * PX)); FRIENDS.forEach((f, i) => friendKm[i] = Math.round(kmAt(f.pts * PX))) }
  stats()
  const PK = buildPools(bank, (c, e) => countryName(c, e), n => typedSpellings(n))
  const DC: Record<string, Record<string, string[]>> = {}
  const dictFor = (q: Q) => DC[q.k] ??= (() => {
    const D: Record<string, string[]> = {}
    for (const p of new Set(["countries", ...q.pools])) for (const [k, ids] of Object.entries(PK[p] ?? {})) for (const i of ids) { const l = D[k] ??= []; if (!l.includes(i)) l.push(i) }
    return D
  })()
  const isC = (c: string) => !!NAMES[c]
  const nm = (c: string | null) => !c ? t("Out of time") : NAMES[c] ? countryName(c, NAMES[c]) : ENT[c]?.[0] ?? (c === "custom" ? t("Your own picture") : c)
  const kindOf = (c: string) => {
    const e = ENT[c]
    if (!e) return isC(c) ? t("Country") : ""
    if (e[2].startsWith("Region of ")) { const cc = c.slice(2, 4).toUpperCase(); return t("Region of {country}", { country: NAMES[cc] ? countryName(cc, NAMES[cc]) : e[2].slice(10) }) }
    return t(e[2])
  }
  /** For "Did you mean …?": a region's country, or the kind of place. */
  const whereOf = (c: string) => ENT[c]?.[2].startsWith("Region of ") ? (NAMES[c.slice(2, 4).toUpperCase()] ? countryName(c.slice(2, 4).toUpperCase(), NAMES[c.slice(2, 4).toUpperCase()]) : ENT[c][2].slice(10)) : kindOf(c)
  const note = (q: Q, c: string) => q.n?.[c] ? t(q.n[c]) : ENT[c] ? kindOf(c) : ""
  const tierName = (p: number) => t(TIER[p])
  const pct = (p: number) => PCT[p] ? t(PCT[p]) : ""

  // ── Pictures ──
  const ok = (i: HTMLImageElement | null | undefined): i is HTMLImageElement => !!i && i.complete && i.naturalWidth > 0
  const path = (u: string) => u.startsWith("/") ? BASE + u.slice(1) : u
  const furl = (c: string | null) => {
    if (!c) return ""
    if (c === "custom") return URLS.custom ?? ""
    if (NAMES[c]) return `${BASE}flags/${c.toLowerCase()}.svg`
    return ENT[c] ? path(ENT[c][3]) : ""
  }
  const IMG: Record<string, HTMLImageElement> = {}
  const img = (c: string | null) => {
    if (!c) return null
    if (!IMG[c]) { const u = furl(c); if (!u) return null; const i = new Image(); i.src = u; IMG[c] = i }
    return IMG[c]
  }
  const RAS: Record<string, HTMLCanvasElement> = {}
  const ras = (c: string) => {
    if (RAS[c]) return RAS[c]
    const i = img(c)
    if (!ok(i)) return null
    const k = document.createElement("canvas"); k.width = 300; k.height = Math.round(300 * i.naturalHeight / i.naturalWidth) || 200
    k.getContext("2d")!.drawImage(i, 0, 0, k.width, k.height)
    return RAS[c] = k
  }
  img(ME.cc); FRIENDS.forEach(f => img(f.cc))

  // ── Geometry and state ──
  const placeName = (y: number) => t(LAYER_NAMES[layerAt(y)])
  let W = 0, H = 0, dpr = 1, S = 1, front: HTMLCanvasElement, back: HTMLCanvasElement, fctx: CanvasRenderingContext2D, grain: CanvasPattern, darkG: CanvasGradient, glowG: CanvasGradient, ready = false
  let drillY = 0, targetY = 0, carved = 2, camY = 0, spin = 0, spinV = 0, shake = 0, tk = 0, tier = 0, land = 0, clank = 0
  let parts: any[] = [], clouds: any[] = [], stars: number[][] = [], birds: any[] = [], veins: number[][][] = [], geode: { x: number; y: number } | null = null, finds: Find[] = [], avPts: number[][] = [], mound: number[][] = []
  const TL = 30
  let tleft = TL, tlast = 0, OC: HTMLCanvasElement | null = null, OX: CanvasRenderingContext2D | null = null, wind = 0, cele = 0, ans: Ans[] = [], qi = 0, tries = 0, busy = false, mode = "play", zp = 0, gp = 0, pending: string | null = null, toastQ: string[] = [], toastT = 0, raf = 0, dead = false
  const timers: number[] = []
  const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(() => { if (!dead) fn() }, ms)) }

  function noise2(r: () => number, cw: number, ch: number, cell: number) {
    const gw = Math.ceil(cw / cell) + 2, gh = Math.ceil(ch / cell) + 2, g = new Float32Array(gw * gh)
    for (let i = 0; i < g.length; i++) g[i] = r() * 2 - 1
    return (x: number, y: number) => { const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), i = iy * gw + ix; const a = g[i] + (g[i + 1] - g[i]) * sx, b = g[i + gw] + (g[i + gw + 1] - g[i + gw]) * sx; return a + (b - a) * sy }
  }
  function wob(c: CanvasRenderingContext2D, pts: number[][], close?: boolean | number) {
    c.beginPath(); c.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)
    const n = pts.length
    for (let i = 1; i < (close ? n + 1 : n - 1); i++) { const p = pts[i % n], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) }
    if (close) c.closePath()
  }
  function blob(r: () => number, x: number, y: number, rx: number, ry: number, j: number, n = 14, rot = 0) {
    const p: number[][] = []
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (r() - .5) * j, ax = Math.cos(a) * rx * k, ay = Math.sin(a) * ry * k; p.push([x + ax * Math.cos(rot) - ay * Math.sin(rot), y + ax * Math.sin(rot) + ay * Math.cos(rot)]) }
    return p
  }
  function shaded(c: CanvasRenderingContext2D, pth: () => void, fill: string, shade: string, lw: number, lit?: string) {
    c.save(); pth(); c.clip(); c.fillStyle = shade; c.fillRect(-1e4, -1e4, 2e4, 2e4); c.translate(-1.8, -2.4); pth(); c.fillStyle = fill; c.fill()
    if (lit) { c.translate(-2, -2.5); c.globalAlpha = .35; pth(); c.fillStyle = lit; c.fill() }
    c.restore(); c.save(); pth(); c.lineWidth = lw; c.strokeStyle = "rgba(43,29,20,.85)"; c.lineJoin = "round"; c.stroke(); c.restore()
  }

  // ── The ground ──
  function build() {
    const r = mk(SEED), cw = Math.round(W * S), ch = Math.round((BOT + TOP) * S), cx = W / 2
    front = document.createElement("canvas"); front.width = cw; front.height = ch; fctx = front.getContext("2d")!
    const im = fctx.createImageData(cw, ch), d = im.data, m1 = noise2(r, cw, ch, 26 * S), m2 = noise2(r, cw, ch, 9 * S), m3 = noise2(r, cw, ch, 90 * S)
    const bnd = LAY.map((l, i) => { const a = new Float32Array(cw), ph = r() * 9, f = .012 + r() * .01, amp = i ? 7 + r() * 12 : 2; let walk = 0; for (let x = 0; x < cw; x++) { walk = walk * .92 + (r() - .5) * (i ? 2.2 : .6); a[x] = l.y + Math.sin(x / S * f + ph) * amp + Math.sin(x / S * f * 3.7 + ph * 2) * amp * .35 + walk } return a })
    for (let y = 0; y < ch; y++) {
      const wy = y / S - TOP
      for (let x = 0; x < cw; x++) {
        const o = (y * cw + x) * 4
        if (wy < bnd[0][x]) { d[o + 3] = 0; continue }
        let li = 0
        while (li < LAY.length - 1 && wy >= bnd[li + 1][x]) li++
        const L = LAY[li], ny = li < LAY.length - 1 ? LAY[li + 1].y : BOT, k = Math.min(1, Math.max(0, (wy - L.y) / (ny - L.y)))
        const a = m1(x, y), b = m2(x, y), e = m3(x, y)
        let v = a * 15 + e * 12 + b * 7 + (r() - .5) * 26
        if (li > 0 && li < 4) v += Math.sin(wy * .11 + a * 3) * 7
        if (li === 4) v += Math.sin(x / S * .035 + e * 5 + wy * .014) * 16 + Math.max(0, Math.sin(wy * .05 + a * 6)) * 10
        if (li === 5) v += Math.sin(x / S * .05 + wy * .03 + a * 4) * 14
        if (li > 0 && wy - bnd[li][x] < 2.6) v -= 36; else if (li > 0 && wy - bnd[li][x] < 5) v += 10
        let rr = L.a[0] + (L.b[0] - L.a[0]) * k + v, gg = L.a[1] + (L.b[1] - L.a[1]) * k + v * .9, bb = L.a[2] + (L.b[2] - L.a[2]) * k + v * .8
        if (li >= 4 && r() < .005) { rr = 255; gg = 205; bb = 95 } else if (li < 4 && r() < .012) { rr *= .6; gg *= .6; bb *= .6 }
        d[o] = rr; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255
      }
    }
    fctx.putImageData(im, 0, 0)
    const c = fctx
    c.setTransform(S, 0, 0, S, 0, TOP * S); c.lineCap = "round"
    const freeX = (pad: number) => { let x; do { x = r() * W } while (Math.abs(x - cx) < R + pad); return x }
    // roots, a worm, a key
    for (let i = 0; i < 16; i++) { let x = freeX(8), y = 0; c.strokeStyle = `rgba(40,26,16,${.55 + r() * .3})`; c.lineWidth = 1 + r() * 1.8; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 7; s++) { x += (r() - .5) * 16; y += 6 + r() * 12; c.lineTo(x, y); if (r() < .3) { c.moveTo(x, y); c.lineTo(x + (r() - .5) * 14, y + 8); c.moveTo(x, y) } } c.stroke() }
    { const x = freeX(30), y = 30 + r() * 14; const p: number[][] = []; for (let i = 0; i < 9; i++) p.push([x + i * 4, y + Math.sin(i * .9) * 4]); c.lineWidth = 7; c.strokeStyle = INK; wob(c, p); c.stroke(); c.lineWidth = 4.4; c.strokeStyle = "#d98c86"; wob(c, p); c.stroke(); c.lineWidth = 1; c.strokeStyle = "rgba(120,50,50,.6)"; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(x + i * 4, y + Math.sin(i * .9) * 4 - 2); c.lineTo(x + i * 4, y + Math.sin(i * .9) * 4 + 2); c.stroke() } }
    { const x = freeX(30), y = 70 + r() * 40; c.save(); c.translate(x, y); c.rotate(r() * 3); c.fillStyle = "#b98f3a"; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.rect(4, -2, 16, 4); c.rect(15, 2, 2.5, 4); c.rect(19, 2, 2.5, 5); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); c.fillStyle = "#5a3f2a"; c.beginPath(); c.arc(0, 0, 2.2, 0, Math.PI * 2); c.fill(); c.restore() }
    // stones of every kind
    const peb = (y0: number, y1: number, n: number, col: string, sh: string, lit: string, sz: number) => { for (let i = 0; i < n; i++) { const x = freeX(6), y = y0 + r() * (y1 - y0), rx = sz * (.5 + r()), ry = rx * (.5 + r() * .4), p = blob(r, x, y, rx, ry, .32, 10, r() * 3); shaded(c, () => wob(c, p, 1), col, sh, 1.2, lit) } }
    const slate = (y0: number, y1: number, n: number, col: string) => { for (let i = 0; i < n; i++) { const x = freeX(12), y = y0 + r() * (y1 - y0), w = 14 + r() * 22, h = 3 + r() * 3; c.save(); c.translate(x, y); c.rotate((r() - .5) * .5); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 1.5); c.fillStyle = col; c.fill(); c.strokeStyle = "rgba(43,29,20,.7)"; c.lineWidth = 1.1; c.stroke(); c.beginPath(); c.moveTo(-w / 2 + 2, 0); c.lineTo(w / 2 - 2, 0); c.strokeStyle = "rgba(255,255,255,.18)"; c.stroke(); c.restore() } }
    const gravel = (y0: number, y1: number, n: number, col: string) => { for (let i = 0; i < n; i++) { const x = freeX(10), y = y0 + r() * (y1 - y0); for (let j = 0; j < 9; j++) { c.beginPath(); c.arc(x + (r() - .5) * 16, y + (r() - .5) * 8, 1 + r() * 1.8, 0, Math.PI * 2); c.fillStyle = col; c.fill() } } }
    peb(14, 280, 24, "#a0866a", "#4f3a28", "#e8d2b0", 5); gravel(60, 280, 8, "#5e4532")
    peb(300, 720, 26, "#cdb38c", "#7a5e40", "#fff0d0", 6); slate(300, 720, 10, "#9e7c58"); gravel(320, 700, 8, "#8a6a48")
    peb(740, 1300, 30, "#8d8178", "#3f3631", "#d8d0c8", 8); slate(740, 1300, 14, "#6d6660")
    peb(1340, 2280, 16, "#4a1c1a", "#1e0b0a", "#a24a3a", 9)
    // bones: a femur, a ribcage
    const femur = (x: number, y: number, len: number, ang: number) => { c.save(); c.translate(x, y); c.rotate(ang); const e = len / 2, w = len * .09; const pth = () => { c.beginPath(); c.moveTo(-e + w * 1.4, -w); c.quadraticCurveTo(0, -w * .7, e - w * 1.6, -w); c.arc(e - w * .9, -w * 1.05, w * 1.05, Math.PI * .9, Math.PI * 2.2); c.arc(e - w * .9, w * 1.05, w * 1.05, -Math.PI * .2, Math.PI * 1.1); c.quadraticCurveTo(0, w * .7, -e + w * 1.4, w); c.arc(-e + w * .5, w * .2, w * 1.5, Math.PI * .35, Math.PI * 1.75); c.closePath() }; c.lineWidth = 5; c.strokeStyle = INK; pth(); c.stroke(); c.fillStyle = BONE; pth(); c.fill(); c.save(); pth(); c.clip(); c.fillStyle = BONE2; c.globalAlpha = .7; c.fillRect(-e - 10, w * .25, len + 20, w * 3); c.globalAlpha = .25; c.fillStyle = "#7a6440"; for (let i = 0; i < 6; i++) c.fillRect(-e + r() * len, (r() - .5) * w, 2, 1.2); c.restore(); c.restore() }
    const ribs = (x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s, s); const L = (f: () => void) => { c.lineWidth = 6.5; c.strokeStyle = INK; f(); c.stroke(); c.lineWidth = 3.6; c.strokeStyle = BONE; f(); c.stroke() }; L(() => { c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 26) }); for (let i = -20; i <= 18; i += 9.5) for (const sd of [-1, 1]) L(() => { c.beginPath(); c.moveTo(0, i); c.quadraticCurveTo(sd * 26, i - 6, sd * 30, i + 14) }); c.restore() }
    femur(freeX(40), 150 + r() * 80, 52, (r() - .5) * 1.2); femur(freeX(40), 560 + r() * 120, 40, (r() - .5) * 2); ribs(freeX(50), 660 + r() * 80, .8)
    // magma veins (they pulse later)
    veins = []
    for (let i = 0; i < 10; i++) { let x = r() * W, y = 1360 + r() * 900; const p = [[x, y]]; for (let s = 0; s < 8; s++) { x += (r() - .5) * 44; y += r() * 28; p.push([x, y]) } veins.push(p); const jag = () => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])) }; c.lineJoin = "miter"; jag(); c.strokeStyle = "rgba(50,8,6,.9)"; c.lineWidth = 4; c.stroke(); jag(); c.strokeStyle = "#ff9a3c"; c.lineWidth = 1.3; c.stroke(); for (let k = 2; k < p.length; k += 3) { const q = p[k]; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + (r() - .5) * 22, q[1] + 6 + r() * 12); c.strokeStyle = "rgba(255,150,60,.8)"; c.lineWidth = 1; c.stroke() } }
    // core swirls baked in
    for (let i = 0; i < 26; i++) { const y = 2330 + r() * 1150, x = r() * W, rad = 10 + r() * 30; c.beginPath(); c.arc(x, y, rad, r() * 6, r() * 6 + 2.4); c.strokeStyle = y > OUTER ? "rgba(255,250,215,.55)" : "rgba(255,200,110,.45)"; c.lineWidth = 2 + r() * 2; c.stroke() }
    for (let i = 0; i < 50; i++) { const x = r() * W, y = 2340 + r() * 1160, rad = 2 + r() * 6; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = y > OUTER ? "rgba(255,250,215,.75)" : "rgba(255,196,96,.65)"; c.fill(); c.lineWidth = 1.2; c.strokeStyle = "rgba(110,40,10,.55)"; c.stroke() }
    // today's finds, set into the shaft wall
    const side = () => r() < .5 ? -1 : 1, span = (a: number, b: number) => a + r() * (b - a)
    const special = ["meteor", "chest", "tusk"][r() * 3 | 0]
    const got = new Set(finds.filter(f => f.got).map(f => f.k))
    finds = ([["coin", span(20, 34)], ["ammo", span(170, 250)], ["fish", span(400, 560)], [special, span(600, 700)], ["trex", span(820, 980)], ["geode", span(1120, 1240)], ["diamond", span(1500, 1900)]] as [string, number][])
      .map(([k, y]) => ({ k, y, found: FINDS[k][0], chip: FINDS[k][1], sd: side(), got: got.has(k) }))
    for (const f of finds) {
      const sd = f.sd, y = f.y
      if (f.k === "coin") { const x = cx + sd * (R + 2); c.save(); c.translate(x, y); c.rotate(.4); c.beginPath(); c.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2); c.fillStyle = "#d9a93a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.ellipse(-1, -1, 4, 2.6, 0, 0, Math.PI * 2); c.strokeStyle = "rgba(120,80,10,.7)"; c.stroke(); c.restore() }
      if (f.k === "ammo") { const x = cx + sd * (R + 12), rad = 19; c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, rad, 0, Math.PI * 2); const g = c.createRadialGradient(-6, -6, 2, 0, 0, rad); g.addColorStop(0, "#f1e0b8"); g.addColorStop(1, "#b8955f"); c.fillStyle = g; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.beginPath(); for (let a = 0; a < Math.PI * 6; a += .1) { const q = rad * (a / (Math.PI * 6)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q) } c.lineWidth = 1.8; c.stroke(); c.lineWidth = 1; for (let a = 0; a < Math.PI * 2; a += .3) { c.beginPath(); c.moveTo(Math.cos(a) * rad * .66, Math.sin(a) * rad * .66); c.lineTo(Math.cos(a) * rad * .97, Math.sin(a) * rad * .97); c.stroke() } c.restore() }
      if (f.k === "fish") { const x = cx + sd * (R + 40); c.save(); c.translate(x, y); const p = blob(r, 0, 0, 56, 24, .12, 16); shaded(c, () => wob(c, p, 1), "#c9b089", "#8a7250", 1.6, "#f0dfbc"); c.scale(sd * .8, .8); c.lineCap = "round"; const L = (pts: number[][], w: number) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = w + 2.2; c.strokeStyle = "#5a4128"; c.stroke(); c.lineWidth = w; c.strokeStyle = BONE; c.stroke() }; L([[-40, 0], [34, 0]], 2.4); for (let i = -30; i < 26; i += 7) { const h = 12 - Math.abs(i + 4) * .25; L([[i, 0], [i - 4, -h]], 1.5); L([[i, 0], [i - 4, h]], 1.5) } L([[-40, 0], [-54, -12]], 2); L([[-40, 0], [-54, 12]], 2); c.beginPath(); c.moveTo(34, -12); c.quadraticCurveTo(54, -6, 56, 2); c.quadraticCurveTo(50, 12, 34, 12); c.closePath(); c.fillStyle = BONE; c.fill(); c.lineWidth = 2; c.strokeStyle = "#5a4128"; c.stroke(); c.beginPath(); c.arc(44, -2, 3, 0, Math.PI * 2); c.fillStyle = "#5a4128"; c.fill(); c.restore() }
      if (f.k === "trex") {
        const s = Math.min(1.15, W / 330), x = sd < 0 ? cx - R - 128 * s : cx + R + 128 * s
        c.save(); c.translate(x, y); c.scale(sd < 0 ? s : -s, s)
        const sk = [[0, 12], [18, -6], [58, -12], [96, -2], [120, 12], [124, 27], [98, 31], [62, 35], [30, 41], [8, 35]], jw = [[22, 43], [62, 40], [102, 36], [118, 42], [104, 55], [62, 60], [28, 56]]
        for (const [pts, yy] of [[jw, 1], [sk, 0]] as [number[][], number][]) { c.save(); wob(c, pts, 1); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = BONE; c.fill(); c.clip(); c.fillStyle = BONE2; c.globalAlpha = .7; c.fillRect(-20, yy ? 50 : 22, 170, 30); c.globalAlpha = .3; c.fillStyle = "#7a6440"; for (let i = 0; i < 14; i++) c.fillRect(r() * 120, r() * 50 - 8, 3, 1.4); c.restore() }
        c.fillStyle = BONE; c.strokeStyle = INK; c.lineWidth = 1.3
        for (let i = 52; i < 116; i += 8) { const yb = 31 - (i - 52) * .05; c.beginPath(); c.moveTo(i, yb); c.lineTo(i + 3.5, yb + 9); c.lineTo(i + 7, yb); c.fill(); c.stroke() }
        for (let i = 62; i < 108; i += 9) { c.beginPath(); c.moveTo(i, 42); c.lineTo(i + 3.5, 34); c.lineTo(i + 7, 41); c.fill(); c.stroke() }
        c.fillStyle = "#3a2618"
        for (const [ex, ey, rx, ry] of [[38, 9, 10, 9], [72, 11, 15, 7], [108, 11, 5, 4]]) { c.beginPath(); c.ellipse(ex, ey, rx, ry, -.2, 0, Math.PI * 2); c.fill() }
        c.restore()
        for (let i = 0; i < 5; i++) { const vy = y + 16 + i * 7; c.save(); c.translate(sd < 0 ? x - 14 - i * 15 : x + 14 + i * 15, vy); c.rotate(.35 * -sd); c.beginPath(); c.roundRect(-6, -5, 12, 10, 3); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fillStyle = BONE; c.fill(); c.restore() }
      }
      if (f.k === "geode") { const x = cx + sd * (R + 34); geode = { x, y }; c.save(); c.translate(x, y); const ob = blob(r, 0, 0, 44, 30, .15, 16); shaded(c, () => wob(c, ob, 1), "#9a948c", "#4a4540", 2.4, "#e0dad2"); const inr = blob(r, 0, 0, 34, 21, .15, 16); c.save(); wob(c, inr, 1); c.fillStyle = "#2b2440"; c.fill(); c.clip(); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, px = Math.cos(a) * 34, py = Math.sin(a) * 21; c.save(); c.translate(px, py); c.rotate(a + Math.PI); c.beginPath(); c.moveTo(-4, 0); c.lineTo(0, 10 + r() * 8); c.lineTo(4, 0); c.closePath(); c.fillStyle = i % 2 ? "#b79be0" : "#8f6cc8"; c.fill(); c.strokeStyle = "rgba(30,20,40,.6)"; c.lineWidth = .8; c.stroke(); c.restore() } c.restore(); c.restore() }
      if (f.k === "diamond") { const x = cx + sd * (R + 6); c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-10, -4); c.lineTo(-5, -10); c.lineTo(5, -10); c.lineTo(10, -4); c.lineTo(0, 10); c.closePath(); c.fillStyle = "#d8f6ff"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.moveTo(-10, -4); c.lineTo(10, -4); c.moveTo(-5, -10); c.lineTo(-2, -4); c.lineTo(0, 10); c.moveTo(5, -10); c.lineTo(2, -4); c.lineWidth = .8; c.stroke(); c.restore() }
      if (f.k === "meteor") { const x = cx + sd * (R + 20); c.save(); c.translate(x, y); const p = blob(r, 0, 0, 24, 19, .3, 12); shaded(c, () => wob(c, p, 1), "#3c3a40", "#141317", 2.4, "#8a8890"); c.strokeStyle = "#ff9a3c"; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo((r() - .5) * 20, (r() - .5) * 14); c.lineTo((r() - .5) * 24, (r() - .5) * 16); c.stroke() } c.restore() }
      if (f.k === "chest") { const x = cx + sd * (R + 26); c.save(); c.translate(x, y); c.rotate(sd * .12); c.beginPath(); c.roundRect(-26, -14, 52, 30, 4); c.fillStyle = "#7a4a26"; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(-26, -2); c.lineTo(26, -2); c.stroke(); c.fillStyle = "#c9962f"; for (const bx of [-18, 16]) c.fillRect(bx, -14, 4, 30); c.strokeRect(-4, -6, 8, 8); c.fillRect(-4, -6, 8, 8); c.fillStyle = "#ffd86b"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-14 + i * 7, -16, 3, 0, Math.PI * 2); c.fill(); c.lineWidth = 1; c.stroke() } c.restore() }
      if (f.k === "tusk") { const x = cx + sd * (R + 50); c.save(); c.translate(x, y); c.scale(-sd, 1); const pth = () => { c.beginPath(); c.moveTo(-50, 6); c.quadraticCurveTo(-10, 30, 40, -14); c.quadraticCurveTo(46, -24, 44, -26); c.quadraticCurveTo(0, 8, -46, -6); c.closePath() }; shaded(c, pth, "#efe2c4", "#bba67e", 2.4, "#fffaf0"); c.restore() }
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    back = document.createElement("canvas"); back.width = cw; back.height = ch
    const b = back.getContext("2d")!
    b.drawImage(front, 0, 0); b.globalCompositeOperation = "source-atop"; b.fillStyle = "rgba(18,9,5,.62)"; b.fillRect(0, 0, cw, ch)
    for (let y = 0; y < ch; y += Math.round(4 * S)) { b.fillStyle = `rgba(${r() < .5 ? "0,0,0" : "255,220,180"},${.03 + r() * .08})`; b.fillRect(0, y + r() * 2, cw, Math.max(1, S * (1 + r()))) }
    const gc = document.createElement("canvas"); gc.width = gc.height = 180
    const g = gc.getContext("2d")!, gi = g.createImageData(180, 180)
    for (let i = 0; i < gi.data.length; i += 4) { const l = r() < .5 ? 0 : 255; gi.data[i] = gi.data[i + 1] = gi.data[i + 2] = l; gi.data[i + 3] = r() * 30 }
    g.putImageData(gi, 0, 0); grain = ctx.createPattern(gc, "repeat")!
    darkG = ctx.createLinearGradient(0, 0, 0, BOT)
    for (const [s, a] of [[0, 0], [.12, .18], [.33, .46], [.55, .34], [.8, .1], [1, 0]]) darkG.addColorStop(s, `rgba(10,5,3,${a})`)
    glowG = ctx.createRadialGradient(W / 2, CORE + 120, 40, W / 2, CORE + 120, 1500); glowG.addColorStop(0, "rgba(255,190,90,.55)"); glowG.addColorStop(.5, "rgba(255,120,40,.22)"); glowG.addColorStop(1, "rgba(255,100,40,0)")
    clouds = []
    for (let i = 0; i < 5; i++) { const far = i < 2; clouds.push({ far, x: r() * W, y: far ? -300 - r() * 40 : -110 - r() * 70, s: far ? .45 + r() * .2 : .75 + r() * .45, v: far ? .04 : .09 + r() * .06, p: Array.from({ length: 6 }, () => [(r() - .5) * 70, (r() - .5) * 16, 16 + r() * 16]) }) }
    stars = Array.from({ length: 60 }, () => [r() * W, -40 - r() * 480, r() * 1.6 + .4, r() * 6]); birds = Array.from({ length: 3 }, () => ({ x: r() * W, y: -200 - r() * 90, v: .35 + r() * .3, p: r() * 6 }))
    mound = Array.from({ length: 26 }, () => [r(), r(), r()])
    avPts = blob(mk(3), 0, 0, 23, 23, .07, 18)
    const c0 = carved; carved = 2; if (c0 > 2) carve(c0)
  }
  function carve(to: number) {
    const r = mk(Math.round(to) + 1), cx = W / 2
    fctx.save(); fctx.globalCompositeOperation = "destination-out"; fctx.setTransform(S, 0, 0, S, 0, TOP * S)
    for (let y = carved; y <= to; y += 2) { fctx.beginPath(); fctx.ellipse(cx + (r() - .5) * 4, y, R + (r() - .5) * 5, 6, 0, 0, Math.PI * 2); fctx.fill() }
    fctx.restore(); carved = Math.max(carved, to)
  }

  // ── The sky ──
  const SKY = (() => {
    const h = now.getHours() + now.getMinutes() / 60
    if (h >= 5 && h < 7.5) return { k: "dawn", c: ["#6f86b8", "#e7a98b", "#f6cf9a"], hill: ["#8f9c7a", "#748462"] }
    if (h >= 7.5 && h < 17.5) return { k: "day", c: ["#86bdd8", "#cfe0d6", "#f3dcab"], hill: ["#9fb38a", "#7f9668"] }
    if (h >= 17.5 && h < 20) return { k: "dusk", c: ["#4c5a8f", "#d98a6c", "#f2b27a"], hill: ["#7d7a64", "#626450"] }
    return { k: "night", c: ["#0e1730", "#223152", "#3c4766"], hill: ["#3d4a48", "#2e3a38"] }
  })()
  function sky(c: CanvasRenderingContext2D, top: number) {
    const g = c.createLinearGradient(0, -520, 0, 0); g.addColorStop(0, SKY.c[0]); g.addColorStop(.65, SKY.c[1]); g.addColorStop(1, SKY.c[2]); c.fillStyle = g; c.fillRect(0, top, W, -top + 2)
    const night = SKY.k === "night"
    if (night) { for (const s of stars) { c.globalAlpha = .5 + .5 * Math.sin(tk * .03 + s[3]); c.fillStyle = "#fff6dc"; c.fillRect(s[0], s[1], s[2], s[2]) } c.globalAlpha = 1 }
    const sx = night ? W * .2 : W * .8, sy = SKY.k === "dawn" || SKY.k === "dusk" ? -120 : -250
    const sg = c.createRadialGradient(sx, sy, 10, sx, sy, 100); sg.addColorStop(0, night ? "rgba(220,230,255,.35)" : "rgba(255,240,190,.9)"); sg.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = sg; c.fillRect(sx - 100, sy - 100, 200, 200)
    if (!night) { c.save(); c.translate(sx, sy); c.rotate(tk * .002); c.strokeStyle = "rgba(43,29,20,.55)"; c.lineWidth = 2; c.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, l = i % 2 ? 6 : 10; c.beginPath(); c.moveTo(Math.cos(a) * 29, Math.sin(a) * 29); c.lineTo(Math.cos(a) * (29 + l), Math.sin(a) * (29 + l)); c.stroke() } c.restore() }
    c.beginPath(); c.arc(sx, sy, 22, 0, Math.PI * 2); c.fillStyle = night ? "#e9e4d2" : "#ffe39a"; c.fill()
    if (night) { c.fillStyle = "rgba(120,110,90,.35)"; for (const [a, b, rr] of [[-6, -5, 5], [7, 4, 4], [-3, 9, 3]]) { c.beginPath(); c.arc(sx + a, sy + b, rr, 0, Math.PI * 2); c.fill() } }
    c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke()
    if (SKY.k === "day") for (const b of birds) { b.x += b.v; if (b.x > W + 20) b.x = -20; const f = Math.sin(tk * .15 + b.p) * 4; c.beginPath(); c.moveTo(b.x - 7, b.y - f); c.quadraticCurveTo(b.x - 3, b.y - 2, b.x, b.y + 1); c.quadraticCurveTo(b.x + 3, b.y - 2, b.x + 7, b.y - f); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke() }
    for (const cl of clouds) if (cl.far) cloud(c, cl)
    for (const [k, col, amp] of [[0, SKY.hill[0], 40], [1, SKY.hill[1], 24]] as [number, string, number][]) {
      c.beginPath(); c.moveTo(0, 0)
      const pts: number[][] = []
      for (let x = 0; x <= W; x += 6) { const y = -amp * (.55 + .45 * Math.sin(x * .017 + k * 5)) - (k ? 0 : 12); pts.push([x, y]); c.lineTo(x, y) }
      c.lineTo(W, 0); c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = "rgba(0,0,0,.08)"
      for (let i = 0; i < 60; i++) { const p = pts[(i * 7) % pts.length]; c.fillRect(p[0] + (i % 5) * 3, p[1] + 6 + (i % 7) * 3, 2, 2) }
      c.restore(); c.lineWidth = 1.6; c.strokeStyle = "rgba(43,29,20,.5)"; c.stroke()
      if (k === 0) for (const tx of [W * .08, W * .36, W * .62, W * .9]) { const ty = -amp * (.55 + .45 * Math.sin(tx * .017)) - 12; c.fillStyle = "#5a3f2a"; c.fillRect(tx - 1.5, ty - 8, 3, 9); const p = blob(mk(tx | 0), tx, ty - 15, 9, 11, .2, 10); shaded(c, () => wob(c, p, 1), night ? "#2f4a3a" : "#6e8f4c", night ? "#1d2f25" : "#45622f", 1.6, "#a9c47a") }
    }
    for (const cl of clouds) if (!cl.far) cloud(c, cl)
  }
  function cloud(c: CanvasRenderingContext2D, cl: any) {
    cl.x += cl.v; if (cl.x > W + 90) cl.x = -90
    c.save(); c.translate(cl.x, cl.y); c.scale(cl.s, cl.s)
    const night = SKY.k === "night"
    c.globalAlpha = cl.far ? .7 : 1; c.lineWidth = 5; c.strokeStyle = INK
    for (const p of cl.p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, Math.PI * 2); c.stroke() }
    c.fillStyle = night ? "#8a93ad" : "#fdf6e6"
    for (const p of cl.p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, Math.PI * 2); c.fill() }
    c.globalAlpha = cl.far ? .35 : .5; c.fillStyle = night ? "#5d6683" : "#d9cdb4"
    for (const p of cl.p) { c.beginPath(); c.arc(p[0] + 4, p[1] + 7, p[2] * .78, 0, Math.PI * 2); c.fill() }
    c.restore()
  }

  // ── The surface: dirt piles and the flagpole ──
  function surface(c: CanvasRenderingContext2D) {
    const cx = W / 2, hgt = Math.min(26, Math.max(0, carved) / 16)
    if (hgt > 1) for (const sd of [-1, 1]) {
      const p = [[cx + sd * (R + 2), 2], [cx + sd * (R + 10), -hgt * .8], [cx + sd * (R + 26), -hgt], [cx + sd * (R + 46), -hgt * .55], [cx + sd * (R + 66), 2]]
      c.beginPath(); c.moveTo(p[0][0], p[0][1])
      for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }
      c.lineTo(p[4][0], p[4][1]); c.closePath()
      const g = c.createLinearGradient(0, -hgt, 0, 2); g.addColorStop(0, "#a37650"); g.addColorStop(1, "#6e4c33"); c.fillStyle = g; c.fill()
      c.save(); c.clip(); for (const m of mound) { c.fillStyle = m[2] < .5 ? "rgba(40,24,14,.5)" : "rgba(230,200,160,.35)"; c.fillRect(cx + sd * (R + 6 + m[0] * 58), -hgt + m[1] * (hgt + 2), 1.6 + m[2] * 2, 1.6) } c.restore()
      c.lineWidth = 2; c.strokeStyle = INK; c.stroke()
    }
    const fx = W * .14, top = -122, fi = ras(ME.cc)
    c.fillStyle = "rgba(30,20,12,.25)"; c.beginPath(); c.ellipse(fx + 10, 2, 18, 3, 0, 0, Math.PI * 2); c.fill()
    c.beginPath(); c.roundRect(fx - 2, top, 4, 124, 2); c.fillStyle = "#d8d2c4"; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke()
    c.beginPath(); c.arc(fx, top - 3, 4, 0, Math.PI * 2); c.fillStyle = "#e8b64a"; c.fill(); c.stroke()
    if (fi) { const fw = 50, fh = fw * fi.height / fi.width, n = 25; for (let i = 0; i < n; i++) { const u = i / n, off = Math.sin(tk * .09 - i * .45) * 3.2 * u, sh = 1 - .12 * Math.max(0, Math.sin(tk * .09 - i * .45 + 1)); c.drawImage(fi, u * fi.width, 0, fi.width / n + 1, fi.height, fx + 2 + u * fw, top + 4 + off, fw / n + .6, fh); if (sh < 1) { c.fillStyle = `rgba(0,0,0,${(1 - sh) * 1.6})`; c.fillRect(fx + 2 + u * fw, top + 4 + off, fw / n + .6, fh) } } }
  }

  function view(c: CanvasRenderingContext2D, top: number, bot: number) {
    if (top < 0) sky(c, top)
    const sy0 = Math.max(0, (top + TOP) * S), sy1 = Math.min(front.height, (bot + TOP) * S)
    if (sy1 > sy0) {
      const wy = sy0 / S - TOP, wh = (sy1 - sy0) / S
      c.drawImage(back, 0, sy0, front.width, sy1 - sy0, 0, wy, W, wh)
      const a = Math.max(2, top), b = carved
      if (b > a) {
        const cx = W / 2
        for (const [x0, x1] of [[cx - R - 2, cx - R + 22], [cx + R + 2, cx + R - 22]]) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, "rgba(8,4,2,.9)"); g.addColorStop(1, "rgba(8,4,2,0)"); c.fillStyle = g; c.fillRect(Math.min(x0, x1), a, 22, b - a) }
        const g2 = c.createLinearGradient(0, b - 50, 0, b); g2.addColorStop(0, "rgba(8,4,2,0)"); g2.addColorStop(1, "rgba(8,4,2,.55)"); c.fillStyle = g2; c.fillRect(cx - R, b - 50, R * 2, 50)
      }
      c.drawImage(front, 0, sy0, front.width, sy1 - sy0, 0, wy, W, wh)
    }
    if (bot > 0) {
      if (SKY.k === "night") { const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, "rgba(14,22,46,.45)"); g.addColorStop(1, "rgba(14,22,46,0)"); c.fillStyle = g; c.fillRect(0, Math.max(0, top), W, 260) }
      c.fillStyle = darkG; c.fillRect(0, Math.max(0, top), W, bot - Math.max(0, top))
      if (bot > CRUST - 400) {
        c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = glowG; c.fillRect(0, Math.max(top, CRUST - 600), W, bot - Math.max(top, CRUST - 600))
        const pulse = .5 + .5 * Math.sin(tk * .05); c.lineCap = "round"
        for (const p of veins) { if (p[p.length - 1][1] < top - 40 || p[0][1] > bot + 40) continue; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = `rgba(255,130,40,${.1 + .16 * pulse})`; c.lineWidth = 7; c.stroke() }
        if (bot > MANT) for (let i = 0; i < 12; i++) { const y = MANT + 70 + i * 100, x = (i * 97 + 40) % W, dir = i % 2 ? 1 : -1; if (y < top - 70 || y > bot + 70) continue; c.strokeStyle = `rgba(255,235,160,${.16 + .12 * Math.sin(tk * .04 + i)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 22 + i % 3 * 12, tk * .012 * dir + i, tk * .012 * dir + i + 2.3); c.stroke(); c.beginPath(); c.arc(x, y, 10 + i % 3 * 6, -tk * .02 * dir + i, -tk * .02 * dir + i + 1.6); c.stroke() }
        if (geode && geode.y > top && geode.y < bot) for (let i = 0; i < 5; i++) { const a = tk * .02 + i * 1.3, x = geode.x + Math.cos(a * 1.7) * 24, y = geode.y + Math.sin(a * 2.3) * 12, s = (Math.sin(tk * .1 + i) + 1) * 2.5; c.strokeStyle = "rgba(230,210,255,.9)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke() }
        c.restore()
      }
    }
    if (top < 60 && bot > -200) surface(c)
  }

  function drill(c: CanvasRenderingContext2D, x: number, tip: number, sc = 1, mini = false) {
    c.save(); c.translate(x, tip); c.scale(sc, sc)
    const ay = -74, deep = Math.min(1, Math.max(0, (drillY - CRUST * .9) / 900))
    if (!mini && drillY > 40) { c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(0, ay - 18, 4, 0, ay + 70, 170); g.addColorStop(0, "rgba(255,236,180,.26)"); g.addColorStop(1, "rgba(255,236,180,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(-8, ay - 22); c.lineTo(-90, ay + 190); c.lineTo(90, ay + 190); c.lineTo(8, ay - 22); c.fill(); c.restore() }
    const cone = () => { c.beginPath(); c.moveTo(-21, -44); c.quadraticCurveTo(0, -48, 21, -44); c.lineTo(2, -1); c.quadraticCurveTo(0, 2, -2, -1); c.closePath() }
    c.save(); cone()
    const mg = c.createLinearGradient(-21, 0, 21, 0); mg.addColorStop(0, "#eef0f0"); mg.addColorStop(.45, "#b9c0c2"); mg.addColorStop(1, "#646c70"); c.fillStyle = mg; c.fill(); c.clip()
    c.fillStyle = "rgba(30,36,40,.4)"
    const ph = spin % 11
    for (let y = -62 + ph; y < 10; y += 11) { c.beginPath(); c.moveTo(-26, y); c.lineTo(26, y - 9); c.lineTo(26, y - 5); c.lineTo(-26, y + 4); c.fill() }
    if (deep > 0) { const hg = c.createLinearGradient(0, -30, 0, 0); hg.addColorStop(0, "rgba(255,90,30,0)"); hg.addColorStop(1, `rgba(255,${120 + deep * 80 | 0},40,${.35 + deep * .55})`); c.fillStyle = hg; c.fillRect(-25, -46, 50, 48) }
    c.restore()
    cone(); c.lineWidth = 2.6; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke()
    c.beginPath(); c.roundRect(-19, -53, 38, 10, 3); c.fillStyle = "#e8b64a"; c.fill(); c.stroke(); c.fillStyle = "rgba(120,70,10,.4)"; c.fillRect(-17, -47, 34, 3)
    if (spinV > .5 && !mini) { c.lineWidth = 2.2; c.strokeStyle = "rgba(255,248,230,.85)"; c.lineCap = "round"; for (const [yy, w] of [[-36, 31], [-20, 23]]) { const a = (spin * .25) % (Math.PI * 2); c.beginPath(); c.ellipse(0, yy, w, 6, 0, a, a + 2.4); c.stroke() } }
    const sq = land > 0 ? 1 - Math.sin(land / 14 * Math.PI) * .16 : 1
    c.save(); c.translate(0, ay + (1 - sq) * 20); c.scale(1 + (1 - sq) * .6, sq)
    c.lineWidth = 5; c.strokeStyle = INK; wob(c, avPts, 1); c.stroke()
    const fi = img(ME.cc)
    c.save(); wob(c, avPts, 1); c.clip()
    if (ok(fi)) { const h = 50, w = h * fi.naturalWidth / fi.naturalHeight; c.drawImage(fi, -w / 2 - 4, -h / 2 + 2, w, h) } else { c.fillStyle = "#4e7690"; c.fill() }
    const sh = c.createLinearGradient(-20, -20, 22, 22); sh.addColorStop(0, "rgba(255,255,255,.18)"); sh.addColorStop(.6, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.3)"); c.fillStyle = sh; c.fillRect(-30, -30, 60, 60)
    c.restore()
    c.beginPath(); c.moveTo(-25, -6); c.quadraticCurveTo(-24, -31, 0, -32); c.quadraticCurveTo(24, -31, 25, -6); c.quadraticCurveTo(0, -11, -25, -6); c.fillStyle = "#e8b64a"; c.fill(); c.lineWidth = 2.6; c.stroke()
    c.save(); c.clip(); c.fillStyle = "rgba(120,70,10,.35)"; c.beginPath(); c.ellipse(10, -8, 22, 12, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "rgba(255,250,220,.5)"; c.fillRect(-16, -27, 10, 3); c.restore()
    c.beginPath(); c.arc(0, -22, 6, 0, Math.PI * 2); c.fillStyle = "#fff6d0"; c.fill(); c.stroke()
    if (deep > .15 && !mini) for (const sd of [-1, 1]) { const k = ((tk * .035 + (sd > 0 ? .5 : 0)) % 1), dx = sd * (22 + k * 3), dy = -4 + k * 22; c.globalAlpha = 1 - k; c.beginPath(); c.moveTo(dx, dy - 5); c.quadraticCurveTo(dx + 3.5, dy, dx, dy + 3); c.quadraticCurveTo(dx - 3.5, dy, dx, dy - 5); c.fillStyle = "#bfe6ff"; c.fill(); c.lineWidth = 1.2; c.stroke(); c.globalAlpha = 1 }
    c.restore(); c.restore()
  }

  function emit(n: number) {
    const L = LAY.find(l => l.n === layerAt(drillY))!, hot = drillY > CRUST, rock = drillY > 730
    for (let i = 0; i < n; i++) {
      const s = Math.random(), k = Math.random()
      let type = "chip"
      if (hot && k < .35) type = "lava"; else if (rock && k < .3) type = "spark"; else if (k < .12) type = "dust"
      parts.push({ type, x: W / 2 + (Math.random() - .5) * 18, y: drillY - 4, vx: (Math.random() - .5) * (type === "spark" ? 11 : 7), vy: -2 - Math.random() * (type === "spark" ? 9 : 6), s: type === "dust" ? 8 + Math.random() * 12 : 1.5 + Math.random() * 4, l: type === "spark" ? 18 + Math.random() * 14 : 40 + Math.random() * 40, c: `rgb(${L.a.map(v => Math.min(255, v * (.6 + s * .7)) | 0)})`, r: Math.random() * 6 })
    }
  }
  function drawParts(c: CanvasRenderingContext2D) {
    for (const p of parts) {
      if (p.type === "ember") { const a = Math.min(1, p.l / 50); c.fillStyle = `rgba(255,200,90,${.35 * a})`; c.beginPath(); c.arc(p.x, p.y, p.s * 2.6, 0, Math.PI * 2); c.fill(); c.fillStyle = `rgba(255,250,215,${a})`; c.beginPath(); c.arc(p.x, p.y, p.s, 0, Math.PI * 2); c.fill() }
      else if (p.type === "spark") { c.strokeStyle = `rgba(255,${200 + Math.random() * 55 | 0},120,${Math.min(1, p.l / 12)})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 1.6, p.y - p.vy * 1.6); c.stroke() }
      else if (p.type === "lava") { c.fillStyle = "rgba(255,140,40,.9)"; c.beginPath(); c.arc(p.x, p.y, p.s * .8, 0, Math.PI * 2); c.fill(); c.fillStyle = "rgba(255,230,150,.9)"; c.beginPath(); c.arc(p.x - .5, p.y - .5, p.s * .35, 0, Math.PI * 2); c.fill() }
      else if (p.type === "dust") { c.fillStyle = `rgba(190,160,120,${.12 * p.l / 80})`; c.beginPath(); c.arc(p.x, p.y, p.s + (80 - p.l) * .2, 0, Math.PI * 2); c.fill() }
      else { c.save(); c.translate(p.x, p.y); c.rotate(p.r + tk * .12); c.fillStyle = p.c; c.beginPath(); c.moveTo(-p.s / 2, -p.s / 3); c.lineTo(p.s / 3, -p.s / 2); c.lineTo(p.s / 2, p.s / 3); c.lineTo(-p.s / 4, p.s / 2); c.fill(); c.restore() }
    }
  }

  const pk = $(".dg-pk"), ask = $(".dg-ask"), res = $(".dg-res"), go = $<HTMLButtonElement>(".dg-go"), inp = $<HTMLInputElement>(".dg-a")

  function frame() {
    if (dead) return
    tk++
    if (!ready) { raf = requestAnimationFrame(frame); return }
    {
      const n = performance.now(), dt = tlast ? Math.min(.1, (n - tlast) / 1000) : 0
      tlast = n
      if (mode === "play" && !busy && qi < QS.length && !pk.classList.contains("on") && !document.hidden) { tleft = Math.max(0, tleft - dt); fuel(); if (tleft <= 0) timeout() }
    }
    const cx = W / 2
    if (mode === "play") {
      if (wind > 0) { wind--; spinV = Math.min(2.2, spinV + .16); shake = reduce ? 0 : .8 + (16 - wind) * .08; if (tk % 2 === 0) parts.push({ type: "dust", x: cx + (Math.random() - .5) * 50, y: drillY - 4, vx: (Math.random() - .5) * 2.4, vy: -.4 - Math.random(), s: 3 + Math.random() * 4, l: 75, c: "", r: 0 }); if (wind === 0 && !reduce) emit(22) }
      else if (busy && drillY < targetY) {
        const vmax = ({ 10: 4, 25: 5.5, 50: 7.5, 75: 10, 100: 13 } as Record<number, number>)[tier] || 5, step = reduce ? 60 : Math.min(vmax, 1.2 + (targetY - drillY) * .06)
        drillY = Math.min(targetY, drillY + step); carve(drillY); spinV = Math.min(1.8, spinV + .15); shake = reduce ? 0 : (tier >= 75 ? 3.4 : 1.8)
        if (!reduce) emit(tier >= 75 ? 7 : 5)
        hud(true)
        for (const f of finds) if (!f.got && drillY >= f.y - 6) { f.got = true; toastQ.push(t(f.found)) }
        if (drillY >= targetY) { land = 14; if (!reduce) for (let i = 0; i < 16; i++) { const d = i < 8 ? -1 : 1; parts.push({ type: "dust", x: cx + d * (10 + Math.random() * 12), y: drillY - 6, vx: d * (1.5 + Math.random() * 2.5), vy: -.3 - Math.random() * .6, s: 3 + Math.random() * 4, l: 70, c: "", r: 0 }) } arrive() }
      } else { spinV *= .92; shake *= .82 }
      if (clank > 0) { clank--; shake = reduce ? 0 : 4; if (clank % 3 === 0 && !reduce) for (let i = 0; i < 4; i++) parts.push({ type: "spark", x: cx + (Math.random() - .5) * 12, y: drillY - 2, vx: (Math.random() - .5) * 12, vy: -3 - Math.random() * 6, s: 2, l: 16, c: "", r: 0 }) }
      if (land > 0) land--
      spin += spinV * 3.2
      const panelV = ask.classList.contains("tuck") ? 54 : ask.offsetHeight, focus = Math.max(150, Math.min(H * .45, (H - panelV) * .66))
      camY += ((drillY - focus) - camY) * .12
      if (toastQ.length && tk > toastT) { const el = $(".dg-toast"); el.textContent = toastQ.shift()!; el.classList.remove("go"); void el.offsetWidth; el.classList.add("go"); toastT = tk + (reduce ? 60 : 150) }
    }
    parts = parts.filter(p => {
      if (p.type === "ember") { p.vx *= .965; p.vy = p.vy * .965 - .03; p.x += p.vx; p.y += p.vy; return --p.l > 0 }
      p.vy += p.type === "dust" ? -.02 : .28; p.x += p.vx; p.y += p.vy
      if (p.y > drillY - 2 && p.type !== "dust") p.vy = -Math.abs(p.vy) * .3
      if (p.y > -2 && Math.abs(p.x - cx) > R - 4) { p.vx *= -.5; p.x = cx + Math.sign(p.x - cx) * (R - 4) }
      return --p.l > 0
    })
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#1c120d"; ctx.fillRect(0, 0, W, H)
    if (mode === "play") {
      const bump = clank > 0 ? Math.sin(clank * .9) * 4 : 0
      ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake - camY); view(ctx, camY, camY + H)
      if (busy && tier >= 75 && !reduce) { ctx.strokeStyle = "rgba(255,246,225,.35)"; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const x = cx + (Math.random() - .5) * 44, y = drillY - 120 - Math.random() * 220; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40 + Math.random() * 50); ctx.stroke() } }
      drawParts(ctx); drill(ctx, cx, drillY - bump - (wind > 0 ? Math.sin((16 - wind) / 16 * Math.PI * .5) * 7 : 0))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (cele > 0) { cele--; const k = cele / 170, sy = drillY - camY - 40, rr = 60 + (1 - k) * H * 1.3; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(cx, sy, 0, cx, sy, rr); g.addColorStop(0, `rgba(255,245,200,${.6 * k})`); g.addColorStop(.35, `rgba(255,180,80,${.22 * k})`); g.addColorStop(1, "rgba(255,150,60,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = `rgba(255,240,190,${k})`; ctx.lineWidth = 4 * k + 1; ctx.beginPath(); ctx.arc(cx, sy, rr * .55, 0, Math.PI * 2); ctx.stroke(); ctx.restore() }
      ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H); place()
    } else {
      zp = Math.min(1, zp + (reduce ? 1 : 1 / 100))
      const E = (x: number) => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2, e = E(zp), zMin = H / (BOT + 300)
      if (zp >= 1) gp = Math.min(1, gp + (reduce ? 1 : 1 / 75))
      const m = E(gp), G = geo(), z = 1 + (zMin - 1) * e, top = camY + (-250 - camY) * e
      let sx = z, sy = z, ox = W / 2, oy = -top * z
      if (m > 0) { sx += (.15 - sx) * m; sy += (G.rad / CORE - sy) * m; ox += (G.cx - ox) * m; oy += (G.cy - G.rad - oy) * m }
      if (gp > 0) globe(ctx, m)
      if (m < 1) {
        if (!OC || OC.width !== cv.width || OC.height !== cv.height) { OC = document.createElement("canvas"); OC.width = cv.width; OC.height = cv.height; OX = OC.getContext("2d") }
        const o = OX!
        o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, OC.width, OC.height); o.save()
        o.setTransform(dpr * sx, 0, 0, dpr * sy, dpr * (ox - W / 2 * sx), dpr * oy)
        const vt = Math.max(-oy / sy, -260 * (1 - m) - 1), vb = (H - oy) / sy
        o.beginPath(); o.rect(-W, vt, W * 3, vb - vt); o.clip(); view(o, vt, vb); drawParts(o); drill(o, cx, drillY, 1); o.restore()
        if (m > 0) {
          // Soften the column as it shrinks into the globe: fade its sides, then a circle closing in on the globe.
          o.setTransform(dpr, 0, 0, dpr, 0, 0); o.globalCompositeOperation = "destination-in"
          const cw = W * sx, x0 = ox - cw / 2, f = Math.min(.45, .04 + m * .6), hg = o.createLinearGradient(x0, 0, x0 + cw, 0)
          hg.addColorStop(0, "rgba(0,0,0,0)"); hg.addColorStop(f, "#000"); hg.addColorStop(1 - f, "#000"); hg.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = hg; o.fillRect(0, 0, W, H)
          const rr = G.rad + (Math.hypot(W, H) * 1.2 - G.rad) * (1 - m) ** 3, rg = o.createRadialGradient(G.cx, G.cy, rr * .82, G.cx, G.cy, rr)
          rg.addColorStop(0, "#000"); rg.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = rg; o.fillRect(0, 0, W, H); o.globalCompositeOperation = "source-over"
        }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - m * m * m; ctx.drawImage(OC, 0, 0); ctx.restore()
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H)
    }
    raf = requestAnimationFrame(frame)
  }
  function place() {
    const ay = drillY - camY - 74, b = $(".dg-bub"), bw = b.offsetWidth
    b.style.left = Math.min(W / 2 + 36, W - bw - 8) + "px"; b.style.top = (ay - 46) + "px"
    const p = $(".dg-pop"); p.style.left = Math.max(8, Math.min(W - p.offsetWidth - 8, W / 2 - p.offsetWidth / 2)) + "px"; p.style.top = (ay - p.offsetHeight - 58) + "px"
    $(".dg-hud").classList.toggle("under", camY > -40)
  }

  function geo() { const avail = H - Math.min(H * .56, res.scrollHeight + 30), rad = Math.max(60, Math.min(W * .38, (avail - 74) / 2)); return { cx: W / 2, rad, cy: Math.max(rad + 44, avail / 2 + 8) } }
  function globe(c: CanvasRenderingContext2D, e: number) {
    const { cx, rad, cy } = geo()
    c.save(); c.globalAlpha = e
    const sg = c.createRadialGradient(cx, cy, rad * .3, cx, cy, rad * 1.7); sg.addColorStop(0, "rgba(255,140,60,.2)"); sg.addColorStop(1, "rgba(255,140,60,0)"); c.fillStyle = sg; c.fillRect(0, 0, W, H)
    c.translate(cx, cy)
    const r = mk(11)
    for (const [f, a1, b1] of [[1, "#8a6446", "#5a3f2a"], [.975, "#9a2e22", "#5e1a16"], [.546, "#e8822e", "#b85a20"], [.19, "#fff0b8", "#f4b23c"]] as [number, string, string][]) {
      const p = blob(r, 0, 0, rad * f, rad * f, .02, 44)
      const g = c.createRadialGradient(-rad * f * .3, -rad * f * .35, rad * f * .1, 0, 0, rad * f); g.addColorStop(0, a1); g.addColorStop(1, b1)
      c.save(); wob(c, p, 1); c.fillStyle = g; c.fill(); c.clip()
      for (let i = 0; i < 220; i++) { const an = r() * 6.3, d = r() * rad * f; c.fillStyle = `rgba(${r() < .5 ? "0,0,0" : "255,230,190"},${.06 + r() * .12})`; c.fillRect(Math.cos(an) * d, Math.sin(an) * d, 1.4 + r() * 2.6, 1.4 + r() * 2) }
      if (f < .98 && f > .5) { c.strokeStyle = "rgba(255,140,60,.25)"; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc((r() - .5) * rad * .8, (r() - .5) * rad * .8, rad * (.1 + r() * .2), r() * 6, r() * 6 + 2); c.stroke() } }
      c.restore(); wob(c, p, 1); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke()
    }
    const ig = c.createRadialGradient(0, 0, 2, 0, 0, rad * .34); ig.addColorStop(0, `rgba(255,250,215,${.6 + .3 * Math.sin(tk * .05)})`); ig.addColorStop(1, "rgba(255,220,120,0)"); c.fillStyle = ig; c.beginPath(); c.arc(0, 0, rad * .34, 0, Math.PI * 2); c.fill()
    c.font = "500 11px 'Shantell Sans',cursive"; c.textAlign = "center"; c.fillStyle = "rgba(255,240,215,.85)"
    c.fillText(t(LAYER_NAMES.Mantle).toLowerCase(), 0, rad * .86); c.fillText(t(LAYER_NAMES["Outer core"]).toLowerCase(), 0, rad * .38)
    c.fillStyle = "rgba(90,50,10,.85)"; c.fillText(t(LAYER_NAMES["Inner core"]).toLowerCase(), 0, rad * .1)
    c.setLineDash([4, 4]); c.strokeStyle = "rgba(255,246,225,.55)"; c.lineWidth = 1.4
    const ar = rad * (1 - AVG / KM); c.beginPath(); c.arc(0, 0, ar, 0, Math.PI * 2); c.stroke(); c.setLineDash([])
    c.fillStyle = "rgba(255,246,225,.85)"; c.fillText(t("today’s average"), 0, ar + 13)
    const shaft = (ang: number, km: number, me: boolean) => { const d = rad * (km / KM) * e, u = [Math.cos(ang), Math.sin(ang)], n = [-u[1], u[0]], w = me ? 4.5 : 3, ob = rad + 2, i0 = rad - d; c.beginPath(); c.moveTo(u[0] * ob + n[0] * w, u[1] * ob + n[1] * w); c.lineTo(u[0] * i0 + n[0] * w * .5, u[1] * i0 + n[1] * w * .5); c.lineTo(u[0] * i0 - n[0] * w * .5, u[1] * i0 - n[1] * w * .5); c.lineTo(u[0] * ob - n[0] * w, u[1] * ob - n[1] * w); c.closePath(); c.fillStyle = "#120a06"; c.fill(); c.lineWidth = 1.2; c.strokeStyle = me ? "#ffd36b" : "rgba(255,246,225,.6)"; c.stroke(); return [u[0] * i0, u[1] * i0] }
    const head = (x: number, y: number, cc: string, rr: number, me: boolean) => { const fi = img(cc); c.save(); c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fillStyle = "#4e7690"; c.fill(); c.clip(); if (ok(fi)) { const w = rr * 2.4 * fi.naturalWidth / fi.naturalHeight; c.drawImage(fi, x - w / 2, y - rr * 1.2, w, rr * 2.4) } c.restore(); c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.lineWidth = me ? 2.6 : 2; c.strokeStyle = me ? "#ffd36b" : INK; c.stroke() }
    FRIENDS.forEach((f, i) => {
      const a = f.a * Math.PI / 180, [x, y] = shaft(a, friendKm[i], false); head(x, y, f.cc, 8, false)
      c.fillStyle = "rgba(255,246,225,.9)"; c.font = "700 12px 'Rethink Sans',sans-serif"
      const lx = Math.cos(a) * (rad + 18), ly = Math.sin(a) * (rad + 18)
      c.textAlign = Math.cos(a) < -.2 ? "right" : Math.cos(a) > .2 ? "left" : "center"; c.fillText(f.n, lx, ly)
    })
    const [mx, my] = shaft(-Math.PI / 2, kmAt(drillY), true); head(mx, my, ME.cc, 11, true)
    c.fillStyle = "#ffd36b"; c.font = "700 13px 'Shantell Sans',cursive"; c.textAlign = "center"; c.fillText(t("Your dig"), 0, -rad - 12)
    c.restore()
  }

  // ── The game ──
  const total = () => ans.reduce((s, x) => s + x.p, 0)
  function hud(live?: boolean) {
    const y = Math.max(0, drillY)
    $(".dg-km").textContent = fmtKm(kmAt(y)) + " km"
    $(".dg-lay").textContent = y < 4 ? t("{km} km to the centre", { km: num(KM) }) : (y < CRUST ? t("Crust · {layer}", { layer: placeName(y) }) : placeName(y))
    $(".dg-ptsTag").textContent = t("{n} pts", { n: live ? Math.round(y / PX) : total() })
  }
  function fuel() {
    const f = Math.max(0, tleft / TL)
    $(".dg-fbar i").style.transform = `scaleX(${f})`
    $(".dg-tm").textContent = t("{n}s", { n: Math.ceil(tleft) })
    $(".dg-fuel").classList.toggle("low", tleft <= 10)
  }
  const deepOnes = (q: Q) => Object.entries(q.s).filter(([, p]) => p >= 75).sort(() => Math.random() - .5).slice(0, 2).map(([c]) => nm(c))
  const deepLine = (q: Q) => { const d = deepOnes(q); return d.length ? t("Deep ones: {list}", { list: d.join(", ") }) : "" }
  const lock = (b: boolean) => { busy = b; go.disabled = b }
  function timeout() {
    lock(true); sug(null); clank = 30
    say(t("Out of fuel! No dig this time."), deepLine(QS[qi]))
    ans.push({ c: null, p: 0, miss: true })
    later(() => { lock(false); next() }, 2600)
  }
  function showQ() {
    tleft = TL
    const q = QS[qi]
    $(".dg-qc").textContent = t("Question {n} of {total}", { n: qi + 1, total: QS.length })
    $(".dg-q").textContent = t(QUESTIONS[q.k].q)
    $(".dg-h").textContent = t(QUESTIONS[q.k].h)
    inp.value = ""
    inp.placeholder = t(PH[q.k] ?? (q.kind === "open" ? PH.open : PH.country))
    $(".dg-pool").textContent = q.pools.length === 1 && q.pools[0] === "countries" ? t("Countries only") : q.pools.map(p => t(POOL_NAMES[p])).join(" · ")
    tries = 0; sug(null); fuel()
    $(".dg-dots").innerHTML = QS.map((_, i) => `<i style="background:${i < ans.length ? TCOL[ans[i].p] : "transparent"}"></i>`).join("")
  }
  function say(s: string, sm?: string) {
    const b = $(".dg-bub"); b.textContent = s
    if (sm) { const e = document.createElement("small"); e.textContent = sm; b.append(e) }
    b.style.opacity = "1"
  }
  function sug(c: string | null) {
    pending = c
    $(".dg-sug").classList.toggle("on", !!c)
    if (c) $(".dg-sugT").textContent = isC(c) || !ENT[c] ? t("Did you mean {name}?", { name: nm(c) }) : t("Did you mean {name} ({kind})?", { name: nm(c), kind: whereOf(c) })
  }
  function submit(v: string) {
    if (busy || mode !== "play") return
    const q = QS[qi]
    if (o.cheat && v.trim().toLowerCase() === "x") { const s = q.s, c = Object.keys(s).sort((a, b) => s[b] - s[a] || (a.length - b.length))[0]; sug(null); answer(c); return }
    const L = lookup(v, dictFor(q))
    if (!L) {
      const typed = v.trim().slice(0, 30)
      say(q.pools.length === 1 && q.pools[0] === "countries" ? t("Hmm, I don’t know a country called “{typed}”.", { typed }) : t("I can’t find “{typed}” in the Codex.", { typed }), t("Try another spelling, or another answer."))
      return
    }
    if (L.s) { sug(choose(L.s, q, isC)); return }
    sug(null); answer(choose(L.c!, q, isC))
  }
  function answer(c: string) {
    const q = QS[qi], p = q.s[c]
    if (!p && WRONG_KIND[q.k] && isC(c)) { say(t(WRONG_KIND[q.k], { name: nm(c) }), t("That one doesn’t cost a try.")); inp.value = ""; return }
    if (!p && q.grey?.includes(c)) { say(t("{name}’s flag is too close to call on this one.", { name: nm(c) }), t("Try another. That one doesn’t cost a try.")); inp.value = ""; return }
    if (!p) {
      tries++; clank = 24
      const m = q.near?.[c] ? t(q.near[c]) : t("Clank! {name} doesn’t fit.", { name: nm(c) })
      if (tries < 2) { say(m, t("One more try.")); inp.value = ""; return }
      const dl = deepLine(q)
      say(m, dl ? `${t("No dig this time.")} ${dl}` : t("No dig this time."))
      ans.push({ c, p: 0, miss: true }); persist(); lock(true)
      later(() => { lock(false); next() }, 1700)
      return
    }
    ans.push({ c, p }); persist(); tier = p; targetY = total() * PX; lock(true)
    $(".dg-bub").style.opacity = "0"; ask.classList.add("tuck"); inp.blur()
    const pp = $(".dg-pop")
    pp.textContent = t("+{n} points!", { n: p })
    const sm = document.createElement("small"); sm.textContent = [tierName(p), pct(p)].filter(Boolean).join(" · "); pp.append(sm)
    pp.style.borderColor = pp.style.color = TCOL[p] === "#a0866a" ? "#e8d2a8" : TCOL[p]
    pp.style.fontSize = (19 + p / 14) + "px"
    pp.classList.remove("go"); void pp.offsetWidth; pp.classList.add("go")
    wind = reduce ? 0 : 16
  }
  function arrive() {
    lock(false); hud()
    const a = ans[ans.length - 1], lines = SAY[a.p], n = note(QS[qi], a.c!)
    say(t(lines[Math.random() * lines.length | 0]), n ? `${nm(a.c)}: ${n}` : nm(a.c))
    const club = qi === QS.length - 1 && drillY >= OUTER
    if (club) {
      cele = reduce ? 40 : 170; burst()
      say(drillY >= CORE - 1 ? t("DEAD CENTRE! A perfect dig.") : t("THE CORE!!"), t("Welcome to the Inner Core Club."))
      toastQ.push(t("Inner Core Club!"))
    }
    later(() => { if (!club) ask.classList.remove("tuck"); next() }, club ? 2600 : 900)
  }
  function burst() { if (reduce) return; for (let i = 0; i < 150; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 8; parts.push({ type: "ember", x: W / 2, y: drillY - 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 1.5 + Math.random() * 3, l: 70 + Math.random() * 70, c: "", r: 0 }) } }
  function next() { qi++; persist(); if (qi < QS.length) { showQ(); if (!coarse) inp.focus() } else finish() }
  let finished = false
  function finish(instant?: boolean) {
    ask.classList.remove("tuck"); ask.classList.add("hide")
    if (!finished && !instant && DOFF === 0) { finished = true; o.onFinish() }
    const run = () => {
      mode = "zoom"; zp = gp = instant ? 1 : 0
      $(".dg-hud").style.opacity = "0"; $(".dg-bub").style.opacity = "0"
      results()
      later(() => res.classList.remove("hide"), instant || reduce ? 0 : 3100)
    }
    if (instant) run(); else later(run, 1500)
  }
  const persist = () => { if (DOFF === 0) o.save(DAY, ans) }
  function hist() {
    const r = mk(SEED + 99 + DOFF), N = 21430, b = Array(10).fill(0)
    for (let i = 0; i < 2000; i++) { let g = 0; for (let k = 0; k < 4; k++) g += r(); const v = AVGPTS + (g - 2) * 150; b[Math.max(0, Math.min(9, v / 50 | 0))]++ }
    return b.map(x => Math.round(x * N / 2000))
  }
  function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e }
  function results() {
    const y = drillY, pts = total()
    $(".dg-s1").hidden = false; $(".dg-s2").hidden = true
    stats()
    $(".dg-rt").textContent = t(REACHED[layerAt(y)])
    $(".dg-rs").textContent = t("{km} of {total} km · {pts} pts · Daily Dig #{n}", { km: fmtKm(kmAt(y)), total: num(KM), pts, n: DIGNO })
    const bd = $(".dg-badge"); bd.hidden = y < OUTER; bd.textContent = pts >= 500 ? t("Dead centre · a perfect dig") : t("Inner Core Club")
    const H0 = hist(), meB = Math.min(9, pts / 50 | 0), avB = Math.min(9, AVGPTS / 50 | 0), mx = Math.max(...H0)
    const cmp = $(".dg-cmp"); cmp.textContent = ""
    for (const [v, l] of [[pts, t("Your points")], [AVGPTS, t("Today’s average")]] as [number, string][]) { const d = el("div"); d.append(el("b", "", String(v)), el("span", "", l)); cmp.append(d) }
    $(".dg-hist").innerHTML = H0.map((n, i) => `<i class="${i === meB ? "me" : i === avB ? "avg" : ""}" style="height:${Math.max(4, n / mx * 100)}%"></i>`).join("")
    const below = H0.slice(0, meB).reduce((a, b) => a + b, 0) + H0[meB] * ((pts % 50) / 50)
    const pc = Math.round(below / H0.reduce((a, b) => a + b, 0) * 100)
    const pl = $(".dg-pctl"); pl.textContent = ""
    const [before, after] = t("Deeper than {pct} of players today").split("{pct}")
    pl.append(before, el("b", "", (pc / 100).toLocaleString(locale(), { style: "percent" })), after ?? "", " ", el("span", "", t("(sample)")))
    const QA = QAVG(), rows = $(".dg-rows"); rows.textContent = ""
    ans.forEach((x, i) => {
      const d = el("div", "r"), im = el("img"), fu = furl(x.c)
      if (fu) im.src = fu; else im.style.visibility = "hidden"
      im.alt = ""
      const m = el("div"), sub = x.miss ? (x.c ? t("Didn’t fit") : t("Ran out of fuel")) : [note(QS[i], x.c!) || tierName(x.p), pct(x.p)].filter(Boolean).join(" · ")
      m.append(el("b", "", nm(x.c)), el("span", "", sub))
      const e = el("em", "", x.p ? "+" + x.p : "0"); e.append(el("small", "", t("avg {n}", { n: QA[i] })))
      d.append(im, m, e); rows.append(d)
    })
    const fd = $(".dg-finds"); fd.textContent = ""
    const got = finds.filter(f => f.got)
    if (got.length) { fd.append(el("b", "", t("Found on the way down"))); for (const f of got) fd.append(el("span", "", t(f.chip))) }
    const sr = $(".dg-src"); sr.textContent = ""
    const L: string[] = []
    for (const q of QS) for (const s of q.src) if (SOURCES[s] && !L.some(x => SOURCES[x][1] === SOURCES[s][1] && SOURCES[x][0] === SOURCES[s][0])) L.push(s)
    if (L.length) {
      sr.append(el("b", "", t("Today’s answers came from the Codex")))
      for (const s of L) { const b = el("button", "", `${t(SOURCES[s][0])} →`); b.type = "button"; b.addEventListener("click", () => o.onCodex(SOURCES[s][1])); sr.append(b) }
    }
    tick()
  }
  function board(tab: "F" | "E") {
    const pts = total(), r = mk(SEED + 7 + DOFF)
    let L: { n: string; cc: string; p: number; me?: boolean }[]
    if (tab === "F") { L = FRIENDS.map(f => ({ n: f.n, cc: f.cc, p: f.pts })); L.push({ n: "Kofi", cc: "GH", p: 210 }, { n: "Yuki", cc: "s:jp-13", p: 95 }) }
    else L = PEOPLE.slice(3, 13).map((n, i) => ({ n, cc: AVAS[i + 3], p: 500 - Math.round(i * i * 2.2 + r() * 8) }))
    L.push({ n: ME.name ? t("{name} (you)", { name: ME.name }) : t("Your dig"), cc: ME.cc, p: pts, me: true })
    L.sort((a, b) => b.p - a.p)
    const ol = $(".dg-lbL"); ol.textContent = ""
    const row = (x: typeof L[number], n: string) => {
      const li = el("li", x.me ? "me" : ""), im = el("img"); im.src = furl(x.cc); im.alt = ""
      const d = el("div"); d.append(el("b", "", x.n), el("span", "", `${fmtKm(kmAt(x.p * PX))} km · ${placeName(x.p * PX)}`))
      li.append(el("span", "n", n), im, d, el("em", "", String(x.p))); ol.append(li)
    }
    if (tab === "F") L.forEach((x, i) => row(x, String(i + 1)))
    else {
      L.filter(x => !x.me).slice(0, 10).forEach((x, i) => row(x, String(i + 1)))
      const H0 = hist(), N = H0.reduce((a, b) => a + b, 0), ab = Math.round(N * (1 - Math.min(.999, H0.slice(0, Math.min(9, pts / 50 | 0)).reduce((a, b) => a + b, 0) / N)))
      ol.append(el("li", "gap", "⋯")); row(L.find(x => x.me)!, "#" + num(Math.max(11, ab)))
    }
    $(".dg-tF").setAttribute("aria-selected", String(tab === "F")); $(".dg-tE").setAttribute("aria-selected", String(tab === "E"))
  }
  const openLb = () => { board("F"); $(".dg-lb").classList.add("on") }

  // The picture picker: every country, and every flag the questions use from the Codex.
  const PALL: [string, string, string][] = [
    ...Object.keys(NAMES).map(c => [c, nm(c), t("Country")] as [string, string, string]),
    ...Object.keys(ENT).map(id => [id, ENT[id][0], kindOf(id)] as [string, string, string]),
  ]
  const PICKS = ["US", "GB", "JP", "BR", "h:soviet-union", "x:scotland", "s:us-ca", "s:jp-13", "h:hawaii"]
  function pkList() {
    const k = norm($<HTMLInputElement>(".dg-pkQ").value), L = $(".dg-pkL"); L.textContent = ""
    const hits = (k ? PALL.filter(x => norm(x[1]).includes(k)).sort((a, b) => norm(a[1]).indexOf(k) - norm(b[1]).indexOf(k) || a[1].length - b[1].length) : PALL.filter(x => PICKS.includes(x[0]))).slice(0, 30)
    for (const [id, n, kind] of hits) {
      const b = el("button"); b.type = "button"; b.setAttribute("aria-pressed", String(ME.cc === id))
      const im = el("img"); im.src = furl(id); im.alt = ""
      const d = el("div", "", n); d.append(el("span", "", kind))
      b.append(im, d); b.addEventListener("click", () => setMe(id)); L.append(b)
    }
  }
  function setMe(id: string) {
    ME.cc = id; delete RAS[id]; delete IMG[id]; img(id)
    o.savePic(id, id === "custom" ? URLS.custom ?? null : null)
    if (mode === "play") say(t("Looking good!"), nm(id))
    pkList()
  }
  function tick() {
    const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, (m.getTime() - n.getTime()) / 6e4 | 0)
    $(".dg-next").textContent = t("Next dig in {h} h {m} min", { h: s / 60 | 0, m: s % 60 })
  }
  const tickTimer = window.setInterval(tick, 30000)
  function card() {
    const k = document.createElement("canvas"), Wc = 720, Hc = 900; k.width = Wc; k.height = Hc
    const c = k.getContext("2d")!
    c.fillStyle = "#24170f"; c.fillRect(0, 0, Wc, Hc); c.fillStyle = grain; c.fillRect(0, 0, Wc, Hc)
    const y = drillY, pts = total(), colX = 70, colW = 120, colT = 150, colH = 640
    c.fillStyle = "#fbf1de"; c.font = "700 44px 'Shantell Sans',cursive"; c.fillText(t("Daily Dig #{n}", { n: DIGNO }), colX, 90)
    c.font = "500 24px 'Rethink Sans',sans-serif"; c.fillStyle = "#d9c3a0"; c.fillText(now.toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" }), colX, 124)
    const seg: [string, number][] = [["#5c4030", .03], ["#9a6a42", .1], ["#b08a5e", .16], ["#6e6460", .2], ["#8e2a20", .3], ["#e07c2c", .2], ["#ffd27a", .1]]
    let yy = colT
    c.save(); c.beginPath(); c.roundRect(colX, colT, colW, colH, 16); c.clip()
    for (const [col, f] of seg) { c.fillStyle = col; c.fillRect(colX, yy, colW, f * colH + 1); yy += f * colH }
    c.fillStyle = "rgba(0,0,0,.55)"; const fr = Math.min(1, y / CORE); c.fillRect(colX, colT + fr * colH, colW, colH); c.fillStyle = grain; c.fillRect(colX, colT, colW, colH); c.restore()
    c.lineWidth = 4; c.strokeStyle = "#0d0805"; c.beginPath(); c.roundRect(colX, colT, colW, colH, 16); c.stroke()
    c.fillStyle = "#ffd36b"; c.beginPath(); c.moveTo(colX + colW + 8, colT + fr * colH); c.lineTo(colX + colW + 28, colT + fr * colH - 12); c.lineTo(colX + colW + 28, colT + fr * colH + 12); c.fill()
    c.fillStyle = "#fbf1de"; c.font = "800 72px 'Rethink Sans',sans-serif"; c.fillText(`${fmtKm(kmAt(y))} km`, 240, 230)
    c.font = "700 28px 'Shantell Sans',cursive"; c.fillStyle = "#ffd36b"; c.fillText(t(REACHED[layerAt(y)]), 240, 278, 440)
    c.fillStyle = "#d9c3a0"; c.font = "500 26px 'Rethink Sans',sans-serif"; c.fillText(t("{n} points", { n: pts }), 240, 320)
    if (y >= OUTER) { c.fillStyle = "#ffd36b"; c.beginPath(); c.roundRect(470, 296, 200, 36, 10); c.fill(); c.fillStyle = "#2b1d14"; c.font = "700 22px 'Shantell Sans',cursive"; c.fillText(pts >= 500 ? t("Dead centre!") : t("Inner Core Club"), 484, 321, 176) }
    ans.forEach((x, i) => {
      const ty = 400 + i * 80, fi = img(x.c)
      c.fillStyle = TCOL[x.p]; c.beginPath(); c.roundRect(240, ty - 34, 14, 52, 4); c.fill()
      if (ok(fi)) { c.drawImage(fi, 270, ty - 28, 60, 40); c.lineWidth = 2; c.strokeStyle = "#0d0805"; c.strokeRect(270, ty - 28, 60, 40) }
      c.fillStyle = "#fbf1de"; c.font = "700 26px 'Rethink Sans',sans-serif"; c.fillText(nm(x.c), 346, ty, 250)
      c.fillStyle = "#d9c3a0"; c.font = "500 20px 'Rethink Sans',sans-serif"; c.fillText(tierName(x.p), 346, ty + 24, 250)
      c.fillStyle = "#ffd36b"; c.font = "800 28px 'Rethink Sans',sans-serif"; c.textAlign = "right"; c.fillText(x.p ? "+" + x.p : "0", 660, ty + 6); c.textAlign = "left"
    })
    c.fillStyle = "#a8916f"; c.font = "700 24px 'Rethink Sans',sans-serif"; c.fillText("globalio.app", colX, 860)
    try { $<HTMLImageElement>(".dg-cardImg").src = k.toDataURL("image/png") } catch { $<HTMLImageElement>(".dg-cardImg").alt = t("Picture unavailable here") }
    $(".dg-card").classList.add("on")
  }
  const shareText = () => t("Daily Dig #{n}: {km} km down, {layer}. {pts} pts", { n: DIGNO, km: fmtKm(kmAt(drillY)), layer: placeName(drillY), pts: total() })
  function reset() {
    $(".dg-lb").classList.remove("on")
    ans = []; qi = 0; tries = 0; drillY = 0; targetY = 0; carved = 2; parts = []; mode = "play"; zp = gp = 0; W = 0
    for (const f of finds) f.got = false
    size(); camY = drillY - H * .4
    res.classList.add("hide"); ask.classList.remove("hide", "tuck"); $(".dg-hud").style.opacity = "1"
    say(ME.name ? t("Hey {name}! Ready to dig?", { name: ME.name }) : t("Ready to dig?")); hud(); showQ()
  }

  // ── Wiring ──
  on($("form"), "submit", (e: Event) => { e.preventDefault(); submit(inp.value) })
  on($(".dg-sugY"), "click", () => { const c = pending; sug(null); if (c) answer(c) })
  on($(".dg-sugN"), "click", () => { sug(null); inp.focus() })
  on(inp, "input", () => { if (pending) sug(null) })
  on($(".dg-backb"), "click", () => o.onBack())
  on($(".dg-again"), "click", reset)
  on($(".dg-nx"), "click", () => { $(".dg-s1").hidden = true; $(".dg-s2").hidden = false; res.scrollTop = 0 })
  on($(".dg-back"), "click", () => { $(".dg-s1").hidden = false; $(".dg-s2").hidden = true })
  on($(".dg-lbB"), "click", openLb); on($(".dg-lbB2"), "click", openLb)
  on($(".dg-lbX"), "click", () => $(".dg-lb").classList.remove("on"))
  on($(".dg-tF"), "click", () => board("F")); on($(".dg-tE"), "click", () => board("E"))
  on($(".dg-pick"), "click", () => { $<HTMLInputElement>(".dg-pkQ").value = ""; pkList(); pk.classList.add("on") })
  on($(".dg-pkX"), "click", () => pk.classList.remove("on"))
  on($(".dg-pkQ"), "input", pkList)
  on($(".dg-pkF"), "change", (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0]
    if (!f) return
    const u = URL.createObjectURL(f), i = new Image()
    i.onload = () => {
      const k = document.createElement("canvas"); k.width = 300; k.height = 200
      const g = k.getContext("2d")!, s = Math.max(300 / i.naturalWidth, 200 / i.naturalHeight)
      g.drawImage(i, 150 - i.naturalWidth * s / 2, 100 - i.naturalHeight * s / 2, i.naturalWidth * s, i.naturalHeight * s)
      URLS.custom = k.toDataURL("image/jpeg", .85); setMe("custom"); URL.revokeObjectURL(u)
    }
    i.src = u
  })
  on($(".dg-other"), "click", () => { DOFF++; pickQs(); reset() })
  on($(".dg-share"), "click", card)
  on($(".dg-closeC"), "click", () => $(".dg-card").classList.remove("on"))
  on($(".dg-copyT"), "click", async () => {
    const b = $(".dg-copyT")
    try { await navigator.clipboard.writeText(`${shareText()} globalio.app`); b.textContent = t("Copied") } catch { b.textContent = t("Can’t copy here") }
    later(() => b.textContent = t("Copy text"), 1600)
  })
  root.querySelectorAll(".edgeQ").forEach(p => { const r = mk(5); let d = "M0 14 L0 7"; for (let x = 8; x <= 400; x += 8) d += ` L${x} ${(3 + r() * 6).toFixed(1)}`; p.setAttribute("d", d + " L400 14Z") })

  function size() {
    const w = root.clientWidth, h = root.clientHeight
    if (!w || !h) return
    dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr; H = h
    if (w !== W) { W = w; S = Math.min(dpr, 1.5); build() }
    ready = true
  }
  const ro = new ResizeObserver(size); ro.observe(root)

  // Start: pick up today's answers if the player has been here already.
  size()
  const sv = o.saved
  if (sv && sv.day === DAY && Array.isArray(sv.ans)) {
    ans = sv.ans.filter(x => x && (!x.c || NAMES[x.c] || ENT[x.c]) && [0, 10, 25, 50, 75, 100].includes(x.p)).slice(0, QS.length)
    qi = ans.length; drillY = targetY = total() * PX
    if (W) { carve(drillY); for (const f of finds) if (f.y <= drillY) f.got = true }
  }
  camY = drillY - H * .4; hud()
  if (qi >= QS.length) finish(true)
  else { showQ(); say(qi ? t("Back for more?") : ME.name ? t("Hey {name}! Ready to dig?", { name: ME.name }) : t("Ready to dig?")) }
  raf = requestAnimationFrame(frame)

  return () => {
    dead = true; cancelAnimationFrame(raf); ro.disconnect(); clearInterval(tickTimer)
    timers.forEach(clearTimeout); offs.forEach(f => f())
    root.textContent = ""; root.classList.remove("dig")
  }
}
