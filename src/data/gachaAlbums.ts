// Flag Gacha's regional albums: sets of subdivision flags a player can pull
// from instead of the 197 countries. Each is a country whose subdivision
// flags are all in src/data/challenges.ts (SUB_FLAGS), every one self-hosted.
//
// Only the codes live here, copied from SUB_FLAGS, so the profile's
// achievement check (src/profile/achievements.ts, part of the first load) can
// tell a finished album without loading the subdivision data. Names and
// pictures come from SUB_FLAGS in the game itself. scripts/games.test.mjs
// fails if a list drifts from SUB_FLAGS or a flag has no picture.
//
// Album ids are stored in saves and in badge ids (gacha-set-<id>): never
// rename or reuse one.

export interface RegionalAlbum {
  id: string
  /** The country in SUB_FLAGS (countryCode); its flag is the album's cover. */
  country: string
  /** The tab and chooser label. */
  tab: string
  /** The album's full name. */
  name: string
  /** One line under each flag in the album, for the card and its sheet. */
  about: string
  codes: readonly string[]
}

export const REGIONAL_ALBUMS: readonly RegionalAlbum[] = [
  {
    id: "us-states", country: "US", tab: "United States", name: "US states",
    about: "One of the 50 US states.",
    codes: ["us-al", "us-ak", "us-az", "us-ar", "us-ca", "us-co", "us-ct", "us-de", "us-fl", "us-ga", "us-hi", "us-id", "us-il", "us-in", "us-ia", "us-ks", "us-ky", "us-la", "us-me", "us-md", "us-ma", "us-mi", "us-mn", "us-ms", "us-mo", "us-mt", "us-ne", "us-nv", "us-nh", "us-nj", "us-nm", "us-ny", "us-nc", "us-nd", "us-oh", "us-ok", "us-or", "us-pa", "us-ri", "us-sc", "us-sd", "us-tn", "us-tx", "us-ut", "us-vt", "us-va", "us-wa", "us-wv", "us-wi", "us-wy"],
  },
  {
    id: "ca-provinces", country: "CA", tab: "Canada", name: "Canadian provinces and territories",
    about: "One of Canada's 10 provinces and 3 territories.",
    codes: ["ca-ab", "ca-bc", "ca-mb", "ca-nb", "ca-nl", "ca-nt", "ca-ns", "ca-nu", "ca-on", "ca-pe", "ca-qc", "ca-sk", "ca-yt"],
  },
  {
    id: "mx-states", country: "MX", tab: "Mexico", name: "Mexican states",
    about: "One of Mexico's 32 federal entities: 31 states and Mexico City.",
    codes: ["mx-agu", "mx-bcn", "mx-bcs", "mx-cam", "mx-chp", "mx-chh", "mx-cmx", "mx-coa", "mx-col", "mx-dur", "mx-gua", "mx-gro", "mx-hid", "mx-jal", "mx-mex", "mx-mic", "mx-mor", "mx-nay", "mx-nle", "mx-oax", "mx-pue", "mx-que", "mx-roo", "mx-slp", "mx-sin", "mx-son", "mx-tab", "mx-tam", "mx-tla", "mx-ver", "mx-yuc", "mx-zac"],
  },
  {
    id: "br-states", country: "BR", tab: "Brazil", name: "Brazilian states",
    about: "One of the 27 stars on Brazil's flag: 26 states and the Federal District.",
    codes: ["br-ac", "br-al", "br-am", "br-ap", "br-ba", "br-ce", "br-df", "br-es", "br-go", "br-ma", "br-mg", "br-ms", "br-mt", "br-pa", "br-pb", "br-pe", "br-pi", "br-pr", "br-rj", "br-rn", "br-ro", "br-rr", "br-rs", "br-sc", "br-se", "br-sp", "br-to"],
  },
  {
    id: "de-states", country: "DE", tab: "Germany", name: "German states",
    about: "One of Germany's 16 states, the Länder.",
    codes: ["de-bb", "de-be", "de-bw", "de-by", "de-hb", "de-he", "de-hh", "de-mv", "de-ni", "de-nw", "de-rp", "de-sh", "de-sl", "de-sn", "de-st", "de-th"],
  },
  {
    id: "es-regions", country: "ES", tab: "Spain", name: "Spanish regions",
    about: "One of Spain's 17 autonomous communities and 2 autonomous cities.",
    codes: ["es-an", "es-ar", "es-as", "es-cb", "es-ce", "es-cl", "es-cm", "es-cn", "es-ct", "es-ex", "es-ga", "es-ib", "es-mc", "es-md", "es-me", "es-nc", "es-pv", "es-ri", "es-vc"],
  },
  {
    id: "jp-prefectures", country: "JP", tab: "Japan", name: "Japanese prefectures",
    about: "One of Japan's 47 prefectures.",
    codes: ["jp-01", "jp-02", "jp-03", "jp-04", "jp-05", "jp-06", "jp-07", "jp-08", "jp-09", "jp-10", "jp-11", "jp-12", "jp-13", "jp-14", "jp-15", "jp-16", "jp-17", "jp-18", "jp-19", "jp-20", "jp-21", "jp-22", "jp-23", "jp-24", "jp-25", "jp-26", "jp-27", "jp-28", "jp-29", "jp-30", "jp-31", "jp-32", "jp-33", "jp-34", "jp-35", "jp-36", "jp-37", "jp-38", "jp-39", "jp-40", "jp-41", "jp-42", "jp-43", "jp-44", "jp-45", "jp-46", "jp-47"],
  },
  {
    id: "au-states", country: "AU", tab: "Australia", name: "Australian states and territories",
    about: "One of Australia's 6 states and 2 mainland territories.",
    codes: ["au-act", "au-nsw", "au-nt", "au-qld", "au-sa", "au-tas", "au-vic", "au-wa"],
  },
]
