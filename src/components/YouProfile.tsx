import { lazy, Suspense, useEffect, useReducer, useState } from "react"
import type { ReactNode } from "react"
import { T, ACCENT, tint, ink } from "../ui/tokens"
import { SecondaryButton } from "./gameUi"
import { LineIcon } from "./icons"
import ProfileView, { CardTool, SettingsTool, cardLink, rankFor } from "./ProfileView"
import { UI_OVERHAUL_TEST } from "../features"
import type { OwnControls, ProfileData } from "./ProfileView"
import { avatarFor } from "./Avatar"
import ClaimUsernameForm from "./ClaimUsernameForm"
import type { AppState } from "../utils/storage"
import type { Snapshot } from "../utils/mergeProgress"
import { todayString } from "../utils/prng"
import { accountsConfigured, accountsVisible, hasStoredSession, profilesVisible } from "../accounts"
import { useAccount } from "../account/useAccount"
import { ACHIEVEMENTS_EVENT, shownUnlocks, unlocksOf } from "../profile/achievements"
import { achievementById } from "../data/achievements"
import { PROFILE_EVENT, PROFILE_KEY, monthName, profileOf, saveProfile, takeProfileEdit } from "../profile/local"
import { shownStreak, statsOf } from "../profile/stats"
import { hasUpload, offeredDesigns } from "../profile/public"
import { noteUsernameFormShown } from "../profile/usernameAsk"
import { profileLink } from "../profile/link"
import { shownUrl } from "../profile/flags"
import { isSignedOut } from "../profile/nudges"
import { shownName } from "../utils/megaName"
import { t } from "../i18n"

/* The top of the You tab: the player's own profile, in the one profile layout
   (./ProfileView.tsx) with its edit controls, and Edit profile (name,
   username, picture, banner, bio, your flags, published flags). The picture,
   banner, bio, pinned badges, the flags by the name, achievements and the
   saved card all work on this device with no account. Signed out, a short
   "Sign in or create an account" card sits under the name and counts: it
   opens the You tab's sign-in row (AccountCard), the app's one sign-in. Usernames and the public switch show only while profiles are on
   (src/accounts.ts → profilesVisible). */

const ProfileEditor = lazy(() => import("./ProfileEditor"))

type Svc = NonNullable<ReturnType<typeof useAccount>["svc"]>

/** Re-render when the profile, achievements or another tab's save change. */
export function useProfileTick(): number {
  const [tick, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === PROFILE_KEY || e.key.startsWith("globalio_")) bump() }
    window.addEventListener(PROFILE_EVENT, bump)
    window.addEventListener(ACHIEVEMENTS_EVENT, bump)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener(PROFILE_EVENT, bump)
      window.removeEventListener(ACHIEVEMENTS_EVENT, bump)
      window.removeEventListener("storage", onStorage)
    }
  }, [])
  return tick
}

// Names are capped by what a reader sees as characters, so an emoji or an
// accented letter counts once and is never cut in half.
const NAME_MAX = 24
function clampName(s: string): string {
  const chars = typeof Intl !== "undefined" && Intl.Segmenter
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), g => g.segment)
    : Array.from(s)
  return chars.length > NAME_MAX ? chars.slice(0, NAME_MAX).join("") : s
}

const Note = ({ children, color = T.muted }: { children: ReactNode; color?: string }) => (
  <p className="text-xs" style={{ margin: 0, lineHeight: 1.6, color }}>{children}</p>
)
const Box = ({ children, label }: { children: ReactNode; label: string }) => (
  <div aria-label={label} role="group" style={{ borderRadius: 12, padding: 12, background: T.surfaceHi, border: `1px solid ${T.line}`, display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
)

function Switch({ on, busy, onChange, children }: { on: boolean; busy: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-busy={busy} disabled={busy} onClick={() => onChange(!on)}
      style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 44, background: "transparent", border: "none", padding: 0, textAlign: "left", cursor: busy ? "wait" : "pointer" }}>
      <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600, color: T.text, lineHeight: 1.4 }}>{children}</span>
      <span aria-hidden style={{ width: 44, height: 26, borderRadius: 999, flexShrink: 0, position: "relative", background: on ? ACCENT.learn : T.line, border: `1px solid ${on ? ACCENT.learn : T.lineHi}` }}>
        <span style={{ position: "absolute", top: 2, left: on ? 20 : 2, width: 20, height: 20, borderRadius: "50%", background: T.surface }} />
      </span>
    </button>
  )
}

/** Under the name while signed out: what an account does, and Sign in (the
 *  You tab's sign-in row, ./AccountCard.tsx). Gone once signed in. */
function SignInPrompt({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div role="group" aria-labelledby="pf-signin-title" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12, padding: 12, borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` }}>
      <span aria-hidden style={{ width: 36, height: 36, flexShrink: 0, alignSelf: "flex-start", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: tint(ACCENT.learn, 0.1) }}>
        <LineIcon name="profile" size={18} color={ACCENT.learn} />
      </span>
      <div style={{ flex: "1 1 160px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span id="pf-signin-title" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3, color: T.text, overflowWrap: "break-word" }}>{t("Sign in or create an account")}</span>
        <span style={{ fontSize: 13, lineHeight: 1.4, color: T.muted, overflowWrap: "break-word" }}>{t("Keeps your progress, flags and pulls on every device. Free.")}</span>
      </div>
      <button type="button" onClick={onSignIn}
        style={{ minHeight: 44, padding: "0 16px", flexShrink: 0, marginLeft: "auto", borderRadius: 999, fontSize: 14, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
          color: T.onAccent, background: ink(ACCENT.learn, T.onAccent), border: `1px solid ${ink(ACCENT.learn, T.onAccent)}` }}>
        {t("Sign in")}
      </button>
    </div>
  )
}

/** Claim a username, or (once claimed) the public switch. Signed-in only.
 *  `onSignIn` opens the sign-in row on the You tab. The claim form itself is
 *  shared with the "Pick a username" sheet (./ClaimUsernameForm.tsx). */
function UsernameSection({ svc, signedIn, ready, onSignIn }: { svc: Svc | null; signedIn: boolean; ready: boolean; onSignIn: () => void }) {
  const view = svc?.getView()
  const p = view?.profile
  const [changing, setChanging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState("")
  // The claim form shows here: the sheet after sign-in doesn't ask as well.
  const claiming = signedIn && ready && p?.status === "ready" && !p.mine
  useEffect(() => { if (claiming) noteUsernameFormShown() }, [claiming])

  if (!signedIn) return (
    <Box label={t("Username")}>
      <Note>{t("Sign in to claim a username, so friends can find your profile.")} <a href="#pf-signin" style={{ color: ACCENT.learn, fontWeight: 600 }}
        onClick={e => { e.preventDefault(); onSignIn() }}>{t("Sign in")}</a></Note>
    </Box>
  )
  if (!svc || !p || !ready || p.status === "loading" || p.status === "off") return (
    <Box label={t("Username")}><div role="status" aria-busy="true"><Note>{t("Checking your profile…")}</Note></div></Box>
  )
  if (p.status === "unavailable") return <Box label={t("Username")}><Note>{t("Profiles aren’t available yet.")}</Note></Box>
  if (p.status === "offline") return (
    <Box label={t("Username")}>
      <Note>{t("Couldn’t load your profile. Check your connection.")}</Note>
      <SecondaryButton onClick={() => void svc.refreshProfile()}>{t("Try again")}</SecondaryButton>
    </Box>
  )

  const mine = p.mine
  if (!mine || changing) return (
    <Box label={t("Username")}>
      <ClaimUsernameForm svc={svc} current={mine?.username ?? null} title={mine ? "Change your username" : "Claim a username"}
        cancel={mine ? { label: "Cancel", onClick: () => setChanging(false) } : undefined}
        onDone={() => setChanging(false)} />
    </Box>
  )

  const link = profileLink(mine.username, window.location.origin, window.location.pathname)
  const copy = async () => {
    try {
      const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> }
      if (typeof nav.share === "function" && window.matchMedia?.("(pointer: coarse)").matches) await nav.share({ url: link, title: `${mine.username} on Globalio` })
      else { await navigator.clipboard.writeText(link); setCopied(t("Link copied.")) }
    } catch { /* cancelled */ }
  }
  return (
    <Box label={t("Username")}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span className="text-xs" style={{ color: T.muted }}>{t("Username")}</span>
        <span className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text, overflowWrap: "anywhere", minWidth: 0 }}>{mine.username}</span>
        <button type="button" onClick={() => { setChanging(true); setError("") }} className="text-xs font-semibold"
          style={{ marginLeft: "auto", minHeight: 44, padding: "0 8px", color: ACCENT.learn, background: "transparent", border: "none", cursor: "pointer" }}>{t("Change")}</button>
      </div>
      <Switch on={mine.isPublic} busy={busy} onChange={async on => {
        setBusy(true); setError("")
        const message = await svc.setProfilePublic(on)
        setBusy(false)
        if (message) setError(message)
      }}>{t("Public profile: anyone can find you by username")}</Switch>
      <Note>{mine.isPublic
        ? t("Shown to anyone: your username, picture, banner, bio, badges, stats and the designs you choose. Never your email.")
        : t("Private: only you and your friends can see your profile. Nobody else can find it or open its link.")}</Note>
      {mine.hidden && <Note color={T.danger}>{t("Your profile has been hidden by Globalio, so nobody else can see it. Email sjoudrie@gmail.com if you think that’s a mistake.")}</Note>}
      {p.note && <Note color={T.danger}>{p.note}</Note>}
      {error && <div role="alert"><Note color={T.danger}>{error}</Note></div>}
      {mine.isPublic && !mine.hidden && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <SecondaryButton onClick={copy}><LineIcon name="link" size={16} color={T.muted} />{t("Share my profile link")}</SecondaryButton>
          <div role="status" aria-live="polite"><Note>{copied}</Note></div>
        </div>
      )}
    </Box>
  )
}

function NameField({ name, onSave }: { name: string; onSave: (n: string) => void }) {
  const [draft, setDraft] = useState(name)
  const [said, setSaid] = useState("")
  const clean = clampName(draft.trim())
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h3 className="geo-display" style={{ margin: 0, fontSize: 16, fontWeight: 700, color: T.text }}>{t("Name")}</h3>
      <form onSubmit={e => { e.preventDefault(); onSave(clean); setDraft(clean); setSaid(clean ? t("Name saved.") : t("Name removed.")) }} style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <label htmlFor="pf-name" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t("Your name")}</label>
        <input id="pf-name" className="pf-input" value={draft} placeholder={t("Explorer")} autoComplete="nickname" onChange={e => { setDraft(clampName(e.target.value)); setSaid("") }}
          style={{ flex: 1, minWidth: 0, height: 44, padding: "0 12px", borderRadius: 10, fontSize: 16, background: T.surface, border: `1px solid ${T.line}`, color: T.text }} />
        <button type="submit" disabled={clean === name.trim()} className="pf-row"
          style={{ flexShrink: 0, height: 44, padding: "0 16px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: clean === name.trim() ? "not-allowed" : "pointer",
            color: clean === name.trim() ? T.dim : T.text, background: T.surface, border: `1px solid ${T.line}` }}>{t("Save")}</button>
      </form>
      <span role="status" className="text-xs" style={{ color: T.green, marginTop: said ? 0 : -8 }}>{said}</span>
    </section>
  )
}

export default function YouProfile({ state, snap, onSetName, onNavigate, onSignIn }: {
  state: AppState
  /** The save as it is now (the main save from the app, which may be newer than storage). */
  snap: Snapshot
  onSetName: (n: string) => void
  onNavigate: (s: string) => void
  /** Open the sign-in row on the You tab. */
  onSignIn: () => void
}) {
  const [publicOn] = useState(profilesVisible)
  const [editing, setEditing] = useState<null | { startAt?: "designs" | "flags" }>(null)
  // Sent here to pick a username (from Explore or Flag Studio): open Edit profile.
  useEffect(() => { if (takeProfileEdit()) setEditing({}) }, [])
  const { svc, view } = useAccount()
  const profile = profileOf(snap)
  const stats = statsOf(snap)
  const unlocks = shownUnlocks(unlocksOf(snap))
  const signedIn = !!view?.ready && view.signedIn
  const mine = publicOn && signedIn ? view?.profile.mine ?? null : null
  const offered = offeredDesigns(snap).filter(d => !hasUpload(d))
  const designs = profile.designs.map(id => offered.find(d => d.id === id)).filter((d): d is Record<string, unknown> => !!d)
  const name = state.username.trim() || t("Explorer")

  const data: ProfileData = {
    name,
    handle: mine?.username ?? null,
    badge: signedIn ? view?.badge ?? null : null,
    rank: rankFor(stats.flags),
    since: monthName(stats.since),
    bio: profile.bio,
    banner: profile.banner,
    picture: avatarFor(profile.picture, snap),
    // Shown ones only: a switched-off game's pin (src/features.ts) stays in the save, unshown.
    pinned: profile.pinned.filter(id => unlocks[id] && achievementById(id)),
    stats,
    streak: shownStreak(stats, todayString()),
    designs,
    unlocks,
    allKnown: true,
    flags: profile.flags.map(f => ({ key: f.key, name: shownName(f), url: shownUrl(f.url) })),
  }
  const own: OwnControls = {
    onEdit: () => setEditing({}),
    onPin: pinned => { saveProfile({ pinned }) },
    onMakeFlag: () => onNavigate("flagstudio"),
    onChooseFlags: () => setEditing({ startAt: "designs" }),
    hasDesigns: offered.length > 0,
    onEditFlags: () => setEditing({ startAt: "flags" }),
  }
  // Signed out (and sign-in on offer): the sign-in card under the name.
  const signedOut = accountsConfigured() && accountsVisible() && isSignedOut(view, hasStoredSession())
  // The card carries the username once there is one.
  const link = cardLink(mine && mine.isPublic && !mine.hidden ? mine.username : null)
  return (
    <>
      <ProfileView data={data} own={own} tools={<><CardTool data={{ ...data, name: mine?.username ?? name }} link={link} />{UI_OVERHAUL_TEST() && <SettingsTool onOpen={() => onNavigate("settings")} />}</>}
        extra={signedOut ? <SignInPrompt onSignIn={onSignIn} /> : undefined} />
      {editing && (
        <Suspense fallback={null}>
          <ProfileEditor onClose={() => setEditing(null)} startAt={editing.startAt} publicOn={publicOn}
            top={<>
              <NameField name={state.username} onSave={onSetName} />
              {publicOn && <UsernameSection svc={svc} signedIn={view?.ready ? view.signedIn : hasStoredSession()} ready={!!view?.ready}
                onSignIn={() => { setEditing(null); onSignIn() }} />}
            </>} />
        </Suspense>
      )}
    </>
  )
}
