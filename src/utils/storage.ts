/** The main save (AppState). utils/mergeProgress.ts and the backup read it by this name. */
export const MAIN_KEY = 'dailyglobe_v1'
const STORAGE_KEY = MAIN_KEY

export interface DailyResult {
  score: number
  total: number
  date: string
  answers: ('correct' | 'wrong')[]
}

export interface AppState {
  username: string
  learnedFlags: string[]
  learnedSubs: string[]
  crowns: string[]
  currentStreak: number
  longestStreak: number
  lastDailyDate: string | null
  dailyHistory: Record<string, DailyResult>
  funFactStreak: number
  lastFunFactDate: string | null
  lastShareResult: ShareResult | null
  /** Supporter (one-time $1.99) — true hides every ad across the app. */
  premium: boolean
  /** Count of completed main games — drives the "every 4th game" ad break. */
  gamesPlayed: number
}

export interface ShareResult {
  /** The game the share link opens (daily, quickplay, flags…); older saves have none. */
  id?: string
  game: string
  score: string        // e.g. "8/10" or "750 pts"
  emojiGrid: string[]  // ['🟩','🟥',...]
  date: string
  streak?: number
}

const DEFAULT_STATE: AppState = {
  username: "",
  learnedFlags: [],
  learnedSubs: [],
  crowns: [],
  currentStreak: 0,
  longestStreak: 0,
  lastDailyDate: null,
  dailyHistory: {},
  funFactStreak: 0,
  lastFunFactDate: null,
  lastShareResult: null,
  premium: false,
  gamesPlayed: 0,
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_STATE }
    return { ...DEFAULT_STATE, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_STATE }
  }
}

export function saveState(state: AppState): void {
  // Never let a storage failure (quota exceeded, Safari Private Mode, storage
  // disabled) bubble out of the persist effect and white-screen the app.
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* best-effort persistence — ignore */
  }
}

export function markFlagLearned(state: AppState, code: string): AppState {
  if (state.learnedFlags.includes(code)) return state
  return { ...state, learnedFlags: [...state.learnedFlags, code] }
}

export function markSubLearned(state: AppState, code: string): AppState {
  if (state.learnedSubs.includes(code)) return state
  return { ...state, learnedSubs: [...state.learnedSubs, code] }
}

export function recordDailyResult(state: AppState, result: DailyResult): AppState {
  const today = result.date
  const yesterday = getPreviousDay(today)

  const streakBroken = state.lastDailyDate !== yesterday && state.lastDailyDate !== today
  const alreadyDoneToday = state.lastDailyDate === today

  let newStreak = state.currentStreak
  if (!alreadyDoneToday) {
    newStreak = streakBroken ? 1 : state.currentStreak + 1
  }

  return {
    ...state,
    lastDailyDate: today,
    currentStreak: newStreak,
    longestStreak: Math.max(state.longestStreak, newStreak),
    dailyHistory: { ...state.dailyHistory, [today]: result },
  }
}

// The streak to show on `today`. currentStreak is only recalculated when a
// daily is finished, so after a missed day it still holds the old run; it is
// already broken unless the last daily was today or yesterday.
export function displayStreak(state: AppState, today: string): number {
  const last = state.lastDailyDate
  return last === today || last === getPreviousDay(today) ? state.currentStreak : 0
}

export function recordFunFactViewed(state: AppState, date: string): AppState {
  if (state.lastFunFactDate === date) return state
  const yesterday = getPreviousDay(date)
  const streakBroken = state.lastFunFactDate !== yesterday
  const newStreak = streakBroken ? 1 : (state.funFactStreak ?? 0) + 1
  return { ...state, lastFunFactDate: date, funFactStreak: newStreak }
}

export function saveShareResult(state: AppState, result: ShareResult): AppState {
  return { ...state, lastShareResult: result }
}

export function awardCrown(state: AppState, setId: string): AppState {
  if (state.crowns.includes(setId)) return state
  return { ...state, crowns: [...state.crowns, setId] }
}

export function setPremium(state: AppState, on: boolean): AppState {
  return { ...state, premium: on }
}

export function recordGamePlayed(state: AppState): AppState {
  return { ...state, gamesPlayed: (state.gamesPlayed ?? 0) + 1 }
}

// Read the Supporter flag straight from storage so ad components can gate
// themselves without threading AppState through every screen. Components
// re-evaluate this on the re-render that follows an owner unlock.
export function isSupporter(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? !!JSON.parse(raw).premium : false
  } catch {
    return false
  }
}

function getPreviousDay(dateStr: string): string {
  // Parse the y-m-d components and do the math purely in UTC so the result is
  // independent of the viewer's timezone / DST (todayString() is a local y-m-d).
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() - 1)
  return dt.toISOString().slice(0, 10)
}

// ── The welcome (components/Onboarding.tsx) ─────────────────────────────────
// "1" once the player has closed it (Skip, the last step, the backdrop or
// Escape). It has always been this key and this value, so everyone who saw it
// before keeps it closed. A game key (utils/snapshot.ts → isGameKey), so it
// travels with a signed-in player's progress (utils/mergeProgress.ts: a key on
// one side only is copied), and it's in every backup.
export const ONBOARDED_KEY = 'globalio_onboarded'
// The welcome is open in this tab: a reload part-way through (choosing a
// language in it reloads the page) opens it again instead of dropping it.
const WELCOME_OPEN_KEY = 'globalio_welcome_open'
// Set when the flag can't be written (storage full or blocked), so it still
// stays closed for the rest of this visit.
let closedThisVisit = false

/** Whether the welcome has been closed on this device. When storage can't be
 *  read, it counts as closed: a welcome that can't remember being closed would
 *  otherwise come back on every visit. */
export function hasOnboarded(): boolean {
  if (closedThisVisit) return true
  try { return !!localStorage.getItem(ONBOARDED_KEY) } catch { return true }
}

/** The welcome is closed for good on this device (and on the account). */
export function markOnboarded(): void {
  closedThisVisit = true
  try { sessionStorage.removeItem(WELCOME_OPEN_KEY) } catch { /* ignore */ }
  try { localStorage.setItem(ONBOARDED_KEY, '1') } catch { /* kept for this visit */ }
}

/** Remember that the welcome is open in this tab (see WELCOME_OPEN_KEY). */
export function noteWelcomeOpen(): void {
  try { sessionStorage.setItem(WELCOME_OPEN_KEY, '1') } catch { /* ignore */ }
}

/** Show the welcome again (Settings → Replay intro). */
export function replayWelcome(): void {
  closedThisVisit = false
  try { localStorage.removeItem(ONBOARDED_KEY) } catch { /* ignore */ }
  noteWelcomeOpen()
}

/** Whether this device has been used to play before: a save with anything in
 *  it, or a first visit stamped (profile/local.ts → FIRST_SEEN_KEY, written
 *  at every start). A returning player never gets the welcome, even when its
 *  flag is missing (a backup restored over this device, cleared site data
 *  that kept some keys). */
export function hasPlayedBefore(): boolean {
  try {
    if (localStorage.getItem('globalio_first_seen')) return true
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const s = JSON.parse(raw) as Partial<AppState>
    return !!(s.learnedFlags?.length || s.learnedSubs?.length || s.crowns?.length || s.gamesPlayed
      || s.lastDailyDate || s.username || Object.keys(s.dailyHistory ?? {}).length)
  } catch { return true }
}

/** Whether to open the welcome when the app starts: a first visit only (or a
 *  reload while it was open in this tab), never once it has been closed. */
/** Arrived from another Globalio page (a content page, the app in another
 *  tab): not a first visit, even when this tab's storage is brand new. Safari's
 *  private tabs each keep their own storage, so without this the welcome came
 *  back in every tab (Sean, 2026-12). */
export function cameFromGlobalio(referrer: string, origin: string): boolean {
  try { return !!referrer && new URL(referrer).origin === origin } catch { return false }
}

/** The test site (BASE_URL /Global/) skips the welcome: Sean and his friends
 *  open it all day. ?welcome=1 shows it there (Settings → Replay intro too). */
export function welcomeSkippedOnSite(base: string, search: string): boolean {
  try { if (new URLSearchParams(search).get('welcome') === '1') return false } catch { /* ignore */ }
  return base === '/Global/'
}

export function shouldWelcome(): boolean {
  if (hasOnboarded()) return false
  try { if (sessionStorage.getItem(WELCOME_OPEN_KEY) === '1') return true } catch { /* ignore */ }
  let skip = false
  try {
    const env = (import.meta as unknown as { env?: { BASE_URL?: string } }).env
    skip = cameFromGlobalio(document.referrer, window.location.origin) || welcomeSkippedOnSite(env?.BASE_URL ?? '/', window.location.search)
  } catch { /* ignore */ }
  if (skip) { markOnboarded(); return false }
  if (hasPlayedBefore()) {
    // Settled for good: an earlier visit that never got the flag.
    markOnboarded()
    return false
  }
  return true
}
