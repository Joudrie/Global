import { useState, useRef, useEffect } from "react"
import type { ReactNode, CSSProperties } from "react"
import { createPortal } from "react-dom"
import { Compass, BookOpen } from "lucide-react"
import { T, ACCENT, tint, FONT } from "../ui/tokens"
import EarthLogo from "./EarthLogo"
import FlagImage from "./FlagImage"
import { GAME_COUNT } from "../ui/registry"
import { t, msg } from "../i18n"
import { LanguageChip } from "./LanguagePicker"
import { markOnboarded, noteWelcomeOpen } from "../utils/storage"
import { keepTabInside } from "../utils/focusTrap"
import { useBackToClose } from "../utils/backClose"

// Two visually-distinct "vanity" flags flank the Codex slide — the Estelada
// Blava (Catalan independence) and the Kanaka Maoli (Native Hawaiian) flag.
// Our self-hosted copies (what fp() resolves Estelada_blava.svg and
// Kanaka_Maoli_flag.svg to), written out so no flag table is pulled into the
// first-run path. scripts/bundle.test.mjs checks they match fp().
const ESTELADA = "/flags/wm/estelada-blava.svg"
const KANAKA = "/cf/cd525d0600b2308d.svg"

const FLANK: CSSProperties = {
  width: 36, height: 24, objectFit: "cover", borderRadius: 4,
  border: `1px solid ${tint(T.text, 0.18)}`, boxShadow: `0 5px 12px -7px ${tint(T.text, 0.55)}`,
}

type Slide = { center: ReactNode; left?: ReactNode; right?: ReactNode; title: string; body: string }

const SLIDES: Slide[] = [
  {
    center: <EarthLogo size={64} />,
    left: <FlagImage code="br" style={FLANK} />,
    right: <FlagImage code="vu" style={FLANK} />,
    title: msg("Welcome to Globalio"),
    body: msg("Learn every flag in the world through {n} quick games, and a flag codex that doubles as a real reference tool."),
  },
  {
    center: <Compass size={44} strokeWidth={1.5} color={ACCENT.codex} absoluteStrokeWidth />,
    title: msg("A new challenge daily"),
    body: msg("Daily quizzes and puzzles. Build a streak, beat your best, and share your score with one tap."),
  },
  {
    center: <BookOpen size={42} strokeWidth={1.5} color={ACCENT.codex} absoluteStrokeWidth />,
    left: <img src={ESTELADA} alt="" style={FLANK} />,
    right: <img src={KANAKA} alt="" style={FLANK} />,
    title: msg("Explore the Codex"),
    body: msg("Search 37,000+ flags — countries, historical states, regions, peoples and more. Tap any flag to learn its story."),
  },
]

// The welcome: a card in front of the page, over a dimmed backdrop, for a new
// visitor only (App.tsx → shouldWelcome() in utils/storage.ts; never over a
// link into a game, the Codex or a profile). Skip, the last step's button, a
// tap on the backdrop, Escape and the phone's Back all close it, and closing
// it sets the flag for good. No ads in it.
export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const last = i === SLIDES.length - 1
  const done = useRef(false)
  const close = useRef(() => {})
  close.current = () => { if (done.current) return; done.current = true; markOnboarded(); onDone() }
  const finish = () => close.current()
  const next = () => { if (last) finish(); else setI(i + 1) }
  const prev = () => setI(p => Math.max(0, p - 1))
  const s = SLIDES[i]
  const dialog = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useBackToClose(finish) // the phone's Back closes it, not the page

  // Open: remembered for this tab (a reload in a new language opens it again),
  // the focus inside it, the keyboard kept there, the page behind held still.
  // Closed: the focus goes back where it was.
  useEffect(() => {
    noteWelcomeOpen()
    const back = document.activeElement as HTMLElement | null
    heading.current?.focus()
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

  // Swipe to advance / go back — threshold-based so taps on Skip/Next still
  // register. Swipe left = next, swipe right = previous.
  const touchX = useRef<number | null>(null)
  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current == null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) < 45) return
    if (dx < 0) next(); else prev()
  }

  return createPortal(
    <div className="onb-layer">
      <style>{ONB_CSS}</style>
      <div className="onb-scrim" onClick={finish} aria-hidden="true" />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="onb-title" aria-describedby="onb-body"
        className="onb-card" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button type="button" onClick={finish}
          style={{ position: "absolute", top: 4, right: 4, minHeight: 44, padding: "0 12px", background: "transparent", border: "none", color: T.muted, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          {t("Skip")}
        </button>

        <div key={i} className="onb-slide" style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, minHeight: 64, marginTop: 24, marginBottom: 12 }}>
            {s.left && <div style={{ transform: "rotate(-8deg)" }}>{s.left}</div>}
            <div style={{ lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.center}</div>
            {s.right && <div style={{ transform: "rotate(8deg)" }}>{s.right}</div>}
          </div>
          <h2 id="onb-title" ref={heading} tabIndex={-1} className="geo-display"
            style={{ color: T.text, fontWeight: 800, fontSize: 20, margin: 0, marginBottom: 8, fontFamily: FONT.display, outline: "none" }}>{t(s.title)}</h2>
          <p id="onb-body" style={{ color: T.muted, fontSize: 14, lineHeight: 1.55, margin: 0, marginBottom: 16, maxWidth: 360 }}>{t(s.body, { n: GAME_COUNT })}</p>
        </div>

        {/* progress dots */}
        <div aria-hidden="true" style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {SLIDES.map((_, k) => (
            <span key={k} style={{ width: k === i ? 20 : 8, height: 8, borderRadius: 999,
              background: k === i ? ACCENT.codex : tint(T.muted, 0.4) }} />
          ))}
        </div>

        <button type="button" onClick={next}
          style={{ width: "100%", maxWidth: 360, minHeight: 44, padding: 12, borderRadius: 12, border: "none", cursor: "pointer",
            background: ACCENT.codex, color: T.onAccent, fontWeight: 800, fontSize: 15 }}>
          {last ? t("Start playing") : t("Next")}
        </button>

        {/* The language, findable without reading a word: the "A文" sign and
            each language in itself with its flag (./LanguagePicker.tsx). */}
        <div style={{ marginTop: 12, width: "100%" }}><LanguageChip /></div>
      </div>
    </div>,
    document.body,
  )
}

// Centred on every screen size; the card scrolls inside itself when the
// language list is open on a short phone. Motion only where it's welcome.
const ONB_CSS = `
.onb-layer { position: fixed; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 16px; }
.onb-scrim { position: absolute; inset: 0; background: ${tint(T.text, 0.45)}; }
.onb-card { position: relative; width: 100%; max-width: 400px; max-height: calc(100% - 16px); overflow-y: auto; overscroll-behavior: contain;
  padding: 16px; border-radius: 16px; background: ${T.surface}; border: 1px solid ${T.line};
  box-shadow: 0 16px 40px -16px ${tint(T.text, 0.6)};
  display: flex; flex-direction: column; align-items: center; text-align: center; touch-action: pan-y; }
@media (prefers-reduced-motion: no-preference) {
  .onb-scrim { animation: onbFade .2s ease both; }
  .onb-card { animation: onbIn .22s ease both; }
  .onb-slide { animation: onbSlide .28s ease; }
}
@keyframes onbFade { from { opacity: 0 } to { opacity: 1 } }
@keyframes onbIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes onbSlide { from { opacity: 0; transform: translateX(12px) } to { opacity: 1; transform: translateX(0) } }
`
