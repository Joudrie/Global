// The page scripts/pins/bake.mjs drives: one flag in, its pin's files out.
import { flagCanvas, makePinMaps } from "../../src/pins/make"
import { PinView } from "../../src/pins/view"

async function toImage(c: HTMLCanvasElement): Promise<HTMLImageElement> {
  const img = new Image()
  img.src = c.toDataURL("image/png")
  await img.decode()
  return img
}

/** The still picture: the pin turned a little, trimmed to what it covers. */
async function still(color: HTMLImageElement, surface: HTMLImageElement, shape: [number, number][], w: number, h: number): Promise<string> {
  const host = document.createElement("div")
  const box = 520
  const ar = w / h
  host.style.cssText = `position:fixed;left:0;top:0;width:${ar >= 1 ? box : Math.round(box * ar)}px;height:${ar >= 1 ? Math.round(box / ar) : box}px`
  document.body.appendChild(host)
  const v = new PinView(host, { still: true })
  try {
    v.setPin({ color, surface, shape, w, h })
    v.pose(0.08, -0.16)
    const src = v.renderer.domElement
    const c = document.createElement("canvas"); c.width = src.width; c.height = src.height
    const g = c.getContext("2d")!
    g.drawImage(src, 0, 0)
    const a = g.getImageData(0, 0, c.width, c.height).data
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (a[(y * c.width + x) * 4 + 3] > 4) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    }
    // the longer side 360px: sharp in a 120px tile at 3x
    const cw = x1 - x0 + 3, ch = y1 - y0 + 3, k = 360 / Math.max(cw, ch)
    const out = document.createElement("canvas"); out.width = Math.round(cw * k); out.height = Math.round(ch * k)
    const og = out.getContext("2d")!
    og.imageSmoothingQuality = "high"
    og.drawImage(c, x0 - 1, y0 - 1, cw, ch, 0, 0, out.width, out.height)
    return out.toDataURL("image/webp", 0.9)
  } finally { v.dispose(); host.remove() }
}

;(window as unknown as { bake: unknown }).bake = async (svg: string) => {
  const { c, pad } = await flagCanvas(svg)
  const m = makePinMaps(c, pad)
  const [color, surface] = await Promise.all([toImage(m.color), toImage(m.surface)])
  return {
    w: m.w, h: m.h, shape: m.shape,
    color: m.color.toDataURL("image/webp", 0.92),
    surface: m.surface.toDataURL("image/png"),
    thumb: await still(color, surface, m.shape, m.w, m.h),
  }
}
;(window as unknown as { ready: boolean }).ready = true
