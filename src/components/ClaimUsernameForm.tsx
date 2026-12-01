import { useState } from "react"
import type { FormEvent, ReactNode, Ref } from "react"
import { T, ACCENT } from "../ui/tokens"
import { PrimaryButton, SecondaryButton } from "./gameUi"
import { usernameProblem, USERNAME_MESSAGE, USERNAME_MAX } from "../profile/text"
import { t } from "../i18n"

/* The one form for claiming a username (or changing it): Edit profile's
   Username section (./YouProfile.tsx) and the "Pick a username" sheet after
   signing in (./UsernameSheet.tsx). The rules are checked here first
   (src/profile/text.ts) for a quick answer; the server checks them again and
   says when a name is taken. */

const Note = ({ children, color = T.muted }: { children: ReactNode; color?: string }) => (
  <p className="text-xs" style={{ margin: 0, lineHeight: 1.6, color }}>{children}</p>
)

export default function ClaimUsernameForm({ svc, current = null, title, hint, id = "profile-tag", inputRef, cancel, noteLast = false, onDone }: {
  svc: { claimUsername: (name: string) => Promise<string | null> }
  /** The username being changed (the box starts with it); null to claim a first one. */
  current?: string | null
  /** The form's own heading; left out where a sheet's title already says it. */
  title?: string
  /** The words over the box (they name it). */
  hint?: string
  id?: string
  inputRef?: Ref<HTMLInputElement>
  /** A second button beside Claim: Cancel (changing a username) or Not now (the sheet). */
  cancel?: { label: string; onClick: () => void }
  /** The privacy note after the buttons, so a sheet over the keyboard keeps Claim right under the box. */
  noteLast?: boolean
  /** Claimed (the account's profile already shows it). */
  onDone: (username: string) => void
}) {
  const [draft, setDraft] = useState(current ?? "")
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const problem = draft ? usernameProblem(draft) : "format"
  const shownProblem = touched && draft && problem ? USERNAME_MESSAGE[problem] : ""
  const claim = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (problem) { setError(USERNAME_MESSAGE[problem]); return }
    setBusy(true); setError("")
    const name = draft
    const message = await svc.claimUsername(name)
    setBusy(false)
    if (message) setError(message)
    else { setDraft(""); setTouched(false); onDone(name) }
  }
  const note = !current && <Note>{t("Your profile is public once you claim one: anyone can find it by your username. Only your username, picture, banner, bio, badges, stats and the designs you choose are shown. Never your email. You can make it private at any time.")}</Note>

  return (
    <form onSubmit={claim} noValidate style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {title && <div className="geo-display" style={{ fontSize: 16, fontWeight: 700, color: T.text }}>{t(title)}</div>}
      <label htmlFor={id} className="text-xs" style={{ color: T.muted, lineHeight: 1.5 }}>
        {hint ?? t("3–{max} letters, numbers or _. Friends find you by it.", { max: USERNAME_MAX })}
      </label>
      <input id={id} ref={inputRef} className="pf-input" value={draft} maxLength={USERNAME_MAX}
        onChange={e => { setDraft(e.target.value.replace(/\s/g, "")); setError("") }} onBlur={() => setTouched(true)}
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} inputMode="text" enterKeyHint="done"
        placeholder={t("e.g. map_lover")} aria-invalid={!!(shownProblem || error)} aria-describedby={`${id}-help`}
        style={{ width: "100%", height: 48, padding: "0 12px", borderRadius: 10, fontSize: 16, background: T.surface, border: `1px solid ${shownProblem || error ? T.danger : T.line}`, color: T.text }} />
      <div id={`${id}-help`} role="alert">{(error || shownProblem) && <Note color={T.danger}>{error || shownProblem}</Note>}</div>
      {!noteLast && note}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <PrimaryButton type="submit" accent={ACCENT.learn} disabled={busy || !draft} aria-busy={busy} style={{ flex: "1 1 140px", width: "auto" }}>
          {busy ? t("Saving…") : current ? t("Save") : t("Claim")}
        </PrimaryButton>
        {cancel && <SecondaryButton onClick={cancel.onClick} style={{ flex: "1 1 120px", width: "auto" }}>{t(cancel.label)}</SecondaryButton>}
      </div>
      {noteLast && note}
    </form>
  )
}
