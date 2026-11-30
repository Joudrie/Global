// Word lists for Flag Studio's "Roll a nation" (src/utils/nationRoll.ts): the
// made-up languages names and capitals are built from, mottos, anthem titles
// and what a flag's colours and symbols stand for.
//
// Keep it gentle: no real countries, people, gods or holy names, nothing
// grim beyond the usual flag lore. Generated words are also checked against
// BLOCKED (scripts/flagstudio.test.mjs rolls thousands of nations to make sure).

/** A made-up language: a country is start + link + ending, its capital
 *  start + link + capital ending, so the two sound related. `people` turns a
 *  country ending into its people's ("ia" → "ian": Valoria → Valorian). */
export interface NationLanguage {
  id: string
  starts: string[]
  links: string[]
  endings: [ending: string, people: string][]
  capitals: string[]
  /** Now and then a capital is "Port Kalea" rather than one word. */
  prefixes?: string[]
  /** Now and then a country is "the Kalea Islands" rather than one word. */
  islands?: boolean
}

export const LANGUAGES: NationLanguage[] = [
  {
    id: "northern",
    starts: ["Hal", "Vind", "Skar", "Brek", "Eld", "Sval", "Rim", "Varn", "Kald", "Lyng", "Hed", "Grun", "Stav", "Fjel", "Ask", "Dal", "Ulv", "Myr", "Tind", "Vest"],
    links: ["", "", "e", "a", "en", "er"],
    endings: [["heim", "heimer"], ["land", "lander"], ["mark", "marker"], ["lund", "lunder"], ["ia", "ian"], ["vang", "vanger"]],
    capitals: ["havn", "holm", "vik", "by", "stad", "borg", "sund", "nes", "fjord", "dal"],
  },
  {
    id: "southern",
    starts: ["Val", "Mor", "Lor", "Ter", "Mir", "Alv", "Ren", "Bel", "Ser", "Lum", "Ard", "Cal", "Aur", "Riv", "Sav", "Orv", "Lev", "Tamb", "Cor", "Fen"],
    links: ["", "", "a", "e", "i", "an", "el", "ar"],
    endings: [["ia", "ian"], ["ora", "oran"], ["essa", "essan"], ["ona", "onan"], ["eria", "erian"], ["ania", "anian"], ["ica", "ican"], ["enza", "enzan"]],
    capitals: ["ona", "ara", "ento", "ino", "etta", "osa", "aro", "ella", "ezzo"],
    prefixes: ["Porto ", "Villa "],
  },
  {
    id: "eastern",
    starts: ["Vel", "Drav", "Kor", "Brav", "Zor", "Lov", "Vys", "Dob", "Rad", "Tvar", "Grod", "Vol", "Zel", "Krasn", "Jar", "Bor", "Les", "Svet", "Drez", "Ost"],
    links: ["", "", "o", "e", "an", "en"],
    endings: [["ova", "ovan"], ["avia", "avian"], ["enia", "enian"], ["ovia", "ovian"], ["ina", "inan"], ["ania", "anian"], ["eska", "eskan"]],
    capitals: ["grad", "ovo", "ica", "ets", "insk", "ograd", "ava", "ino", "ovets"],
  },
  {
    id: "island",
    starts: ["Ka", "Lu", "Mo", "Na", "Te", "Ri", "Ho", "Ma", "Ke", "Lo", "Va", "Si", "Ta", "Ane", "Ena", "Oru", "Wai", "Ilo"],
    links: ["la", "ri", "no", "ma", "le", "wa", "lo", "ne"],
    endings: [["ua", "uan"], ["ani", "anian"], ["iki", "ikian"], ["ora", "oran"], ["ea", "ean"], ["ola", "olan"], ["anu", "anuan"], ["ina", "inan"]],
    capitals: ["lu", "ea", "ono", "ahi", "oa", "ina", "ula", "eke", "ani"],
    prefixes: ["Port ", "Port "],
    islands: true,
  },
  {
    id: "highland",
    starts: ["Dun", "Kil", "Bran", "Glen", "Tir", "Carn", "Lach", "Bryn", "Cael", "Morn", "Rhos", "Bal", "Craig", "Lyn", "Ard", "Fal", "Dor", "Tal", "Pen", "Corr"],
    links: ["", "", "a", "e", "o"],
    endings: [["mor", "moran"], ["wen", "wenian"], ["ia", "ian"], ["ara", "aran"], ["eth", "ethian"], ["vale", "valian"], ["wyn", "wynian"]],
    capitals: ["dun", "more", "ford", "bridge", "wick", "haven", "ay", "ross", "mouth", "hill"],
    prefixes: ["Port "],
  },
  {
    id: "classical",
    starts: ["Thal", "Ker", "Lys", "Andr", "Pyr", "Kos", "Mel", "Ther", "Kal", "Nax", "Ler", "Del", "Sym", "Myr", "Kyr", "Ores", "Phal", "Pel", "Ely", "Zan"],
    links: ["", "", "o", "e", "a", "i"],
    endings: [["os", "ian"], ["is", "ian"], ["eia", "eian"], ["ene", "enian"], ["onia", "onian"], ["aia", "aian"], ["ara", "aran"]],
    capitals: ["polis", "thos", "ae", "ion", "andra", "eon", "ike", "ora"],
  },
]

/** How a country is styled now and then: "Grand Duchy of Thalos". */
export const NATION_FORMS = ["Republic", "Kingdom", "Federation", "Free State", "Principality", "Commonwealth", "United Provinces", "Grand Duchy", "Confederation"]

/** Places, for mottos and anthems. */
export const PLACES = ["river", "sea", "hills", "harbour", "forest", "mountains", "valley", "coast", "lake", "fields", "shore", "plains", "islands", "tide", "stars", "meadows"]

// Mottos. Kept short: they go on the nation card in quotes.
export const MOTTO_WORDS = [
  "Unity", "Liberty", "Labour", "Harmony", "Courage", "Honour", "Peace", "Hope", "Justice", "Progress",
  "Strength", "Wisdom", "Freedom", "Bread", "Harvest", "Harbour", "Dawn", "Kinship", "Patience", "Truth",
  "Industry", "Welcome", "Home", "Song", "Light", "Salt", "Stone", "Rivers", "Fields", "Learning",
  "Craft", "Plenty", "Resolve", "Friendship", "Tides", "Kindness",
]
export const MOTTO_PAIRS: [string, string][] = [
  ["river", "shores"], ["sky", "roads"], ["sea", "harbours"], ["root", "branches"], ["sun", "seasons"],
  ["flag", "voices"], ["hearth", "doors"], ["land", "songs"], ["people", "hands"], ["road", "travellers"],
]
export const MOTTO_THINGS = ["Salt", "Sky", "Bread", "Song", "Stone", "Tide", "Hearth", "Harvest", "Lantern", "Oak", "Wind", "Ember", "Anchor", "Plough"]
export const MOTTO_SIMILES: [string, string][] = [
  ["Steady", "hills"], ["Patient", "river"], ["Bright", "morning"], ["Strong", "oak"], ["Free", "wind"],
  ["Deep", "sea"], ["Warm", "hearth"], ["Open", "harbour"], ["Tall", "pines"], ["Constant", "tide"],
]
export const MOTTO_EVER = ["onward", "upward", "steady", "kind", "watchful", "forward", "together"]
export const MOTTO_VERBS = ["Stand", "Build", "Rise", "Sing", "Grow", "Sail", "Climb", "Row"]
export const MOTTO_STRENGTH = ["kindness", "many hands", "the harvest", "each other", "patience", "the long view", "our roots"]
export const MOTTO_AFTER: [string, string][] = [["Light", "the storm"], ["Calm", "the storm"], ["Spring", "the long winter"], ["Harvest", "the rain"], ["Home", "the voyage"]]

// Anthem titles.
export const ANTHEM_ADJ = ["Northern", "Southern", "Eastern", "Western", "Golden", "Silver", "Green", "Quiet", "High", "Long", "Bright", "Far", "Morning", "Wide"]
export const ANTHEM_PLACE = ["Shore", "Coast", "Hills", "Valley", "Harbour", "Plains", "Rivers", "Mountains", "Islands", "Fields", "Forest", "Sea", "Sky", "Lakes", "Meadows"]
export const ANTHEM_GROUPS = ["Lantern-Bearers", "Ferry Crews", "Shepherds", "Builders", "Mapmakers", "Bell-Ringers", "Harvesters", "Lighthouse Keepers", "Weavers", "River Pilots"]
export const ANTHEM_ODES = ["the Morning", "the First Harvest", "the Open Sea", "the Founders", "the Northern Lights", "the Long Summer", "the Homecoming", "the Rain"]
export const ANTHEM_LINES = [
  "The Rivers Remember", "The Harbour Lights", "When the Tide Comes Home", "The Long Road Home", "The Hills Are Singing",
  "Bells Across the Water", "Morning Over the Rooftops", "The Lantern and the Shore", "Where the Rivers Meet", "The Fields at Dawn",
]
/** With the country's name: "Song of Valoria". {N} is the name, {P} its people. */
export const ANTHEM_NAMED = ["Song of {N}", "O {N}", "{N}, Our Home", "Rise, {N}", "Dawn Over {N}", "We Are {P}", "The {N} Song", "Hymn for {N}"]

// What the colours stand for. Several each, so two rolls rarely read the same.
export const COLOUR_MEANINGS: Record<string, string[]> = {
  red: ["courage", "the courage of its founders", "the struggle for freedom", "the warmth of its people", "valour", "the fire of its forges", "the blood of its heroes"],
  maroon: ["endurance", "the red earth", "its long history", "the strength of its people", "sacrifice"],
  orange: ["the harvest", "the evening sun", "energy", "the autumn woods", "its busy markets"],
  gold: ["the sun", "wealth", "the wheat fields", "good harvests", "prosperity", "the sunlit plains", "its sandy beaches"],
  yellow: ["the sun", "the wheat fields", "joy", "the sunlit plains", "hope"],
  green: ["the forests", "the land", "the fields", "hope", "the valleys", "its farmland", "the meadows", "growth"],
  teal: ["the lagoons", "the coast", "the reefs", "the shallow sea"],
  "light blue": ["the sky", "the rivers", "the lakes", "the open sky", "the glaciers", "freedom"],
  blue: ["the sea", "the sky", "the rivers", "loyalty", "the ocean", "the lakes", "the harbour"],
  purple: ["dignity", "the heather hills", "the mountains at dusk", "wisdom"],
  pink: ["kindness", "the dawn", "the blossom season", "friendship"],
  brown: ["the earth", "the farmland", "the hills", "hard work"],
  white: ["peace", "the snow on the peaks", "honesty", "the chalk cliffs", "unity", "a fresh start", "the salt flats"],
  silver: ["the rivers", "the moon", "the mist on the hills", "its mines"],
  grey: ["the stone of its mountains", "resilience", "the granite hills", "the morning fog"],
  black: ["the people", "the dark soil", "hardship overcome", "the rich soil", "strength", "the long winters"],
}

/** Places a colour brings to mind, for mottos ("By the sea, for the sea"). */
export const COLOUR_PLACES: Record<string, string[]> = {
  blue: ["sea", "river", "lake", "coast", "harbour", "tide"], "light blue": ["sky", "river", "lake"], teal: ["coast", "sea"],
  green: ["forest", "fields", "valley", "hills", "meadows"], white: ["mountains", "shore"], gold: ["fields", "plains"],
  yellow: ["fields", "plains"], orange: ["fields"], brown: ["hills", "fields"], black: ["mountains"], silver: ["river", "mountains"],
}

/** What a symbol on the flag stands for. `many` takes {n}: "the three stars for its three provinces". */
export interface SymbolMeaning { noun: string; plural?: string; one: string[]; many?: string[] }
export const SYMBOL_MEANINGS: Record<string, SymbolMeaning> = {
  star: { noun: "star", plural: "stars", one: ["unity", "hope", "a guiding light", "a bright future", "independence"],
    many: ["its {n} provinces", "its {n} islands", "its {n} founding towns", "its {n} rivers", "its {n} regions"] },
  sun: { noun: "sun", one: ["a new dawn", "warmth", "the long summers", "a bright future", "energy"] },
  disc: { noun: "disc", one: ["the sun", "the full moon", "unity"] },
  ring: { noun: "ring", one: ["unity", "a promise kept", "its people joined together"] },
  crescent: { noun: "crescent", one: ["progress", "a new beginning", "the rising moon"] },
  crescentstar: { noun: "crescent and star", one: ["progress and hope", "a new beginning"] },
  cross: { noun: "cross", one: ["the union of its regions", "the crossroads of trade", "steadfastness"] },
  saltire: { noun: "saltire", one: ["the union of its regions", "the meeting of two rivers"] },
  triangle: { noun: "triangle", one: ["equality", "its three founding regions", "the mountains"] },
  diamond: { noun: "diamond", one: ["its riches", "its mines", "endurance"] },
  heart: { noun: "heart", one: ["love of the homeland", "kindness", "a warm welcome"] },
  maple: { noun: "leaf", one: ["the forests", "its trees", "the changing seasons"] },
  shamrock: { noun: "shamrock", one: ["good luck", "the green meadows", "friendship"] },
  laurel: { noun: "laurel wreath", one: ["victory", "peace", "honour"] },
  wheel: { noun: "wheel", one: ["progress", "trade and travel", "industry"] },
  mountains: { noun: "mountains", one: ["standing firm", "its high peaks", "strength"] },
  waves: { noun: "waves", one: ["the sea that feeds it", "its sailors", "the tides"] },
  shield: { noun: "shield", one: ["the defence of its people", "protection", "its proud history"] },
  crown: { noun: "crown", one: ["its long history", "its old kingdom", "sovereignty"] },
  muralcrown: { noun: "mural crown", one: ["its towns and cities", "its builders"] },
  scroll: { noun: "scroll", one: ["its laws", "its founding charter", "learning"] },
  fleur: { noun: "fleur-de-lis", one: ["its heritage", "its gardens"] },
  tower: { noun: "tower", one: ["its strongholds", "steadfastness", "watchfulness"] },
  anchor: { noun: "anchor", one: ["hope", "its sailors", "the harbour that built it"] },
  sword: { noun: "sword", one: ["the defence of freedom", "justice", "courage"] },
  emblem: { noun: "emblem", one: ["its history", "its proud story"] },
  arms: { noun: "coat of arms", one: ["its long history", "its founders"] },
}

/** Generated words (names, capitals, people) must not contain any of these:
 *  rude words in English and nearby languages, slurs, dictators and holy
 *  names, so syllables can never join into one. Lowercase. */
export const BLOCKED = [
  "fuck", "fuk", "shit", "cunt", "kunt", "cock", "dick", "dik", "piss", "twat", "wank", "slut", "whore", "bitch",
  "bastard", "arse", "anus", "anal", "rape", "porn", "sex", "tit", "boob", "penis", "vagin", "clit", "cum", "jizz",
  "spunk", "turd", "crap", "poo", "butt", "bum", "prick", "knob", "bollo", "pussy", "damn", "hell",
  "fag", "dyke", "homo", "tranny", "retard", "nig", "negr", "coon", "spic", "kike", "chink", "gook", "paki", "wog",
  "yid", "wop", "dago", "gyp", "jap", "hun",
  "nazi", "hitl", "reich", "fuhr", "ostmark", "aryan", "isis", "jihad", "kkk", "stalin", "lenin", "putin",
  "trump", "obama", "biden", "musso", "franco",
  "allah", "jesus", "christ", "satan", "lucifer", "buddha", "krishna", "vishnu", "shiva", "yahweh", "jehov",
  "moham", "muham", "zion",
  "puta", "puto", "merd", "cazz", "culo", "kurw", "pizd", "chuj", "huj", "blya", "fotz", "scheis", "kak", "pene",
]

/** Real places the syllables could spell, kept off the list of names. Real
 *  countries are checked against the app's own list as well. Checked against
 *  every name and capital the six languages can make (2026-11-30): Greek
 *  islands (Naxos, Andros, Delos, Melos, Leros), Scandinavian regions and
 *  towns (Halland, Vestland, Hedmark, Lyngby), Falmouth, Savona, Valona (Vlorë),
 *  Valetta (a common spelling of Valletta), Zelenograd, Krasnograd, Waimea,
 *  Tambora and Corona. Small villages that happen to match are left alone. */
export const AVOID = [
  "valencia", "moravia", "corsica", "kosovo", "sofia", "tirana", "riga", "lima", "malta", "kenya", "tonga", "samoa", "palau", "nauru",
  "naxos", "andros", "delos", "melos", "leros", "halland", "vestland", "hedmark", "lyngby", "falmouth", "savona", "valona", "valetta",
  "zelenograd", "krasnograd", "waimea", "tambora", "corona",
]
