// Vite plugin: virtual:changelog-latest, the little that every page load
// needs from src/data/changelog.ts, worked out at build time.
//
// Today shows "Last updated <date>" and a "New this week" line with a dot for
// unread notes. The full changelog (every entry's text, ~50 KB) is only read
// by the patch notes screen, which loads on its own; importing it for those
// two lines put all of it in the main bundle. This module holds just:
//   LAST_UPDATED     the newest entry's date
//   CHANGELOG_DATES  every entry's date, newest first (the unread count)
//   CHANGELOG_WEEK   the newest week's entries, date and title (the Today line),
//                    less any marked quiet
// Node (tests, prerender) can't load a virtual module; scripts/patchnotes.test.mjs
// checks these give the same line and count as the whole changelog.
import { CHANGELOG } from '../src/data/changelog.ts'
import { weekStart } from '../src/utils/patchNotes.ts'

const ID = 'virtual:changelog-latest'

/** The module's values for a changelog. */
export function changelogLatest(entries = CHANGELOG) {
  const from = weekStart(entries)
  return {
    LAST_UPDATED: entries[0]?.date ?? '',
    CHANGELOG_DATES: entries.map(e => e.date),
    CHANGELOG_WEEK: entries.filter(e => e.date >= from && !e.quiet).map(e => ({ date: e.date, title: e.title })),
  }
}

export function changelogLatestPlugin() {
  return {
    name: 'changelog-latest',
    // Filters, so the bundler only calls in for this one module.
    resolveId: { filter: { id: /^virtual:changelog-latest$/ }, handler: () => '\0' + ID },
    load: {
      filter: { id: /^\0virtual:changelog-latest$/ },
      handler: () => Object.entries(changelogLatest()).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)}\n`).join(''),
    },
  }
}
