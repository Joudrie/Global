// The newest Flag News story (FLAG_NEWS[0] in data/flagNews.ts), copied here so
// the Today card doesn't load the whole list or the flag URL maps.
// scripts/flagnews.test.mjs fails if this drifts from the list.
export const FLAG_NEWS_LATEST = {
  id: "north-korea-2026",
  date: "2026-11-13",
  title: "North Korea makes its flag shorter",
  /** The story's new flag (its newFlag). */
  flag: "/studio-flags/kp.svg",
}
