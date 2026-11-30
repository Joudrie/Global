// The one shipped look: "Modern Cartographer".

interface Palette {
  void: string; bg: string; surface: string; surfaceHi: string
  line: string; lineHi: string
  text: string; muted: string; dim: string
  onAccent: string // text colour to place on an accent-filled button
  amber: string; chartreuse: string; cyan: string; warm: string; gold: string; green: string
  violet: string // reserved accent — e.g. the UK constituent-nations drill-down
  danger: string // wrong answers / destructive actions
}

// "Modern Cartographer" — warm parchment paper, midnight-teal ink, muted
// watercolour accents (terracotta / sky blue / ochre).
const CARTOGRAPHER: Palette = {
  void: "#EFE3C8", bg: "#FBF4E4", surface: "#FFFCF4", surfaceHi: "#FCF6E7",
  line: "#DDCEAF", lineHi: "#C8B58C",
  text: "#1F3A3C", muted: "#5F726D", dim: "#7A6C56", onAccent: "#FFFCF4",
  amber: "#946620", chartreuse: "#C2735A" /* play=terracotta */, cyan: "#5C8CA8" /* learn=sky */,
  warm: "#A85440" /* challenge=clay */, gold: "#946620", green: "#5C8A6B",
  violet: "#7A5C86" /* muted plum, fits parchment */,
  danger: "#B4452F" /* rust */,
}

export const T: Palette = CARTOGRAPHER

export type AccentKey = "learn" | "play" | "codex" | "challenge" | "today" | "drill"

// Electric/watercolour accents reserved strictly for interaction & progress.
export const ACCENT: Record<AccentKey, string> = {
  learn: T.cyan,
  play: T.chartreuse,
  codex: T.amber,
  challenge: T.warm,
  today: T.amber,
  drill: T.green, // Quick Drills shelf — keeps it visually distinct from Daily Puzzles (both were ochre)
}

export const FONT = { display: "'Playfair Display', Georgia, serif", mono: "'Inter', system-ui, sans-serif" }

// translucent tint of an accent, for fills/borders
export const tint = (hex: string, alpha: number) => {
  const a = Math.round(alpha * 255).toString(16).padStart(2, "0")
  return `${hex}${a}`
}

/* ── Text that stays readable (WCAG AA, 4.5:1) ─────────────────────────────
   Terracotta (play), sky (learn) and sage (drill) are watercolour mid-tones:
   about 3.3:1 on the paper. That's enough for icons, borders and bars (3:1),
   not for words. ink() gives the same hue, darkened only as far as text
   needs; colours that already pass come back unchanged, so the ink, muted
   and ochre tokens never move. Use it where an accent colours text, or
   fills a button that carries parchment text (ink(accent, T.onAccent)). */

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const toHex = (c: number[]) => "#" + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase()
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map(v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio of two opaque #rrggbb colours (1 to 21). */
export const contrast = (a: string, b: string) => {
  const x = luminance(a), y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** The colour tint(hex, alpha) shows once it lies on an opaque `base`. */
export const over = (hex: string, alpha: number, base: string = T.bg) => {
  const f = rgb(hex), g = rgb(base)
  return toHex(f.map((v, i) => v * alpha + g[i] * (1 - alpha)))
}

// 4.5:1 is the bar; a hair over it, so a browser's rounding can't tip a pass into a fail.
const AA = 4.55
const INKS = new Map<string, string>()
/** `hex`, darkened (same hue) until it reads at 4.5:1 on `on`, a light
 *  background (default: the paper). Mid-tone accents darken a little; colours
 *  that already pass return as they are. */
export function ink(hex: string, on: string = T.bg): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex) || !/^#[0-9a-f]{6}$/i.test(on)) return hex // only opaque #rrggbb
  const key = `${hex}${on}`
  let out = INKS.get(key)
  if (out) return out
  const c = rgb(hex)
  out = hex
  for (let k = 0.99; contrast(out, on) < AA && k > 0; k -= 0.01) out = toHex(c.map(v => v * k))
  INKS.set(key, out)
  return out
}

// Connections group colours, easiest → hardest: ochre, sage, slate teal and
// muted plum. Flat watercolour tones from the parchment palette (not the
// newspaper's bright yellow/green/blue/purple); ink text reads at 6:1 or
// better on each.
export const GROUP_TONES = ["#E3C27A", "#AFC49A", "#A3BDC8", "#C4A6C0"] as const
export const GROUP_TONE_NAMES = ["ochre", "sage", "slate", "plum"] as const
