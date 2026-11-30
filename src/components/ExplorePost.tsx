import { useEffect, useMemo, useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import { Compass } from "lucide-react"
import { T } from "../ui/tokens"
import { PrimaryButton, SecondaryButton } from "./gameUi"
import { DesignImage } from "./Avatar"
import { Sheet, SignInPrompt, EX_ACCENT } from "./ExploreParts"
import { hasStoredSession, loadAccountService } from "../accounts"
import { useAccount } from "../account/useAccount"
import { EXPLORE_MESSAGE, ExploreError, dayText, exploreCode, messageOf, nextPostText, nextWeekStart, postState, thisWeeksPost } from "../account/explore"
import type { MyExplore } from "../account/explore"
import { encodeDesign } from "../utils/flagStudio"
import type { Design } from "../utils/flagStudio"
import { FLAGS } from "../data/flags"

/* Flag Studio → Export → "Post to Explore": the sheet that asks before a flag
   goes on Explore, under the player's username, one a week. It says first
   what's wrong with the flag itself (an uploaded picture, a real flag left
   as it comes, anything the database wouldn't take), then what the account
   needs (sign in, a username), then whether this week's flag is up already.
   Only the flag is posted: its name, motto and nation facts stay in the
   studio. Opened only from its button. */

const ACC = EX_ACCENT
const IMG: CSSProperties = { display: "block", maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto" }

type Mine = { status: "idle" | "loading" | "unavailable" | "offline" } | { status: "ready"; data: MyExplore }

export default function ExplorePost({ design, onClose, onOpenExplore, onPickUsername }: {
  design: Design
  onClose: () => void
  /** Open Explore, at this flag if given. */
  onOpenExplore: (postId?: number) => void
  /** Go and claim a username (the You tab's Edit profile). */
  onPickUsername: () => void
}) {
  const { svc, view } = useAccount()
  const record = design as unknown as Record<string, unknown>
  const code = useMemo(() => exploreCode(record, d => encodeDesign(d as unknown as Design)), [record])
  const signedIn = !!view?.ready && view.signedIn
  const checkingSession = !view?.ready && hasStoredSession()
  const profile = view?.profile
  const username = profile?.mine?.username ?? null
  const hidden = !!profile?.mine?.hidden
  const [mine, setMine] = useState<Mine>({ status: "idle" })
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<"ask" | "posting" | "posted">("ask")
  const [postedId, setPostedId] = useState<number | null>(null)
  const [error, setError] = useState("")

  // Signed in with a username: is this week's flag up already?
  useEffect(() => {
    if (!signedIn || !username || hidden) return
    let live = true
    setMine({ status: "loading" })
    loadAccountService().then(s => s.exploreBackend()).then(b => b.mine()).then(
      data => { if (live) setMine({ status: "ready", data }) },
      e => { if (live) setMine({ status: e instanceof ExploreError && e.kind === "unavailable" ? "unavailable" : "offline" }) },
    )
    return () => { live = false }
  }, [signedIn, username, hidden, attempt])

  const state = postState({ design: record, code, signedIn, username, hidden, canPost: mine.status === "ready" ? mine.data.canPost : null })
  const flagProblem = state === "upload" || state === "untouched" || state === "too_big" || state === "bad_design"
  const waiting = !flagProblem && (checkingSession
    || (signedIn && (profile?.status === "loading" || profile?.status === "off"))
    || (state === "ready" && (mine.status === "idle" || mine.status === "loading")))

  const post = async () => {
    if (!code || !svc || phase !== "ask") return
    setPhase("posting"); setError("")
    try {
      const id = await (await svc.exploreBackend()).post(code)
      setPostedId(id)
      setPhase("posted")
    } catch (e) {
      setPhase("ask")
      if (e instanceof ExploreError && (e.kind === "already_posted" || e.kind === "unavailable")) setAttempt(a => a + 1)
      else setError(messageOf(e))
    }
  }

  const country = (() => {
    const m = /^(?:real|flag):([a-z]{2})/.exec(design.base)
    return m ? FLAGS.find(f => f.code === m[1].toUpperCase())?.name ?? null : null
  })()

  let body: ReactNode
  if (phase === "posted") {
    body = (
      <>
        <Lead title="Your flag is on Explore">Players can like it from now on. Your next one can go up on {dayText(nextWeekStart())}.</Lead>
        <PrimaryButton accent={ACC} onClick={() => onOpenExplore(postedId ?? undefined)}><Compass size={18} aria-hidden /> See it on Explore</PrimaryButton>
        <SecondaryButton onClick={onClose}>Done</SecondaryButton>
      </>
    )
  } else if (state === "upload") {
    body = (
      <>
        <Lead title="Flags with your own pictures can’t go on Explore">Uploaded pictures stay on your device. Take the picture off in Layers, and you can post the rest of the flag.</Lead>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </>
    )
  } else if (state === "untouched") {
    body = (
      <>
        <Lead title="Make it your own first">{country ? `This is the flag of ${country}` : "This is the layout"} exactly as it comes. Change a colour or add a symbol, then post it.</Lead>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </>
    )
  } else if (state === "too_big") {
    body = (
      <>
        <Lead title="Too much in this flag to post">{EXPLORE_MESSAGE.too_big}</Lead>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </>
    )
  } else if (state === "bad_design") {
    body = (
      <>
        <Lead title="This flag can’t be posted">Something in it isn’t a part Explore can show. Undo your last change or remove a layer, then try again.</Lead>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </>
    )
  } else if (waiting) {
    body = <p role="status" aria-busy="true" className="ex-p" style={{ color: T.muted }}>Checking your account…</p>
  } else if (state === "signed_out") {
    body = (
      <>
        <h3 className="ex-h3">Sign in to post</h3>
        <SignInPrompt why="Your flag goes up under your username, so posting needs an account. You can post one flag a week." />
      </>
    )
  } else if (profile?.status === "unavailable" || mine.status === "unavailable") {
    body = (
      <>
        <Lead title="Explore opens soon">Posting switches on when it does. Until then, Explore shows example flags.</Lead>
        <SecondaryButton onClick={() => onOpenExplore()}><Compass size={18} aria-hidden /> See Explore</SecondaryButton>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </>
    )
  } else if (profile?.status === "offline" || mine.status === "offline") {
    body = (
      <>
        <p role="alert" className="ex-p">Couldn’t check your account. Check your connection and try again.</p>
        <SecondaryButton onClick={() => { if (profile?.status === "offline") void svc?.refreshProfile(); setAttempt(a => a + 1) }}>Try again</SecondaryButton>
      </>
    )
  } else if (state === "needs_username") {
    body = (
      <>
        <Lead title="Pick a username first">Your flag goes up under your username, so players know whose it is. Claim one in Edit profile on the You tab, then come back and post.</Lead>
        <PrimaryButton accent={ACC} onClick={onPickUsername}>Pick a username</PrimaryButton>
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
      </>
    )
  } else if (state === "profile_hidden") {
    body = (
      <>
        <Lead title="Your profile is hidden">Globalio has hidden your profile, so you can’t post to Explore. Email sjoudrie@gmail.com if you think that’s a mistake.</Lead>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </>
    )
  } else if (state === "already_posted" && mine.status === "ready") {
    const week = thisWeeksPost(mine.data)
    const next = nextPostText(mine.data.nextPostAt)
    const shown = week && !week.hidden && !week.removed
    body = (
      <>
        <Lead title="You’ve posted this week’s flag">
          {week?.removed ? `You took it down. ${next}` : week?.hidden ? `It’s hidden while Globalio checks it. ${next}` : next}
        </Lead>
        {shown && <PrimaryButton accent={ACC} onClick={() => onOpenExplore(week.id)}><Compass size={18} aria-hidden /> See your flag</PrimaryButton>}
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </>
    )
  } else {
    body = (
      <>
        <p className="ex-p">This posts your flag to Explore for everyone to see, under your username <b>{username}</b>. You can post one flag a week.</p>
        <p className="ex-small" style={{ marginTop: -8 }}>Only the flag is posted; its name and motto stay private.</p>
        {error && <p role="alert" className="ex-small" style={{ color: T.danger }}>{error}</p>}
        <PrimaryButton accent={ACC} onClick={() => void post()} disabled={phase === "posting"} aria-busy={phase === "posting"}>
          {phase === "posting" ? "Posting…" : "Post this flag"}
        </PrimaryButton>
        <SecondaryButton onClick={onClose} disabled={phase === "posting"}>Cancel</SecondaryButton>
      </>
    )
  }

  return (
    <Sheet title="Post to Explore" onClose={onClose}>
      <style>{`.ex-h3 { margin: 0; font-size: 16px; font-weight: 700; line-height: 1.4; color: ${T.text}; }`}</style>
      <div className="ex-big">
        <DesignImage design={code && state !== "upload" ? code : record} className="ex-flagimg" style={IMG}
          alt={state === "upload" ? "Your flag" : "Your flag as it would be posted"} />
      </div>
      {body}
    </Sheet>
  )
}

function Lead({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <h3 className="ex-h3">{title}</h3>
      <p className="ex-p">{children}</p>
    </div>
  )
}
