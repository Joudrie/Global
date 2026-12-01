// "Report a translation": a mailto with the language and the screen the
// player was on filled in, so a report can be found and fixed quickly.
import { lang, LANGUAGES, t } from "./index"

export const REPORT_EMAIL = "sjoudrie@gmail.com"

// The screens the player has been on, newest last (App.tsx notes each one).
// Settings and the other places with the link are not where the mistake was,
// so the report names the screen before them.
const trail: string[] = []
const SELF = new Set(["settings"])
export function noteScreen(screen: string) {
  if (trail[trail.length - 1] !== screen) trail.push(screen)
  if (trail.length > 8) trail.shift()
}
/** The screen the player was reading before the one with the link. */
export function reportedScreen(): string {
  for (let i = trail.length - 1; i >= 0; i--) if (!SELF.has(trail[i])) return trail[i]
  return "unknown"
}

/** The mailto for a translation report, subject and body filled in. */
export function reportHref(screen: string = reportedScreen()): string {
  const name = LANGUAGES.find(l => l.code === lang())?.name ?? lang()
  const subject = `Globalio translation (${name})`
  // The facts first, in English for whoever fixes it; the question in the player's language.
  const body = [
    `Language: ${name} (${lang()})`,
    `Screen: ${screen}`,
    "",
    t("What reads oddly or looks wrong? Copy the words if you can:"),
    "",
    "",
  ].join("\n")
  return `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
