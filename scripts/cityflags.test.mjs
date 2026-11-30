// City flags (the Codex's "City Flags" section, beta): src/data/cityFlags.ts,
// written by scripts/cities/build.mjs, and src/data/cityAtlas.ts, which joins
// it with the U.S. cities.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const { WORLD_CITY_FLAGS, US_CITY_POPULATION } = await src('data/cityFlags.ts')
const { CITY_ATLAS, ALL_ATLAS_CITIES, formatPopulation } = await src('data/cityAtlas.ts')
const { CITY_CONTINENTS, cityContinent } = await src('data/cityContinents.ts')
const { FLAGS } = await src('data/flags.ts')
const { US_CITY_FLAGS } = await src('data/usCityFlags.ts')
const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')

// The selection rules in scripts/cities/build.mjs (AREAS).
const MIN_POP = 100_000
const RULE = { Europe: { max: 25, min: 10 }, World: { max: 15, min: 5 } }
// City-states: their city flag is the national flag. The U.S. is hand-picked (usCityFlags.ts).
const NO_CITIES = ['MC', 'VA', 'SG', 'US']
const regionOf = new Map(FLAGS.map(f => [f.code, f.region]))
const continentOf = code => cityContinent(code, regionOf.get(code))
const byCountry = new Map()
for (const c of WORLD_CITY_FLAGS) byCountry.set(c.country, [...(byCountry.get(c.country) ?? []), c])

test('every city has a hosted flag, a dated population and a free licence', () => {
  for (const c of WORLD_CITY_FLAGS) {
    assert.match(c.flagUrl, /^\/city-flags\/[a-z]{2}\/[a-z0-9-]+\.(svg|png|jpg|gif|webp)$/, c.id)
    assert.ok(c.flagUrl.startsWith(`/city-flags/${c.country.toLowerCase()}/`), `${c.id}: filed under its country`)
    const file = path.join(ROOT, 'public', c.flagUrl)
    assert.ok(fs.existsSync(file) && fs.statSync(file).size > 100, `${c.id}: ${c.flagUrl} is missing`)
    assert.ok(Number.isInteger(c.population) && c.population > 0, `${c.id}: population`)
    assert.ok(Number.isInteger(c.year) && c.year >= 1990 && c.year <= new Date().getFullYear(), `${c.id}: year ${c.year}`)
    assert.match(c.licence, /^(Public domain|CC0|CC BY(-SA)? [\d.]+( [A-Za-z-]+)?)$/, `${c.id}: licence ${c.licence}`)
    assert.match(c.commons, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${c.id}: Commons page`)
    assert.ok(c.name && !/^Q\d+$/.test(c.name) && c.local !== c.name, `${c.id}: name`)
    if (c.description) assert.ok(c.article?.startsWith('https://en.wikipedia.org/wiki/') && c.description.length <= 260, `${c.id}: description source`)
  }
})

test('no city is listed twice', () => {
  const unique = (xs, what) => assert.equal(new Set(xs).size, xs.length, `duplicate ${what}`)
  unique(WORLD_CITY_FLAGS.map(c => c.id), 'id')
  unique(WORLD_CITY_FLAGS.map(c => c.flagUrl), 'image')
  unique(WORLD_CITY_FLAGS.map(c => c.commons), 'Commons file')
  unique(WORLD_CITY_FLAGS.map(c => `${c.country} ${c.name}`), 'name in a country')
  unique(ALL_ATLAS_CITIES.map(x => x.city.key), 'atlas key')
})

/** A country's cities follow its area's rule: every place of 100,000 or more,
 *  at most `max`, topped up to `min` only when it has fewer big ones. */
function followsRule(code, list, { max, min }) {
  const others = list.filter(c => !c.capital)
  const small = others.filter(c => c.population < MIN_POP)
  assert.ok(others.length <= (small.length ? min : max), `${code}: ${others.length} cities`)
  if (small.length) assert.ok(others.filter(c => c.population >= MIN_POP).length < min, `${code}: topped up although it has ${min} big cities`)
}

test('Europe: every country but the city-states, each with its cities by the rule', () => {
  const europe = FLAGS.filter(f => f.region === 'Europe').map(f => f.code)
  for (const code of europe) {
    if (NO_CITIES.includes(code)) { assert.ok(!byCountry.has(code), code); continue }
    const list = byCountry.get(code)
    assert.ok(list?.length, `${code} has no cities`)
    assert.ok(list.filter(c => c.capital).length <= 1, `${code}: one capital`)
    followsRule(code, list, RULE.Europe)
  }
  // The capital is there wherever it has a flag of its own: London and
  // Athens have none on Wikimedia Commons, and Copenhagen's and Luxembourg
  // City's are logos (scripts/cities/build.mjs, DROP).
  const NO_CAPITAL = ['DK', 'GB', 'GR', 'LU']
  const without = [...byCountry].filter(([code, list]) => europe.includes(code) && !list.some(c => c.capital)).map(([code]) => code).sort()
  assert.deepEqual(without, NO_CAPITAL, 'countries listed without their capital')
})

test('the rest of the world: the countries that have city flags, each by its rule', () => {
  for (const code of byCountry.keys()) assert.ok(regionOf.has(code) && !NO_CITIES.includes(code), `${code} isn't a country with its own cities here`)
  const world = [...byCountry].filter(([code]) => regionOf.get(code) !== 'Europe')
  for (const [code, list] of world) {
    followsRule(code, list, RULE.World)
    // Bolivia (La Paz and Sucre) and South Africa (Pretoria, Cape Town and
    // Bloemfontein) have more than one capital.
    assert.ok(list.filter(c => c.capital).length <= (['BO', 'ZA'].includes(code) ? 3 : 1), `${code}: capitals`)
  }
  // Every continent has some, and the countries with the most city flags on
  // Wikimedia Commons are there.
  for (const code of ['JP', 'BR', 'CA', 'MX', 'PH', 'CO', 'KR', 'AR']) assert.ok(byCountry.get(code)?.length >= 5, `${code}: a few cities`)
})

test('each country lists its cities biggest first', () => {
  for (const [code, list] of byCountry) {
    for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].population >= list[i].population, `${code}: ${list[i - 1].name} before ${list[i].name}`)
  }
  for (const cont of CITY_ATLAS) for (const k of cont.countries) {
    const pops = k.cities.map(c => c.population ?? -1)
    assert.deepEqual(pops, [...pops].sort((a, b) => b - a), `${k.name}: biggest first`)
  }
})

test('the file runs Europe first, then the other continents, each country A–Z', () => {
  const name = new Map(FLAGS.map(f => [f.code, f.name]))
  const order = WORLD_CITY_FLAGS.map(c => [CITY_CONTINENTS.indexOf(continentOf(c.country)), name.get(c.country)])
  for (let i = 1; i < order.length; i++) {
    const [a, b] = [order[i - 1], order[i]]
    assert.ok(a[0] < b[0] || (a[0] === b[0] && a[1].localeCompare(b[1]) <= 0), `${WORLD_CITY_FLAGS[i].id} is out of order`)
  }
})

test('the atlas: every continent in the Codex order, countries A–Z, the U.S. under North America', () => {
  assert.deepEqual(CITY_ATLAS.map(c => c.name), [...CITY_CONTINENTS])
  for (const cont of CITY_ATLAS) {
    const names = cont.countries.map(k => k.name)
    assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)), `${cont.name}: A–Z`)
    for (const k of cont.countries) assert.equal(continentOf(k.code), cont.name, `${k.name} under ${cont.name}`)
  }
  assert.equal(CITY_ATLAS.find(c => c.name === 'Asia').countries.some(k => k.code === 'IL'), true, 'the Middle East is under Asia')
  const us = CITY_ATLAS.find(c => c.name === 'North America').countries.find(k => k.code === 'US')
  assert.equal(us?.cities.length, US_CITY_FLAGS.length, 'every U.S. city')
  assert.equal(ALL_ATLAS_CITIES.length, WORLD_CITY_FLAGS.length + US_CITY_FLAGS.length)
  assert.ok(CITY_ATLAS.every(c => c.countries.every(k => k.cities.length)), 'no empty continent or country')
  // Every population belongs to a city in usCityFlags.ts (a city whose flag is
  // gone from Commons, like Dallas, is in the source but not in US_CITY_FLAGS).
  const ids = new Set([...fs.readFileSync(path.join(ROOT, 'src/data/usCityFlags.ts'), 'utf8').matchAll(/\bc\("([a-z0-9-]+)"/g)].map(m => m[1]))
  for (const id of Object.keys(US_CITY_POPULATION)) assert.ok(ids.has(id), `${id} isn't a U.S. city`)
  assert.ok(Object.keys(US_CITY_POPULATION).length >= US_CITY_FLAGS.length - 5, 'most U.S. cities have a population')
})

test('the Mega Codex names two cities of one name by their country', () => {
  const cities = ALL_FLAGS_AZ.filter(f => f.url.startsWith('/city-flags/'))
  // Every city flag is in, once, unless it is the same flag as one above it
  // (Vienna, the city and the state).
  assert.ok(cities.length >= WORLD_CITY_FLAGS.length * 0.85, `${cities.length} of ${WORLD_CITY_FLAGS.length}`)
  const titles = cities.map(f => f.title.toLowerCase())
  assert.equal(new Set(titles).size, titles.length, 'two cities share a title')
  // "(city)" sets a city apart from a region of its name, never from another city.
  const plain = new Set(ALL_FLAGS_AZ.filter(f => f.url.startsWith('/city-flags/') || US_CITY_FLAGS.some(c => c.flagUrl === f.url)).map(f => f.title.toLowerCase()))
  for (const f of cities.filter(x => / \(city\)$/.test(x.title))) assert.ok(!plain.has(f.title.replace(/ \(city\)$/, '').toLowerCase()), `${f.title} beside a city of that name`)
})

test('populations read plainly', () => {
  assert.equal(formatPopulation(2_113_705), '2.1 million')
  assert.equal(formatPopulation(931_298), '931,298')
  assert.equal(formatPopulation(12_655_050), '12.7 million')
})
