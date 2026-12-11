// A second copy of the save on this device, so progress outlives a cleared
// localStorage.
//
// localStorage is the save (utils/storage.ts and every game's own keys). This
// keeps a copy of the game's keys (utils/snapshot.ts → gameSnapshot: the same
// keys account sync sends, the welcome's flag among them) in IndexedDB, and
// asks the browser to keep this site's storage (navigator.storage.persist()).
// When the app starts on an empty localStorage and the copy is there, the
// copy is written back before the first render, so the player never sees an
// empty profile.
//
// What it can't do: Safari (and every iPhone browser) deletes ALL of a site's
// storage, IndexedDB included, after 7 days of browsing without a visit to it
// (Intelligent Tracking Prevention), unless the site is on the Home Screen;
// and an app's in-app browser keeps its own storage, apart from Safari's.
// Only signing in (src/accounts.ts) carries progress across those.
//
// Nothing here leaves the device, and nothing is tracked.

import { gameSnapshot } from "./snapshot"
import type { Snapshot } from "./mergeProgress"
import { MAIN_KEY } from "./storage"
import { SESSION_KEY } from "../accounts"

const DB = "globalio"
const STORE = "backup"
const ID = "save"
/** Never hold up the first render longer than this. */
const OPEN_TIMEOUT_MS = 1200

interface Copy { savedAt: number; data: Snapshot }

function open(): Promise<IDBDatabase | null> {
  return new Promise(resolve => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null)
      const req = indexedDB.open(DB, 1)
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE) }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch { resolve(null) }
  })
}

let db: Promise<IDBDatabase | null> | null = null
const database = () => (db ??= open())

function readCopy(): Promise<Copy | null> {
  return database().then(d => new Promise<Copy | null>(resolve => {
    if (!d) return resolve(null)
    try {
      const req = d.transaction(STORE, "readonly").objectStore(STORE).get(ID)
      req.onsuccess = () => {
        const v = req.result as Copy | undefined
        resolve(v && typeof v === "object" && v.data && typeof v.data === "object" ? v : null)
      }
      req.onerror = () => resolve(null)
    } catch { resolve(null) }
  }))
}

function writeCopy(copy: Copy): Promise<boolean> {
  return database().then(d => new Promise<boolean>(resolve => {
    if (!d) return resolve(false)
    try {
      const tx = d.transaction(STORE, "readwrite")
      tx.objectStore(STORE).put(copy, ID)
      tx.oncomplete = () => resolve(true)
      tx.onerror = () => resolve(false)
      tx.onabort = () => resolve(false)
    } catch { resolve(false) }
  }))
}

// ── The sign-in session ─────────────────────────────────────────────────────
// The Supabase client keeps the session in localStorage (accounts.ts →
// SESSION_KEY) through sessionStorage() below, which also keeps a copy here,
// written the moment the client writes (a refreshed token included) and
// deleted the moment it signs out. Restored at start like the save.

const ACCOUNT = "account:"

function putAccount(key: string, value: string | null): void {
  void database().then(d => {
    if (!d) return
    try {
      const store = d.transaction(STORE, "readwrite").objectStore(STORE)
      if (value == null) store.delete(ACCOUNT + key); else store.put(value, ACCOUNT + key)
    } catch { /* the copy just isn't kept */ }
  })
}

function readAccount(): Promise<Record<string, string>> {
  return database().then(d => new Promise<Record<string, string>>(resolve => {
    const out: Record<string, string> = {}
    if (!d) return resolve(out)
    try {
      const req = d.transaction(STORE, "readonly").objectStore(STORE).openCursor()
      req.onsuccess = () => {
        const c = req.result
        if (!c) return resolve(out)
        if (typeof c.key === "string" && c.key.startsWith(ACCOUNT) && typeof c.value === "string") out[c.key.slice(ACCOUNT.length)] = c.value
        c.continue()
      }
      req.onerror = () => resolve(out)
    } catch { resolve(out) }
  }))
}

/** The storage the Supabase client keeps its session in: localStorage, with
 *  a copy in IndexedDB. */
export function sessionStorageAdapter() {
  return {
    getItem: (key: string): string | null => {
      try { return localStorage.getItem(key) } catch { return null }
    },
    setItem: (key: string, value: string): void => {
      try { localStorage.setItem(key, value) } catch { /* the copy below still has it */ }
      putAccount(key, value)
    },
    removeItem: (key: string): void => {
      try { localStorage.removeItem(key) } catch { /* ignore */ }
      putAccount(key, null)
    },
  }
}

/** Put back a sign-in session that localStorage lost (its copy is here). */
async function restoreAccount(): Promise<boolean> {
  const keys = await readAccount()
  let back = false
  for (const [k, v] of Object.entries(keys)) {
    try { if (localStorage.getItem(k) == null) { localStorage.setItem(k, v); back = true } } catch { /* ignore */ }
  }
  return back
}

/** Whether localStorage holds no save at all: no main save, no first visit
 *  stamped. (Language and account keys don't count.) */
export function deviceIsEmpty(snap: Snapshot): boolean {
  return !snap[MAIN_KEY] && !snap.globalio_first_seen
}

/** Whether a save has something in it worth keeping. */
export function hasProgress(snap: Snapshot): boolean {
  return Object.keys(snap).length > 0
}

/** Whether the player has really started: anything learned or played, or a
 *  game's own key. Before that, the browser isn't asked to keep anything. */
export function hasPlayed(snap: Snapshot): boolean {
  const quiet = new Set([MAIN_KEY, "globalio_first_seen", "globalio_onboarded"])
  if (Object.keys(snap).some(k => !quiet.has(k))) return true
  try {
    const s = JSON.parse(snap[MAIN_KEY] ?? "null")
    return !!(s && (s.learnedFlags?.length || s.gamesPlayed || s.lastDailyDate || s.crowns?.length))
  } catch { return false }
}

/** At start, before the first render: when localStorage has no save but the
 *  copy has one, write the copy back; the same for the sign-in session. Resolves once done (or after
 *  OPEN_TIMEOUT_MS, or at once when IndexedDB isn't there); never rejects.
 *  True when progress was brought back. */
export async function restoreDeviceBackup(): Promise<boolean> {
  const late = <T,>(p: Promise<T>, none: T) => Promise.race([p, new Promise<T>(r => setTimeout(() => r(none), OPEN_TIMEOUT_MS))])
  const [save, account] = await Promise.all([late(restoreSave(), false), late(restoreAccount(), false)])
  return save || account
}

async function restoreSave(): Promise<boolean> {
  let local: Snapshot
  try { local = gameSnapshot() } catch { return false }
  if (!deviceIsEmpty(local)) return false
  const copy = await readCopy()
  if (!copy || !hasProgress(copy.data)) return false
  try {
    // Whatever was written since the page opened (nothing, normally) wins.
    for (const [k, v] of Object.entries(copy.data)) {
      if (typeof v === "string" && localStorage.getItem(k) == null) localStorage.setItem(k, v)
    }
    return true
  } catch { return false }
}

let lastWritten = ""
let persistAsked = false

/** Ask the browser to keep this site's storage (once per visit, and only once
 *  there's progress to keep). Some browsers grant it quietly, some never. */
function askToPersist() {
  if (persistAsked) return
  persistAsked = true
  try {
    const s = navigator.storage
    if (!s?.persist) return
    void s.persisted?.().then(already => (already ? true : s.persist())).catch(() => undefined)
  } catch { /* not offered */ }
}

let lastSession: string | null = null

/** Copy the save into IndexedDB if it changed since the last copy. */
export async function saveDeviceBackup(): Promise<void> {
  // A session signed in before the copy existed gets its copy here; after
  // that, sessionStorageAdapter() keeps it. (Never deleted from here: only
  // signing out does that.)
  try {
    const session = localStorage.getItem(SESSION_KEY)
    if (session && session !== lastSession) { lastSession = session; putAccount(SESSION_KEY, session) }
  } catch { /* ignore */ }
  let data: Snapshot
  try { data = gameSnapshot() } catch { return }
  if (!hasProgress(data) || deviceIsEmpty(data)) return
  const text = JSON.stringify(data)
  if (text === lastWritten) return
  if (hasPlayed(data)) askToPersist()
  if (await writeCopy({ savedAt: Date.now(), data })) lastWritten = text
}

/** Keep the copy fresh while the app runs: soon after start, every 20
 *  seconds, and whenever the page is hidden or left. Returns the stop. */
export function startDeviceBackup(): () => void {
  const save = () => { void saveDeviceBackup() }
  const first = window.setTimeout(save, 3000)
  const every = window.setInterval(save, 20_000)
  const hidden = () => { if (document.visibilityState === "hidden") save() }
  document.addEventListener("visibilitychange", hidden)
  window.addEventListener("pagehide", save)
  return () => {
    window.clearTimeout(first)
    window.clearInterval(every)
    document.removeEventListener("visibilitychange", hidden)
    window.removeEventListener("pagehide", save)
  }
}
