import { fp } from "./flagUrl"

// Former U.S. state flags, for the Codex section of that name (below Coats of
// arms): flags states flew before their current one. Checked by hand
// (2026-11) against each state's English Wikipedia flag article and the
// "Former state flags" gallery in "Flags of the U.S. states and territories";
// years are the years each flag was in use. Images and credits are from
// Wikimedia Commons (public domain or Creative Commons; the credit is the
// file page's author field). Flags that only changed in standardisation
// (a redrawn seal, a new shade) are left out; so are short-lived Civil War
// secession flags, except Mississippi's Magnolia Flag, which today's flag
// echoes. The research log lists each source.
//
// Each fp("…") is resolved at build time (scripts/flag-urls.mjs), so this
// module stays small; scripts/data.test.mjs checks flagUrl against `file`.

export interface FormerStateFlag {
  /** "mississippi-1894" */
  id: string
  state: string
  /** Years in use. */
  from: number
  to: number
  /** Only the back of the flag changed (Massachusetts' pine tree). */
  side?: "reverse"
  /** The file on Wikimedia Commons. */
  file: string
  flagUrl: string
  /** One sentence: what it looked like and why it changed. */
  note: string
  author: string
  /** "Public domain", "CC BY-SA 4.0"… */
  licence: string
}

export interface CurrentStateFlag { flagUrl: string; since: number }

const f = (state: string, from: number, to: number, file: string, flagUrl: string, note: string, author: string, licence: string, side?: "reverse"): FormerStateFlag => ({
  id: `${state.toLowerCase().replace(/[^a-z]+/g, "-")}-${from}${side ? "-reverse" : ""}`,
  state, from, to, ...(side ? { side } : {}), file, flagUrl, note, author, licence,
})

const PD = "Public domain"

/** Oldest first within each state, states A–Z. */
export const FORMER_STATE_FLAGS: FormerStateFlag[] = [
  f("Arkansas", 1913, 1923, "Flag of Arkansas (1913–1923).svg", fp("Flag_of_Arkansas_(1913–1923).svg"),
    "Willie Hocker's winning design: the diamond, with the state's name and three blue stars, one above it and two below.", "Zscout370", "CC BY-SA 3.0"),
  f("Arkansas", 1923, 1924, "Flag of Arkansas (1923).svg", fp("Flag_of_Arkansas_(1923).svg"),
    "The legislature added a fourth star for the Confederacy, two above the name and two below; a year later the stars were moved to today's places.", "Zscout370", "CC BY-SA 3.0"),
  f("Colorado", 1907, 1911, "Flag of Colorado (1907–1911).svg", fp("Flag_of_Colorado_(1907–1911).svg"),
    "A blue state banner with the coat of arms, approved in 1907 and repealed by the 1911 law that brought in today's flag.", "Ali Zifan", PD),
  f("Florida", 1868, 1900, "Flag of Florida (1868–1900).svg", fp("Flag_of_Florida_(1868–1900).svg"),
    "The state seal on a plain white field, until voters added the red saltire in the election of November 1900.", "Tcfc2349", "CC BY-SA 4.0"),
  f("Georgia", 1879, 1902, "Flag of the State of Georgia (1879–1902).svg", fp("Flag_of_the_State_of_Georgia_(1879–1902).svg"),
    "Georgia's first official flag: a plain blue band at the hoist beside red, white and red stripes.", "Zscout370", PD),
  f("Georgia", 1920, 1956, "Flag of the State of Georgia (1920–1956).svg", fp("Flag_of_the_State_of_Georgia_(1920–1956).svg"),
    "The state seal on the blue band, beside the red, white and red stripes.", "Guilherme Paula", PD),
  f("Georgia", 1956, 2001, "Flag of the State of Georgia (1956–2001).svg", fp("Flag_of_the_State_of_Georgia_(1956–2001).svg"),
    "The seal beside the Confederate battle flag, adopted in 1956 by a legislature that a 2000 state Senate report describes as devoted to preserving segregation.", "Zscout370", PD),
  f("Georgia", 2001, 2003, "Flag of the State of Georgia (2001–2003).svg", fp("Flag_of_the_State_of_Georgia_(2001–2003).svg"),
    "Governor Roy Barnes's replacement, the seal above a ribbon of five historic flags; unpopular, it gave way in 2003 to today's flag, which won a 2004 referendum.", "", PD),
  f("Illinois", 1915, 1970, "Flag of Illinois (1915-1969).svg", fp("Flag_of_Illinois_(1915-1969).svg"),
    "The eagle and shield from the state seal on white, without the state's name, added in 1970 after a petition by Chief Petty Officer Bruce McDaniel.", "Permjak", PD),
  f("Kansas", 1927, 1961, "Flag of Kansas (1927–1961).svg", fp("Flag_of_Kansas_(1927–1961).svg"),
    "Hazel Avery's sunflower and state seal on blue, before the word KANSAS was added beneath them in 1961.", "Denelson83", PD),
  f("Louisiana", 1912, 2006, "Flag of Louisiana (1912–2006).svg", fp("Flag_of_Louisiana_(1912–2006).svg"),
    "The pelican feeding her young, drawn freely and often without the three drops of blood that a 2006 law required; today's standard drawing followed in 2010.", "Hoshie", PD),
  f("Maine", 1901, 1909, "Flag of Maine (1901–1909).svg", fp("Flag_of_Maine_(1901–1909).svg"),
    "A green pine and a blue North Star on buff. Voters turned down a modern version of it in a 2024 referendum, 55% to 45%.", "DevinCook", PD),
  f("Massachusetts", 1908, 1971, "Flag of Massachusetts (1908-1971).svg", fp("Flag_of_Massachusetts_(1908-1971).svg"),
    "The back of the flag until 1971: a green pine tree on a blue shield. Since then both sides show the state arms.", "RoyFocker 12", "CC BY-SA 4.0", "reverse"),
  f("Michigan", 1865, 1911, "Flag of Michigan (1865–1911, obverse).svg", fp("Flag_of_Michigan_(1865–1911,_obverse).svg"),
    "The state coat of arms on blue, with the U.S. arms on the back; replaced in 1911, as Michigan neared 75 years of statehood.", "HoosierMan1816", PD),
  f("Minnesota", 1893, 1957, "Flag of Minnesota (1893–1957).svg", fp("Flag_of_Minnesota_(1893–1957).svg"),
    "Amelia Hyde Center's design: the state seal in a wreath of moccasin flowers, on white on the front and blue on the back.", "Ali Zifan", PD),
  f("Minnesota", 1957, 1983, "Flag of Minnesota (1957-1983).svg", fp("Flag_of_Minnesota_(1957-1983).svg"),
    "Redesigned for the 1958 centennial with blue on both sides, which made it cheaper and sturdier to make.", "", PD),
  f("Minnesota", 1983, 2024, "Flag of Minnesota (1983-2024).svg", fp("Flag_of_Minnesota_(1983-2024).svg"),
    "The seal redrawn and the blue lightened. Criticism of its clutter and its scene of a settler and a Native American led to today's flag in 2024.", "", PD),
  f("Mississippi", 1861, 1865, "Flag of Mississippi (1861-1865).svg", fp("Flag_of_Mississippi_(1861-1865).svg"),
    "The Magnolia Flag, adopted after secession and declared null and void in 1865. The magnolia returned on today's flag.", "BlinxTheKitty", PD),
  f("Mississippi", 1894, 2020, "Flag of Mississippi (1996–2020).svg", fp("Flag_of_Mississippi_(1996–2020).svg"),
    "Adopted in 1894 with the Confederate battle flag in the canton; the legislature retired it in June 2020, and voters approved today's design that November.", "", PD),
  f("Montana", 1905, 1981, "Flag of Montana (1905–1981).svg", fp("Flag_of_Montana_(1905–1981).svg"),
    "The state seal on blue, like the flag Montana's volunteers carried in the Spanish–American War; the name MONTANA was added above it in 1981.", "Zscout370", PD),
  f("Nevada", 1905, 1915, "Flag of Nevada (1905-1915).svg", fp("Flag_of_Nevada_(1905-1915).svg"),
    "Nevada's first flag, by Governor John Sparks and Colonel Harry Day, celebrated the state's silver and gold.", "Flagvisioner", PD),
  f("Nevada", 1915, 1929, "Flag of Nevada (1915–1929).svg", fp("Flag_of_Nevada_(1915–1929).svg"),
    "Clara Crisler's design with the full-colour state seal: popular, but too costly to make.", "SVG-image-maker", "CC BY 4.0"),
  f("Nevada", 1929, 1991, "Flag of Nevada (1929-1991).svg", fp("Flag_of_Nevada_(1929-1991).svg"),
    "The letters of NEVADA spaced around the star. A 1991 law moved the name below it, as the 1929 lawmakers had meant.", "Ali Zifan", PD),
  f("New Mexico", 1915, 1925, "Flag of New Mexico (1912–1925).svg", fp("Flag_of_New_Mexico_(1912–1925).svg"),
    "Santa Fe mayor Ralph Twitchell's turquoise flag for the 1915 world's fair, with the U.S. flag and the number 47; the Zia sun replaced it in 1925.", "DrRandomFactor", PD),
  f("New York", 1896, 1901, "Flag of New York (1896-1901).svg", fp("Flag_of_New_York_(1896-1901).svg"),
    "The state arms on buff, the colour of New York's regiments in the Revolutionary War; the field turned blue in 1901.", "Fenn-O-maniC", PD),
  f("New York", 1901, 2020, "Flag of New York (1901-2020).svg", fp("Flag_of_New_York_(1901-2020).svg"),
    "The arms on blue, before the motto E pluribus unum was added beneath Excelsior in 2020. Flags like it are still flown.", "State of New York", PD),
  f("Oklahoma", 1911, 1925, "Flag of Oklahoma (1911–1925).svg", fp("Flag_of_Oklahoma_(1911–1925).svg"),
    "A white star bearing 46, for the 46th state, on red; a 1924 contest replaced it, partly because red flags were tied to communism.", "Mysid", PD),
  f("Oklahoma", 1925, 1941, "Flag of Oklahoma (1925–1941).svg", fp("Flag_of_Oklahoma_(1925–1941).svg"),
    "Louise Fluke's Osage shield on blue, before the word OKLAHOMA was added beneath it in 1941.", "Louise Fluke", PD),
  f("Rhode Island", 1877, 1882, "Flag of Rhode Island (1877–1882).svg", fp("Flag_of_Rhode_Island_(1877–1882).svg"),
    "Rhode Island's first official flag: a blue anchor and the word HOPE on a red shield, ringed by 38 blue stars.", "Ali Zifan", PD),
  f("Rhode Island", 1882, 1897, "Flag of Rhode Island (1882–1897).svg", fp("Flag_of_Rhode_Island_(1882–1897).svg"),
    "Thirteen gold stars around a gold anchor on blue, before the white flag of 1897.", "Fry1989", PD),
  f("South Dakota", 1909, 1963, "Flag of South Dakota (1909-1963).svg", fp("Flag_of_South_Dakota_(1909-1963).svg"),
    "Ida McNeil's two-sided flag, a sun on the front and the state seal on the back, which was costly to make.", "DevinCook", PD),
  f("South Dakota", 1963, 1992, "Flag of South Dakota (1963-1992).svg", fp("Flag_of_South_Dakota_(1963-1992).svg"),
    "The seal set inside the sun and ringed by \"The Sunshine State\", which became \"The Mount Rushmore State\" in 1992.", "Ali Zifan", PD),
  f("Tennessee", 1897, 1905, "Flag of Tennessee (1897-1905).svg", fp("Flag_of_Tennessee_(1897-1905).svg"),
    "Made for the 1897 Centennial Exposition, with \"The Volunteer State\" and 16 on red, white and blue bands; this drawing follows a written description.", "", PD),
  f("Utah", 1911, 1913, "Flag of Utah (1911–1913).svg", fp("Flag_of_Utah_(1911–1913).svg"),
    "The governor's flag of 1903, with a white shield, made the official state flag in 1911.", "Flagvisioner", PD),
  f("Utah", 1913, 1922, "Flag of Utah (1913–1922).png", fp("Flag_of_Utah_(1913–1922).png"),
    "A flag made in 1913 for the battleship USS Utah came with the shield in full colour and a gold ring, and the state kept the change.", "National Geographic", PD),
  f("Utah", 1922, 2011, "Flag of Utah (1922–2011).svg", fp("Flag_of_Utah_(1922–2011).svg"),
    "In 1922 a flag maker stitched the year 1847 in the wrong place, and flags copied the mistake for 89 years, until 2011.", "", PD),
  f("Utah", 2011, 2024, "Flag of Utah (2011–2024).svg", fp("Flag_of_Utah_(2011–2024).svg"),
    "The corrected seal flag. The beehive flag replaced it in 2024, but it remains Utah's \"Historic State Flag\".", "Ali Zifan", PD),
  f("Vermont", 1804, 1837, "Flag of Vermont (1804-1837).svg", fp("Flag_of_Vermont_(1804-1837).svg"),
    "A U.S. flag of 17 stars and 17 stripes with VERMONT along the top.", "Michael J. Burrage", PD),
  f("Vermont", 1837, 1923, "Flag of Vermont (1837-1923).svg", fp("Flag_of_Vermont_(1837-1923).svg"),
    "The U.S. stripes with one large star holding Vermont's coat of arms, dropped in 1923 because it was mistaken for the U.S. flag.", "Michael J. Burrage", PD),
  f("West Virginia", 1907, 1929, "Flag of West Virginia (1907-1929).svg", fp("Flag_of_West_Virginia_(1907-1929).svg"),
    "The coat of arms on the front and a rhododendron on the back; in 1929 one design for both sides replaced it, to make it cheaper to produce.", "SVG-image-maker", "CC BY 4.0"),
  f("Wisconsin", 1913, 1981, "Flag of Wisconsin (1913–1981).svg", fp("Flag_of_Wisconsin_(1913–1981).svg"),
    "The state coat of arms on blue, before WISCONSIN and 1848 were added above and below it in 1981, to tell it apart from other blue flags.", "", PD),
]

/** Today's flag of each state above, and the year it took its current form. */
export const CURRENT_STATE_FLAGS: Record<string, CurrentStateFlag> = {
  Arkansas: { flagUrl: fp("Flag_of_Arkansas.svg"), since: 1924 },
  Colorado: { flagUrl: fp("Flag_of_Colorado.svg"), since: 1911 },
  Florida: { flagUrl: fp("Flag_of_Florida.svg"), since: 1900 },
  Georgia: { flagUrl: fp("Flag_of_the_State_of_Georgia.svg"), since: 2003 },
  Illinois: { flagUrl: fp("Flag_of_Illinois.svg"), since: 1970 },
  Kansas: { flagUrl: fp("Flag_of_Kansas.svg"), since: 1961 },
  Louisiana: { flagUrl: fp("Flag_of_Louisiana.svg"), since: 2010 },
  Maine: { flagUrl: fp("Flag_of_Maine.svg"), since: 1909 },
  Massachusetts: { flagUrl: fp("Flag_of_Massachusetts.svg"), since: 1971 },
  Michigan: { flagUrl: fp("Flag_of_Michigan.svg"), since: 1911 },
  Minnesota: { flagUrl: fp("Flag_of_Minnesota.svg"), since: 2024 },
  Mississippi: { flagUrl: fp("Flag_of_Mississippi.svg"), since: 2021 },
  Montana: { flagUrl: fp("Flag_of_Montana.svg"), since: 1981 },
  Nevada: { flagUrl: fp("Flag_of_Nevada.svg"), since: 1991 },
  "New Mexico": { flagUrl: fp("Flag_of_New_Mexico.svg"), since: 1925 },
  "New York": { flagUrl: fp("Flag_of_New_York.svg"), since: 2020 },
  Oklahoma: { flagUrl: fp("Flag_of_Oklahoma.svg"), since: 1941 },
  "Rhode Island": { flagUrl: fp("Flag_of_Rhode_Island.svg"), since: 1897 },
  "South Dakota": { flagUrl: fp("Flag_of_South_Dakota.svg"), since: 1992 },
  Tennessee: { flagUrl: fp("Flag_of_Tennessee.svg"), since: 1905 },
  Utah: { flagUrl: fp("Flag_of_Utah.svg"), since: 2024 },
  Vermont: { flagUrl: fp("Flag_of_Vermont.svg"), since: 1923 },
  "West Virginia": { flagUrl: fp("Flag_of_West_Virginia.svg"), since: 1929 },
  Wisconsin: { flagUrl: fp("Flag_of_Wisconsin.svg"), since: 1981 },
}

/** The file's page on Wikimedia Commons (source, author, licence). */
export const commonsPage = (file: string): string =>
  "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file.replace(/ /g, "_")).replace(/%2C/g, ",").replace(/%28/g, "(").replace(/%29/g, ")")

const LICENCE_URLS: Record<string, string> = {
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
}
export const licenceUrl = (licence: string): string | undefined => LICENCE_URLS[licence]

/** "Mississippi state flag (1894–2020)": the title in the Mega Codex, search and flashcards. */
export const stateFlagTitle = (x: FormerStateFlag): string =>
  `${x.state} state flag${x.side ? ", reverse" : ""} (${x.from}–${x.to})`
