# Unfinished business (handoff, 2026-12-16)

Notes from a long chat, for the next one. Nothing here is half-built on `main`; everything listed is
an idea, an open question, or something waiting on Sean.

## In progress elsewhere

- **UI and animation overhaul (Fable).** Top bar, logo goes to Today, Today layout, Play tab
  structure, an animation for every game card, a thumbnail blueprint for all 58 games.
  Fable's prompt was written on 2026-12-15.
- **Poster animations so far** (`src/index.css`, "Play's Trending deck"; they only run inside
  `.poster-live`): Real or Bot, GeoPaint, Flag Fusion, Flag Studio. World Cup's animation was
  removed and needs redoing.

## Small things Sean saw but hasn't decided on

- Flag Gacha and Daily Dig cards on Today are tall; the Gacha card has empty space. Make both shorter?
- Flag Map is in two places on Today: the banner and a carousel slide. Drop the slide?
- Poster Maker: redo the Circle layout as neat rings.
- Turn Flag Map's "All subdivisions" (`?allsubs`) on for globalio.app. It's test-site only.
- Mega Codex filters (`MEGA_FILTERS_TEST`) are still test-site only.

## Needs Sean's OK first

- Show profile flags on public profiles. Needs a new database field; ask before any schema change.
- Small flag copies in the Flag Map region repos.
- Anything that takes money (merch, checkout): go through the launch checklist first.

## Waiting on AdSense

- Last email was the Dec 3 rejection; nothing newer as of Dec 15. Ask Sean what AdSense > Sites says.
- If approved: results-screen banner, vignette ads, H5 games ads, then the translated content pages.
- Until then: no big structural changes to content pages.

## Growth ideas Sean liked

- Town-flag outreach emails (start with towns around Boston).
- A DM to a flag creator; a case study (needs Sean's analytics numbers); a "Flag of the Week" script
  for Reels/Shorts.

## Later, maybe

- The teleprompter as its own product (own repo, nothing to do with Globalio): pick the platform and
  it sets the ratio; the edit knows the script. Sean, 2026-12-17: a later thing; for now it is just a
  free tool for us. If it starts, move `public/teleprompter.html` out of this repo.

## Open questions from earlier

- UK nations, territories and predecessors as cards?
- Where the Antarctica proposals go; the Almohad flag; plain-red Russian Civil War states.
- Printful vs Printify for merch.
- Polish "na Ukrainie" vs "w Ukrainie"; age-of-consent ages; the AI line on the About page.
- Design tags still missing: 13 Greek Life flags and 1 proposal (images only on Commons), and towns.

## How Sean likes things

- Plain, short messages. American spelling. No emoji as icons.
- Every pixel on Today's first screen counts: no filler, no headers that don't earn their space.
- Animations: subtle, tied to what the person did, none under reduce motion.
- Build his ideas straight onto the test site, then give him the link. Say what a big build will cost
  in tokens before starting, do small fixes directly, and keep screenshots few.
- Merge finished work yourself (squash), then start the globalio.app publish and check the live site.

## Practical notes

- Merging is done by hand: worktree, `npm ci`, `npx tsc -b`, `npm test` (merge only on `# fail 0`),
  `npm run build`, commit `scripts/page-dates.json` if it changed, push, open the PR with `gh api`,
  squash-merge, start the publish, wait for version.txt.
- A failing "page dates" test means: run `npm run build`, then commit `scripts/page-dates.json`.
- The Flag Map region repos aren't cloned in a fresh container (see CLAUDE.md, Flag Map data).
- Never use the Supabase connector (it's a shared account), and never commit any key or secret.
