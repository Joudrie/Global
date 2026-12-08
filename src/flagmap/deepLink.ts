// Where Flag Map should open, when something asks for a place rather than the
// world (local flags, a test-site prototype: src/features.ts → LOCAL_FLAGS_TEST).
// A path of area ids, one per level from the first: "us/33/33001/3300128740"
// is the United States, New Hampshire, Belknap County, Gilford. Set by the
// Codex's "Show on Flag Map" (Counties & Towns) or a ?play=flagmap&at=… link (App.tsx), taken by
// FlagMapScreen once its map is ready (FlagMapEngine → openPath).

let pending: string[] | null = null

/** A path of area ids, or null if it isn't one (at most 8 levels of plain ids). */
export function parseAt(at: string | null | undefined): string[] | null {
  if (!at || at.length > 120) return null
  const ids = at.split("/")
  return ids.length <= 8 && ids.every(id => /^[A-Za-z0-9-]{1,24}$/.test(id)) ? ids : null
}

/** The next Flag Map opened goes to this place. */
export function setFlagMapAt(at: string | string[]) {
  pending = typeof at === "string" ? parseAt(at) : at
}

/** The place asked for, once. */
export function takeFlagMapAt(): string[] | null {
  const p = pending
  pending = null
  return p
}
