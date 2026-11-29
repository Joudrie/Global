// The twin finder: which real country flags a design looks most like. This
// module carries every country's fingerprint (about 90 KB), so the studio
// loads it with import() when the Design check first comes into view.
import { FLAG_FINGERPRINTS } from "../data/flagFingerprints"
import { decodeFingerprint, similarity } from "./flagFingerprint"
import type { Fingerprint } from "./flagFingerprint"

export { fingerprintFromPixels, RASTER_W, RASTER_H } from "./flagFingerprint"
export type { Fingerprint }

export interface Twin { code: string; score: number; mirrored: boolean }

let decoded: [string, Fingerprint][] | null = null
const refs = () => (decoded ??= Object.entries(FLAG_FINGERPRINTS).map(([code, s]) => [code, decodeFingerprint(s)]))

/** The `n` country flags `fp` looks most like, best first. `exclude`: codes to
 *  leave out (the flag a design still is, so Romania finds Chad, not itself). */
export function findTwins(fp: Fingerprint, n = 3, exclude: string[] = []): Twin[] {
  const skip = new Set(exclude.map(c => c.toUpperCase()))
  return refs()
    .filter(([code]) => !skip.has(code))
    .map(([code, ref]) => ({ code, ...similarity(fp, ref) }))
    .sort((a, b) => a.distance - b.distance || a.code.localeCompare(b.code))
    .slice(0, n)
    .map(({ code, score, mirrored }) => ({ code, score, mirrored }))
}

/** A country's own fingerprint, for tests and for comparing two real flags. */
export function countryFingerprint(code: string): Fingerprint | null {
  return refs().find(([c]) => c === code.toUpperCase())?.[1] ?? null
}
