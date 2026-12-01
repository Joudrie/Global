// Language Quiz: the four choices for one sentence (the screen is
// src/components/LanguageQuizScreen.tsx; the sentences are src/data/languages.ts).
//
// A choice is only fair if the sentence could not also be read as that
// language. Close pairs (Croatian and Serbian, Indonesian and Malay, Danish and
// Norwegian) stay as distractors because each sentence uses words or spellings
// the other language doesn't (kava/kafa, taksi/teksi, opp/op);
// scripts/languagequiz.test.mjs checks those markers and the choices.
import { detectScript, languageNote } from "../data/languages"
import type { LanguageRecord, Script } from "../data/languages"
import { seededRandom } from "./prng"
import { t, msg, fill } from "../i18n"

/** A language's name in the language in use. Names are keyed by their
 *  English (data/languages.ts, data/languageShares.ts): German is a reviewed
 *  table in src/i18n/de/games-c.ts, checked against Intl.DisplayNames("de"). */
export const languageName = (l: { name: string }) => {
  // A language that shares its English name with a place ("Silesian" is also a
  // Polish region) is keyed "<name> (language)" so the two can differ.
  const key = `${l.name} (language)`
  const own = t(key)
  return own !== key ? own : t(l.name)
}

// The reveal's line for a language with no note of its own (data/languages.ts
// languageNote), one whole sentence per script so each language can word it.
const SCRIPT_NOTE: Record<Script, string> = {
  latin: msg("{language} is written in the Latin script."),
  cyrillic: msg("{language} is written in the Cyrillic script."),
  greek: msg("{language} is written in the Greek script."),
  han: msg("{language} is written in the Chinese (Han) script."),
  hangul: msg("{language} is written in the Korean Hangul script."),
  arabic: msg("{language} is written in the Arabic script."),
  hebrew: msg("{language} is written in the Hebrew script."),
  devanagari: msg("{language} is written in the Devanagari script."),
  bengali: msg("{language} is written in the Bengali script."),
  tamil: msg("{language} is written in the Tamil script."),
  sinhala: msg("{language} is written in the Sinhala script."),
  thai: msg("{language} is written in the Thai script."),
  khmer: msg("{language} is written in the Khmer script."),
  burmese: msg("{language} is written in the Burmese script."),
  ethiopic: msg("{language} is written in the Ethiopic script."),
  georgian: msg("{language} is written in the Georgian script."),
  armenian: msg("{language} is written in the Armenian script."),
  gothic: msg("{language} is written in the Gothic script."),
  coptic: msg("{language} is written in the Coptic script."),
  cuneiform: msg("{language} is written in the cuneiform script."),
  hieroglyph: msg("{language} is written in the Egyptian hieroglyph script."),
  other: msg("{language} ({native})."),
}

/** The line under an answer, in the language in use: the language's own
 *  note (translated where it's shown), or which script it's written in. */
export function noteFor(l: LanguageRecord): string {
  const english = languageNote(l)
  const key = SCRIPT_NOTE[detectScript(l.sample)]
  if (english !== fill(key, { language: l.name, native: l.nativeName })) return t(english)
  return t(key, { language: languageName(l), native: l.nativeName })
}

/** The target and three distractors, shuffled. Distractors are drawn from ALL
 *  languages and strongly prefer the SAME writing system as the target, so you
 *  can't win just by recognising the alphabet. */
export function getChoices(target: LanguageRecord, all: LanguageRecord[], seed: string): LanguageRecord[] {
  const rng = seededRandom(seed + target.code)
  const targetScript = detectScript(target.sample)
  const pool = all.filter(l => l.code !== target.code && l.sample !== target.sample)
  const picks: LanguageRecord[] = []
  const add = (l?: LanguageRecord) => { if (l && !picks.find(p => p.code === l.code)) picks.push(l) }
  const shuffled = (arr: LanguageRecord[]) => arr.sort(() => rng() - 0.5)

  if (target.difficulty === 'extreme') {
    // Extreme = a dead / ancient language. If the distractors are living
    // languages, "it's the only dead one" becomes the shortcut — so we keep the
    // distractors DEAD too, forcing actual recognition. Same script first (so
    // the alphabet isn't a giveaway either), then any other dead language.
    const dead = pool.filter(l => l.difficulty === 'extreme')
    for (const c of target.confusableWith) { const l = dead.find(p => p.code === c); add(l) }
    shuffled(dead.filter(l => detectScript(l.sample) === targetScript)).forEach(add)
    shuffled(dead).forEach(add)
    // Last resort only if there still aren't 3 dead options: same-script living.
    shuffled(pool.filter(l => detectScript(l.sample) === targetScript)).forEach(add)
  } else {
    // 1. Curated confusables first
    for (const c of target.confusableWith) add(pool.find(p => p.code === c))
    // 2. Same-script languages (the key anti-giveaway step)
    shuffled(pool.filter(l => detectScript(l.sample) === targetScript)).forEach(add)
  }
  // Final fallback so there are always 4 choices.
  shuffled(pool).forEach(add)

  return [target, ...picks.slice(0, 3)].sort(() => rng() - 0.5)
}
