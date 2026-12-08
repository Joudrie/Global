// Flag Map's countries built from a config (scripts/flagmap/country.mjs,
// scripts/flagmap/countries/<cc>.json): the configs, the matching rules, the
// place card's lines, and the built levels where the data is here.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { feature } from 'topojson-client'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { CONFIG_DIR, UI_DIR, loadConfig, configCountries, isConfigOnly, codeKey, nameKey, nameCase, distinctNames, wantedFlags, cardInfo, readManifest, batchConfig } = await import('./flagmap/country.mjs')
const { countryOfLevel, regionOfCountry } = await import('../src/flagmap/dataUrl.ts')
const { cardLine } = await import('../src/flagmap/countryCard.ts')
const { haveWorkData } = await import('./flagmap/regions.mjs')
const GEO = path.join(ROOT, 'public/flagmap/geo')
const FP = 'http://commons.wikimedia.org/wiki/Special:FilePath/'
const b = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]))

test('codes, names and keys as the configs write them', () => {
  assert.equal(codeKey('5001', { digits: 5 }), '05001', "a DANE code Wikidata wrote without its zero")
  assert.equal(codeKey('05001', { digits: 5 }), '05001')
  assert.equal(codeKey('501', { digits: 5 }), '')
  assert.equal(codeKey('LT-07', { only: '^LT-\\d{2}$', strip: '^LT-' }), '07')
  assert.equal(codeKey('LV-007', { only: '^LT-\\d{2}$', strip: '^LT-' }), '', "another country's code under the same property")
  const strip = '^(partido|departamento)\\s+(de\\s+|del\\s+)?'
  assert.equal(nameKey('Partido de La Matanza', strip), 'la matanza')
  assert.equal(nameKey('Departamento Río Cuarto', strip), 'rio cuarto')
  assert.equal(nameKey("Departamento O'Higgins", strip), 'o higgins')
  const es = { lang: 'es', small: ['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en'] }
  for (const [upper, want] of [['SAN JOSÉ DE CÚCUTA', 'San José de Cúcuta'], ['EL CARMEN DE VIBORAL', 'El Carmen de Viboral'], ['VALLE DEL GUAMUEZ', 'Valle del Guamuez'],
    ['MIRITÍ - PARANÁ', 'Mirití - Paraná'], ['BOGOTÁ, D.C.', 'Bogotá, D.C.']]) assert.equal(nameCase(upper, es), want)
  assert.deepEqual(distinctNames([{ code: '1', name: 'A' }, { code: '2', name: 'B' }, { code: '3', name: 'A' }]).map(a => a.name), ['A (1)', 'B', 'A (3)'])
  assert.equal(nameCase('BELET WEYNE', { lang: 'en' }), 'Belet Weyne', "a geoBoundaries source in capitals (Somalia's)")
})

test("--batch: a config from geoBoundaries' ADM2, its count of areas set by the first build, names in capitals written as names", () => {
  const r = { cc: 'zz', iso3: 'ZZZ', country: 'Q1', units: 12, source: 'geoBoundaries ZZZ-ADM2-1 (X; CC BY 4.0; 2020)', sourceName: 'X', licence: 'CC BY 4.0' }
  const cfg = batchConfig(r)
  assert.equal(cfg.level.expect, undefined, "a parent with one area isn't drawn again, so the source's count isn't the map's")
  assert.equal(cfg.level.case, undefined)
  assert.equal(cfg.level.key, 'zz/d/{parent}')
  assert.deepEqual(batchConfig({ ...r, caps: true }).level.case.lang, 'en')
})

test('every config: a country with a region, its level its own, its credit and report code; the old scripts\' tables kept in step', async () => {
  const all = configCountries({ all: true })
  assert.ok(all.includes('co') && all.includes('ar') && all.includes('lt'), all.join(' '))
  for (const cc of all) {
    const c = loadConfig(cc)
    assert.equal(c.country, cc)
    assert.ok(['live', 'standby'].includes(c.status), `${cc}: status`)
    assert.ok(regionOfCountry(cc), `${cc}: a region (src/flagmap/dataUrl.ts)`)
    const key = c.level.key.replace('{parent}', 'X1')
    assert.equal(countryOfLevel(key), cc, `${cc}: ${c.level.key} is its own level (dataUrl.ts → countryOfLevel)`)
    assert.ok(c.level.id.startsWith(cc) && c.level.id.includes('{code}'), `${cc}: ids "${cc}…{code}"`)
    assert.ok(['code', 'name', 'country'].includes(c.flags.match.by), `${cc}: flags by code, name or country`)
    assert.ok(c.card?.length && c.card.every(l => new RegExp(l.ids) && (l.code || l.source)), `${cc}: the place card's lines`)
    for (const l of c.card) if (l.source) assert.ok(/^https:\/\//.test(l.source[1]) && l.source[0].length > 5, `${cc}: a credit and its link`)
    if (c.status === 'standby') assert.ok(fs.existsSync(path.join(ROOT, 'scripts/flagmap', c.replaces)), `${cc}: ${c.replaces} still builds it`)
    else assert.deepEqual(JSON.parse(fs.readFileSync(path.join(UI_DIR, `${cc}.json`), 'utf8')), cardInfo(c), `${cc}: src/flagmap/countries/${cc}.json is the config's (run country.mjs ${cc})`)
  }
  for (const f of fs.readdirSync(UI_DIR)) assert.equal(loadConfig(f.slice(0, 2))?.status, 'live', `src/flagmap/countries/${f}: a live config's`)
  // Colombia's and Argentina's configs say what colombia.mjs and argentina.mjs do.
  const co = await import('./flagmap/colombia.mjs'), ar = await import('./flagmap/argentina.mjs')
  assert.deepEqual(loadConfig('co').level.parent.ids, co.CO_DEPTS)
  assert.deepEqual(loadConfig('co').level.extra.areas, Object.fromEntries(Object.entries(co.CO_ANM).map(([k, v]) => [String(k), v])))
  assert.equal(loadConfig('co').level.extra.source.url, co.GB_COL)
  assert.deepEqual(loadConfig('ar').level.parent.ids, Object.fromEntries(Object.entries(ar.AR_PROVS).map(([k, [id]]) => [k, id])))
  assert.deepEqual(loadConfig('ar').flags.match.parentItems, Object.fromEntries(Object.entries(ar.AR_PROVS).map(([k, [, q]]) => [k, q])))
  assert.deepEqual(loadConfig('ar').flags.match.aliases, ar.AR_ITEM)
  assert.deepEqual(loadConfig('ar').level.skip, ar.AR_LEFT_OUT)
  // FLAGMAP_ONLY hands a live config's country to country.mjs; never a standby's, nor one of the old scripts'.
  assert.ok(isConfigOnly('lt') && !isConfigOnly('co') && !isConfigOnly('de') && !isConfigOnly('lt,de') && !isConfigOnly(undefined))
})

test("the place card: a config's report code and credit, the first line that matches", () => {
  const cards = ['co', 'lt'].map(cc => cardInfo(loadConfig(cc)))
  assert.deepEqual(cardLine(cards, 'co05001'), { code: 'DANE code 05001', source: ['IGAC – Límites de entidades territoriales (adapted) · CC BY 4.0', 'https://mapas2.igac.gov.co/server/rest/services/limites/limites/MapServer'] })
  assert.equal(cardLine(cards, 'co91263').source[0], 'DANE – Marco Geoestadístico Nacional, via geoBoundaries (adapted) · CC BY 4.0', 'an área no municipalizada')
  assert.equal(cardLine(cards, 'co91263').code, 'DANE code 91263')
  assert.equal(cardLine(cards, 'lt57').code, 'ISO 3166-2 code LT-57')
  assert.equal(cardLine(cards, 'CO-ANT'), null)
  assert.equal(cardLine(cards, 'de09162'), null)
  // FlagMapScreen asks the configs first.
  const screen = fs.readFileSync(path.join(ROOT, 'src/components/FlagMapScreen.tsx'), 'utf8')
  assert.match(screen, /const listed = countryCard\(card\.id\)/)
  assert.match(screen, /const code = listed\?\.code \? listed\.code : /)
  assert.match(screen, /const source: \[string, string\] = listed\?\.source \? listed\.source : /)
})

test("flags by code: the one flag a code's items agree on, never the arms; by name: the one item of the name in its parent, aliases, the seat's where allowed", async () => {
  const cfg = { country: 'xx', level: { id: 'xx{code}', kind: 'municipality' }, flags: { match: { by: 'code', property: 'P1', normalize: { digits: 5 }, via: 'code' } } }
  const rows = [
    b({ item: 'Q1', id: '5001', flag: FP + 'Flag of A.svg', rank: 'x#NormalRank' }),
    b({ item: 'Q2', id: '05001', flag: FP + 'Flag of A.svg', rank: 'x#NormalRank' }),
    b({ item: 'Q3', id: '05002', flag: FP + 'Escudo de B.svg', rank: 'x#NormalRank' }),
    b({ item: 'Q4', id: '05003', flag: FP + 'Flag of C.svg', rank: 'x#NormalRank' }),
    b({ item: 'Q5', id: '05003', flag: FP + 'Flag of D.svg', rank: 'x#NormalRank' }),
  ]
  const members = ['05001', '05002', '05003', '05004'].map(code => ({ code, name: code, parent: '05' }))
  const got = await wantedFlags(cfg, members, { query: async () => rows, log: () => {} })
  assert.deepEqual(got.map(w => [w.geoid, w.file, w.item]), [['xx05001', 'Flag of A.svg', 'Q1']], 'two items agreeing; never the arms; two items disagreeing give none')
  const byName = { country: 'xx', level: { id: 'xx{code}' }, flags: { match: { by: 'name', classes: ['Q9'], lang: 'es', strip: '^partido\\s+(de\\s+)?', parentItems: { '06': 'Q60' }, aliases: { '06003': 'Q13' }, unmatched: 1,
    fallback: { classes: ['Q8'], country: 'Q414', parents: ['06'] } } } }
  const q = async query => (/wdt:P17/.test(query)
    ? [b({ item: 'Q20', label: 'Lobos', dept: 'Q12', flag: FP + 'Bandera de Lobos.svg', rank: 'x#NormalRank' })]
    : [b({ item: 'Q11', label: 'Partido de Azul', prov: 'Q60', flag: FP + 'Bandera de Azul.svg', rank: 'x#NormalRank' }),
       b({ item: 'Q12', label: 'Partido de Lobos', prov: 'Q60' }),
       b({ item: 'Q13', label: 'Partido de Coronel Rosales', prov: 'Q60', flag: FP + 'Bandera de Rosales.svg', rank: 'x#NormalRank' }),
       b({ item: 'Q14', label: 'Azul', prov: 'Q99', flag: FP + 'Other.svg', rank: 'x#NormalRank' })])
  const named = await wantedFlags(byName, [{ code: '06001', name: 'Azul', parent: '06' }, { code: '06002', name: 'Lobos', parent: '06' }, { code: '06003', name: 'Coronel de Marina Leonardo Rosales', parent: '06' }],
    { query: q, log: () => {} })
  assert.deepEqual(named.map(w => [w.geoid, w.file]), [['xx06001', 'Bandera de Azul.svg'], ['xx06002', 'Bandera de Lobos.svg'], ['xx06003', 'Bandera de Rosales.svg']],
    "by its parent and name, not another province's Azul; Lobos by its seat; Rosales by its alias")
  await assert.rejects(wantedFlags({ ...byName, flags: { match: { ...byName.flags.match, unmatched: 0, aliases: {} } } }, [{ code: '06009', name: 'Nowhere', parent: '06' }], { query: q, log: () => {} }), /only 0 of 1 matched/)
})

const dataTest = (name, fn) => test(name, { skip: !haveWorkData() && 'no Flag Map data below the first level here' }, fn)
dataTest('the countries built from a config: each parent a tap from its level, every area drawn, every flag found on the map', () => {
  for (const cc of configCountries()) {
    const c = loadConfig(cc)
    // (Its parents' files: a1/<cc>, or the config's `parents` (the Philippines' provinces, a file per
    // region); only the keys to its own level (Iraq's Kurdistan Region keeps its key to its governorates).)
    const files = [].concat(c.parents ?? `a1/${cc}`).map(k => path.join(GEO, `${k}.json`))
    if (!files.every(f => fs.existsSync(f))) continue
    const own = new RegExp('^' + c.level.key.replace('{parent}', '[^/]+') + '$')
    const parents = files.flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')).objects.areas.geometries.map(g => g.properties)).filter(p => p.k && own.test(p.k))
    if (!parents.length) continue // (not built in this working copy yet)
    const { flags } = readManifest(cc)
    let n = 0, f = 0
    for (const p of parents) {
      const topo = JSON.parse(fs.readFileSync(path.join(GEO, `${p.k}.json`), 'utf8'))
      const areas = feature(topo, topo.objects.areas).features.map(x => x.properties)
      assert.ok(areas.length > 1, `${p.k}: more than one area`)
      assert.equal(new Set(areas.map(a => a.n)).size, areas.length, `${p.k}: names told apart`)
      for (const a of areas) {
        n++
        assert.match(a.id, new RegExp('^' + c.level.id.replace('{code}', '.+') + '$'), a.id)
        assert.equal(a.f ?? null, flags[a.id]?.file ?? null, `${a.id}: its flag`)
        if (a.f) f++
      }
    }
    if (c.level.expect) assert.equal(n, c.level.expect, `${cc}: areas`)
    assert.equal(f, Object.keys(flags).length, `${cc}: every flag found is on the map`)
    for (const m of Object.values(flags)) assert.ok(fs.existsSync(path.join(ROOT, 'public', m.file)), `${m.file}: downloaded`)
  }
})

test('a first level from a config ("parents": "countries"): a country the map draws as one area, its key a1/<cc>, only its own area named', async () => {
  const { UNITS } = await import('./flagmap/world.mjs')
  const firsts = configCountries().filter(cc => loadConfig(cc).parents === 'countries')
  assert.deepEqual(firsts, ['gf', 'gp', 'gu', 'lu', 'mq', 'pr', 're', 'yt'])
  for (const cc of firsts) {
    const c = loadConfig(cc)
    assert.equal(c.level.key, `a1/${cc}`, cc)
    assert.deepEqual(Object.values(c.level.parent.ids), [cc], cc)
    assert.ok(UNITS.some(u => u.id === cc), `${cc}: a unit on the first level (world.mjs)`)
  }
  // Luxembourg: Natural Earth's districts are gone, so geo.mjs gives it none of its own (its communes are the config's).
  assert.equal(UNITS.find(u => u.id === 'lu').adm1({}), false)
})
dataTest('the first levels from a config: the country a tap from them on countries.json', () => {
  const first = JSON.parse(fs.readFileSync(path.join(GEO, 'countries.json'), 'utf8')).objects.areas.geometries.map(g => g.properties)
  for (const cc of configCountries().filter(cc => loadConfig(cc).parents === 'countries')) {
    if (!fs.existsSync(path.join(GEO, `a1/${cc}.json`))) continue // (not built in this working copy yet)
    assert.deepEqual(first.filter(p => p.id === cc).map(p => p.k), [`a1/${cc}`], cc)
  }
})

test('the configs folder holds configs, their flags and crops only', () => {
  for (const f of fs.readdirSync(CONFIG_DIR)) assert.match(f, /^[a-z]{2}(\.flags|\.crops)?\.json$/, f)
})
