import { useEffect, useRef } from "react"
import { T, tint } from "../ui/tokens"
import { CheckIcon } from "./icons"
import { Sheet } from "./ExploreParts"
import { VAULT_ENABLED } from "../features"
import ClaimUsernameForm from "./ClaimUsernameForm"
import { USERNAME_MAX } from "../profile/text"
import { t } from "../i18n"

/* "Pick a username": the sheet a signed-in player without one sees on the
   home screen (./UsernamePrompt.tsx decides when). The same claim form as
   Edit profile, with Not now beside Claim. Closing it any way (Not now, its
   X, Escape, a tap outside, the phone's Back) is a Not now. Once a name is
   claimed it says "You're @name" for a moment. No ads in it. */

export default function UsernameSheet({ svc, done, onNotNow, onClaimed, onClose }: {
  svc: { claimUsername: (name: string) => Promise<string | null> }
  /** The username just claimed: the sheet says so, then closes. */
  done: string | null
  onNotNow: () => void
  onClaimed: (username: string) => void
  onClose: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const said = useRef<HTMLDivElement>(null)
  // The form goes once it has worked: the focus moves to the news (read out).
  useEffect(() => { if (done) said.current?.focus() }, [done])
  // The keyboard coming up (the sheet shrinks to the space above it): keep
  // the box and Claim in sight.
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const keep = () => {
      const box = input.current
      if (!box || document.activeElement !== box) return
      box.form?.querySelector("button[type=submit]")?.scrollIntoView({ block: "nearest" })
      box.scrollIntoView({ block: "nearest" })
    }
    vv.addEventListener("resize", keep)
    return () => vv.removeEventListener("resize", keep)
  }, [])

  return (
    <Sheet title="Pick a username" onClose={onClose} focus={input} keyboard>
      {done && (
        <div ref={said} tabIndex={-1} role="status" style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, outline: "none",
          background: T.surface, border: `1px solid ${T.line}` }}>
          <span aria-hidden style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center",
            background: tint(T.green, 0.14), color: T.green }}>
            <CheckIcon size={20} strokeWidth={2} />
          </span>
          <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
            <p className="geo-display" style={{ margin: 0, fontSize: 18, fontWeight: 700, color: T.text, overflowWrap: "anywhere" }}>{t("You’re @{name}", { name: done })}</p>
            <p className="ex-small">{t("Friends can find you now. You can change it in Edit profile.")}</p>
          </div>
        </div>
      )}
      {!done && (
        <>
          <p className="ex-p">{VAULT_ENABLED ? t("Friends can find you by it, and you show up in Explore and on friends’ lists.")
            : t("Friends can find you by it, and you show up on friends’ lists.")}</p>
          <ClaimUsernameForm svc={svc} id="ask-username" inputRef={input} noteLast
            hint={t("Username: 3–{max} letters, numbers or _.", { max: USERNAME_MAX })}
            cancel={{ label: "Not now", onClick: onNotNow }} onDone={onClaimed} />
        </>
      )}
    </Sheet>
  )
}
