import { memo, useState, useRef, useEffect, useLayoutEffect, useReducer } from "react"
import { TODAY_HERO_TEST, UI_OVERHAUL_TEST } from "../features"
import type { CSSProperties, ReactNode, PointerEvent as ReactPointerEvent } from "react"
import { FLAGS } from "../data/flags"
import type { AppState } from "../utils/storage"
import { dayIndex } from "../utils/prng"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import { groupsFor, REGISTRY, GAMES, GAME_COUNT, TOOLS, trendingGames, creatorPicks, allGamesAZ } from "../ui/registry"
import type { Entry } from "../ui/registry"
import { FavoriteStar, SectionHeader } from "./ui"
import { FlagTile } from "./FlagTile"
import { ChevronRight, Crown, LayoutGrid, Star } from "lucide-react"
import { FAVORITES_EVENT, readFavorites, readPlayCounts, setFavorite, rankFavorites, hasUsedFavorites } from "../utils/favorites"
import { LineIcon, ChevronDownIcon, SearchIcon, ShuffleIcon, TrendingUpIcon } from "./icons"
import { GamePoster } from "./GamePoster"
import AdBox from "./AdBox"
import { AD_SLOTS } from "../ads"
import { punct, t } from "../i18n"
import { tr } from "../i18n/react"
import { normName } from "../utils/pickOnEnter"

// The Play tab (MainTabs.tsx loads it when it's first opened): every game's
// poster lives here, not in the home screen's first load.

// Desktop (fine-pointer) detection, as in MainTabs.tsx: the hint under the
// Trending deck says "hover" or "tap". Evaluated once; a device doesn't change class.
// The UI overhaul's Play (src/features.ts → UI_OVERHAUL_TEST), read once.
const SLIM = UI_OVERHAUL_TEST()
const HAS_MOUSE = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: fine)").matches

/* ── Favourites: the games a player starred (utils/favorites.ts), most played
   first. Redraws when a star changes anywhere (or in another tab). Starring a
   game can add or remove the whole Favourites row under the Trending deck; the
   page scrolls by the same amount, so the star just tapped stays under the
   finger instead of jumping. ──────────────────────────────────────────────── */
interface Fav { on: (id: string) => boolean; toggle: (id: string, el: HTMLElement) => void }
function useFavoriteGames() {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === "globalio_favorites" || e.key === "globalio_playcounts") bump() }
    window.addEventListener(FAVORITES_EVENT, bump)
    window.addEventListener("storage", onStorage)
    return () => { window.removeEventListener(FAVORITES_EVENT, bump); window.removeEventListener("storage", onStorage) }
  }, [])
  const marks = readFavorites()
  const anchor = useRef<{ el: HTMLElement; top: number } | null>(null)
  useLayoutEffect(() => {
    const a = anchor.current
    anchor.current = null
    if (!a || !a.el.isConnected) return
    const scroller = a.el.closest("main")
    const moved = a.el.getBoundingClientRect().top - a.top
    if (scroller && Math.abs(moved) > 1) scroller.scrollTop += moved
  })
  const fav: Fav = {
    on: id => marks[id]?.on === true,
    toggle: (id, el) => {
      anchor.current = { el, top: el.getBoundingClientRect().top }
      setFavorite(id, marks[id]?.on !== true)
    },
  }
  const findable = [...GAMES, ...TOOLS]
  const games = rankFavorites(marks, readPlayCounts())
    .map(id => findable.find(e => e.id === id))
    .filter((e): e is Entry => !!e)
  return { fav, games, used: hasUsedFavorites(marks) }
}

/* ── One poster moves at a time (the UI overhaul). The Trending deck's top
   card plays while it's on screen. Once it's scrolled away, the tiles on screen
   take turns, in order, a few seconds each: the one whose turn it is gets
   .poster-live, the class the poster animations run under (index.css → "Game
   posters"). A mouse over a tile gives it the turn at once. Nothing runs
   under reduced motion, or while the page is hidden. ─────────────────────── */
const SPOTLIGHT_MS = 4500
function usePosterSpotlight(root: { current: HTMLElement | null }, on: boolean) {
  useEffect(() => {
    const el = root.current
    if (!on || !el || typeof window === "undefined" || !window.matchMedia) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let lit: Element | null = null, hovered: Element | null = null
    const light = (next: Element | null) => {
      if (next === lit) return
      lit?.classList.remove("poster-live")
      next?.classList.add("poster-live")
      lit = next
    }
    const onScreen = (node: Element) => {
      const r = node.getBoundingClientRect()
      return r.height > 0 && r.top >= 56 && r.bottom <= window.innerHeight - 56
    }
    const turn = () => {
      if (document.visibilityState !== "visible") return light(null)
      if (hovered && el.contains(hovered)) return light(hovered)
      const deck = el.querySelector("[data-deck-live]")
      if (deck) { const r = deck.getBoundingClientRect(); if (r.bottom > 120 && r.top < window.innerHeight - 120) return light(null) }
      const seen = [...el.querySelectorAll("[data-poster]")].filter(onScreen)
      if (!seen.length) return light(null)
      const at = lit ? seen.indexOf(lit) : -1
      light(seen[(at + 1) % seen.length])
    }
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      hovered = (e.target as Element | null)?.closest?.(".fav-tile")?.querySelector("[data-poster]") ?? null
      if (hovered) light(hovered)
    }
    el.addEventListener("pointerover", over)
    const first = window.setTimeout(turn, 900)
    const timer = window.setInterval(turn, SPOTLIGHT_MS)
    return () => { window.clearTimeout(first); window.clearInterval(timer); el.removeEventListener("pointerover", over); light(null) }
  }, [root, on])
}

/* ── PLAY — the game browser. A flag-forward Game-of-the-Day hero sits above
   the fold (one tap to play), then locally-derived personal rails (jump back
   in · because-you-played · most loved), the learning spine, the full
   catalogue by category, and a daily discovery rail. The rough/niche games
   live in the collapsible Beta Sandbox at the very bottom — nothing is ever
   deleted, only re-ranked. ─────────────────────────────────────────────── */
export default function PlayTab({ launch, state, today }: { launch: (e: Entry) => void; state: AppState; today: string }) {
  const [sandboxOpen, setSandboxOpen] = useState(false)
  const [q, setQ] = useState("")
  const [activeGroup, setActiveGroup] = useState<string | null>(null)
  const { fav, games: favorites, used: usedFavorites } = useFavoriteGames()

  const all = REGISTRY.filter(r => r.tab === "play")
  const playable = all.filter(r => !r.sandbox)
  const sandbox = all.filter(r => r.sandbox)
  // Every game tile on Play, with its favourite star.
  const tile = (e: Entry, accent: string, style?: CSSProperties) => (
    <FlagTile key={e.id} id={e.id} title={t(e.title)} subtitle={t(e.subtitle)} accent={accent} onClick={() => launch(e)} style={style}
      favorite={fav.on(e.id)} onFavorite={el => fav.toggle(e.id, el)} />
  )
  const categoryGroups = groupsFor("play").filter(g => !g.entries[0].sandbox)

  // Local personalization, all derived on-device from recently-played ids.
  const dayIdx = dayIndex(today)
  // Trending deck — featured A-tier games lead, then a stable weekly rotation.
  // Real or Bot is pinned to the opening card and GeoPaint to the second, both
  // by request — the weekly shuffle only reorders everything behind them.
  const trending = (() => {
    const list = trendingGames(Math.floor(dayIdx / 7))
    const pin = (id: string, pos: number) => {
      const at = list.findIndex(e => e.id === id)
      const it = at >= 0 ? list.splice(at, 1)[0] : REGISTRY.find(e => e.id === id)
      if (it) list.splice(Math.min(pos, list.length), 0, it)
    }
    pin("geopaint", 0)
    pin("flagstudio", 0)
    pin("realorbot", 0) // last pin wins the front: Real or Bot, Flag Studio, GeoPaint
    return list
  })()

  // Surprise me picks a game, never a tool.
  const shuffleable = playable.filter(r => !r.tool)
  const shuffle = () => launch(shuffleable[Math.floor(Math.random() * shuffleable.length)])

  const learned = state.learnedFlags.length
  const learnPct = FLAGS.length ? Math.round((learned / FLAGS.length) * 100) : 0

  // Browse vs. filter: a search query or a non-"All" chip collapses the shelves
  // into a flat result grid. Search spans the *whole* catalogue (sandbox too,
  // games filed on Today such as Flag Gacha, and tools) so every game stays findable
  // by name. The All button opens every game A–Z.
  const VIEW_ALL = "__all"
  // A game is found by its English name or its name in the language in use,
  // ignoring case and accents (Flaggen-Quiz, flaggen quiz).
  const query = normName(q)
  const filtering = SLIM ? !!query || activeGroup === VIEW_ALL : !!query || activeGroup !== null
  const filtered = query
    ? [...GAMES, ...TOOLS].filter(r => normName(`${r.title} ${r.subtitle} ${t(r.title)} ${t(r.subtitle)}`).includes(query))
    : activeGroup === VIEW_ALL
      ? allGamesAZ()
      : []
  // The All page sits on its own history entry, so the phone's Back gesture
  // returns to the shelves instead of leaving the site.
  const allEntry = useRef(false)
  useEffect(() => {
    if (activeGroup === VIEW_ALL && !allEntry.current) {
      try { window.history.pushState({ globalio: "playall" }, ""); allEntry.current = true } catch { /* ignore */ }
    } else if (activeGroup !== VIEW_ALL && allEntry.current) {
      allEntry.current = false
      window.history.back()
    }
  }, [activeGroup])
  useEffect(() => {
    const onPop = () => { if (allEntry.current) { allEntry.current = false; setActiveGroup(null) } }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])
  const viewAll = () => {
    setActiveGroup(VIEW_ALL); setQ("")
    window.requestAnimationFrame(() => document.getElementById("play-top")?.scrollIntoView({ block: "start" }))
  }

  const selectChip = (group: string | null) => { setActiveGroup(group); setQ("") }
  const playRef = useRef<HTMLDivElement>(null)
  usePosterSpotlight(playRef, SLIM)

  // The UI overhaul's Play: every group as a section of the one page (All), and
  // as a chip that shows it alone. Favorites and Creator's Picks lead the chips;
  // the quick games ("More games") come last, before the A–Z index.
  const ALL_CHIP = "__browse", PICKS_CHIP = "__picks", FAVS_CHIP = "__favs", MORE_CHIP = "__more"
  const sections: { id: string; label: string; note?: string; entries: Entry[] }[] = [
    ...(favorites.length ? [{ id: FAVS_CHIP, label: t("Favorites"), note: t("Your starred games · most played first"), entries: favorites }] : []),
    { id: PICKS_CHIP, label: t("Creator's Picks"), note: t("My personal favorites · try these first"), entries: creatorPicks() },
    ...categoryGroups.map(g => ({ id: g.group, label: t(g.group), entries: g.entries })),
    ...(sandbox.length ? [{ id: MORE_CHIP, label: t("More games"), entries: sandbox }] : []),
  ]
  const chips = [{ id: ALL_CHIP, label: t("All") }, ...sections.map(sec => ({ id: sec.id, label: sec.label })), { id: VIEW_ALL, label: "A–Z" }]

  return (
    <div id="play-top" ref={playRef} className={SLIM ? "carto-slide-up pa-on" : "carto-slide-up"} style={{ display: "flex", flexDirection: "column", gap: 20, scrollMarginTop: 96 }}>
      {/* Title + Surprise me (variable-reward shuffle across the whole catalogue).
          UI overhaul (test site): no title block; Surprise me sits on the search row below. */}
      {!SLIM && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div className="geo-display" style={{ fontWeight: 800, fontSize: 26, letterSpacing: "-0.02em", color: T.text }}>{t("Play")}</div>
            <div style={{ color: T.muted, fontSize: 12.5, marginTop: 3 }}>
              {tr("{count} games · one tap to dive in", { count: <span style={{ fontFamily: FONT.mono, fontWeight: 700, color: ACCENT.play }}>{GAME_COUNT}</span> })}
            </div>
          </div>
          <button onClick={shuffle} className="geo-tap" aria-label={t("Surprise me — play a random game")}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "11px 16px", borderRadius: 999, flexShrink: 0,
              background: ACCENT.play, border: `1px solid ${ACCENT.play}`, color: T.onAccent,
              boxShadow: `0 6px 16px -8px ${tint(ACCENT.play, 0.9)}` }}>
            <ShuffleIcon size={15} color={T.onAccent} strokeWidth={1.9} />
            <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 13 }}>{t("Surprise me")}</span>
          </button>
        </div>

      )}

      {/* All (every game A–Z) to the left of the search bar, which finds any
          game by name, including everything buried in the sandbox */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {!SLIM && (() => {
          const on = !query && activeGroup === VIEW_ALL
          return (
            <button onClick={() => (on ? selectChip(null) : viewAll())} aria-pressed={on} aria-label={t("All games, A to Z")} className="geo-tap"
              style={{ flexShrink: 0, height: 44, padding: "0 16px", borderRadius: 12, whiteSpace: "nowrap",
                fontFamily: FONT.display, fontWeight: 700, fontSize: 14,
                background: on ? ACCENT.play : T.surface, color: on ? T.onAccent : T.text,
                border: `1px solid ${on ? ACCENT.play : T.line}` }}>
              {t("All")}
            </button>
          )
        })()}
        <div className="field-box" style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", height: 44, borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` }}>
          <SearchIcon size={16} color={T.dim} strokeWidth={1.6} />
          <input value={q} onChange={e => { setQ(e.target.value); if (e.target.value) setActiveGroup(null) }} placeholder={t("Find a game…")} aria-label={t("Search games")}
            style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 16 }} />
          {q && (
            <button onClick={() => setQ("")} aria-label={t("Clear search")}
              style={{ width: 44, height: 44, marginRight: -12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                color: T.dim, background: "transparent", fontSize: 18, lineHeight: 1 }}>×</button>
          )}
        </div>
        {/* UI overhaul (test site): Surprise me, here instead of beside a title.
            Under 360px its label steps aside for the search box (.pl-surprise). */}
        {SLIM && (
          <button onClick={shuffle} className="geo-tap pl-surprise" aria-label={t("Surprise me — play a random game")}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, height: 44, minWidth: 44, padding: "0 13px", borderRadius: 12, flexShrink: 0,
              background: ACCENT.play, border: `1px solid ${ACCENT.play}`, color: T.onAccent }}>
            <ShuffleIcon size={15} color={T.onAccent} strokeWidth={1.9} />
            <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 13, whiteSpace: "nowrap" }}>{t("Surprise me")}</span>
          </button>
        )}
      </div>

      {/* UI overhaul (test site): the groups as chips. All is the whole catalogue
          in grids; a chip shows that group alone; A–Z is the small-tile index. */}
      {SLIM && !query && (
        <div role="group" aria-label={t("All games")} className="pl-chips">
          {chips.map(c => {
            const on = (activeGroup ?? ALL_CHIP) === c.id
            return (
              <button key={c.id} onClick={() => (c.id === VIEW_ALL ? viewAll() : selectChip(c.id === ALL_CHIP ? null : c.id))} aria-pressed={on} className="geo-tap"
                style={{ flexShrink: 0, height: 36, padding: "0 14px", borderRadius: 999, whiteSpace: "nowrap", fontFamily: FONT.display, fontWeight: 700, fontSize: 13,
                  background: on ? ACCENT.play : T.surface, color: on ? T.onAccent : T.text, border: `1px solid ${on ? ACCENT.play : T.line}` }}>
                {c.label}
              </button>
            )
          })}
        </div>
      )}

      {filtering ? (
        filtered.length ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
            {activeGroup === VIEW_ALL && !query && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text }}>{t("All games")}</div>
                  <div style={{ color: T.muted, fontSize: 11 }}>{t("{games} games and {tools} tools · A–Z", { games: GAME_COUNT, tools: TOOLS.length })}</div>
                </div>
                <button onClick={() => selectChip(null)} className="geo-tap"
                  style={{ minHeight: 36, padding: "6px 13px", borderRadius: 999, flexShrink: 0, fontFamily: FONT.display, fontWeight: 600, fontSize: 12.5,
                    background: T.surface, color: T.muted, border: `1px solid ${T.line}` }}>
                  {t("Back")}
                </button>
              </div>
            )}
            {activeGroup === VIEW_ALL && !query ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
                {filtered.map(e => <MiniTile key={e.id} e={e} accent={e.sandbox ? T.muted : ACCENT[e.accent]} onClick={() => launch(e)} />)}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                {filtered.map(e => tile(e, e.sandbox ? T.muted : ACCENT[e.accent], { width: "100%", minWidth: 0 }))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ padding: 18, borderRadius: 12, border: `1px dashed ${T.line}`, textAlign: "center", color: T.dim, fontSize: 12 }}>
            {t("No game matches “{q}”.", { q: q.trim() })}
          </div>
        )
      ) : SLIM ? (
      <>
        {activeGroup === null && <TrendingDeck games={trending} launch={launch} fav={fav} />}
        {activeGroup === null && favorites.length === 0 && !usedFavorites && (
          <p style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, color: T.dim, fontSize: 11.5 }}>
            <Star size={13} color={T.dim} strokeWidth={1.7} aria-hidden />
            {HAS_MOUSE ? t("Hover a game and click its star to keep it up here.") : t("Tap the star on a game to keep it up here.")}
          </p>
        )}
        {sections.filter(sec => activeGroup === null ? sec.id !== PICKS_CHIP : sec.id === activeGroup).map(sec => (
          <section key={sec.id} aria-label={sec.label}>
            {/* One group alone needs no heading: its chip is lit just above. */}
            {activeGroup === null && (
              <h2 className="geo-display" style={{ display: "flex", alignItems: "baseline", gap: 8, margin: "0 0 10px", fontSize: 17, fontWeight: 800, letterSpacing: "-0.01em", color: T.text }}>
                {sec.label}
                <span style={{ fontFamily: FONT.mono, fontWeight: 600, fontSize: 12, color: T.dim }}>{sec.entries.length}</span>
              </h2>
            )}
            {activeGroup !== null && sec.note && <p style={{ margin: "0 0 10px", color: T.muted, fontSize: 12 }}>{sec.note}</p>}
            <div className={activeGroup === null ? "pl-grid" : "pl-grid pl-grid-2"}>
              {sec.entries.map(e => tile(e, e.sandbox ? T.muted : ACCENT[e.accent], { width: "100%", minWidth: 0 }))}
            </div>
          </section>
        ))}
        <AdBox slot={AD_SLOTS.playFooter} />
      </>
      ) : (
      <>
        {/* Trending this week — the swipeable flag-card deck (showpiece) */}
        <TrendingDeck games={trending} launch={launch} fav={fav} />

        {/* Favourites — the games this player starred, most played first, right
            under the Trending deck; before the first star, a one-line hint. */}
        {favorites.length > 0 ? (
          <div>
            <ShelfHead icon={<Star size={15} color={T.gold} strokeWidth={1.7} />} accent={T.gold}
              title={t("Favorites")} reason={t("Your starred games · most played first")} />
            <Rail>{favorites.map(e => tile(e, e.sandbox ? T.muted : ACCENT[e.accent]))}</Rail>
          </div>
        ) : !usedFavorites && (
          <p style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, color: T.dim, fontSize: 11.5 }}>
            <Star size={13} color={T.dim} strokeWidth={1.7} aria-hidden />
            {HAS_MOUSE ? t("Hover a game and click its star to keep it up here.") : t("Tap the star on a game to keep it up here.")}
          </p>
        )}

        {/* Creator's Picks — the creator's personal favourites, in a fixed order */}
        <div>
          <ShelfHead icon={<Crown size={15} color={T.gold} strokeWidth={1.7} />} accent={T.gold}
            title={t("Creator's Picks")} reason={t("My personal favorites · try these first")} />
          <Rail>{creatorPicks().map(e => tile(e, ACCENT[e.accent]))}</Rail>
        </div>

        {/* View all — every game and tool A–Z on one page (also the All chip) */}
        <button onClick={viewAll} className="geo-tap" aria-label={t("View all {games} games and {tools} tools, A to Z", { games: GAME_COUNT, tools: TOOLS.length })}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 14, cursor: "pointer", textAlign: "left",
            background: tint(ACCENT.play, 0.1), border: `1px solid ${tint(ACCENT.play, 0.45)}`, color: T.text }}>
          <span style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
            background: ACCENT.play, color: T.onAccent }}>
            <LayoutGrid size={20} color={T.onAccent} strokeWidth={1.8} aria-hidden />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span className="geo-display" style={{ display: "block", fontWeight: 700, fontSize: 16, color: T.text, lineHeight: 1.15 }}>{t("View all games")}</span>
            {/* The same count as the Play header (59 games), with the tools named
                apart, not one bigger number ("All 61") that disagrees with it. */}
            <span style={{ display: "block", color: T.muted, fontSize: 12, marginTop: 2 }}>{t("{games} games and {tools} tools, A–Z", { games: GAME_COUNT, tools: TOOLS.length })}</span>
          </span>
          <ChevronRight size={17} color={ACCENT.play} strokeWidth={1.6} absoluteStrokeWidth aria-hidden style={{ flexShrink: 0 }} />
        </button>

        {/* The collections — every game, filed by appetite. Each shelf swipes.
            Learn the World leads with its live mastery line; the curriculum is
            fully integrated as poster tiles like every other game. */}
        {categoryGroups.map(g => (
          <div key={g.group}>
            {g.group === "Learn the World" ? (
              <ShelfHead icon={<LineIcon name="learn" size={15} color={ACCENT.learn} />} accent={ACCENT.learn}
                title={t("Learn the World")}
                reason={learned > 0 ? t("{learned} of {total} flags learned · {pct}%", { learned, total: FLAGS.length, pct: learnPct }) : t("Structured sets with mastery tracking")} />
            ) : (
              <SectionHeader title={t(g.group)} accent={ACCENT[g.entries[0].accent]} />
            )}
            <Rail>{g.entries.map(e => tile(e, ACCENT[e.accent]))}</Rail>
          </div>
        ))}

        {/* Beta Sandbox — progressively disclosed, nothing deleted */}
        <div style={{ marginTop: 4 }}>
          <button onClick={() => setSandboxOpen(o => !o)} className="geo-tap" aria-expanded={sandboxOpen}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
              borderRadius: 12, background: T.surfaceHi, border: `1px dashed ${T.lineHi}`, textAlign: "left" }}>
            <span style={{ display: "flex", color: T.muted }}><ShuffleIcon size={18} color={T.muted} strokeWidth={1.6} /></span>
            <div style={{ flex: 1 }}>
              <div className="geo-display" style={{ fontWeight: 600, fontSize: 14, color: T.text }}>{t("More games")}</div>
              <div style={{ color: T.muted, fontSize: 10.5, marginTop: 1 }}>{t("{n} more quick games", { n: sandbox.length })}</div>
            </div>
            <span style={{ display: "flex", color: T.muted, transform: sandboxOpen ? "rotate(180deg)" : "none", transition: "transform 0.28s cubic-bezier(0.2,0.7,0.2,1)" }}>
              <ChevronDownIcon size={18} color={T.muted} strokeWidth={1.6} />
            </span>
          </button>

          {sandboxOpen && (
            <div className="carto-slide-up" style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
              {sandbox.map(e => tile(e, ACCENT[e.accent], { width: "100%" }))}
            </div>
          )}
        </div>

        {/* Scroll-to-see ad under Beta Sandbox */}
        <AdBox slot={AD_SLOTS.playFooter} />
      </>
      )}
    </div>
  )
}

/* ── The All page's tile: a small square of the game's poster with its name
   under it, four to a row, like a phone's app grid. ────────────────────── */
function MiniTile({ e, accent, onClick }: { e: Entry; accent: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="geo-tap" aria-label={`${t(e.title)}${punct(":")} ${t(e.subtitle)}`}
      style={{ minWidth: 0, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 5, padding: 0, background: "transparent", border: "none", textAlign: "center", cursor: "pointer" }}>
      <span style={{ position: "relative", display: "block", width: "100%", aspectRatio: "1 / 1", borderRadius: 14, overflow: "hidden",
        border: `1px solid ${T.line}`, background: tint(accent, 0.08) }}>
        <GamePoster id={e.id} accent={accent} variant="square" />
      </span>
      <span className="geo-display" style={{ color: T.text, fontWeight: 600, fontSize: 11, lineHeight: 1.15,
        display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>{t(e.title)}</span>
    </button>
  )
}

/* ── Horizontal swipe rail — the Netflix-style shelf used across Play. ────── */
function Rail({ children }: { children: ReactNode }) {
  return (
    <div className="carto-rail" style={{ display: "flex", gap: 10, overflowX: "auto", margin: "0 -16px", padding: "2px 16px 6px" }}>
      {children}
    </div>
  )
}

/* ── Premium shelf header — etched icon chip + serif title + a one-line reason
   (e.g. "Because you played Flagle"), with an optional trailing action. Used
   for the curated/personal shelves; the plain catalogue shelves keep the
   quieter uppercase SectionHeader so the good stuff reads louder. ─────────── */
function ShelfHead({ icon, title, reason, accent, action }: {
  icon: ReactNode; title: string; reason?: string; accent: string; action?: ReactNode
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
        <span style={{ width: 26, height: 26, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: tint(accent, 0.12), border: `1px solid ${tint(accent, 0.28)}`, color: accent }}>{icon}</span>
        <div style={{ minWidth: 0 }}>
          <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em", color: T.text, lineHeight: 1.12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
          {reason && <div style={{ color: T.muted, fontSize: 11, marginTop: 1, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{reason}</div>}
        </div>
      </div>
      {action}
    </div>
  )
}

/* ── Trending this week — the showpiece. A swipeable stack of bold, full-colour
   flag cards: flick through games like a deck of postcards, one tap to play.
   Dragging is an enhancement; explicit Play + Skip buttons, the arrow keys and
   a position counter keep every game reachable without it, and it honours
   prefers-reduced-motion (instant swap, no fly-out).

   What keeps the swipe smooth on a phone:
   - React renders the deck only when it moves on to another game. While a
     finger is down, the card's transform is written straight to the element,
     once per frame, and nothing re-renders.
   - Each card is its own GPU layer (will-change) and only its transform and
     opacity change, so moving it never repaints it.
   - Cards are keyed by game: the card behind slides up to become the top one
     instead of the top one swapping its art, and the previous game and the one
     after the visible stack wait unseen, already loaded and decoded.
   - touch-action: pan-y hands a mostly vertical drag to the page, which
     scrolls. A sideways drag follows the finger 1:1; a quick flick changes
     the card even when it's short. ──────────────────────────────────────── */
const CARD_H = 252
const POSTER_H = 114
// The poster art is laid out at 1/ART_SCALE of its frame and scaled up, so every
// flag, icon and scene is 16% bigger and GamePoster stays as it is (its hero
// variant is shared with game screens).
const ART_SCALE = 1.16
const EASE = "cubic-bezier(0.2, 0.7, 0.3, 1)" // a short ease-out
const SETTLE_MS = 220
const SLOP = 8      // px a pointer moves before it's a drag, not a tap
const FLICK = 0.3   // px/ms (300px/s): a release this fast changes the card

interface Pose { x: number; y: number; r: number; s: number; o: number; shade: number; z: number }
// Where a card rests, `off` places from the top one (0). Cards 1 and 2 peek out
// right and below, fainter; -1 (the previous game) waits invisibly under the
// top card and 3 behind card 2, so both are loaded before they show.
function restPose(off: number): Pose {
  const d = off < 0 ? 0 : Math.min(off, 2)
  return { x: d * 7, y: d * 8, r: 0, s: 1 - d * 0.03, o: off < 0 || off > 2 ? 0 : 1 - d * 0.12, shade: [0, 0.22, 0.4][d], z: off < 0 ? 1 : 10 - off }
}
// Where game i sits when game `top` is on top: 0–3 counting back, -1 for the
// previous game, null when it's not on the table.
function stackOff(i: number, top: number, n: number): number | null {
  const d = (((i - top) % n) + n) % n
  return d <= 2 ? d : d === n - 1 ? -1 : d === 3 ? 3 : null
}
const transformOf = (x: number, y: number, r: number, s: number) => `translate3d(${x}px, ${y}px, 0) rotate(${r}deg) scale(${s})`
function put(el: HTMLElement, p: Pose, ms: number) {
  el.style.transition = ms ? `transform ${ms}ms ${EASE}, opacity ${ms}ms ${EASE}` : "none"
  el.style.transform = transformOf(p.x, p.y, p.r, p.s)
  el.style.opacity = String(p.o)
  el.style.zIndex = String(p.z)
  const shade = el.querySelector<HTMLElement>("[data-shade]")
  if (shade) { shade.style.transition = ms ? `opacity ${ms}ms ${EASE}` : "none"; shade.style.opacity = String(p.shade) }
}

interface Drag { id: number; x0: number; y0: number; axis: null | "h" | "v"; dx: number; raf: number; pts: { x: number; t: number }[] }
// Release speed in px/ms over the drag's last 100ms; 0 if the finger stopped
// before it lifted.
function releaseSpeed(pts: Drag["pts"], tUp: number): number {
  const last = pts[pts.length - 1]
  if (!last || tUp - last.t > 80) return 0
  let first = last
  for (let k = pts.length - 2; k >= 0 && last.t - pts[k].t <= 100; k--) first = pts[k]
  return last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0
}

// Framed poster + caption, shared by every card in the stack. The flag sits
// inset with parchment around it (calm, not loud) and the title is the loudest
// element. Memoized: when the deck moves on, only the card that has just joined
// the stack renders its poster.
const CardFace = memo(function CardFace({ g, accent }: { g: Entry; accent: string }) {
  return (
    <>
      <div style={{ position: "relative", margin: "12px 12px 0", height: POSTER_H, borderRadius: 12, overflow: "hidden", border: `1px solid ${T.line}`, background: tint(accent, 0.08) }}>
        <div data-deck-live="" className={TODAY_HERO_TEST() ? "poster-live" : undefined} style={{ position: "absolute", left: 0, top: 0, width: `${100 / ART_SCALE}%`, height: `${100 / ART_SCALE}%`, transform: `scale(${ART_SCALE})`, transformOrigin: "0 0" }}>
          <GamePoster id={g.id} accent={accent} variant="hero" />
        </div>
        {/* Tucked into the poster's top-left corner (test site: a tag over the deck's corner instead, TrendingTag) */}
        {!TODAY_HERO_TEST() && <div style={{ position: "absolute", top: 0, left: 0, display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 11px 6px 10px",
          borderBottomRightRadius: 10, background: `${T.surface}F0`, borderRight: `1px solid ${tint(accent, 0.4)}`, borderBottom: `1px solid ${tint(accent, 0.4)}` }}>
          <TrendingUpIcon size={12} color={accent} strokeWidth={2} />
          <span className="geo-micro" style={{ fontSize: 8.5, color: accent }}>{t("Trending this week")}</span>
        </div>}
      </div>
      <div style={{ padding: "11px 16px 0" }}>
        <div className="geo-display" style={{ color: T.text, fontWeight: 800, fontSize: 25, letterSpacing: "-0.02em", lineHeight: 1.02, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{t(g.title)}</div>
        <div style={{ color: T.muted, fontSize: 12.5, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t(g.subtitle)}</div>
      </div>
    </>
  )
})

function TrendingDeck({ games, launch, fav }: { games: Entry[]; launch: (e: Entry) => void; fav: Fav }) {
  const n = games.length
  const [idx, setIdx] = useState(0)
  const cur = idx < n ? idx : 0
  const at = useRef(cur)                                   // idx, for handlers between renders
  const cards = useRef(new Map<string, HTMLDivElement>())  // game id → its card
  const drag = useRef<Drag | null>(null)
  const leaving = useRef<{ id: string; dir: number; from: number; v: number; land?: () => void } | null>(null)
  const quietUntil = useRef(0)     // a click this soon after a drag is not a tap
  const placedIdx = useRef(-1)
  const refocus = useRef<string | null>(null)
  const decoded = useRef(new WeakSet<HTMLImageElement>())
  const [reduce] = useState(() =>
    typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)

  // The cards on the table: the top one, two behind it, and the previous game
  // and the next-but-two waiting unseen. Listed in game order, which every move
  // keeps, so React never moves a card in the DOM (that would cancel its
  // transition).
  const slots: { off: number; i: number }[] = []
  for (let i = 0; i < n; i++) {
    const off = stackOff(i, cur, n)
    if (off !== null) slots.push({ off, i })
  }

  // The top card flies off the way it was pushed, then waits in its new place.
  const fly = (l: NonNullable<typeof leaving.current>) => {
    const el = cards.current.get(l.id)
    if (!el) { leaving.current = null; return }
    const to = l.dir * (el.offsetWidth + 64)
    const ms = Math.round(Math.min(260, Math.max(140, Math.abs(to - l.from) / Math.max(Math.abs(l.v), 1.8))))
    el.style.zIndex = "11"
    el.style.transition = `transform ${ms}ms ${EASE}`
    el.style.transform = transformOf(to, 0, to * 0.022, 1)
    let timer = 0
    const land = () => {
      el.removeEventListener("transitionend", onEnd)
      window.clearTimeout(timer)
      if (leaving.current === l) leaving.current = null
      const i = games.findIndex(g => g.id === l.id), off = i < 0 ? null : stackOff(i, at.current, n)
      if (off !== null) put(el, restPose(off), 0)
    }
    const onEnd = (e: TransitionEvent) => { if (e.target === el && e.propertyName === "transform") land() }
    el.addEventListener("transitionend", onEnd)
    timer = window.setTimeout(land, ms + 100)
    l.land = land
  }

  // Put each card in its place: instantly on first paint and for a card that
  // has just mounted; after a move, the cards are already on their way
  // (commit() starts them), so this only confirms where they're going.
  useLayoutEffect(() => {
    if (!n) return
    const moved = placedIdx.current !== -1 && placedIdx.current !== cur
    placedIdx.current = cur
    if (at.current >= n) at.current = cur // the list got shorter
    const l = leaving.current
    for (const { off, i } of slots) {
      const id = games[i].id, el = cards.current.get(id)
      if (!el || id === l?.id) continue
      if (off === 0 && drag.current?.axis === "h") continue // already under a finger again
      const fresh = !el.dataset.placed
      if (!fresh && !moved) continue
      el.dataset.placed = "1"
      put(el, restPose(off), moved && !fresh && !reduce ? SETTLE_MS : 0)
    }
    if (l && !l.land) fly(l)
    if (moved && refocus.current) {
      cards.current.get(games[cur].id)?.querySelector<HTMLElement>(`[data-act="${refocus.current}"]`)?.focus({ preventScroll: true })
      refocus.current = null
    }
    // Decode the waiting cards' art now, not mid-swipe.
    for (const el of cards.current.values()) {
      el.querySelectorAll("img").forEach(img => {
        if (decoded.current.has(img)) return
        decoded.current.add(img)
        img.decode().catch(() => { /* not loaded yet or failed; it paints when it can */ })
      })
    }
  })

  if (!n) return null
  const top = games[cur]
  const accent = ACCENT[top.accent]
  const topEl = () => cards.current.get(games[at.current]?.id ?? "")

  // dir: the way the top card leaves. Left (-1) is the next game, right (+1)
  // the previous one, so the deck scrolls both ways.
  const commit = (dir: number, from = 0, v = 0) => {
    if (n < 2) return
    leaving.current?.land?.()
    // Keyboard focus on the card that leaves moves to the same button on the new one.
    const f = document.activeElement
    refocus.current = f instanceof HTMLElement && f.closest("[data-top]") ? f.dataset.act ?? "skip" : null
    const was = at.current
    at.current = (was - dir + n) % n
    if (reduce) { setIdx(at.current); return }
    // Start the fly-out and slide the stack up in this frame, and re-render
    // after it: rendering first held the card still where the finger let go
    // for a few frames on a slow phone.
    const l = { id: games[was].id, dir, from, v }
    leaving.current = l
    fly(l)
    // Until React catches up, presses go to the new top card, not the old one.
    const old = cards.current.get(l.id), next = cards.current.get(games[at.current].id)
    if (old) old.style.pointerEvents = "none"
    if (next) next.style.pointerEvents = "auto"
    games.forEach((g, i) => {
      const el = cards.current.get(g.id), off = stackOff(i, at.current, n)
      if (el && g.id !== l.id && off !== null && el.dataset.placed) put(el, restPose(off), SETTLE_MS)
    })
    requestAnimationFrame(() => window.setTimeout(() => setIdx(at.current)))
  }
  const settle = (el: HTMLElement) => put(el, restPose(0), reduce ? 0 : 180)

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Anywhere on the deck drags the top card (the cards behind it let
    // pointers through); the star stops its own presses.
    if (drag.current || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return
    leaving.current?.land?.() // a card still in the air lands at once
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, axis: null, dx: 0, raf: 0, pts: [{ x: e.clientX, t: e.timeStamp }] }
  }
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id || d.axis === "v") return
    const ax = e.clientX - d.x0, ay = e.clientY - d.y0
    d.pts.push({ x: e.clientX, t: e.timeStamp })
    if (d.pts.length > 12) d.pts.shift()
    if (!d.axis) {
      if (Math.abs(ax) < SLOP && Math.abs(ay) < SLOP) return
      // Mostly vertical: the page scrolls it (touch-action: pan-y) and the card stays put.
      d.axis = Math.abs(ax) > Math.abs(ay) ? "h" : "v"
      if (d.axis === "v") return
      const el = topEl()
      if (el) el.style.transition = "none"
      // A touch is captured by the card already; a mouse keeps dragging off it.
      if (e.pointerType !== "touch") { try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ } }
    }
    d.dx = ax
    if (!d.raf) d.raf = requestAnimationFrame(() => {
      d.raf = 0
      const el = topEl()
      if (el && drag.current === d) el.style.transform = transformOf(d.dx, 0, reduce ? 0 : d.dx * 0.022, 1)
    })
  }
  const end = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    drag.current = null
    cancelAnimationFrame(d.raf)
    if (d.axis) quietUntil.current = performance.now() + 400 // a drag is never also a tap
    if (d.axis !== "h") return
    const el = topEl()
    const v = cancelled ? 0 : releaseSpeed(d.pts, e.timeStamp)
    const far = Math.abs(d.dx) > Math.max(48, Math.min(80, (el?.offsetWidth ?? 300) * 0.2))
    const fast = Math.abs(v) > FLICK, toward = Math.sign(v) === Math.sign(d.dx)
    // Past the line, or flicked that way: the card goes, unless it was thrown
    // back toward the middle. Otherwise it settles back.
    if (!cancelled && ((fast && toward && Math.abs(d.dx) > 12) || (far && !(fast && !toward)))) commit(d.dx > 0 ? 1 : -1, d.dx, toward ? v : 0)
    else if (el) settle(el)
  }

  return (
    <div>
      {/* Clips a card flying off at the screen edges (sideways only, so the
          shadows below still show): <main> scrolls, and a card past its edge
          would widen the page for a moment. */}
      <div style={{ margin: "0 -16px", padding: "0 16px", overflowX: "clip" }}>
        <div data-deck
          onPointerDown={down} onPointerMove={move} onPointerUp={e => end(e, false)} onPointerCancel={e => end(e, true)}
          onClickCapture={e => { if (performance.now() < quietUntil.current) { e.preventDefault(); e.stopPropagation() } }}
          onDragStart={e => e.preventDefault()}
          onKeyDown={e => {
            if (e.key === "ArrowRight") { e.preventDefault(); commit(-1) }
            else if (e.key === "ArrowLeft") { e.preventDefault(); commit(1) }
          }}
          style={{ position: "relative", height: CARD_H + 18, touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
          {/* Test site: "Trending this week" as a tag over the deck's top-left corner,
              like a notification badge, so the poster keeps its whole frame. */}
          {TODAY_HERO_TEST() && (
            <div aria-hidden style={{ position: "absolute", top: -9, left: -6, zIndex: 30, display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 9px 4px 8px",
              borderRadius: 999, background: ACCENT[games[cur].accent], color: T.onAccent, boxShadow: `0 2px 6px -2px ${tint(T.text, 0.5)}`, pointerEvents: "none" }}>
              <TrendingUpIcon size={11} color={T.onAccent} strokeWidth={2.2} />
              <span className="geo-micro" style={{ fontSize: 8.5, color: T.onAccent }}>{t("Trending this week")}</span>
            </div>
          )}
          {slots.map(({ off, i }) => {
            const g = games[i], a = ACCENT[g.accent], isTop = off === 0
            return (
              <div key={g.id} ref={el => { if (el) cards.current.set(g.id, el); else cards.current.delete(g.id) }}
                data-top={isTop ? "" : undefined} aria-hidden={isTop ? undefined : true} className={isTop ? "fav-host" : undefined}
                // A tap on the card opens the game (its buttons do their own thing).
                onClick={isTop ? e => { if (!(e.target as HTMLElement).closest("button")) launch(g) } : undefined}
                style={{
                  position: "absolute", left: 0, right: 0, top: 0, height: CARD_H, borderRadius: 18, overflow: "hidden",
                  background: T.surface, border: `1px solid ${isTop ? tint(a, 0.5) : T.line}`,
                  boxShadow: isTop ? `0 2px 6px rgba(31,58,60,0.08), 0 22px 42px -22px ${tint(a, 0.85)}` : "0 8px 20px -16px rgba(31,58,60,0.4)",
                  willChange: "transform, opacity", touchAction: "pan-y", pointerEvents: isTop ? "auto" : "none", cursor: isTop ? "grab" : undefined,
                }}>
                <CardFace g={g} accent={a} />
                {/* Fades a card behind the top one */}
                <div data-shade aria-hidden style={{ position: "absolute", inset: 0, background: T.surface, opacity: 0, pointerEvents: "none" }} />
                {isTop && <>
                  {/* The poster's top-right corner (it sits 12px in; 9px more) */}
                  <FavoriteStar on={fav.on(g.id)} title={t(g.title)} onToggle={el => fav.toggle(g.id, el)} style={{ top: 21, right: 21 }} />
                  <div style={{ position: "absolute", left: 16, right: 16, bottom: 14, display: "flex", alignItems: "center", gap: 10 }}>
                    <button data-act="play" onClick={() => launch(g)}
                      style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "11px 22px", borderRadius: 999, minHeight: 44, background: a, color: T.onAccent }}>
                      <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 15 }}>{t("Play")}</span><span style={{ fontSize: 15 }}>→</span>
                    </button>
                    <button data-act="skip" onClick={() => commit(-1)} aria-label={t("Skip to next game")}
                      style={{ display: "inline-flex", alignItems: "center", padding: "11px 18px", borderRadius: 999, minHeight: 44, background: T.surface, border: `1px solid ${T.line}`, color: T.muted }}>
                      <span style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 13 }}>{t("Skip")}</span>
                    </button>
                  </div>
                </>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Position dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 13 }} aria-hidden>
        {games.map((_, i) => (
          <span key={i} style={{ width: i === cur ? 16 : 5, height: 5, borderRadius: 3, background: i === cur ? accent : T.line, transition: reduce ? "none" : "width 0.25s, background 0.2s" }} />
        ))}
      </div>
    </div>
  )
}
