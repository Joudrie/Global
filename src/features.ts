// Switches for features that are built but not shown to players ("in the
// vault"). Each feature's code, data, strings and tests all stay in the repo
// and keep being checked; a switch only decides whether players can see or
// reach it. Saved progress for a switched-off feature is never deleted: it is
// kept on the device and in the account, just not shown.

/** Flagle: the daily flag Wordle (components/FlagleScreen.tsx). Switched off
 *  for now. True brings back, all at once: its registry entry (ui/registry.ts),
 *  so it's in Play's Beta Sandbox, search, View all, favourites, patch-note
 *  Play links and ?play=flagle links; its achievements in the quest log
 *  (data/achievements.ts); and on the content site its /play/flagle/ page (in
 *  the sitemap, on /games/ and in "more like this" lists). */
export const FLAGLE_ENABLED = false

/** Connections: four groups of four countries (components/ConnectionsScreen.tsx,
 *  utils/connections*.ts, data/connectionsPuzzles.ts; `npm run check:connections`
 *  still proves every puzzle). Switched off for now. True brings back the same
 *  places as Flagle's switch: the registry entry, ?play=connections, its
 *  achievements and its /play/connections/ page. */
export const CONNECTIONS_ENABLED = false

/** Flag Studio's daily design brief: "A flag for an underwater city", a theme
 *  with two or three rules and a checklist (components/FlagStudioBrief.tsx,
 *  FlagBriefCard.tsx, utils/designBrief.ts, designBriefCheck.ts,
 *  data/designBriefs.ts). Switched off for now. True brings back: Today's
 *  "Today's flag brief" card (components/MainTabs.tsx), the brief at the top
 *  of Flag Studio's Edit tab (FlagStudioScreen.tsx) and ?play=flagstudio&brief=1
 *  links (App.tsx; off, they open Flag Studio as usual). Days done stay in
 *  globalio_flag_briefs either way (synced: utils/mergeProgress.ts). */
export const DESIGN_BRIEF_ENABLED = false

/** Registry ids of the games switched off above. */
export const SWITCHED_OFF_GAMES: readonly string[] = [
  ...(FLAGLE_ENABLED ? [] : ["flagle"]),
  ...(CONNECTIONS_ENABLED ? [] : ["connections"]),
]
