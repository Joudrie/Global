// Every flag of the Mega Codex, loaded when a screen needs it, with its tags,
// a key → flag map and its search index: Poster Maker (components/PosterMakerScreen.tsx)
// and the profile's flags (components/ProfileFlagsPicker.tsx) share it.
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { lang } from "../i18n"
import { localNames, typedSpellings, regionName, cityName } from "../i18n/places"
import { megaIndex } from "./megaSearch"
import type { MegaIndex } from "./megaSearch"
import type { MegaFlag } from "../data/megaCodex"
import { buildMegaTags } from "../data/megaTags"
import type { MegaTags } from "../data/megaTags"
import { rankOf } from "../data/megaKinds"
import { LOCAL_FLAGS_TEST, FLAG_PROPOSALS_TEST, GREEK_LIFE_TEST } from "../features"

/** Every flag of the Mega Codex, as the Codex's wall has them (with its switches: proposals, Greek Life, towns). */
export async function loadMegaBase(): Promise<MegaFlag[]> {
  const m = await import("../data/megaCodex")
  let all = m.ALL_FLAGS_AZ
  if (FLAG_PROPOSALS_TEST()) all = (await import("../data/flagProposals")).withProposals(all)
  if (GREEK_LIFE_TEST()) all = (await import("../data/greekLife")).withGreekLife(all)
  return all
}
export async function loadMegaTowns(base: MegaFlag[]): Promise<MegaFlag[]> {
  if (!LOCAL_FLAGS_TEST()) return base
  const m = await import("../flagmap/codexIndex")
  return m.loadMegaWithTowns(base).catch(() => base)
}

/** Other names search finds: a country's in the language in use, a state's or city's. */
export function otherNames(f: MegaFlag): string[] {
  const aka = f.aka ?? []
  if (lang() === "en") return aka
  const key = f.key ?? ""
  if (key.startsWith("country:")) return localNames(key.slice(8)).flatMap(n => typedSpellings(n))
  return [...aka, regionName(f.title), cityName(f.title)]
}

/** The Mega Codex's flags (the wall's list, then the towns when they arrive),
 *  its tags, flags by key and the search index (built when first asked). */
export function useMegaCodex() {
  const [all, setAll] = useState<MegaFlag[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    loadMegaBase().then(base => {
      if (!live) return
      setAll(base)
      loadMegaTowns(base).then(full => { if (live && full !== base) setAll(full) })
    }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [])
  const tags = useMemo<MegaTags | null>(() => (all ? buildMegaTags(all) : null), [all])
  const byKey = useMemo(() => {
    const m = new Map<string, MegaFlag>()
    for (const f of all ?? []) if (f.key) m.set(f.key, f)
    return m
  }, [all])
  const indexRef = useRef<{ list: MegaFlag[]; index: MegaIndex<MegaFlag> } | null>(null)
  const getIndex = useCallback(() => {
    if (!all) throw new Error("not loaded")
    if (indexRef.current?.list !== all) indexRef.current = { list: all, index: megaIndex(all, otherNames, rankOf) }
    return indexRef.current.index
  }, [all])
  return { all, failed, tags, byKey, getIndex }
}
