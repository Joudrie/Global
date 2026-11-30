// The Vite plugin in scripts/changelog-latest.mjs: what Today needs from the
// changelog, without the changelog.
declare module "virtual:changelog-latest" {
  /** The newest entry's date ("2026-11-30"), as LAST_UPDATED in data/changelog.ts. */
  export const LAST_UPDATED: string
  /** Every entry's date, newest first: all the unread count needs. */
  export const CHANGELOG_DATES: string[]
  /** The newest week's entries, newest first: all the "New this week" line needs. */
  export const CHANGELOG_WEEK: { date: string; title: string }[]
}
