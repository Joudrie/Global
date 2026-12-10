// "2025-01-05" → "January 5, 2025", the date style of Today's "Last updated"
// line and Flag News. The same as formatDate in data/changelog.ts (which the
// prerendered pages use), kept here so importing it doesn't pull the whole
// changelog into the main bundle. scripts/patchnotes.test.mjs checks they agree.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}
