// More sizes for a finished flag, drawn on a canvas: a die-cut sticker, an
// emoji, a phone and a desktop wallpaper, and a square post. Each one starts
// from the same finished SVG as the PNG download (composeFull), drawn at the
// size it's shown at so it stays crisp.
import { composeFull, backdropColour, FLAG_W } from "./flagStudio"
import type { Design } from "./flagStudio"

export type FormatId = "sticker" | "emoji" | "phone" | "desktop" | "post"

export interface FlagFormat { id: FormatId; name: string; w: number; h: number; file: string; note: string }

export const FLAG_FORMATS: FlagFormat[] = [
  { id: "sticker", name: "Sticker", w: 512, h: 512, file: "sticker",
    note: "512 × 512, die-cut: rounded corners and a thick white edge on a see-through background. The size WhatsApp and Telegram stickers use." },
  { id: "emoji", name: "Emoji", w: 128, h: 128, file: "emoji",
    note: "128 × 128 on a see-through background, for a custom emoji on Discord or Slack." },
  { id: "phone", name: "Phone wallpaper", w: 1170, h: 2532, file: "phone-wallpaper",
    note: "1170 × 2532, your flag in the middle of a backdrop in its darkest colour." },
  { id: "desktop", name: "Desktop wallpaper", w: 2560, h: 1440, file: "desktop-wallpaper",
    note: "2560 × 1440, your flag in the middle of a backdrop in its darkest colour." },
  { id: "post", name: "Post", w: 1080, h: 1080, file: "post",
    note: "1080 × 1080, square for Instagram and other feeds." },
]

const canvasOf = (w: number, h: number) => {
  const c = document.createElement("canvas")
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

function loadSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("flag image failed")) }
    img.src = url
  })
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + k, y)
  ctx.arcTo(x + w, y, x + w, y + h, k)
  ctx.arcTo(x + w, y + h, x, y + h, k)
  ctx.arcTo(x, y + h, x, y, k)
  ctx.arcTo(x, y, x + w, y, k)
  ctx.closePath()
}

/** The flag fitted into a bw × bh box, on its own canvas, its corners rounded
 *  by `round` (a share of its shorter side). The SVG is drawn at that size. */
async function fittedFlag(svg: string, h0: number, bw: number, bh: number, round: number): Promise<HTMLCanvasElement> {
  const k = Math.min(bw / FLAG_W, bh / h0)
  const w = Math.max(1, Math.round(FLAG_W * k)), h = Math.max(1, Math.round(h0 * k))
  const img = await loadSvg(svg.replace(/^<svg([^>]*?) width="[\d.]+" height="[\d.]+"/, `<svg$1 width="${w}" height="${h}"`))
  const c = canvasOf(w, h)
  const ctx = c.getContext("2d")!
  if (round > 0) { roundRect(ctx, 0, 0, w, h, Math.min(w, h) * round); ctx.clip() }
  ctx.drawImage(img, 0, 0, w, h)
  return c
}

/** A white die-cut edge: the flag's own silhouette grown by `edge` pixels
 *  (stamped round a circle), so it follows any shape, Nepal's too. */
function dieCut(flag: HTMLCanvasElement, edge: number): HTMLCanvasElement {
  const c = canvasOf(flag.width + 2 * edge, flag.height + 2 * edge)
  const ctx = c.getContext("2d")!
  const steps = 36
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2
    ctx.drawImage(flag, edge + Math.cos(a) * edge, edge + Math.sin(a) * edge)
  }
  ctx.drawImage(flag, edge, edge)
  ctx.globalCompositeOperation = "source-in"
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, c.width, c.height)
  return c
}

/** The flag in one of the formats above. `colours`: the flag's colours, most
 *  used first (the colour strip), for a wallpaper's backdrop. */
export async function renderFormat(baseText: string, design: Design, id: FormatId, colours: string[]): Promise<HTMLCanvasElement> {
  const f = FLAG_FORMATS.find(x => x.id === id) ?? FLAG_FORMATS[0]
  const { svg, h: h0 } = composeFull(baseText, design)
  const out = canvasOf(f.w, f.h)
  const ctx = out.getContext("2d")!
  const centre = (c: HTMLCanvasElement) => [(f.w - c.width) / 2, (f.h - c.height) / 2] as const

  if (id === "sticker" || id === "emoji") {
    const sticker = id === "sticker"
    const edge = sticker ? 16 : 0, room = sticker ? 30 : 4 // room: for the shadow, or a hairline margin
    const box = f.w - 2 * (edge + room)
    const flag = await fittedFlag(svg, h0, box, box, sticker ? 0.08 : 0.1)
    const [x, y] = centre(flag)
    if (sticker) {
      ctx.save()
      ctx.shadowColor = "rgba(0,0,0,0.3)"
      ctx.shadowBlur = 18
      ctx.shadowOffsetY = 6
      ctx.drawImage(dieCut(flag, edge), x - edge, y - edge)
      ctx.restore()
    }
    ctx.drawImage(flag, x, y)
    return out
  }

  // Wallpapers and posts: a backdrop in the flag's own deep colour.
  ctx.fillStyle = backdropColour(colours)
  ctx.fillRect(0, 0, f.w, f.h)
  const [bw, bh] = id === "phone" ? [f.w * 0.8, f.h * 0.45] : id === "desktop" ? [f.w * 0.5, f.h * 0.5] : [f.w * 0.78, f.h * 0.78]
  const flag = await fittedFlag(svg, h0, bw, bh, 0.03)
  const [x, y] = centre(flag)
  ctx.save()
  ctx.shadowColor = "rgba(0,0,0,0.38)"
  ctx.shadowBlur = flag.width * 0.05
  ctx.shadowOffsetY = flag.width * 0.018
  ctx.drawImage(flag, x, y)
  ctx.restore()
  return out
}
