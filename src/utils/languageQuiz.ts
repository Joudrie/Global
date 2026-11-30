// Language Quiz: the four choices for one sentence (the screen is
// src/components/LanguageQuizScreen.tsx; the sentences are src/data/languages.ts).
//
// A choice is only fair if the sentence could not also be read as that
// language. Close pairs (Croatian and Serbian, Indonesian and Malay, Danish and
// Norwegian) stay as distractors because each sentence uses words or spellings
// the other language doesn't (kava/kafa, taksi/teksi, opp/op);
// scripts/languagequiz.test.mjs checks those markers and the choices.
import { detectScript } from "../data/languages"
import type { LanguageRecord } from "../data/languages"
import { seededRandom } from "./prng"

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
