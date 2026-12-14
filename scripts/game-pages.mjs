// The words on each game's own page, /play/<id>/ (built by scripts/prerender.mjs),
// and on its share image (public/og/games/<id>.jpg, drawn by scripts/og/games.mjs).
// One entry per game and tool in src/ui/registry.ts; scripts/seo.test.mjs fails
// if one is missing.
//
//   tagline  follows the game's name in the page title, "Flagle: guess the flag
//            in six tries | Globalio", and sits under the name on the share image
//   how      "How to play": two to four sentences, written from the game's own
//            screen, so check them against it when a game changes
//   genre    schema.org genre, for the page's structured data
//
// Plain JavaScript with no imports, so Node (the prerender) and the browser
// (the share-image page Vite serves) can both load it.

export const GAME_PAGES = {
  flags: {
    tagline: "learn every country's flag, set by set",
    how: 'Pick the whole world or one continent, and every flag in it comes up once for you to name from four choices. A flag you name right counts as learned, and learning every flag in a set earns its crown. Each continent also has a quiz on the flags of vanished states from that part of the world, and a row at the top opens the identity flag sets.',
    genre: ['Educational', 'Quiz'],
  },
  flashcards: {
    tagline: 'study flags one card at a time',
    how: 'Choose a deck: every country, one region, the state and province flags of one country, or a Codex deck such as micronations or former states. Tap a card to turn it over and see the name and a fact, and swipe to go on to the next. When you feel ready, Quiz Me tests you on the same flags.',
    genre: ['Educational', 'Flashcards'],
  },
  historical: {
    tagline: 'name the flags of vanished states',
    how: 'Each round shows the flag of an empire, kingdom or republic that no longer exists. Pick the state that flew it from four choices. Once you answer, you see when it existed and what became of it. Six rounds a game.',
    genre: ['Educational', 'History', 'Quiz'],
  },
  identity: {
    tagline: 'pride, ethnic and micronation flags',
    how: 'Pick a deck: pride flags, separatist movements, civic and ideological flags, micronations, pan-national and ethnic flags, indigenous peoples, or signal and maritime flags. Each round shows a flag from that deck for you to name from four choices, followed by the story behind it. Six rounds a game.',
    genre: ['Educational', 'Quiz'],
  },
  provinceroulette: {
    tagline: "spin a flag, name where it's from",
    how: 'Spin the flag of a state, province or region, then place it in three steps: its continent, its country, then its own name. Spin from the whole world, one continent or one country. Every right answer moves you a step closer, and the run ends at your third miss.',
    genre: ['Educational', 'Quiz'],
  },
  substumper: {
    tagline: 'state and province flag quiz',
    how: 'Start by picking a mode. Whose is it? deals flags of states and provinces from around the world, and for each one you choose the country it belongs to. Name it deals flags from a country or continent you pick, and every option comes from the same country as the answer, so you have to recognize the flag itself rather than guess from the names.',
    genre: ['Educational', 'Quiz'],
  },
  funfact: {
    tagline: "short facts about the world's flags",
    how: 'Choose a set of flags to read about, such as countries, micronations or former states. Each card shows one flag with a short note on what it means or where it came from. Go forward or back through the shuffled cards for as long as you like.',
    genre: ['Educational', 'Trivia'],
  },
  worldcup: {
    tagline: 'flags and history of all 48 nations',
    how: 'Swipe, or tap the arrows, through the 48 nations playing the 2026 World Cup. Each card shows the flag, a short description of the country and the flags it has flown through history. Tap one to open that country in the Codex.',
    genre: ['Educational', 'Sports'],
  },
  gacha: {
    tagline: 'pull a flag a day, collect them all',
    how: 'Come back once a day for a free pull from the album you choose: the 197 country flags, or the flags of the 50 US states, Japan\'s 47 prefectures and six more countries\' regions. Each flag is revealed like a trading card, and is common, rare or legendary. Most pulls are a flag you still need, and a duplicate gives you a spare: spares trade in for any missing flag you pick. Finish a continent, the whole world or an album to earn its badge.',
    genre: ['Collection', 'Casual'],
  },
  flagfusion: {
    tagline: 'one flag made from three countries',
    how: "Look at the made-up flag and work out where each part came from: the layout, the emblem and the colors each belong to a different country. Type a country into each of the three boxes. You can make five mistakes in all, shared between the boxes, and if several countries share a layout or a set of colors, any of them is right.",
    genre: ['Puzzle', 'Quiz'],
  },
  silhouette: {
    tagline: 'name the flag from its shadow',
    how: "Each flag starts almost black, with its colors drained away. Type the country you think it is: naming it at the darkest stage scores 1,000 points, and every wrong guess lightens the flag a step and lowers the prize. Five flags a game, and a flag you can't name by the last stage is revealed.",
    genre: ['Puzzle', 'Quiz'],
  },
  thecrop: {
    tagline: 'name the flag from a close-up',
    how: 'You see a tight crop of one flag, zoomed in six times on a random spot. Type a country: each wrong guess zooms out a step, so more of the flag comes into view. You have five wrong guesses before the whole flag is shown.',
    genre: ['Puzzle', 'Quiz'],
  },
  thepeel: {
    tagline: 'scratch off the cover and name the flag',
    how: 'A flag is hidden under a dark cover. Scratch it away with a small, medium or large brush, and guess the country as soon as you think you know it. The less you uncovered, the more a right answer scores, up to 1,000 points under 5%. Name flag after flag to build a streak; one wrong guess ends it.',
    genre: ['Puzzle', 'Quiz'],
  },
  composer: {
    tagline: 'uncover the flag one tile at a time',
    how: 'A flag is hidden under a grid of tiles. Type a country: every guess flips a tile, and a guess closer to the hidden flag flips a more useful one. Solve it to go up a level, where the next flag hides under more, smaller tiles.',
    genre: ['Puzzle', 'Quiz'],
  },
  flagstudio: {
    tagline: 'design your own flag in your browser',
    how: 'Start from any real flag or a blank layout. Tap any part to recolor it, add stars, suns, crescents and national emblems, and resize or rotate them. When it is done, download a PNG or an SVG or share a link to it; your flags are saved on your own device.',
    genre: ['Design', 'Creative'],
  },
  postermaker: {
    tagline: 'lay out flags as a poster to print',
    how: 'Pick a ready-made set, like the flags of Europe, US states or Nordic crosses, or choose your own flags from the whole Codex. Choose rectangles, squares or circles, the columns, a title and a background, then download a print-size PNG or PDF. Flags with a Nazi swastika are left out.',
    genre: ['Design', 'Creative'],
  },
  buildflag: {
    tagline: 'put the bands in the right order',
    how: "You get a country's name and a blank flag in its layout. Drag a color onto each band, or tap a color and then the band; any color can go in as many places as you need. Confirm when every part is filled to see how many you got right.",
    genre: ['Puzzle'],
  },
  geopaint: {
    tagline: 'mix the missing color of a flag',
    how: "One part of a flag is left for you to paint, like the gold cross on Sweden's flag. Mix its color with the hue, saturation and lightness sliders and watch the flag change as you go. Check it to see how close you got, as a percentage, then move on and build your average.",
    genre: ['Puzzle', 'Art'],
  },
  sketchflag: {
    tagline: 'draw a flag from memory',
    how: "You're given a country and a blank canvas. Draw its flag from memory with a brush and a paint bucket in eight colors, with an eraser and undo if you slip. When you're done, the real flag is laid over your sketch with a score for how closely they match.",
    genre: ['Drawing', 'Puzzle'],
  },
  flagoutline: {
    tagline: 'guess the flag from its outlines',
    how: 'The flag starts as little more than its outlines, with a faint hint of color. Type a country: each wrong guess bleeds in more color. You have six guesses, and only a real country name uses one up, so a typo costs nothing.',
    genre: ['Puzzle', 'Quiz'],
  },
  frankenflag: {
    tagline: 'name every piece of a stitched flag',
    how: 'Each round stitches pieces of different flags into one, and you type the country behind every piece. It starts with top and bottom halves, then left and right halves, corner-to-corner triangles, thirds, and finally quarters from four flags. Thirteen pieces over five rounds, and your best is kept.',
    genre: ['Puzzle', 'Quiz'],
  },
  flagbracket: {
    tagline: 'vote your favorite flag to the top',
    how: 'Choose which flags play: any mix of continents and Codex sections, such as pride flags or micronations, all of them or a random draw. Flags meet two at a time in a knockout bracket, and you tap the one you like more. Keep voting round by round until one flag is your champion.',
    genre: ['Casual', 'Voting'],
  },
  tierlist: {
    tagline: 'rank flags from S to F',
    how: 'Pick a list: the whole world, one region, or flags beyond countries such as pride flags, micronations or international organizations. Drag each flag into a tier from S to F, or tap a flag and then a tier. Each list is saved on your device, so you can come back and change your mind.',
    genre: ['Casual', 'Ranking'],
  },
  oddoneout: {
    tagline: "find the flag that doesn't belong",
    how: "Four flags and one question, such as which country is not landlocked, not in the EU or not from Africa. Three of the flags fit and one doesn't: tap the impostor. The odd one is picked to blend in, so you need to know the countries, not only the colors. Five rounds a game.",
    genre: ['Puzzle', 'Quiz'],
  },
  lookalikes: {
    tagline: 'pick the right flag from its twins',
    how: "You're given a country's name and four flags that look almost the same. Pick the right one: every wrong option is a real lookalike, so it comes down to a shade, a stripe or an emblem. Five rounds a game.",
    genre: ['Puzzle', 'Quiz'],
  },
  flagdna: {
    tagline: 'guess the mystery flag by its traits',
    how: "Type any country to test it against a hidden flag. Its traits, such as colors, stripes and symbols, are marked as shared with the mystery flag, the other way round, or missing, with a note on whether it's in the same region and a match score. Narrow it down and name the flag within six guesses.",
    genre: ['Puzzle', 'Deduction'],
  },
  flaggrid: {
    tagline: 'name a country that fits two rules',
    how: "Each row and each column of the 3×3 grid has a rule, such as “Has a star”, “Africa” or “Landlocked”. Tap a square and type a country that fits both its row and its column; you have nine guesses, a wrong one included, and each country can be used once. At the end you see how many countries fit each square and how rare each of your picks was, scored by how small the country is next to the other answers. Everyone gets the same grid, and a new one comes every day.",
    genre: ['Puzzle', 'Daily'],
  },
  dailydig: {
    tagline: 'the rarer your answer, the deeper you dig',
    how: "Five questions a day, the same for everyone, such as naming a flag with a star or a country whose capital isn't its biggest city. Type an answer: the rarer it is, the more points it scores, from 10 for what most players say to 100 for what almost nobody does, and the deeper your drill digs towards the Earth's core. Each question has 30 seconds of fuel and two tries. Reach the inner core to join the Inner Core Club.",
    genre: ['Puzzle', 'Trivia', 'Daily'],
  },
  symbolhunt: {
    tagline: 'find every flag with a symbol',
    how: 'Each round names a symbol, such as a sun, a bird or a crescent, and shows a grid of 15 flags. Tap every country flag that carries it, then check your picks. A few flags in the grid are not countries at all, and they never count. Five rounds a game.',
    genre: ['Puzzle'],
  },
  flagfamilies: {
    tagline: 'sort flags into their families',
    how: 'Each round pairs two families of flags, such as Nordic crosses and Pan-African colors, and deals a mix of flags from both. Drag each flag into its family, or tap a flag and then a family, and check your sort; if it is wrong, try again. Five rounds a game.',
    genre: ['Puzzle'],
  },
  spoterror: {
    tagline: 'tap where the flag is wrong',
    how: 'One detail of each flag has been doctored. Tap where you think the mistake is and lock it in, then compare the doctored flag with the real one. Each find adds to your streak and a miss resets it, and the longer the streak runs, the smaller the mistakes get.',
    genre: ['Puzzle'],
  },
  forgery: {
    tagline: 'is this flag real or doctored?',
    how: "A deck of 20 flags: 11 are genuine and 9 have been doctored. Swipe right if a flag is correct and left if it has been tampered with, or use the two buttons. At the end you see your score and how many forgeries you caught.",
    genre: ['Puzzle'],
  },
  connections: {
    tagline: 'sort 16 tiles into four groups',
    how: "Sixteen tiles show a country, a capital, a flag or a country's own name for itself. Select four tiles you think belong together and submit them; find all four hidden groups to win. You can make six mistakes and take three free hints, and while the game is in beta a new puzzle arrives every two weeks.",
    genre: ['Puzzle', 'Word'],
  },
  geo: {
    tagline: 'name the country from its shape',
    how: "Each question shows a country's outline on its own, with no map around it. Pick the country from four choices, or switch to Type-in and name it yourself. Ten countries a game.",
    genre: ['Geography', 'Quiz'],
  },
  bordermap: {
    tagline: 'name every neighbor of a country',
    how: 'A country is shown on the map with its flag and name, and a counter says how many neighbors it has. Type the countries that share a land border with it, and each one you name is filled in on the map. Find them all, or give up and see the ones you missed.',
    genre: ['Geography', 'Quiz'],
  },
  borderchain: {
    tagline: 'connect two countries by land',
    how: 'You get a start country and a goal three to five borders away. Type a neighbor of the last country on your route, one hop at a time, until you reach the goal. The shortest route is shown as par to aim for, and you can give up and see it.',
    genre: ['Geography', 'Puzzle'],
  },
  continentsort: {
    tagline: 'sort flags by continent in a minute',
    how: 'A flag and its country appear; tap where it belongs: Europe, Africa, Asia, the Americas, Oceania or the Middle East. Each answer flashes right or wrong and the next flag comes straight up. Sort as many as you can before the 60-second timer runs out.',
    genre: ['Geography', 'Speed'],
  },
  reversequiz: {
    tagline: 'see the name, pick the flag',
    how: "Each question names a country, and you pick its flag from four. Where it can, the game fills the wrong options with that flag's lookalikes and neighbors, so a quick glance isn't enough. Ten countries a game.",
    genre: ['Quiz'],
  },
  capitalquiz: {
    tagline: 'name the capital of each country',
    how: "Each question names a country and its region; pick its capital from four cities. Up to two of the wrong answers are real cities in that same country, so knowing its biggest city isn't always enough. Ten countries a game.",
    genre: ['Geography', 'Quiz'],
  },
  abroad: {
    tagline: 'name countries and cities from foreign names',
    how: "Switch between Countries and Cities, then name each place from what another language calls it: Allemagne, Niemcy and Saksa are all Germany. Pick from four answers, or type it for double points, on easy, medium or hard. Get ten right before your third strike to win; the stranger the name, the more it's worth.",
    genre: ['Language', 'Geography', 'Quiz'],
  },
  nativenames: {
    tagline: 'name the country from its own name',
    how: "Each round shows what a country calls itself, like Suomi or Sakartvelo, with a Latin spelling under names in other scripts. Pick the country from four, or type it for double points. Get ten right before your third strike to win; names further from English are worth more.",
    genre: ['Language', 'Geography', 'Quiz'],
  },
  demonyms: {
    tagline: 'what do you call someone from Naples?',
    how: 'A place comes up, from a city or region to a whole country, and you say what its people are called: Mancunian for Manchester, Haligonian for Halifax. Choosing from four scores points and typing the word yourself scores double, but watch for options that are real demonyms of somewhere else. Win by getting ten right before three strikes, on easy, medium or hard.',
    genre: ['Language', 'Trivia'],
  },
  statclash: {
    tagline: "compare two countries' stats",
    how: 'Two countries, one question: which has more people, the bigger area, more land neighbors, or more people per square kilometer? Tap your pick to see both figures. Each right answer adds to your streak, and one wrong answer ends the run.',
    genre: ['Geography', 'Trivia'],
  },
  prideroulette: {
    tagline: 'name the pride flag',
    how: "A pride flag appears and you pick its name from four. Choose a round of ten or play every flag in the set. Missing one doesn't stop the round, so you always reach the end, see your score and try to beat your best for that length.",
    genre: ['Educational', 'Quiz'],
  },
  uscityflags: {
    tagline: 'name the American city from its flag',
    how: 'Each round shows the flag of a US city, and you pick the city that flies it from four names. Eight flags a round, and your score at the end.',
    genre: ['Quiz'],
  },
  language: {
    tagline: 'name it from one sentence',
    how: "Read a sentence and pick the language it's written in from four choices. The wrong answers usually share its writing system, so recognizing the alphabet isn't enough. Choose easy, medium, hard or extreme, from Spanish and French up to Latin, Sanskrit and Gothic; ten sentences a game.",
    genre: ['Language', 'Quiz'],
  },
  spoken: {
    tagline: 'name the country from its languages',
    how: "Read the pie: one country's languages and their shares, from its most recent census or survey, with the year. Pick the country from four, or type it for double points. Easy and medium label every slice with its language, while hard labels only the families, such as Romance or Bantu. Win by getting ten right before three strikes.",
    genre: ['Language', 'Geography', 'Quiz'],
  },
  whosearms: {
    tagline: 'name the country from its coat of arms',
    how: "Each round shows the coat of arms, emblem or seal a country uses today. On easy you pick from four well-known countries, on medium from four in one region, and on hard you type the name. Ten rounds a game, and after each answer the country's flag appears beside its arms.",
    genre: ['Heraldry', 'Quiz'],
  },
  realorbot: {
    tagline: 'real flag or computer-made fake?',
    how: "Each card is either a real country flag or one of 1,500 fakes made by a computer. Swipe right if you think it's real and left if it's a fake, or use the buttons. Each right call adds to your streak, and the first wrong one ends the run.",
    genre: ['Quiz', 'Casual'],
  },
  twotruths: {
    tagline: 'spot the lie about a country',
    how: "Each round shows a country's flag and name with three statements about it: its capital, its region, its borders, or how its size or population compares with another country. Two are true and one is false. Tap the lie; six rounds a game.",
    genre: ['Trivia', 'Quiz'],
  },
  deadoralive: {
    tagline: "is this flag still flown, or has it vanished?",
    how: "A flag appears without its name. Decide whether it is still flown today or vanished with the state or government that used it, and the answer shows whose flag it was. Each right call adds to your streak, and one wrong call ends the run.",
    genre: ['History', 'Trivia'],
  },
  lineage: {
    tagline: 'name the country from its old flags',
    how: "An old flag is shown, the start of a country's flag history, and you name the modern country it led to, from four choices or typed for double points. If you're stuck, reveal the next flag in the line for fewer points; naming it from the oldest flag alone scores the most. Six rounds a game.",
    genre: ['History', 'Quiz'],
  },
  timeline: {
    tagline: "put a country's flags in order",
    how: "Each round names a country and shuffles the flags it has used through history. Tap or drag them into order, oldest to newest, then lock in your answer to see which you placed right. Five countries a game.",
    genre: ['History', 'Puzzle'],
  },
  gauntlet: {
    tagline: 'name every flag with one life',
    how: 'Pick the whole world or one region, then name every flag in it, one after another, from four choices. One wrong answer ends the run. Your best is kept for each region, and clearing one records the day you passed it.',
    genre: ['Quiz', 'Challenge'],
  },
  challenge: {
    tagline: 'master state and province flags',
    how: "Pick a continent, then a country, and name the flags of its states, provinces or regions. Each round shows up to ten of them, and you pick each flag's name from four choices. Work through the countries one by one until you know them all.",
    genre: ['Educational', 'Quiz'],
  },
  flagle: {
    tagline: 'guess the flag in six tries',
    how: 'There is a new mystery flag every day. Guess any country, and your guess is checked on its colors, horizontal stripes, vertical stripes, cross, star, crescent, emblem and region: green is a match, and yellow means some of the colors are shared. Find the flag in six guesses; your guesses stay saved until the next puzzle.',
    genre: ['Puzzle', 'Daily'],
  },
  capitalmatch: {
    tagline: 'pair each flag with its capital',
    how: 'Five flags and five capital cities are shuffled side by side. Tap a flag and then its capital to pair them; a wrong pair counts as a mistake. Four boards a game, 20 capitals in all.',
    genre: ['Geography', 'Quiz'],
  },
  higherlower: {
    tagline: 'which flag trait is more common?',
    how: 'Two kinds of flag face off, such as flags with red against flags from Africa, or flags with a star against flags with vertical stripes. Tap the one you think covers more countries. Each right answer adds to your streak, and a wrong one sends it back to zero.',
    genre: ['Trivia'],
  },
  oddborder: {
    tagline: "spot the country that isn't a neighbor",
    how: "Each round names a country and shows four others. Three share a land border with it and one doesn't: tap the one that doesn't. Six rounds a game.",
    genre: ['Geography', 'Quiz'],
  },
  describeit: {
    tagline: 'name the flag from a description',
    how: 'There is no picture, only clues: the colors, whether it has stripes, a star or an emblem, and a tip about it. Type the country you think it is; every wrong guess reveals another clue, and the fewer clues you need, the more you score. Five flags a game.',
    genre: ['Puzzle', 'Quiz'],
  },
  atlas: {
    tagline: 'guess the year an old world map was made',
    how: 'Each map is a real one, printed somewhere between 1784 and 2015, with its date covered up. Zoom in on its borders, colonies and place names, then guess the year: the exact year scores 1,000 points, and the further off you are, the fewer you get. Everyone plays the same map each day, and the archive holds the rest for practice.',
    genre: ['History', 'Geography', 'Daily'],
  },
  flagnews: {
    tagline: 'the latest flag changes, with sources',
    how: 'Scroll the stories, newest first, or use the chips to show only changed flags, new flags or votes. Each story sets the old and new flags side by side, says what happened and links to the reports it is based on.',
    genre: ['News', 'Reference'],
  },
  flagmap: {
    tagline: 'flags of the world, glued to the map',
    how: "Drag to spin the globe, pinch or scroll to zoom, and tap a country to glide in to its states, provinces or regions; keep tapping to reach counties, districts and towns where the map has them. Zoom out past a level, tap the breadcrumb or press Back to go up again. Tap a place with nothing below it for a card with its flag, where the flag and the outline come from, and a link to report a wrong or missing flag. The Map / Globe switch swaps the globe for a flat map, and Label shows names in place of the painted flags.",
    genre: ['Reference', 'Geography'],
  },
  flagidentifier: {
    tagline: 'describe a flag, find its name',
    how: "Answer up to four questions about the flag you saw: what kind of flag it might be, its layout, its colors and anything on it, like a star, a sun or a coat of arms. Every flag that fits is listed, best match first, from countries and US states to cities, historical flags and pride flags. Flags are ranked rather than filtered, so one color remembered wrong doesn't hide the answer.",
    genre: ['Reference'],
  },
  explore: {
    tagline: 'see the flags other players made',
    how: "Switch between three lists: this week's favorites, the all-time favorites and the newest posts. Like the flags you love, or remix one to open it in Flag Studio as the start of your own. You can post one flag of your own each week.",
    genre: ['Creative', 'Community'],
  },
}
