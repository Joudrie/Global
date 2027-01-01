// Putting the card together in the browser: the banner (a preset, or a
// country's flag under the same light tan wash as on the profile), the
// picture (a flag file or a drawn design) and the pinned badges' icons, then
// share or save the PNG. Loaded when "Save my card" is pressed.
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { LineIcon } from "../components/icons"
import { flagSources } from "../components/FlagImage"
import { achievementById } from "../data/achievements"
import { T } from "../ui/tokens"
import { t } from "../i18n"
import { FLAG_WASH, bannerFlag, bannerSvg } from "./banners"
import { renderProfileCard, canvasPng, shareOrSave, sizedSvg, svgUri } from "./card"
import type { CardData } from "./card"

export type CardPicture = { kind: "flag"; code: string } | { kind: "design"; design: string | Record<string, unknown> } | { kind: "image"; url: string } | null

/** A LineIcon as standalone SVG text (drawn once, off screen). */
function iconSvg(name: string, color: string): string {
  const div = document.createElement("div")
  const root = createRoot(div)
  flushSync(() => root.render(<LineIcon name={name} size={52} color={color} />))
  const html = div.innerHTML
  root.unmount()
  return /xmlns=/.test(html) ? html : html.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')
}

/** A flag as an image the canvas can draw: our own SVG, sized, or a PNG copy. */
async function flagPicture(code: string): Promise<string | null> {
  const [own, png] = flagSources(code)
  try {
    const res = await fetch(own)
    const text = res.ok ? await res.text() : ""
    if (text.includes("<svg")) {
      const vb = text.match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number)
      const ratio = vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0 ? vb[2] / vb[3] : 1.5
      return svgUri(sizedSvg(text, 600, Math.round(600 / ratio)))
    }
  } catch { /* try the copy */ }
  return png ?? null
}

/** Any other Codex flag's picture, as a data address the canvas can draw without
 *  being tainted (an SVG sized, anything else read whole), or null. */
async function imagePicture(url: string): Promise<string | null> {
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const blob = await res.blob()
    if (blob.type.includes("svg")) {
      const text = await blob.text()
      const vb = text.match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number)
      const ratio = vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0 ? vb[2] / vb[3] : 1.5
      return svgUri(sizedSvg(text, 600, Math.round(600 / ratio)))
    }
    return await new Promise<string | null>(done => {
      const r = new FileReader()
      r.onload = () => done(typeof r.result === "string" ? r.result : null)
      r.onerror = () => done(null)
      r.readAsDataURL(blob)
    })
  } catch { return null }
}

async function pictureSrc(p: CardPicture): Promise<string | null> {
  if (!p) return null
  if (p.kind === "flag") return flagPicture(p.code)
  if (p.kind === "image") return imagePicture(p.url)
  try { return await (await import("./designs")).designImage(p.design) } catch { return null }
}

/** Make the card and share or download it. */
export async function saveProfileCard(data: CardData, banner: string, picture: CardPicture, filename: string) {
  const pins = data.pinned.map(id => achievementById(id)).filter(a => !!a).map(a => svgUri(iconSvg(a!.icon, T.gold)))
  const flag = bannerFlag(banner)
  const [bannerSrc, pictureUri] = await Promise.all([flag ? flagPicture(flag) : svgUri(bannerSvg(banner)), pictureSrc(picture)])
  const canvas = await renderProfileCard(data, { banner: bannerSrc, bannerWash: flag ? FLAG_WASH : null, picture: pictureUri, pins })
  const blob = await canvasPng(canvas)
  return shareOrSave(blob, filename, t("{name} on Globalio", { name: data.name }))
}

export const cardFileName = (name: string) =>
  `globalio-${(name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "profile").slice(0, 40)}.png`
