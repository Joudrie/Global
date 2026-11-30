import { FLAGS } from '../data/flags'
import type { FlagRecord } from '../data/flags'
import { shuffleWithSeed, shuffleWithRng, seededRandom } from './prng'

export interface Question {
  target: FlagRecord
  choices: FlagRecord[]  // 4 total including target
  correctIndex: number
}

function getDistractors(target: FlagRecord, count: number, rngSeed: string): FlagRecord[] {
  const rng = seededRandom(rngSeed + target.code)

  const confusables = target.confusableWith
    .map(c => FLAGS.find(f => f.code === c))
    .filter((f): f is FlagRecord => !!f && f.code !== target.code)

  const shuffledConfusables = shuffleWithRng(confusables, rng)
  const picked: FlagRecord[] = shuffledConfusables.slice(0, count)

  if (picked.length < count) {
    const sameRegion = shuffleWithRng(FLAGS.filter(
      f => f.region === target.region && f.code !== target.code && !picked.find(p => p.code === f.code)
    ), rng)
    picked.push(...sameRegion.slice(0, count - picked.length))
  }

  if (picked.length < count) {
    const rest = shuffleWithRng(FLAGS.filter(
      f => f.code !== target.code && !picked.find(p => p.code === f.code)
    ), rng)
    picked.push(...rest.slice(0, count - picked.length))
  }

  return picked.slice(0, count)
}

export function buildQuestion(target: FlagRecord, seed: string): Question {
  const distractors = getDistractors(target, 3, seed)
  const allChoices = [target, ...distractors]
  const rng = seededRandom(seed + target.code + 'order')
  const shuffled = shuffleWithRng(allChoices, rng)
  const correctIndex = shuffled.findIndex(f => f.code === target.code)
  return { target, choices: shuffled, correctIndex }
}

export function buildDailyQuiz(dateStr: string, count = 10): Question[] {
  const shuffled = shuffleWithSeed(FLAGS, dateStr)
  const selected = shuffled.slice(0, count)
  return selected.map(flag => buildQuestion(flag, dateStr))
}

export function buildSetQuiz(flags: FlagRecord[], seed: string, max = 10): Question[] {
  const shuffled = shuffleWithSeed(flags, seed)
  const selected = shuffled.slice(0, max)
  return selected.map(flag => buildQuestion(flag, seed))
}
