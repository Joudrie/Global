// Flag Studio's twin finder: the real country flag a design looks most like
// ("Looks 92% like Chad"), for the Design check's "Be distinctive" rule.
//
// Off the critical path: nothing happens until the Design check scrolls into
// view; the countries' fingerprints (src/utils/flagTwins.ts) load with
// import() the first time; and the design is drawn small and compared only
// once edits pause for a moment.
import { useEffect, useRef, useState } from "react"
import type { RefObject } from "react"
import FlagImage from "./FlagImage"
import { T, tint } from "../ui/tokens"
import { FLAGS } from "../data/flags"
import { composeFull, ensureEmblems } from "../utils/flagStudio"
import type { Design } from "../utils/flagStudio"
import { untouchedCountry, flagWord } from "../utils/designCheck"
import { t } from "../i18n"
import { countryName } from "../i18n/places"
import { twinVerdict, TWIN_RELATED } from "../utils/flagFingerprint"
import type { Twin } from "../utils/flagTwins"

type TwinsModule = typeof import("../utils/flagTwins")
let twinsModule: Promise<TwinsModule> | null = null
const loadTwins = () => (twinsModule ??= import("../utils/flagTwins").catch(e => { twinsModule = null; throw e }))

const NAMES = new Map(FLAGS.map(f => [f.code, f.name]))
/** A country's name, in the language in use. */
const nameOf = (code: string) => countryName(code, NAMES.get(code) ?? code)
/** A country's flag as a {flag} placeholder fills it ("Chad's flag"; in German the name alone). */
const flagOf = (code: string) => flagWord({ code, name: NAMES.get(code) ?? code })

// "load": the fingerprints didn't arrive. A browser keeps a failed import()
// failed until the page reloads, so there's no point offering to try again.
// "draw": this design couldn't be drawn small; the next edit tries again.
export type TwinState =
  | { status: "waiting" }
  | { status: "ready"; twins: Twin[]; own: string | null }
  | { status: "failed"; why: "load" | "draw" }

const SETTLE_MS = 300

/** Draw a finished flag SVG at w × h (stretched, like the real flags were) and read its pixels. */
function rasterize(svg: string, w: number, h: number): Promise<Uint8ClampedArray> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    const img = new Image()
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        if (!ctx) throw new Error("no canvas")
        ctx.drawImage(img, 0, 0, w, h)
        resolve(ctx.getImageData(0, 0, w, h).data)
      } catch (e) { reject(e) } finally { URL.revokeObjectURL(url) }
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("draw")) }
    img.src = url
  })
}

/** The design's closest real flags, worked out while `ref` is on screen. An
 *  untouched template leaves its own country out: Romania finds Chad. */
export function useFlagTwins(design: Design, baseText: string | null): { ref: RefObject<HTMLDivElement | null>; state: TwinState } {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [state, setState] = useState<TwinState>({ status: "waiting" })

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") { setVisible(true); return }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "160px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // What the last result was worked out from: scrolling away and back doesn't redo it.
  const doneFor = useRef<unknown[] | null>(null)
  useEffect(() => {
    if (!visible || !baseText) return
    const key = [baseText, design.base, design.parts, design.overlays, design.ratio]
    if (doneFor.current?.every((v, i) => v === key[i])) return
    let live = true
    const timer = window.setTimeout(async () => {
      let twins: TwinsModule
      try {
        [twins] = await Promise.all([loadTwins(), ensureEmblems(design)])
      } catch {
        if (live) setState({ status: "failed", why: "load" })
        return
      }
      try {
        if (!live) return
        const px = await rasterize(composeFull(baseText, design).svg, twins.RASTER_W, twins.RASTER_H)
        if (!live) return
        const own = untouchedCountry(design)
        const found = twins.findTwins(twins.fingerprintFromPixels(px, twins.RASTER_W, twins.RASTER_H), 3, own ? [own] : [])
        doneFor.current = key
        setState({ status: "ready", twins: found, own })
      } catch {
        if (live) setState({ status: "failed", why: "draw" })
      }
    }, SETTLE_MS)
    return () => { live = false; window.clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, baseText, design.base, design.parts, design.overlays, design.ratio])

  return { ref, state }
}

/** The Design check's fifth rule, from the twin finder's result. `hint`: not known yet, not scored. */
export function distinctiveCheck(state: TwinState): { ok: boolean; warn?: boolean; hint?: boolean; text: string } {
  const top = state.status === "ready" ? state.twins[0] : undefined
  if (!top) return { ok: false, hint: true, text: t("Be distinctive, or related on purpose") }
  const verdict = twinVerdict(top.score)
  return verdict === "copy"
    ? { ok: false, warn: true, text: t("Very close to {flag}. Try changing a colour or adding a symbol", { flag: flagOf(top.code) }) }
    : verdict === "related"
      ? { ok: true, text: t("Related to {flag}, without copying it", { flag: flagOf(top.code) }) }
      : { ok: true, text: t("Distinctive: no country flag looks like it") }
}

/** The closest real flag, its score and up to two runners-up. */
export function TwinCard({ state, innerRef }: { state: TwinState; innerRef: RefObject<HTMLDivElement | null> }) {
  const [top, ...rest] = state.status === "ready" ? state.twins : []
  return (
    <div ref={innerRef} className="fs-twin">
      <style>{CSS}</style>
      {top ? (
        <>
          <FlagImage code={top.code} className={`fs-twin-flag${top.mirrored ? " mirrored" : ""}`} />
          <div className="fs-twin-text" aria-live="polite">
            <b>{top.score >= TWIN_RELATED ? t("Looks {score}% like {country}", { score: top.score, country: nameOf(top.code) }) : t("Closest real flag: {country}, {score}%", { country: nameOf(top.code), score: top.score })}</b>
            {top.mirrored && <span>{t("Mirrored: {flag} seen from the back", { flag: flagOf(top.code) })}</span>}
            {state.status === "ready" && state.own && <span>{t("This is {flag}, so it's left out", { flag: flagOf(state.own) })}</span>}
            {rest.length > 0 && <span>{t("Also {list}", { list: rest.map(x => t("{country} {score}%", { country: nameOf(x.code), score: x.score })).join(" · ") })}</span>}
          </div>
        </>
      ) : state.status === "failed" ? (
        <span className="fs-twin-text" role="status">
          <span>{state.why === "load"
            ? t("The lookalike check didn't load. Reload the page to try again; your flag is saved.")
            : t("This flag couldn't be checked for lookalikes. Change something to try again.")}</span>
        </span>
      ) : (
        <>
          <span className="fs-twin-flag fs-twin-wait" aria-hidden="true" />
          <span className="fs-twin-text" role="status"><span>{t("Checking lookalikes…")}</span></span>
        </>
      )}
    </div>
  )
}

const CSS = `
.fs-twin { display: flex; align-items: flex-start; gap: 12px; min-height: 48px; padding-bottom: 8px; border-bottom: 1px solid ${T.line}; }
.fs-twin-flag { flex: none; height: 36px; width: auto; max-width: 72px; min-width: 36px; border-radius: 4px; box-shadow: 0 0 0 1px ${tint(T.text, 0.12)}; display: block; }
.fs-twin-flag.mirrored { transform: scaleX(-1); }
.fs-twin-wait { width: 54px; background: ${tint(T.text, 0.08)}; }
.fs-twin-text { flex: 1; min-width: 0; display: grid; gap: 2px; line-height: 1.35; }
.fs-twin-text b { font-size: 15px; font-weight: 700; color: ${T.text}; }
.fs-twin-text span { font-size: 12px; color: ${T.muted}; }
`
