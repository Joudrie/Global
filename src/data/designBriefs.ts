// Flag Studio's Daily Design Brief: the themes and the rules a day's brief is
// made from (src/utils/designBrief.ts picks them; src/utils/designBriefCheck.ts
// checks a design against them). Plain data, small on purpose: Today's card
// reads it, so it's in the home screen's bundle.
//
// A theme is a place or a thing to make a flag for, never a real country,
// party or cause. Its `symbols`, `colours` and `layouts` are the rules that
// suit it, picked more often on its day; `layouts` also says which blank
// layout "Start this brief" lays down when the brief doesn't name one.
//
// Every rule can be checked from the design itself, so the checklist ticks by
// itself as the flag changes.

/** Symbols a brief can ask for, by what they're for: each counts any of `kinds`
 *  (Flag Studio's symbol kinds, src/utils/flagStudio.ts). */
export const SYMBOL_RULES = {
  star: { text: "Add a star", where: "Symbols tab", kinds: ["star5", "star6", "star7", "star4", "crescentstar", "pattern"] },
  sun: { text: "Add a sun", where: "Symbols tab", kinds: ["sun"] },
  crescent: { text: "Add a crescent moon", where: "Symbols tab", kinds: ["crescent", "crescentstar"] },
  starPattern: { text: "Add a ring, row or arc of stars", where: "Symbols tab → Star patterns", kinds: ["pattern"] },
  emblem: { text: "Add an emblem or a coat of arms", where: "Emblems tab", kinds: ["emblem", "arms"] },
  waves: { text: "Add waves", where: "Symbols tab", kinds: ["waves"] },
  mountains: { text: "Add mountains", where: "Symbols tab", kinds: ["mountains"] },
  anchor: { text: "Add an anchor", where: "Symbols tab", kinds: ["anchor"] },
  crown: { text: "Add a crown", where: "Symbols tab", kinds: ["crown", "muralcrown"] },
  tower: { text: "Add a tower", where: "Symbols tab", kinds: ["tower"] },
  leaf: { text: "Add a leaf or a wreath", where: "Symbols tab", kinds: ["maple", "shamrock", "laurel"] },
  heart: { text: "Add a heart", where: "Symbols tab", kinds: ["heart"] },
  wheel: { text: "Add a wheel", where: "Symbols tab", kinds: ["wheel"] },
  shield: { text: "Add a shield", where: "Symbols tab", kinds: ["shield", "shieldround", "shieldfrench", "shieldcurved", "shieldborder"] },
  fleur: { text: "Add a fleur-de-lis", where: "Symbols tab", kinds: ["fleur"] },
} as const satisfies Record<string, { text: string; where: string; kinds: readonly string[] }>
export type SymbolRuleId = keyof typeof SYMBOL_RULES

/** Colour families (hueFamily in src/utils/flagStudio.ts) a brief can ask for. */
export const COLOUR_RULES = {
  g: "Use green", r: "Use red", b: "Use blue", y: "Use yellow or gold",
  w: "Use white", k: "Use black", o: "Use orange", p: "Use purple",
} as const
export type ColourFamily = keyof typeof COLOUR_RULES

/** Flag Studio's blank layouts (LAYOUTS in src/utils/flagStudio.ts) as a
 *  brief sees them: how many pieces each has, the colour families it's drawn
 *  in before anything changes, and the rule asking for it (none for the two
 *  only ever used to start from). scripts/flagstudio.test.mjs keeps `parts`
 *  and `families` in step with the layouts themselves. */
const layoutInfo = {
  plain: { parts: 1, families: "b" },
  bicolour: { parts: 2, families: "wr" },
  "tricolour-h": { parts: 3, families: "rwg", text: "Use three horizontal stripes" },
  "tricolour-v": { parts: 3, families: "bwr", text: "Use three vertical stripes" },
  nordic: { parts: 2, families: "by", text: "Use a Nordic cross" },
  cross: { parts: 2, families: "wr", text: "Use a centred cross" },
  saltire: { parts: 2, families: "bw", text: "Use a saltire, an X from corner to corner" },
  canton: { parts: 2, families: "rb", text: "Put a canton, a box, in the top corner" },
  triangle: { parts: 3, families: "wrb", text: "Use a triangle at the hoist" },
  diagonal: { parts: 2, families: "gy", text: "Split it diagonally" },
  quartered: { parts: 4, families: "rw", text: "Quarter it into four boxes" },
  disc: { parts: 2, families: "wr", text: "Use the big disc layout" },
  border: { parts: 2, families: "yg", text: "Give it a border all round" },
  stripes: { parts: 5, families: "bw", text: "Use five or more stripes" },
}
export type LayoutId = keyof typeof layoutInfo
export const LAYOUT_INFO: Record<LayoutId, { parts: number; families: string; text?: string }> = layoutInfo

export interface BriefTheme {
  id: string
  /** What to make: "A flag for a seaside town". */
  title: string
  /** The flag's name when "Start this brief" lays one down. */
  name: string
  symbols: SymbolRuleId[]
  colours: ColourFamily[]
  layouts: LayoutId[]
}

export const BRIEF_THEMES: BriefTheme[] = [
  { id: "seaside", title: "A flag for a seaside town", name: "Seaside Town", symbols: ["waves", "anchor", "sun"], colours: ["b", "w"], layouts: ["tricolour-h", "bicolour"] },
  { id: "mountain", title: "A flag for a mountain kingdom", name: "Mountain Kingdom", symbols: ["mountains", "crown", "star"], colours: ["w", "g"], layouts: ["triangle", "border"] },
  { id: "moon", title: "A flag for the Moon colony", name: "Moon Colony", symbols: ["crescent", "starPattern", "star"], colours: ["k", "w"], layouts: ["plain", "disc"] },
  { id: "food", title: "A flag for your favourite food", name: "Favourite Food", symbols: ["heart", "sun", "star"], colours: ["o", "r", "y"], layouts: ["disc", "bicolour"] },
  { id: "desert-island", title: "A flag for a desert island", name: "Desert Island", symbols: ["sun", "waves", "leaf"], colours: ["y", "b"], layouts: ["bicolour", "diagonal"] },
  { id: "rainy-city", title: "A flag for a rainy city", name: "Rainy City", symbols: ["waves", "tower", "star"], colours: ["b", "k"], layouts: ["stripes", "tricolour-h"] },
  { id: "forest", title: "A flag for a forest village", name: "Forest Village", symbols: ["leaf", "tower", "star"], colours: ["g", "o"], layouts: ["triangle", "tricolour-v"] },
  { id: "bakery", title: "A flag for a corner bakery", name: "Corner Bakery", symbols: ["wheel", "heart", "sun"], colours: ["o", "y"], layouts: ["border", "disc"] },
  { id: "library", title: "A flag for the town library", name: "Town Library", symbols: ["star", "tower", "shield"], colours: ["b", "r"], layouts: ["canton", "border"] },
  { id: "space-station", title: "A flag for a space station", name: "Space Station", symbols: ["starPattern", "star", "wheel"], colours: ["k", "b"], layouts: ["plain", "saltire"] },
  { id: "polar", title: "A flag for a polar research base", name: "Polar Base", symbols: ["star", "mountains", "starPattern"], colours: ["w", "b"], layouts: ["nordic", "cross"] },
  { id: "flower-garden", title: "A flag for a flower garden", name: "Flower Garden", symbols: ["fleur", "leaf", "heart"], colours: ["g", "p"], layouts: ["border", "quartered"] },
  { id: "dragon", title: "A flag for a dragon's mountain", name: "Dragon Peak", symbols: ["mountains", "crown", "shield"], colours: ["r", "k"], layouts: ["triangle", "diagonal"] },
  { id: "fishing-boat", title: "A flag for a fishing boat", name: "Fishing Boat", symbols: ["anchor", "waves", "star"], colours: ["b", "w"], layouts: ["nordic", "tricolour-h"] },
  { id: "sports-day", title: "A flag for your school sports day", name: "Sports Day", symbols: ["star", "wheel", "heart"], colours: ["r", "b", "y"], layouts: ["quartered", "tricolour-v"] },
  { id: "vineyard", title: "A flag for a sunny vineyard", name: "Sunny Vineyard", symbols: ["sun", "leaf"], colours: ["p", "g"], layouts: ["diagonal", "bicolour"] },
  { id: "lighthouse", title: "A flag for a lighthouse island", name: "Lighthouse Island", symbols: ["tower", "waves", "star"], colours: ["r", "w"], layouts: ["saltire", "canton"] },
  { id: "underwater", title: "A flag for an underwater city", name: "Underwater City", symbols: ["waves", "anchor", "tower"], colours: ["b", "g"], layouts: ["tricolour-h", "plain"] },
  { id: "lakeside", title: "A flag for a lakeside cabin", name: "Lakeside Cabin", symbols: ["mountains", "waves", "leaf"], colours: ["g", "b"], layouts: ["tricolour-h", "nordic"] },
  { id: "night-market", title: "A flag for a night market", name: "Night Market", symbols: ["crescent", "star", "sun"], colours: ["k", "o", "y"], layouts: ["plain", "border"] },
  { id: "snowy-village", title: "A flag for a snowy village", name: "Snowy Village", symbols: ["star", "mountains", "tower"], colours: ["w", "b"], layouts: ["nordic", "cross"] },
  { id: "volcano", title: "A flag for a volcano island", name: "Volcano Island", symbols: ["mountains", "sun", "waves"], colours: ["r", "k", "o"], layouts: ["triangle", "diagonal"] },
  { id: "cat-cafe", title: "A flag for a cat café", name: "Cat Café", symbols: ["heart", "crescent", "star"], colours: ["o", "k"], layouts: ["disc", "canton"] },
  { id: "music-festival", title: "A flag for a music festival", name: "Music Festival", symbols: ["star", "sun", "heart"], colours: ["p", "y"], layouts: ["stripes", "diagonal"] },
  { id: "robot-workshop", title: "A flag for a robot workshop", name: "Robot Workshop", symbols: ["wheel", "star", "shield"], colours: ["k", "b", "o"], layouts: ["quartered", "cross"] },
  { id: "river-castle", title: "A flag for a castle by the river", name: "River Castle", symbols: ["tower", "crown", "waves"], colours: ["b", "r"], layouts: ["tricolour-h", "canton"] },
  { id: "island-kingdom", title: "A flag for a tiny island kingdom", name: "Island Kingdom", symbols: ["sun", "crown", "waves"], colours: ["y", "b", "g"], layouts: ["diagonal", "triangle"] },
  { id: "future-city", title: "A flag for the city of the future", name: "Future City", symbols: ["star", "wheel", "tower"], colours: ["b", "w"], layouts: ["saltire", "diagonal"] },
  { id: "balloon-club", title: "A flag for a hot-air balloon club", name: "Balloon Club", symbols: ["sun", "star", "heart"], colours: ["r", "y", "b"], layouts: ["stripes", "tricolour-v"] },
  { id: "fishing-village", title: "A flag for a sleepy fishing village", name: "Fishing Village", symbols: ["anchor", "waves", "crescent"], colours: ["b", "w"], layouts: ["bicolour", "nordic"] },
  { id: "your-street", title: "A flag for your street", name: "Our Street", symbols: ["heart", "star", "tower"], colours: ["r", "g"], layouts: ["tricolour-v", "canton"] },
  { id: "your-family", title: "A flag for your family", name: "Family Flag", symbols: ["heart", "shield", "star"], colours: ["b", "y"], layouts: ["quartered", "border"] },
  { id: "treehouse", title: "A flag for a treehouse club", name: "Treehouse Club", symbols: ["leaf", "star", "heart"], colours: ["g", "o"], layouts: ["triangle", "bicolour"] },
  { id: "camping", title: "A flag for a camping trip", name: "Camping Trip", symbols: ["mountains", "sun", "star"], colours: ["g", "o"], layouts: ["triangle", "tricolour-h"] },
  { id: "river-delta", title: "A flag for a river delta", name: "River Delta", symbols: ["waves", "leaf", "sun"], colours: ["g", "b"], layouts: ["tricolour-h", "diagonal"] },
  { id: "old-harbour", title: "A flag for an old harbour", name: "Old Harbour", symbols: ["anchor", "tower", "waves"], colours: ["b", "w"], layouts: ["canton", "saltire"] },
  { id: "midsummer", title: "A flag for the longest day of summer", name: "Midsummer", symbols: ["sun", "star"], colours: ["y", "o"], layouts: ["disc", "nordic"] },
  { id: "starry-desert", title: "A flag for a starry desert", name: "Starry Desert", symbols: ["starPattern", "crescent", "sun"], colours: ["o", "k", "b"], layouts: ["bicolour", "plain"] },
  { id: "royal-garden", title: "A flag for a royal garden", name: "Royal Garden", symbols: ["crown", "fleur", "leaf"], colours: ["g", "p"], layouts: ["border", "cross"] },
  { id: "tournament", title: "A flag for a castle tournament", name: "Castle Tournament", symbols: ["shield", "crown", "tower"], colours: ["r", "y"], layouts: ["quartered", "saltire"] },
  { id: "chess-club", title: "A flag for a chess club", name: "Chess Club", symbols: ["crown", "tower", "shield"], colours: ["k", "w"], layouts: ["quartered", "plain"] },
  { id: "windy-coast", title: "A flag for a windy coast", name: "Windy Coast", symbols: ["waves", "star", "sun"], colours: ["b", "w"], layouts: ["diagonal", "stripes"] },
  { id: "orchard", title: "A flag for an apple orchard", name: "Apple Orchard", symbols: ["leaf", "heart", "sun"], colours: ["r", "g"], layouts: ["border", "tricolour-v"] },
  { id: "bike-club", title: "A flag for a bike club", name: "Bike Club", symbols: ["wheel", "star"], colours: ["y", "k"], layouts: ["stripes", "diagonal"] },
  { id: "spice-island", title: "A flag for a spice island", name: "Spice Island", symbols: ["sun", "star", "waves"], colours: ["o", "r"], layouts: ["triangle", "diagonal"] },
  { id: "lantern-festival", title: "A flag for a lantern festival", name: "Lantern Festival", symbols: ["crescent", "star", "sun"], colours: ["r", "y"], layouts: ["disc", "border"] },
  { id: "coral-reef", title: "A flag for a coral reef", name: "Coral Reef", symbols: ["waves", "star", "heart"], colours: ["o", "b"], layouts: ["tricolour-h", "diagonal"] },
  { id: "northern-lights", title: "A flag for a northern lights town", name: "Northern Lights", symbols: ["starPattern", "star", "mountains"], colours: ["g", "p", "k"], layouts: ["nordic", "plain"] },
  { id: "pumpkin-farm", title: "A flag for a pumpkin farm", name: "Pumpkin Farm", symbols: ["leaf", "sun"], colours: ["o", "g"], layouts: ["bicolour", "border"] },
  { id: "sky-city", title: "A flag for a city above the clouds", name: "Sky City", symbols: ["sun", "star", "tower"], colours: ["b", "w"], layouts: ["tricolour-h", "plain"] },
  { id: "rainforest", title: "A flag for a rainforest reserve", name: "Rainforest", symbols: ["leaf", "waves", "sun"], colours: ["g", "y"], layouts: ["triangle", "tricolour-v"] },
  { id: "midnight-train", title: "A flag for a midnight train", name: "Midnight Train", symbols: ["crescent", "star", "wheel"], colours: ["k", "b", "y"], layouts: ["diagonal", "stripes"] },
  { id: "honey-farm", title: "A flag for a honey farm", name: "Honey Farm", symbols: ["sun", "heart", "star"], colours: ["y", "k"], layouts: ["stripes", "border"] },
  { id: "birthday", title: "A flag for your birthday", name: "Birthday Flag", symbols: ["star", "heart", "crown"], colours: ["p", "y"], layouts: ["quartered", "disc"] },
  { id: "bookshop", title: "A flag for a cosy bookshop", name: "Cosy Bookshop", symbols: ["star", "heart", "crown"], colours: ["r", "g"], layouts: ["canton", "border"] },
  { id: "ice-cream", title: "A flag for an ice-cream parlour", name: "Ice-Cream Parlour", symbols: ["heart", "star"], colours: ["p", "w"], layouts: ["stripes", "disc"] },
]
