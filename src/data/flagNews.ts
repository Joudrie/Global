import { fp } from "./flagUrl"

// Flag News: a short note every time a country (or a state, or a group of
// countries) changes its flag, votes on one, or gets a new one. Newest first.
// Every item is checked against at least two independent sources (official
// texts, news reports, Wikipedia with its citations); nothing that couldn't be
// confirmed goes in. Keep each body to one plain paragraph of 2–4 sentences.
//
// Pictures: the app's own files where we have them (/cf/ and /flags/wm/ copies,
// via fp(), which the build resolves ahead of time), otherwise the Wikimedia
// Commons file, which scripts/flags/cf self-hosts on its next run.
// scripts/flagnews.test.mjs checks the dates, order, sources and pictures.
// Dates show as "January 5, 2025" (formatDate in data/changelog.ts).

export type FlagNewsKind = "changed" | "new" | "proposed" | "vote" | "restored"

export interface FlagNewsItem {
  id: string
  /** The day it happened, YYYY-MM-DD. */
  date: string
  title: string
  /** Where: a country, territory, state or group of countries. */
  place: string
  /** ISO code, only for a country in FLAGS (data/flags.ts). */
  code?: string
  kind: FlagNewsKind
  body: string
  /** The flag before, or the one that wasn't chosen. */
  oldFlag?: string
  /** The flag after, or the one in use. */
  newFlag?: string
  /** Captions under the two flags. Default "Before" and "After". */
  oldLabel?: string
  newLabel?: string
  /** Alt text for the two flags. Default "Flag of <place>, <label>". */
  oldAlt?: string
  newAlt?: string
  sources: { label: string; url: string }[]
}

export const FLAG_NEWS_KINDS: { kind: FlagNewsKind; label: string }[] = [
  { kind: "changed", label: "Changed" },
  { kind: "restored", label: "Changed back" },
  { kind: "new", label: "New flag" },
  { kind: "vote", label: "Vote" },
  { kind: "proposed", label: "Proposed" },
]
export const kindLabel = (k: FlagNewsKind): string => FLAG_NEWS_KINDS.find(x => x.kind === k)?.label ?? k

/** A before → after pair (an arrow between them), rather than two flags side by side. */
export const isChange = (item: FlagNewsItem): boolean => item.kind === "changed" || item.kind === "restored"
export const oldLabelOf = (item: FlagNewsItem): string => item.oldLabel ?? "Before"
export const newLabelOf = (item: FlagNewsItem): string => item.newLabel ?? (item.oldFlag ? "After" : "The flag")
/** A label inside a sentence: only its first letter lowered, so "UN" stays "UN" ("Before (still used at the UN)"). */
const midSentence = (label: string) => label.charAt(0).toLowerCase() + label.slice(1)
export const oldAltOf = (item: FlagNewsItem): string => item.oldAlt ?? `Flag of ${item.place}, ${midSentence(oldLabelOf(item))}`
export const newAltOf = (item: FlagNewsItem): string => item.newAlt ?? `Flag of ${item.place}, ${midSentence(newLabelOf(item))}`

export const FLAG_NEWS: FlagNewsItem[] = [
  {
    id: "north-korea-2026",
    date: "2026-11-13",
    title: "North Korea makes its flag shorter",
    place: "North Korea",
    code: "KP",
    kind: "changed",
    body: "North Korea's flag is now 1 by 1.65 instead of 1 by 2, the first change to its shape since 1948. The new ratio is in Article 166 of North Korea's revised constitution, which came to light on November 13 when the state website Naenara published the text. The red star, the white disc and the stripes stay, though NK News noticed the white stripes are a little wider.",
    oldFlag: fp("Flag_of_North_Korea.svg"),
    newFlag: "/studio-flags/kp.svg",
    oldLabel: "Before (1:2)",
    newLabel: "Now (1:1.65)",
    oldAlt: "North Korea's flag before 2026, twice as wide as it is tall",
    newAlt: "North Korea's flag from 2026, 1.65 times as wide as it is tall",
    sources: [
      { label: "The Korea Times (Yonhap)", url: "https://www.koreatimes.co.kr/foreignaffairs/northkorea/20261113/n-korea-changes-national-flags-aspect-ratio-for-1st-time-since-1948" },
      { label: "Korea JoongAng Daily", url: "https://www.koreajoongangdaily.com/korea/north-korea-reshapes-flag-after-78-years/12971821" },
      { label: "NK News", url: "https://www.nknews.org/2026/11/north-korea-modifies-national-flag-in-break-with-decades-old-design/" },
    ],
  },
  {
    id: "new-caledonia-2026",
    date: "2026-04-02",
    title: "No flag of its own for New Caledonia yet",
    place: "New Caledonia",
    kind: "vote",
    body: "France's National Assembly threw out the bill for a \"State of New Caledonia\" on April 2, 2026, by 190 votes to 107. The plan, from the Bougival agreement of July 2025, would have let New Caledonia's Congress choose its own identity signs, such as a flag. New Caledonia stays a French territory, not a country: the French tricolor is its only official flag, and most towns also fly the Kanak (FLNKS) flag beside it.",
    oldFlag: fp("Flag_of_France.svg"),
    newFlag: fp("Flag_of_FLNKS.svg"),
    oldLabel: "Official flag",
    newLabel: "Flown beside it",
    oldAlt: "The French tricolor, New Caledonia's official flag",
    newAlt: "The Kanak (FLNKS) flag, flown beside the French flag in New Caledonia",
    sources: [
      { label: "Banque des Territoires (French)", url: "https://www.banquedesterritoires.fr/les-deputes-rejettent-le-projet-de-reforme-constitutionnelle-de-la-nouvelle-caledonie" },
      { label: "Devpolicy Blog", url: "https://devpolicy.org/after-bougival-new-caledonias-failed-constitutional-reform-20260504/" },
      { label: "French Senate: the bill (French)", url: "https://www.senat.fr/lessentiel/pjl25-023.pdf" },
      { label: "Wikipedia: Flags of New Caledonia", url: "https://en.wikipedia.org/wiki/Flags_of_New_Caledonia" },
    ],
  },
  {
    id: "honduras-2026",
    date: "2026-01-25",
    title: "Honduras goes back to navy blue",
    place: "Honduras",
    code: "HN",
    kind: "restored",
    body: "Honduras's new Congress brought back the navy blue flag at its first session on January 25, 2026, ending four years of turquoise. The ruling National Party had promised the change. It isn't in the law yet: the 1949 decree that describes the flag still says turquoise, and a bill to make the darker blue official was filed in September 2026.",
    oldFlag: fp("Flag_of_Honduras_(2022–2026).svg"),
    newFlag: fp("Flag_of_Honduras.svg"),
    oldLabel: "Turquoise, 2022–2026",
    newLabel: "Navy, from 2026",
    sources: [
      { label: "La Prensa (Spanish)", url: "https://www.laprensa.hn/fotogalerias/honduras/honduras-congreso-nacional-regresa-color-azul-marino-bandera-nacional-OO29055391" },
      { label: "El Heraldo (Spanish)", url: "https://www.elheraldo.hn/honduras/cambia-color-bandera-honduras-vuelve-azul-marino-congreso-nacional-PI29037459" },
      { label: "El Heraldo: the September 2026 bill (Spanish)", url: "https://elheraldo.hn/honduras/diputado-propone-establecer-azul-turqui-color-oficial-bandera-nacional-CD32136127" },
    ],
  },
  {
    id: "syria-2025",
    date: "2025-03-13",
    title: "Syria's three-star flag becomes official",
    place: "Syria",
    code: "SY",
    kind: "changed",
    body: "Syria's constitutional declaration of March 13, 2025, made the green, white and black flag with three red stars the national flag. Syrians had flown it since Bashar al-Assad's government fell on December 8, 2024, in place of the red, white and black flag with two green stars. It is the flag Syria used before 1963, which the 2011 uprising took up.",
    oldFlag: fp("Flag_of_the_United_Arab_Republic_(1958–1971),_Flag_of_Syria_(1980–2024).svg"),
    newFlag: fp("Flag_of_Syria_(2025-).svg"),
    sources: [
      { label: "Constitutional Declaration, Article 6", url: "https://constitutionnet.org/sites/default/files/2025-03/2025.03.13%20-%20Constitutional%20declaration%20%28English%29.pdf" },
      { label: "France 24", url: "https://www.france24.com/en/live-news/20241211-syrians-bring-back-independence-flag-with-assad-s-ouster" },
    ],
  },
  {
    id: "illinois-2025",
    date: "2025-03-06",
    title: "Illinois votes to keep its flag",
    place: "Illinois, United States",
    kind: "vote",
    body: "Illinois held a public vote on 13 designs for its state flag, and the current flag won with about 43% of nearly 385,000 votes, the Secretary of State announced on March 6, 2025. The vote only advised the state's Flag Commission: the General Assembly has the final say on any new flag.",
    newFlag: fp("Flag_of_Illinois.svg"),
    newLabel: "Kept",
    newAlt: "Flag of Illinois, the state seal on white",
    sources: [
      { label: "Capitol News Illinois", url: "https://capitolnewsillinois.com/news/current-flag-wins-state-flag-redesign-vote/" },
      { label: "St. Louis Public Radio", url: "https://www.stlpr.org/news-briefs/2025-03-06/illinois-residents-had-the-chance-to-pick-a-new-flag-they-chose-the-old-one" },
    ],
  },
  {
    id: "sahel-states-2025",
    date: "2025-02-22",
    title: "The Alliance of Sahel States gets a flag",
    place: "Mali, Burkina Faso and Niger",
    kind: "new",
    body: "Mali, Burkina Faso and Niger launched a flag for their Alliance of Sahel States in Bamako on February 22, 2025. It is green, for hope and the region's natural resources, with the alliance's logo in the middle. Each country keeps its own national flag.",
    sources: [
      { label: "Le360 Afrique (French)", url: "https://afrique.le360.ma/politique/mali-niger-et-burkina-presentent-le-drapeau-de-leur-alliance_FGT5XJ3P4BCXJHEHWD3W4ICWBI/" },
      { label: "Alwihda Info (French)", url: "https://www.alwihdainfo.com/bamako-lancement-officiel-du-drapeau-de-la-confederation-des-etats-du-sahel-a138962/" },
    ],
  },
  {
    id: "maine-2024",
    date: "2024-11-05",
    title: "Maine voters keep their state flag",
    place: "Maine, United States",
    kind: "vote",
    body: "Maine voters turned down a new state flag on November 5, 2024, by about 56% to 44%. The proposal was a green pine tree and a blue star on a buff field, based on the state flag Maine flew from 1901 to 1909. The blue flag with the state coat of arms stays.",
    oldFlag: fp("2024_Design_of_the_1901_Maine_Flag.svg"),
    newFlag: fp("Flag_of_Maine.svg"),
    oldLabel: "Turned down",
    newLabel: "Kept",
    oldAlt: "The proposed Maine flag: a pine tree and a blue star on a buff field",
    newAlt: "Flag of Maine, the state coat of arms on blue",
    sources: [
      { label: "Bangor Daily News", url: "https://www.bangordailynews.com/2024/11/06/politics/elections/maine-voters-reject-pine-tree-flag-design/" },
      { label: "Courthouse News Service", url: "https://www.courthousenews.com/maine-state-flag-wont-change-voters-decide/" },
      { label: "Wikipedia: 2024 Maine Question 5", url: "https://en.wikipedia.org/wiki/2024_Maine_Question_5" },
    ],
  },
  {
    id: "minnesota-2024",
    date: "2024-05-11",
    title: "Minnesota raises its new flag",
    place: "Minnesota, United States",
    kind: "changed",
    body: "Minnesota's new flag became official on May 11, 2024, Statehood Day. A dark blue shape of the state carries a white, eight-pointed North Star, beside a light blue field for the state's lakes and rivers. A state commission chose the design in December 2023, and it replaced the state seal on a blue field.",
    oldFlag: fp("Flag_of_Minnesota_(1983–2024).svg"),
    newFlag: fp("Flag_of_Minnesota.svg"),
    sources: [
      { label: "Minnesota Secretary of State", url: "https://www.sos.mn.gov/about-minnesota/state-symbols/state-flag" },
      { label: "PBS NewsHour", url: "https://www.pbs.org/newshour/nation/what-to-know-about-minnesotas-new-state-flag-and-seal" },
    ],
  },
  {
    id: "utah-2024",
    date: "2024-03-09",
    title: "Utah's beehive flag becomes official",
    place: "Utah, United States",
    kind: "changed",
    body: "Utah's new flag became official on March 9, 2024, Utah State Flag Day, a year after Governor Spencer Cox signed it into law. A beehive in a gold-rimmed hexagon sits on bands of blue, white and red for the sky, the snowy mountains and the red-rock canyons. The old flag with the state seal is kept as the historic state flag.",
    oldFlag: fp("Flag_of_Utah_(2011–2024).svg"),
    newFlag: fp("Flag_of_Utah.svg"),
    sources: [
      { label: "Utah State Library", url: "https://onlinelibrary.utah.gov/state-symbol/flag" },
      { label: "FOX 13 Utah", url: "https://www.fox13now.com/news/local-news/new-utah-state-flag-becomes-official-as-cox-signs-executive-order" },
    ],
  },
  {
    id: "kyrgyzstan-2023",
    date: "2023-12-22",
    title: "Kyrgyzstan straightens its sun's rays",
    place: "Kyrgyzstan",
    code: "KG",
    kind: "changed",
    body: "President Sadyr Japarov signed Kyrgyzstan's new flag law on December 22, 2023, two days after parliament passed it. The wavy rays of the yellow sun became straight. Lawmakers said the old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz.",
    oldFlag: fp("Flag_of_Kyrgyzstan_(1992–2023).svg"),
    newFlag: fp("Flag_of_Kyrgyzstan.svg"),
    sources: [
      { label: "RFE/RL", url: "https://www.rferl.org/a/kyrgyzstan-flag-japarov-signing/32743595.html" },
      { label: "24.kg", url: "https://24.kg/english/282923_President_signs_law_on_new_flag_of_Kyrgyzstan/" },
    ],
  },
  {
    id: "honduras-2022",
    date: "2022-01-27",
    title: "Honduras switches to turquoise",
    place: "Honduras",
    code: "HN",
    kind: "changed",
    body: "When Xiomara Castro became president on January 27, 2022, Honduras started flying its flag in turquoise instead of navy blue. Turquoise is the color a 1949 decree names for the stripes and stars, and the national university, UNAH, had recommended going back to it.",
    oldFlag: fp("Flag_of_Honduras.svg"),
    newFlag: fp("Flag_of_Honduras_(2022–2026).svg"),
    sources: [
      { label: "Estrategia y Negocios (Spanish)", url: "https://www.revistaeyn.com/centroamericaymundo/honduras-vuelve-a-vestirse-de-azul-turquesa-AXEN1510819" },
      { label: "El Heraldo (Spanish)", url: "https://www.elheraldo.hn/especiales/tomadeposesion/1510505-468/error-historico-azul-turquesa-bandera-honduras-rectificacion-nacional-decreto-color-xiomara-castro" },
      { label: "Wikipedia: Flag of Honduras", url: "https://en.wikipedia.org/wiki/Flag_of_Honduras" },
    ],
  },
  {
    id: "afghanistan-2021",
    date: "2021-08-15",
    title: "The Taliban's white flag returns to Afghanistan",
    place: "Afghanistan",
    code: "AF",
    kind: "changed",
    body: "After the Taliban took Kabul on August 15, 2021, their white flag with the Shahada, the Muslim declaration of faith, in black replaced the black, red and green tricolor on government buildings. They raised it over the presidential palace on September 11, 2021. The tricolor is still used at the United Nations and the Olympics.",
    oldFlag: fp("Flag_of_Afghanistan_(2004–2021).svg"),
    newFlag: fp("Flag_of_the_Taliban.svg"),
    oldLabel: "Before (still used at the UN)",
    newLabel: "Taliban flag",
    newAlt: "Flag of Afghanistan, the Taliban flag",
    sources: [
      { label: "Al Jazeera", url: "https://www.aljazeera.com/news/2021/8/19/infographic-what-afghanistans-new-flag-looks-like-interactive" },
      { label: "PBS NewsHour (AP)", url: "https://www.pbs.org/newshour/world/as-world-marks-9-11-taliban-flag-raised-over-seat-of-power" },
      { label: "Wikipedia: Flag of Afghanistan", url: "https://en.wikipedia.org/wiki/Flag_of_Afghanistan" },
    ],
  },
  {
    id: "mississippi-2021",
    date: "2021-01-11",
    title: "Mississippi adopts the magnolia flag",
    place: "Mississippi, United States",
    kind: "changed",
    body: "Mississippi's new flag became law on January 11, 2021, after voters approved the design in November 2020. A white magnolia sits in a ring of stars, with a gold star for the state's Native American peoples and the words \"In God We Trust\". It replaced the 1894 flag, the last US state flag with the Confederate battle emblem, which lawmakers retired in June 2020.",
    newFlag: fp("Flag_of_Mississippi.svg"),
    newLabel: "The new flag",
    newAlt: "Flag of Mississippi: a white magnolia in a ring of stars on a blue band between red bands",
    sources: [
      { label: "AP (via WJLA)", url: "https://wjla.com/news/nation-world/mississippi-governor-signs-law-for-flag-without-rebel-sign-01-11-2021" },
      { label: "Wikipedia: Flag of Mississippi", url: "https://en.wikipedia.org/wiki/Flag_of_Mississippi" },
    ],
  },
]

/** The newest item: the Today card's headline. */
export const LATEST_FLAG_NEWS: FlagNewsItem = FLAG_NEWS[0]
