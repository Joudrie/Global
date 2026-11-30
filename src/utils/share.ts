// Native share with a graceful fallback to the clipboard. Returns what happened
// so callers can show the right confirmation. On mobile this opens the OS share
// sheet (Instagram, X, Messages…); on desktop / unsupported browsers it copies.
// When nothing works it returns "failed" and the caller shows the text for the
// player to copy by hand (ShareResultButton's "Copy this" box): never alert().

export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed"

/** The parts of `navigator` used here (tests pass their own). */
export interface ShareNavigator {
  share?: (data: ShareData) => Promise<void>
  canShare?: (data: ShareData) => boolean
  clipboard?: { writeText: (text: string) => Promise<void> }
}

const cancelled = (e: unknown) => (e as Error | null)?.name === "AbortError"

/** Copy with a hidden text box, for browsers whose clipboard API is missing
 *  or blocked (an http preview, an in-app browser). False when it can't. */
function legacyCopy(text: string): boolean {
  if (typeof document === "undefined" || typeof document.execCommand !== "function") return false
  const box = document.createElement("textarea")
  box.value = text
  box.setAttribute("readonly", "")
  box.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;"
  document.body.appendChild(box)
  try {
    box.select()
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    box.remove()
  }
}

/** Share `text` (with `file`, a picture of the result, where the share sheet
 *  takes files), else copy it. */
export async function shareOrCopy(text: string, opts: { file?: File | null; nav?: ShareNavigator } = {}): Promise<ShareOutcome> {
  const nav: ShareNavigator | undefined = opts.nav ?? (typeof navigator !== "undefined" ? navigator : undefined)
  if (nav?.share) {
    const file = opts.file
    if (file && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], text })
        return "shared"
      } catch (e) {
        if (cancelled(e)) return "cancelled"
        // otherwise try the text on its own
      }
    }
    try {
      await nav.share({ text })
      return "shared"
    } catch (e) {
      if (cancelled(e)) return "cancelled"
      // otherwise fall through to the clipboard
    }
  }
  try {
    if (nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(text)
      return "copied"
    }
  } catch { /* blocked: try the old way */ }
  return legacyCopy(text) ? "copied" : "failed"
}
