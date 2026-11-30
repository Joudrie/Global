// Answer choices for the US City Flags quiz (components/USCityFlagScreen.tsx):
// the city whose flag is shown plus three others. Pure apart from the rng.
//
// Two rules keep every wrong option fairly wrong:
//  - names: the buttons show only the city's name, and three cities are called
//    Springfield (IL, MO, MA), so never two of the same name in one round;
//  - look-alikes: two flags from one US_CITY_LOOKALIKES group (a seal on plain
//    blue, a red-white-red stripe with an emblem…) can't be told apart at quiz
//    size, so a round holds at most one city from each group.

import { US_CITY_LOOKALIKES } from "../data/usCityFlags"
import type { CityFlag } from "../data/usCityFlags"
import { shuffleWithRng } from "./prng"

export type Rng = () => number

const GROUP = new Map<string, number>()
US_CITY_LOOKALIKES.forEach((ids, i) => ids.forEach(id => GROUP.set(id, i)))

/** Whether two cities' flags are near-identical (the same look-alike group). */
export function lookAlike(a: string, b: string): boolean {
  const g = GROUP.get(a)
  return a !== b && g !== undefined && g === GROUP.get(b)
}

/** `target` and up to three others from `pool`, shuffled: no repeated name, no look-alike pair. */
export function cityChoices(target: CityFlag, pool: CityFlag[], rng: Rng): CityFlag[] {
  const chosen = [target]
  for (const c of shuffleWithRng(pool, rng)) {
    if (chosen.length === 4) break
    if (chosen.some(o => o.id === c.id || o.name === c.name || lookAlike(o.id, c.id))) continue
    chosen.push(c)
  }
  return shuffleWithRng(chosen, rng)
}
