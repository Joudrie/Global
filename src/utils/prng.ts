// Mulberry32 PRNG seeded with a string hash — deterministic per date
function hashStr(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(31, h) + str.charCodeAt(i) | 0
  }
  return h >>> 0
}

export function seededRandom(seed: string) {
  let s = hashStr(seed)
  return function (): number {
    s += 0x6D2B79F5
    let t = Math.imul(s ^ s >>> 15, 1 | s)
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

// Unbiased Fisher-Yates using a caller-supplied rng. Use this instead of
// `arr.sort(() => rng() - 0.5)` — that idiom violates the comparator contract,
// is non-uniform, AND is engine-dependent (so it breaks the per-date
// determinism the seeded rng is supposed to guarantee).
export function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function shuffleWithSeed<T>(arr: T[], seed: string): T[] {
  return shuffleWithRng(arr, seededRandom(seed))
}

export function todayString(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// Day number of a local y-m-d date (todayString()), for the daily and weekly
// rotations on Today and Play. Taken at render time, not at module load, so
// the picks follow the player's own midnight and an app left open overnight
// rolls over.
export const dayIndex = (today: string) => Math.floor(Date.parse(today) / 86400000)
