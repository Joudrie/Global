// The nation card: one 1200×630 image (the size social sites preview) with
// the flag, the nation's name and its motto, for sharing a made-up country.
// A rolled nation (src/utils/nationRoll.ts) adds a fact file under the motto
// (capital, people, anthem) and what the colours mean under the flag.
import { T } from "../ui/tokens"
import { composeFull, FLAG_W } from "./flagStudio"
import type { Design } from "./flagStudio"
import { t, msg } from "../i18n"

export const CARD_W = 1200
export const CARD_H = 630

function loadImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("flag image failed")) }
    img.src = url
  })
}

// Break text into at most `max` lines that fit `width`, shrinking the last one with an ellipsis.
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ""
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width <= width || !line) line = next
    else { lines.push(line); line = w }
  }
  if (line) lines.push(line)
  if (lines.length > max) {
    const kept = lines.slice(0, max)
    let last = kept[max - 1]
    while (last && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1)
    kept[max - 1] = `${last.trimEnd()}…`
    return kept
  }
  return lines
}

// Wrapped as evenly as it goes: the narrowest width that still takes the same
// number of lines, so a caption never ends on one lonely word.
function balanced(ctx: CanvasRenderingContext2D, text: string, width: number, max: number): string[] {
  let best = wrap(ctx, text, width, max)
  if (best.length < 2 || best[best.length - 1].endsWith("…")) return best
  for (let w = width - 8; w > width / 2; w -= 8) {
    const lines = wrap(ctx, text, w, max)
    if (lines.length !== best.length || lines[lines.length - 1].endsWith("…")) break
    best = lines
  }
  return best
}

// One line that fits `width`, cut short with an ellipsis when it doesn't.
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text
  let t = text
  while (t && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}

/** `credit`: who made artwork on the flag that needs crediting (a coat of
 *  arms from Wikimedia Commons), set in small type under the studio's line. */
export async function nationCard(baseText: string, design: Design, credit = ""): Promise<HTMLCanvasElement> {
  const display = "'Playfair Display', Georgia, serif"
  const body = "Inter, system-ui, sans-serif"
  try { await Promise.all([document.fonts.load(`700 60px ${display}`), document.fonts.load(`500 22px ${body}`)]) } catch { /* fall back to system fonts */ }

  const canvas = document.createElement("canvas")
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext("2d")!

  // Parchment with a faint drafting-table grid, like the studio.
  ctx.fillStyle = T.bg
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  ctx.strokeStyle = "rgba(31,58,60,0.06)"
  ctx.lineWidth = 1
  for (let x = 0; x <= CARD_W; x += 30) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, CARD_H); ctx.stroke() }
  for (let y = 0; y <= CARD_H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(CARD_W, y + 0.5); ctx.stroke() }

  const nation = design.nation
  const facts = ([[t("Capital"), nation?.capital], [t("People"), nation?.demonym], [t("Anthem"), nation?.anthem]] as const)
    .flatMap(([label, v]) => (v?.trim() ? [[label, v.trim()] as const] : []))
  const meaning = nation?.colours?.trim() ?? ""

  // The flag, fitted into the left half with a soft shadow that follows its
  // own outline (Nepal's pennants, a flag with transparent corners). With a
  // colours line, the flag moves up and the line sits under it, centred.
  const { svg, h } = composeFull(baseText, design)
  const img = await loadImage(svg)
  const boxW = 560, boxX = 70
  ctx.font = `500 21px ${body}`
  const caption = meaning ? balanced(ctx, meaning, boxW, 3) : []
  const capH = caption.length ? 44 + caption.length * 30 : 0
  const boxH = 420 - capH
  const scale = Math.min(boxW / FLAG_W, boxH / h)
  const fw = FLAG_W * scale, fh = h * scale
  const top = (CARD_H - (fh + capH)) / 2
  const fx = boxX + (boxW - fw) / 2, fy = top
  ctx.save()
  ctx.shadowColor = "rgba(31,58,60,0.35)"
  ctx.shadowBlur = 30
  ctx.shadowOffsetY = 12
  ctx.drawImage(img, fx, fy, fw, fh)
  ctx.restore()
  if (caption.length) {
    ctx.fillStyle = T.muted
    ctx.textAlign = "center"
    caption.forEach((l, i) => ctx.fillText(l, boxX + boxW / 2, fy + fh + 44 + 21 + i * 30))
    ctx.textAlign = "left"
  }

  // Name, motto, facts and credit on the right.
  const tx = 690, tw = CARD_W - tx - 70

  // With a credit underneath, the studio's line moves up to make room.
  ctx.font = `500 14px ${body}`
  const credits = credit ? wrap(ctx, credit, tw, 4) : []
  const lift = credits.length ? 22 + credits.length * 18 : 0

  // "Kingdom of Valoria": the eyebrow says the kingdom, the name is Valoria.
  const raw = design.name.trim() || t("My flag")
  const styled = raw.match(STYLED)
  const eyebrow = t((styled && EYEBROW[styled[1].toLowerCase()]) || NATION_OF)
  const name = styled ? styled[2] : raw
  let size = 64
  let lines: string[] = []
  for (; size >= 40; size -= 4) {
    ctx.font = `700 ${size}px ${display}`
    lines = wrap(ctx, name, tw, 3)
    if (lines.length <= 2 || size === 40) break
  }
  const motto = design.motto?.trim()
  ctx.font = `500 26px ${display}`
  const mottoLines = motto ? wrap(ctx, t("“{motto}”", { motto }), tw, 2) : []

  // Without facts the words start where they always have. With them, the
  // block is centred in the room above the studio's line.
  const FACT_ROW = 38
  const blockH = 22 + lines.length * size * 1.08 + (mottoLines.length ? 26 + mottoLines.length * 36 : 0) + (facts.length ? 26 + facts.length * FACT_ROW : 0)
  const room = CARD_H - 104 - lift - 36
  let y = facts.length ? Math.max(84, Math.round(48 + (room - 48 - blockH) / 2)) : 190
  ctx.fillStyle = T.muted
  ctx.font = `600 18px ${body}`
  ctx.textBaseline = "alphabetic"
  ctx.fillText(eyebrow.split("").join(String.fromCharCode(8202)), tx, y)

  ctx.font = `700 ${size}px ${display}`
  ctx.fillStyle = T.text
  y += 22
  for (const l of lines) { y += size * 1.08; ctx.fillText(l, tx, y) }

  if (mottoLines.length) {
    ctx.font = `500 26px ${display}`
    ctx.fillStyle = T.muted
    y += 26
    for (const l of mottoLines) { y += 36; ctx.fillText(l, tx, y) }
  }

  // A fact file under a hairline: small capitals, and the fact beside them on one baseline.
  if (facts.length) {
    y += 24
    ctx.fillStyle = T.line
    ctx.fillRect(tx, y, tw, 1)
    y -= 4
    const labelW = 112
    for (const [label, v] of facts) {
      y += FACT_ROW
      ctx.font = `700 13px ${body}`
      ctx.fillStyle = T.muted
      ctx.fillText(label.toUpperCase().split("").join(String.fromCharCode(8202)), tx, y)
      ctx.font = `500 22px ${body}`
      ctx.fillStyle = T.text
      ctx.fillText(fit(ctx, v, tw - labelW), tx + labelW, y)
    }
  }

  ctx.fillStyle = T.chartreuse
  ctx.fillRect(tx, CARD_H - 104 - lift, 48, 3)
  ctx.fillStyle = T.muted
  ctx.font = `500 20px ${body}`
  ctx.fillText(t("Made in Flag Studio · globalio.app"), tx, CARD_H - 70 - lift)
  ctx.font = `500 14px ${body}`
  credits.forEach((l, i) => ctx.fillText(l, tx, CARD_H - 70 - lift + 30 + i * 18))
  return canvas
}

// A styled name: "Republic of Valoria", "United Provinces of Ostheim".
const STYLED = /^(Republic|Kingdom|Federation|Free State|Principality|Commonwealth|United Provinces|Grand Duchy|Confederation|Empire|Union|Duchy|Sultanate|Emirate|Dominion) of (.+)$/i
// The eyebrow over a styled name, one whole line per style so each language can word it.
const EYEBROW: Record<string, string> = {
  "republic": msg("THE REPUBLIC OF"), "kingdom": msg("THE KINGDOM OF"), "federation": msg("THE FEDERATION OF"),
  "free state": msg("THE FREE STATE OF"), "principality": msg("THE PRINCIPALITY OF"), "commonwealth": msg("THE COMMONWEALTH OF"),
  "united provinces": msg("THE UNITED PROVINCES OF"), "grand duchy": msg("THE GRAND DUCHY OF"), "confederation": msg("THE CONFEDERATION OF"),
  "empire": msg("THE EMPIRE OF"), "union": msg("THE UNION OF"), "duchy": msg("THE DUCHY OF"), "sultanate": msg("THE SULTANATE OF"),
  "emirate": msg("THE EMIRATE OF"), "dominion": msg("THE DOMINION OF"),
}
const NATION_OF = msg("THE NATION OF")

export const canvasBlob = (c: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => c.toBlob(b => (b ? resolve(b) : reject(new Error("card failed"))), "image/png"))
