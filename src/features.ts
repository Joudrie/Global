// Switches for features that are built but not shown to players.

/** The Vault: Explore, the gallery of flags players made in Flag Studio and
 *  posted, one a week each, with likes (components/ExploreScreen.tsx,
 *  ExplorePost.tsx, ExploreParts.tsx, account/explore.ts). Hidden for now, by
 *  the owner's request ("get rid of it but keep the code somewhere"); all its
 *  code, strings, tests and database calls stay. Setting this to true turns
 *  back on, all at once:
 *  - its registry entry (ui/registry.ts), so it's on Play, in search, in
 *    "View all", ?play=explore links work, and the content site has
 *    /play/explore/ (in the sitemap, on /games/ and in "more like this" lists);
 *  - the Vault card in Today's Daily rituals (components/MainTabs.tsx);
 *  - Flag Studio's "Post to Explore…" (Export tab) and "Explore flags other
 *    players made" (My flags), and the Explore screen itself (App.tsx);
 *  - "you show up in Explore" in the Pick a username sheet (UsernameSheet.tsx);
 *  - the Explore sentences on the Flag Studio page (/flag-maker/), /about/
 *    and the /games/ page's Tools note (scripts/prerender.mjs).
 *  The changelog entry "Friends and Explore are open" is marked quiet; take
 *  that off too if it should show in "New this week" again. */
export const VAULT_ENABLED = false
