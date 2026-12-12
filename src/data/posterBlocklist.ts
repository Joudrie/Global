// Flags Globalio will not print or sell (Poster Maker: components/PosterMakerScreen.tsx).
// Sean's rule: no Nazi flag that carries a swastika, whatever the reason a
// player wants it, historical ones included. Only those: keep this list small
// and add nothing else to it.
//
// A flag is blocked by its Wikimedia Commons file (every title and source
// that shows the same picture: Nazi Germany, the Anschluss, the occupation
// rows), by our self-hosted copy of that file (src/data/hostedFlags.ts, as
// /cf/<hash>), or by its Mega Codex key (data/megaCodex.ts → MegaFlag.key,
// and .alias). scripts/postermaker.test.mjs checks that each `hosted` is
// fp(file), that every flag in the data showing one of these files is
// blocked, and that the swastika of other traditions (the Jain flag) is not.
//
// Only the first file is in the data today. The others are the Nazi party
// flag and the war ensigns (Reichskriegsflagge) under their Commons names,
// listed so that a later import of one of them is blocked from the day it lands.

export interface BlockedFlag {
  /** The Commons file, as Commons names it (spaces as underscores). */
  file: string
  /** What it is, for the list and the test. */
  title: string
  /** Our hosted copy (src/data/hostedFlags.ts), when we have one. */
  hosted?: string
  /** Mega Codex keys that show it. */
  keys?: string[]
}

export const POSTER_BLOCKLIST: readonly BlockedFlag[] = [
  {
    file: "Flag_of_the_German_Reich_(1935–1945).svg",
    title: "Nazi Germany, national flag (1935–1945)",
    hosted: "/cf/d25035e3f3ce3a27.svg",
    keys: ["hist:nazi-germany", "cx:DE:Nazi Germany", "cx:AT:Anschluss (annexed by Nazi Germany)"],
  },
  { file: "Flag_of_Germany_(1935–1945).svg", title: "Nazi Germany, national flag (1935–1945), another name of the file" },
  { file: "Flag_of_the_NSDAP_(1920–1945).svg", title: "NSDAP party flag (1920–1945)" },
  { file: "War_Ensign_of_Germany_(1935–1938).svg", title: "Reichskriegsflagge, war ensign (1935–1938)" },
  { file: "War_Ensign_of_Germany_(1938–1945).svg", title: "Reichskriegsflagge, war ensign (1938–1945)" },
]

/** A Commons file name as the blocklist writes it: decoded, spaces as underscores, NFC. */
function canon(file: string): string {
  let s = file
  if (s.includes("%")) { try { s = decodeURIComponent(s) } catch { /* a bare % */ } }
  return s.replace(/ /g, "_").normalize("NFC")
}
const FILES = new Set(POSTER_BLOCKLIST.map(b => canon(b.file).toLowerCase()))
const HOSTED = POSTER_BLOCKLIST.flatMap(b => (b.hosted ? [b.hosted] : []))
const KEYS = new Set(POSTER_BLOCKLIST.flatMap(b => b.keys ?? []))

/** The Commons file an image address names, if any (a Special:FilePath or upload.wikimedia.org link). */
function fileOf(url: string): string | null {
  const m = /\/Special:FilePath\/([^?#]+)/.exec(url) ?? /upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/.exec(url)
  return m ? canon(m[1]) : null
}

/** Whether Poster Maker leaves this flag out. The address may carry the
 *  site's base (the test site's "/Global/cf/…"). */
export function isBlocked(f: { url: string; key?: string; alias?: string[] }): boolean {
  if (f.key && KEYS.has(f.key.replace(/#.*$/, ""))) return true
  if (f.alias?.some(k => KEYS.has(k))) return true
  if (HOSTED.some(h => f.url.endsWith(h))) return true
  const file = fileOf(f.url)
  return !!file && FILES.has(file.toLowerCase())
}
