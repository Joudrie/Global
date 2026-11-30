import { useState, useRef, useEffect, useLayoutEffect, useReducer } from "react"
import type { CSSProperties, ReactNode } from "react"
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

// The Play tab (MainTabs.tsx loads it when it's first opened): every game's
// poster lives here, not in the home screen's first load.

// Desktop (fine-pointer) detection, as in MainTabs.tsx: the hint under the
// Trending deck says "hover" or "tap". Evaluated once; a device doesn't change class.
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
    <FlagTile key={e.id} id={e.id} title={e.title} subtitle={e.subtitle} accent={accent} onClick={() => launch(e)} style={style}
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
  const query = q.trim().toLowerCase()
  const filtering = !!query || activeGroup !== null
  const filtered = query
    ? [...GAMES, ...TOOLS].filter(r => `${r.title} ${r.subtitle}`.toLowerCase().includes(query))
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

  return (
    <div id="play-top" className="carto-slide-up" style={{ display: "flex", flexDirection: "column", gap: 20, scrollMarginTop: 96 }}>
      {/* Title + Surprise me (variable-reward shuffle across the whole catalogue) */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div className="geo-display" style={{ fontWeight: 800, fontSize: 26, letterSpacing: "-0.02em", color: T.text }}>Play</div>
          <div style={{ color: T.muted, fontSize: 12.5, marginTop: 3 }}>
            <span style={{ fontFamily: FONT.mono, fontWeight: 700, color: ACCENT.play }}>{GAME_COUNT}</span> games · one tap to dive in
          </div>
        </div>
        <button onClick={shuffle} className="geo-tap" aria-label="Surprise me — play a random game"
          style={{ display: "flex", alignItems: "center", gap: 7, padding: "11px 16px", borderRadius: 999, flexShrink: 0,
            background: ACCENT.play, border: `1px solid ${ACCENT.play}`, color: T.onAccent,
            boxShadow: `0 6px 16px -8px ${tint(ACCENT.play, 0.9)}` }}>
          <ShuffleIcon size={15} color={T.onAccent} strokeWidth={1.9} />
          <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 13 }}>Surprise me</span>
        </button>
      </div>

      {/* All (every game A–Z) to the left of the search bar, which finds any
          game by name, including everything buried in the sandbox */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {(() => {
          const on = !query && activeGroup === VIEW_ALL
          return (
            <button onClick={() => (on ? selectChip(null) : viewAll())} aria-pressed={on} aria-label="All games, A to Z" className="geo-tap"
              style={{ flexShrink: 0, height: 44, padding: "0 16px", borderRadius: 12, whiteSpace: "nowrap",
                fontFamily: FONT.display, fontWeight: 700, fontSize: 14,
                background: on ? ACCENT.play : T.surface, color: on ? T.onAccent : T.text,
                border: `1px solid ${on ? ACCENT.play : T.line}` }}>
              All
            </button>
          )
        })()}
        <div className="field-box" style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", height: 44, borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` }}>
          <SearchIcon size={16} color={T.dim} strokeWidth={1.6} />
          <input value={q} onChange={e => { setQ(e.target.value); if (e.target.value) setActiveGroup(null) }} placeholder="Find a game…" aria-label="Search games"
            style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 16 }} />
          {q && (
            <button onClick={() => setQ("")} aria-label="Clear search"
              style={{ width: 44, height: 44, marginRight: -12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                color: T.dim, background: "transparent", fontSize: 18, lineHeight: 1 }}>×</button>
          )}
        </div>
      </div>

      {filtering ? (
        filtered.length ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
            {activeGroup === VIEW_ALL && !query && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text }}>All games</div>
                  <div style={{ color: T.muted, fontSize: 11 }}>{GAME_COUNT} games and {TOOLS.length} tools · A–Z</div>
                </div>
                <button onClick={() => selectChip(null)} className="geo-tap"
                  style={{ minHeight: 36, padding: "6px 13px", borderRadius: 999, flexShrink: 0, fontFamily: FONT.display, fontWeight: 600, fontSize: 12.5,
                    background: T.surface, color: T.muted, border: `1px solid ${T.line}` }}>
                  Back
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
            No game matches "{q.trim()}".
          </div>
        )
      ) : (
      <>
        {/* Trending this week — the swipeable flag-card deck (showpiece) */}
        <TrendingDeck games={trending} launch={launch} fav={fav} />

        {/* Favourites — the games this player starred, most played first, right
            under the Trending deck; before the first star, a one-line hint. */}
        {favorites.length > 0 ? (
          <div>
            <ShelfHead icon={<Star size={15} color={T.gold} strokeWidth={1.7} />} accent={T.gold}
              title="Favourites" reason="Your starred games · most played first" />
            <Rail>{favorites.map(e => tile(e, e.sandbox ? T.muted : ACCENT[e.accent]))}</Rail>
          </div>
        ) : !usedFavorites && (
          <p style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, color: T.dim, fontSize: 11.5 }}>
            <Star size={13} color={T.dim} strokeWidth={1.7} aria-hidden />
            {HAS_MOUSE ? "Hover a game and click its star to keep it up here." : "Tap the star on a game to keep it up here."}
          </p>
        )}

        {/* Creator's Picks — the creator's personal favourites, in a fixed order */}
        <div>
          <ShelfHead icon={<Crown size={15} color={T.gold} strokeWidth={1.7} />} accent={T.gold}
            title="Creator's Picks" reason="My personal favourites · try these first" />
          <Rail>{creatorPicks().map(e => tile(e, ACCENT[e.accent]))}</Rail>
        </div>

        {/* View all — every game and tool A–Z on one page (also the All chip) */}
        <button onClick={viewAll} className="geo-tap" aria-label={`View all ${GAME_COUNT} games and ${TOOLS.length} tools, A to Z`}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 14, cursor: "pointer", textAlign: "left",
            background: tint(ACCENT.play, 0.1), border: `1px solid ${tint(ACCENT.play, 0.45)}`, color: T.text }}>
          <span style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
            background: ACCENT.play, color: T.onAccent }}>
            <LayoutGrid size={20} color={T.onAccent} strokeWidth={1.8} aria-hidden />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span className="geo-display" style={{ display: "block", fontWeight: 700, fontSize: 16, color: T.text, lineHeight: 1.15 }}>View all games</span>
            {/* The same count as the Play header (59 games), with the tools named
                apart, not one bigger number ("All 61") that disagrees with it. */}
            <span style={{ display: "block", color: T.muted, fontSize: 12, marginTop: 2 }}>{GAME_COUNT} games and {TOOLS.length} tools, A–Z</span>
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
                title="Learn the World"
                reason={learned > 0 ? `${learned} of ${FLAGS.length} flags learned · ${learnPct}%` : "Structured sets with mastery tracking"} />
            ) : (
              <SectionHeader title={g.group} accent={ACCENT[g.entries[0].accent]} />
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
              <div className="geo-display" style={{ fontWeight: 600, fontSize: 14, color: T.text }}>More games</div>
              <div style={{ color: T.muted, fontSize: 10.5, marginTop: 1 }}>{sandbox.length} more quick games</div>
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
    <button onClick={onClick} className="geo-tap" aria-label={`${e.title}: ${e.subtitle}`}
      style={{ minWidth: 0, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 5, padding: 0, background: "transparent", border: "none", textAlign: "center", cursor: "pointer" }}>
      <span style={{ position: "relative", display: "block", width: "100%", aspectRatio: "1 / 1", borderRadius: 14, overflow: "hidden",
        border: `1px solid ${T.line}`, background: tint(accent, 0.08) }}>
        <GamePoster id={e.id} accent={accent} variant="square" />
      </span>
      <span className="geo-display" style={{ color: T.text, fontWeight: 600, fontSize: 11, lineHeight: 1.15,
        display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>{e.title}</span>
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
   Pointer-drag is an enhancement; explicit Play + Skip buttons and a position
   counter keep every game reachable without dragging, and it honours
   prefers-reduced-motion (instant swap, no fly-out). ─────────────────────── */
function TrendingDeck({ games, launch, fav }: { games: Entry[]; launch: (e: Entry) => void; fav: Fav }) {
  const [idx, setIdx] = useState(0)
  const [dx, setDx] = useState(0)
  const startX = useRef(0)
  const startY = useRef(0)
  // Axis lock: a touch only becomes a card-drag once it moves clearly more
  // horizontally than vertically — otherwise the page scroll owns it. Without
  // this, vertical scrolls that *started* on the card froze mid-gesture.
  const axis = useRef<null | "h" | "v">(null)
  const dragging = useRef(false)
  // For flicks: where and when the last move happened.
  const last = useRef({ x: 0, t: 0, v: 0 })
  // The new top card appears in place after a swipe instead of sliding back in.
  const [instant, setInstant] = useState(false)
  const [reduce] = useState(() =>
    typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)

  if (!games.length) return null
  const n = games.length
  // Direction-aware: swiping right (dir > 0) goes to the PREVIOUS card, swiping
  // left (dir < 0) advances to the NEXT — so the deck scrolls both ways.
  const go = (delta: number) => {
    setInstant(true)
    setIdx(i => (i + delta + n) % n)
    setDx(0)
    requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)))
  }
  const commit = (dir: number) => {
    if (reduce) { go(-dir); return }
    setDx(dir * 540)
    window.setTimeout(() => go(-dir), 200)
  }

  const top = games[idx]
  const accent = ACCENT[top.accent]
  const CARD_H = 236

  // Framed poster + caption, shared by the live card and the depth cards behind
  // it. The flag sits inset with parchment around it (calm, not loud) and the
  // title is the loudest element.
  const face = (g: Entry, gAccent: string) => (
    <>
      <div style={{ position: "relative", margin: "12px 12px 0", height: 98, borderRadius: 12, overflow: "hidden", border: `1px solid ${T.line}`, background: tint(gAccent, 0.08) }}>
        <GamePoster id={g.id} accent={gAccent} variant="hero" />
        <div style={{ position: "absolute", top: 9, left: 9, display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 999, background: `${T.surface}F0`, border: `1px solid ${tint(gAccent, 0.4)}` }}>
          <TrendingUpIcon size={12} color={gAccent} strokeWidth={2} />
          <span className="geo-micro" style={{ fontSize: 8.5, color: gAccent }}>Trending this week</span>
        </div>
      </div>
      <div style={{ padding: "11px 16px 0" }}>
        <div className="geo-display" style={{ color: T.text, fontWeight: 800, fontSize: 25, letterSpacing: "-0.02em", lineHeight: 1.02, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{g.title}</div>
        <div style={{ color: T.muted, fontSize: 12.5, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g.subtitle}</div>
      </div>
    </>
  )

  return (
    <div>
      <div style={{ position: "relative", height: CARD_H + 18 }}>
        {/* Depth cards — the next games peek out (now with art that actually
            represents them), so you can see what's coming and want to swipe. */}
        {[2, 1].filter(off => off < n).map(off => {
          const g = games[(idx + off) % n]
          return (
            <div key={off} aria-hidden style={{
              position: "absolute", left: 0, right: 0, top: 0, height: CARD_H, borderRadius: 18, overflow: "hidden",
              background: T.surface, border: `1px solid ${T.line}`,
              transform: `translate(${off * 7}px, ${off * 8}px) scale(${1 - off * 0.03})`,
              opacity: 1 - off * 0.12, boxShadow: "0 8px 20px -16px rgba(31,58,60,0.4)",
            }}>
              {face(g, ACCENT[g.accent])}
              <div style={{ position: "absolute", inset: 0, background: tint(T.surface, off === 1 ? 0.22 : 0.4) }} />
            </div>
          )
        })}

        {/* Live top card — drag surface */}
        <div
          onPointerDown={e => { dragging.current = true; axis.current = null; startX.current = e.clientX; startY.current = e.clientY; last.current = { x: e.clientX, t: performance.now(), v: 0 }; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* ignore */ } }}
          onPointerMove={e => {
            if (!dragging.current) return
            const ax = e.clientX - startX.current, ay = e.clientY - startY.current
            const now = performance.now(), dt = now - last.current.t
            if (dt > 0) last.current = { x: e.clientX, t: now, v: (e.clientX - last.current.x) / dt }
            if (axis.current === null) {
              if (Math.abs(ax) < 6 && Math.abs(ay) < 6) return
              axis.current = Math.abs(ax) > Math.abs(ay) ? "h" : "v"
              // Hand a vertical gesture back to the page so it scrolls smoothly
              // instead of stuttering under the card's pointer capture.
              if (axis.current === "v") { try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId) } catch { /* ignore */ } }
            }
            if (axis.current === "v") { dragging.current = false; setDx(0); return }
            setDx(ax)
          }}
          onPointerUp={() => {
            if (!dragging.current) { axis.current = null; return }
            dragging.current = false
            const horizontal = axis.current === "h"
            axis.current = null
            // A drag past 60px, or a quick flick, moves to the next card.
            const flick = Math.abs(last.current.v) > 0.3 && Math.abs(dx) > 24 && performance.now() - last.current.t < 120
            if (horizontal && (Math.abs(dx) > 60 || flick)) commit((flick ? last.current.v : dx) > 0 ? 1 : -1); else setDx(0)
          }}
          onPointerCancel={() => { dragging.current = false; axis.current = null; setDx(0) }}
          className="fav-host"
          style={{
            position: "absolute", left: 0, right: 0, top: 0, height: CARD_H, borderRadius: 18, overflow: "hidden", touchAction: "pan-y", cursor: "grab",
            background: T.surface, border: `1px solid ${tint(accent, 0.5)}`,
            boxShadow: `0 2px 6px rgba(31,58,60,0.08), 0 22px 42px -22px ${tint(accent, 0.85)}`,
            transform: `translateX(${dx}px) rotate(${dx * 0.022}deg)`,
            transition: dragging.current || instant ? "none" : "transform 0.22s cubic-bezier(0.2,0.7,0.2,1)",
          }}>
          {face(top, accent)}
          {/* The poster's top-right corner (it sits 12px in; 9px more, like the Trending pill) */}
          <FavoriteStar on={fav.on(top.id)} title={top.title} onToggle={el => fav.toggle(top.id, el)} style={{ top: 21, right: 21 }} />
          {/* Actions */}
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 14, display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => launch(top)} onPointerDown={e => e.stopPropagation()}
              style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "11px 22px", borderRadius: 999, minHeight: 44, background: accent, color: T.onAccent }}>
              <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 15 }}>Play</span><span style={{ fontSize: 15 }}>→</span>
            </button>
            <button onClick={() => commit(-1)} onPointerDown={e => e.stopPropagation()} aria-label="Skip to next game"
              style={{ display: "inline-flex", alignItems: "center", padding: "11px 18px", borderRadius: 999, minHeight: 44, background: T.surface, border: `1px solid ${T.line}`, color: T.muted }}>
              <span style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 13 }}>Skip</span>
            </button>
          </div>
        </div>
      </div>

      {/* Position dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 13 }} aria-hidden>
        {games.map((_, i) => (
          <span key={i} style={{ width: i === idx ? 16 : 5, height: 5, borderRadius: 3, background: i === idx ? accent : T.line, transition: "width 0.25s, background 0.2s" }} />
        ))}
      </div>
    </div>
  )
}
