# Globalio

React 19 + Vite + Tailwind v4 flag game at https://globalio.app. `npm run build` builds the app,
then `scripts/prerender.mjs` writes the static content pages, 404 and sitemap into `dist/`.

## Ideas

- When Sean shares a game idea or mockup with enough detail to build, build it straight away and put it on the test site; don't stop to ask for a go-ahead. Ask only about something that truly blocks the build.

## Working with Sean

- Plain, short messages. American spelling. No emoji as icons.
- The Codex is the product (Sean, 2026-12-17): the clearest, best-organized flag archive, for a serious audience.
  The games are how you test what you learned. Lead with the Codex in copy, search titles, the trailer and outreach.
- Every pixel on Today's first screen counts: no filler, no headers or spacing that don't earn their place.
- Animations: subtle and professional, tied to what the player did; none under `prefers-reduced-motion`.
- Be careful with tokens: say roughly what a big build will cost before starting, do small fixes
  directly (no builder agents), keep screenshots few, and suggest a fresh chat for big new work.
- Editing Sean's Instagram videos (flags added to footage of him talking): follow `docs/video-edits.md`.
- Unfinished ideas and open questions: `docs/unfinished-business.md`. Read it at the start of a new chat.

## Merging

- Sean never merges by hand. When a PR is ready (build passes, checks green), merge it yourself
  (squash). Don't leave PRs waiting on him.
- After merging, start the globalio.app publish (see Deploys) and check the live site.

## Codex: one format, always (mandatory)

- Everything listed in the app's Codex uses the Codex's one row format: a list where each row's
  bullet is the flag, then the name, and the row expands (collapsible). Countries, provinces,
  identity flags, micronations, separatist and former states, coats of arms, cities, counties,
  towns: the same rows. Never a grid, cards, tiles or any new layout inside the Codex.
- New sets of flags go into the Codex in that format. The only open question is where they sit
  in the Codex, never what they look like.
- Order inside any list: entries with a flag first, alphabetical; then entries without a flag,
  alphabetical. One exception, at Sean's request (2026-12): City Flags lists each continent's
  countries by how many city flags they have, most first (ties A–Z).
- Every row is `CodexRow` with `FlagThumb` (or `NoFlagThumb`) from `src/components/CodexParts.tsx`:
  same bullet size, frame, padding and chevron in every section, nested lists included.
- One exception, at Sean's request (2026-12-12): inside a country's entry, Subdivisions stay the
  5-column tile grid (tap a tile for its flag large, a fact and its source). Don't turn it into rows.

## Test site

- Every push to `main` publishes https://joudrie.github.io/Global/ (`.github/workflows/test-site.yml`):
  the same build under `/Global/`, with no ads or analytics and hidden from search. Sean and his
  friends test there. Always merge finished work so it reaches the test site, and give Sean the link.

## Deploys

- **globalio.app is on GitHub Pages (moved off Netlify 2026-11-30): publishing is free.** It is
  published by the separate repo [Joudrie/Globalio](https://github.com/Joudrie/Globalio)
  (`.github/workflows/publish.yml`), because Global's own Pages site is the test site. Every 15 minutes
  it checks Global's `main` and publishes it if it changed; `deployed.txt` there (and
  https://globalio.app/version.txt) is the commit being served. "Run workflow" on it publishes at once.
- The schedule hasn't fired reliably, so after merging, start a publish straight away:
  `gh api -X POST repos/Joudrie/Globalio/actions/workflows/publish.yml/dispatches -f ref=main`
  (if Joudrie/Globalio isn't in the session, add it with add_repo first). The schedule is the backup.
- So merging to `main` puts the work on the test site right away and on globalio.app within a few
  minutes of that publish. Sean wants finished work live right away (2026-10-08): after merging, check the live site
  (version.txt, ads.txt, /about/, a 404).
- Each publish ships everything on `main`, including other sessions' merged work. Only merge work that
  is finished; never leave half-done work on `main`.
- **Never use Netlify again** (the old "Deploy to Netlify" workflow is gone). Its free credits ran out
  on a team shared with a friend ("flexyn"); a stray deploy could take the old site offline.

## Flag Map data

- Only Flag Map's first level ships with the app: `public/flagmap/geo/countries.json`, the flags it
  shows (`public/flagmap/f/`, force-tracked) and `public/flagmap/codex/`. Every deeper level and its
  flags are on four GitHub Pages repos, one per region: Joudrie/globalio-map-americas, -europe, -asia,
  -africa-oceania, served at `https://joudrie.github.io/globalio-map-<region>/flagmap/…` (test site and
  globalio.app alike). A level goes to its country's region; `src/flagmap/dataUrl.ts` is the one place
  that says where a file is (add a new country code or level prefix there).
- `public/flagmap/geo/` and `f/` are the pipeline's working copy (gitignored but for the first level);
  the build leaves the rest out of dist/. Never commit other Flag Map files to this repo.
- Clone the region repos next to this one (`../globalio-map-<region>`, or set `FLAGMAP_REGIONS_DIR`).
  Then `flags.mjs`/`geo.mjs` fill a fresh working copy from them, `npm run dev` serves them locally,
  and the data tests run (in CI, without them, those tests skip).
- **Adding a country** (a level below its first): write `scripts/flagmap/countries/<cc>.json` (copy
  `lt.json`: by code, or `ar.json`: by name within a parent; the header of `scripts/flagmap/country.mjs`
  says what each field does), then
  `node scripts/flagmap/country.mjs <cc>`: it downloads the boundaries (or geoBoundaries ADM2), fits
  them to the parents as the map draws them, finds the Wikidata flags (licences, 500px WebP, no arms or
  logos, never the parent's flag), writes the level, the parents' keys, the place card's credit and
  report code (`src/flagmap/countries/<cc>.json`, which FlagMapScreen reads) and the country's own
  `countries/<cc>.flags.json`, and a numbered review sheet (`scripts/flagmap/.cache/country/<cc>/review.png`).
  Look through the sheet, put wrong flags in the config's `wrong`, re-run. Then a line in
  `src/data/changelog.ts`, `node scripts/flagmap/codex.mjs` (and `LOCAL_COUNTS`), `npm test`. No edits
  to geo.mjs, flags.mjs, dataUrl.ts or FlagMapScreen.tsx. A country with no better source than
  geoBoundaries and towns without flags: `country.mjs --batch <cc>,<cc>… [--dry-run]` writes the
  configs and builds them in one go.
- **Publishing (country branches): `publish-regions.mjs --push-country <cc>[,<cc>…]`** (run it with
  `node --experimental-strip-types --import ./scripts/ts-resolve.mjs`). It puts only those countries'
  files (their levels, `a1/<cc>.json`, `<cc>/…`, `a2/<CC>…`, and the flags they show) on top of the
  region's newest commit and pushes normally, so branches can publish side by side; when someone
  pushed first it fetches and redoes its commit. A flag is deleted only when no level in the region
  shows it any more. `--dry-run` says what it would change; `--from <dir>` publishes from
  `country.mjs --out <dir>`. It squashes a region's history itself once it has 30 commits.
- The full `publish-regions.mjs --push` (after changing the data with flags.mjs, geo.mjs, codex.mjs
  across countries) splits the working copy into the region checkouts and publishes each as one
  parentless commit (so old files never pile up), and keeps git here tracking only the first level's
  files. It refuses when a region has `--push-country` commits since its last full publish that it
  would undo (it names the countries): `--pull --overwrite` first, or `--force`. `--check` only
  reports, no option syncs without pushing, `--pull` brings clean region checkouts up to date and
  refills the working copy. Push the regions before merging the app change that needs them.
- Size: each region refuses above 950 MB (warns above 800 MB), as `scripts/check-dist-size.mjs` does
  for dist/. When a region nears that, split it (another repo, and a region in dataUrl.ts).
- `npm run build` (check-dist-size.mjs) and the tests fail when Flag Map files other than the first
  level's are tracked here.
- Landing a branch that still committed its data into `public/flagmap/` the old way:
  1. In its worktree: `git fetch origin main && git merge origin/main`. Conflicts on files under
     `public/flagmap/geo/` or `f/` ("deleted in origin/main") are expected: leave them, the next step
     settles them. Merge code conflicts as usual.
  2. Clone the region repos next to the checkout if they're missing, then
     `publish-regions.mjs --pull`: it fills in only the files the branch doesn't have, so the
     branch's own data wins. Re-run `node scripts/flagmap/codex.mjs` (and update `LOCAL_COUNTS`
     if the test asks).
  3. `publish-regions.mjs --check` (every level placed, sizes), then `npm test`.
  4. `publish-regions.mjs --push-country <its countries>` (or `--push`): publishes the regions and untracks the data here
     (`git status` shows the deletions); commit. Wait for each repo's "pages build and deployment"
     run (`gh api repos/Joudrie/globalio-map-<region>/actions/runs`) before merging the branch.
  5. Check that `git ls-files public/flagmap/geo public/flagmap/f` lists only `countries.json` and
     its flags, and that `npm run build` passes; then merge.

## What's new

- Every change that players will notice gets an entry at the top of `src/data/changelog.ts`.
  Date entries in Boston time (America/New_York), where Sean is: `TZ=America/New_York date +%F`.
  It feeds /whats-new/ and the "Last updated" line on the home screen and every content page,
  which show Google the site is maintained. The site promises new games every month.

## Translations

- Globalio speaks English, German, Spanish, Brazilian Portuguese, French, Italian and Polish. See `src/i18n/README.md`. Every new player-visible string goes through
  `t()` (or `msg()` for constants) and needs its translation in every language: German in `src/i18n/de.ts`
  or `src/i18n/de/` (the reference key inventory), Spanish in `es.ts`/`es/`, and so on, following each
  language's glossary (`src/i18n/glossary-<code>.md`). The tests fail until every offered language has it.
- Check new screens in every language at 320px: German runs about 30% longer than English.
- New languages start hidden (`hidden: true` in `src/i18n/languages.ts`) and are switched on only when
  every part is translated and reviewed.

## Ads

- AdSense publisher `ca-pub-2216954143093824`; `public/ads.txt` must stay served at the root.
- Ad units only as inline, non-sticky banners labelled "Advertisement". No ads in popups,
  modals or over gameplay. Slot IDs live in `src/ads.ts`.
- Supporter: $2 one-time removes ads on the device (`premium` in `src/utils/storage.ts`).

## Analytics and consent

- `public/analytics.js` is loaded by every page (app, content pages, privacy, terms). Set
  `GOATCOUNTER_CODE` and/or `GA4_ID` there. GA4 runs with Consent Mode v2 denied by default in
  the EEA, UK and Switzerland; the consent message itself is Google's (AdSense > Privacy & messaging).
- Collect as little as possible. Any new tracking must be added to `public/privacy.html`.

## Contact

One public email everywhere: sjoudrie@gmail.com.
