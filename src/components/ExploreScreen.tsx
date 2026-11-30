import { useCallback, useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { Heart, PenTool } from "lucide-react"
import { T, FONT, tint } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { PrimaryButton, SecondaryButton } from "./gameUi"
import Avatar, { DesignImage } from "./Avatar"
import type { AvatarSource } from "./Avatar"
import { Sheet, SignInPrompt, TextButton, EXPLORE_CSS, EX_ACCENT, fmt } from "./ExploreParts"
import { loadAccountService } from "../accounts"
import { useAccount } from "../account/useAccount"
import {
  SORTS, PAGE_SIZE, EXAMPLE_FLAGS, REPORTS_TO_HIDE, ExploreError, messageOf, isAdminName, exploreMissing,
  agoText, nextPostText, postedText, weekStart, weekText,
} from "../account/explore"
import type { ExploreBackend, ExplorePost, ExploreSort, ReportedPost } from "../account/explore"
import type { PublicPicture } from "../profile/public"

/* Explore: flags players made in Flag Studio and posted, one a week each.
   Three tabs (This week · All time · Newest), a grid of flags with their
   author and a heart, and a sheet per flag (Remix in Flag Studio, Report,
   Take down for its author; Hide and Unhide, and a Reported tab, for the
   owner). Anyone can browse; hearts and reports need an account. Until the
   database is set up (supabase/explore-setup.sql) it shows example flags,
   labelled as examples. Posting happens in Flag Studio (Export → Post to
   Explore), on purpose. No ads here. */

const ACC = EX_ACCENT
type Tab = ExploreSort | "reported"

// The tab to come back to (from a profile or a remix), for this page load.
let lastTab: Tab = "week"

let backend: Promise<ExploreBackend> | null = null
function getBackend(): Promise<ExploreBackend> {
  backend ??= loadAccountService().then(s => s.exploreBackend())
  backend.catch(() => { backend = null })
  return backend
}

type Feed =
  | { status: "loading" }
  | { status: "ready"; posts: ExplorePost[]; page: number; more: boolean; loadingMore: boolean; moreFailed: boolean }
  | { status: "preview" }
  | { status: "offline" }

type Open =
  | { kind: "post"; post: ExplorePost }
  | { kind: "flag"; title: string; code: string; note?: string }
  | { kind: "signin"; title: string; why: string }

const IMG: CSSProperties = { display: "block", maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto" }
const avatarOf = (p: PublicPicture | null): AvatarSource => (p ? (p.kind === "flag" ? p : { kind: "design", design: p.design }) : null)
const plural = (n: number, one: string, many: string) => `${fmt(n)} ${n === 1 ? one : many}`

const INTRO: Record<ExploreSort, (now: number) => string> = {
  week: now => `Flags posted since ${weekText(now)}, most liked first.`,
  all: () => "The most liked flags ever posted.",
  new: () => "The latest flags, newest first.",
}

export default function ExploreScreen({ onBack, onRemix, onOpenPlayer, onMakeFlag, focus }: {
  onBack: () => void
  /** Open this share code in Flag Studio. */
  onRemix: (code: string) => void
  onOpenPlayer: (username: string) => void
  onMakeFlag: () => void
  /** A flag to open as soon as it shows (one just posted). */
  focus?: number | null
}) {
  const { view } = useAccount()
  const signedIn = !!view?.ready && view.signedIn
  const admin = signedIn && isAdminName(view?.profile.mine?.username)
  const [tab, setTabState] = useState<Tab>(() => (focus ? "new" : lastTab === "reported" ? "week" : lastTab))
  const setTab = (t: Tab) => { lastTab = t; setTabState(t) }
  const [feed, setFeed] = useState<Feed>(() => (exploreMissing() ? { status: "preview" } : { status: "loading" }))
  const [attempt, setAttempt] = useState(0)
  const [open, setOpen] = useState<Open | null>(null)
  const [toast, setToast] = useState("")
  const busy = useRef(new Set<number>())
  const focused = useRef(focus ?? null)

  const say = useCallback((text: string) => setToast(text), [])
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(""), 4000)
    return () => window.clearTimeout(t)
  }, [toast])

  // Signing in or out changes what's liked and what's yours: load again.
  const wasIn = useRef<boolean | null>(null)
  useEffect(() => {
    if (!view?.ready) return
    if (wasIn.current !== null && wasIn.current !== signedIn) setAttempt(a => a + 1)
    wasIn.current = signedIn
    if (signedIn) setOpen(o => (o?.kind === "signin" ? null : o))
  }, [view?.ready, signedIn])

  useEffect(() => {
    if (tab === "reported") return
    // Known not to be set up yet: the examples at once, with no request (and
    // without starting the account service for one).
    if (exploreMissing()) { setFeed({ status: "preview" }); return }
    let live = true
    setFeed({ status: "loading" })
    getBackend().then(b => b.list(tab, 0)).then(
      posts => {
        if (!live) return
        setFeed({ status: "ready", posts, page: 0, more: posts.length === PAGE_SIZE, loadingMore: false, moreFailed: false })
        const want = focused.current
        if (want != null) {
          focused.current = null
          const hit = posts.find(p => p.id === want)
          if (hit) setOpen({ kind: "post", post: hit })
        }
      },
      e => { if (live) setFeed(e instanceof ExploreError && e.kind === "unavailable" ? { status: "preview" } : { status: "offline" }) },
    )
    return () => { live = false }
  }, [tab, attempt])

  const loadMore = async () => {
    if (feed.status !== "ready" || feed.loadingMore || !feed.more || tab === "reported") return
    const page = feed.page + 1
    setFeed({ ...feed, loadingMore: true, moreFailed: false })
    try {
      const next = await (await getBackend()).list(tab, page)
      setFeed(f => {
        if (f.status !== "ready") return f
        // A flag can move up a page while you read (a new post, new likes): show it once.
        const seen = new Set(f.posts.map(p => p.id))
        return { ...f, posts: [...f.posts, ...next.filter(p => !seen.has(p.id))], page, more: next.length === PAGE_SIZE, loadingMore: false }
      })
    } catch {
      setFeed(f => (f.status === "ready" ? { ...f, loadingMore: false, moreFailed: true } : f))
    }
  }

  const patch = (id: number, change: Partial<ExplorePost>) => {
    setFeed(f => (f.status === "ready" ? { ...f, posts: f.posts.map(p => (p.id === id ? { ...p, ...change } : p)) } : f))
    setOpen(o => (o?.kind === "post" && o.post.id === id ? { ...o, post: { ...o.post, ...change } } : o))
  }
  const drop = (id: number) => {
    setFeed(f => (f.status === "ready" ? { ...f, posts: f.posts.filter(p => p.id !== id) } : f))
    setOpen(o => (o?.kind === "post" && o.post.id === id ? null : o))
  }

  // The heart: shown straight away, put back if the server refuses.
  const like = async (p: ExplorePost) => {
    if (!signedIn) { setOpen({ kind: "signin", title: "Sign in to like flags", why: "Each player’s heart counts once, and your likes stay with your account." }); return }
    if (p.mine || busy.current.has(p.id)) return
    busy.current.add(p.id)
    const want = !p.liked
    patch(p.id, { liked: want, likes: Math.max(0, p.likes + (want ? 1 : -1)) })
    try {
      const likes = await (await getBackend()).like(p.id, want)
      patch(p.id, { liked: want, likes })
    } catch (e) {
      patch(p.id, { liked: p.liked, likes: p.likes })
      say(messageOf(e))
      if (e instanceof ExploreError && e.kind === "not_found") drop(p.id)
    } finally {
      busy.current.delete(p.id)
    }
  }

  const ranked = tab === "week" || tab === "all"
  const tabs: { id: Tab; label: string }[] = [...SORTS, ...(admin ? [{ id: "reported" as const, label: "Reported" }] : [])]

  return (
    <div className="min-h-screen" style={{ background: T.bg, color: T.text }}>
      <style>{EXPLORE_CSS + SCREEN_CSS}</style>
      <div className="ex-wrap">
        <ScreenHeader title="Explore" subtitle="Flags made by players" onBack={onBack}
          right={<button type="button" className="ex-chip" onClick={onMakeFlag}><PenTool size={16} aria-hidden /> Make a flag</button>} />
        <main className="ex-main">
          {feed.status === "preview" && tab !== "reported" ? (
            <Preview onOpen={x => setOpen({ kind: "flag", title: "Example flag", code: x.code,
              note: `${x.label}. An example, not a real post: likes, reports and posting switch on when Explore opens.` })} onMakeFlag={onMakeFlag} />
          ) : (
            <>
              <div role="tablist" aria-label="Which flags" className={`ex-tabs${tabs.length > 3 ? " four" : ""}`}>
                {tabs.map(t => (
                  <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
                ))}
              </div>
              {tab === "reported" ? (
                <Reported onOpenFlag={p => setOpen({ kind: "flag", title: `Flag ${p.id}`, code: p.design })} say={say} />
              ) : (
                <>
                  <p className="ex-small">{INTRO[tab](Date.now())}</p>
                  {feed.status === "loading" && <Loading />}
                  {feed.status === "offline" && (
                    <div role="alert" className="ex-confirm">
                      <p className="ex-p">Couldn’t load the flags. Check your connection and try again.</p>
                      <SecondaryButton onClick={() => setAttempt(a => a + 1)}>Try again</SecondaryButton>
                    </div>
                  )}
                  {feed.status === "ready" && feed.posts.length === 0 && (
                    <div className="ex-confirm">
                      <h2 className="ex-h">{tab === "week" ? "No flags yet this week" : "No flags yet"}</h2>
                      <p className="ex-p">Be the first: make a flag in Flag Studio, then post it from Export. Everyone gets one flag a week.</p>
                      <PrimaryButton accent={ACC} onClick={onMakeFlag}><PenTool size={18} aria-hidden /> Open Flag Studio</PrimaryButton>
                    </div>
                  )}
                  {feed.status === "ready" && feed.posts.length > 0 && (
                    <>
                      <ul className="ex-grid">
                        {feed.posts.map((p, i) => (
                          <FlagCard key={p.id} post={p} rank={ranked ? i + 1 : null}
                            onOpen={() => setOpen({ kind: "post", post: p })} onLike={() => void like(p)} />
                        ))}
                      </ul>
                      {feed.more && (
                        <SecondaryButton onClick={() => void loadMore()} disabled={feed.loadingMore} aria-busy={feed.loadingMore}>
                          {feed.loadingMore ? "Loading more flags…" : "Load more flags"}
                        </SecondaryButton>
                      )}
                      {feed.moreFailed && <p role="alert" className="ex-small" style={{ color: T.danger }}>Couldn’t load more. Check your connection and try again.</p>}
                      {!feed.more && feed.posts.length > PAGE_SIZE && <p className="ex-small" style={{ textAlign: "center" }}>That’s every flag here.</p>}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      {open?.kind === "post" && (
        <FlagSheet post={open.post} signedIn={signedIn} admin={admin} onClose={() => setOpen(null)}
          onLike={() => void like(open.post)}
          onRemix={() => onRemix(open.post.design)}
          onOpenPlayer={() => onOpenPlayer(open.post.username)}
          onSignIn={(title, why) => setOpen({ kind: "signin", title, why })}
          onDone={(text, gone) => { say(text); if (gone) drop(open.post.id) }} />
      )}
      {open?.kind === "flag" && (
        <Sheet title={open.title} onClose={() => setOpen(null)}>
          <div className="ex-big"><DesignImage design={open.code} className="ex-flagimg" style={IMG} alt={open.title} /></div>
          {open.note && <p className="ex-p">{open.note}</p>}
          <PrimaryButton accent={ACC} onClick={() => onRemix(open.code)}><PenTool size={18} aria-hidden /> Remix in Flag Studio</PrimaryButton>
          <p className="ex-small">Opens a copy in Flag Studio to change as you like.</p>
        </Sheet>
      )}
      {open?.kind === "signin" && (
        <Sheet title={open.title} onClose={() => setOpen(null)}>
          <SignInPrompt why={open.why} />
        </Sheet>
      )}
      <div role="status" aria-live="polite" className="ex-toastbox">{toast && <span className="ex-toast">{toast}</span>}</div>
    </div>
  )
}

// ── The grid ────────────────────────────────────────────────────────────────

function FlagCard({ post, rank, onOpen, onLike }: { post: ExplorePost; rank: number | null; onOpen: () => void; onLike: () => void }) {
  const what = `${rank ? `Number ${rank}: ` : ""}${post.mine ? "your flag" : `flag by ${post.username}`}, ${plural(post.likes, "like", "likes")}`
  return (
    <li className="ex-card">
      <button type="button" className="ex-art" onClick={onOpen} aria-label={`Open ${what}`}>
        <DesignImage design={post.design} className="ex-flagimg" style={IMG} />
      </button>
      <div className="ex-meta">
        <div className="ex-who">
          <Avatar source={avatarOf(post.picture)} size={24} />
          <span className="ex-name">{post.username}</span>
          {post.mine && <span className="ex-tag">Yours</span>}
        </div>
        <div className="ex-stats">
          {rank != null
            ? <span className={`ex-rank${rank <= 3 ? " top" : ""}`}>#{rank}</span>
            : <span className="ex-ago">{agoText(post.createdAt)}</span>}
          <LikeButton post={post} onLike={onLike} />
        </div>
      </div>
    </li>
  )
}

function LikeButton({ post, onLike }: { post: ExplorePost; onLike: () => void }) {
  if (post.mine) {
    return (
      <span className="ex-like static" role="img" aria-label={plural(post.likes, "like", "likes")}>
        <Heart size={18} strokeWidth={1.8} aria-hidden /><span>{fmt(post.likes)}</span>
      </span>
    )
  }
  return (
    <button type="button" className={`ex-like${post.liked ? " on" : ""}`} aria-pressed={post.liked} onClick={onLike}
      aria-label={`${post.liked ? "Liked" : "Like"} ${post.username}’s flag, ${plural(post.likes, "like", "likes")}`}>
      <Heart size={18} strokeWidth={1.8} fill={post.liked ? ACC : "none"} aria-hidden /><span>{fmt(post.likes)}</span>
    </button>
  )
}

function Loading() {
  return (
    <div role="status" aria-busy="true" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p className="ex-small">Loading flags…</p>
      <ul className="ex-grid" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="ex-card"><div className="ex-art" /><div className="ex-meta"><div className="ex-who"><span className="ex-bar" /></div><div className="ex-stats" /></div></li>
        ))}
      </ul>
    </div>
  )
}

/** Before the database is set up: example flags, labelled as examples. */
function Preview({ onOpen, onMakeFlag }: { onOpen: (x: { label: string; code: string }) => void; onMakeFlag: () => void }) {
  return (
    <>
      <section className="ex-confirm" aria-labelledby="ex-soon">
        <h2 id="ex-soon" className="ex-h">Example flags: Explore opens soon</h2>
        <p className="ex-p">Soon players post the flags they make in Flag Studio here, one a week, and like their favourites. The flags below are examples, not real posts, so their hearts don’t work yet.</p>
        <PrimaryButton accent={ACC} onClick={onMakeFlag}><PenTool size={18} aria-hidden /> Make a flag in Flag Studio</PrimaryButton>
      </section>
      <ul className="ex-grid" aria-label="Example flags">
        {EXAMPLE_FLAGS.map(x => (
          <li key={x.code} className="ex-card">
            <button type="button" className="ex-art" onClick={() => onOpen(x)} aria-label={`Open example: ${x.label}`}>
              <DesignImage design={x.code} className="ex-flagimg" style={IMG} />
            </button>
            <div className="ex-meta">
              <div className="ex-who"><span className="ex-name" style={{ color: T.muted }}>Example</span></div>
              <div className="ex-stats">
                <span className="ex-ago">Not a real post</span>
                <span className="ex-like static" aria-hidden><Heart size={18} strokeWidth={1.8} /></span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

// ── One flag ────────────────────────────────────────────────────────────────

function FlagSheet({ post, signedIn, admin, onClose, onLike, onRemix, onOpenPlayer, onSignIn, onDone }: {
  post: ExplorePost; signedIn: boolean; admin: boolean
  onClose: () => void; onLike: () => void; onRemix: () => void; onOpenPlayer: () => void
  onSignIn: (title: string, why: string) => void
  /** A message to show, and whether the flag has left Explore for this player. */
  onDone: (message: string, gone: boolean) => void
}) {
  const [ask, setAsk] = useState<null | "report" | "remove">(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  // The question shows under the buttons: bring it into view.
  const askRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (ask) askRef.current?.scrollIntoView({ block: "nearest" }) }, [ask])
  const act = async (run: (b: ExploreBackend) => Promise<unknown>, message: string) => {
    setBusy(true); setError("")
    try {
      await run(await getBackend())
      onDone(message, true)
    } catch (e) {
      setError(messageOf(e))
      if (e instanceof ExploreError && e.kind === "not_found") onDone(e.message, true)
    } finally { setBusy(false) }
  }
  const who = post.mine ? "Your flag" : `Flag by ${post.username}`
  return (
    <Sheet title={who} onClose={onClose}>
      <div className="ex-big"><DesignImage design={post.design} className="ex-flagimg" style={IMG} alt={who} /></div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <Avatar source={avatarOf(post.picture)} size={40} />
        <div style={{ flex: "1 1 140px", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <b className="ex-name" style={{ flex: "0 1 auto", fontSize: 16 }}>{post.username}</b>
            {post.badge && <span className="ex-badge">{post.badge}</span>}
          </span>
          <span className="ex-small">Posted {postedText(post.createdAt)}{admin ? ` · flag ${post.id}` : ""}</span>
        </div>
        {post.publicProfile && !post.mine && <button type="button" className="ex-chip" onClick={onOpenPlayer}>View profile</button>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <LikeButton post={post} onLike={onLike} />
        <span className="ex-small">{post.mine ? "Players’ likes on your flag" : post.liked ? "You like this flag" : signedIn ? "Tap the heart if you like it" : "Sign in to like it"}</span>
      </div>
      <PrimaryButton accent={ACC} onClick={onRemix}><PenTool size={18} aria-hidden /> Remix in Flag Studio</PrimaryButton>
      <p className="ex-small" style={{ marginTop: -8 }}>Opens a copy in Flag Studio to change as you like. The original stays as it is.</p>
      {error && <p role="alert" className="ex-small" style={{ color: T.danger }}>{error}</p>}
      {ask === "report" ? (
        <div className="ex-confirm" ref={askRef}>
          <p className="ex-p"><b>Report this flag?</b> Report flags that are hateful, rude or copied from someone else. {REPORTS_TO_HIDE} reports hide a flag until Globalio checks it.</p>
          <PrimaryButton accent={T.danger} disabled={busy} aria-busy={busy}
            onClick={() => void act(b => b.report(post.id), "Thanks. Globalio will take a look.")}>{busy ? "Reporting…" : "Report flag"}</PrimaryButton>
          <SecondaryButton disabled={busy} onClick={() => setAsk(null)}>Cancel</SecondaryButton>
        </div>
      ) : ask === "remove" ? (
        <div className="ex-confirm" ref={askRef}>
          <p className="ex-p"><b>Take your flag down?</b> It leaves Explore for good.{weekStart(post.createdAt) === weekStart() ? ` It still counts as this week’s flag: ${nextPostText(null).replace(/^N/, "n")}` : ""}</p>
          <PrimaryButton accent={T.danger} disabled={busy} aria-busy={busy}
            onClick={() => void act(b => b.remove(post.id), "Your flag is off Explore.")}>{busy ? "Taking it down…" : "Take down"}</PrimaryButton>
          <SecondaryButton disabled={busy} onClick={() => setAsk(null)}>Keep it up</SecondaryButton>
        </div>
      ) : (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
          {admin && (
            <TextButton busy={busy} onClick={() => void act(b => b.moderate(post.id, true), "Hidden from Explore. Unhide it from the Reported tab.")}>{busy ? "Hiding…" : "Hide"}</TextButton>
          )}
          {post.mine
            ? <TextButton danger onClick={() => setAsk("remove")}>Take down</TextButton>
            : !admin && <TextButton onClick={() => (signedIn ? setAsk("report") : onSignIn("Sign in to report flags", "Reports come from accounts, so nobody can bury a flag alone."))}>Report</TextButton>}
        </div>
      )}
    </Sheet>
  )
}

// ── The owner's Reported tab ────────────────────────────────────────────────

function Reported({ onOpenFlag, say }: { onOpenFlag: (p: ReportedPost) => void; say: (text: string) => void }) {
  const [list, setList] = useState<ReportedPost[] | null>(null)
  const [failed, setFailed] = useState("")
  const [busy, setBusy] = useState<number | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    setList(null); setFailed("")
    getBackend().then(b => b.reported()).then(r => { if (live) setList(r) }, e => { if (live) setFailed(messageOf(e)) })
    return () => { live = false }
  }, [attempt])
  const toggle = async (p: ReportedPost) => {
    setBusy(p.id)
    try {
      const hidden = await (await getBackend()).moderate(p.id, !p.hidden)
      setList(l => l && l.map(x => (x.id === p.id ? { ...x, hidden, reviewed: true, newReports: 0 } : x)))
      say(hidden ? "Hidden from Explore." : "Back on Explore.")
    } catch (e) { say(messageOf(e)) } finally { setBusy(null) }
  }
  if (failed) return (
    <div role="alert" className="ex-confirm">
      <p className="ex-p">{failed}</p>
      <SecondaryButton onClick={() => setAttempt(a => a + 1)}>Try again</SecondaryButton>
    </div>
  )
  if (!list) return <p role="status" className="ex-small">Loading reported flags…</p>
  if (!list.length) return <p className="ex-small">Nothing reported. Flags show here once someone reports them.</p>
  return (
    <>
      <p className="ex-small">Hidden by reports first. Only you see this tab.</p>
      <ul className="ex-list">
        {list.map(p => (
          <li key={p.id} className="ex-row">
            <button type="button" className="ex-art" onClick={() => onOpenFlag(p)} aria-label={`Open flag ${p.id}`}>
              <DesignImage design={p.design} className="ex-flagimg" style={IMG} />
            </button>
            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
              <b className="ex-name">{p.username ?? "No username"}</b>
              <span className="ex-small">Flag {p.id} · {plural(p.reports, "report", "reports")}{p.reviewed && p.newReports ? ` (${p.newReports} new)` : ""} · {plural(p.likes, "like", "likes")}</span>
              <span className="ex-small" style={{ color: p.hidden && !p.reviewed ? T.danger : T.muted }}>
                {p.hidden ? (p.reviewed ? "Hidden by you" : "Hidden by reports: waiting for you") : "On Explore"}
              </span>
            </div>
            <SecondaryButton onClick={() => void toggle(p)} disabled={busy === p.id} aria-busy={busy === p.id} style={{ width: "auto", height: 44 }}>
              {busy === p.id ? "Saving…" : p.hidden ? "Unhide" : "Hide"}
            </SecondaryButton>
          </li>
        ))}
      </ul>
    </>
  )
}

const SCREEN_CSS = `
.ex-wrap { max-width: 1040px; margin: 0 auto; }
.ex-main { padding: 0 16px 48px; display: flex; flex-direction: column; gap: 16px; }
.ex-h { margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; line-height: 1.2; color: ${T.text}; }
.ex-chip { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; flex-shrink: 0; border-radius: 999px;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.text}; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
.ex-chip:hover { border-color: ${T.lineHi}; }
.ex-tabs { display: flex; gap: 4px; padding: 4px; border-radius: 12px; background: ${T.surfaceHi}; border: 1px solid ${T.line}; }
.ex-tabs button { flex: 1; min-width: 0; min-height: 44px; padding: 0 8px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;
  color: ${T.muted}; background: transparent; border: 1px solid transparent; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ex-tabs button:hover { color: ${T.text}; }
.ex-tabs button[aria-selected="true"] { color: ${T.text}; background: ${T.surface}; border-color: ${T.lineHi}; }
.ex-tabs.four button { padding: 0 4px; font-size: 13px; }
.ex-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
@media (min-width: 640px) { .ex-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; } }
@media (min-width: 960px) { .ex-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.ex-card { display: flex; flex-direction: column; min-width: 0; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line}; overflow: hidden; }
.ex-card:hover { border-color: ${T.lineHi}; }
.ex-art { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; aspect-ratio: 3 / 2; padding: 12px;
  border: 0; background: ${T.surfaceHi}; cursor: pointer; }
div.ex-art { cursor: default; }
.ex-meta { display: flex; flex-direction: column; padding: 8px 4px 0 8px; border-top: 1px solid ${T.line}; }
.ex-who { display: flex; align-items: center; gap: 8px; min-height: 24px; padding-right: 4px; }
.ex-stats { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; }
.ex-rank { font-family: ${FONT.mono}; font-size: 13px; font-weight: 700; color: ${T.muted}; font-variant-numeric: tabular-nums; }
.ex-rank.top { color: ${ACC}; }
.ex-ago { min-width: 0; font-size: 12px; color: ${T.muted}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ex-tag { flex-shrink: 0; height: 20px; padding: 0 8px; border-radius: 999px; display: inline-flex; align-items: center;
  background: ${ACC}; color: ${T.onAccent}; font-size: 12px; font-weight: 700; }
.ex-name { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; color: ${T.text}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ex-badge { font-size: 12px; font-weight: 600; padding: 0 8px; border-radius: 999px; color: ${T.gold}; background: ${tint(T.gold, 0.12)}; border: 1px solid ${tint(T.gold, 0.35)}; }
.ex-like { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; min-width: 44px; height: 44px; padding: 0 8px; border-radius: 8px;
  background: transparent; border: 1px solid transparent; color: ${T.muted}; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; }
button.ex-like:hover { border-color: ${T.line}; color: ${T.text}; }
.ex-like.on, button.ex-like.on:hover { color: ${ACC}; }
.ex-like.static { cursor: default; color: ${T.dim}; }
.ex-bar { display: block; width: 60%; height: 12px; border-radius: 999px; background: ${T.surfaceHi}; }
.ex-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.ex-row { display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line}; }
.ex-row .ex-art { width: 96px; flex-shrink: 0; padding: 4px; border-radius: 8px; }
.ex-toastbox { position: fixed; left: 0; right: 0; bottom: 16px; z-index: 80; display: flex; justify-content: center; padding: 0 16px; pointer-events: none; }
.ex-toast { max-width: 480px; padding: 12px 16px; border-radius: 12px; background: ${T.text}; color: ${T.surface}; font-size: 14px; line-height: 1.4; }
`
