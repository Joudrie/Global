// The text a player shares from a game's result screen (Share result, in
// components/gameUi.tsx). One format for every game, Wordle style:
//
//   🌍 Globalio · Silhouette
//   7/10 · 820 pts
//   🟩🟩🟥🟩🟩🟩🟥🟩🟩🟩
//   https://globalio.app/?play=silhouette
//
// Short (at most SHARE_MAX characters), spoiler-free (a game passes numbers
// and right/wrong marks, never the answers) and ending in a link that opens
// the same game. Pure, with no DOM, so scripts/share.test.mjs can test it.
//
// In another language the words are that language's (the game's title, "pts",
// the day, the quiz's flavour line); the link, ids and analytics names never
// change.

import type { ShareResult } from "./storage"
import { GAMES, TOOLS } from "../ui/registry"
import { t, msg, num, lang, locale } from "../i18n"

/** The production site. Share links always point here, even from the test
 *  site: that's where a friend should land. Origin and path are one literal
 *  on purpose: scripts/test-site.mjs rebases root paths such as /?play that
 *  open a string onto /Global/, so a string holding only the path would turn
 *  into https://globalio.app/Global/?play=…, which doesn't exist. */
const PLAY_URL = "https://globalio.app/?play="

/** Switch for share links, on since globalio.app moved to GitHub Pages
 *  (2026-11-30) with the /play/ pages. When true, a game's link is its own page on globalio.app, https://globalio.app/play/<id>/
 *  (built by scripts/prerender.mjs, with the game's title, description and
 *  share card), so a pasted link previews as that game instead of the generic
 *  home card; the page's Play now button opens the game. Turn it on only once
 *  globalio.app has been deployed with those pages: until then they exist only
 *  on the test site. One literal for the same reason as PLAY_URL. */
export const PLAY_PAGES_LIVE = true
const PAGE_URL = "https://globalio.app/play/"
/** Ids with a page under PAGE_URL: every game and tool. The daily, Quick Play
 *  and old ids that now open another game keep their ?play= link. */
const PAGE_IDS = new Set([...GAMES, ...TOOLS].map(e => e.id))

/** Longest share text, in UTF-16 units (an emoji square counts 2, as on X). */
export const SHARE_MAX = 280
/** Right/wrong squares per line, and the most rounds drawn at all (a 197-flag
 *  set would be far too long; its score says enough). */
const ROW = 10
const MAX_ROUNDS = 30

export const RIGHT = "\u{1F7E9}" // 🟩
export const WRONG = "\u{1F7E5}" // 🟥

/** The link that opens a game: `?play=<registry id>` (App.tsx readDeepLink),
 *  or the game's own page once PLAY_PAGES_LIVE is on. `pagesLive` is for the
 *  tests; the app always leaves it to the switch. */
export const gameLink = (id: string, pagesLive: boolean = PLAY_PAGES_LIVE): string =>
  pagesLive && PAGE_IDS.has(id) ? `${PAGE_URL}${encodeURIComponent(id)}/` : PLAY_URL + encodeURIComponent(id)

export interface ShareResultInput {
  /** Registry id (or daily, quickplay): the link opens it. From the game's
   *  context (ui/gameContext.ts) when left out. */
  id?: string
  /** The game's name. From the game's context when left out. */
  title?: string
  /** A daily puzzle's day (YYYY-MM-DD), so friends know it's the same one. */
  date?: string
  /** The headline: 7 (with total 10 → "7/10"), or a ready-made "Level 4". */
  score?: number | string
  total?: number
  /** Points, shown as "1,240 pts". */
  points?: number
  /** Short extras: "Hard", "3 strikes", "Best 12". Never an answer. */
  details?: (string | false | null | undefined)[]
  /** One mark per round, right or wrong: drawn as 🟩/🟥 in rows of ten. */
  rounds?: boolean[]
  /** Ready-made emoji rows instead of `rounds` (Flagle's clue grid). */
  grid?: string[]
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
/** "2026-11-30" → "Nov 30, 2026", in German "30. Nov. 2026" (anything else
 *  is shown as given). */
export function shareDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m || +m[2] < 1 || +m[2] > 12) return iso
  const english = `${MONTHS[+m[2] - 1]} ${+m[3]}, ${m[1]}`
  if (lang() === "en") return english
  try {
    return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" })
  } catch {
    return english
  }
}

/** Right/wrong marks as rows of squares; none past MAX_ROUNDS. */
export function roundRows(rounds: boolean[] | undefined): string[] {
  if (!rounds?.length || rounds.length > MAX_ROUNDS) return []
  const rows: string[] = []
  for (let i = 0; i < rounds.length; i += ROW) rows.push(rounds.slice(i, i + ROW).map(r => (r ? RIGHT : WRONG)).join(""))
  return rows
}

/** The score line: "7/10 · 820 pts · Hard" ("7/10 · 820 Pkt. · Schwer"). */
export function scoreLine(r: ShareResultInput): string {
  const score = r.score == null || r.score === "" ? "" : r.total != null ? `${r.score}/${r.total}` : String(r.score)
  const parts = [score, r.points != null ? t("{n} pts", { n: num(r.points) }) : "", ...(r.details ?? [])]
  return parts.filter((p): p is string => typeof p === "string" && p.trim() !== "").join(" · ")
}

/** The whole share text, at most SHARE_MAX long: the grid goes first if it
 *  doesn't fit, then the score line is shortened. The link always stays. */
export function shareResultText(r: ShareResultInput & { id: string; title: string }): string {
  const head = ["\u{1F30D} Globalio", t(r.title), r.date ? shareDate(r.date) : ""].filter(Boolean).join(" · ")
  const link = gameLink(r.id)
  let line = scoreLine(r)
  let grid = r.grid ?? roundRows(r.rounds)
  const join = () => [head, line, ...grid, link].filter(Boolean).join("\n")
  let text = join()
  if (text.length > SHARE_MAX) { grid = []; text = join() }
  if (text.length > SHARE_MAX) {
    const room = Math.max(0, line.length - (text.length - SHARE_MAX) - 1)
    line = room > 0 ? `${line.slice(0, room).trimEnd()}…` : ""
    text = join()
  }
  // A title can't be long enough to matter, but never break the cap.
  return text.length > SHARE_MAX ? [head.slice(0, SHARE_MAX - link.length - 2) + "…", link].join("\n") : text
}

// ── Quiz results (the Daily Game, Quick Play, flag sets) ─────────────────
// A distinct, Wordle-style flavour line for each score out of 10.
const SHARE_PHRASES = [
  msg("Blanked! 🌑 The atlas wins this round."), // 0
  msg("A flicker of recognition 🌱"),            // 1
  msg("Finding my bearings 🧭"),                 // 2
  msg("The map's coming into focus 🗺️"),        // 3
  msg("Getting warmer 🚩"),                      // 4
  msg("Dead even with the flags ⚖️"),            // 5
  msg("More right than wrong 📈"),               // 6
  msg("Sharp eyes 🔥"),                          // 7
  msg("Flag connoisseur 🌟"),                    // 8
  msg("So close to flawless 🦅"),                // 9
  msg("Flawless! A true vexillologist 🏆"),      // 10
]

// Pick the flavour line for a score (scales to a 0-10 tier if the quiz isn't out of 10).
export function scorePhrase(score: number, total: number): string {
  const idx = total === 10 ? score : Math.round((score / total) * 10)
  return SHARE_PHRASES[idx] ? t(SHARE_PHRASES[idx]) : ""
}

/** The game a saved quiz result links to. Results saved before they carried
 *  an id link the daily, or else Quick Play. */
export const resultGameId = (result: ShareResult): string =>
  result.id ?? (result.game === "Daily Game" ? "daily" : "quickplay")

/** Share text for a quiz result (the Daily Game, Quick Play, a flag set), in
 *  the same format as every other game's. The daily names its day and
 *  streak, so friends know it's the same ten flags. */
export function quizShareText(result: ShareResult): string {
  const id = resultGameId(result)
  const daily = id === "daily"
  const outOf = /^(\d+)\/(\d+)$/.exec(result.score)
  return shareResultText({
    id, title: result.game,
    date: daily ? result.date : undefined,
    score: result.score,
    details: [
      outOf ? scorePhrase(+outOf[1], +outOf[2]) : null,
      daily && result.streak && result.streak > 1 ? `\u{1F525} ${t("{n}-day streak", { n: result.streak })}` : null,
    ],
    rounds: result.emojiGrid.map(e => e === RIGHT),
  })
}
