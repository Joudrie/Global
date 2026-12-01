// A language's whole dictionary in one pack: its core and its data parts
// merged, as the app has it once loadLanguageData() is done. For the tests
// and the content pages' build (scripts/prerender.mjs); the app itself never
// imports this, so the two chunks stay apart (languages.ts → load, loadData).
import { LANGUAGES } from "./languages"
import { mergeParts } from "./types"
import type { LanguagePack } from "./types"

/** The full pack for `code`, or null for English (and any code we don't speak). */
export async function fullPack(code: string): Promise<LanguagePack | null> {
  const l = LANGUAGES.find(x => x.code === code)
  if (!l?.load) return null
  const [core, data] = await Promise.all([l.load(), l.loadData?.()])
  return data ? mergeParts([core.default, data.default]) : core.default
}
