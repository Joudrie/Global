// "Wave it" (Flag Studio): the maths of a flag waving in the wind, for the
// waving view in src/components/FlagWave.tsx. No DOM here, so it can be tested.
//
// The cloth is cut into thin vertical strips. Each strip edge ("column", u = 0
// at the pole, 1 at the fly end) gets a depth from a ripple that travels from
// the pole outward and grows away from it: the hoist is tied to the pole, so
// it never moves. The bottom edge lags the top a little, which slants the
// ripples the way a real flag's do. From that depth come
// - where each column is seen: the cloth folds, so the flag looks shorter
//   where it's angled away (its length along the cloth stays the same), and
//   a fold coming towards you looks a touch taller (perspective);
// - how lit it is: light from the front left, so folds facing the pole are
//   brighter and folds facing away are in shadow.

export interface Wind {
  amp: number   // depth of the biggest ripple at the fly end, as a share of the flag's width
  waves: number // ripples along the flag at once
  speed: number // how fast they travel, radians per second
  skew: number  // how far the bottom edge lags the top, radians (slanted ripples)
  lift: number  // how far the edges ripple up and down at the fly end, as a share of the height
  droop: number // how far the fly end sags, as a share of the height
  phase: number // where this flag's ripple starts (flags in a row differ)
}

/** One flag on a pole in a gentle breeze. */
export const POLE_WIND: Wind = { amp: 0.08, waves: 1.3, speed: 3.6, skew: 0.85, lift: 0.05, droop: 0.05, phase: 0 }
/** A row of flags: the same breeze, a little calmer since they're smaller. */
export const LINEUP_WIND: Wind = { amp: 0.075, waves: 1.25, speed: 3.4, skew: 0.8, lift: 0.05, droop: 0.06, phase: 0 }
/** A hand flag being waved: quicker, deeper ripples, hardly any sag. */
export const HAND_WIND: Wind = { amp: 0.095, waves: 1.6, speed: 5.6, skew: 1, lift: 0.065, droop: 0.02, phase: 0 }

const TAU = Math.PI * 2
/** How much of the ripple reaches column u: none at the pole, all of it at the fly end. */
export const reach = (u: number) => (u <= 0 ? 0 : Math.min(u, 1) ** 1.3)

/** The cloth's depth towards you at (u, v) at time t (seconds), as a share of
 *  the flag's width. Zero at the pole; never more than `wind.amp` either way. */
export function depth(u: number, v: number, t: number, wind: Wind): number {
  const e = reach(u)
  if (!e) return 0
  const th = TAU * wind.waves * u - wind.speed * t + wind.phase + wind.skew * v
  // The breeze comes in slow gusts, so the ripples swell and settle.
  const gust = 0.85 + 0.15 * Math.sin(0.29 * wind.speed * t + wind.phase * 1.7)
  return wind.amp * e * gust * (Math.sin(th) + 0.3 * Math.sin(2.13 * th + 1.9)) / 1.3
}

export interface ClothFrame {
  cols: number
  /** x, y of the top edge at each of cols + 1 columns (the pole first), in
   *  pixels of a w × h flag; then the same across the middle and the bottom. */
  top: Float32Array
  mid: Float32Array
  bot: Float32Array
  /** Light (+) or shadow (−) on each column, −1…1. */
  light: Float32Array
}

// How far away the viewer is, in flag widths: sets how much taller nearer folds look.
// Only heights change: scaling widths too would bend the strips apart at the fly end.
const VIEW = 2
// Light from the front left (towards the viewer is +z).
const LX = -0.55, LZ = 0.83
const ROWS = [0, 0.5, 1] as const

/** Where every column of a w × h flag is at time t. The hoist stays at
 *  (0, 0)–(0, h). Pass `out` to reuse its arrays from frame to frame. */
export function clothFrame(cols: number, t: number, wind: Wind, w: number, h: number, out?: ClothFrame): ClothFrame {
  const n = Math.max(1, Math.floor(cols))
  const f: ClothFrame = out && out.cols === n ? out : {
    cols: n, top: new Float32Array((n + 1) * 2), mid: new Float32Array((n + 1) * 2), bot: new Float32Array((n + 1) * 2), light: new Float32Array(n + 1),
  }
  const du = 1 / n, dx = w * du, cy = h / 2, view = VIEW * w
  const slope = f.light // the middle row's slopes first, turned into light below
  for (const v of ROWS) {
    const arr = v === 0 ? f.top : v === 1 ? f.bot : f.mid
    let x = 0, zPrev = 0
    for (let i = 0; i <= n; i++) {
      const u = i * du
      const z = depth(u, v, t, wind) * w
      if (i > 0) x += (dx * dx) / Math.hypot(dx, z - zPrev) // the fold's length along the cloth stays dx
      if (v === 0.5) slope[i] = i > 0 ? (z - zPrev) / dx : 0
      zPrev = z
      const th = TAU * wind.waves * u - wind.speed * t + wind.phase + wind.skew * v
      const y = v * h + wind.droop * h * u * u + wind.lift * h * reach(u) * Math.cos(th)
      arr[i * 2] = x
      arr[i * 2 + 1] = cy + (y - cy) * (view / (view - z))
    }
  }
  // A column's light: how squarely its fold faces the light, against a flat
  // flag. Smoothed with its neighbours, so the shading has no steps.
  let prev = slope[0]
  for (let i = 0; i <= n; i++) {
    const here = slope[i], next = i < n ? slope[i + 1] : here
    const sl = (prev + 2 * here + next) / 4
    prev = here
    const lit = (LZ - LX * sl) / Math.hypot(1, sl)
    f.light[i] = Math.max(-1, Math.min(1, ((lit - LZ) / LZ) * 2.2))
  }
  return f
}

/** Strips for a flag drawn `cssWidth` pixels wide: about one every 3px. */
export const stripCount = (cssWidth: number) => Math.max(16, Math.min(140, Math.round(cssWidth / 3)))

/** A hand flag's stick rocking as it's waved, radians either side of upright. */
export const swayAngle = (t: number) => 0.05 * Math.sin(1.7 * t) + 0.015 * Math.sin(3.3 * t + 1)

// Well-known flags for the line-up, at shapes that sit well side by side.
export const LINEUP_POOL = [
  "us", "gb", "fr", "de", "it", "es", "jp", "kr", "br", "ca", "mx", "ar", "au", "nz", "in", "za",
  "ng", "ke", "eg", "tr", "gr", "se", "no", "dk", "fi", "ie", "nl", "pt", "pl", "ua", "ch", "jm",
  "cl", "co", "gh", "th", "id", "ph", "vn", "ma", "sn", "pe", "be", "at", "is",
]

/** `n` different flags from the pool, in a fresh order each time. */
export function pickLineup(n: number, rand: () => number = Math.random): string[] {
  const a = [...LINEUP_POOL]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, Math.max(0, Math.min(n, a.length)))
}
