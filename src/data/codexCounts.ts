// What the Codex's closed "Beyond countries" sections show before their data
// loads (it loads when a section opens), written out so the Codex tab opens
// without loading every gallery. scripts/bundle.test.mjs checks these match
// the data: update them when the galleries change.
export const CODEX_COUNTS = {
  /** Mega Codex A–Z: every flag in the app (megaCodex.ts ALL_FLAGS_AZ). */
  mega: 5433,
  /** Peoples & Cultures rows (codexGalleries.ts peoplesRegions). */
  peoples: 1145,
  /** The Identity categories shown as their own sections, in order. */
  identity: [["Pride & LGBTQ+", 44], ["Separatist & Autonomous", 142], ["Civic & Ideological", 42]] as [string, number][],
  micronations: 58,
  /** Extinct & Former States rows (codexGalleries.ts extinctRegions). */
  extinct: 593,
  /** City Flags (beta): the world's cities and the U.S. ones (cityAtlas.ts ALL_ATLAS_CITIES). */
  cities: 992,
  orgs: 67,
  signal: 27,
  /** Coats of arms (beta): countries with one so far (coatsOfArms.ts COATS_OF_ARMS). */
  arms: 197,
  /** Former U.S. state flags (formerStateFlags.ts FORMER_STATE_FLAGS). */
  formerStates: 41,
}

/** Counties & Towns (src/features.ts → LOCAL_FLAGS_TEST; not a
 *  flashcard deck): Flag Map's places below the countries' first levels, and
 *  how many have a flag (scripts/flagmap/codex.mjs → deeperCounts; checked by
 *  scripts/flagmap.test.mjs). */
export const LOCAL_COUNTS = { places: 164091, flags: 32496 }

/** Flag Proposals (src/features.ts → FLAG_PROPOSALS_TEST; test site only, not
 *  a flashcard deck): the proposals and the countries they're under
 *  (data/flagProposals.ts; checked by scripts/proposals.test.mjs). */
export const PROPOSAL_COUNTS = { proposals: 188, countries: 23 }

/** Greek Life (src/features.ts → GREEK_LIFE_TEST; test site only, not a
 *  flashcard deck): the fraternities and sororities, and how many of each have
 *  a free flag image (data/greekLife.ts; checked by scripts/greeklife.test.mjs). */
export const GREEK_COUNTS = { orgs: 82, fraternities: 48, sororities: 34, flaggedFraternities: 10, flaggedSororities: 0 }
