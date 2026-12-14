import { PRESENT } from "./megaKinds"
import { fp } from "./flagUrl"
import type { MegaFlag } from "./megaCodex"

// Greek Life, the Codex section of that name (after Flag Proposals; test site
// only for now: src/features.ts → GREEK_LIFE_TEST): the flags of American
// college fraternities and sororities. Curated (2026-12): the biggest NIC
// fraternities, every National Panhellenic Conference sorority, the nine
// National Pan-Hellenic Council organizations (the Divine Nine) and a handful
// of multicultural ones, plus two honorary and service fraternities whose
// flags are free (Kappa Kappa Psi, Epsilon Tau Pi; added 2026-12-14). Name,
// Greek letters, year and place of founding are from each organization's
// English Wikipedia article.
//
// Images: only flags on Wikimedia Commons under a free license (public
// domain, CC0, CC BY, CC BY-SA), or the rare free file kept on English
// Wikipedia alone (Omega Delta Phi's; enImg), each checked to show the organization's own
// flag, not its coat of arms, badge or a logo. Most of these flags are
// trademarks with no free picture. The simplest of them, only stripes, stars
// and letters (too simple for copyright in the US), Globalio drew itself from
// the organization's flag (2026-12-14, at Sean's request): public/greek/,
// `drawn`, credited as drawn by Globalio. The rest have no
// image, and `flagText` says what the flag looks like, from the Wikipedia
// article or the organization's own site; where neither describes it,
// `colors` gives its official colors (Wikipedia). Left out on purpose:
// photos of flags (SigEp's in Iraq), "flags with the colors of…" made up by
// Commons uploaders (AEPi, AEPhi, Sigma Alpha Mu, Tau Delta Phi), Phi Kappa
// Theta's (nominated for deletion), chapter flags, and three files whose
// license or drawing doesn't hold up: Theta Chi's (author unknown, taken from
// the fraternity's site), Delta Chi's (a Flags of the World drawing under an
// ill-fitting public-domain tag) and Kappa Alpha Order's (a plain cross where
// the flag has an eight-pointed one).
//
// `note`, `flagText` and `colors` are translated where they're shown (t(),
// each language's content.ts; scripts/i18n.test.mjs checks every one).
// Names and Greek letters stay as they are.

export type GreekKind = "fraternity" | "sorority"

export interface GreekOrg {
  /** "alpha-phi-alpha" */
  id: string
  /** As the organization writes it: "Alpha Phi Alpha". */
  name: string
  /** "ΑΦΑ"; empty for the few without Greek letters (Acacia, FarmHouse, Triangle). */
  letters: string
  kind: GreekKind
  /** Year founded. */
  year: number
  /** One line: where and when it was founded, and what it's known for. */
  note: string
  /** Its English Wikipedia article (the credit's "Article" line). */
  article: string
  /** The flag on Wikimedia Commons, where there's a free image. */
  file?: string
  flagUrl?: string
  author?: string
  /** "Public domain", "CC BY-SA 4.0"… */
  licence?: string
  /** Drawn by Globalio (public/greek/<id>.svg): a flag of stripes, stars and
   *  letters, too simple for copyright, redrawn from the organization's own. */
  drawn?: true
  /** No free image: the flag in words, from Wikipedia or the organization's site. */
  flagText?: string
  /** No free image and no description found: its official colors (Wikipedia), lower case. */
  colors?: string
}

const PD = "Public domain"
const WIKI = "https://en.wikipedia.org/wiki/"
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

type Image = { file: string; flagUrl: string; author: string; licence: string }
type Drawn = { drawn: true; flagUrl: string }
type Words = { flagText: string } | { colors: string }
const g = (kind: GreekKind) => (name: string, letters: string, year: number, note: string, flag: Image | Drawn | Words, article = name.replace(/ /g, "_")): GreekOrg =>
  ({ id: slug(name), name, letters, kind, year, note, article: WIKI + article, ...flag })
const F = g("fraternity")
const S = g("sorority")
const img = (file: string, flagUrl: string, author: string, licence: string): Image => ({ file, flagUrl, author, licence })
/** A free file on English Wikipedia only (not on Commons): its credit links there. */
const enImg = (file: string, author: string, licence: string): Image =>
  ({ file: "en:" + file, flagUrl: "https://en.wikipedia.org/wiki/Special:FilePath/" + file.replace(/ /g, "_"), author, licence })
// The site's base path ("/" on globalio.app, "/Global/" on the test site; "/"
// where there's no Vite, as in the tests).
const BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
/** A flag Globalio drew (public/greek/<id>.svg, by the organization's slug). */
const drawn = (id: string): Drawn => ({ drawn: true, flagUrl: `${BASE}greek/${id}.svg` })
const words = (flagText: string): Words => ({ flagText })
const colors = (c: string): Words => ({ colors: c })

/** In no particular order; the Codex sorts them (greekOrder). */
export const GREEK_ORGS: GreekOrg[] = [
  // ── Fraternities: North American Interfraternity Conference and the oldest ──
  F("Sigma Alpha Epsilon", "ΣΑΕ", 1856, "Founded at the University of Alabama in 1856; the only national fraternity founded in the antebellum South",
    colors("royal purple and old gold")),
  F("Sigma Chi", "ΣΧ", 1855, "Founded at Miami University in 1855 by members who split from Delta Kappa Epsilon",
    img("SigmachiFlag.png", fp("SigmachiFlag.png"), "Sigma Chi", PD)),
  F("Pi Kappa Alpha", "ΠΚΑ", 1868, "Founded at the University of Virginia in 1868; known as PIKE",
    colors("garnet and old gold")),
  F("Sigma Phi Epsilon", "ΣΦΕ", 1901, "Founded at Richmond College, now the University of Richmond, in 1901; known as SigEp",
    drawn("sigma-phi-epsilon")),
  F("Kappa Sigma", "ΚΣ", 1869, "Founded at the University of Virginia in 1869; one of the largest fraternities",
    colors("scarlet, white and emerald green")),
  F("Alpha Tau Omega", "ΑΤΩ", 1865, "Founded at the Virginia Military Institute in 1865; part of the Lexington Triad",
    img("Flag of Alpha Tau Omega.svg", fp("Flag_of_Alpha_Tau_Omega.svg"), "Zscout370", "CC BY-SA 3.0")),
  F("Lambda Chi Alpha", "ΛΧΑ", 1909, "Founded at Boston University in 1909; the third-largest fraternity by members initiated",
    words("Purple, with a gold cross and crescent bearing a green shield with ΛΧΑ in gold, inside a triangle of three gold stars")),
  F("Phi Delta Theta", "ΦΔΘ", 1848, "Founded at Miami University in 1848; part of the Miami Triad",
    drawn("phi-delta-theta")),
  F("Beta Theta Pi", "ΒΘΠ", 1839, "Founded at Miami University in 1839; the oldest of the Miami Triad",
    words("Three horizontal stripes of blue, white and blue, with three stars in a triangle around the Beta dragon")),
  F("Delta Tau Delta", "ΔΤΔ", 1858, "Founded at Bethany College, then in Virginia, in 1858",
    drawn("delta-tau-delta")),
  F("Phi Gamma Delta", "ΦΓΔ", 1848, "Founded at Jefferson College, Pennsylvania, in 1848; known as FIJI",
    img("Phigamdelta flag.png", fp("Phigamdelta_flag.png"), "Sunborn", PD)),
  F("Theta Chi", "ΘΧ", 1856, "Founded at Norwich University, then in Norwich, Vermont, in 1856",
    colors("military red and white")),
  F("Pi Kappa Phi", "ΠΚΦ", 1904, "Founded at the College of Charleston in 1904",
    img("ΠΚΦ Flag.svg", fp("ΠΚΦ_Flag.svg"), "Benjamin Pulliam", "CC BY-SA 4.0")),
  F("Kappa Alpha Order", "ΚΑ", 1865, "Founded at Washington College, now Washington and Lee University, in 1865",
    words("Three vertical stripes of crimson, white and old gold, with an eight-pointed cross on the white")),
  F("Sigma Nu", "ΣΝ", 1869, "Founded at the Virginia Military Institute in 1869; part of the Lexington Triad",
    words("Three equal horizontal stripes of black, white and gold, with a coiled gold serpent in the center")),
  F("Delta Sigma Phi", "ΔΣΦ", 1899, "Founded at the City College of New York in 1899, open to men of every faith",
    colors("nile green and carnation white")),
  F("Phi Kappa Psi", "ΦΚΨ", 1852, "Founded at Jefferson College, Pennsylvania, in 1852; half of the Jefferson Duo",
    img("Phi Kappa Psi flag.svg", fp("Phi_Kappa_Psi_flag.svg"), "Colohisto", PD)),
  F("Alpha Sigma Phi", "ΑΣΦ", 1845, "Founded at Yale in 1845; the tenth-oldest social fraternity in the United States",
    img("Flag of Alpha Sigma Phi.svg", fp("Flag_of_Alpha_Sigma_Phi.svg"), "Mysid", PD)),
  F("Tau Kappa Epsilon", "ΤΚΕ", 1899, "Founded at Illinois Wesleyan University in 1899; known as Teke",
    drawn("tau-kappa-epsilon")),
  F("Zeta Beta Tau", "ΖΒΤ", 1898, "Founded at the City College of New York in 1898; the first Jewish fraternity",
    drawn("zeta-beta-tau")),
  F("Alpha Epsilon Pi", "ΑΕΠ", 1913, "Founded at New York University in 1913, on Jewish principles",
    colors("gold and blue")),
  F("Delta Chi", "ΔΧ", 1890, "Founded at Cornell University in 1890 as a fraternity for law students",
    colors("red and buff")),
  F("Delta Upsilon", "ΔΥ", 1834, "Founded at Williams College in 1834; the sixth-oldest men's Greek-letter fraternity",
    img("Flag of Delta Upsilon.svg", fp("Flag_of_Delta_Upsilon.svg"), "Yttrium91", PD)),
  F("Phi Kappa Sigma", "ΦΚΣ", 1850, "Founded at the University of Pennsylvania in 1850; its members are called Skulls",
    words("Black, with the letters ΦΚΣ in the center and a skull and crossbones in the upper corner, both in gold")),
  F("Phi Sigma Kappa", "ΦΣΚ", 1873, "Founded at Massachusetts Agricultural College, now UMass Amherst, in 1873",
    words("Three horizontal stripes of red, silver and red, with ΦΣΚ on the silver and the Tumbling T's in a triangle at the top left")),
  F("Sigma Pi", "ΣΠ", 1897, "Founded at Vincennes University, Indiana, in 1897",
    img("Flag of Sigma Pi.svg", fp("Flag_of_Sigma_Pi.svg"), "Sigma Pi", PD)),
  F("Theta Xi", "ΘΞ", 1864, "Founded at Rensselaer Polytechnic Institute in 1864; the only fraternity founded during the Civil War",
    colors("azure blue and silver")),
  F("Acacia", "", 1904, "Founded at the University of Michigan in 1904 by undergraduate Freemasons",
    words("Three vertical stripes of gold, black and gold, with the coat of arms in the center and the name in gold above it"), "Acacia_(fraternity)"),
  F("Alpha Gamma Rho", "ΑΓΡ", 1904, "Founded at Ohio State University in 1904; a fraternity for agriculture",
    colors("dark green and gold")),
  F("Chi Psi", "ΧΨ", 1841, "Founded at Union College, New York, in 1841",
    colors("purple and gold")),
  F("Delta Kappa Epsilon", "ΔΚΕ", 1844, "Founded at Yale in 1844; its flags have been to the North Pole and the Moon",
    words("Three stripes of blue, gold and crimson, with a rampant lion on the gold")),
  F("Psi Upsilon", "ΨΥ", 1833, "Founded at Union College, New York, in 1833",
    colors("garnet and gold")),
  F("Sigma Tau Gamma", "ΣΤΓ", 1920, "Founded at the University of Central Missouri in 1920 by friends who had served in World War I",
    colors("azure blue and white")),
  F("Triangle", "", 1907, "Founded at the University of Illinois in 1907, for students of engineering and the sciences",
    words("A gray field with a yellow T, and the coat of arms on the T"), "Triangle_Fraternity"),
  F("Zeta Psi", "ΖΨ", 1847, "Founded at New York University in 1847; a founding member of the North American Interfraternity Conference",
    img("Zetapsiflag.svg", fp("Zetapsiflag.svg"), "Unknown; uploaded by Caspertheghost", PD)),
  F("FarmHouse", "", 1905, "Founded at the University of Missouri in 1905",
    colors("green, white and gold")),
  F("Alpha Delta Phi", "ΑΔΦ", 1832, "Founded at Hamilton College, New York, in 1832 as a literary society",
    img("Flag of the Alpha Delta Phi Fraternity.jpg", fp("Flag_of_the_Alpha_Delta_Phi_Fraternity.jpg"), "Xaipe1832", "CC BY-SA 4.0")),
  F("Sigma Alpha Mu", "ΣΑΜ", 1909, "Founded at the City College of New York in 1909; known as Sammy",
    colors("purple and white")),
  // ── Fraternities of the National Pan-Hellenic Council (the Divine Nine) ──
  F("Alpha Phi Alpha", "ΑΦΑ", 1906, "Founded at Cornell University in 1906; the first intercollegiate Black fraternity",
    colors("old gold and black")),
  F("Kappa Alpha Psi", "ΚΑΨ", 1911, "Founded at Indiana University in 1911; a historically Black fraternity of the Divine Nine",
    colors("crimson and cream")),
  F("Omega Psi Phi", "ΩΨΦ", 1911, "Founded at Howard University in 1911; a founding member of the National Pan-Hellenic Council",
    colors("royal purple and old gold")),
  F("Phi Beta Sigma", "ΦΒΣ", 1914, "Founded at Howard University in 1914; a historically Black fraternity of the Divine Nine",
    colors("royal blue and white")),
  F("Iota Phi Theta", "ΙΦΘ", 1963, "Founded at Morgan State College, Baltimore, in 1963; the youngest of the Divine Nine",
    colors("charcoal brown and gilded gold")),
  // ── Multicultural fraternities ──
  F("Lambda Phi Epsilon", "ΛΦΕ", 1981, "Founded at UCLA in 1981; the largest Asian American interest fraternity",
    colors("royal blue and white")),
  F("Lambda Theta Phi", "ΛΘΦ", 1975, "Founded at Kean College, New Jersey, in 1975; a Latino fraternity",
    colors("brown and white")),
  F("Sigma Lambda Beta", "ΣΛΒ", 1986, "Founded at the University of Iowa in 1986; a multicultural fraternity with Latino roots",
    colors("royal purple and white")),
  F("Lambda Upsilon Lambda", "ΛΥΛ", 1982, "Founded at Cornell University in 1982; known as La Unidad Latina",
    colors("brown, gold, white and red")),
  F("Omega Delta Phi", "ΩΔΦ", 1987, "Founded at Texas Tech University in 1987; a multicultural fraternity",
    enImg("ODPhi Flag.png", "Logatogazo8", "CC BY-SA 4.0")),

  // ── Honorary and service fraternities with a free flag ──
  F("Kappa Kappa Psi", "ΚΚΨ", 1919, "Founded at Oklahoma A&M College, now Oklahoma State University, in 1919; the honorary fraternity for college band members",
    img("Kappa Kappa Psi flag.svg", fp("Kappa_Kappa_Psi_flag.svg"), "G. R. Schaag", PD)),
  F("Epsilon Tau Pi", "ΕΤΠ", 1999, "Founded at the University of Dayton in 1999; a fraternity for Eagle Scouts",
    img("Epsilon Tau Pi - Official Flag.png", fp("Epsilon_Tau_Pi_-_Official_Flag.png"), "WF2022", "CC0")),

  // ── Sororities: the 26 of the National Panhellenic Conference ──
  S("Alpha Chi Omega", "ΑΧΩ", 1885, "Founded at DePauw University, Indiana, in 1885",
    colors("scarlet red and olive green")),
  S("Alpha Delta Pi", "ΑΔΠ", 1851, "Founded at Wesleyan College, Georgia, in 1851; the oldest secret society for women",
    colors("azure and white")),
  S("Alpha Epsilon Phi", "ΑΕΦ", 1909, "Founded at Barnard College in 1909 by seven Jewish students",
    colors("green and white")),
  S("Alpha Gamma Delta", "ΑΓΔ", 1904, "Founded at Syracuse University in 1904; the youngest of the Syracuse Triad",
    colors("red, buff and green")),
  S("Alpha Omicron Pi", "ΑΟΠ", 1897, "Founded at Barnard College, New York, in 1897",
    colors("cardinal")),
  S("Alpha Phi", "ΑΦ", 1872, "Founded at Syracuse University in 1872; the first women's fraternity in the Northeast",
    colors("bordeaux and silver")),
  S("Alpha Sigma Alpha", "ΑΣΑ", 1901, "Founded at what is now Longwood University, Virginia, in 1901",
    colors("crimson, pearl white, palm green and gold")),
  S("Alpha Sigma Tau", "ΑΣΤ", 1899, "Founded at Michigan State Normal College, now Eastern Michigan University, in 1899",
    colors("emerald green and gold")),
  S("Alpha Xi Delta", "ΑΞΔ", 1893, "Founded at Lombard College, Illinois, in 1893",
    words("Three horizontal stripes: dark blue with ten gold stars, light blue with ΑΞΔ in gold, and dark blue with a gold quill")),
  S("Chi Omega", "ΧΩ", 1895, "Founded at the University of Arkansas in 1895; the largest women's fraternity",
    colors("cardinal and straw")),
  S("Delta Delta Delta", "ΔΔΔ", 1888, "Founded at Boston University in 1888; known as Tri Delta",
    colors("silver, gold and cerulean blue")),
  S("Delta Gamma", "ΔΓ", 1873, "Founded at the Lewis School in Oxford, Mississippi, in 1873",
    colors("bronze, pink and blue")),
  S("Delta Phi Epsilon", "ΔΦΕ", 1917, "Founded at New York University Law School in 1917",
    colors("royal purple and pure gold"), "Delta_Phi_Epsilon_(social)"),
  S("Delta Zeta", "ΔΖ", 1902, "Founded at Miami University in 1902",
    colors("rose and green")),
  S("Gamma Phi Beta", "ΓΦΒ", 1874, "Founded at Syracuse University in 1874; the first to call itself a sorority",
    colors("pink and brown")),
  S("Kappa Alpha Theta", "ΚΑΘ", 1870, "Founded at DePauw University in 1870; the first Greek-letter fraternity for women",
    colors("black and gold")),
  S("Kappa Delta", "ΚΔ", 1897, "Founded at what is now Longwood University, Virginia, in 1897",
    words("A white pennant with the letters ΚΔ in olive green")),
  S("Kappa Kappa Gamma", "ΚΚΓ", 1870, "Founded at Monmouth College, Illinois, in 1870",
    colors("dark blue and light blue")),
  S("Phi Mu", "ΦΜ", 1852, "Founded at Wesleyan College, Georgia, in 1852 as the Philomathean Society",
    colors("rose and white")),
  S("Phi Sigma Sigma", "ΦΣΣ", 1913, "Founded at Hunter College in 1913; the first nonsectarian sorority",
    colors("king blue and gold")),
  S("Pi Beta Phi", "ΠΒΦ", 1867, "Founded at Monmouth College, Illinois, in 1867 as I.C. Sorosis",
    colors("wine and silver blue")),
  S("Sigma Delta Tau", "ΣΔΤ", 1917, "Founded at Cornell University in 1917 by Jewish women",
    colors("café au lait and old blue")),
  S("Sigma Kappa", "ΣΚ", 1874, "Founded at Colby College, Maine, in 1874",
    colors("maroon and lavender")),
  S("Sigma Sigma Sigma", "ΣΣΣ", 1898, "Founded at what is now Longwood University, Virginia, in 1898; known as Tri Sigma",
    colors("royal purple and white")),
  S("Theta Phi Alpha", "ΘΦΑ", 1912, "Founded at the University of Michigan in 1912",
    colors("blue, gold and silver")),
  S("Zeta Tau Alpha", "ΖΤΑ", 1898, "Founded at what is now Longwood University, Virginia, in 1898",
    words("In turquoise blue and steel gray, with the coat of arms ringed by the words Zeta Tau Alpha")),
  // ── Sororities of the National Pan-Hellenic Council (the Divine Nine) ──
  S("Alpha Kappa Alpha", "ΑΚΑ", 1908, "Founded at Howard University in 1908; a historically Black sorority of the Divine Nine",
    colors("salmon pink and apple green")),
  S("Delta Sigma Theta", "ΔΣΘ", 1913, "Founded at Howard University in 1913 by 22 women",
    colors("crimson and cream")),
  S("Zeta Phi Beta", "ΖΦΒ", 1920, "Founded at Howard University in 1920; a historically Black sorority of the Divine Nine",
    colors("royal blue and white")),
  S("Sigma Gamma Rho", "ΣΓΡ", 1922, "Founded in Indianapolis in 1922 by seven teachers",
    colors("royal blue and gold")),
  // ── Multicultural sororities ──
  S("Lambda Theta Alpha", "ΛΘΑ", 1975, "Founded at Kean College, New Jersey, in 1975; the first Latina sorority",
    colors("burgundy and gray")),
  S("Sigma Lambda Gamma", "ΣΛΓ", 1990, "Founded at the University of Iowa in 1990; a multicultural sorority",
    colors("shocking pink and majestic purple")),
  S("alpha Kappa Delta Phi", "αΚΔΦ", 1990, "Founded at the University of California, Berkeley, in 1990; an Asian American interest sorority",
    colors("purple and white")),
  S("Kappa Delta Chi", "ΚΔΧ", 1987, "Founded at Texas Tech University in 1987; a Latina service sorority",
    colors("pink and maroon")),
]

/** The order inside each group (CLAUDE.md, "Codex: one format"): with a free
 *  flag image first, A–Z by English name; then the rest, A–Z. */
export function greekOrder(list: GreekOrg[]): GreekOrg[] {
  return [...list].sort((x, y) => Number(!x.flagUrl) - Number(!y.flagUrl)
    || x.name.localeCompare(y.name, "en", { sensitivity: "base" }))
}

/** The file's page on Wikimedia Commons (source, author, license). */
export const commonsPage = (file: string): string =>
  (file.startsWith("en:") ? "https://en.wikipedia.org/wiki/File:" + encodeURIComponent(file.slice(3).replace(/ /g, "_")) : "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file.replace(/ /g, "_")).replace(/%2C/g, ",").replace(/%28/g, "(").replace(/%29/g, ")"))

/** The license's page where SourceCredit's own reading of the short name would miss (none here yet). */
export const licenceUrl = (_licence: string): string | undefined => undefined

/** "Sigma Chi (fraternity, ΣΧ)": the English title in the Mega Codex and search. */
export function greekTitle(x: GreekOrg): string {
  return `${x.name} (${x.kind}${x.letters ? `, ${x.letters}` : ""})`
}

/** The line under it in search, in English like the Mega Codex's: the flag in words where there's no image, then the note. */
function greekFact(x: GreekOrg): string {
  const flag = x.flagUrl ? "" : x.flagText ? `Flag: ${x.flagText}. ` : x.colors ? `No free image of its flag; its colors are ${x.colors}. ` : ""
  return `${flag}${x.note}.`
}

/** The organizations with a free flag image, as Mega Codex flags. */
export function greekMegaFlags(list: GreekOrg[] = GREEK_ORGS): MegaFlag[] {
  return greekOrder(list).filter(x => x.flagUrl).map(x => ({ title: greekTitle(x), url: x.flagUrl!, fact: greekFact(x), where: "United States",
    key: `greek:${x.id}`, kind: "greek" as const, cc: ["US"], years: [PRESENT, PRESENT] as [number, number] }))
}

/** The Mega Codex's flags with Greek Life's added (on the test site: src/features.ts). */
export function withGreekLife(all: MegaFlag[]): MegaFlag[] {
  const seen = new Set(all.map(f => f.title.toLowerCase()))
  return [...all, ...greekMegaFlags().filter(f => !seen.has(f.title.toLowerCase()))]
}

/** The organizations with no free image, for the Codex's search only (no
 *  image, so never on the wall): url "" draws the "No flag" tile. */
export function greekSearchOnly(list: GreekOrg[] = GREEK_ORGS): MegaFlag[] {
  return greekOrder(list).filter(x => !x.flagUrl).map(x => ({ title: greekTitle(x), url: "", fact: greekFact(x), where: "United States" }))
}
