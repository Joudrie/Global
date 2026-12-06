// Flag guides: long-form articles at /guides/<slug>/, with a hub at /guides/.
// Built by scripts/prerender.mjs and checked by scripts/guides.test.mjs.
//
// Unlike the country pages and game guides, which are written from templates
// and data, each guide is a hand-written essay (English only, like the rest of
// the archive pages). Each one is a module in scripts/guides/ exporting:
//
//   slug, title       its address (/guides/<slug>/) and headline
//   crumb             a short name for the breadcrumb trail
//   description       the meta description (158 characters at most)
//   summary           two or three sentences for the hub
//   published         the date it first went up (Boston time, YYYY-MM-DD)
//   related           country codes whose pages link back to it
//   practise          the game the guide ends with a "Practise this" button for
//   body(h)           the article's HTML, given the helpers below
//
// Helpers (from prerender.mjs), so every link and picture points at a page or
// file that exists, and the build fails on a typo:
//   c(code, text?)      a link to /flags/<code>/
//   g(id, text?)        a link to a game's page (/play/<id>/ or its landing page)
//   gd(slug, text)      a link to another guide
//   hist(id, text?)     a link to an entry in the historical archive
//   news(id, text)      a link to a story on /flag-news/
//   flags(items, cap)   a row of flags with a caption; each item is a country
//                       code, { code, year } for a flag from its history,
//                       { hist: id }, { news: id, which: 'old' | 'new' }, or
//                       { src, alt, label }; any item may set label and alt.
//
// Accuracy: only well-established facts, matching what the country pages say;
// where a meaning is popular rather than official, the text says so.
import lookalikes from './guides/lookalikes.mjs'
import colours from './guides/colours.mjs'
import design from './guides/design.mjs'
import changes from './guides/changes.mjs'
import symbols from './guides/symbols.mjs'
import learn from './guides/learn.mjs'

export const GUIDE_AUTHOR = 'Sean Joudrie'
/** The hub lists them in this order. */
export const GUIDES = [lookalikes, colours, design, changes, symbols, learn]
/** The fewest prose words a guide may have (scripts/guides.test.mjs). */
export const GUIDE_MIN_WORDS = 1500
