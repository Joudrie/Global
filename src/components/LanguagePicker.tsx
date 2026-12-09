import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from "react"
import type { ComponentType, CSSProperties } from "react"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { LineIcon, CheckIcon, ChevronDownIcon } from "./icons"
import FlagImage from "./FlagImage"
import { LANGUAGES, chooseLanguage, lang, languageChosen, languageFlag, languageNoteSeen, languageOffered, languageSheetOpened, markLanguageNoteSeen, markLanguageOffered, markLanguageSheetOpened, pickedAutomatically, pickerLanguages, punct, t } from "../i18n"
import type { Language } from "../i18n"
import { languageNudge, shownFlag } from "../i18n/hint"
import { reportHref, REPORT_EMAIL } from "../i18n/report"

/* The language picker and the notes around it (src/i18n). Made to be found
   by someone who reads no English: the universal "A文" sign, and every
   language written in itself beside its flag ("Deutsch" with Germany's flag,
   or Austria's for a browser set to de-AT: languageFlag(); "Español" with
   Mexico's for an English browser in Mexico City's time zone: shownFlag()).
   Choosing one saves it and reloads the page in that language. A hidden
   language (still being translated: languages.ts → hidden) is never listed,
   unless a ?lang= link has put the player in it: then it shows as the
   language in use, with the others below it as the way back.
   - LanguageButton: "A文" and the current flag in the top bar of every main
     tab; it opens the language sheet, the rows in a sheet. A dot on it
     nudges a player whose device suggests another language (../i18n/hint.ts)
     until they first open the sheet.
   - LanguageList: the rows, at the top of Settings and in the sheet.
   - LanguageChip: a compact button that unfolds the same rows (Onboarding).
   - AutoLanguageNote: "Globalio auf Deutsch · Switch to English", once, on
     Today, when the browser's language picked German.
   - LanguageOffer: "Globalio gibt es auch auf Deutsch · Wechseln", once, on
     Today, naming the language the dot nudges towards; it opens the sheet.
   - TranslationNote: the honest note and "Report a translation". */

const flagStyle: CSSProperties = { width: 30, height: 20, objectFit: "cover", borderRadius: 3, border: `1px solid ${T.line}`, flexShrink: 0, display: "block" }

/** The small spinner on a row or button while the page reloads in a new language. */
const WAIT_CSS = `@media (prefers-reduced-motion: no-preference){.lang-wait{animation:langWait .8s linear infinite}}@keyframes langWait{to{transform:rotate(360deg)}}`
const Wait = ({ size = 16 }: { size?: number }) => (
  <span aria-hidden className="lang-wait" style={{ width: size, height: size, flexShrink: 0, borderRadius: 999, border: `2px solid ${T.line}`, borderTopColor: ink(ACCENT.learn) }} />
)

/** "Language", with the English word too when the app isn't in English
 *  ("Sprache · Language"), for whoever needs to switch back. */
function languageWord(): string {
  const word = t("Language")
  return word === "Language" ? word : `${word} · Language`
}

/** Every offered language, each in its own name with its flag; the current
 *  one checked (a hidden one too, once a link has chosen it). `onChosen` runs
 *  when the player picks the language already in use (any other reloads the
 *  page). */
export function LanguageList({ compact = false, onChosen }: { compact?: boolean; onChosen?: () => void }) {
  const [switching, setSwitching] = useState<string | null>(null)
  const now = lang()
  return (
    <ul role="list" style={{ listStyle: "none", margin: 0, padding: 0, borderRadius: 14, overflow: "hidden", background: T.surface, border: `1px solid ${T.line}` }}>
      {pickerLanguages(now).map((l, i) => {
        const on = l.code === now
        const busy = switching === l.code
        return (
          <li key={l.code} style={{ borderTop: i ? `1px solid ${T.line}` : "none" }}>
            <button type="button" lang={l.code} aria-pressed={on} aria-busy={busy || undefined} disabled={!!switching}
              onClick={() => { if (on) { chooseLanguage(l.code); onChosen?.(); return } setSwitching(l.code); chooseLanguage(l.code) }}
              className="geo-row"
              style={{ width: "100%", minHeight: compact ? 48 : 52, display: "flex", alignItems: "center", gap: 12, padding: "0 14px",
                background: on ? tint(ACCENT.learn, 0.08) : "transparent", border: "none", color: T.text, textAlign: "left",
                cursor: switching ? "wait" : "pointer", opacity: switching && !busy ? 0.55 : 1 }}>
              <FlagImage code={shownFlag(l.code)} style={flagStyle} />
              <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: on ? 700 : 600 }}>{l.name}</span>
              {busy ? <Wait /> : on && <CheckIcon size={18} color={ink(ACCENT.learn)} strokeWidth={2} aria-hidden />}
            </button>
          </li>
        )
      })}
      <style>{WAIT_CSS}</style>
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

/* The language sheet is the app's own (Explore's, in ./ExploreParts.tsx: the
   focus stays inside it, Back and Escape close it, the page behind stays put;
   no ads). The top bar's button shows it, and the note on Today opens it
   through openLanguageSheet(). Its chunk loads at the first touch anywhere on
   the main tabs (preloadLanguageSheet, from MainTabs) or when the button is
   hovered or focused, so a tap rarely waits; if it does, the button spins. If
   the chunk can't load, `onFail` runs (MainTabs opens Settings, which has the
   same rows). */
type SheetProps = { onClose: () => void; onFail: () => void }
const loadSheet = () => import("./ExploreParts")
export const preloadLanguageSheet = () => { loadSheet().catch(() => { /* tried again when opened */ }) }
const LanguageSheet = lazy<ComponentType<SheetProps>>(() => loadSheet().then(m => ({
  default: ({ onClose }: SheetProps) => (
    <m.Sheet onClose={onClose} title={
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <LineIcon name="translate" size={20} color={T.muted} />
        <span>{languageWord()}</span>
      </span>
    }>
      <LanguageList compact onChosen={onClose} />
    </m.Sheet>
  ),
}), () => ({ default: SheetFailed })))
function SheetFailed({ onClose, onFail }: SheetProps) {
  useEffect(() => { onClose(); onFail() }, [onClose, onFail])
  return null
}
/** Shown by Suspense while the sheet's chunk loads: it sets the button spinning. */
function Pending({ on }: { on: (busy: boolean) => void }) {
  useEffect(() => { on(true); return () => on(false) }, [on])
  return null
}

// Whether the sheet is open: the button renders it, the note on Today opens it too.
let sheetOpen = false
let openedThisVisit = false // the dot stays gone even where storage fails
const sheetListeners = new Set<() => void>()
const setSheet = (open: boolean) => { sheetOpen = open; sheetListeners.forEach(f => f()) }
const watchSheet = (f: () => void) => { sheetListeners.add(f); return () => { sheetListeners.delete(f) } }
/** Open the language sheet (the note on Today); its button's dot goes for good. */
export function openLanguageSheet() {
  openedThisVisit = true
  markLanguageSheetOpened()
  setSheet(true)
}
const closeSheet = () => setSheet(false)

/** The top bar's language button: "A文" and the current language's flag (the
 *  player's region's), labelled in their language and in English ("Sprache ·
 *  Language"). It opens the sheet with every language. A static dot marks it
 *  while the device suggests a language that isn't in use (the browser's
 *  languages or the time zone: ../i18n/hint.ts), until the sheet is first
 *  opened or a language chosen. */
/** `compact` (beside the side menu's ☰, test site only: src/features.ts):
 *  the flag alone in a round 44px button, without the "A文" sign. */
export function LanguageButton({ onFail, compact = false }: { onFail: () => void; compact?: boolean }) {
  const open = useSyncExternalStore(watchSheet, () => sheetOpen, () => false)
  const [pending, setPending] = useState(false)
  const now = LANGUAGES.find(l => l.code === lang()) ?? LANGUAGES[0]
  const dot = !!languageNudge() && !languageChosen() && !openedThisVisit && !languageSheetOpened()
  return (
    <>
      <button type="button" onClick={openLanguageSheet} onPointerEnter={preloadLanguageSheet} onFocus={preloadLanguageSheet}
        aria-label={languageWord()} aria-haspopup="dialog" aria-expanded={open} aria-busy={pending || undefined} className="geo-tap"
        style={{ position: "relative", height: 44, flexShrink: 0, display: "flex", alignItems: "center", gap: 5, padding: "0 9px", borderRadius: 999,
          ...(compact ? { width: 44, padding: 0, justifyContent: "center" } : null),
          background: T.surface, border: `1px solid ${open ? tint(ACCENT.learn, 0.6) : T.line}`, cursor: pending ? "wait" : "pointer" }}>
        {!compact && <LineIcon name="translate" size={16} color={T.muted} />}
        <span style={{ width: 21, height: 14, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {pending ? <Wait size={14} /> : <FlagImage code={languageFlag(now.code)} style={{ ...flagStyle, width: 21, height: 14, borderRadius: 2 }} />}
        </span>
        {/* The nudge: still, never animated, like the friend-request count on the profile button */}
        {dot && <span aria-hidden style={{ position: "absolute", top: -2, right: -2, width: 12, height: 12, borderRadius: 999, background: T.warm, border: `2px solid ${T.bg}` }} />}
      </button>
      {pending && <style>{WAIT_CSS}</style>}
      {open && (
        <Suspense fallback={<Pending on={setPending} />}>
          <LanguageSheet onClose={closeSheet} onFail={onFail} />
        </Suspense>
      )}
    </>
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
        aria-label={`${t("Language")}${punct(":")} ${now.name}`} className="geo-row"
        style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, padding: "0 12px", borderRadius: 999,
          background: T.surfaceHi, border: `1px solid ${T.line}`, color: T.text, cursor: "pointer" }}>
        <LineIcon name="translate" size={17} color={T.muted} />
        <FlagImage code={languageFlag(now.code)} style={{ ...flagStyle, width: 24, height: 16 }} />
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

/** "Globalio gibt es auch auf Deutsch · Wechseln": once, at the top of Today,
 *  naming the language the language button's dot nudges towards (a browser
 *  that lists it after English, or a time zone where it's spoken), written in
 *  that language, with its flag. "Wechseln" opens the language sheet. Never
 *  when the player chose a language, and not on the visit the "Switch to
 *  English" note above shows. Inline; never a popup. */
// Decided once per page load, like the note above.
let offer: Language | null | undefined
function offerShown(): Language | null {
  if (offer === undefined) {
    const l = autoNoteShown() ? null : languageNudge()
    offer = l?.offer && !languageOffered(l.code) ? l : null
    if (offer) markLanguageOffered(offer.code) // shown once: this visit, not the next
  }
  return offer
}

export function LanguageOffer() {
  const [l, setL] = useState(offerShown)
  if (!l?.offer) return null
  const [text, action] = l.offer
  return (
    <div role="note" lang={l.code} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 6px 6px 12px", borderRadius: 12,
      background: T.surface, border: `1px solid ${tint(ACCENT.learn, 0.45)}` }}>
      <FlagImage code={shownFlag(l.code)} style={{ ...flagStyle, width: 24, height: 16 }} />
      <span style={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.35, color: T.text }}>
        <strong style={{ fontWeight: 700 }}>{text}</strong>
        <span aria-hidden style={{ color: T.dim }}> · </span>
        <button type="button" onClick={openLanguageSheet} onPointerEnter={preloadLanguageSheet} aria-haspopup="dialog"
          style={{ padding: 0, minHeight: 0, background: "transparent", border: "none", fontSize: 13, fontWeight: 600, color: ink(ACCENT.learn), textDecoration: "underline", cursor: "pointer" }}>
          {action}
        </button>
      </span>
      <button type="button" lang={lang()} onClick={() => { offer = null; setL(null) }} aria-label={t("Close")}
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
