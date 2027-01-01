import { useState, useRef, useEffect, useLayoutEffect, useReducer, lazy, Suspense } from "react"
import { t, msg, localDate } from "../i18n"
import { tr } from "../i18n/react"
import { nameOf } from "../i18n/places"
import { AutoLanguageNote, LanguageButton, LanguageOffer, preloadLanguageSheet } from "./LanguagePicker"
import { LAST_UPDATED } from "virtual:changelog-latest"
import type { ComponentType, CSSProperties, MouseEvent, ReactNode } from "react"
import { FLAGS } from "../data/flags"
import type { AppState } from "../utils/storage"
import { displayStreak } from "../utils/storage"
import { dayIndex, todayString } from "../utils/prng"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { REGISTRY, GAME_COUNT, RENAMED } from "../ui/registry"
import type { Entry, TabKey } from "../ui/registry"
import { TabBar, SectionHeader } from "./ui"
import { Coffee, Megaphone, Menu as MenuIcon, MousePointer2 } from "lucide-react"
import { LineIcon, FlameIcon, ChevronLeftIcon } from "./icons"
import { pinThumb } from "./PinStage"
import FlagImage from "./FlagImage"
import EarthLogo from "./EarthLogo"
import { FlagStudioArt } from "./FlagStudioArt"
import AdBox from "./AdBox"
import PatchNotesStrip from "./PatchNotesStrip"
import FlagNewsCard from "./FlagNewsCard"
import { AD_SLOTS, KOFI_URL } from "../ads"
import Avatar, { avatarFor } from "./Avatar"
import { PROFILE_EVENT, readProfile } from "../profile/local"
import { FriendDot, friendRequestsLabel, useFriendRequests } from "./FriendDot"
import { gameSnapshot } from "../utils/snapshot"
import { nearestSet, readGacha, SIGNUP_BONUS_PULLS } from "../utils/gacha"
import { accountsConfigured, accountsVisible, hasStoredSession } from "../accounts"
import { useAccount } from "../account/useAccount"
import { DAILY_DIG_ENABLED, DESIGN_BRIEF_ENABLED, SIDE_MENU_TEST, TODAY_HERO_TEST, UI_OVERHAUL_TEST } from "../features"
import DailyDigRitual from "./DailyDigRitual"
import GachaRitual from "./GachaRitual"
import type { MenuItem } from "../ui/sideMenu"

// The Codex tab renders the real Codex directly (no launcher page between).
// Lazy so the dashboard bundle stays lean — same chunk App.tsx already splits.
const CodexScreenLazy = lazy(() => import("./CodexScreen"))
// The side menu (SIDE_MENU_TEST in src/features.ts) loads
// with the first touch, or when ☰ is tapped.
const SIDE_MENU = SIDE_MENU_TEST()
// The UI overhaul (src/features.ts → UI_OVERHAUL_TEST, test site only). The top
// bar is ☰, the logo (a tap goes to Today), the streak (a button) and the
// profile picture: language is in Settings, and Settings is in ☰ and on You.
// It needs the side menu, which is where Settings is reached from.
const UI = UI_OVERHAUL_TEST() && SIDE_MENU
/** The carousel's pointer (UI overhaul): each slide's art shows its own small
 *  interaction, the way Flag Studio's does: the pointer clicks, the pieces
 *  move (index.css → "Today's carousel art"). Only the slide on show is drawn,
 *  so each one starts as it arrives. Hidden, and nothing moves, under reduced motion. */
function CzPointer({ name }: { name: string }) {
  if (!UI) return null
  return (
    <span aria-hidden className={`cz-ptr ${name}`} style={{ filter: `drop-shadow(0 2px 3px ${tint(T.text, 0.5)})` }}>
      <MousePointer2 size={15} color={T.text} fill="#FFFFFF" strokeWidth={1.6} />
    </span>
  )
}
const loadSideMenu = () => import("./SideMenu")
const SideMenuLazy = lazy(loadSideMenu)
// The You tab (your profile, progress, sign-in) loads when it's opened.
const YouTabLazy = lazy(() => import("./YouTab"))
// The Play tab (every game's poster, the shelves, search) loads when it's
// opened, or as soon as the player first touches or types anything here, so
// Today's first paint doesn't wait for it.
const loadPlayTab = () => import("./PlayTab")
const PlayTabLazy = lazy(loadPlayTab)
// The carousel's slides for the maker's other projects come after its first
// three: they load with the first touch too, or when swiped to. If their chunk can't
// load, the slide stays an empty card instead of taking the app down.
const loadMakerSlides = () => import("./MakerSlides")
const noSlide = { default: () => <></> }
const WordUpSlide = lazy(() => loadMakerSlides().then(m => ({ default: m.WordUpSlide }), () => noSlide))
const ReignSlide = lazy(() => loadMakerSlides().then(m => ({ default: m.ReignSlide }), () => noSlide))
// Today's flag brief (Flag Studio's design challenge of the day): its themes load as Today scrolls
// near it (WhenNear below), not with the app. If its chunk can't load, Today goes on without it.
// Switched off for now (DESIGN_BRIEF_ENABLED, src/features.ts): Today shows no card.
const FlagBriefCard = lazy(() => import("./FlagBriefCard").catch(() => ({ default: () => <></> })))
// The save-progress slide's sign-in: the account card Settings and the You tab
// use, in Explore's sheet (./ExploreParts.tsx, the same pair Explore shows
// when liking a flag needs an account). It loads when the slide is tapped; if
// its chunk can't load, Settings opens instead, which has the same card.
type SignInSheetProps = { onClose: () => void; onFail: () => void }
const SignInSheet = lazy<ComponentType<SignInSheetProps>>(() => import("./ExploreParts").then(m => ({
  default: ({ onClose }: SignInSheetProps) => (
    <m.Sheet title={t("Save your progress")} onClose={onClose}>
      <m.SignInPrompt why={t("Sign in with your email or Google and get {n} bonus Flag Gacha pulls.", { n: SIGNUP_BONUS_PULLS })} />
    </m.Sheet>
  ),
}), () => ({ default: OpenSettingsInstead })))
function OpenSettingsInstead({ onFail }: SignInSheetProps) {
  useEffect(() => { onFail() }, [onFail])
  return null
}


interface Props {
  state: AppState
  tab: TabKey
  onTab: (t: TabKey) => void
  onNavigate: (screen: string) => void
  onQuickPlay: () => void
  onStartDaily: () => void
  onReverseQuiz: () => void
  onSetUsername: (name: string) => void
  /** Open another player's profile (Find a player). */
  onOpenPlayer: (username: string) => void
  /** A Codex section a game asked to open (Daily Dig's "Today's answers came
   *  from the Codex"): the Codex tab opens on it, like the side menu's rows. */
  codexSection?: { section: string; n: number } | null
  /** Called once the Codex has opened on `codexSection`, so it isn't opened again. */
  onCodexSectionShown?: () => void
}

// Lightweight recently-played memory (ids only) so a favourite game is one tap
// away instead of a re-swipe through the shelves. Separate key from AppState —
// purely presentational, safe to lose.
const RECENT_KEY = "globalio_recent_games"
const PLAYS_KEY = "globalio_total_plays"
function loadRecent(): string[] {
  try {
    const ids = (JSON.parse(localStorage.getItem(RECENT_KEY) || "[]") as string[]).map(id => RENAMED[id] ?? id)
    return [...new Set(ids)] // Cities Abroad and Countries Abroad are both Abroad now
  } catch { return [] }
}
// Total games ever launched — "Jump back in" stays hidden until you've played a
// few, so a fresh user never sees a half-empty recents shelf.
function loadPlayCount(): number {
  try { return parseInt(localStorage.getItem(PLAYS_KEY) || "0", 10) || 0 } catch { return 0 }
}
function pushRecent(id: string) {
  try {
    const next = [id, ...loadRecent().filter(x => x !== id)].slice(0, 8)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    localStorage.setItem(PLAYS_KEY, String(loadPlayCount() + 1))
  } catch { /* ignore */ }
}

/** The header's profile button: the player's picture, or a person icon. */
function HeaderAvatar({ onOpen, active }: { onOpen: () => void; active: boolean }) {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    window.addEventListener(PROFILE_EVENT, bump)
    window.addEventListener("storage", bump)
    return () => { window.removeEventListener(PROFILE_EVENT, bump); window.removeEventListener("storage", bump) }
  }, [])
  const picture = readProfile().picture
  const source = picture ? avatarFor(picture, picture.kind === "design" ? gameSnapshot() : {}) : null
  const requests = useFriendRequests()
  return (
    <button onClick={onOpen} aria-label={friendRequestsLabel(requests)} aria-current={active ? "page" : undefined} className="geo-tap"
      style={{ position: "relative", width: 44, height: 44, borderRadius: 999, padding: 0, background: T.surface, border: `1px solid ${active ? tint(ACCENT.learn, 0.6) : T.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {source ? <Avatar source={source} size={34} /> : <LineIcon name="profile" size={18} color={T.muted} />}
      <FriendDot count={requests} />
    </button>
  )
}

export default function MainTabs({ state, tab, onTab, onNavigate, onQuickPlay, onStartDaily, onReverseQuiz, onSetUsername, onOpenPlayer, codexSection, onCodexSectionShown }: Props) {
  // Re-render when the app comes back into view, so the date-driven parts
  // (daily picks, Flag of the Day, streak) catch up after midnight.
  const [, wake] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const onShow = () => { if (document.visibilityState === "visible") wake() }
    document.addEventListener("visibilitychange", onShow)
    return () => document.removeEventListener("visibilitychange", onShow)
  }, [])
  // Fetch the Play tab's chunk (and the carousel's last slides) at the first
  // touch, click or key press, so a tap on Play rarely waits for it; a visit
  // that only looks never loads them.
  useEffect(() => {
    const early = () => {
      loadPlayTab().catch(() => { /* fetched again when opened */ })
      loadMakerSlides().catch(() => { /* an empty slide */ })
      preloadLanguageSheet()
      if (SIDE_MENU) loadSideMenu().catch(() => { /* fetched again when opened */ })
      off()
    }
    const off = () => { window.removeEventListener("pointerdown", early, true); window.removeEventListener("keydown", early, true) }
    window.addEventListener("pointerdown", early, true)
    window.addEventListener("keydown", early, true)
    return off
  }, [])
  const today = todayString()
  const dailyDone = state.lastDailyDate === today
  const streak = displayStreak(state, today)
  // Deep-link target for the embedded Codex (e.g. Flag of the Day → its entry).
  // Cleared when the user leaves the Codex so a plain tab tap opens the list.
  const [codexCode, setCodexCode] = useState<string | null>(null)
  // A Codex section the side menu opened: the Codex mounts
  // afresh (n) on that section, open and scrolled to.
  const [codexJump, setCodexJump] = useState<{ section: string; n: number } | null>(null)
  useEffect(() => {
    if (!codexSection) return
    setCodexCode(null); setCodexJump(j => ({ section: codexSection.section, n: (j?.n ?? 0) + 1 })); onTab("codex"); onCodexSectionShown?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codexSection])
  const goCodex = (code?: string) => { setCodexCode(code ?? null); setCodexJump(null); onTab("codex") }
  const handleTab = (t: TabKey) => {
    if (tab === "codex") setCodexCode(null)
    if (tab === "codex" && t !== "codex") setCodexJump(null)
    onTab(t)
  }
  // Every tab scrolls inside the one <main>, so a new tab would open at the old
  // tab's scroll position. Start each tab at the top; the Codex puts back its
  // own position (or scrolls to a deep-linked entry) when it mounts.
  const mainRef = useRef<HTMLElement>(null)
  useLayoutEffect(() => { if (tab !== "codex" && mainRef.current) mainRef.current.scrollTop = 0 }, [tab])

  // Flag Map in the middle of the tab bar (when it's switched on).
  const flagMapEntry = REGISTRY.find(e => e.id === "flagmap")
  const launch = (e: Entry) => {
    pushRecent(e.id)
    if (e.action === "quickplay") return onQuickPlay()
    if (e.action === "reverse") return onReverseQuiz()
    if (e.action === "daily") return onStartDaily()
    onNavigate(e.id)
  }

  // The side menu. It sits on its own history entry while
  // open (utils/backClose.ts), dropped just after it closes; a row goes where
  // it leads once that Back has landed, so a game's own entry isn't the one
  // dropped.
  const [menuOpen, setMenuOpen] = useState(false)
  const chooseFromMenu = (item: MenuItem) => {
    setMenuOpen(false)
    const go = () => {
      const g = item.go
      if (g.kind === "entry") launch(g.entry)
      else if (g.kind === "daily") onStartDaily()
      else if (g.kind === "tab") handleTab(g.tab)
      else if (g.kind === "screen") onNavigate(g.screen)
      else { setCodexCode(null); setCodexJump(j => ({ section: g.section, n: (j?.n ?? 0) + 1 })); onTab("codex") }
    }
    let done = false
    const run = () => {
      if (done) return
      done = true
      window.removeEventListener("popstate", run)
      go()
    }
    window.addEventListener("popstate", run)
    window.setTimeout(run, 400)
  }

  return (
    <div className="carto-paper" style={{ position: "fixed", inset: 0, maxWidth: 720, margin: "0 auto", display: "flex", flexDirection: "column", zIndex: 1, background: T.bg }}>

      {/* ── Shared header: wordmark · live streak · system actions ──
          The wordmark gives way when the buttons need its room (a phone
          under ~375px, a long streak, a longer label): its box is one 44px
          line high, so the name wraps onto a second line out of sight and
          the globe stays. The heading is still read out. The side padding
          matches the page's 16px, so the globe lines up with the cards. */}
      <header style={{ position: "relative", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 16px 6px" }}>
        {/* ☰: the side menu (src/features.ts → SIDE_MENU_TEST) */}
        {SIDE_MENU && (
          <button onClick={() => setMenuOpen(true)} aria-label={t("Menu")} aria-haspopup="dialog" aria-expanded={menuOpen} className="geo-tap"
            style={{ width: 44, height: 44, marginRight: UI ? 0 : 4, marginLeft: UI ? -10 : 0, flexShrink: 0, borderRadius: 999, background: UI ? "transparent" : T.surface, border: UI ? "none" : `1px solid ${T.line}`, color: T.muted, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <MenuIcon size={UI ? 22 : 18} color={UI ? T.text : T.muted} strokeWidth={1.6} absoluteStrokeWidth aria-hidden />
          </button>
        )}
        {/* Beside ☰ the header is tighter (smaller gaps, the language button
            shows its flag only) and the wordmark shrinks a little to fit, down
            to 16px; below that it steps aside as before. On a narrow phone
            with a long streak the globe would be cut off; it steps aside too. */}
        {SIDE_MENU && <style>{".sm-brand{container-type:inline-size}@container (max-width:25.9px){.sm-globe{display:none!important}}"}</style>}
        {(() => {
          const brandStyle: CSSProperties = { flex: "1 1 auto", minWidth: 0, height: 44, overflow: "hidden", display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "flex-start", columnGap: SIDE_MENU ? 6 : 9 }
          const brand = (
            <>
                <span className={SIDE_MENU ? "sm-globe" : undefined} style={{ height: 44, display: "flex", alignItems: "center" }}><EarthLogo size={26} /></span>
                <h1 className="geo-display" style={{ color: T.text, fontWeight: 700, fontSize: SIDE_MENU ? "clamp(16px, calc((100cqw - 36px) / 3.98), 22px)" : 22, letterSpacing: "0.01em", margin: SIDE_MENU ? "0 4px 0 0" : "0 8px 0 0", whiteSpace: "nowrap" }}>
                  Globalio<span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>: {t("learn every flag in the world")}</span>
                </h1>
            </>
          )
          // UI overhaul: the logo is the way home. A real link, so it opens in a new tab too.
          return UI
            ? <a href={import.meta.env.BASE_URL} aria-label={`Globalio · ${t("Today")}`} className="sm-brand geo-tap" style={{ ...brandStyle, textDecoration: "none" }}
                onClick={e => { if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); handleTab("today") }}>{brand}</a>
            : <div className={SIDE_MENU ? "sm-brand" : undefined} style={brandStyle}>{brand}</div>
        })()}
        <div style={{ display: "flex", alignItems: "center", gap: UI ? 8 : SIDE_MENU ? 4 : 6, flexShrink: 0 }}>
          {/* The streak, small and always on top — Today's big celebration is gone */}
          {UI ? (
            // A button: it starts today's Daily Expedition, or shows Today once that's done.
            <button onClick={() => (dailyDone ? handleTab("today") : onStartDaily())} className="geo-tap"
              aria-label={dailyDone ? t("Day streak: {n}", { n: streak }) : `${t("Day streak: {n}", { n: streak })} · ${t("Daily Expedition")}`}
              style={{ display: "flex", alignItems: "center", gap: 5, height: 44, padding: "0 12px", borderRadius: 999, background: T.surface, border: `1px solid ${tint(T.amber, 0.45)}` }}>
              <FlameIcon size={UI ? 15 : 13} color={T.amber} strokeWidth={1.7} />
            <span style={{ fontFamily: FONT.mono, fontWeight: 600, fontSize: UI ? 15 : 14, color: T.amber, letterSpacing: "-0.02em" }}>{streak}</span>
            </button>
          ) : (
          <div role="img" aria-label={t("Day streak: {n}", { n: streak })} style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 8px", borderRadius: 999, background: T.surface, border: `1px solid ${tint(T.amber, 0.45)}` }}>
            <FlameIcon size={13} color={T.amber} strokeWidth={1.7} />
            <span style={{ fontFamily: FONT.mono, fontWeight: 600, fontSize: 14, color: T.amber, letterSpacing: "-0.02em" }}>{streak}</span>
          </div>
          )}
          {/* The language, findable without reading a word: "A文" and the flag (./LanguagePicker.tsx) */}
          {!UI && <LanguageButton onFail={() => onNavigate("settings")} compact={SIDE_MENU} />}
          <HeaderAvatar onOpen={() => handleTab("you")} active={tab === "you"} />
          {!UI && (
            <button onClick={() => onNavigate("settings")} aria-label={t("Settings")} className="geo-tap"
              style={{ width: 44, height: 44, borderRadius: 999, background: T.surface, border: `1px solid ${T.line}`, color: T.muted, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <LineIcon name="settings" size={18} color={T.muted} />
            </button>
          )}
        </div>
      </header>

      <main ref={mainRef} style={{ position: "relative", flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: tab === "codex" ? "0 0 24px" : "8px 16px 24px" }}>
        {tab === "today" && (
          <TodayTab state={state} today={today} dailyDone={dailyDone} streak={streak} launch={launch}
            onNavigate={onNavigate} onGoCodex={goCodex} onGoPlay={() => onTab("play")}
            onStartDaily={onStartDaily} />
        )}
        {tab === "play" && (
          <Suspense fallback={<div role="status" aria-busy="true" style={{ padding: 32, textAlign: "center", color: T.muted, fontSize: 13 }}>{t("Loading games…")}</div>}>
            <PlayTabLazy launch={launch} state={state} today={today} />
          </Suspense>
        )}
        {tab === "codex" && (
          <Suspense fallback={<div style={{ padding: 48, textAlign: "center", color: T.dim, fontSize: 13 }}>{t("Opening the Codex…")}</div>}>
            <CodexScreenLazy key={codexJump?.n ?? 0} embedded initialCode={codexCode} initialSection={codexJump?.section ?? null} onOpenFlagMap={() => onNavigate("flagmap")} />
          </Suspense>
        )}
        {tab === "you" && <YouTab state={state} onNavigate={onNavigate} onSetUsername={onSetUsername} onOpenPlayer={onOpenPlayer} />}
      </main>

      <TabBar active={tab} onChange={handleTab} onMap={flagMapEntry ? () => launch(flagMapEntry) : undefined} />

      {SIDE_MENU && menuOpen && (
        <Suspense fallback={<div role="status" style={{ position: "absolute", inset: 0, zIndex: 80, background: tint(T.text, 0.45) }}><span className="sr-only">{t("Loading…")}</span></div>}>
          <SideMenuLazy onClose={() => setMenuOpen(false)} onChoose={chooseFromMenu} />
        </Suspense>
      )}
    </div>
  )
}

/* ── TODAY — the launchpad. The streak lives small in the shared header; the
   page opens with the week's changes and the hero deck (the comment on it
   gives the order), then the Daily Expedition with its streak, the
   two daily rituals as poster tiles (Flag Gacha and the Vault), Flag News, the flag brief (while it's switched
   on: src/features.ts), and About Globalio last, with the privacy, terms and contact links.
   Every road leads to Play — or the Codex. ───────────────────────────────── */
function TodayTab({ state, today, dailyDone, streak, launch, onNavigate, onGoCodex, onGoPlay, onStartDaily }: {
  state: AppState; today: string; dailyDone: boolean; streak: number; launch: (e: Entry) => void
  onNavigate: (s: string) => void; onGoCodex: (code?: string) => void; onGoPlay: () => void; onStartDaily: () => void
}) {
  const dayIdx = dayIndex(today)
  const fotd = FLAGS[dayIdx % FLAGS.length]
  const gameCount = GAME_COUNT
  const todayResult = state.dailyHistory[today]
  // On the test site Daily Dig takes the Vault's place (src/features.ts).
  const dailyRituals = ["gacha", DAILY_DIG_ENABLED() ? "dailydig" : "explore"].map(id => REGISTRY.find(r => r.id === id)).filter((e): e is Entry => !!e)
  // The save-progress slide shows only while the player isn't signed in (and
  // sign-in is on). Until the account loads, a stored session counts as signed
  // in, so a signed-in player never sees it flash up.
  const [accounts] = useState(() => accountsVisible() && accountsConfigured())
  const { view } = useAccount()
  const signedIn = view?.ready ? view.signedIn : hasStoredSession()
  const [signingIn, setSigningIn] = useState(false)
  // The Daily Expedition's line: the streak the header's flame counts (the
  // daily ten flags, displayStreak in utils/storage.ts), as a streak to keep.
  const streakWords = <strong style={{ color: T.amber, fontWeight: 600 }}>{t("{n}-day streak", { n: streak })}</strong>
  const streakLine = dailyDone
    ? (streak > 0 ? tr("{streak} · back tomorrow", { streak: streakWords }) : t("Logged for today — back tomorrow"))
    : (streak > 0 ? tr("{streak} · keep it going", { streak: streakWords }) : t("Start a streak: ten flags a day"))
  // Flag Gacha's card: the started set closest to done ("3 to go for Oceania").
  const [gachaNext] = useState(() => {
    try {
      const next = nearestSet(readGacha(JSON.parse(localStorage.getItem("globalio_gacha") ?? "null")))
      return next ? t("{n} to go for {set}", { n: next.left, set: t(next.set.name) }) : null
    } catch { return null }
  })

  const flagMap = REGISTRY.find(e => e.id === "flagmap")
  // A small fan of flags — the arcade slide's poster art. The back flag only
  // peeks out at its top-left corner, so it's one whose canton shows there
  // (Malaysia); Japan's disc was hidden and it read as a blank white flag.
  const flagFan = (
    <div style={{ position: "relative", width: 88, height: 64, flexShrink: 0 }}>
      {["my", "br", "fr"].map((c, i) => (
        <div key={c} className={`cz-fan cz-fan-${i}`} style={{ position: "absolute", inset: 0, borderRadius: 6, overflow: "hidden", border: `1.5px solid ${T.surface}`,
          transform: `translate(${(i - 1) * 9}px, ${(i - 1) * 5}px) rotate(${(i - 1) * 6}deg)`,
          boxShadow: `0 3px 8px -4px ${tint(T.text, 0.6)}`, zIndex: i }}>
          <FlagImage code={c} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      ))}
      <CzPointer name="cz-ptr-fan" />
    </div>
  )

  const dailyExpedition = (
    <>
      {/* Quick Play — instant fun, charged up */}
      <button onClick={dailyDone ? undefined : onStartDaily} disabled={dailyDone} className="geo-tap carto-card"
        style={{ display: "flex", alignItems: "center", gap: COMPACT ? 10 : 14, padding: COMPACT ? "9px 12px" : "15px 16px", borderRadius: COMPACT ? 14 : 16, textAlign: "left", cursor: dailyDone ? "default" : "pointer",
          border: `1px solid ${tint(ACCENT.today, 0.4)}`,
          background: `linear-gradient(150deg, ${tint(ACCENT.today, 0.16)}, ${T.surface} 72%)`,
          ["--wash" as string]: tint(ACCENT.today, 0.45) }}>
        <span className="dx-fan" style={{ position: "relative", width: 56, height: 42, flexShrink: 0, ...(COMPACT ? { transform: "scale(0.8)", margin: "-4px -6px" } : null) }}>
          {["ke", "in", "br"].map((c, k) => (
            <span key={c} style={{ position: "absolute", top: 6, left: 10, width: 36, height: 26, borderRadius: 5, overflow: "hidden",
              border: `1.5px solid ${T.surface}`, transform: `translateX(${(k - 1) * 7}px) rotate(${(k - 1) * 7}deg)`,
              boxShadow: `0 2px 6px -3px ${tint(T.text, 0.6)}`, zIndex: k }}>
              <FlagImage code={c} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </span>
          ))}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="geo-display" style={{ fontWeight: 800, fontSize: COMPACT ? 16 : 19, letterSpacing: "-0.01em", color: T.text }}>{t("Daily Expedition")}</div>
          {/* The flame sits in the line of text, so a wrapped line runs on under it. */}
          <div style={{ color: T.muted, fontSize: COMPACT ? 11 : 11.5, lineHeight: 1.4, marginTop: COMPACT ? 0 : 2 }}>
            {streak > 0 && <FlameIcon size={12} color={T.amber} strokeWidth={1.7} aria-hidden style={{ display: "inline-block", verticalAlign: "-2px", marginRight: 4 }} />}
            {streakLine}
          </div>
        </div>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: COMPACT ? "8px 14px" : "10px 18px", borderRadius: 999, flexShrink: 0, background: dailyDone ? T.green : ACCENT.today, color: T.onAccent }}>
          {dailyDone
            ? <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 14 }}>{todayResult ? `✓ ${todayResult.score}/${todayResult.total}` : `✓ ${t("Done")}`}</span>
            : <><span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 14 }}>{t("Go")}</span><span style={{ fontSize: 14 }}>→</span></>}
        </span>
      </button>
    </>
  )

  return (
    <div className="carto-slide-up" style={{ display: "flex", flexDirection: "column", gap: COMPACT ? 14 : 18 }}>
      <AutoLanguageNote />
      <LanguageOffer />

      {!UI && <PatchNotesStrip onOpen={() => onNavigate("patchnotes")} />}

      {/* Hero deck opens the page (the streak chip lives in the header above),
          in this order: Flag Studio first (one of the best features, so it
          isn't hidden), the Arcade, the Codex, Flag Map, WordUp, the "Your ad here"
          slide for advertisers, Flag of the Day, Crown & Succession, the
          save-progress slide (signed-out players only) and World Cup last.
          Swipe; it loops. */}
      <HeroDeck slides={uiSlideOrder([
        { id: "studio", accent: ACCENT.play, eyebrow: t("Flag Studio"), title: t("Make your own flag"),
          body: t("Start from any real flag or a blank one, add stars and emblems, then share it."),
          cta: t("Open Flag Studio"), onClick: () => onNavigate("flagstudio"),
          art: (
            <div aria-hidden style={{ position: "relative", width: 112, aspectRatio: "3 / 2", flexShrink: 0, borderRadius: 8, overflow: "hidden",
              border: `1.5px solid ${T.surface}`, boxShadow: `0 3px 8px -4px ${tint(T.text, 0.6)}` }}>
              <FlagStudioArt animate={TODAY_HERO_TEST()} />
            </div>
          ) },
        { id: "arcade", accent: ACCENT.challenge, eyebrow: t("The Arcade"), title: t("{n} games await", { n: gameCount }),
          body: t("A swipeable trending deck, fresh picks daily, every shelf one tap from play."),
          cta: t("Open the Arcade"), onClick: onGoPlay, art: flagFan },
        { id: "codex", accent: T.cyan, eyebrow: t("The Codex"), title: t("Explore 37,000+ flags"),
          body: t("Every country, region, historical and identity flag — tap any one to dig into its story."),
          cta: t("Open the Codex"), onClick: () => onGoCodex(),
          art: (
            <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, width: 84, height: 60, flexShrink: 0 }}>
              {["za", "jp", "ch", "br"].map((c, i) => (
                <div key={c} className={`cz-codex-${i}`} style={{ borderRadius: 4, overflow: "hidden", border: `1px solid ${T.surface}`, boxShadow: `0 2px 5px -3px ${tint(T.text, 0.6)}` }}>
                  <FlagImage code={c} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
              ))}
              <CzPointer name="cz-ptr-codex" />
            </div>
          ) },
        // Flag Map, with its world on a slowly turning globe on the left (FlagGlobe below).
        ...(flagMap ? [{ id: "flagmap", accent: ACCENT[flagMap.accent], eyebrow: t("Flag Map"), title: t("The world in flags"),
          body: t("Every country, state and province in its own flag. Tap one to go in."),
          cta: t("Open Flag Map"), onClick: () => launch(flagMap), art: <FlagGlobe />, artLeft: true }] : []),
        { id: "wordup", accent: "#6c3ce1", eyebrow: "WordUp", title: "WordUp", body: "", cta: "", custom: <WordUpSlide compact={COMPACT} art={UI} /> },
        // Our own slide inviting advertisers (not an AdSense unit, so not labelled "Advertisement").
        { id: "ad", accent: T.green, eyebrow: t("Advertise on Globalio"), title: t("Your ad here"),
          body: t("Want your project or business in front of flag fans? Get in touch and we'll set it up."),
          cta: t("Contact us"), href: ADVERTISE_HREF, onClick: () => { window.location.href = ADVERTISE_HREF },
          art: (
            <div aria-hidden className="cz-ad" style={{ position: "relative", width: 92, height: 64, flexShrink: 0, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
              border: `1.5px dashed ${tint(T.green, 0.6)}`, background: tint(T.green, 0.06), color: T.green }}>
              <span className="cz-ad-horn" style={{ display: "flex" }}><Megaphone size={24} color={T.green} strokeWidth={1.6} /></span>
            </div>
          ) },
        { id: "fotd", accent: ACCENT.codex, eyebrow: `${t("Flag of the Day")} · ${t(fotd.region)}`, title: nameOf(fotd),
          body: t(fotd.funFact), cta: t("Read in the Codex"), onClick: () => onGoCodex(fotd.code),
          // Compact deck (test site): the flag as art beside the title, not a poster.
          ...(COMPACT ? { art: (
            // The country's enamel pin, as Flag Gacha has it (every country has one: public/pins/).
            <img aria-hidden alt="" className="cz-fotd-pin" src={pinThumb(fotd.code)} width={360} height={258} draggable={false}
              style={{ width: 112, height: "auto", flexShrink: 0, display: "block", filter: `drop-shadow(0 4px 5px ${tint(T.text, 0.28)})` }} />
          ) } : { cover: fotd.code }) },
        // A tip on Ko-fi (a link out), just before the maker's other project.
        { id: "support", accent: T.gold, eyebrow: t("Support Globalio"), title: t("Enjoying Globalio?"),
          body: t("It's free and made by one person. If you'd like to help keep it running, even a dollar means a lot."),
          cta: t("Support on Ko-fi"), href: KOFI_URL, onClick: () => { window.open(KOFI_URL, "_blank", "noopener") },
          art: (
            <div aria-hidden style={{ position: "relative", width: 92, height: 64, flexShrink: 0, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
              border: `1.5px solid ${tint(T.gold, 0.45)}`, background: tint(T.gold, 0.08), color: T.gold }}>
              <Coffee size={28} color={T.gold} strokeWidth={1.6} />
            </div>
          ) },
        { id: "reign", accent: "#8a2432", eyebrow: "Crown & Succession", title: "Crown & Succession", body: "", cta: "", custom: <ReignSlide compact={COMPACT} art={UI} /> },
        // Signed-out players only: sign in to keep progress everywhere, with a
        // Flag Gacha bonus. Opens the app's own sign-in card (SignInSheet above).
        ...(accounts && !signedIn ? [{ id: "save", accent: ACCENT.learn, eyebrow: t("Save your progress"), title: t("Connect your email"),
          body: t("Keep your streaks, flags and badges on every device, and get {n} bonus Flag Gacha pulls.", { n: SIGNUP_BONUS_PULLS }),
          cta: t("Connect email"), onClick: () => setSigningIn(true),
          art: <SaveProgressArt /> }] : []),
        { id: "worldcup", accent: ACCENT.today, eyebrow: t("World Cup 2026"), title: t("48 nations, one summer"),
          body: t("Flip through every team's flag, story and historical flags before kickoff."),
          cta: t("Explore the field"), onClick: () => onNavigate("worldcup"),
          art: (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 7, width: 108, flexShrink: 0 }}>
              {/* The three hosts fanned out in a rainbow arc — each flag whole, none cropped. */}
              <div style={{ position: "relative", width: 108, height: 42 }}>
                {[
                  { c: "us", x: 0, y: 13, r: -15 },
                  { c: "mx", x: 37, y: 0, r: 0 },
                  { c: "ca", x: 74, y: 13, r: 15 },
                ].map(({ c, x, y, r }) => (
                  <div key={c} style={{ position: "absolute", left: x, top: y, width: 34, height: 23,
                    borderRadius: 4, overflow: "hidden", transform: `rotate(${r}deg)`,
                    border: `1.5px solid ${T.surface}`, background: T.surfaceHi,
                    boxShadow: `0 2px 6px -3px ${tint(T.text, 0.6)}` }}>
                    <FlagImage code={c} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                  </div>
                ))}
              </div>
              {/* Soccer ball + trophy — the tournament, in two etched symbols. */}
              <div style={{ display: "flex", alignItems: "center", gap: 11, color: ACCENT.today }}>
                <SoccerBall size={19} color={ACCENT.today} />
                <LineIcon name="worldcup" size={19} color={ACCENT.today} />
              </div>
            </div>
          ) },
      ])} />
      {signingIn && (
        <Suspense fallback={null}>
          <SignInSheet onClose={() => setSigningIn(false)} onFail={() => { setSigningIn(false); onNavigate("settings") }} />
        </Suspense>
      )}

      {!COMPACT && dailyExpedition}

      {TODAY_HERO_TEST() && flagMap && <FlagMapBanner accent={ACCENT[flagMap.accent]} onOpen={() => launch(flagMap)} />}

      {/* Daily rituals — Flag Gacha and the Vault (Explore: the flags players
          make in Flag Studio, for ideas), each given a bespoke, eye-catching
          card with its own accent, a faded watermark glyph and a clear CTA. */}
      <div>
        {/* Test site: no header, every pixel of the first screen goes to the cards. */}
        {!COMPACT && <SectionHeader title={t("Daily rituals")} accent={ACCENT.today} />}
        {/* UI overhaul: the three dailies as one block, the Daily Expedition (the streak's game) first. */}
        {UI && <div style={{ display: "flex", flexDirection: "column", marginBottom: 10 }}>{dailyExpedition}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {dailyRituals.map(e => {
            if (e.id === "dailydig") return <DailyDigRitual key={e.id} onPlay={() => launch(e)} />
            if (e.id === "gacha") return <GachaRitual key={e.id} onPlay={() => launch(e)} line={gachaNext || t(e.subtitle)} />
            const isGacha = e.id === "gacha"
            const accent = isGacha ? ACCENT.codex : ACCENT.play
            const words = ink(accent) // terracotta, darkened just enough for small text
            return (
              <button key={e.id} onClick={() => launch(e)} className="geo-tap carto-card"
                style={{ position: "relative", overflow: "hidden", textAlign: "left", padding: "13px 14px", borderRadius: 16, minHeight: 104,
                  display: "flex", flexDirection: "column",
                  border: `1px solid ${tint(accent, 0.42)}`, background: `linear-gradient(155deg, ${tint(accent, 0.2)}, ${T.surface} 78%)`,
                  ["--wash" as string]: tint(accent, 0.5) }}>
                <span aria-hidden style={{ position: "absolute", top: -12, right: -10, opacity: 0.15, transform: "rotate(-12deg)", pointerEvents: "none" }}>
                  <LineIcon name={e.id} size={66} color={accent} strokeWidth={1.1} />
                </span>
                {isGacha ? (
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 10,
                    background: tint(accent, 0.16), border: `1px solid ${tint(accent, 0.34)}`, marginBottom: 9 }}>
                    <LineIcon name={e.id} size={18} color={accent} />
                  </span>
                ) : <VaultArt />}
                <div className="geo-display" style={{ fontWeight: 800, fontSize: 15, color: T.text, letterSpacing: "-0.01em", lineHeight: 1.2 }}>
                  {isGacha ? t(e.title) : t("Explore community flags!")}
                </div>
                <div style={{ color: T.muted, fontSize: 11, marginTop: 2, lineHeight: 1.35 }}>
                  {isGacha ? (gachaNext || t(e.subtitle)) : t("Flags players made in Flag Studio")}
                </div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: "auto", paddingTop: 9, fontFamily: FONT.display, fontWeight: 700, fontSize: 11.5, color: isGacha ? accent : words }}>
                  {isGacha ? t("Pull now") : t("Find inspiration")} <span>→</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Test site: Daily Expedition sits here, so Today's first screen shows the
          carousel, Flag Map and the daily rituals without scrolling. */}
      {COMPACT && !UI && dailyExpedition}

      {/* UI overhaul: the week's changes sit here, with the news, not above the carousel. */}
      {UI && <PatchNotesStrip onOpen={() => onNavigate("patchnotes")} />}

      {/* Flag News: the latest flag change, one compact row (components/FlagNewsCard.tsx) */}
      <FlagNewsCard onOpen={() => onNavigate("flagnews")} />

      {/* Flag Studio's design brief of the day (components/FlagBriefCard.tsx),
          fetched as it scrolls near: below the first screen, it never holds up
          Today's first paint. Only while switched on (src/features.ts). */}
      {DESIGN_BRIEF_ENABLED && (
        <WhenNear minHeight={132}>
          <Suspense fallback={<div aria-hidden style={{ minHeight: 132 }} />}><FlagBriefCard /></Suspense>
        </WhenNear>
      )}

      {/* Scroll-to-see ad at the very bottom of Today (never on first view) */}
      <AdBox slot={AD_SLOTS.todayFooter} />

      {/* Last on the page, by request: what Globalio is, then the footer line. */}
      <AboutGlobalio onGoCodex={() => onGoCodex()} />
      {view?.ready && view.signedIn && (state.gamesPlayed ?? 0) >= SUPPORT_ASK_AFTER && <SupportAsk />}
    </div>
  )
}

/* ── Below the first screen: renders its children once they scroll within
   200px of the scrolling <main>'s visible part (at once where the browser has
   no IntersectionObserver), and holds their place with an empty block until
   then. Once shown, they stay. ─────────────────────────────────────────── */
function WhenNear({ minHeight, children }: { minHeight: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined")
  useEffect(() => {
    const el = ref.current
    if (near || !el) return
    const io = new IntersectionObserver(seen => { if (seen.some(e => e.isIntersecting)) setNear(true) },
      { root: el.closest("main"), rootMargin: "200px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  if (near) return <>{children}</>
  return <div ref={ref} aria-hidden style={{ minHeight }} />
}

/* ── One quiet ask for a tip (Sean, 2026-12-16): only to a signed-in player
   who has played a few games, once ever on a device, on Today (never over a
   game). A small card above the tab bar; "Not now" or the link closes it and
   it doesn't come back. ──────────────────────────────────────────────────── */
const SUPPORT_ASK_AFTER = 5
const SUPPORT_ASKED_KEY = "globalio.supportAsked"
function SupportAsk() {
  const [open, setOpen] = useState(() => { try { return !localStorage.getItem(SUPPORT_ASKED_KEY) } catch { return false } })
  // Shown once: marked as soon as it appears, so a reload doesn't bring it back.
  useEffect(() => { if (open) try { localStorage.setItem(SUPPORT_ASKED_KEY, "1") } catch { /* private mode */ } }, [open])
  if (!open) return null
  return (
    <aside className="geo-toast" aria-label={t("Support Globalio")}
      style={{ position: "fixed", left: 12, right: 12, bottom: "calc(76px + env(safe-area-inset-bottom, 0px))", zIndex: 40, maxWidth: 440, margin: "0 auto",
        background: T.surfaceHi, border: `1px solid ${tint(T.gold, 0.45)}`, borderRadius: 16, padding: "12px 14px", boxShadow: "0 8px 28px rgba(31,58,60,0.18)" }}>
      <p className="geo-display" style={{ margin: 0, fontSize: 15, fontWeight: 800, color: T.text }}>{t("Enjoying Globalio?")}</p>
      <p style={{ margin: "4px 0 10px", fontSize: 12.5, lineHeight: 1.4, color: T.muted }}>{t("It's free and made by one person. If you'd like to help keep it running, even a dollar means a lot.")}</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}
          style={{ flex: "1 1 auto", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 40, padding: "0 14px", borderRadius: 999,
            background: T.gold, color: T.surfaceHi, fontSize: 13, fontWeight: 700, textDecoration: "none" }}>
          <LineIcon name="heart" size={14} strokeWidth={1.8} color={T.surfaceHi} />{t("Support on Ko-fi")}
        </a>
        <button type="button" onClick={() => setOpen(false)}
          style={{ flex: "0 0 auto", minHeight: 40, padding: "0 14px", borderRadius: 999, background: "transparent", border: `1px solid ${T.line}`, color: T.muted, fontSize: 13, fontWeight: 600 }}>
          {t("Not now")}
        </button>
      </div>
    </aside>
  )
}

/* ── About Globalio: the last thing on Today. Two sentences on what the site
   is, then one small line of the links every page needs (privacy, terms,
   contact) and when it was last updated. The Codex link opens the Codex tab;
   a new tab or window still gets the /codex/ page. ───────────────────────── */
const FOOTER_LINKS: [string, string][] = [["/privacy.html", msg("Privacy")], ["/terms.html", msg("Terms")], ["/contact/", msg("Contact")]]
function AboutGlobalio({ onGoCodex }: { onGoCodex: () => void }) {
  const openCodex = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onGoCodex()
  }
  const footer = (
    <>
      <nav aria-label={t("Site")} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", marginTop: COMPACT ? 8 : 16, fontSize: 11.5 }}>
        {FOOTER_LINKS.map(([href, label]) => (
          <a key={href} href={href} style={{ display: "inline-flex", alignItems: "center", minHeight: 32, padding: "0 8px", color: T.dim, textDecoration: "none" }}>{t(label)}</a>
        ))}
        <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, minHeight: 32, padding: "0 8px", color: T.gold, fontWeight: 600, textDecoration: "none" }}>
          <LineIcon name="heart" size={12} strokeWidth={1.8} color={T.gold} />{t("Support Globalio")}
        </a>
      </nav>
      <p style={{ textAlign: "center", fontSize: 10.5, color: T.dim, margin: "0 0 8px" }}>
        {t("Last updated {date} · New games every month", { date: localDate(LAST_UPDATED) })}
      </p>
    </>
  )
  // Test site: one small row, the maker's photo and a link to the About page.
  if (COMPACT) return (
    <section aria-labelledby="about-globalio" style={{ marginTop: 8, paddingTop: 12, borderTop: `1px solid ${T.line}` }}>
      <a href={`${import.meta.env.BASE_URL}about/`} style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
        <img src={`${import.meta.env.BASE_URL}about/sean.jpg`} alt="" width={36} height={36} loading="lazy" decoding="async"
          style={{ width: 36, height: 36, borderRadius: 999, objectFit: "cover", objectPosition: "50% 20%", flexShrink: 0, border: `1px solid ${T.line}` }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span id="about-globalio" className="geo-display" style={{ display: "block", fontSize: 13.5, fontWeight: 800, color: T.text }}>{t("About Globalio")}</span>
          <span style={{ display: "block", color: T.muted, fontSize: 11, lineHeight: 1.35 }}>{t("Globalio is a free flag and geography game made by one independent developer who loves flags.")}</span>
        </span>
        <LineIcon name="chevronright" size={14} strokeWidth={1.8} color={T.dim} />
      </a>
      {footer}
    </section>
  )
  return (
    <section aria-labelledby="about-globalio" style={{ marginTop: 24, paddingTop: 16, borderTop: `1px solid ${T.line}` }}>
      <h2 id="about-globalio" className="geo-display" style={{ fontSize: 16, fontWeight: 800, margin: 0, color: T.text, letterSpacing: "-0.01em" }}>{t("About Globalio")}</h2>
      <p style={{ color: T.muted, fontSize: 13, lineHeight: 1.6, margin: "8px 0 0" }}>
        {t("Globalio is a free flag and geography game made by one independent developer who loves flags.")}{" "}
        {tr("The {codex} gathers more than 37,000 flags, from peoples and cities to organizations and states that no longer exist.", {
          codex: <a href="/codex/" onClick={openCodex} style={{ color: ACCENT.today, fontWeight: 600, textDecoration: "underline" }}>{t("Codex")}</a>,
        })}
      </p>
      <nav aria-label={t("Site")} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", marginTop: 16, fontSize: 11.5 }}>
        {/* Spaced apart, with no separators: a wrapped line never starts on a stray dot. */}
        {FOOTER_LINKS.map(([href, label]) => (
          <a key={href} href={href} style={{ display: "inline-flex", alignItems: "center", minHeight: 32, padding: "0 8px", color: T.dim, textDecoration: "none" }}>{t(label)}</a>
        ))}
      </nav>
      <p style={{ textAlign: "center", fontSize: 10.5, color: T.dim, margin: "0 0 8px" }}>
        {t("Last updated {date} · New games every month", { date: localDate(LAST_UPDATED) })}
      </p>
    </section>
  )
}

/* ── Hero deck: a looping, swipeable carousel of image-led slides. Pointer-drag
   is axis-locked (vertical page scrolls pass straight through), wraps past
   either end, and every slide shares one fixed height so the carousel never
   jumps as you swipe. ──────────────────────────────────────────────────────── */
/** The UI overhaul's carousel: Flag Studio, Flag of the Day, the Codex, the
 *  Arcade and the save-progress slide, then the maker's other projects and the
 *  advertisers' slide at the back. Flag Map's slide is gone (its banner sits
 *  right under the carousel) and so is World Cup 2026's (the cup is over). */
const UI_SLIDES = ["studio", "fotd", "codex", "arcade", "save", "wordup", "support", "reign", "ad"]
function uiSlideOrder(slides: SlideData[]): SlideData[] {
  if (!UI) return slides
  return UI_SLIDES.map(id => slides.find(sl => sl.id === id)).filter((sl): sl is SlideData => !!sl)
}

interface SlideData {
  /** Names the slide for the UI overhaul's order (UI_SLIDES). */
  id?: string
  accent: string; eyebrow: string; title: string; body: string; cta: string
  onClick?: () => void; art?: ReactNode; watermark?: string
  /** Makes the CTA a real link (e.g. a mailto:) instead of a button. */
  href?: string
  /** Puts the art on the left of the text, and keeps it (smaller) on narrow phones. */
  artLeft?: boolean
  /** A fully custom slide (used for the maker's other projects, in their own style). */
  custom?: ReactNode
  /** A flag code — renders the slide as a full-bleed flag poster instead of the
   *  paper-card layout, so the deck mixes two visual formats as you swipe. */
  cover?: string
}
const HERO_H = 238
// Test site (features.ts → TODAY_HERO_TEST): a shorter deck with no descriptions,
// so the first screen reaches the daily rituals.
const COMPACT = TODAY_HERO_TEST()
const DECK_H = COMPACT ? 148 : HERO_H

// The "Your ad here" slide's Contact us: the one public email.
const ADVERTISE_HREF = "mailto:sjoudrie@gmail.com?subject=Advertising%20on%20Globalio"

// Desktop (fine-pointer) detection — gates the click arrows on the carousels
// and other mouse affordances. Evaluated once; a device doesn't change class.
const HAS_MOUSE = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: fine)").matches

// Etched-line soccer ball to match the LineIcon family (lucide has no ball glyph).
function SoccerBall({ size = 18, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 6.4 L16 9.3 L14.5 14 L9.5 14 L8 9.3 Z" />
      <path d="M12 6.4 V2.6 M16 9.3 L19.6 8 M14.5 14 L17 17 M9.5 14 L7 17 M8 9.3 L4.4 8" />
    </svg>
  )
}

/* The Vault tile's art (Daily rituals → Explore community flags). Sean will
   make a flag to use here; until then it's Flag Studio's poster flag laid
   over a real one. To swap it, change only what this draws: it sits in a
   58×34 box above the tile's title. */
function VaultArt() {
  const flag = { position: "absolute", width: 42, height: 28, borderRadius: 4, overflow: "hidden",
    border: `1.5px solid ${T.surface}`, boxShadow: `0 2px 6px -3px ${tint(T.text, 0.6)}` } as const
  return (
    <span aria-hidden style={{ position: "relative", display: "block", width: 58, height: 34, marginBottom: 9, flexShrink: 0 }}>
      <span style={{ ...flag, left: 0, top: 3, transform: "rotate(-7deg)" }}>
        <FlagImage code="za" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </span>
      <span style={{ ...flag, left: 14, top: 4, transform: "rotate(5deg)" }}>
        <FlagStudioArt />
      </span>
    </span>
  )
}

/* The save-progress slide's art: the mascot, with the Flag Gacha bonus that
   comes with signing in. */
function SaveProgressArt() {
  return (
    <div aria-hidden style={{ position: "relative", width: 92, height: 68, flexShrink: 0, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
      border: `1.5px solid ${tint(ACCENT.learn, 0.5)}`, background: tint(ACCENT.learn, 0.08) }}>
      <EarthLogo size={46} />
      <CzPointer name="cz-ptr-save" />
      <span className="cz-save-mail" style={{ position: "absolute", top: -9, right: -9, width: 26, height: 26, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center",
        background: T.surface, border: `1px solid ${tint(ACCENT.learn, 0.6)}` }}>
        <LineIcon name="mail" size={14} color={ink(ACCENT.learn)} />
      </span>
      <span className="cz-save-bonus" style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", gap: 4,
        padding: "3px 8px", borderRadius: 999, whiteSpace: "nowrap", background: T.surface, border: `1px solid ${tint(ACCENT.codex, 0.5)}`,
        fontFamily: FONT.mono, fontWeight: 700, fontSize: 11, color: ACCENT.codex }}>
        <LineIcon name="gacha" size={12} color={ACCENT.codex} /> +{SIGNUP_BONUS_PULLS}
      </span>
    </div>
  )
}

/* The Flag Map slide's art: the world in flags (Flag Map's own first level) on a globe that
   turns slowly, west to east. The picture is one turn of the world, longitude straight across
   and latitude by its sine, as a globe seen side-on shows it (public/flagmap/globe-strip.webp,
   made by scripts/flagmap/globe-strip.mjs); it scrolls inside the circle, twice over so it
   loops, under a soft shade that rounds it. Only the slide on show is drawn, so it turns only
   while it's in view, and stops while Today is scrolled past it. Under reduced motion it
   stands still, facing the Atlantic, Europe and Africa (index.css → .flag-globe). */
/* Flag Map's banner on Today (test site: features.ts → TODAY_HERO_TEST), under
   Daily Expedition: a big globe, zoomed in and cut off by the card's edges,
   turns in the left third; the whole card opens Flag Map. */
function FlagMapBanner({ accent, onOpen }: { accent: string; onOpen: () => void }) {
  // The map turns only while it's on screen.
  const fmbRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const el = fmbRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => el.classList.toggle("fmb-paused", !e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // UI overhaul (test site): the banner is a strip of the map itself on a paper
  // sea (public/today/flagmap-banner.webp, scripts/flagmap/globe-strip.mjs
  // --banner), the words on a paper fade over its west. The world turns slowly,
  // always (one turn in 90s); a press zooms it a little (index.css → .fmb).
  if (UI) return (
    <button ref={fmbRef} onClick={onOpen} className="carto-card fmb"
      style={{ position: "relative", display: "block", width: "100%", minHeight: 108, padding: 0, overflow: "hidden",
        borderRadius: 16, textAlign: "left", cursor: "pointer", border: `1px solid ${T.line}`, background: T.void,
        ["--wash" as string]: tint(accent, 0.42) }}>
      <span aria-hidden className="fmb-zoom">
        <span className="fmb-map" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}today/flagmap-banner.webp)` }} />
      </span>
      <span aria-hidden className="fmb-fade" style={{ background: `linear-gradient(90deg, ${T.surface} 0%, ${T.surface} 34%, ${tint(T.surface, 0)} 64%)` }} />
      <span style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", width: "54%", minHeight: 108, padding: "12px 0 12px 16px" }}>
        <span className="geo-micro" style={{ display: "block", fontSize: 9, color: accent }}>◦ {t("Flag Map")}</span>
        <span className="geo-display" style={{ display: "block", fontWeight: 800, fontSize: 19, lineHeight: 1.15, letterSpacing: "-0.02em", color: T.text, marginTop: 4 }}>
          {t("The world in flags")}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 8, fontFamily: FONT.display, fontWeight: 700, fontSize: 12, color: ink(accent) }}>
          {t("Open Flag Map")} <span aria-hidden>→</span>
        </span>
      </span>
    </button>
  )
  return (
    <button onClick={onOpen} className="geo-tap carto-card flagmap-banner"
      style={{ position: "relative", display: "flex", alignItems: "center", width: "100%", minHeight: 96, padding: 0, overflow: "hidden",
        borderRadius: 16, textAlign: "left", cursor: "pointer", border: `1px solid ${tint(accent, 0.36)}`,
        background: `linear-gradient(150deg, ${tint(accent, 0.12)}, ${T.surface} 70%)`, ["--wash" as string]: tint(accent, 0.42) }}>
      <span aria-hidden className="flagmap-banner-globe"><FlagGlobe /></span>
      <span style={{ flex: 1, minWidth: 0, padding: "12px 8px 12px 0" }}>
        <span className="geo-micro" style={{ display: "block", fontSize: 9, color: accent }}>◦ {t("Flag Map")}</span>
        <span className="geo-display" style={{ display: "block", fontWeight: 800, fontSize: 19, lineHeight: 1.15, letterSpacing: "-0.02em", color: T.text, marginTop: 4 }}>
          {t("The world in flags")}
        </span>
      </span>
      <span aria-hidden style={{ flexShrink: 0, width: 32, height: 32, marginRight: 14, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: accent }}>
        <LineIcon name="chevronright" size={16} strokeWidth={2} color={T.onAccent} />
      </span>
    </button>
  )
}

function FlagGlobe() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => el.classList.toggle("flag-globe-paused", !e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <span ref={ref} aria-hidden className="flag-globe" style={{ border: `1.5px solid ${T.text}` }}>
      <span className="flag-globe-strip" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}flagmap/globe-strip.webp)` }} />
    </span>
  )
}

function DeckArrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  return (
    <button aria-label={dir < 0 ? t("Previous slide") : t("Next slide")} onClick={onClick} className="geo-tap"
      style={{ width: COMPACT ? 24 : 32, height: COMPACT ? 24 : 32, margin: dir < 0 ? "0 8px 0 0" : "0 0 0 8px", borderRadius: 999,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: T.surface, border: `1px solid ${T.line}`, color: T.muted, cursor: "pointer" }}>
      {dir < 0 ? <ChevronLeftIcon size={16} color={T.muted} strokeWidth={1.8} absoluteStrokeWidth /> : <LineIcon name="chevronright" size={16} strokeWidth={1.8} color={T.muted} />}
    </button>
  )
}

function HeroDeck({ slides }: { slides: SlideData[] }) {
  const n = slides.length
  const [idx, setIdx] = useState(0)
  const [dx, setDx] = useState(0)
  const startX = useRef(0)
  const startY = useRef(0)
  const axis = useRef<null | "h" | "v">(null)
  const moved = useRef(false)
  const dragging = useRef(false)
  const [reduce] = useState(() =>
    typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  if (!n) return null
  // The deck can lose a slide while it's open (signing in drops the
  // save-progress slide): stay on a slide that's still there.
  const at = Math.min(idx, n - 1)

  const go = (d: number) => { setIdx(i => (Math.min(i, n - 1) + d + n) % n); setDx(0) }
  const commit = (dir: number) => {
    if (reduce) { go(dir); return }
    setDx(-dir * (typeof window !== "undefined" ? window.innerWidth : 400))
    window.setTimeout(() => go(dir), 200)
  }
  const cur = slides[at]

  return (
    <div className={UI ? "cz-live" : undefined}>
      <div style={{ position: "relative", height: DECK_H, touchAction: "pan-y" }}
        onPointerDown={e => { dragging.current = true; axis.current = null; moved.current = false; startX.current = e.clientX; startY.current = e.clientY; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* ignore */ } }}
        onPointerMove={e => {
          if (!dragging.current) return
          const ax = e.clientX - startX.current, ay = e.clientY - startY.current
          if (axis.current === null) {
            if (Math.abs(ax) < 8 && Math.abs(ay) < 8) return
            axis.current = Math.abs(ax) > Math.abs(ay) ? "h" : "v"
          }
          if (axis.current === "v") { dragging.current = false; setDx(0); return }
          moved.current = true; setDx(ax)
        }}
        onPointerUp={() => {
          if (!dragging.current) { axis.current = null; return }
          dragging.current = false
          const horiz = axis.current === "h"; axis.current = null
          if (horiz && Math.abs(dx) > 48) commit(dx < 0 ? 1 : -1)
          else { if (!moved.current) cur.onClick?.(); setDx(0) }
        }}
        onPointerCancel={() => { dragging.current = false; axis.current = null; setDx(0) }}>
        <div style={{
          position: "absolute", inset: 0,
          transform: `translateX(${dx}px)`,
          transition: dragging.current ? "none" : "transform 0.22s cubic-bezier(0.2,0.7,0.2,1)",
          opacity: Math.max(0, 1 - Math.abs(dx) / 520),
        }}>
          <DeckSlide {...cur} />
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: COMPACT ? 4 : 6, marginTop: COMPACT ? 6 : 12 }}>
        {/* Mouse users can't swipe naturally: arrows sit beside the dots, never over the slide text. */}
        {HAS_MOUSE && <DeckArrow dir={-1} onClick={() => commit(-1)} />}
        {slides.map((_, i) => (
          <span key={i} aria-hidden style={{ width: i === at ? 18 : 6, height: 6, borderRadius: 3, background: i === at ? cur.accent : T.line, transition: "width 0.25s, background 0.2s" }} />
        ))}
        {HAS_MOUSE && <DeckArrow dir={1} onClick={() => commit(1)} />}
      </div>
    </div>
  )
}

/* One deck slide — fills the deck's fixed height, text on the left, optional
   poster art on the right (or a big etched watermark behind). The whole card is
   tappable (handled by HeroDeck); the CTA stays a real button for keyboard. */
function DeckSlide({ accent, eyebrow, title, body, cta, onClick, href, art, artLeft, watermark, cover, custom }: SlideData) {
  // A custom slide's code loads late (see WordUpSlide): an empty card holds its place.
  if (custom) return (
    <Suspense fallback={<div aria-hidden style={{ height: "100%", borderRadius: 16, background: T.surface, border: `1px solid ${tint(accent, 0.36)}` }} />}>
      {custom}
    </Suspense>
  )
  const disabled = !onClick
  // Art on the left (Flag Map's globe) stays on narrow phones, smaller; art on the right gives way there.
  const leftArt = artLeft ? art : undefined
  if (artLeft) art = undefined
  if (cover) {
    // Flag-poster format: the flag fills the TOP of the card, fully visible with
    // nothing over it, and the text lives in a solid caption panel below.
    // The caption sizes itself and the flag takes whatever height is left —
    // the old fixed 44%/56% split let flexbox squash the title and body when
    // the content ran tall, chopping text mid-glyph. Every caption row is
    // flexShrink:0 so nothing can ever be vertically crushed again.
    return (
      <div className="carto-card"
        style={{ height: "100%", overflow: "hidden", borderRadius: 16, border: `1px solid ${tint(accent, 0.4)}`, background: T.surface, display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, minHeight: 56, overflow: "hidden", background: T.surfaceHi, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* contain (not cover) so the whole flag reads — no cropped edges/emblems. */}
          <FlagImage code={cover} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
        </div>
        <div style={{ flexShrink: 0, background: T.surface, borderTop: `1px solid ${tint(accent, 0.35)}`, padding: "10px 16px 13px", display: "flex", flexDirection: "column" }}>
          <div className="geo-micro" style={{ flexShrink: 0, fontSize: 9, color: accent, marginBottom: 5 }}>◦ {eyebrow}</div>
          <div className="geo-display" style={{ flexShrink: 0, fontWeight: 800, fontSize: 20, lineHeight: 1.15, letterSpacing: "-0.02em", color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {title}
          </div>
          <div style={{ flexShrink: 0, color: T.muted, fontSize: 12, marginTop: 4, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {body}
          </div>
          <button onClick={onClick} onPointerDown={e => e.stopPropagation()} disabled={disabled} className={disabled ? "" : "geo-tap"}
            style={{ flexShrink: 0, alignSelf: "flex-start", marginTop: 9, display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, minHeight: 36, background: accent, color: T.onAccent, cursor: disabled ? "default" : "pointer" }}>
            <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 13.5 }}>{cta}</span>
            {!disabled && <span style={{ fontSize: 13.5 }}>→</span>}
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="carto-card"
      style={{
        height: "100%", position: "relative", overflow: "hidden", padding: COMPACT ? "12px 16px" : 18, borderRadius: 16, textAlign: "left",
        border: `1px solid ${tint(accent, 0.36)}`,
        background: `linear-gradient(150deg, ${tint(accent, 0.16)}, ${T.surface} 70%)`,
        ["--wash" as string]: tint(accent, 0.42),
      }}>
      {watermark && (
        <div style={{ position: "absolute", right: -18, bottom: -22, opacity: 0.12, color: accent, pointerEvents: "none" }}>
          <LineIcon name={watermark} size={130} color={accent} strokeWidth={1.1} />
        </div>
      )}
      <div style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", gap: 14 }}>
        {leftArt && <div style={{ display: "flex", flexShrink: 0 }}>{leftArt}</div>}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div className="geo-micro" style={{ flexShrink: 0, fontSize: 9, color: accent, marginBottom: COMPACT ? 4 : 7 }}>◦ {eyebrow}</div>
          <div className="geo-display" style={{ flexShrink: 0, fontWeight: 800, fontSize: COMPACT ? 22 : 25, lineHeight: 1.06, letterSpacing: "-0.02em", color: T.text, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {title}
          </div>
          {!COMPACT && <div style={{
            flexShrink: 0, color: T.muted, fontSize: 12.5, marginTop: 6, lineHeight: 1.5,
            display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>{body}</div>}
          {href ? (
            <a href={href} onPointerDown={e => e.stopPropagation()} className="geo-tap"
              style={{ flexShrink: 0, alignSelf: "flex-start", marginTop: COMPACT ? 8 : 14, display: "inline-flex", alignItems: "center", gap: 8, padding: COMPACT ? "8px 18px" : "11px 20px", borderRadius: 999, minHeight: COMPACT ? 40 : 44, background: accent, color: T.onAccent, textDecoration: "none" }}>
              <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 14.5, whiteSpace: "nowrap" }}>{cta}</span>
              <span style={{ fontSize: 15 }}>→</span>
            </a>
          ) : (
            <button onClick={onClick} onPointerDown={e => e.stopPropagation()} disabled={disabled}
              className={disabled ? "" : "geo-tap"}
              style={{ flexShrink: 0, alignSelf: "flex-start", marginTop: COMPACT ? 8 : 14, display: "inline-flex", alignItems: "center", gap: 8, padding: COMPACT ? "8px 18px" : "11px 20px", borderRadius: 999, minHeight: COMPACT ? 40 : 44, background: accent, color: T.onAccent, cursor: disabled ? "default" : "pointer" }}>
              <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 14.5, whiteSpace: "nowrap" }}>{cta}</span>
              {!disabled && <span style={{ fontSize: 15 }}>→</span>}
            </button>
          )}
        </div>
        {/* Under 360px the art goes, so the CTA keeps to one line (it wrapped
            to three, "Open / Flag / Studio") and the body isn't cut short. */}
        {art && <div className="hero-art" style={{ display: "flex", flexShrink: 0 }}>{art}</div>}
      </div>
    </div>
  )
}

/* ── YOU — your profile first, then your progress (./YouTab.tsx). ───────── */
function YouTab({ state, onNavigate, onSetUsername, onOpenPlayer }: {
  state: AppState; onNavigate: (s: string) => void; onSetUsername: (name: string) => void; onOpenPlayer: (username: string) => void
}) {
  return (
    <Suspense fallback={<div role="status" aria-busy="true" style={{ padding: 32, textAlign: "center", color: T.muted, fontSize: 13 }}>{t("Loading your profile…")}</div>}>
      <YouTabLazy state={state} onNavigate={onNavigate} onSetName={onSetUsername} onOpenPlayer={onOpenPlayer} />
    </Suspense>
  )
}
