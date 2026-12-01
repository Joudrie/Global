import { lazy, Suspense, useEffect, useRef } from "react"
import type { ReactNode, RefObject } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { T, ACCENT, FONT, tint } from "../ui/tokens"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import { t, num } from "../i18n"

/* Pieces Explore's screen (./ExploreScreen.tsx) and Flag Studio's "Post to
   Explore" sheet (./ExplorePost.tsx) share: the sheet itself, the sign-in
   prompt (the account card everyone else uses) and the styles. No ads in
   any of them. */

const AccountCard = lazy(() => import("./AccountCard"))

export const EX_ACCENT = ACCENT.play

/** A sheet over the page: from the bottom on a phone, a centred box on a
 *  wider screen. Closed with its X, Escape or a tap outside it. The page
 *  behind doesn't scroll while it's open. The focus moves to its title, or to
 *  `focus` (a text box). With `keyboard`, it stays above a phone's on-screen
 *  keyboard (the "Pick a username" sheet). */
export function Sheet({ title, onClose, children, wide = false, focus, keyboard = false }: {
  title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean
  focus?: RefObject<HTMLElement | null>; keyboard?: boolean
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useBackToClose(onClose) // the phone's Back closes the sheet, not the page
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    ;(focus?.current ?? heading.current)?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); else keepTabInside(e, dialog.current) }
    document.addEventListener("keydown", onKey)
    const body = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = body
      back?.focus?.()
    }
  }, [])
  // An iPhone's keyboard shrinks only the visible part of the page (the
  // visual viewport), so a sheet pinned to the bottom of the screen would sit
  // behind it. The layer follows the visible part instead; a pinch zoom is
  // left alone.
  useEffect(() => {
    const vv = window.visualViewport, el = layer.current
    if (!keyboard || !vv || !el) return
    const fit = () => {
      const zoomed = Math.abs(vv.scale - 1) > 0.01
      el.style.top = zoomed ? "" : `${vv.offsetTop}px`
      el.style.height = zoomed ? "" : `${vv.height}px`
    }
    fit()
    vv.addEventListener("resize", fit)
    vv.addEventListener("scroll", fit)
    return () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit) }
  }, [keyboard])
  return createPortal(
    <div ref={layer} className={`ex-layer${keyboard ? " kb" : ""}`}>
      <style>{EXPLORE_CSS}</style>
      <div className="ex-scrim" onClick={() => close.current()} aria-hidden="true" />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="ex-sheet-title" className={`ex-sheet${wide ? " wide" : ""}`}>
        <div className="ex-sheet-head">
          <h2 id="ex-sheet-title" ref={heading} tabIndex={-1}>{typeof title === "string" ? t(title) : title}</h2>
          <button type="button" className="ex-icon" onClick={() => close.current()} aria-label={t("Close")}><X size={20} aria-hidden /></button>
        </div>
        <div className="ex-sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

/** Sign in, with the same card as Settings and the You tab. */
export function SignInPrompt({ why }: { why: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p className="ex-p">{t(why)}</p>
      <Suspense fallback={<p className="ex-p" role="status">{t("Loading sign-in…")}</p>}>
        <AccountCard compact />
      </Suspense>
    </div>
  )
}

/** A quiet button that reads as a link (Report, Take down). */
export function TextButton({ children, onClick, danger = false, busy = false }: { children: ReactNode; onClick: () => void; danger?: boolean; busy?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={busy} aria-busy={busy} className="ex-text"
      style={{ color: danger ? T.danger : T.muted }}>
      {children}
    </button>
  )
}

/** A count as the language in use writes it ("5,000" / "5.000"). */
export const fmt = (n: number) => num(n)

export const EXPLORE_CSS = `
.ex-layer { position: fixed; inset: 0; z-index: 70; }
.ex-scrim { position: absolute; inset: 0; background: ${tint(T.text, 0.45)}; }
.ex-sheet { position: absolute; left: 0; right: 0; bottom: 0; max-height: 92vh; overflow-y: auto; overscroll-behavior: contain;
  background: ${T.bg}; border: 1px solid ${T.line}; border-bottom: 0; border-radius: 16px 16px 0 0;
  padding: 0 16px calc(24px + env(safe-area-inset-bottom)); color: ${T.text}; }
.ex-layer.kb .ex-sheet { max-height: min(92vh, calc(100% - 16px)); scroll-padding-top: 72px; }
@media (min-width: 640px) {
  .ex-sheet { left: 50%; right: auto; top: 50%; bottom: auto; transform: translate(-50%, -50%); width: min(480px, calc(100% - 32px));
    max-height: calc(100vh - 48px); border-bottom: 1px solid ${T.line}; border-radius: 16px; padding-bottom: 24px; }
  .ex-sheet.wide { width: min(560px, calc(100% - 32px)); }
  .ex-layer.kb .ex-sheet { max-height: min(calc(100vh - 48px), calc(100% - 32px)); }
}
.ex-sheet-head { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 12px; padding: 12px 0; background: ${T.bg}; }
.ex-sheet-head h2 { flex: 1; min-width: 0; margin: 0; font-family: ${FONT.display}; font-size: 20px; font-weight: 700; line-height: 1.2; outline: none; overflow-wrap: anywhere; }
.ex-sheet-body { display: flex; flex-direction: column; gap: 16px; }
.ex-icon { width: 44px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 999px;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.muted}; cursor: pointer; }
.ex-icon:hover { border-color: ${T.lineHi}; color: ${T.text}; }
.ex-text { align-self: center; min-height: 44px; padding: 0 16px; background: transparent; border: 1px solid transparent; border-radius: 8px;
  font-size: 13px; font-weight: 600; cursor: pointer; }
.ex-text:hover { border-color: ${T.line}; }
.ex-p { margin: 0; font-size: 14px; line-height: 1.6; color: ${T.text}; }
.ex-small { margin: 0; font-size: 12px; line-height: 1.6; color: ${T.muted}; }
.ex-big { display: flex; align-items: center; justify-content: center; aspect-ratio: 3 / 2; max-height: 48vh; padding: 12px;
  border-radius: 12px; background: ${T.surfaceHi}; border: 1px solid ${T.line}; }
.ex-flagimg { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; border-radius: 2px; box-shadow: 0 0 0 1px ${tint(T.text, 0.1)}; }
.ex-confirm { display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 12px; background: ${T.surface}; border: 1px solid ${T.line}; }
.ex-icon:focus-visible, .ex-text:focus-visible, .ex-tabs button:focus-visible, .ex-art:focus-visible, .ex-like:focus-visible, .ex-chip:focus-visible {
  outline: 2px solid ${T.cyan}; outline-offset: 2px; }
`
