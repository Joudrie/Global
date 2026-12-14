import { useState, useCallback, useEffect, useLayoutEffect, useMemo, useRef, lazy, Suspense, Component } from "react"
import type { ReactNode } from "react"
import MainTabs from "./components/MainTabs"
import { REGISTRY, ABROAD_LINK_KINDS, currentId } from "./ui/registry"
import { CONNECTIONS_ENABLED, DAILY_DIG_ENABLED, DESIGN_BRIEF_ENABLED, FLAGLE_ENABLED, LOCAL_FLAGS_TEST, POSTER_MAKER_TEST } from "./features"
import { setFlagMapAt } from "./flagmap/deepLink"
import type { AbroadKind, TabKey } from "./ui/registry"
import { T } from "./ui/tokens"
import { GameContext } from "./ui/gameContext"
import EarthLogo from "./components/EarthLogo"
import type { HistoricalRegion } from "./data/historicalFlags"
import { t, msg } from "./i18n"
import { noteScreen } from "./i18n/report"
import { useLanguageData } from "./i18n/react"

// The Flag Sets that earn a crown when every flag in them is learned.
const CROWN_SET_IDS = new Set(["world", "europe", "africa", "asia", "americas", "oceania", "middle-east"])

// Every game/destination screen is code-split so the initial load only ships
// the dashboard shell — each screen's JS is fetched the first time it's opened.
// The welcome: only a new visitor downloads it.
const Onboarding = lazy(() => import("./components/Onboarding"))
const FlagsScreen = lazy(() => import("./components/FlagsScreen"))
const QuizScreen = lazy(() => import("./components/QuizScreen"))
const ReverseQuizScreen = lazy(() => import("./components/ReverseQuizScreen"))
const CapitalQuizScreen = lazy(() => import("./components/CapitalQuizScreen"))
const AbroadGameScreen = lazy(() => import("./components/AbroadGameScreen"))
const NativeNamesScreen = lazy(() => import("./components/NativeNamesScreen"))
const DemonymsScreen = lazy(() => import("./components/DemonymsScreen"))
const SpokenHereScreen = lazy(() => import("./components/SpokenHereScreen"))
const WhoseArmsScreen = lazy(() => import("./components/WhoseArmsScreen"))
const FlagGridScreen = lazy(() => import("./components/FlagGridScreen"))
const ChallengeScreen = lazy(() => import("./components/ChallengeScreen"))
const ResultScreen = lazy(() => import("./components/ResultScreen"))
const AchievementsScreen = lazy(() => import("./components/AchievementsScreen"))
const ProfileScreen = lazy(() => import("./components/ProfileScreen"))
const PlayerScreen = lazy(() => import("./components/PlayerScreen"))
const FlashcardsScreen = lazy(() => import("./components/FlashcardsScreen"))
const LanguageQuizScreen = lazy(() => import("./components/LanguageQuizScreen"))
const CodexScreen = lazy(() => import("./components/CodexScreen"))
const GeoQuizScreen = lazy(() => import("./components/GeoQuizScreen"))
const GauntletScreen = lazy(() => import("./components/GauntletScreen"))
const SettingsScreen = lazy(() => import("./components/SettingsScreen"))
const TierListScreen = lazy(() => import("./components/TierListScreen"))
const OddOneOutScreen = lazy(() => import("./components/OddOneOutScreen"))
const ConnectionsScreen = lazy(() => import("./components/ConnectionsScreen"))
const TheCropScreen = lazy(() => import("./components/TheCropScreen"))
const FlagDNAScreen = lazy(() => import("./components/FlagDNAScreen"))
const BuildFlagScreen = lazy(() => import("./components/BuildFlagScreen"))
const FlagStudioScreen = lazy(() => import("./components/FlagStudioScreen"))
const FlagIdentifierScreen = lazy(() => import("./components/FlagIdentifierScreen"))
const FlagMapScreen = lazy(() => import("./components/FlagMapScreen"))
const ExploreScreen = lazy(() => import("./components/ExploreScreen"))
// Poster Maker (test site only: src/features.ts → POSTER_MAKER_TEST), its own chunk.
const PosterMakerScreen = lazy(() => import("./components/PosterMakerScreen"))
// Daily Dig (src/features.ts → DAILY_DIG_ENABLED), its own chunk.
const DailyDigScreen = lazy(() => import("./components/DailyDigScreen"))
const GeoPaintScreen = lazy(() => import("./components/GeoPaintScreen"))
const SketchFlagScreen = lazy(() => import("./components/SketchFlagScreen"))
const SpotErrorScreen = lazy(() => import("./components/SpotErrorScreen"))
const FlagOutlineScreen = lazy(() => import("./components/FlagOutlineScreen"))
const ThePeelScreen = lazy(() => import("./components/ThePeelScreen"))
const ConfusablesScreen = lazy(() => import("./components/ConfusablesScreen"))
const TheComposerScreen = lazy(() => import("./components/TheComposerScreen"))
const SilhouetteScreen = lazy(() => import("./components/SilhouetteScreen"))
const FlagFamiliesScreen = lazy(() => import("./components/FlagFamiliesScreen"))
const FunFactScreen = lazy(() => import("./components/FunFactScreen"))
const ProgressMapScreen = lazy(() => import("./components/ProgressMapScreen"))
const HistoricalFlagScreen = lazy(() => import("./components/HistoricalFlagScreen"))
const IdentityFlagScreen = lazy(() => import("./components/IdentityFlagScreen"))
const ProvinceRouletteScreen = lazy(() => import("./components/ProvinceRouletteScreen"))
const SubdivisionStumperScreen = lazy(() => import("./components/SubdivisionStumperScreen"))
const LineageScreen = lazy(() => import("./components/LineageScreen"))
const SubdivisionStatsScreen = lazy(() => import("./components/SubdivisionStatsScreen"))
const MegaCodexScreen = lazy(() => import("./components/MegaCodexScreen"))
const FlagDiagnosticsScreen = lazy(() => import("./components/FlagDiagnosticsScreen"))
const FlagleScreen = lazy(() => import("./components/FlagleScreen"))
const HigherLowerScreen = lazy(() => import("./components/HigherLowerScreen"))
const DeadOrAliveScreen = lazy(() => import("./components/DeadOrAliveScreen"))
const FrankenflagScreen = lazy(() => import("./components/FrankenflagScreen"))
const FlagFusionScreen = lazy(() => import("./components/FlagFusionScreen"))
const DescribeItScreen = lazy(() => import("./components/DescribeItScreen"))
const FlagBracketScreen = lazy(() => import("./components/FlagBracketScreen"))
const RealOrBotScreen = lazy(() => import("./components/RealOrBotScreen"))
const ForgeryScreen = lazy(() => import("./components/ForgeryScreen"))
const FlagTimelineScreen = lazy(() => import("./components/FlagTimelineScreen"))
const BorderMapScreen = lazy(() => import("./components/BorderMapScreen"))
const BorderChainScreen = lazy(() => import("./components/BorderChainScreen"))
const FlagGachaScreen = lazy(() => import("./components/FlagGachaScreen"))
const PrideRouletteScreen = lazy(() => import("./components/PrideRouletteScreen"))
const SymbolHuntScreen = lazy(() => import("./components/SymbolHuntScreen"))
const TwoTruthsScreen = lazy(() => import("./components/TwoTruthsScreen"))
const CapitalMatchScreen = lazy(() => import("./components/CapitalMatchScreen"))
const OddBorderOutScreen = lazy(() => import("./components/OddBorderOutScreen"))
const ContinentSortScreen = lazy(() => import("./components/ContinentSortScreen"))
const StatClashScreen = lazy(() => import("./components/StatClashScreen"))
const AtlasScreen = lazy(() => import("./components/AtlasScreen"))
const USCityFlagScreen = lazy(() => import("./components/USCityFlagScreen"))
const WorldCupScreen = lazy(() => import("./components/WorldCupScreen"))
const SupporterScreen = lazy(() => import("./components/SupporterScreen"))
const PatchNotesScreen = lazy(() => import("./components/PatchNotesScreen"))
const FlagNewsScreen = lazy(() => import("./components/FlagNewsScreen"))
import { setSupporterHandler } from "./utils/supporterNav"
import { countGameOpen } from "./utils/gameCounts"
import { notePlay } from "./utils/favorites"
import { startAccountSync, SIGN_IN_RETURN, accountsVisible, profilesVisible } from "./accounts"
import AchievementToast from "./components/AchievementToast"
import OwnerGrants from "./components/OwnerGrants"
import UsernamePrompt from "./components/UsernamePrompt"
import { gameSnapshot } from "./utils/snapshot"
import { noteFirstSeen, requestProfileEdit } from "./profile/local"
import { checkAchievements } from "./profile/achievements"
import { demoOn, profileLinkUser } from "./profile/link"
import { REMIX_EVENT } from "./utils/codexRemix"
import { BRIEF_EVENT } from "./utils/briefEvent"
import type { RemixStart } from "./utils/codexRemix"
import { FLAGS } from "./data/flags"
import type { FlagRecord } from "./data/flags"
import { shouldWelcome } from "./utils/storage"
import { startDeviceBackup } from "./utils/deviceBackup"
import { loadState, saveState, markFlagLearned, markSubLearned, recordDailyResult, awardCrown, saveShareResult, setPremium, recordGamePlayed } from "./utils/storage"
import type { AppState, ShareResult } from "./utils/storage"
import { buildDailyQuiz, buildSetQuiz } from "./utils/quiz"
import type { Question } from "./utils/quiz"
import { todayString } from "./utils/prng"

type Screen = "splash" | "patchnotes" | "home" | "flags" | "quiz" | "reversequiz" | "result" | "achievements" | "profile" | "flashcards" | "language" | "capitalquiz" | "challenge" | "codex" | "geo" | "gauntlet" | "tierlist" | "settings" | "oddoneout" | "thecrop" | "flagdna" | "buildflag" | "geopaint" | "sketchflag" | "spoterror" | "flagoutline" | "thepeel" | "lookalikes" | "composer" | "silhouette" | "flagfamilies" | "funfact" | "progressmap" | "historical" | "identity" | "provinceroulette" | "substumper" | "lineage" | "substats" | "megacodex" | "flagle" | "higherlower" | "deadoralive" | "frankenflag" | "describeit" | "flagbracket" | "realorbot" | "forgery" | "timeline" | "bordermap" | "borderchain" | "gacha" | "symbolhunt" | "twotruths" | "capitalmatch" | "oddborder" | "continentsort" | "statclash" | "atlas" | "uscityflags" | "prideroulette" | "flagdiag" | "worldcup" | "supporter" | "connections" | "flagstudio" | "flagidentifier" | "flagmap" | "explore" | "flagnews" | "abroad" | "nativenames" | "demonyms" | "spoken" | "whosearms" | "flaggrid" | "flagfusion" | "postermaker" | "dailydig" | "player"

// The daily's answers so far, so leaving mid-round and coming back resumes it
// instead of dealing the same questions again for a second try.
const DAILY_PROGRESS_KEY = "globalio_daily_progress"
type Answer = "correct" | "wrong"
function loadDailyProgress(date: string): Answer[] {
  try {
    const p = JSON.parse(localStorage.getItem(DAILY_PROGRESS_KEY) ?? "null")
    return p?.date === date && Array.isArray(p.answers) ? p.answers.filter((a: unknown) => a === "correct" || a === "wrong") : []
  } catch { return [] }
}
function saveDailyProgress(date: string, answers: Answer[] | null) {
  try {
    if (answers) localStorage.setItem(DAILY_PROGRESS_KEY, JSON.stringify({ date, answers }))
    else localStorage.removeItem(DAILY_PROGRESS_KEY)
  } catch { /* ignore */ }
}

interface ActiveQuiz {
  /** Answers already given (a resumed daily). */
  resume?: Answer[]
  questions: Question[]
  title: string
  isDaily: boolean
  setId: string
  setFlags: FlagRecord[]
  backTo: Screen // where the quiz's back button goes: Flag Sets only when started there
}

// A failed lazy chunk (flaky network, stale deploy) used to white-screen the
// whole app. Catch it and offer a reload instead.
class ScreenErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, background: T.bg, color: T.text, padding: 24, textAlign: "center" }}>
        <EarthLogo size={46} />
        <div style={{ fontWeight: 700, fontSize: 17 }}>{t("That screen failed to load")}</div>
        <div style={{ color: T.muted, fontSize: 13, maxWidth: 260 }}>{t("Usually a connection blip or a fresh update. Reloading fixes it.")}</div>
        <button onClick={() => window.location.reload()}
          style={{ marginTop: 6, padding: "10px 22px", borderRadius: 999, background: T.amber, color: T.onAccent, fontWeight: 700, fontSize: 14 }}>
          {t("Reload")}
        </button>
      </div>
    )
  }
}

// Brief placeholder while a code-split screen's chunk loads (usually a blink).
function ScreenFallback() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: T.bg }}>
      <div className="geo-loading" role="status" aria-label={t("Loading")} style={{ opacity: 0.6 }}>
        <EarthLogo size={46} />
      </div>
      <style>{`@keyframes geoPulse{0%,100%{opacity:0.35}50%{opacity:0.85}}@media (prefers-reduced-motion: no-preference){.geo-loading{animation:geoPulse 1s ease-in-out infinite}}`}</style>
    </div>
  )
}

// Deep link straight into a game: globalio.app/?play=realorbot (any registry
// id), ?play=daily or ?play=quickplay. Lets a social post or bio link drop a
// new player into the exact game they just saw instead of the dashboard.
// A Flag Studio share link carries the design as ?design=…; read it before the
// deep-link handler tidies the URL.
const SHARED_DESIGN = (() => {
  try { return new URLSearchParams(window.location.search).get("design") } catch { return null }
})()

// ?play=flagstudio&brief=1 opens Flag Studio on today's design brief (the
// link a finished brief is shared with). Read before the address is tidied.
// While the brief is switched off (src/features.ts) the link just opens Flag Studio.
const BRIEF_LINK = DESIGN_BRIEF_ENABLED && (() => {
  try { const q = new URLSearchParams(window.location.search); return q.get("brief") === "1" && q.get("play")?.toLowerCase() === "flagstudio" } catch { return false }
})()

// ?play=flagmap&at=us/33/33001/3300128740 opens Flag Map on that place (local
// flags: src/features.ts → LOCAL_FLAGS_TEST). Read before the
// address is tidied.
// Poster Maker opens only where its switch is on (src/features.ts).
const POSTER_MAKER_ON = POSTER_MAKER_TEST()
const DAILY_DIG_ON = DAILY_DIG_ENABLED()

const FLAGMAP_AT = LOCAL_FLAGS_TEST() ? (() => {
  try { return new URLSearchParams(window.location.search).get("at") } catch { return null }
})() : null

// A profile link: globalio.app/?u=username opens that player's profile (only
// while profiles are shown, see src/accounts.ts). Read before the address is tidied.
const LINKED_PLAYER = (() => {
  try { return profilesVisible() ? profileLinkUser(window.location.search) : null } catch { return null }
})()

// ?demo=1 opens the You tab on the sample profile (src/profile/demo.ts).
const DEMO_AT_START = demoOn()

// A Play link on one of the site's own content pages (/play/flagle/,
// /games/, a guide …): Back from that game should return to the page, so the
// game doesn't push its usual extra history entry (see backEntry below).
const FROM_CONTENT_PAGE = (() => {
  try {
    if (!document.referrer) return false
    const from = new URL(document.referrer)
    return from.origin === window.location.origin && from.pathname !== window.location.pathname
  } catch { return false }
})()

const linkedId = (): string | null => {
  try { return new URLSearchParams(window.location.search).get("play")?.toLowerCase() || null } catch { return null }
}
// An old Cities Abroad / Countries Abroad link opens Abroad on its switch.
// Read before the deep-link handler tidies the URL.
const LINKED_ABROAD_KIND: AbroadKind | null = (() => {
  const id = linkedId()
  return id ? ABROAD_LINK_KINDS[id] ?? null : null
})()

// Opened by a link into the app (?play=…, ?u=…, a shared design, a Flag Map
// place, a sign-in coming back …): no welcome over it. Only a plain visit to
// the home page gets one; tracking tags (utm_…, fbclid …) don't count as a link.
// Read before the address is tidied.
const OPENED_BY_LINK = (() => {
  try {
    if (window.location.hash.length > 1) return true
    const keys = [...new URLSearchParams(window.location.search).keys()]
    return keys.some(k => !/^(utm_[a-z_]+|fbclid|gclid|msclkid|ref|lang|welcome)$/i.test(k))
  } catch { return true }
})()

function readDeepLink(): string | null {
  const id = linkedId()
  if (!id) return null
  if (id === "daily" || id === "quickplay") return id
  if (id === "patchnotes") return id // the patch notes: a screen, not a game
  // Any registry id, or an old one (atlaswhen, citiesabroad …; RENAMED in ui/registry.ts).
  return currentId(id)
}

export default function App() {
  // The language's facts and long texts arrive just after the first render:
  // this re-renders the app once when they do (src/i18n/react.tsx).
  useLanguageData()
  const [screen, setScreen] = useState<Screen>("splash")
  const [appState, setAppState] = useState<AppState>(() => loadState())
  // The welcome, in front of the page: a new visitor's first look at Today
  // only, never over a link into a game, the Codex or a profile. Once closed
  // it never comes back on this device (utils/storage.ts → shouldWelcome).
  const [showIntro, setShowIntro] = useState<boolean>(() => !OPENED_BY_LINK && shouldWelcome())
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null)
  const [lastResult, setLastResult] = useState<{ score: number; total: number; answers: ("correct" | "wrong")[] } | null>(null)
  const [histRegion, setHistRegion] = useState<HistoricalRegion | undefined>(undefined)
  // Historical and Identity open from Home or from Flag Sets, the patch notes
  // from Home or Settings; Back returns there.
  const [deckBack, setDeckBack] = useState<Screen>("home")
  // Back from signing in: open You, where the account card shows it worked.
  const [tab, setTab] = useState<TabKey>(() => ((SIGN_IN_RETURN && accountsVisible()) || DEMO_AT_START ? "you" : "today"))
  // Deep-link target for the full-screen Codex (e.g. from the World Cup explorer)
  const [codexInitial, setCodexInitial] = useState<string | null>(null)
  // A Codex section a game opens on the Codex tab (Daily Dig's results).
  const [codexSection, setCodexSection] = useState<{ section: string; n: number } | null>(null)
  // A shared Flag Studio design opens once; after that the studio shows the player's own work.
  const sharedDesign = useRef(SHARED_DESIGN)
  // "Redesign this flag" in the Codex: the studio opens on that flag, once.
  // Back returns to the Codex it came from (the tab, or the full-screen one).
  const studioStart = useRef<RemixStart | null>(null)
  // Today's design brief: the studio opens with it unfolded, once (Today's card, or a ?brief=1 link).
  const studioBrief = useRef(BRIEF_LINK)
  const screenNow = useRef<Screen>("splash")
  // The player whose profile is open (Find a player, or a ?u= link).
  const [player, setPlayer] = useState<string | null>(LINKED_PLAYER)
  // The switch an old Abroad link asked for; used once.
  const abroadKind = useRef(LINKED_ABROAD_KIND)
  // Explore, Flag Studio and a player's profile open from each other; Back
  // returns to where each came from (home, unless one of the others).
  const [exploreBack, setExploreBack] = useState<Screen>("home")
  const [exploreFocus, setExploreFocus] = useState<number | null>(null)
  const [studioBack, setStudioBack] = useState<Screen>("home")
  const [playerBack, setPlayerBack] = useState<Screen>("home")
  screenNow.current = screen
  useEffect(() => {
    const open = (e: Event) => {
      const start = (e as CustomEvent<RemixStart>).detail
      if (!start?.base) return
      sharedDesign.current = null
      studioStart.current = start
      studioBrief.current = false
      setStudioBack(screenNow.current === "codex" ? "codex" : "home")
      setScreen("flagstudio")
    }
    window.addEventListener(REMIX_EVENT, open)
    // Today's "Today's flag brief" card: the studio, on the brief (only while
    // the brief is switched on, src/features.ts; off, Today has no card).
    const brief = () => {
      if (!DESIGN_BRIEF_ENABLED) return
      sharedDesign.current = null
      studioStart.current = null
      studioBrief.current = true
      setStudioBack("home")
      setScreen("flagstudio")
    }
    window.addEventListener(BRIEF_EVENT, brief)
    return () => { window.removeEventListener(REMIX_EVENT, open); window.removeEventListener(BRIEF_EVENT, brief) }
  }, [])
  useEffect(() => {
    if (screen !== "home") return
    setExploreBack("home"); setStudioBack("home"); setPlayerBack("home"); setExploreFocus(null); studioBrief.current = false
  }, [screen])
  const pickUsername = useCallback(() => { requestProfileEdit(); setTab("you"); setScreen("home") }, [])

  // The screen the player is on, for "Report a translation" (src/i18n/report.ts).
  useEffect(() => { if (screen !== "splash") noteScreen(screen === "home" ? `${tab} tab` : screen) }, [screen, tab])

  // Count which games people open (cookie-free, in GoatCounter; see utils/gameCounts),
  // and how often each game is opened on this device, for the Favourites row
  // on Play (utils/favorites).
  useEffect(() => {
    if (screen === "quiz" && activeQuiz) {
      const id = activeQuiz.isDaily ? "daily" : activeQuiz.setId === "quickplay" ? "quickplay" : `set-${activeQuiz.setId}`
      countGameOpen(id, activeQuiz.title)
      return
    }
    if (screen === "reversequiz") { countGameOpen("reversequiz", "Reverse quiz"); notePlay("reversequiz"); return }
    const game = REGISTRY.find(r => r.id === screen)
    if (game) { countGameOpen(game.id, game.title); notePlay(game.id) }
  }, [screen, activeQuiz])

  // Phone and browser Back: any screen past home sits on one extra history
  // entry, so Back returns home instead of leaving the site. Coming home any
  // other way drops that entry again.
  // A view inside a screen can sit on its own entry over that one (Flag
  // Studio's "Wave it"): Back from it lands on the screen's entry again, which
  // its id tells apart from an older one (left by a reload), so the screen stays.
  // A game opened from a content page's Play link (FROM_CONTENT_PAGE) has no
  // entry of its own: Back leaves for that page, until the player comes home.
  const backEntry = useRef(false)
  const backId = useRef("")
  const leaveOnBack = useRef(false)
  useEffect(() => {
    const away = screen !== "home" && screen !== "splash"
    if (screen === "home") leaveOnBack.current = false
    if (away && !backEntry.current && !leaveOnBack.current) {
      backId.current = Math.random().toString(36).slice(2)
      try { window.history.pushState({ globalio: "screen", id: backId.current }, ""); backEntry.current = true } catch { /* ignore */ }
    } else if (!away && backEntry.current) {
      backEntry.current = false
      window.history.back()
    }
  }, [screen])
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      // Landing on the screen's own entry, or on an overlay's inside it (a
      // sheet over a sheet closed, utils/backClose.ts): the screen stays.
      const state = e.state as { id?: string; globalio?: string } | null
      if (!backEntry.current || state?.id === backId.current || state?.globalio === "overlay") return
      backEntry.current = false
      setScreen("home")
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  // Persist on change — but SKIP the first run. The initial appState is exactly
  // what we just loaded, so re-saving it can only ever hurt: if that load hit a
  // transient localStorage error (iOS eviction, private mode, quota) loadState
  // returns defaults, and an immediate save would overwrite intact data with an
  // empty profile — the "my account reset" bug. Only write after a real change.
  const firstSave = useRef(true)
  // The state last read from or written to storage.
  const stored = useRef(appState)
  useEffect(() => {
    stored.current = appState
    if (firstSave.current) { firstSave.current = false; return }
    saveState(appState)
  }, [appState])

  // Keep state in sync when the same profile is open in another tab, or when the
  // tab is restored after the OS evicted+reloaded it. Re-reading on focus means
  // an external write (or recovery) is picked up instead of being clobbered.
  // A change made here that isn't saved yet wins over the stored copy: it is
  // saved a moment later, and account sync merges the two on its next pass.
  useEffect(() => {
    const reread = () => setAppState(s => (s === stored.current ? loadState() : s))
    const resync = () => { if (document.visibilityState === "visible") reread() }
    const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === "dailyglobe_v1") reread() }
    document.addEventListener("visibilitychange", resync)
    window.addEventListener("storage", onStorage)
    return () => { document.removeEventListener("visibilitychange", resync); window.removeEventListener("storage", onStorage) }
  }, [])

  // "Playing since": remember when this player first opened Globalio.
  useEffect(() => { noteFirstSeen(gameSnapshot()) }, [])

  // Achievements: check what the save has earned at start and whenever the
  // save changes or the player comes back from a game (after it's been saved).
  useEffect(() => {
    if (screen !== "home" && screen !== "result") return
    const t = window.setTimeout(() => checkAchievements(gameSnapshot()), 400)
    return () => window.clearTimeout(t)
  }, [appState, screen])

  // A signed-in player's progress syncs with their account in the background.
  // Loads nothing unless this device is signed in (see src/accounts.ts).
  useEffect(() => { startAccountSync() }, [])

  // A second copy of the save in this browser's IndexedDB, and a request to
  // keep this site's storage (utils/deviceBackup.ts).
  useEffect(() => startDeviceBackup(), [])

  // Let any ad component open the Supporter screen without prop-drilling.
  useEffect(() => {
    setSupporterHandler(() => setScreen("supporter"))
    return () => setSupporterHandler(null)
  }, [])

  // The page body behind the app column (visible in the desktop gutters and
  // during screen transitions) follows the active palette — the old hardcoded
  // purple gradient in index.css belonged to the retired "original" skin.
  useEffect(() => { document.body.style.background = T.void }, [])

  // Desktop: make every horizontal rail mouse-draggable. Rails hide their
  // scrollbars and rely on touch swiping, which leaves a plain mouse with no
  // way to scroll sideways. Dragging any .carto-rail scrolls it; a real drag
  // swallows the click so tiles don't launch when you were just scrolling.
  useEffect(() => {
    if (!window.matchMedia?.("(pointer: fine)").matches) return
    let rail: HTMLElement | null = null
    let startX = 0, startLeft = 0, moved = false
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return
      const r = (e.target as HTMLElement).closest?.(".carto-rail") as HTMLElement | null
      if (!r || r.scrollWidth <= r.clientWidth + 4) return
      rail = r; startX = e.clientX; startLeft = r.scrollLeft; moved = false
    }
    const move = (e: PointerEvent) => {
      if (!rail) return
      const dx = e.clientX - startX
      if (!moved && Math.abs(dx) < 6) return
      moved = true
      rail.scrollLeft = startLeft - dx
    }
    const up = () => {
      if (moved && rail) {
        const r = rail
        const swallow = (ev: Event) => { ev.stopPropagation(); ev.preventDefault() }
        r.addEventListener("click", swallow, { capture: true, once: true })
        window.setTimeout(() => r.removeEventListener("click", swallow, { capture: true }), 0)
      }
      rail = null
    }
    document.addEventListener("pointerdown", down, true)
    document.addEventListener("pointermove", move, true)
    document.addEventListener("pointerup", up, true)
    document.addEventListener("pointercancel", up, true)
    return () => {
      document.removeEventListener("pointerdown", down, true)
      document.removeEventListener("pointermove", move, true)
      document.removeEventListener("pointerup", up, true)
      document.removeEventListener("pointercancel", up, true)
    }
  }, [])

  // The open game, for its result screen's Share result (ui/gameContext.ts).
  const openGame = useMemo(() => {
    const e = REGISTRY.find(r => r.id === screen)
    return e ? { id: e.id, title: e.title } : null
  }, [screen])

  const dailyDoneToday = appState.lastDailyDate === todayString()
  const startDaily = useCallback(() => {
    // The daily counts once a day: a ?play=daily link after it's done lands on
    // Today ("Logged for today") instead of replaying it for a better score.
    if (dailyDoneToday) { setTab("today"); setScreen("home"); return }
    const questions = buildDailyQuiz(todayString(), 10)
    const resume = loadDailyProgress(todayString()).slice(0, questions.length - 1)
    setActiveQuiz({ questions, resume, title: msg("Daily Game"), isDaily: true, setId: "daily", setFlags: FLAGS, backTo: "home" })
    setScreen("quiz")
  }, [dailyDoneToday])

  const startSet = useCallback((setId: string, flags: FlagRecord[], backTo: Screen = "flags", title?: string) => {
    const seed = `${setId}-${Date.now()}`
    const questions = buildSetQuiz(flags, seed, flags.length)
    // "flashcards-all" read as "Flashcards all" even for a one-region deck.
    const label = title ?? (setId === "flashcards-all" ? msg("Flashcards quiz")
      : setId.charAt(0).toUpperCase() + setId.slice(1).replace(/-/g, " "))
    setActiveQuiz({ questions, title: label, isDaily: false, setId, setFlags: flags, backTo })
    setScreen("quiz")
  }, [])

  const startQuickPlay = useCallback(() => {
    const seed = Date.now().toString()
    const questions = buildSetQuiz(FLAGS, seed, 10)
    setActiveQuiz({ questions, title: msg("Quick Play"), isDaily: false, setId: "quickplay", setFlags: FLAGS, backTo: "home" })
    setScreen("quiz")
  }, [])

  const startReverseQuiz = useCallback(() => {
    const seed = Date.now().toString()
    const questions = buildSetQuiz(FLAGS, seed, 10)
    setActiveQuiz({ questions, title: msg("Flag ID Challenge"), isDaily: false, setId: "reversequiz", setFlags: FLAGS, backTo: "home" })
    setScreen("reversequiz")
  }, [])

  const finishSplash = useCallback(() => {
    const link = readDeepLink()
    if (link && FROM_CONTENT_PAGE) leaveOnBack.current = true
    // Drop the param so a later refresh lands on the dashboard, not the game again.
    // (Flag Map's testing switches stay: ?globe=1 / ?globe=0, flagmap/globe.ts → projectionFor, and ?fmprobe.)
    if (link || LINKED_PLAYER) try {
      const q = new URLSearchParams(window.location.search), kept = new URLSearchParams()
      for (const k of ["globe", "fmprobe"]) { const v = q.get(k); if (v !== null) kept.set(k, v) }
      window.history.replaceState(null, "", window.location.pathname + (kept.size ? `?${kept}` : ""))
    } catch { /* ignore */ }
    if (LINKED_PLAYER && !link) { setTab("you"); setScreen("player"); return }
    if (link === "daily") startDaily()
    else if (link === "quickplay") startQuickPlay()
    else if (link === "reversequiz") startReverseQuiz()
    else {
      if (link === "flagmap" && FLAGMAP_AT) setFlagMapAt(FLAGMAP_AT)
      setScreen(link ? link as Screen : "home")
    }
  }, [startDaily, startQuickPlay, startReverseQuiz])

  // Open straight onto the dashboard (or a ?play= deep link) before the first
  // paint. There used to be a 1.6-second logo splash here; it held back the
  // page for every visitor and crawler, so it's gone.
  const booted = useRef(false)
  useLayoutEffect(() => {
    if (booted.current) return
    booted.current = true
    finishSplash()
  }, [finishSplash])

  const handleQuizFinish = useCallback((answers: ("correct" | "wrong")[]) => {
    // Answers line up with questions by position; a short list means a
    // question was skipped, so don't save a result built on it.
    if (!activeQuiz || answers.length !== activeQuiz.questions.length) return
    const score = answers.filter(a => a === "correct").length
    const total = answers.length
    let newState = { ...appState }
    activeQuiz.questions.forEach((q, i) => {
      if (answers[i] === "correct") newState = markFlagLearned(newState, q.target.code)
    })
    if (activeQuiz.isDaily && newState.lastDailyDate !== todayString()) {
      newState = recordDailyResult(newState, { score, total, date: todayString(), answers })
    }
    if (activeQuiz.isDaily) saveDailyProgress(todayString(), null)
    const allLearned = activeQuiz.setFlags.every(f => newState.learnedFlags.includes(f.code))
    // Crowns are for the Flag Sets (World and the regions), not Quick Play or Flashcards.
    if (allLearned && CROWN_SET_IDS.has(activeQuiz.setId)) newState = awardCrown(newState, activeQuiz.setId)
    newState = recordGamePlayed(newState)
    setAppState(newState)
    setLastResult({ score, total, answers })
    setScreen("result")
  }, [activeQuiz, appState])

  // Long sets (World is 197 flags) save each right answer as it happens, so
  // leaving halfway keeps what was learned.
  const handleFlagLearned = useCallback((code: string) => {
    setAppState(s => markFlagLearned(s, code))
  }, [])

  const handleSubLearned = useCallback((code: string) => {
    setAppState(s => markSubLearned(s, code))
  }, [])

  const handleRetry = useCallback(() => {
    if (!activeQuiz) return
    if (activeQuiz.setId === "quickplay") { startQuickPlay(); return }
    if (activeQuiz.setId === "reversequiz") { startReverseQuiz(); return }
    startSet(activeQuiz.setId, activeQuiz.setFlags, activeQuiz.backTo, activeQuiz.title)
  }, [activeQuiz, startQuickPlay, startReverseQuiz, startSet])

  return (
    <div style={{ background: T.bg, minHeight: "100vh" }}>
      {/* No floating Home pill: every screen has its own back button in the
          shared ScreenHeader, and the pill only duplicated it on desktop. */}
      <ScreenErrorBoundary>
      <GameContext.Provider value={openGame}>
      <Suspense fallback={<ScreenFallback />}>
      {screen === "home" && (
        <MainTabs state={appState} tab={tab} onTab={setTab}
          onNavigate={(s) => { setDeckBack("home"); setHistRegion(undefined); setScreen(s as Screen) }}
          onQuickPlay={startQuickPlay} onStartDaily={startDaily} onReverseQuiz={startReverseQuiz}
          onSetUsername={name => setAppState(s => ({ ...s, username: name }))}
          onOpenPlayer={u => { setPlayer(u); setScreen("player") }} codexSection={codexSection} onCodexSectionShown={() => setCodexSection(null)} />
      )}
      {showIntro && screen === "home" && (
        <Suspense fallback={null}><Onboarding onDone={() => setShowIntro(false)} /></Suspense>
      )}

      {/* Every other screen is the page's one main landmark (the home tabs
          carry their own <main>), so screens use plain containers inside. */}
      {screen !== "home" && <main>

      {screen === "flags" && (
        <FlagsScreen state={appState} onBack={() => setScreen("home")} onStartSet={(id, flags, label) => startSet(id, flags, "flags", label)}
          onStartHistorical={(region) => { setHistRegion(region); setDeckBack("flags"); setScreen("historical") }}
          onGoIdentity={() => { setDeckBack("flags"); setScreen("identity") }} />
      )}

      {screen === "flashcards" && (
        <FlashcardsScreen onBack={() => setScreen("home")} onQuizSet={flags => startSet("flashcards-all", flags, "flashcards")} />
      )}

      {screen === "language" && <LanguageQuizScreen onBack={() => setScreen("home")} />}
      {screen === "spoken" && <SpokenHereScreen onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "whosearms" && <WhoseArmsScreen onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "flaggrid" && <FlagGridScreen onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "capitalquiz" && <CapitalQuizScreen onBack={() => setScreen("home")} />}
      {screen === "abroad" && <AbroadGameScreen initialKind={abroadKind.current} onBack={() => { abroadKind.current = null; setScreen("home") }} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "nativenames" && <NativeNamesScreen onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "demonyms" && <DemonymsScreen onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "challenge" && <ChallengeScreen onBack={() => setScreen("home")} />}
      {/* The full-screen Codex is only opened from the World Cup explorer, so back returns there. */}
      {screen === "codex" && <CodexScreen onBack={() => setScreen("worldcup")} initialCode={codexInitial} />}
      {screen === "geo" && <GeoQuizScreen onBack={() => setScreen("home")} />}
      {screen === "gauntlet" && <GauntletScreen onBack={() => setScreen("home")} />}
      {screen === "tierlist" && <TierListScreen onBack={() => setScreen("home")} />}
      {screen === "settings"   && <SettingsScreen onBack={() => setScreen("home")} onFlagCheck={() => setScreen("flagdiag")} onPatchNotes={() => { setDeckBack("settings"); setScreen("patchnotes") }} />}
      {screen === "patchnotes" && <PatchNotesScreen onBack={() => setScreen(deckBack)} onPlay={id => { setDeckBack("home"); setScreen(id as Screen) }} />}
      {screen === "oddoneout"  && <OddOneOutScreen  onBack={() => setScreen("home")} />}
      {/* Connections and Flagle open only while switched on (src/features.ts). */}
      {CONNECTIONS_ENABLED && screen === "connections" && <ConnectionsScreen onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "thecrop"    && <TheCropScreen    onBack={() => setScreen("home")} />}
      {screen === "flagdna"    && <FlagDNAScreen     onBack={() => setScreen("home")} />}
      {screen === "buildflag"    && <BuildFlagScreen    onBack={() => setScreen("home")} />}
      {screen === "flagstudio"   && <FlagStudioScreen   onBack={() => { sharedDesign.current = null; studioStart.current = null; studioBrief.current = false; setScreen(studioBack) }} initialDesign={sharedDesign.current}
        startFrom={studioStart.current} openBrief={studioBrief.current}
        onExplore={id => {
          // Back to the Explore this studio was opened from, or on to a new one.
          sharedDesign.current = null; studioStart.current = null; studioBrief.current = false
          if (studioBack !== "explore") setExploreBack("flagstudio")
          setExploreFocus(id ?? null); setScreen("explore")
        }}
        onPickUsername={() => { sharedDesign.current = null; studioStart.current = null; studioBrief.current = false; pickUsername() }} />}
      {screen === "explore" && (
        <ExploreScreen focus={exploreFocus} onBack={() => setScreen(exploreBack)}
          onRemix={code => { sharedDesign.current = code; studioStart.current = null; setExploreFocus(null); if (exploreBack !== "flagstudio") setStudioBack("explore"); setScreen("flagstudio") }}
          onMakeFlag={() => { studioStart.current = null; setExploreFocus(null); if (exploreBack !== "flagstudio") setStudioBack("explore"); setScreen("flagstudio") }}
          onOpenPlayer={u => { setExploreFocus(null); setPlayer(u); setPlayerBack("explore"); setScreen("player") }} />
      )}
      {screen === "flagidentifier" && <FlagIdentifierScreen onBack={() => setScreen("home")} />}
      {POSTER_MAKER_ON && screen === "postermaker" && <PosterMakerScreen onBack={() => setScreen("home")} />}
      {DAILY_DIG_ON && screen === "dailydig" && <DailyDigScreen name={appState.username || null} onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))}
        onCodex={section => { setCodexSection(c => ({ section, n: (c?.n ?? 0) + 1 })); setScreen("home") }} />}
      {screen === "flagmap" && <FlagMapScreen onBack={() => setScreen("home")} />}
      {screen === "flagnews" && <FlagNewsScreen onBack={() => setScreen("home")} />}
      {screen === "geopaint"     && <GeoPaintScreen     onBack={() => setScreen("home")} />}
      {screen === "sketchflag"   && <SketchFlagScreen   onBack={() => setScreen("home")} />}
      {screen === "spoterror"    && <SpotErrorScreen    onBack={() => setScreen("home")} />}
      {screen === "flagoutline"  && <FlagOutlineScreen  onBack={() => setScreen("home")} />}
      {screen === "thepeel"      && <ThePeelScreen      onBack={() => setScreen("home")} />}
      {screen === "lookalikes"   && <ConfusablesScreen  onBack={() => setScreen("home")} />}
      {screen === "composer"     && <TheComposerScreen  onBack={() => setScreen("home")} />}
      {screen === "silhouette"   && <SilhouetteScreen   onBack={() => setScreen("home")} />}
      {screen === "flagfamilies" && <FlagFamiliesScreen onBack={() => setScreen("home")} />}
      {screen === "funfact"      && (
        <FunFactScreen state={appState} onBack={() => setScreen("home")}
          onStateChange={setAppState} />
      )}
      {screen === "profile" && (
        <ProfileScreen state={appState} onBack={() => setScreen("home")}
          onSetUsername={name => setAppState(s => ({ ...s, username: name }))} />
      )}
      {screen === "achievements" && <AchievementsScreen state={appState} onBack={() => setScreen("home")} />}
      {screen === "player" && player && <PlayerScreen key={player} username={player} onBack={() => { if (playerBack === "explore") { setScreen("explore"); return } setTab("you"); setScreen("home") }}
        onPlay={id => { setTab("you"); setDeckBack("home"); setHistRegion(undefined); setScreen(id as Screen) }} />}
      {screen === "progressmap" && <ProgressMapScreen state={appState} onBack={() => setScreen("home")} />}
      {screen === "historical" && <HistoricalFlagScreen onBack={() => setScreen(deckBack)} region={histRegion} />}
      {screen === "identity" && <IdentityFlagScreen onBack={() => setScreen(deckBack)} />}
      {screen === "provinceroulette" && <ProvinceRouletteScreen onBack={() => setScreen("home")} onSubLearned={handleSubLearned} />}
      {screen === "substumper" && <SubdivisionStumperScreen onBack={() => setScreen("home")} onSubLearned={handleSubLearned} />}
      {screen === "lineage" && <LineageScreen onBack={() => setScreen("home")} />}
      {screen === "substats" && <SubdivisionStatsScreen state={appState} onBack={() => setScreen("home")} />}
      {screen === "megacodex" && <MegaCodexScreen onBack={() => setScreen("home")} />}
      {screen === "flagdiag"  && <FlagDiagnosticsScreen onBack={() => setScreen("settings")} />}
      {FLAGLE_ENABLED && screen === "flagle" && <FlagleScreen       onBack={() => setScreen("home")} />}
      {screen === "higherlower"  && <HigherLowerScreen  onBack={() => setScreen("home")} />}
      {screen === "deadoralive"  && <DeadOrAliveScreen  onBack={() => setScreen("home")} />}
      {screen === "frankenflag"  && <FrankenflagScreen  onBack={() => setScreen("home")} />}
      {screen === "flagfusion" && <FlagFusionScreen onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "describeit"   && <DescribeItScreen   onBack={() => setScreen("home")} />}
      {screen === "flagbracket"  && <FlagBracketScreen  onBack={() => setScreen("home")} />}
      {screen === "realorbot"    && <RealOrBotScreen    onBack={() => setScreen("home")} />}
      {screen === "forgery"      && <ForgeryScreen      onBack={() => setScreen("home")} />}
      {screen === "timeline"     && <FlagTimelineScreen onBack={() => setScreen("home")} />}
      {screen === "bordermap"    && <BorderMapScreen    onBack={() => setScreen("home")} />}
      {screen === "borderchain"  && <BorderChainScreen  onBack={() => setScreen("home")} />}
      {screen === "gacha"        && <FlagGachaScreen    onBack={() => setScreen("home")} />}
      {screen === "prideroulette" && <PrideRouletteScreen onBack={() => setScreen("home")} />}
      {screen === "symbolhunt"   && <SymbolHuntScreen   onBack={() => setScreen("home")} />}
      {screen === "twotruths"    && <TwoTruthsScreen    onBack={() => setScreen("home")} />}
      {screen === "capitalmatch" && <CapitalMatchScreen onBack={() => setScreen("home")} />}
      {screen === "oddborder"    && <OddBorderOutScreen onBack={() => setScreen("home")} />}
      {screen === "continentsort"&& <ContinentSortScreen onBack={() => setScreen("home")} />}
      {screen === "statclash"    && <StatClashScreen    onBack={() => setScreen("home")} />}
      {screen === "atlas"        && <AtlasScreen        onBack={() => setScreen("home")} onFinish={() => setAppState(s => recordGamePlayed(s))} />}
      {screen === "uscityflags"  && <USCityFlagScreen   onBack={() => setScreen("home")} />}
      {screen === "worldcup"     && <WorldCupScreen     onBack={() => { setCodexInitial(null); setScreen("home") }} initialCode={codexInitial} onOpenCodex={(code) => { setCodexInitial(code); setScreen("codex") }} />}
      {screen === "supporter"    && (
        <SupporterScreen onBack={() => setScreen("home")}
          premium={appState.premium}
          onSetPremium={(on) => setAppState(s => setPremium(s, on))} />
      )}

      {screen === "quiz" && activeQuiz && (
        <QuizScreen questions={activeQuiz.questions} title={activeQuiz.title}
          resume={activeQuiz.resume}
          onProgress={activeQuiz.isDaily ? answers => saveDailyProgress(todayString(), answers) : undefined}
          onCorrect={handleFlagLearned} onFinish={handleQuizFinish} onBack={() => setScreen(activeQuiz.backTo)} />
      )}

      {screen === "reversequiz" && activeQuiz && (
        <ReverseQuizScreen questions={activeQuiz.questions} title={activeQuiz.title}
          onFinish={handleQuizFinish} onBack={() => setScreen("home")} />
      )}

      {screen === "result" && lastResult && activeQuiz && (
        <ResultScreen score={lastResult.score} total={lastResult.total} answers={lastResult.answers}
          isDaily={activeQuiz.isDaily} setLabel={activeQuiz.title}
          gameId={activeQuiz.isDaily ? "daily" : activeQuiz.setId === "quickplay" || activeQuiz.setId === "reversequiz" ? activeQuiz.setId
            : activeQuiz.backTo === "flashcards" ? "flashcards" : "flags"}
          streak={appState.currentStreak}
          onHome={() => {
            // The daily is the day's ritual — landing on Play afterwards rolls
            // straight into "one more game" instead of a dead end.
            if (activeQuiz.isDaily) setTab("play")
            setScreen("home")
          }}
          onRetry={activeQuiz.isDaily ? undefined : handleRetry}
          onSaveShare={(r: ShareResult) => setAppState(s => saveShareResult(s, r))} />
      )}
      </main>}
      </Suspense>
      </GameContext.Provider>
      </ScreenErrorBoundary>

      {/* "Achievement unlocked" note (no ads in it, over nothing you need) */}
      <AchievementToast />
      <OwnerGrants />
      {/* "Pick a username" for a signed-in player without one (home screen only, no ads in it) */}
      <UsernamePrompt screen={screen} />

      {/* Boxed ad break over the result screen (dormant until ads are live) */}
    </div>
  )
}
