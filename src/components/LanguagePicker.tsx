import { useState } from "react"
import type { CSSProperties } from "react"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { LineIcon, CheckIcon, ChevronDownIcon } from "./icons"
import FlagImage from "./FlagImage"
import { LANGUAGES, chooseLanguage, lang, languageNoteSeen, markLanguageNoteSeen, pickedAutomatically, t } from "../i18n"
import { reportHref, REPORT_EMAIL } from "../i18n/report"

/* The language picker and the notes around it (src/i18n). Made to be found
   by someone who reads no English: the universal "A文" sign, and every
   language written in itself beside its flag ("Deutsch" with Germany's flag).
   Choosing one saves it and reloads the page in that language.
   - LanguageList: the rows, at the top of Settings.
   - LanguageChip: a compact button that unfolds the same rows (Onboarding).
   - AutoLanguageNote: "Globalio auf Deutsch · Switch to English", once, on
     Today, when the browser's language picked German.
   - TranslationNote: the honest note and "Report a translation". */

const flagStyle: CSSProperties = { width: 30, height: 20, objectFit: "cover", borderRadius: 3, border: `1px solid ${T.line}`, flexShrink: 0, display: "block" }

/** Every language, each in its own name with its flag; the current one checked. */
export function LanguageList({ compact = false }: { compact?: boolean }) {
  const [switching, setSwitching] = useState<string | null>(null)
  const now = lang()
  return (
    <ul role="list" style={{ listStyle: "none", margin: 0, padding: 0, borderRadius: 14, overflow: "hidden", background: T.surface, border: `1px solid ${T.line}` }}>
      {LANGUAGES.map((l, i) => {
        const on = l.code === now
        const busy = switching === l.code
        return (
          <li key={l.code} style={{ borderTop: i ? `1px solid ${T.line}` : "none" }}>
            <button type="button" lang={l.code} aria-pressed={on} aria-busy={busy || undefined} disabled={!!switching}
              onClick={() => { if (on) { chooseLanguage(l.code); return } setSwitching(l.code); chooseLanguage(l.code) }}
              className="geo-row"
              style={{ width: "100%", minHeight: compact ? 48 : 52, display: "flex", alignItems: "center", gap: 12, padding: "0 14px",
                background: on ? tint(ACCENT.learn, 0.08) : "transparent", border: "none", color: T.text, textAlign: "left",
                cursor: switching ? "wait" : "pointer", opacity: switching && !busy ? 0.55 : 1 }}>
              <FlagImage code={l.flag} style={flagStyle} />
              <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: on ? 700 : 600 }}>{l.name}</span>
              {busy
                ? <span aria-hidden className="lang-wait" style={{ width: 16, height: 16, borderRadius: 999, border: `2px solid ${T.line}`, borderTopColor: ink(ACCENT.learn) }} />
                : on && <CheckIcon size={18} color={ink(ACCENT.learn)} strokeWidth={2} aria-hidden />}
            </button>
          </li>
        )
      })}
      <style>{`@media (prefers-reduced-motion: no-preference){.lang-wait{animation:langWait .8s linear infinite}}@keyframes langWait{to{transform:rotate(360deg)}}`}</style>
    </ul>
  )
}

/** The section title: the "A文" sign and "Language", with the English word
 *  too when the app isn't in English, for whoever needs to switch back. */
export function LanguageTitle({ style }: { style?: CSSProperties }) {
  const word = t("Language")
  return (
    <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ display: "flex", alignItems: "center", gap: 8, color: T.muted, ...style }}>
      <LineIcon name="translate" size={16} color={T.muted} />
      <span>{word}{word !== "Language" && <span lang="en"> · Language</span>}</span>
    </h2>
  )
}

/** A small button with the language sign and the current language; it
 *  unfolds the list of languages beneath it. */
export function LanguageChip() {
  const [open, setOpen] = useState(false)
  const now = LANGUAGES.find(l => l.code === lang()) ?? LANGUAGES[0]
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "100%" }}>
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
        aria-label={`${t("Language")}: ${now.name}`} className="geo-row"
        style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, padding: "0 12px", borderRadius: 999,
          background: T.surfaceHi, border: `1px solid ${T.line}`, color: T.text, cursor: "pointer" }}>
        <LineIcon name="translate" size={17} color={T.muted} />
        <FlagImage code={now.flag} style={{ ...flagStyle, width: 24, height: 16 }} />
        <span lang={now.code} style={{ fontSize: 13.5, fontWeight: 600 }}>{now.name}</span>
        <span aria-hidden style={{ display: "flex", transform: open ? "rotate(180deg)" : undefined }}><ChevronDownIcon size={15} color={T.muted} strokeWidth={1.8} /></span>
      </button>
      {open && <div style={{ width: "100%", maxWidth: 360, textAlign: "left" }}><LanguageList compact /></div>}
    </div>
  )
}

/** "Globalio auf Deutsch · Switch to English", once, when the browser's
 *  language chose for the player. Inline at the top of Today; never a popup. */
// Decided once per page load, so it stays put while the player moves between
// tabs this visit (and React's double render in development can't lose it).
let autoNote: boolean | null = null
function autoNoteShown(): boolean {
  if (autoNote === null) {
    autoNote = pickedAutomatically() && !languageNoteSeen()
    if (autoNote) markLanguageNoteSeen() // shown once: this visit, not the next
  }
  return autoNote
}

export function AutoLanguageNote() {
  const [show, setShow] = useState(autoNoteShown)
  if (!show) return null
  return (
    <div role="note" style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 6px 6px 12px", borderRadius: 12,
      background: T.surface, border: `1px solid ${tint(ACCENT.learn, 0.45)}` }}>
      <LineIcon name="translate" size={17} color={ink(ACCENT.learn)} />
      <span style={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.35, color: T.text }}>
        <strong style={{ fontWeight: 700 }}>{t("Globalio in your language")}</strong>
        <span aria-hidden style={{ color: T.dim }}> · </span>
        <button type="button" lang="en" onClick={() => chooseLanguage("en")}
          style={{ padding: 0, minHeight: 0, background: "transparent", border: "none", fontSize: 13, fontWeight: 600, color: ink(ACCENT.learn), textDecoration: "underline", cursor: "pointer" }}>
          Switch to English
        </button>
      </span>
      <button type="button" onClick={() => { autoNote = false; setShow(false) }} aria-label={t("Close")}
        style={{ width: 36, height: 36, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 999, background: "transparent", border: "none", color: T.muted, cursor: "pointer" }}>
        <LineIcon name="close" size={16} color={T.muted} />
      </button>
    </div>
  )
}

/** The honest note about the translation, with "Report a translation". Only
 *  shown in a translated language (English is the original). */
export function TranslationNote({ style }: { style?: CSSProperties }) {
  if (lang() === "en") return null
  const p = { margin: 0, fontSize: 12.5, lineHeight: 1.55, color: T.muted } as const
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, ...style }}>
      <p style={p}>
        <strong style={{ color: T.text, fontWeight: 600 }}>{t("This translation is new.")}</strong>{" "}
        {t("We translated it with care, with help from AI, and we keep checking it.")}{" "}
        {t("Some things don't carry over neatly between languages and cultures.")}{" "}
        {t("If anything reads oddly or looks wrong, in this language or in English, email us at {email} and we'll fix it.", { email: REPORT_EMAIL })}{" "}
        {t("We want every flag and fact to be right.")}
      </p>
      <p style={p}>{t("Some facts and games are still in English while we translate them.")}</p>
      <a href={reportHref()} className="geo-row"
        style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, padding: "0 14px", borderRadius: 999,
          background: T.surface, border: `1px solid ${T.line}`, color: T.text, textDecoration: "none", fontFamily: FONT.display, fontWeight: 700, fontSize: 13.5 }}>
        <LineIcon name="mail" size={15} color={T.muted} />
        {t("Report a translation")}
      </a>
    </div>
  )
}
