// Profiles: username and bio rules (and that the database has the same word
// list), the stats summary and achievements worked out from a save, profile
// links, the saved card (drawn on a fake canvas), the account calls against a
// fake Supabase (claim, a taken name, search, a player's profile, private and
// hidden ones, the SQL not run yet), the on/off switch, and the SQL files.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const TX = await src('profile/text.ts')
const W = await src('profile/words.ts')
const ST = await src('profile/stats.ts')
const ACH = await src('profile/achievements.ts')
const DATA_ACH = await src('data/achievements.ts')
const { ACHIEVEMENTS } = DATA_ACH
const FEATURES = await src('features.ts')
const L = await src('profile/local.ts')
const LINK = await src('profile/link.ts')
const CARD = await src('profile/card.ts')
const PUB = await src('profile/public.ts')
const P = await src('account/profiles.ts')
const A = await src('accounts.ts')
const { mergeSnapshots, MAIN_KEY, ruleFor } = await src('utils/mergeProgress.ts')
const { encodeDesign, decodeDesign } = await src('utils/flagStudio.ts')
const { FLAGS } = await src('data/flags.ts')
const G = await src('utils/gacha.ts')
const { GACHA_SETS } = G

const S = v => JSON.stringify(v)
const main = (over = {}) => S({
  username: '', learnedFlags: [], learnedSubs: [], crowns: [], currentStreak: 0, longestStreak: 0,
  lastDailyDate: null, dailyHistory: {}, funFactStreak: 0, lastFunFactDate: null, lastShareResult: null,
  premium: false, gamesPlayed: 0, ...over,
})

class MemoryStorage {
  constructor(init = {}) { this.m = new Map(Object.entries(init)) }
  get length() { return this.m.size }
  key(i) { return [...this.m.keys()][i] ?? null }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null }
  setItem(k, v) { this.m.set(k, String(v)) }
  removeItem(k) { this.m.delete(k) }
}

// ── Usernames and bios ──────────────────────────────────────────────────────

test('usernames: 3–20 letters, digits or _', () => {
  for (const ok of ['map_lover', 'Ann', 'a_b', 'Flag_Fan_2026', 'x'.repeat(20), '12345', 'Niger', 'Montenegro', 'class', 'bass', 'grass', 'therapist', 'grape', 'Essex', 'analysis', 'spicy', 'pakistan', 'cocktail', 'peacock', 'badminton', 'seanbean', 'Testing']) {
    assert.equal(TX.usernameProblem(ok), null, ok)
  }
  for (const bad of ['ab', 'x'.repeat(21), 'has space', 'émile', 'dash-name', 'dot.name', '___', '', '@ann']) {
    assert.equal(TX.usernameProblem(bad), 'format', bad)
  }
})

test('usernames: offensive words are refused, leetspeak and stretching too', () => {
  for (const bad of ['fuck', 'FUCK_you', 'sh1t_head', 'FUUUCK', '5h17', 'a55', 'x_ass_x', 'b00bs', 'n1gg3r', 'p0rn', 'kkk_member', 'KYS', 'D1ck', 'diiick', 'fag0t', 'Dyke']) {
    assert.equal(TX.usernameProblem(bad), 'offensive', bad)
  }
})

test('usernames: reserved names are refused, with digits and Globalio anywhere', () => {
  for (const bad of ['admin', 'Admin', 'ADMIN_2', 'admin123', 'adm1n', 's3an', 'Sean', 'globalio', 'globalio_fan', 'TheGlobalioTeam', 'joudrie99', 'moderator', 'support', 'official', 'null', 'undefined', 'root', 'system', 'staff']) {
    assert.equal(TX.usernameProblem(bad), 'reserved', bad)
  }
})

test('bios: up to 120 characters, no links, no offensive words; spaces tidied', () => {
  assert.equal(TX.bioProblem(''), null)
  assert.equal(TX.bioProblem('Learning every flag in Africa'), null)
  assert.equal(TX.bioProblem('push it real good, Paris history, grapes and therapists'), null)
  assert.equal(TX.bioProblem('a'.repeat(120)), null)
  assert.equal(TX.bioProblem('a'.repeat(121)), 'length')
  assert.equal(TX.bioProblem('🌍'.repeat(120)), null, 'an emoji counts once')
  assert.equal(TX.bioProblem('see www.example.com'), 'link')
  assert.equal(TX.bioProblem('https://x.y'), 'link')
  assert.equal(TX.bioProblem('no sh1t'), 'offensive')
  assert.equal(TX.bioProblem('what a f u c k'), null, 'spaced-out letters are not caught (kept simple)')
  assert.equal(TX.cleanBio('  two   spaces\nand a line  '), 'two spaces and a line')
})

test('the database has the same word list as src/profile/words.ts', () => {
  const sql = fs.readFileSync(path.join(ROOT, 'supabase/migrations/20261127100000_profiles.sql'), 'utf8')
  const block = sql.slice(sql.indexOf('insert into private.username_words'), sql.indexOf('on conflict (word, kind) do nothing'))
  const inSql = new Set([...block.matchAll(/\('([a-z]+)', '([a-z_]+)'\)/g)].map(m => `${m[2]}:${m[1]}`))
  const inTs = new Set([
    ...W.OFFENSIVE_ANYWHERE.map(w => `offensive_anywhere:${w}`), ...W.OFFENSIVE_WORDS.map(w => `offensive_word:${w}`),
    ...W.RESERVED_WORDS.map(w => `reserved_word:${w}`), ...W.RESERVED_ANYWHERE.map(w => `reserved_anywhere:${w}`),
  ])
  assert.deepEqual([...inSql].sort(), [...inTs].sort(), 'copy the lists into the migration (and profiles-setup.sql)')
  for (const w of [...W.OFFENSIVE_ANYWHERE, ...W.OFFENSIVE_WORDS, ...W.RESERVED_WORDS]) assert.match(w, /^[a-z]{2,30}$/)
  const setup = fs.readFileSync(path.join(ROOT, 'supabase/profiles-setup.sql'), 'utf8')
  assert.ok(setup.includes(`| username_words       | ${inTs.size} words`), 'profiles-setup.sql: the expected word count is out of date')
})

// ── Stats, achievements and the profile from a save ─────────────────────────

const now = Date.UTC(2026, 10, 27, 12)
const sample = () => ({
  [MAIN_KEY]: main({
    learnedFlags: ['FR', 'JP', 'KE', 'JP', 'XX'], crowns: ['europe', 'quickplay', 'world'], currentStreak: 8, longestStreak: 12,
    lastDailyDate: '2026-11-26', gamesPlayed: 40,
    dailyHistory: { '2026-10-03': { score: 7, total: 10 }, '2026-11-26': { score: 10, total: 10 } },
  }),
  globalio_total_plays: '57',
  globalio_hl_best: '14',
  globalio_doa_best: '0',
  globalio_realorbot_best: '27',
  globalio_flagfusion_best: S({ easy: 900, hard: 1300 }),
  globalio_citiesabroad_best: S({ 'easy-type': 340, 'hard-choice': 120 }),
  globalio_prideroulette_best: '6', globalio_prideroulette_best_42: '9',
  globalio_notagame_best: '99',
  globalio_gacha: S({ collected: ['FR', 'JP', 'FR'], xp: 3 }),
  globalio_flagstudio_v1: S({ current: null, saved: [{ id: 'd1', name: 'Mine', base: 'stripes', parts: {}, overlays: [], updated: 5 }] }),
  globalio_first_seen: String(Date.UTC(2026, 8, 14)),
  globalio_achievements: S({ 'daily-first': now - 5000, 'learn-50': now, junk: 4 }),
})

test('stats summary from a sample save', () => {
  const s = ST.statsOf(sample())
  assert.equal(s.flags, 3, 'learned country flags, each once, unknown codes left out')
  assert.equal(s.flagsOf, FLAGS.length)
  assert.equal(s.crowns, 2, 'only the Flag Set crowns')
  assert.equal(s.streak, 8)
  assert.equal(s.streakDay, '2026-11-26')
  assert.equal(s.bestStreak, 12)
  assert.equal(s.dailies, 2)
  assert.equal(s.games, 57, 'the higher of games launched and finished')
  assert.equal(s.collection, 2)
  assert.deepEqual(s.bests, { higherlower: 14, realorbot: 27, flagfusion: 1300, abroad: 340, prideroulette: 9 }, 'Cities Abroad\'s best is Abroad\'s')
  assert.equal(s.since, '2026-09')
  assert.equal(s.achievements, 2, 'unknown ids are ignored')
  assert.deepEqual(s.activity.map(a => a[0]), ['learn-50', 'daily-first'], 'newest first')
  assert.ok(S(s).length < 2000, 'small')
  assert.deepEqual(ST.bestsList(s).map(b => b.title).sort(), ['Abroad', 'Flag Fusion', 'Higher / Lower', 'Pride Roulette', 'Real or Bot'])
  assert.ok(ST.bestsList(s).every(b => b.value > 0))
})

test('a streak shows as 0 once it lapses', () => {
  const s = ST.statsOf(sample())
  assert.equal(ST.shownStreak(s, '2026-11-26'), 8)
  assert.equal(ST.shownStreak(s, '2026-11-27'), 8)
  assert.equal(ST.shownStreak(s, '2026-11-28'), 0)
  assert.equal(ST.shownStreak(s, '2026-12-01'), 0)
})

test('someone else’s stats are checked: junk is dropped or clamped', () => {
  assert.deepEqual(ST.readStats(null), ST.EMPTY_STATS)
  const r = ST.readStats({ flags: 5000, flagsOf: 197, crowns: 99, streak: -4, bests: { realorbot: 12, made_up: 9, forgery: 'x' }, since: 'never', activity: [['learn-50', 5], ['fake', 6], 'x'], achievements: 1e9 })
  assert.equal(r.flags, 197)
  assert.equal(r.crowns, ST.CROWN_COUNT)
  assert.equal(r.streak, 0)
  assert.deepEqual(r.bests, { realorbot: 12 })
  assert.equal(r.since, null)
  assert.deepEqual(r.activity, [['learn-50', 5]])
  assert.equal(r.achievements, ACHIEVEMENTS.length)
})

test('achievements earned from a save, and only new ones', () => {
  const snap = sample()
  const got = ACH.earned(snap)
  for (const id of ['daily-perfect', 'streak-7', 'crown-first', 'realorbot-10', 'realorbot-25', 'flagfusion-first', 'flagfusion-hard', 'studio-first', 'games-50']) assert.ok(got.includes(id), id)
  for (const id of ['daily-first', 'learn-50', 'streak-30', 'learn-100', 'crown-all', 'flagle-win', 'connections-win', 'gacha-25']) assert.ok(!got.includes(id), id)
  assert.equal(ACH.earned({}).length, 0, 'an empty save earns nothing')
  // Every achievement has an icon, a group and a way to get it; ids are unique.
  const ids = ACHIEVEMENTS.map(a => a.id)
  assert.equal(new Set(ids).size, ids.length)
  // About 30 for the games, plus Flag Gacha's set badges (one per set).
  assert.ok(ACHIEVEMENTS.length >= 20 && ACHIEVEMENTS.length <= 30 + GACHA_SETS.length, `${ACHIEVEMENTS.length} achievements`)
  for (const a of ACHIEVEMENTS) assert.ok(a.title && a.how && a.icon && a.group && /^[a-z0-9-]+$/.test(a.id), a.id)
})

// ── Flag Gacha set badges ───────────────────────────────────────────────────

const gachaSnap = save => ({ globalio_gacha: S(save) })
const setCodes = id => [...G.setById(id).codes]

test('Flag Gacha: every set has one badge, worded with its real count, in the Flag Gacha group', () => {
  const badges = ACHIEVEMENTS.filter(a => a.id.startsWith('gacha-set-'))
  assert.deepEqual(badges.map(a => a.id).sort(), GACHA_SETS.map(s => G.setBadgeId(s.id)).sort(), 'one badge per set, no strays')
  for (const s of GACHA_SETS) {
    const a = ACHIEVEMENTS.find(x => x.id === G.setBadgeId(s.id))
    assert.equal(a.group, 'Flag Gacha', a.id)
    assert.equal(a.game, 'gacha', a.id)
    assert.ok(a.check, `${a.id} unlocks through the normal check`)
    assert.ok(a.how.includes(`all ${s.codes.length} `), `${a.id}: "${a.how}" should say all ${s.codes.length}`)
    assert.ok(!/[\u2014\u00b7]/.test(a.title + a.how), `${a.id}: no em dashes or dot separators`)
  }
  const titles = badges.map(a => a.title)
  assert.equal(new Set(titles).size, titles.length, 'every badge title is different')
  assert.equal(ACHIEVEMENTS.find(a => a.id === 'gacha-25').group, 'Flag Gacha', 'Collector sits with them (same id)')
  // The six regions and World match the Countries album.
  assert.equal(G.setById('world').codes.length, FLAGS.length)
  assert.equal(GACHA_SETS.filter(s => s.album === G.COUNTRIES && s.id !== 'world').reduce((n, s) => n + s.codes.length, 0), FLAGS.length)
})

test('Flag Gacha: a finished set is a fact, and its badge unlocks; one flag short does not', () => {
  const europe = setCodes('europe')
  const almost = { collected: europe.slice(1), xp: 0, tokens: 0, lastDaily: '2026-11-30' }
  assert.deepEqual(ACH.factsOf(gachaSnap(almost)).gachaSets, [])
  assert.ok(!ACH.earned(gachaSnap(almost)).includes('gacha-set-europe'))
  const full = { ...almost, collected: [...europe, 'FR', 'JP'] }
  assert.deepEqual(ACH.factsOf(gachaSnap(full)).gachaSets, ['europe'])
  assert.ok(ACH.earned(gachaSnap(full)).includes('gacha-set-europe'))
  assert.ok(ACH.earned(gachaSnap(full)).includes('gacha-25'), 'and 46 flags is past Collector')
  // A regional album finishes its own set, and its flags count as collected.
  const us = { collected: [], albums: { 'us-states': setCodes('us-states') }, xp: 0, tokens: 0, lastDaily: '' }
  assert.deepEqual(ACH.factsOf(gachaSnap(us)).gachaSets, ['us-states'])
  assert.equal(ACH.factsOf(gachaSnap(us)).collected, 50)
  assert.ok(ACH.earned(gachaSnap(us)).includes('gacha-set-us-states'))
  // Every country: the world and all six regions at once.
  const world = ACH.factsOf(gachaSnap({ collected: FLAGS.map(f => f.code) }))
  assert.deepEqual(world.gachaSets.sort(), ['africa', 'americas', 'asia', 'europe', 'middle-east', 'oceania', 'world'])
  // Junk and codes from another album never finish a set.
  const junk = { collected: ['us-al', 5, null], albums: { 'us-states': [...setCodes('us-states').slice(1), 'FR', 'us-pr'], 'made-up': ['x'] } }
  assert.deepEqual(ACH.factsOf(gachaSnap(junk)).gachaSets, [])
  assert.equal(ACH.factsOf(gachaSnap(junk)).collected, 49, 'only real flags of each album count')
  for (const bad of ['{', 'null', '[]', '5']) assert.deepEqual(ACH.factsOf({ globalio_gacha: bad }).gachaSets, [], bad)
  // An old save (countries only, no new fields) reads as before.
  assert.equal(ST.statsOf(gachaSnap({ collected: ['FR', 'DE'], xp: 50, tokens: 0, lastDaily: '2026-11-26' })).collection, 2)
})

test('unlocks sync: every unlock from both devices, at the earlier time', () => {
  const a = { globalio_achievements: S({ 'daily-first': 100, 'learn-50': 300 }) }
  const b = { globalio_achievements: S({ 'learn-50': 200, 'streak-7': 400 }) }
  for (const merged of [mergeSnapshots(a, b), mergeSnapshots(b, a)]) {
    assert.deepEqual(JSON.parse(merged.globalio_achievements), { 'daily-first': 100, 'learn-50': 200, 'streak-7': 400 })
  }
  assert.equal(ruleFor('globalio_achievements').rule, 'min')
  assert.equal(mergeSnapshots({ globalio_first_seen: '500' }, { globalio_first_seen: '300' }).globalio_first_seen, '300')
})

test('the profile on a device: later change wins, junk is dropped', () => {
  const older = { globalio_profile: S({ picture: { kind: 'flag', code: 'JP' }, banner: 'waves', bio: 'old', pinned: [], designs: [], date: '2026-11-26T10:00:00.000Z' }) }
  const newer = { globalio_profile: S({ picture: { kind: 'flag', code: 'FR' }, banner: 'hills', bio: 'new', pinned: ['learn-50'], designs: [], date: '2026-11-27T10:00:00.000Z' }) }
  for (const m of [mergeSnapshots(older, newer), mergeSnapshots(newer, older)]) assert.equal(L.profileOf(m).bio, 'new')
  const junk = L.profileOf({ globalio_profile: S({ picture: { kind: 'flag', code: 'ZZ' }, banner: 'nope', bio: 'x'.repeat(300), pinned: ['learn-50', 'fake', 'learn-50', 'daily-first', 'streak-7', 'learn-100'], designs: [1, 'd1'] }) })
  assert.equal(junk.picture, null)
  assert.equal(junk.banner, 'plain')
  assert.equal(junk.bio.length, 120)
  assert.deepEqual(junk.pinned, ['learn-50', 'daily-first', 'streak-7'])
  assert.deepEqual(junk.designs, ['d1'])
  assert.equal(L.monthName('2026-11'), 'November 2026')
  assert.equal(L.monthName('2026-13'), null)
})

test('the public row: only what is meant to be public', () => {
  const upload = { id: 'd2', name: 'Secret name', base: 'stripes', parts: {}, overlays: [{ id: 'o', kind: 'image', src: 'data:image/png;base64,AAAA', x: 1, y: 1, size: 9, rot: 0, color: '' }], updated: 9 }
  const plain = { id: 'd1', name: 'My nation', motto: 'Private motto', base: 'stripes', stripes: { dir: 'h', w: [1, 1, 1] }, parts: { 0: { f: '#C8102E' } }, overlays: [], updated: 5 }
  const snap = { ...sample(),
    globalio_flagstudio_v1: S({ current: null, saved: [upload, plain] }),
    globalio_profile: S({ picture: { kind: 'design', id: 'd1' }, banner: 'compass', bio: 'Hi', pinned: ['learn-50'], designs: ['d2', 'd1'], date: 'x' }) }
  const row = PUB.publicRowOf(snap, encodeDesign)
  assert.equal(row.picture.kind, 'design')
  const pic = decodeDesign(row.picture.design)
  assert.equal(pic.name, 'Shared flag', 'no name in the public copy')
  assert.equal(pic.motto, undefined, 'no motto either')
  assert.equal(row.designs.length, 1, 'a design with an uploaded picture is never public')
  assert.equal(row.banner, 'sun', 'a banner from the first set reads as the closest one now')
  assert.deepEqual(row.pinned, ['learn-50'])
  assert.equal(row.stats.flags, 3)
  assert.ok(!S(row).includes('Secret name') && !S(row).includes('AAAA') && !S(row).includes('My nation'))
  const withUploadPic = PUB.publicRowOf({ ...snap, globalio_profile: S({ picture: { kind: 'design', id: 'd2' } }) }, encodeDesign)
  assert.equal(withUploadPic.picture, null)
  assert.ok(S(row).length < 8192)
})

// ── The quest log ───────────────────────────────────────────────────────────

const QDAY = '2026-11-27'
const codesIn = region => FLAGS.filter(f => f.region === region).map(f => f.code)
/** Part-way: 45 flags from all over, three dailies (best 8/10), a 4-day streak still running,
 *  a Real or Bot run of 8, some Gacha and a Gauntlet run. */
const partWay = () => ({
  [MAIN_KEY]: main({
    learnedFlags: FLAGS.filter((_, i) => i % 4 === 0).slice(0, 45).map(f => f.code), currentStreak: 4, longestStreak: 4, lastDailyDate: '2026-11-26', gamesPlayed: 12,
    dailyHistory: { '2026-11-24': { score: 6, total: 10 }, '2026-11-25': { score: 8, total: 10 }, '2026-11-26': { score: 7, total: 10 } },
  }),
  globalio_realorbot_best: '8',
  globalio_gacha: S({ collected: codesIn('Oceania').slice(0, 10), xp: 0, tokens: 0, lastDaily: '' }),
  globalio_gauntlet_best: S({ europe: { best: 12, completed: false, firstCompleted: null } }),
})
/** Everything past every goal, with counts far beyond them. */
const maxed = () => ({
  [MAIN_KEY]: main({
    learnedFlags: FLAGS.map(f => f.code), crowns: ['world', 'europe', 'africa', 'asia', 'americas', 'oceania', 'middle-east'],
    currentStreak: 400, longestStreak: 400, lastDailyDate: '2026-11-26', gamesPlayed: 9000,
    dailyHistory: Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`2026-10-${String(i % 28 + 1).padStart(2, '0')}`, { score: 10, total: 10 }])),
  }),
  globalio_realorbot_best: '999', globalio_forgery_best: '500', globalio_flagfusion_best: S({ hard: 1e6 }),
  globalio_composer_best: S({ level: 99, score: 1 }),
  globalio_gacha: S({ collected: FLAGS.map(f => f.code), albums: Object.fromEntries(G.ALL_ALBUMS.slice(1).map(a => [a.id, [...a.codes]])) }),
  globalio_gauntlet_best: S(Object.fromEntries(['world', 'europe', 'africa', 'asia', 'americas', 'oceania', 'middle-east'].map(r => [r, { best: 9999, completed: true, firstCompleted: 1 }]))),
  globalio_flagstudio_v1: S({ saved: [{ id: 'd1' }] }),
})
const questSaves = () => [{}, sample(), partWay(), maxed(), { [MAIN_KEY]: '{', globalio_gacha: 'null', globalio_gauntlet_best: '[]' }]
const allQuests = log => [...log.active, ...log.todo, ...log.done]

test('quest log: a meter never runs past its goal or below zero', () => {
  for (const snap of questSaves()) {
    const f = ACH.factsOf(snap, QDAY)
    for (const a of ACHIEVEMENTS) {
      const p = ACH.progressOf(a, f)
      if (!p) continue
      assert.ok(Number.isInteger(p.have) && Number.isInteger(p.need), `${a.id}: whole numbers`)
      assert.ok(p.need >= 1 && p.have >= 0 && p.have <= p.need, `${a.id}: ${p.have}/${p.need}`)
    }
    for (const q of allQuests(ACH.questsOf(snap, ACH.unlocksOf(snap), QDAY))) {
      if (q.progress) assert.ok(q.progress.have >= 0 && q.progress.have <= q.progress.need, q.a.id)
    }
  }
  // 197 flags is held at Fifty flags' 50, not 197/50.
  const f = ACH.factsOf(maxed(), QDAY)
  assert.deepEqual(ACH.progressOf(ACHIEVEMENTS.find(a => a.id === 'learn-50'), f), { have: 50, need: 50 })
  // A meter that throws, or has no goal, is no meter.
  assert.equal(ACH.progressOf({ id: 'x', progress: () => { throw new Error('bad') } }, f), null)
  assert.equal(ACH.progressOf({ id: 'x', progress: () => ({ have: 3, need: 0 }) }, f), null)
  assert.deepEqual(ACH.progressOf({ id: 'x', progress: () => ({ have: NaN, need: 4.7 }) }, f), { have: 0, need: 4 })
  // Goals with a number to reach have a meter; one-step goals don't.
  const metered = ACHIEVEMENTS.filter(a => a.progress).map(a => a.id)
  for (const id of ['daily-10', 'streak-7', 'learn-50', 'learn-all', 'crown-all', 'realorbot-10', 'flagfusion-hard', 'gauntlet-world', 'forgery-20', 'composer-5', 'games-50', 'gacha-25', 'gacha-set-europe']) assert.ok(metered.includes(id), id)
  for (const id of ['daily-first', 'flagle-3', 'connections-perfect', 'citiesabroad-hard', 'studio-first']) assert.ok(!metered.includes(id), id)
  assert.ok(ACHIEVEMENTS.filter(a => a.id.startsWith('gacha-set-')).every(a => a.progress), 'every Gacha set has a meter')
})

test('quest log: an unlocked achievement is done, its meter full; a full meter unlocks', () => {
  for (const snap of questSaves()) {
    const f = ACH.factsOf(snap, QDAY)
    // What the save has earned, as the app would have recorded it, plus moments only games report.
    const unlocks = { ...ACH.unlocksOf(snap), 'citiesabroad-win': 5 }
    for (const id of ACH.earned(snap, unlocks)) unlocks[id] = 10
    const log = ACH.questLog(f, unlocks)
    // Every achievement once, but a shelved one (a vaulted Gacha set) only once earned.
    const listed = ACHIEVEMENTS.filter(a => !a.shelved || log.done.some(q => q.a.id === a.id))
    assert.equal(allQuests(log).length, listed.length, 'every achievement once')
    const doneIds = new Set(log.done.map(q => q.a.id))
    for (const id of Object.keys(unlocks)) assert.ok(doneIds.has(id), `${id} is unlocked, so done`)
    for (const q of log.done) {
      assert.equal(q.state, 'done')
      if (q.progress) assert.equal(q.progress.have, q.progress.need, `${q.a.id} shows full`)
    }
    for (const q of [...log.active, ...log.todo]) {
      assert.ok(!unlocks[q.a.id], `${q.a.id} is not unlocked`)
      // A full meter means its check passes (so it unlocks on the next check),
      // except First crown: a set fully learned still has to be played through.
      if (q.progress && q.progress.have >= q.progress.need) assert.equal(q.a.id, 'crown-first', `${q.a.id} is full but not done`)
    }
    for (const q of log.active) assert.ok(q.progress && q.progress.have > 0, `${q.a.id}: under way means started`)
  }
  // Earned but not recorded yet (the check runs a moment after start): done all the same, no date.
  const log = ACH.questLog(ACH.factsOf(maxed(), QDAY), {})
  assert.deepEqual([...log.active, ...log.todo].map(q => q.a.id), ACHIEVEMENTS.filter(a => !a.check).map(a => a.id), 'only the moments games report are left')
  assert.ok(log.done.every(q => q.at === null))
  // Nothing played: nothing under way, nothing done.
  const empty = ACH.questsOf({}, {}, QDAY)
  assert.equal(empty.active.length, 0)
  assert.equal(empty.done.length, 0)
  // (A shelved one, a vaulted Gacha set, isn't a goal: it shows only once earned.)
  const goals = ACHIEVEMENTS.filter(a => !a.shelved)
  assert.equal(empty.todo.length, goals.length)
  assert.deepEqual(empty.todo.map(q => q.a.id), goals.map(a => a.id), 'not started: in list order')
})

test('quest log: nearest to done first, then not started; done newest first', () => {
  const log = ACH.questsOf(partWay(), {}, QDAY)
  const ids = log.active.map(q => q.a.id)
  // 45/50 flags (90%), Real or Bot 8/10 (80%), best day 8/10 (80%, as many left: list order), Oceania Gacha 10/14…
  assert.deepEqual(ids.slice(0, 3), ['learn-50', 'daily-perfect', 'realorbot-10'])
  const shares = log.active.map(q => q.progress.have / q.progress.need)
  for (let i = 1; i < shares.length; i++) assert.ok(shares[i] <= shares[i - 1], `${ids[i]} after ${ids[i - 1]}`)
  for (const id of ['streak-7', 'daily-10', 'learn-100', 'gacha-set-oceania', 'gauntlet-pass', 'gacha-25']) assert.ok(ids.includes(id), id)
  assert.deepEqual(log.active.find(q => q.a.id === 'streak-7').progress, { have: 4, need: 7 })
  assert.deepEqual(log.active.find(q => q.a.id === 'daily-perfect').progress, { have: 8, need: 10, label: 'Best' })
  assert.deepEqual(log.todo.find(q => q.a.id === 'flagfusion-hard').progress, { have: 0, need: 1200 }, 'no "Best 0" before the first game')
  assert.deepEqual(log.active.find(q => q.a.id === 'gacha-set-oceania').progress, { have: 10, need: 14 })
  assert.deepEqual(log.active.find(q => q.a.id === 'gauntlet-pass').progress, { have: 12, need: codesIn('Europe').length, label: 'Europe' })
  // The You tab's card: the three nearest, then the first not started.
  assert.deepEqual(ACH.nextQuests(log).map(q => q.a.id), ids.slice(0, 3))
  const fresh = ACH.questsOf({}, {}, QDAY)
  assert.deepEqual(ACH.nextQuests(fresh).map(q => q.a.id), ['daily-first', 'daily-perfect', 'daily-10'])
  assert.deepEqual(ACH.nextQuests({ active: log.active.slice(0, 1), todo: fresh.todo, done: [] }).map(q => q.a.id), ['learn-50', 'daily-first', 'daily-perfect'])
  // Same share: fewer left first; same again: list order.
  const q = (id, have, need) => ({ a: ACHIEVEMENTS.find(a => a.id === id), state: 'active', progress: { have, need }, at: null })
  assert.deepEqual([q('learn-100', 50, 100), q('daily-10', 5, 10), q('games-50', 25, 50)].sort(ACH.byNearest).map(x => x.a.id), ['daily-10', 'games-50', 'learn-100'])
  assert.deepEqual([q('games-50', 5, 10), q('daily-10', 5, 10)].sort(ACH.byNearest).map(x => x.a.id), ['daily-10', 'games-50'])
  // Done: newest first.
  const done = ACH.questsOf(sample(), { 'learn-50': 300, 'daily-first': 100, 'citiesabroad-win': 200 }, QDAY).done
  assert.deepEqual(done.filter(d => d.at).map(d => d.a.id), ['learn-50', 'citiesabroad-win', 'daily-first'])
})

test('a switched-off game\'s achievements (src/features.ts) are hidden, but their unlocks and pins stay in the save', () => {
  const { ALL_ACHIEVEMENTS, achievementById, isAchievementId } = DATA_ACH
  for (const [id, on] of [['flagle', FEATURES.FLAGLE_ENABLED], ['connections', FEATURES.CONNECTIONS_ENABLED]]) {
    const mine = ALL_ACHIEVEMENTS.filter(a => a.game === id)
    assert.ok(mine.length >= 2, `${id} keeps its achievements in the code`)
    for (const a of mine) {
      assert.equal(ACHIEVEMENTS.includes(a), on, `${a.id}: shown only while ${id} is switched on`)
      assert.equal(!!achievementById(a.id), on, a.id)
      assert.ok(isAchievementId(a.id), `${a.id}: still a real id`)
    }
  }
  assert.equal(ACHIEVEMENTS.length, ALL_ACHIEVEMENTS.filter(a => !a.game || !FEATURES.SWITCHED_OFF_GAMES.includes(a.game)).length)
  // Saved unlocks are read back (so writing the save never drops them), but
  // the quest log, the counts and the public stats show only what's shown.
  const raw = { 'daily-first': 100, 'flagle-win': 200, 'connections-perfect': 300 }
  const unlocks = ACH.unlocksOf({ globalio_achievements: JSON.stringify(raw) })
  assert.deepEqual(unlocks, raw)
  const log = ACH.questLog(ACH.factsOf({}, QDAY), unlocks)
  const listed = allQuests(log).map(q => q.a.id)
  if (!FEATURES.FLAGLE_ENABLED) assert.ok(!listed.includes('flagle-win'))
  if (!FEATURES.CONNECTIONS_ENABLED) assert.ok(!listed.includes('connections-perfect'))
  const stats = ST.statsOf({ globalio_achievements: JSON.stringify(raw) })
  assert.equal(stats.achievements, Object.keys(raw).filter(id => achievementById(id)).length)
  assert.ok(stats.activity.every(([id]) => achievementById(id)))
  // A pinned achievement of a switched-off game stays pinned in the save.
  const pinned = L.profileOf({ globalio_profile: JSON.stringify({ pinned: ['flagle-3', 'daily-first'] }) }).pinned
  assert.deepEqual(pinned, ['flagle-3', 'daily-first'])
})

test('quest log: the streak meter counts only a streak still running', () => {
  const snap = day => ({ [MAIN_KEY]: main({ currentStreak: 4, longestStreak: 5, lastDailyDate: day }) })
  assert.equal(ACH.factsOf(snap('2026-11-27'), QDAY).streak, 4, 'played today')
  assert.equal(ACH.factsOf(snap('2026-11-26'), QDAY).streak, 4, 'played yesterday: today can keep it going')
  assert.equal(ACH.factsOf(snap('2026-11-25'), QDAY).streak, 0, 'a day missed')
  assert.equal(ACH.factsOf(snap('2026-11-30'), '2026-12-01').streak, 4, 'across a month')
  // First crown: the Flag Set nearest to done, by name.
  const crown = ACH.factsOf({ [MAIN_KEY]: main({ learnedFlags: [...codesIn('Oceania').slice(0, 8), ...codesIn('Europe').slice(0, 41)] }) }, QDAY)
  const p = ACH.progressOf(ACHIEVEMENTS.find(a => a.id === 'crown-first'), crown)
  assert.deepEqual(p, { have: 41, need: codesIn('Europe').length, label: 'Europe' }, 'Europe has 5 left, Oceania 6')
  assert.deepEqual(ACH.progressOf(ACHIEVEMENTS.find(a => a.id === 'crown-first'), ACH.factsOf({}, QDAY)).label, 'Oceania', 'none started: the smallest set (14 flags)')
})

// ── Links ───────────────────────────────────────────────────────────────────

test('profile links: ?u=username, on globalio.app and the test site', () => {
  assert.equal(LINK.profileLinkUser('?u=Map_Lover'), 'Map_Lover')
  assert.equal(LINK.profileLinkUser('?profiles=1&u=%40ann'), 'ann')
  assert.equal(LINK.profileLinkUser('?u= ann '), 'ann')
  for (const bad of ['', '?u=', '?u=ab', '?u=has%20space', '?u=<script>', `?u=${'x'.repeat(21)}`, '?play=flagle', '?u=___']) assert.equal(LINK.profileLinkUser(bad), null, bad)
  assert.equal(LINK.profileLink('ann', 'https://globalio.app', '/'), 'https://globalio.app/?u=ann')
  assert.equal(LINK.profileLink('ann', 'https://joudrie.github.io', '/Global/'), 'https://joudrie.github.io/Global/?u=ann')
})

// ── The card ────────────────────────────────────────────────────────────────

function fakeCtx() {
  const calls = []
  const ctx = {
    fillStyle: '', strokeStyle: '', lineWidth: 1, font: '10px x', textAlign: 'left', textBaseline: 'alphabetic',
    measureText(t) { const size = Number(/(\d+)px/.exec(this.font)?.[1] ?? 10); return { width: [...t].length * size * 0.56 } },
    fillText(t, x, y) { calls.push({ t, x, y, w: this.measureText(t).width, align: this.textAlign }) },
  }
  for (const m of ['fillRect', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'arcTo', 'fill', 'stroke', 'save', 'restore', 'clip', 'drawImage', 'rect']) ctx[m] = () => {}
  return { ctx, calls }
}

const cardOf = over => ({
  name: 'Map_Lover', badge: 'Founding player', rank: 'Wayfinder', since: 'November 2026', bio: 'Learning every flag in Africa this year.',
  flags: 123, flagsOf: 197,
  tiles: [{ label: 'Crowns of 7', value: 3 }, { label: 'Day streak', value: 8 }, { label: 'Best streak', value: 12 }, { label: 'Daily Games', value: 40 }, { label: 'Games played', value: 210 }, { label: 'Gacha flags', value: 57 }],
  bests: [{ title: 'Real or Bot', value: 27 }, { title: 'Flag Fusion', value: 1300 }], pinned: ['learn-50', 'streak-7', 'realorbot-25'], link: 'globalio.app/?u=Map_Lover', ...over,
})

test('the card draws without throwing, and no text runs off it', () => {
  for (const d of [
    cardOf(),
    cardOf({ name: 'W'.repeat(20), badge: 'A very long badge name for testing it', bio: 'word '.repeat(60), bests: [], pinned: [] }),
    cardOf({ name: 'Explorer', badge: null, bio: '', since: null, tiles: cardOf().tiles.map(t => ({ ...t, value: 123456789 })), flags: 0 }),
  ]) {
    const { ctx, calls } = fakeCtx()
    CARD.drawProfileCard(ctx, d, { banner: {}, picture: { img: {}, w: 300, h: 200 }, pins: [{}, null, {}] })
    assert.ok(calls.length > 10)
    for (const c of calls) {
      const left = c.align === 'right' ? c.x - c.w : c.x
      assert.ok(left >= 0 && left + c.w <= CARD.CARD_W + 0.5, `"${c.t}" runs off the card`)
      assert.ok(c.y > 0 && c.y < CARD.CARD_H, `"${c.t}" is off the card`)
    }
    assert.ok(calls.some(c => c.t === 'Globalio'), 'the wordmark')
    assert.ok(calls.some(c => c.t.startsWith('globalio.app')), 'the link')
  }
  assert.equal(CARD.CARD_W, 1080)
  assert.equal(CARD.CARD_H, 1350)
})

// ── The account calls, against a fake Supabase ──────────────────────────────

/** A fake Supabase client: the profiles table with the database's rules, and
 *  the two lookups (public, not hidden profiles only). */
function fakeSupabase({ missing = false, offline = false } = {}) {
  const db = { rows: new Map(), badges: new Map(), calls: [] }
  const res = (data, error = null, status = 200) => Promise.resolve({ data, error, status })
  const fail = () => offline ? res(null, { message: 'TypeError: Failed to fetch' }, 0)
    : missing ? res(null, { code: 'PGRST205', message: 'Could not find the table public.profiles in the schema cache' }, 404) : null
  const check = row => {
    const p = TX.usernameProblem(row.username)
    if (p === 'format') return { code: '23514', message: 'new row violates check constraint "profiles_username_format"' }
    if (p) return { code: '23514', message: `username_not_allowed: ${p}` }
    for (const [uid, r] of db.rows) if (uid !== row.user_id && r.username.toLowerCase() === row.username.toLowerCase()) return { code: '23505', message: 'duplicate key value violates unique constraint "profiles_username_key"' }
    return null
  }
  const mine = r => r && { username: r.username, is_public: r.is_public, hidden_by_owner: r.hidden_by_owner, created_at: r.created_at }
  const client = {
    from(table) {
      assert.equal(table, 'profiles')
      const q = { op: 'select', filters: {} }
      const b = {
        select() { return b }, eq(k, v) { q.filters[k] = v; return b },
        insert(row) { q.op = 'insert'; q.row = row; return b }, update(patch) { q.op = 'update'; q.patch = patch; return b },
        maybeSingle() { return b.run() }, single() { return b.run() },
        run() {
          db.calls.push(q)
          const f = fail(); if (f) return f
          if (q.op === 'select') return res(mine(db.rows.get(q.filters.user_id)) ?? null)
          if (q.op === 'insert') {
            if (db.rows.has(q.row.user_id)) return res(null, { code: '23505', message: 'duplicate key value violates unique constraint "profiles_pkey"' }, 409)
            const e = check(q.row); if (e) return res(null, e, e.code === '23505' ? 409 : 400)
            const row = { is_public: true, hidden_by_owner: false, created_at: '2026-11-27T10:00:00Z', ...q.row }
            db.rows.set(row.user_id, row)
            return res(mine(row), null, 201)
          }
          const row = db.rows.get(q.filters.user_id)
          if (!row) return res(null)
          if ('hidden_by_owner' in q.patch) return res(null, { code: '42501', message: 'permission denied for table profiles' }, 403)
          const next = { ...row, ...q.patch }
          if (q.patch.username && q.patch.username !== row.username) { const e = check(next); if (e) return res(null, e, 400) }
          db.rows.set(row.user_id, next)
          return res(mine(next))
        },
      }
      return b
    },
    rpc(name, args) {
      db.calls.push({ op: 'rpc', name, args })
      if (offline) return res(null, { message: 'TypeError: Failed to fetch' }, 0)
      if (missing) return res(null, { code: 'PGRST202', message: `Could not find the function public.${name}(${Object.keys(args)}) in the schema cache` }, 404)
      const shown = [...db.rows.values()].filter(r => r.is_public && !r.hidden_by_owner)
      const out = r => ({ username: r.username, picture: r.picture ?? null, badge: db.badges.get(r.user_id) ?? null })
      if (name === 'find_players') return res(shown.filter(r => r.username.toLowerCase().startsWith(args.prefix.toLowerCase())).sort((a, b) => a.username.localeCompare(b.username)).slice(0, 10).map(out))
      if (name === 'get_player') return res(shown.filter(r => r.username.toLowerCase() === args.player.toLowerCase()).map(r => ({ ...out(r), banner: r.banner, bio: r.bio, pinned: r.pinned ?? [], designs: r.designs ?? [], stats: r.stats ?? {}, created_at: r.created_at })))
      return res(null, { code: 'PGRST202', message: 'no such function' }, 404)
    },
  }
  return { db, client }
}

const ROW = () => PUB.publicRowOf(sample(), () => '')

test('claim a username, then change it; the row starts public with the profile', async () => {
  const { db, client } = fakeSupabase()
  const me = P.supabaseProfiles(client, 'u1')
  assert.equal(await me.mine(), null)
  const mine = await P.claimUsername(me, 'Map_Lover', ROW(), null)
  assert.deepEqual({ u: mine.username, pub: mine.isPublic, hidden: mine.hidden }, { u: 'Map_Lover', pub: true, hidden: false })
  const row = db.rows.get('u1')
  assert.equal(row.stats.flags, 3)
  assert.ok(!('user_id' in (await me.find('map'))[0]), 'lookups never carry an account id')
  const changed = await P.claimUsername(me, 'Atlas_Fan', ROW(), mine)
  assert.equal(changed.username, 'Atlas_Fan')
  assert.equal(db.rows.size, 1)
})

test('a taken username (any case) says so; offensive and reserved never reach the server', async () => {
  const { db, client } = fakeSupabase()
  await P.claimUsername(P.supabaseProfiles(client, 'u1'), 'Map_Lover', ROW(), null)
  const other = P.supabaseProfiles(client, 'u2')
  await assert.rejects(P.claimUsername(other, 'MAP_LOVER', ROW(), null), e => e.kind === 'taken' && e.message === TX.USERNAME_MESSAGE.taken)
  const before = db.calls.length
  await assert.rejects(P.claimUsername(other, 'sh1t_head', ROW(), null), e => e.kind === 'not_allowed' && e.reason === 'offensive')
  await assert.rejects(P.claimUsername(other, 'Admin_2', ROW(), null), e => e.kind === 'not_allowed' && e.reason === 'reserved')
  await assert.rejects(P.claimUsername(other, 'a b', ROW(), null), e => e.kind === 'invalid')
  assert.equal(db.calls.length, before, 'checked before any request')
})

test('the database’s refusal reads the same as the app’s', () => {
  assert.equal(P.profileError({ code: '23514', message: 'username_not_allowed: reserved' }, 400).message, TX.USERNAME_MESSAGE.reserved)
  assert.equal(P.profileError({ code: '23514', message: 'username_not_allowed: offensive' }, 400).message, TX.USERNAME_MESSAGE.offensive)
  assert.equal(P.profileError({ code: '23514', message: 'bio_not_allowed' }, 400).reason, 'bio')
  assert.equal(P.profileError({ code: '23505', message: 'duplicate key value violates unique constraint "profiles_username_key"' }, 409).kind, 'taken')
  assert.equal(P.profileError({ code: '42501', message: 'permission denied' }, 403).kind, 'signed_out')
})

test('a bio the database refuses doesn’t stop the claim', async () => {
  const calls = []
  const b = {
    async create(username, row) {
      calls.push(row.bio)
      if (row.bio) throw P.profileError({ code: '23514', message: 'bio_not_allowed' }, 400)
      return { username, isPublic: true, hidden: false, createdAt: null }
    },
  }
  const mine = await P.claimUsername(b, 'Map_Lover', { ...ROW(), bio: 'a word only the database blocks' }, null)
  assert.equal(mine.username, 'Map_Lover')
  assert.deepEqual(calls, ['a word only the database blocks', null])
})

test('another device made the row first: the claim becomes a change', async () => {
  const { db, client } = fakeSupabase()
  db.rows.set('u1', { user_id: 'u1', username: 'Old_Name', is_public: true, hidden_by_owner: false, created_at: 'x' })
  const mine = await P.claimUsername(P.supabaseProfiles(client, 'u1'), 'New_Name', ROW(), null)
  assert.equal(mine.username, 'New_Name')
})

test('search and view show public profiles only; private and hidden ones never', async () => {
  const { db, client } = fakeSupabase()
  for (const [uid, username, extra] of [['u1', 'Map_Lover', {}], ['u2', 'Map_Private', { is_public: false }], ['u3', 'Map_Hidden', { hidden_by_owner: true }], ['u4', 'Mapster', {}]]) {
    db.rows.set(uid, { user_id: uid, username, is_public: true, hidden_by_owner: false, created_at: '2026-11-27T10:00:00Z', stats: { flags: 9, flagsOf: 197 }, bio: 'hello', banner: 'waves', ...extra })
  }
  db.badges.set('u1', 'Founding player')
  const anon = P.supabaseProfiles(client, null)
  const found = await P.searchPlayers(anon, 'map')
  assert.deepEqual(found.map(p => p.username), ['Map_Lover', 'Mapster'])
  assert.equal(found[0].badge, 'Founding player')
  assert.deepEqual(await P.searchPlayers(anon, '  '), [], 'nothing to search for: no request')
  assert.deepEqual(await P.searchPlayers(anon, "x'; drop"), [], 'not a username: no request')
  const p = await P.viewPlayer(anon, 'map_lover')
  assert.equal(p.username, 'Map_Lover')
  assert.equal(p.stats.flags, 9)
  assert.equal(p.bio, 'hello')
  assert.equal(p.banner, 'waves')
  assert.equal(await P.viewPlayer(anon, 'Map_Private'), null)
  assert.equal(await P.viewPlayer(anon, 'Map_Hidden'), null)
  assert.equal(await P.viewPlayer(anon, 'nobody_here'), null)
  await assert.rejects(anon.mine(), e => e.kind === 'signed_out', 'signed out: no own row')
})

test('before the SQL is run: a quiet "Profiles aren’t available yet"', async () => {
  const { client } = fakeSupabase({ missing: true })
  const anon = P.supabaseProfiles(client, null)
  await assert.rejects(P.searchPlayers(anon, 'map'), e => e.kind === 'unavailable' && e.message === 'Profiles aren’t available yet.')
  await assert.rejects(P.viewPlayer(anon, 'map_lover'), e => e.kind === 'unavailable')
  await assert.rejects(P.supabaseProfiles(client, 'u1').mine(), e => e.kind === 'unavailable')
  await assert.rejects(P.claimUsername(P.supabaseProfiles(client, 'u1'), 'Map_Lover', ROW(), null), e => e.kind === 'unavailable')
  const off = fakeSupabase({ offline: true })
  await assert.rejects(P.searchPlayers(P.supabaseProfiles(off.client, null), 'map'), e => e.kind === 'offline')
})

// ── "Pick a username" after signing in ─────────────────────────────────────

const ASK = await src('profile/usernameAsk.ts')
const DAY = 24 * 60 * 60 * 1000
const NOW = Date.UTC(2026, 11, 1, 15)
/** The account view as src/account/service.ts publishes it. */
const accountView = (over = {}, profile = {}) => ({ ready: true, signedIn: true, ...over, profile: { status: 'ready', mine: null, note: null, ...profile } })
const component = f => fs.readFileSync(path.join(ROOT, 'src/components', f), 'utf8')

test('pick a username: asked when signed in, the profile loaded, no username, on the home screen', () => {
  const ask = (v, screen = 'home', dismissedAt = null) => ASK.shouldAskUsername(v, screen, dismissedAt, NOW)
  assert.equal(ask(accountView()), true, 'signed in, no username, home, never dismissed')
  assert.equal(ask(null), false, 'signed out on this device: the account never loaded')
  assert.equal(ask(accountView({ signedIn: false })), false, 'signed out')
  assert.equal(ask(accountView({ ready: false })), false, 'the stored session is still being checked')
  for (const status of ['loading', 'off', 'unavailable', 'offline']) assert.equal(ask(accountView({}, { status })), false, `profile ${status}`)
  assert.equal(ask(accountView({}, { mine: { username: 'Map_Lover', isPublic: true, hidden: false, createdAt: null } })), false, 'has a username')
  for (const screen of ['splash', 'quiz', 'result', 'flagstudio', 'explore', 'gacha', 'settings', 'player']) assert.equal(ask(accountView(), screen), false, `not over ${screen}`)
  assert.equal(ask(accountView(), 'home', NOW - 1 * DAY), false, 'Not now 1 day ago')
  assert.equal(ask(accountView(), 'home', NOW - 4 * DAY), true, 'Not now 4 days ago: asks again')
  assert.equal(ask(accountView(), 'home', NOW - 3 * DAY), true, 'after exactly 3 days')
  assert.equal(ask(accountView(), 'home', NOW + 1 * DAY), false, 'a Not now dated ahead (the clock was changed) still counts')
})

test('pick a username: Not now is remembered on this device only, and blocked storage never throws', () => {
  globalThis.localStorage = new MemoryStorage()
  assert.equal(ASK.readUsernameAskDismissed(), null)
  assert.equal(ASK.saveUsernameAskDismissed(NOW), NOW)
  assert.equal(ASK.readUsernameAskDismissed(), NOW)
  for (const junk of ['junk', '', '-5']) {
    localStorage.setItem(ASK.USERNAME_ASK_KEY, junk)
    assert.equal(ASK.readUsernameAskDismissed(), null, JSON.stringify(junk))
  }
  assert.ok(A.isAccountKey(ASK.USERNAME_ASK_KEY), 'an account key: never synced, never in a backup')
  globalThis.localStorage = new Proxy({}, { get() { throw new Error('storage blocked') } })
  assert.equal(ASK.readUsernameAskDismissed(), null)
  assert.equal(ASK.saveUsernameAskDismissed(NOW), NOW)
  delete globalThis.localStorage
  assert.equal(ASK.ASK_AGAIN_MS, 3 * DAY)
})

test('pick a username: Edit profile (Claim and Change) and the sheet use the one claim form', () => {
  const you = component('YouProfile.tsx')
  const section = you.slice(you.indexOf('function UsernameSection'), you.indexOf('function NameField'))
  assert.match(section, /<ClaimUsernameForm svc=\{svc\} current=\{mine\?\.username \?\? null\} title=\{mine \? "Change your username" : "Claim a username"\}/)
  assert.match(section, /cancel=\{mine \? \{ label: "Cancel", onClick: \(\) => setChanging\(false\) \} : undefined\}/, 'changing keeps its Cancel')
  assert.match(section, /onClick=\{\(\) => \{ setChanging\(true\); setError\(""\) \}\}[^<]*>\{t\("Change"\)\}<\/button>/, 'Change opens the form on the current name')
  assert.doesNotMatch(you, /<input id="profile-tag"|usernameProblem|svc\.claimUsername/, 'no second copy of the form')
  const form = component('ClaimUsernameForm.tsx')
  assert.match(form, /await svc\.claimUsername\(name\)/)
  assert.match(form, /usernameProblem\(draft\)/)
  assert.match(form, /maxLength=\{USERNAME_MAX\}/)
  assert.match(form, /id = "profile-tag"/, 'Edit profile keeps its ids')
  assert.match(form, /Never your email\./, 'the privacy note')
  assert.match(form, /\{busy \? t\("Saving…"\) : current \? t\("Save"\) : t\("Claim"\)\}/)
  const sheet = component('UsernameSheet.tsx')
  assert.match(sheet, /<ClaimUsernameForm svc=\{svc\}/)
  assert.match(sheet, /<Sheet title="Pick a username" onClose=\{onClose\} focus=\{input\} keyboard>/, 'a labelled dialog, the focus on the box, kept above the keyboard')
  assert.match(sheet, /label: "Not now", onClick: onNotNow/)
  assert.match(sheet, /t\("You’re @\{name\}", \{ name: done \}\)/)
  const parts = component('ExploreParts.tsx')
  assert.match(parts, /\(focus\?\.current \?\? heading\.current\)\?\.focus\(\)/)
  assert.match(parts, /if \(!keyboard \|\| !vv \|\| !el\) return/, 'other sheets are left as they were')
})

test('pick a username: mounted in App, respects the profiles switch, loads nothing for everyone else, no ads', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8')
  assert.match(app, /<OwnerGrants \/>[\s\S]{0,200}<UsernamePrompt screen=\{screen\} \/>/)
  const prompt = component('UsernamePrompt.tsx')
  assert.match(prompt, /const \[publicOn\] = useState\(profilesVisible\)/)
  assert.match(prompt, /const ask = publicOn && shouldAskUsername\(view, screen, dismissedAt, Date\.now\(\)\)/)
  assert.match(prompt, /const UsernameSheet = lazy\(\(\) => import\("\.\/UsernameSheet"\)\)/)
  assert.match(prompt, /saveUsernameAskDismissed\(Date\.now\(\)\)/)
  assert.match(component('YouProfile.tsx'), /if \(claiming\) noteUsernameFormShown\(\)/, 'Edit profile asking already means the sheet does not')
  for (const f of ['UsernamePrompt.tsx', 'UsernameSheet.tsx', 'ClaimUsernameForm.tsx']) {
    assert.doesNotMatch(component(f), /AdSlot|AdBox|adsbygoogle/, `${f}: no ads in it`)
  }
})

// ── The switch and the SQL ──────────────────────────────────────────────────

test('public profiles are live (switched on 2026-11-27 after the owner ran supabase/profiles-setup.sql)', () => {
  assert.equal(A.PROFILES_LIVE, true)
  globalThis.window = { location: { search: '' } }
  globalThis.localStorage = new MemoryStorage()
  assert.equal(A.profilesVisible(), true, 'shown to everyone, no ?profiles=1 needed')
  delete globalThis.window
})

const sqlFile = f => fs.readFileSync(path.join(ROOT, 'supabase', f), 'utf8')

test('supabase/profiles-setup.sql is the profiles migration, unchanged, plus a check', () => {
  const setup = sqlFile('profiles-setup.sql')
  assert.ok(setup.includes(sqlFile('migrations/20261127100000_profiles.sql').trim()), 'paste the migration into profiles-setup.sql again')
  assert.match(setup, /has_function_privilege\('anon', 'public\.find_players\(text\)'/)
})

test('the lookups return only safe columns, from the private schema', () => {
  const m = sqlFile('migrations/20261127100000_profiles.sql')
  for (const fn of ['find_players', 'get_player']) {
    const sig = m.match(new RegExp(`create or replace function public\\.${fn}\\([^)]*\\)\\s*returns table \\(([^)]*)\\)`))?.[1]
    assert.ok(sig, fn)
    assert.ok(!/user_id|email|hidden|is_public/.test(sig), `${fn} returns ${sig}`)
    assert.match(m, new RegExp(`function public\\.${fn}[\\s\\S]*?security invoker[\\s\\S]*?private\\.${fn}\\(`))
    assert.match(m, new RegExp(`grant execute on function public\\.${fn}\\(text\\) to anon, authenticated;`))
  }
  assert.match(m, /where p\.is_public and not p\.hidden_by_owner[\s\S]*where p\.is_public and not p\.hidden_by_owner/)
  assert.match(m, /references auth\.users \(id\) on delete cascade/, 'deleting an account deletes its profile')
  assert.ok(!/grant (insert|update)[^;]*hidden_by_owner/.test(m), 'players can never set hidden_by_owner')
})

test('supabase/profiles-rls-check.sql runs in one transaction that is rolled back, and counts its checks', () => {
  const text = sqlFile('profiles-rls-check.sql')
  const code = text.replace(/--.*$/gm, '').trim()
  assert.match(code, /^begin;/)
  assert.match(code, /rollback;$/)
  assert.ok(!/\bcommit\b/i.test(code))
  const numbers = new Set([...code.matchAll(/(?:refused\(|values \(|select )(\d+), '/g)].map(m => +m[1]))
  assert.ok(text.includes(`"${numbers.size} of ${numbers.size} checks passed"`), `the header should expect ${numbers.size} checks`)
})

// ── Banners ─────────────────────────────────────────────────────────────────

const BAN = await src('profile/banners.ts')
const { T } = await src('ui/tokens.ts')

test('banners: the tan paper and at most one other colour each, from the palette', () => {
  const tans = new Set([T.void, T.bg].map(c => c.toLowerCase()))
  const palette = new Set([T.text, T.amber, T.cyan, T.green, T.warm].map(c => c.toLowerCase()))
  assert.ok(BAN.BANNERS.length >= 10)
  assert.equal(new Set(BAN.BANNERS.map(b => b.id)).size, BAN.BANNERS.length, 'ids are unique')
  assert.equal(BAN.BANNERS[0].id, BAN.DEFAULT_BANNER)
  for (const b of BAN.BANNERS) {
    const colours = new Set([...BAN.bannerSvg(b.id).matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{6})"/g)].map(m => m[1].toLowerCase()))
    const others = [...colours].filter(c => !tans.has(c))
    assert.ok(others.length <= 1, `${b.id} uses ${others.join(', ')}`)
    assert.equal(others[0] ?? null, b.accent?.toLowerCase() ?? null, `${b.id}: its accent is the one colour it adds`)
    if (b.accent) assert.ok(palette.has(b.accent.toLowerCase()), `${b.id}: ${b.accent} is not in the palette`)
    assert.ok(BAN.bannerSvg(b.id).length < 12000, `${b.id} stays small`)
  }
})

test('banners: old ids read as the closest new one, flags by code, anything else plain tan', () => {
  for (const [old, now] of Object.entries(BAN.LEGACY)) {
    assert.ok(BAN.BANNERS.some(b => b.id === now), `${old} → ${now}`)
    assert.ok(!BAN.BANNERS.some(b => b.id === old), `${old} is a current id, so it needs no mapping`)
  }
  for (const old of ['parchment', 'contours', 'graticule', 'waves', 'compass', 'routes', 'hills', 'tricolour', 'bands', 'nordic', 'saltire']) {
    assert.ok(BAN.BANNERS.some(b => b.id === BAN.bannerOf(old)), old)
  }
  assert.equal(BAN.bannerOf('compass'), 'sun')
  assert.equal(BAN.bannerOf('nordic'), 'nordic')
  assert.equal(BAN.bannerOf('flag:JP'), 'flag:JP')
  assert.equal(BAN.bannerFlag('flag:JP'), 'JP')
  for (const bad of ['flag:ZZ', 'flag:jp', 'flag:', 'flag:JPN', 'nope', '', null, 7, undefined]) assert.equal(BAN.bannerOf(bad), 'plain', String(bad))
  assert.equal(BAN.bannerFlag('nordic'), null)
  assert.equal(L.profileOf({ globalio_profile: S({ banner: 'flag:BR' }) }).banner, 'flag:BR')
  assert.equal(L.profileOf({ globalio_profile: S({ banner: 'hills' }) }).banner, 'chevron')
})

test('banners: the database accepts every preset and every flag, and nothing else', () => {
  for (const f of ['migrations/20261127100000_profiles.sql', 'profiles-setup.sql']) {
    const sql = fs.readFileSync(path.join(ROOT, 'supabase', f), 'utf8')
    const shapes = [...sql.matchAll(/profiles_banner_shape check \(banner is null or banner ~ '([^']+)'\)/g)].map(m => m[1])
    assert.ok(shapes.length >= 2, `${f}: the check is in the table and re-added for a table that already exists`)
    assert.equal(new Set(shapes).size, 1, `${f}: one definition`)
    assert.match(sql, /drop constraint if exists profiles_banner_shape/)
    const re = new RegExp(shapes[0])
    for (const b of BAN.BANNERS) assert.ok(re.test(b.id), `${f}: ${b.id}`)
    for (const flag of FLAGS) assert.ok(re.test(BAN.flagBanner(flag.code)), `${f}: flag:${flag.code}`)
    for (const bad of ['flag:jp', 'flag:JPN', 'Flag:JP', 'x'.repeat(25), 'a b', '<b>']) assert.ok(!re.test(bad), `${f}: ${bad}`)
  }
})

// ── The sample profile (?demo=1) ────────────────────────────────────────────

const DEMO = await src('profile/demo.ts')

test('?demo=1 shows the sample profile; nothing else does', () => {
  assert.equal(LINK.demoParam('?demo=1'), true)
  assert.equal(LINK.demoParam('?profiles=1&demo=1'), true)
  for (const q of ['', '?demo=yes', '?demo=0', '?demos=1']) assert.equal(LINK.demoParam(q), false, q)
  globalThis.window = { location: { search: '?demo=1' } }
  assert.equal(LINK.demoOn(), true)
  delete globalThis.window
  assert.equal(LINK.demoOn(), false, 'no window: no sample')
  assert.equal(ruleFor('globalio_profile_look'), null, 'the layout trial left no storage key behind')
})

test('the sample profile never touches storage, and is a valid public profile', () => {
  const touched = []
  globalThis.localStorage = new Proxy({}, { get: (_, k) => { touched.push(String(k)); throw new Error(`storage used: ${String(k)}`) } })
  const d = DEMO.demoProfile(Date.UTC(2026, 10, 27, 12))
  assert.deepEqual(touched, [])
  delete globalThis.localStorage
  assert.equal(d.name, 'Bob')
  const p = d.player
  // It reads back unchanged through the same checks a server profile goes through.
  assert.deepEqual(ST.readStats(JSON.parse(JSON.stringify(p.stats))), p.stats)
  assert.deepEqual(PUB.readPicture(p.picture), p.picture)
  assert.equal(TX.usernameProblem(p.username), null)
  assert.equal(TX.bioProblem(p.bio), null)
  assert.equal(p.pinned.length, 3)
  for (const id of p.pinned) assert.ok(d.unlocks[id], `${id} is pinned but not unlocked`)
  assert.equal(Object.keys(d.unlocks).length, 12)
  assert.equal(p.stats.achievements, 12)
  for (const id of Object.keys(d.unlocks)) assert.ok(ACHIEVEMENTS.some(a => a.id === id), id)
  assert.ok(p.designs.length >= 6)
  for (const code of p.designs) {
    const back = decodeDesign(code)
    assert.ok(back && typeof back.base === 'string', 'a real Flag Studio share code')
    assert.equal(encodeDesign({ ...back, name: '' }), code, 'round-trips')
  }
  assert.equal(ST.shownStreak(p.stats, p.stats.streakDay), 34, 'the streak shows as current')
  // Shown read-only: no edit controls are passed, and the files never write.
  const demoSrc = fs.readFileSync(path.join(ROOT, 'src/profile/demo.ts'), 'utf8')
  assert.ok(!/localStorage|sessionStorage|saveProfile|^import (?!type)/m.test(demoSrc), 'demo.ts imports nothing at run time and stores nothing')
  const you = fs.readFileSync(path.join(ROOT, 'src/components/YouTab.tsx'), 'utf8')
  const demoUse = you.match(/<ProfileView data=\{demoView\}[^>]*>/)?.[0]
  assert.ok(demoUse && !/\bown=/.test(demoUse), 'the sample profile is drawn without edit controls')
})

// ── The creator's crown and check ───────────────────────────────────────────

test('only the Creator badge (set by the owner in entitlements) gets the crown and check', async () => {
  const V = await src('profile/verified.ts')
  assert.equal(V.isCreator('Creator'), true)
  assert.equal(V.isCreator(' creator '), true)
  for (const b of [null, undefined, '', 'Founding player', 'Creator!', 'Co-creator']) assert.equal(V.isCreator(b), false, String(b))
  const sql = fs.readFileSync(path.join(ROOT, 'supabase/migrations/20261126100000_accounts.sql'), 'utf8')
  assert.ok(!/grant\s+(insert|update)[^;]*public\.entitlements[^;]*to\s+(anon|authenticated)/i.test(sql), 'players must never be able to write their own badge')
})

// ── Friends ─────────────────────────────────────────────────────────────────
// The SQL (supabase/migrations/20261127200000_friends.sql), the client logic
// in src/profile/friends.ts against a fake Supabase, and the switch that
// hides every friends control until the SQL has been run.

const FR = await src('profile/friends.ts')
const FRIENDS_SQL = 'migrations/20261127200000_friends.sql'

/** A fake Supabase: the friend functions with the database's rules, for the
 *  player `uid`. Players share `db`. */
function fakeFriends(db, uid, { missing = false, offline = false } = {}) {
  const res = (data, error = null, status = 200) => Promise.resolve({ data, error, status })
  const byName = name => [...db.profiles.values()].find(p => p.username.toLowerCase() === String(name).toLowerCase())
  const pair = (a, b) => db.rows.find(r => (r.requester === a && r.addressee === b) || (r.requester === b && r.addressee === a))
  const other = r => db.profiles.get(r.requester === uid ? r.addressee : r.requester)
  const card = p => ({ username: p.username, picture: p.picture ?? null, badge: p.badge ?? null })
  return {
    rpc(name, args = {}) {
      db.calls.push({ uid, name, args })
      if (offline) return res(null, { message: 'TypeError: Failed to fetch' }, 0)
      if (missing) return res(null, { code: 'PGRST202', message: `Could not find the function public.${name} in the schema cache` }, 404)
      const raise = message => res(null, { code: 'P0001', message }, 400)
      if (name === 'list_friends') {
        return res(db.rows.filter(r => r.status === 'accepted' && [r.requester, r.addressee].includes(uid)).map(r => ({ ...card(other(r)), stats: other(r).stats ?? {}, friends_since: '2026-11-27T12:00:00Z' })))
      }
      if (name === 'friend_requests') {
        return res(db.rows.filter(r => r.status === 'pending' && [r.requester, r.addressee].includes(uid)).map(r => {
          const p = other(r), incoming = r.addressee === uid
          return { ...card(p), picture: incoming || p.isPublic ? p.picture ?? null : null, direction: incoming ? 'incoming' : 'outgoing', sent_at: r.at }
        }))
      }
      if (name === 'get_friend') {
        const p = byName(args.player)
        const r = p && pair(uid, p.id)
        return res(r && r.status === 'accepted' ? [{ ...card(p), banner: 'waves', bio: p.bio ?? '', pinned: [], designs: [], stats: p.stats ?? {}, created_at: '2026-11-01T00:00:00Z' }] : [])
      }
      const them = byName(args.player)
      if (name === 'send_friend_request') {
        if (!db.profiles.has(uid)) return raise('friend_needs_username')
        if (!them) return raise('friend_not_found')
        if (them.id === uid) return raise('friend_self')
        const r = pair(uid, them.id)
        if (r?.status === 'accepted') return res('accepted')
        if (r && r.requester === uid) return res('pending')
        if (r) { r.status = 'accepted'; return res('accepted') }
        if (db.rows.filter(x => x.requester === uid && x.status === 'pending').length >= 50) return raise('friend_limit: pending')
        db.rows.push({ requester: uid, addressee: them.id, status: 'pending', at: `2026-11-27T12:0${db.rows.length}:00Z` })
        return res('pending')
      }
      if (name === 'respond_friend_request') {
        const r = them && db.rows.find(x => x.requester === them.id && x.addressee === uid)
        if (!r) return res('none')
        if (r.status === 'accepted' || args.accept) { r.status = 'accepted'; return res('accepted') }
        db.rows.splice(db.rows.indexOf(r), 1)
        return res('none')
      }
      if (name === 'remove_friend') {
        const r = them && pair(uid, them.id)
        if (r) db.rows.splice(db.rows.indexOf(r), 1)
        return res('none')
      }
      return res(null, { code: 'PGRST202', message: 'no such function' }, 404)
    },
  }
}

function friendsDb() {
  const db = { profiles: new Map(), rows: [], calls: [] }
  const add = (id, username, extra = {}) => db.profiles.set(id, { id, username, isPublic: true, ...extra })
  add('a', 'Map_Lover', { picture: { kind: 'flag', code: 'JP' }, stats: { flags: 40, bestStreak: 9, achievements: 12, bests: { higherlower: 20 } } })
  add('b', 'Atlas_Amy', { isPublic: false, picture: { kind: 'flag', code: 'FR' }, badge: 'Founding player', bio: 'Private bio',
    stats: { flags: 120, bestStreak: 14, achievements: 23, bests: { higherlower: 14, silhouette: 30 }, activity: [['daily-first', Date.parse('2026-11-26T10:00:00Z')]] } })
  add('c', 'Stranger_C')
  return db
}

test('friends: a request, an answer and a friend, the way the database does it', async () => {
  FR.forgetFriendsMissing()
  const db = friendsDb()
  const a = FR.supabaseFriends(fakeFriends(db, 'a')), b = FR.supabaseFriends(fakeFriends(db, 'b'))
  assert.equal(await a.send('@atlas_amy'), 'pending')
  const sent = await a.requests()
  assert.deepEqual(sent.map(r => [r.username, r.direction, r.picture]), [['Atlas_Amy', 'outgoing', null]], 'a private profile you asked shows its name only')
  const got = await b.requests()
  assert.deepEqual(got.map(r => [r.username, r.direction, r.picture?.code]), [['Map_Lover', 'incoming', 'JP']])
  assert.equal(await a.profile('Atlas_Amy'), null, 'not friends yet: no profile')
  assert.equal(await b.respond('map_lover', true), 'accepted')
  const [amy] = await a.list()
  assert.equal(amy.username, 'Atlas_Amy')
  assert.equal(amy.stats.bestStreak, 14, 'a friend sees a private profile’s stats')
  assert.equal(amy.badge, 'Founding player')
  assert.equal((await a.profile('atlas_amy')).bio, 'Private bio')
  assert.equal(await a.send('Atlas_Amy'), 'accepted', 'asking a friend again changes nothing')
  await a.remove('Atlas_Amy')
  assert.deepEqual(await b.list(), [])
  const before = db.calls.length
  await assert.rejects(a.send("x'; drop"), e => e.kind === 'not_found')
  await assert.rejects(a.send('ab'), e => e.kind === 'not_found')
  assert.equal(db.calls.length, before, 'not a username: no request')
})

test('friends: where you stand, and what the button on their profile says', () => {
  const card = u => ({ username: u, picture: null, badge: null })
  const s = {
    friends: [{ ...card('Atlas_Amy'), stats: ST.EMPTY_STATS, since: null }],
    incoming: [{ ...card('Map_Lover'), direction: 'incoming', at: null }],
    outgoing: [{ ...card('Flag_Fan'), direction: 'outgoing', at: null }],
  }
  assert.equal(FR.relationOf(s, 'atlas_amy'), 'friends')
  assert.equal(FR.relationOf(s, 'MAP_LOVER'), 'incoming')
  assert.equal(FR.relationOf(s, '@flag_fan'), 'outgoing')
  assert.equal(FR.relationOf(s, 'someone'), 'none')
  assert.equal(FR.relationOf({ ...s, friends: null }, 'someone'), null, 'until the list loads, no guess (no "Add friend" on a friend)')
  const c = rel => FR.friendControls(rel, 'Amy')
  assert.deepEqual([c('none').primary, c('none').label, c('none').secondary], [{ label: 'Add friend', act: 'send' }, null, null])
  assert.deepEqual([c('outgoing').primary, c('outgoing').label, c('outgoing').secondary], [null, 'Requested', { label: 'Cancel request', act: 'cancel' }])
  assert.deepEqual([c('incoming').primary, c('incoming').secondary], [{ label: 'Accept request', act: 'accept' }, { label: 'Decline', act: 'decline' }])
  assert.deepEqual([c('friends').label, c('friends').secondary], ['Friends', { label: 'Remove', act: 'remove' }])
  assert.match(c('friends').confirm, /^Remove Amy from your friends\?/, 'removing a friend asks first')
  for (const rel of ['none', 'outgoing', 'incoming']) assert.equal(c(rel).confirm, null)
})

test('friends: before the SQL is run, the calls say "unavailable" once, and nothing more is asked this page load', async () => {
  FR.forgetFriendsMissing()
  const db = friendsDb()
  assert.equal(FR.isMissing({ code: 'PGRST202', message: 'Could not find the function public.list_friends' }, 404), true)
  assert.equal(FR.isMissing({ code: '42883', message: 'function public.list_friends() does not exist' }, 404), true)
  assert.equal(FR.isMissing(null, 404), true, 'a bare 404')
  assert.equal(FR.isMissing({ code: 'P0001', message: 'friend_not_found' }, 400), false)
  assert.equal(FR.isMissing({ code: '42501', message: 'permission denied' }, 403), false)
  const b = FR.supabaseFriends(fakeFriends(db, 'a', { missing: true }))
  await assert.rejects(b.requests(), e => e.kind === 'unavailable' && e.message === 'Friends aren’t available yet.')
  assert.equal(FR.friendsMissing(), true)
  const n = db.calls.length
  await assert.rejects(b.list(), e => e.kind === 'unavailable')
  await assert.rejects(FR.supabaseFriends(fakeFriends(db, 'a')).send('Atlas_Amy'), e => e.kind === 'unavailable', 'remembered for the page load')
  assert.equal(db.calls.length, n, 'no more requests once known missing')
  const store = new FR.FriendsStore(b, () => {})
  assert.equal(store.state.status, 'unavailable', 'a store made later starts hidden')
  await store.refresh()
  assert.equal(store.state.status, 'unavailable')
  FR.forgetFriendsMissing()
  const src = fs.readFileSync(path.join(ROOT, 'src/profile/friends.ts'), 'utf8')
  assert.ok(!/localStorage|sessionStorage|indexedDB/.test(src.replace(/\/\/.*$/gm, '')), 'remembered in memory only: no new storage keys')
})

test('friends: the database’s refusals read as plain words', () => {
  const m = (message, status = 400, code = 'P0001') => FR.friendError({ code, message }, status)
  assert.equal(m('friend_not_found').kind, 'not_found')
  assert.equal(m('friend_self').kind, 'self')
  assert.equal(m('friend_needs_username').kind, 'needs_username')
  assert.equal(m('friend_not_allowed').kind, 'not_allowed')
  assert.equal(m('friend_rate_limited').kind, 'rate_limited')
  assert.match(m('friend_limit: pending').message, /50 requests waiting/)
  assert.match(m('friend_limit: friends').message, /500 friends/)
  assert.match(m('friend_limit: theirs').message, /too many requests/)
  assert.equal(m('Not signed in', 403, '42501').kind, 'signed_out')
  assert.equal(FR.friendError({ message: 'TypeError: Failed to fetch' }, 0).kind, 'offline')
  assert.equal(m('boom', 500, 'XX000').kind, 'offline')
  // Every refusal the SQL can raise has its own words.
  const raised = [...sqlFile(FRIENDS_SQL).matchAll(/raise exception '(friend_[a-z_]+(?:: [a-z_]+)?)'/g)].map(x => x[1])
  assert.ok(raised.length >= 8, raised.join())
  for (const r of raised) {
    const e = m(r)
    assert.notEqual(e.kind, 'error', r)
    assert.notEqual(e.message, FR.FRIEND_MESSAGE.limit, `${r} has a specific message`)
  }
})

test('friends: changes show at once, and go back if the server refuses', async () => {
  FR.forgetFriendsMissing()
  const db = friendsDb()
  db.rows.push({ requester: 'c', addressee: 'a', status: 'pending', at: '2026-11-27T09:00:00Z' })
  const backend = FR.supabaseFriends(fakeFriends(db, 'a'))
  const seen = []
  const store = new FR.FriendsStore(backend, s => seen.push(s.status), () => Date.parse('2026-11-27T12:00:00Z'))
  assert.equal(store.state.status, 'loading')
  await store.refresh({ list: false })
  assert.equal(store.state.status, 'ready')
  assert.equal(store.state.friends, null, 'at start only the requests load')
  assert.deepEqual(store.state.incoming.map(r => r.username), ['Stranger_C'])
  await store.refresh()
  assert.deepEqual(store.state.friends, [])

  // Add friend: "Requested" straight away, then the server's row.
  const p = store.send({ username: 'Atlas_Amy', picture: { kind: 'flag', code: 'FR' }, badge: null })
  assert.equal(FR.relationOf(store.state, 'Atlas_Amy'), 'outgoing')
  assert.equal(store.isBusy('atlas_amy'), true)
  assert.equal(await p, null)
  await settleAll()
  assert.equal(store.isBusy('atlas_amy'), false)
  assert.deepEqual(store.state.outgoing.map(r => [r.username, r.picture]), [['Atlas_Amy', null]], 'the server’s row (no picture for a private profile)')

  // Accept: into the list at once, with stats after the reload.
  const q = store.respond('stranger_c', true)
  assert.equal(FR.relationOf(store.state, 'Stranger_C'), 'friends')
  assert.equal(store.state.incoming.length, 0)
  assert.equal(await q, null)
  await settleAll()
  assert.equal(store.state.friends.find(f => f.username === 'Stranger_C').since, '2026-11-27T12:00:00Z')

  // A refusal puts things back and says why.
  const failing = { ...backend, remove: async () => { throw FR.friendError({ message: 'TypeError: Failed to fetch' }, 0) } }
  const s2 = new FR.FriendsStore(failing, () => {})
  await s2.refresh()
  const message = await s2.remove('Stranger_C')
  assert.equal(message, FR.FRIEND_MESSAGE.offline)
  assert.equal(FR.relationOf(s2.state, 'Stranger_C'), 'friends', 'put back')
  assert.equal(s2.state.busy.length, 0)

  // Cancel a request.
  assert.equal(await store.remove('Atlas_Amy'), null)
  assert.equal(FR.relationOf(store.state, 'Atlas_Amy'), 'none')
  await settleAll()
  assert.equal(db.rows.filter(r => r.addressee === 'b').length, 0)
  assert.ok(seen.length > 0)
})

test('friends: the store goes quiet (hidden) when the SQL turns out to be missing, and never shows a dead control', async () => {
  FR.forgetFriendsMissing()
  const db = friendsDb()
  const store = new FR.FriendsStore(FR.supabaseFriends(fakeFriends(db, 'a', { missing: true })), () => {})
  await store.refresh()
  assert.equal(store.state.status, 'unavailable')
  assert.equal(await store.send({ username: 'Atlas_Amy', picture: null, badge: null }), null, 'nothing to do while hidden')
  FR.forgetFriendsMissing()
  const off = new FR.FriendsStore(FR.supabaseFriends(fakeFriends(db, 'a', { offline: true })), () => {})
  await off.refresh()
  assert.equal(off.state.status, 'offline', 'offline is not "missing": it can be tried again')
  assert.equal(FR.friendsMissing(), false)
  // The components draw nothing unless friends are there.
  const ui = fs.readFileSync(path.join(ROOT, 'src/components/Friends.tsx'), 'utf8')
  assert.equal((ui.match(/f\.status === "off" \|\| f\.status === "unavailable"/g) ?? []).length, 2, 'both the You tab section and the profile panel hide')
  const dot = fs.readFileSync(path.join(ROOT, 'src/components/FriendDot.tsx'), 'utf8')
  assert.match(dot, /view\.friends\.status === "ready"/)
  assert.ok(!/^import (?!type).*(service|supabase|friends)/m.test(dot), 'the header count loads nothing big')
})

const settleAll = async () => { for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r)) }

test('friends: the list line and You vs them', () => {
  const s = ST.readStats({ flags: 120, bestStreak: 14, achievements: 23, bests: { higherlower: 14, silhouette: 30, frankenflag: 5, nosuchgame: 99 } })
  assert.equal(FR.friendHeadline(s), 'Best streak 14 · 23 achievements')
  assert.equal(FR.friendHeadline(ST.readStats({ flags: 1 })), '1 flag learned')
  assert.equal(FR.friendHeadline(ST.EMPTY_STATS), 'Just getting started')
  const now = Date.parse('2026-11-27T12:00:00Z')
  const withNews = ST.readStats({ activity: [['daily-first', now - 86400000]] })
  assert.equal(FR.friendNews(withNews, now)?.title, ACHIEVEMENTS.find(a => a.id === 'daily-first').title)
  assert.equal(FR.friendNews(ST.readStats({ activity: [['daily-first', now - 9 * 86400000]] }), now), null, 'only this week')

  const mine = ST.readStats({ flags: 98, bestStreak: 20, achievements: 23, bests: { higherlower: 12, frankenflag: 8, atlas: 3 } })
  const vs = FR.versus(mine, s)
  assert.deepEqual(vs.overall.map(r => [r.id, r.result]), [['flags', 'behind'], ['bestStreak', 'ahead'], ['achievements', 'tied'], ['dailies', 'tied']])
  // Where you're behind first, then the rest; each in the order games are listed.
  assert.deepEqual(vs.games.map(r => [r.id, r.result, r.beat]),
    [['silhouette', 'behind', 30], ['higherlower', 'behind', 14], ['frankenflag', 'ahead', null], ['atlas', 'ahead', null]])
  assert.equal(vs.games.find(r => r.id === 'higherlower').beat, 14, '"Beat 14"')
  assert.equal(vs.games.find(r => r.id === 'silhouette').mine, 0, 'a game only they played')
  assert.ok(!vs.games.some(r => r.id === 'nosuchgame'))
  assert.deepEqual([vs.ahead, vs.behind], [2, 2])
})

test('supabase/friends-setup.sql is the friends migration, unchanged, plus a check', () => {
  const setup = sqlFile('friends-setup.sql')
  assert.ok(setup.includes(sqlFile(FRIENDS_SQL).trim()), 'paste the migration into friends-setup.sql again')
  assert.match(setup, /' of 6 ready'/)
  assert.match(sqlFile(FRIENDS_SQL), /to_regclass\('public\.profiles'\) is null/, 'says to run the profiles setup first')
})

test('friends SQL: row level security on, no table access, definer functions in private with thin wrappers', () => {
  const m = sqlFile(FRIENDS_SQL)
  const code = m.replace(/--.*$/gm, '')
  assert.match(code, /alter table public\.friendships enable row level security;/)
  assert.match(code, /create policy "Players read their own friendships"\s+on public\.friendships for select to authenticated\s+using \(\(select auth\.uid\(\)\) in \(requester, addressee\)\);/, 'only the two players')
  assert.match(code, /revoke all on table public\.friendships from public, anon, authenticated;/)
  assert.ok(!/grant [^;]* on table public\.friendships/i.test(code), 'nobody reads or writes the table through the API')
  assert.match(code, /revoke all on table private\.friend_request_log from public, anon, authenticated;/)
  assert.ok(!/grant [^;]* on table private\./i.test(code))

  const fns = [...code.matchAll(/create or replace function (\w+)\.(\w+)\(([^)]*)\)\s*returns ([\s\S]*?)\nas \$\$/g)]
  const priv = fns.filter(f => f[1] === 'private'), pub = fns.filter(f => f[1] === 'public')
  assert.deepEqual(pub.map(f => f[2]).sort(), ['friend_requests', 'get_friend', 'list_friends', 'remove_friend', 'respond_friend_request', 'send_friend_request'])
  for (const f of priv) {
    assert.match(f[4], /security definer/, `private.${f[2]} is security definer`)
    assert.match(f[4], /set search_path = ''/, `private.${f[2]} has a fixed, empty search_path`)
  }
  for (const f of pub) {
    const name = f[2]
    assert.match(f[4], /security invoker/, `public.${name} is a plain wrapper`)
    assert.match(f[4], /set search_path = ''/, `public.${name} has a fixed search_path`)
    assert.match(code, new RegExp(`function public\\.${name}\\([^)]*\\)[\\s\\S]*?as \\$\\$\\s*select (\\* from )?private\\.${name}\\(`), `public.${name} calls private.${name}`)
    assert.ok(priv.some(p => p[2] === name), `private.${name} exists`)
    assert.match(code, new RegExp(`grant execute on function public\\.${name}\\([^)]*\\) to authenticated;`))
    assert.match(code, new RegExp(`grant execute on function private\\.${name}\\([^)]*\\) to authenticated;`))
    assert.ok(!new RegExp(`grant execute on function (public|private)\\.${name}\\([^)]*\\) to [^;]*anon`).test(code), `visitors can't call ${name}`)
    assert.match(code, new RegExp(`revoke all on function public\\.${name}\\([^)]*\\) from public, anon, authenticated;`))
  }
  for (const helper of ['player_id', 'check_friend_room', 'lock_friend_pair']) {
    assert.match(code, new RegExp(`revoke all on function private\\.${helper}\\([^)]*\\) from public, anon, authenticated;`))
    assert.ok(!new RegExp(`grant execute on function private\\.${helper}`).test(code), `${helper} isn't callable from the app`)
  }
  // What comes back never names an account.
  for (const f of pub.filter(f => /returns table/.test(f[4]))) {
    const cols = f[4].match(/returns table \(([^)]*)\)/)[1]
    assert.ok(!/user_id|email|requester|addressee|is_public|hidden/.test(cols), `${f[2]} returns ${cols}`)
  }
})

test('friends SQL: no befriending yourself, one row per pair, hidden profiles left out, limits, and accounts cascade', () => {
  const code = sqlFile(FRIENDS_SQL).replace(/--.*$/gm, '')
  assert.match(code, /constraint friendships_not_self check \(requester <> addressee\)/)
  assert.match(code, /raise exception 'friend_self'/)
  assert.match(code, /create unique index if not exists friendships_pair on public\.friendships \(least\(requester, addressee\), greatest\(requester, addressee\)\)/)
  assert.match(code, /status in \('pending', 'accepted'\)/)
  for (const table of ['public.friendships', 'private.friend_request_log']) {
    const body = code.match(new RegExp(`create table if not exists ${table.replace('.', '\\.')} \\(([\\s\\S]*?)\\n\\);`))[1]
    assert.equal((body.match(/references auth\.users \(id\) on delete cascade/g) ?? []).length, 2, `${table}: deleting either account deletes the row`)
  }
  for (const fn of ['list_friends', 'friend_requests', 'get_friend']) {
    const body = code.match(new RegExp(`function private\\.${fn}\\([\\s\\S]*?\\$\\$([\\s\\S]*?)\\$\\$;`))[1]
    assert.match(body, /not p\.hidden_by_owner/, `${fn} leaves hidden profiles out`)
    assert.match(body, /\(select auth\.uid\(\)\)/, `${fn} only ever reads the caller's`)
  }
  assert.match(code, /\(include_hidden or not p\.hidden_by_owner\)/)
  assert.match(code, /raise exception 'friend_not_allowed'/, 'a hidden profile can’t send requests')
  assert.match(code, /f\.status = 'pending'\) >= 50 then\s+raise exception 'friend_limit: pending'/)
  assert.match(code, /\) >= 500 then\s+raise exception 'friend_limit: friends'/)
  assert.match(code, /\) >= 200 then\s+raise exception 'friend_limit: theirs'/)
  assert.equal(FR.MAX_PENDING, 50)
  assert.equal(FR.MAX_FRIENDS, 500)
  assert.match(code, /limit 500;/, 'list_friends returns at most 500')
  // A private profile is still only visible to friends: get_player is unchanged.
  assert.ok(!/function (public|private)\.get_player/.test(code), 'the friends SQL leaves get_player alone')
})

test('supabase/friends-rls-check.sql runs in one transaction that is rolled back, and counts its checks', () => {
  const text = sqlFile('friends-rls-check.sql')
  const code = text.replace(/--.*$/gm, '').trim()
  assert.match(code, /^begin;/)
  assert.match(code, /rollback;$/)
  assert.ok(!/\bcommit\b/i.test(code))
  assert.match(code, /set local role authenticated/)
  assert.match(code, /set local role anon/)
  const numbers = new Set([...code.matchAll(/(?:refused\(|select )(\d+), '/g)].map(m => +m[1]))
  assert.ok(text.includes(`"${numbers.size} of ${numbers.size} checks passed"`), `the header should expect ${numbers.size} checks`)
  for (const must of ['get_player\\(\'rlscheck_bob\'\\)', 'delete_account\\(\\)', 'friend_rate_limited', 'friend_limit: pending', 'select 1 from public\\.friendships'])
    assert.match(code, new RegExp(must), must)
})

test('the privacy policy says what friends can see, and who sees a friend list', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public/privacy.html'), 'utf8')
  assert.match(html, /<h2 id="friends">Friends<\/h2>/)
  assert.match(html, /even when your profile is private/)
  assert.match(html, /visible only to the two players in it/)
  assert.match(html, /keep that note for 30 days/)
})

test('creator preview: every achievement shown, real times kept, nothing saved', () => {
  const real = { [ACHIEVEMENTS[0].id]: 1234 }
  assert.deepEqual(ACH.shownUnlocks(real, false), real)
  const all = ACH.shownUnlocks(real, true)
  assert.equal(Object.keys(all).length, ACHIEVEMENTS.length)
  assert.equal(all[ACHIEVEMENTS[0].id], 1234)
  assert.deepEqual(real, { [ACHIEVEMENTS[0].id]: 1234 }, 'the real unlocks are not changed')
  // Only the display reads it: the stats published to the account and to
  // friends (statsOf) still count the real unlocks.
  const stats = fs.readFileSync(path.join(ROOT, 'src/profile/stats.ts'), 'utf8')
  assert.doesNotMatch(stats, /shownUnlocks|previewAll/)
})
