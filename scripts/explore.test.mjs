// Explore: the weeks (Monday to Sunday, New York time, across the clock
// changes and New Year), which flags can be posted (no uploads, no untouched
// real flags, a username first), that posted codes carry no name, motto or
// nation facts, what a posted code may hold (the app's copy of the database's
// check: every flag Flag Studio makes passes, every code made by hand to hide
// words fails, and the answers are the database's, from
// scripts/explore-fixtures.json), reading the server's rows (and dropping
// what's malformed), the calls against a fake Supabase (and the SQL not run
// yet), the example flags, where Explore sits in the app, and the SQL files
// and policies. (The SQL itself is tested against a real Postgres with
// supabase/explore-rls-check.sql, and scripts/explore-corpus.mjs records its
// answers; see their headers.)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const X = await src('account/explore.ts')
const S = await src('utils/flagStudio.ts')
const { encodeDesign, decodeDesign, newDesign, countryBase, stripesDesign } = S
const C = await import(path.join(ROOT, 'scripts/explore-corpus.mjs'))
const { REGISTRY, GAMES, GAME_COUNT, TOOLS, EXPLORE_ENTRY, currentId } = await src('ui/registry.ts')
const { VAULT_ENABLED } = await src('features.ts')

const json = code => JSON.parse(Buffer.from(code.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'))
const nordic = (over = {}) => ({ ...newDesign('layout:nordic', 'My flag'), parts: { 0: { f: '#1f6f6b' }, 1: { f: '#e3b23c' } }, ...over })
const ov = (kind, extra = {}) => ({ id: 'x', kind, x: 500, y: 333, size: 300, rot: 0, color: '#ffffff', ...extra })
const encode = d => encodeDesign(d)

// ── Weeks ───────────────────────────────────────────────────────────────────

test('a week starts on Monday at midnight in New York, whatever the viewer’s clock', () => {
  // Sunday 29 Nov 2026, 23:59 in New York (EST, UTC−5) is still the week of Monday 23 Nov.
  assert.equal(X.weekStart('2026-11-30T04:59:59Z'), '2026-11-23')
  assert.equal(X.weekStart('2026-11-30T05:00:00Z'), '2026-11-30')
  assert.equal(X.weekStart('2026-11-23T05:00:00Z'), '2026-11-23', 'Monday itself')
  assert.equal(X.weekStart('2026-11-25T12:00:00Z'), '2026-11-23')
  assert.equal(X.nextWeekStart('2026-11-29T12:00:00Z').toISOString(), '2026-11-30T05:00:00.000Z')
  assert.equal(X.nextWeekStart('2026-11-23T05:00:00Z').toISOString(), '2026-11-30T05:00:00.000Z', 'from the very start of a week')
})

test('weeks follow New York’s clock changes (March and November)', () => {
  // Clocks go forward on Sunday 8 March 2026: Monday 9 March starts at 04:00 UTC.
  assert.equal(X.weekStart('2026-03-09T03:59:59Z'), '2026-03-02')
  assert.equal(X.weekStart('2026-03-09T04:00:00Z'), '2026-03-09')
  assert.equal(X.nextWeekStart('2026-03-05T12:00:00Z').toISOString(), '2026-03-09T04:00:00.000Z')
  assert.equal(X.weekStart('2026-03-08T07:30:00Z'), '2026-03-02', 'the night the clocks change')
  // Clocks go back on Sunday 1 November 2026: Monday 2 November starts at 05:00 UTC.
  assert.equal(X.nextWeekStart('2026-10-28T12:00:00Z').toISOString(), '2026-11-02T05:00:00.000Z')
  assert.equal(X.weekStart('2026-11-01T05:30:00Z'), '2026-10-26', 'the hour that happens twice')
  assert.equal(X.weekStart('2026-11-02T04:59:59Z'), '2026-10-26')
  assert.equal(X.weekStart('2026-11-02T05:00:00Z'), '2026-11-02')
})

test('a week runs across New Year', () => {
  assert.equal(X.weekStart('2026-12-31T12:00:00Z'), '2026-12-28')
  assert.equal(X.weekStart('2027-01-01T12:00:00Z'), '2026-12-28')
  assert.equal(X.weekStart('2027-01-04T04:59:59Z'), '2026-12-28')
  assert.equal(X.weekStart('2027-01-04T05:00:00Z'), '2027-01-04')
  assert.equal(X.nextWeekStart('2027-01-01T00:00:00Z').toISOString(), '2027-01-04T05:00:00.000Z')
  assert.equal(X.weekStart('2028-01-01T12:00:00Z'), '2027-12-27', 'a Saturday New Year')
})

test('"Next one on Monday, 1 Dec." from the server’s time, or worked out here', () => {
  assert.equal(X.dayText('2026-11-30T05:00:00Z'), 'Monday, 30 Nov')
  assert.equal(X.nextPostText('2026-12-07T05:00:00Z'), 'Next one on Monday, 7 Dec.')
  assert.equal(X.nextPostText(null, Date.parse('2026-11-29T12:00:00Z')), 'Next one on Monday, 30 Nov.')
  assert.equal(X.nextPostText('not a time', Date.parse('2026-12-31T12:00:00Z')), 'Next one on Monday, 4 Jan.')
  assert.equal(X.weekText(Date.parse('2026-11-29T12:00:00Z')), 'Monday, 23 Nov')
  assert.equal(X.postedText('2026-11-29T15:00:00Z', 'UTC'), '29 Nov 2026')
  assert.equal(X.postedText('2026-11-30T03:00:00Z', 'America/New_York'), '29 Nov 2026', 'in the viewer’s own time zone')
  assert.equal(X.postedText('nope'), '')
  const now = Date.parse('2026-11-29T18:00:00Z')
  assert.equal(X.agoText('2026-11-29T17:59:30Z', now), 'Just now')
  assert.equal(X.agoText('2026-11-29T17:55:00Z', now), '5 min ago')
  assert.equal(X.agoText('2026-11-29T15:00:00Z', now), '3 h ago')
  assert.equal(X.agoText('2026-11-28T12:00:00Z', now), 'Yesterday')
  assert.equal(X.agoText('2026-11-25T12:00:00Z', now), '4 days ago')
  assert.equal(X.agoText('2026-11-12T12:00:00Z', now, 'UTC'), '12 Nov')
  assert.equal(X.agoText('nope', now), '')
})

// ── Which flags can be posted ───────────────────────────────────────────────

test('a real flag or a layout exactly as it comes is untouched; any change makes it yours', () => {
  assert.equal(X.isUntouched(newDesign(countryBase('JP'), 'New Japan')), true)
  assert.equal(X.isUntouched(newDesign('flag:xk', 'x')), true)
  assert.equal(X.isUntouched(newDesign('layout:nordic', 'My flag')), true)
  assert.equal(X.isUntouched({ ...newDesign(countryBase('JP'), ''), name: 'Renamed', motto: 'Only words changed' }), true, 'a name or motto doesn’t change the flag')
  assert.equal(X.isUntouched({ ...newDesign(countryBase('JP'), ''), parts: { 1: { f: '#000000' } } }), false)
  assert.equal(X.isUntouched({ ...newDesign(countryBase('JP'), ''), parts: { 1: { h: 1 } } }), false, 'a hidden part')
  assert.equal(X.isUntouched({ ...newDesign(countryBase('JP'), ''), overlays: [ov('star5')] }), false)
  assert.equal(X.isUntouched({ ...newDesign(countryBase('FR'), ''), overlays: [ov('image', { src: 'data:image/png;base64,AA' })] }), true, 'an uploaded picture isn’t in the code, so it doesn’t count')
  assert.equal(X.isUntouched(stripesDesign('h', ['#ff0000', '#ffffff'], '')), false, 'stripes are always the player’s')
  assert.equal(X.isUntouched({ ...newDesign(countryBase('JP'), ''), parts: { 0: {} } }), true, 'an empty part override is no change')
  // Bar thickness (Edit → Bar thickness) is a change to a cross layout; a flag from the Codex is a real flag.
  assert.equal(X.isUntouched({ ...newDesign('layout:nordic', ''), bars: { w: 0.3 } }), false, 'thicker bars')
  assert.equal(X.isUntouched({ ...newDesign('layout:saltire', ''), bars: { w: 0.06 } }), false, 'thinner bars')
  assert.equal(X.isUntouched(newDesign('flag:cf-87fa2862f2628e1a', 'x')), true, 'a Codex flag as it comes')
  assert.equal(X.isUntouched({ ...newDesign('flag:wm-0123456789ab', ''), parts: { 3: { f: '#000000' } } }), false, 'a Codex flag recoloured')
})

test('the post sheet says what’s wrong with the flag first, then the account, then the week', () => {
  const ok = nordic()
  const code = X.exploreCode(ok, encode)
  const base = { design: ok, code, signedIn: true, username: 'map_lover', hidden: false, canPost: true }
  assert.equal(X.postState(base), 'ready')
  const upload = nordic({ overlays: [ov('image', { src: 'data:image/png;base64,AA' })] })
  assert.equal(X.postState({ ...base, design: upload, signedIn: false }), 'upload', 'an uploaded picture, before anything else')
  assert.equal(X.postState({ ...base, design: newDesign(countryBase('JP'), 'New Japan'), username: null }), 'untouched')
  assert.equal(X.postState({ ...base, code: null }), 'too_big')
  // A code the database wouldn't take (made by hand, or by a Flag Studio newer than the check): said before posting.
  const odd = X.toCode({ n: '', b: 'layout:nordic', p: { 0: { f: '#1f6f6b' } }, o: [['star5', 500, 333, 300, 0, '#ffffff', { note: 'hello' }]] })
  assert.equal(X.postState({ ...base, code: odd, signedIn: false }), 'bad_design', 'before the account')
  assert.equal(X.postState({ ...base, code: X.toCode({ n: '', b: 'layout:nordic', p: {}, o: Array(61).fill(['disc', 1, 1, 1, 0, '#ffffff']) }) }), 'too_big', 'over 60 layers')
  assert.equal(X.postState({ ...base, signedIn: false, username: null }), 'signed_out')
  assert.equal(X.postState({ ...base, username: null }), 'needs_username')
  assert.equal(X.postState({ ...base, hidden: true }), 'profile_hidden')
  assert.equal(X.postState({ ...base, canPost: false }), 'already_posted')
  assert.equal(X.postState({ ...base, canPost: null }), 'ready', 'not known yet: the sheet shows it’s checking')
})

test('a posted code has no name, motto or nation facts, and no uploaded picture', () => {
  const d = nordic({ name: 'Free Kingdom of Teal', motto: 'Unity, Gold', nation: { capital: 'Port Town', anthem: 'Hymn' },
    overlays: [ov('star5'), ov('image', { src: 'data:image/png;base64,AA' })] })
  const code = X.exploreCode(d, encode)
  const j = json(code)
  assert.equal(j.n, '')
  assert.ok(!('m' in j) && !('f' in j), JSON.stringify(j))
  assert.deepEqual(j.o.map(o => o[0]), ['star5'])
  assert.ok(!/Kingdom|Unity|Port|Hymn/.test(Buffer.from(code, 'base64').toString()))
  const back = decodeDesign(code)
  assert.equal(back.base, 'layout:nordic')
  assert.equal(back.motto, undefined)
  assert.equal(back.nation, undefined)
  assert.equal(X.exploreCode(nordic({ overlays: Array.from({ length: 60 }, () => ov('arms', { arms: 'ad', color: '', edits: { hidden: Array.from({ length: 30 }, (_, i) => `part-${i}`) } })) }), encode), null, 'over 8000 characters')
  assert.equal(X.exploreCode(d, () => 'not a code!'), null)
})

test('codes read back are stripped again, whatever the server sent', () => {
  const clean = X.exploreCode(nordic(), encode)
  assert.equal(X.stripCode(clean), clean, 'a clean code is left exactly as it is')
  const dirty = encodeDesign(nordic({ name: 'Secret name', motto: 'Secret motto', nation: { capital: 'Secret city' } }))
  const stripped = X.stripCode(dirty)
  assert.notEqual(stripped, dirty)
  assert.deepEqual(json(stripped), { ...json(clean) })
  const extra = X.toCode({ n: '', b: 'layout:disc', p: { 0: { f: '#000000' } }, o: [], z: 'a newer key' })
  assert.ok(!('z' in json(X.stripCode(extra))))
  // A cross's bars are part of the flag: they stay.
  const bars = X.exploreCode(nordic({ bars: { w: 0.25, x: 0.4 } }), encode)
  assert.deepEqual(json(bars).g, { w: 0.25, x: 0.4 })
  assert.equal(X.stripCode(bars), bars)
  assert.deepEqual(json(X.stripCode(encodeDesign(nordic({ name: 'Named', bars: { w: 0.25 } })))).g, { w: 0.25 })
  for (const junk of ['', 'not a code!', 'aGVsbG8', X.toCode({ n: '' }), X.toCode([1, 2]), 'A'.repeat(8001)]) assert.equal(X.stripCode(junk), null, junk.slice(0, 20))
})

// ── What a posted code may hold ─────────────────────────────────────────────
// designProblem is the database's check (private.explore_design_problem),
// rule for rule. When Flag Studio learns something new (a symbol, a layout,
// a layer option) these tests fail until both checks know it: add it to
// src/account/explore.ts and the migration, record the database's answers
// again (scripts/explore-corpus.mjs), and tell Sean to run
// supabase/explore-setup.sql again.

const json64 = j => C.codeOf(JSON.stringify(j))

test('every flag Flag Studio makes can be posted (the encoder’s codes pass the check)', async () => {
  const good = await C.goodDesigns(ROOT)
  assert.ok(good.length > 2000, `${good.length} flags`)
  const kinds = new Set()
  for (const { label, design } of good) {
    const code = X.exploreCode(design, encode)
    assert.ok(code, `${label}: no Explore code`)
    assert.equal(X.designProblem(code), null, `${label}: ${Buffer.from(code, 'base64url').toString().slice(0, 300)}`)
    for (const o of json(code).o) kinds.add(o[0])
  }
  // Every kind of layer a code can hold was in there.
  for (const k of [...S.SYMBOLS.map(s => s.kind), 'emblem', 'arms', 'pattern', 'piece', 'canton']) assert.ok(kinds.has(k), k)
  for (const { label, design } of await C.untouchedDesigns(ROOT)) assert.equal(X.designProblem(X.exploreCode(design, encode)), 'untouched', label)
})

test('codes made by hand to hide words or break the check are all refused', () => {
  const attacks = C.attacks()
  assert.ok(attacks.length > 300, `${attacks.length} codes`)
  for (const { label, code } of attacks) assert.notEqual(X.designProblem(code), null, `${label}: ${Buffer.from(code, 'base64url').toString().slice(0, 200)}`)
  // What each is called, for the main kinds.
  const sample = C.SAMPLE()
  assert.equal(X.designProblem(json64(sample)), null, 'the sample itself: one of every kind of layer')
  assert.equal(X.designProblem(json64({ ...sample, n: 'Free Kingdom' })), 'words')
  assert.equal(X.designProblem(json64({ ...sample, m: 'Unity' })), 'words')
  assert.equal(X.designProblem(json64({ ...sample, b: 'layout:hello-world' })), 'base')
  assert.equal(X.designProblem(json64({ ...sample, o: [['image', 500, 333, 300, 0, '']] })), 'picture')
  assert.equal(X.designProblem(json64({ ...sample, o: Array(61).fill(['disc', 1, 1, 1, 0, '#ffffff']) })), 'too_big')
  assert.equal(X.designProblem('A'.repeat(8001)), 'too_big')
  assert.equal(X.designProblem(json64({ n: '', b: 'real:jp', p: {}, o: [] })), 'untouched')
  assert.equal(X.designProblem(json64({ ...sample, o: [['star5', 500, 333, 300, 0, '#ffffff', { note: 'hello' }]] })), 'format', 'an unknown option')
  assert.equal(X.designProblem(json64({ ...sample, o: [['star5', 500, 333, 300, 0, 'hello']] })), 'format', 'a colour that isn’t one')
  assert.equal(X.designProblem(json64({ ...sample, o: [['star5', 500, 333, 300, 0, 'hello there']] })), 'words', 'a space')
  assert.equal(X.designProblem(C.codeOf(JSON.stringify(sample).replace('"n":""', '"n":"hello","n":""'))), 'format', 'a key twice: JSON.parse keeps the last, the code keeps both')
  assert.equal(X.designProblem(C.codeOf(JSON.stringify(sample).replace('"r":1.5', '"r":15e-1'))), 'format', 'an exponent')
  assert.equal(X.designProblem(undefined), 'format')
  // The client never sends what the database would refuse.
  X.forgetExploreMissing()
  const c = fakeClient({ post_flag: ok(1) })
  return X.supabaseExplore(c).post(json64({ ...sample, o: [['star5', 500, 333, 300, 0, '#ffffff', { note: 'hello' }]] })).then(
    () => assert.fail('posted'), e => { assert.equal(e.kind, 'bad_design'); assert.equal(c.calls.length, 0) })
})

test('the app’s check gives the database’s answers, code for code (scripts/explore-fixtures.json)', () => {
  const F = JSON.parse(read('scripts/explore-fixtures.json'))
  const attacks = C.attacks()
  const again = 'attacks() changed: record the database’s answers again (see scripts/explore-corpus.mjs)'
  assert.deepEqual(attacks.map(a => a.label), F.attacks.map(a => a[0]), again)
  for (const [i, { label, code }] of attacks.entries()) {
    const [, fingerprint, said] = F.attacks[i]
    assert.equal(C.fingerprint(code), fingerprint, `${label}: ${again}`)
    assert.notEqual(said, null, `${label}: the database took it`)
    assert.equal(X.designProblem(code), said, label)
  }
  assert.ok(F.codes.length >= 100)
  for (const [label, code, said] of F.codes) assert.equal(X.designProblem(code), said, label)
  assert.ok(F.codes.some(([, , said]) => said === null) && F.codes.some(([, , said]) => said === 'untouched'))
})

test('the check’s lists are Flag Studio’s own, the same in the app and in the SQL', async () => {
  const { PATTERNS } = await src('utils/starPatterns.ts')
  const sql = read(SQL)
  const ts = read('src/account/explore.ts')
  const sorted = a => [...a].sort()
  // Symbols, layouts, star patterns and bars.
  assert.deepEqual(sorted(X.SYMBOL_KINDS), sorted(S.SYMBOLS.map(s => s.kind)), 'a new symbol goes in SYMBOL_KINDS and the SQL')
  const sqlKinds = sql.match(/kind = any \(array\[([\s\S]*?)\]\)/)[1].match(/'([a-z0-9]+)'/g).map(k => k.slice(1, -1))
  assert.deepEqual(sqlKinds, X.SYMBOL_KINDS)
  assert.deepEqual(sorted(X.LAYOUT_IDS), sorted(S.LAYOUTS.map(l => l.id)), 'a new layout goes in LAYOUT_IDS and the SQL')
  assert.deepEqual(sql.match(/\^layout:\(([a-z|-]+)\)\$/)[1].split('|'), X.LAYOUT_IDS)
  assert.deepEqual(X.PATTERN_COUNTS, Object.fromEntries(PATTERNS.map(p => [p.kind, [p.min, p.max]])))
  assert.deepEqual(Object.fromEntries([...sql.matchAll(/\('(ring|rows|arc|line|cross)', (\d+), (\d+)\)/g)].map(m => [m[1], [+m[2], +m[3]]])), X.PATTERN_COUNTS)
  assert.deepEqual(X.BAR_LIMITS, Object.fromEntries(Object.entries(S.BAR_LAYOUTS).map(([k, v]) => [`layout:${k}`, [v.min, v.max]])))
  assert.deepEqual(Object.fromEntries([...sql.matchAll(/\('(layout:[a-z]+)', ([\d.]+), ([\d.]+)\)/g)].map(m => [m[1], [+m[2], +m[3]]])), X.BAR_LIMITS)
  // The same patterns on both sides, and the limits Flag Studio keeps to.
  for (const re of ['^#[0-9a-fA-F]{6}$', '^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$', '^[a-z0-9]+(-[a-z0-9]+)*$', '^(flag|real):[a-z]{2,3}(-[a-z0-9]{1,8})?$',
    '^flag:(cf-[0-9a-f]{16}|(wm|ct)-[0-9a-f]{12})$', '^(ring|rows|arc|line|cross)\\.([1-9][0-9]?)\\.[4-7](\\.g)?$', '^[a-z]{2,3}(-[a-z]{1,6})?$', '^[a-z]{2}$',
    '^-?(0|[1-9][0-9]{0,5})(\\.[0-9]{1,4})?$', '^[0-9]{1,5}$', '[^!-~]', '"[^"]*"', '-?[0-9][-+.0-9eE]*']) {
    assert.ok(sql.includes(`'${re}'`), `SQL: ${re}`)
    assert.ok(ts.includes(`/${re}/`), `explore.ts: ${re}`)
  }
  for (const [what, args] of [['stretch', `${S.STRETCH_MIN}, ${S.STRETCH_MAX}, false`], ['outline', `0, ${S.OUTLINE_MAX}, false`],
    ['upright', `${S.CROSS_X_MIN}, ${S.CROSS_X_MAX}, false`], ['ratio', '0.5, 3, false']]) {
    assert.ok(sql.includes(`, ${args})`), `SQL: ${what}`)
    assert.ok(ts.includes(`, ${args})`), `explore.ts: ${what}`)
  }
  assert.match(read('src/utils/flagStudio.ts'), new RegExp(`\\(json\\.o as unknown\\[\\]\\)\\.slice\\(0, ${X.MAX_LAYERS}\\)`), 'a code holds as many layers as decodeDesign reads')
  assert.match(sql, new RegExp(`jsonb_array_length\\(coalesce\\(j -> 'o', '\\[\\]'::jsonb\\)\\) > ${X.MAX_LAYERS} then\\s+return 'too_big';`))
  // Every base the app makes passes: layouts, stripes, every country (with and without official artwork) and the Codex's.
  const { FLAGS } = await src('data/flags.ts')
  for (const b of ['stripes', ...S.LAYOUTS.map(l => `layout:${l.id}`), ...FLAGS.map(f => countryBase(f.code)), 'flag:gb-eng', 'flag:sh-ac', 'flag:cf-87fa2862f2628e1a', 'flag:wm-0123456789ab', 'flag:ct-0123456789ab'])
    assert.ok(X.isBase(b), b)
  for (const b of ['layout:hello', 'flag:hello-world-x', 'real:FR', 'flag:cf-0123456789abcdef0', 'stripes2', 'flag:', 'https://example.com/flag.svg']) assert.equal(X.isBase(b), false, b)
  // A canton or a piece comes from a flag, never a layout.
  assert.equal(X.isFlagBase('layout:nordic'), false)
  assert.equal(X.isFlagBase('stripes'), false)
})

// ── Reading the server's rows ───────────────────────────────────────────────

const CODE = X.exploreCode(nordic(), encode)
const row = (over = {}) => ({ id: 7, design: CODE, username: 'map_lover', picture: { kind: 'flag', code: 'JP' }, badge: 'Founding player',
  likes: 12, created_at: '2026-11-29T15:00:00+00:00', liked: true, mine: false, public_profile: true, ...over })

test('a flag from explore(): every field checked', () => {
  assert.deepEqual(X.asPost(row()), { id: 7, design: CODE, username: 'map_lover', picture: { kind: 'flag', code: 'JP' }, badge: 'Founding player',
    likes: 12, createdAt: '2026-11-29T15:00:00+00:00', liked: true, mine: false, publicProfile: true })
  assert.equal(X.asPost(row({ id: '42' })).id, 42, 'a bigint sent as a string')
  for (const bad of [{ id: 0 }, { id: -1 }, { id: 1.5 }, { id: 'x' }, { design: 'not a code!' }, { design: null }, { username: 'a b' }, { username: 'x' },
    { username: null }, { created_at: 'yesterday' }]) assert.equal(X.asPost(row(bad)), null, JSON.stringify(bad))
  assert.equal(X.asPost(null), null)
  assert.equal(X.asPost([row()]), null)
  const quiet = X.asPost(row({ public_profile: false }))
  assert.equal(quiet.picture, null, 'a private author’s picture never shows')
  assert.equal(quiet.badge, null, '… nor their badge')
  assert.equal(quiet.publicProfile, false)
  assert.equal(X.asPost(row({ likes: -3 })).likes, 0)
  assert.equal(X.asPost(row({ likes: 'many' })).likes, 0)
  assert.equal(X.asPost(row({ liked: 'yes', mine: 1 })).liked, false)
  assert.equal(X.asPost(row({ picture: { kind: 'flag', code: 'ZZ' } })).picture, null, 'a picture that isn’t a real flag')
  assert.equal(json(X.asPost(row({ design: encodeDesign(nordic({ name: 'Leaked name' })) })).design).n, '', 'a code with a name is stripped')
})

test('my_explore(): my flags, newest first, and whether I can post', () => {
  const m = X.asMine({ week: '2026-11-23', can_post: false, next_post_at: '2026-11-30T05:00:00+00:00', posts: [
    { id: 3, design: CODE, week: '2026-11-16', created_at: '2026-11-17T10:00:00+00:00', likes: 4, hidden: false, removed: true },
    { id: 9, design: CODE, week: '2026-11-23', created_at: '2026-11-24T10:00:00+00:00', likes: 1, hidden: true, removed: false },
    { id: 'junk' },
  ] })
  assert.equal(m.canPost, false)
  assert.equal(m.nextPostAt, '2026-11-30T05:00:00+00:00')
  assert.deepEqual(m.posts.map(p => [p.id, p.hidden, p.removed]), [[9, true, false], [3, false, true]])
  assert.equal(X.thisWeeksPost(m).id, 9)
  const none = X.asMine(null, Date.parse('2026-11-29T12:00:00Z'))
  assert.deepEqual(none, { week: '2026-11-23', canPost: true, nextPostAt: null, posts: [] })
  const guessed = X.asMine({ week: '2026-11-23', posts: [{ id: 9, design: CODE, week: '2026-11-23', created_at: '2026-11-24T10:00:00Z', likes: 0 }] })
  assert.equal(guessed.canPost, false, 'without can_post, a flag this week means no')
})

test('the owner’s reported list', () => {
  const r = X.asReported({ id: 5, design: CODE, username: null, likes: 2, reports: 4, new_reports: 1, hidden: true, reviewed: true, created_at: '2026-11-24T10:00:00Z' })
  assert.deepEqual(r, { id: 5, design: CODE, username: null, likes: 2, reports: 4, newReports: 1, hidden: true, reviewed: true, createdAt: '2026-11-24T10:00:00Z' })
  assert.equal(X.asReported({ id: 5, design: 'bad!', created_at: '2026-11-24T10:00:00Z' }), null)
  assert.equal(X.isAdminName('Sean'), true)
  assert.equal(X.isAdminName('sean_2'), false)
  assert.equal(X.isAdminName(null), false)
})

// ── The calls, against a fake Supabase ──────────────────────────────────────

function fakeClient(answers = {}) {
  const calls = []
  return {
    calls,
    rpc(fn, args) {
      calls.push([fn, args])
      const a = answers[fn]
      const out = typeof a === 'function' ? a(args) : a ?? { data: null, error: null, status: 200 }
      return Promise.resolve(out)
    },
  }
}
const ok = data => ({ data, error: null, status: 200 })
const refuse = (message, details = null, code = 'P0001', status = 400) => ({ data: null, error: { code, message, details, hint: null }, status })

test('the calls send what the database expects and read what it returns', async () => {
  X.forgetExploreMissing()
  const c = fakeClient({
    explore: ok([row(), row({ id: 8, username: 'flag_fan' }), { junk: true }]),
    post_flag: ok(31),
    like_flag: ok(13),
    report_flag: ok('reported'),
    remove_flag: ok('removed'),
    my_explore: ok({ week: '2026-11-23', can_post: true, next_post_at: '2026-11-30T05:00:00+00:00', posts: [] }),
    moderate_flag: ok(true),
    explore_reported: ok([{ id: 5, design: CODE, username: 'flag_fan', likes: 2, reports: 3, new_reports: 3, hidden: true, reviewed: false, created_at: '2026-11-24T10:00:00Z' }]),
  })
  const b = X.supabaseExplore(c)
  assert.deepEqual((await b.list('week', 2)).map(p => p.id), [7, 8])
  assert.equal(await b.post(encodeDesign(nordic({ name: 'Hidden name' }))), 31)
  assert.equal(await b.like(7, true), 13)
  await b.report(7)
  await b.remove(31)
  assert.equal((await b.mine()).canPost, true)
  assert.equal(await b.moderate(5, true), true)
  assert.equal((await b.reported())[0].newReports, 3)
  assert.deepEqual(c.calls.map(x => x[0]), ['explore', 'post_flag', 'like_flag', 'report_flag', 'remove_flag', 'my_explore', 'moderate_flag', 'explore_reported'])
  assert.deepEqual(c.calls[0][1], { sort: 'week', page: 2 })
  assert.equal(json(c.calls[1][1].design).n, '', 'the name never leaves the device')
  assert.deepEqual(c.calls[2][1], { post_id: 7, liked: true })
  assert.deepEqual(c.calls[6][1], { post_id: 5, hide: true })
  await assert.rejects(b.list('best', 0), e => e.kind === 'error')
  await assert.rejects(b.like(0, true), e => e.kind === 'not_found')
  assert.equal(c.calls.length, 8, 'nothing malformed is sent')
  assert.deepEqual((await X.supabaseExplore(fakeClient({ explore: ok(null) })).list('new', 0)), [])
})

test('the database’s refusals read as plain words', async () => {
  const at = '2026-11-30T05:00:00Z'
  const cases = [
    [refuse('already_posted_this_week', at), 'already_posted'],
    [refuse('needs_username'), 'needs_username'],
    [refuse('bad_design: untouched'), 'untouched'],
    [refuse('bad_design: picture'), 'upload'],
    [refuse('bad_design: too_big'), 'too_big'],
    [refuse('bad_design: words'), 'bad_design'],
    [refuse('bad_design: format'), 'bad_design'],
    [refuse('bad_design: base'), 'bad_design'],
    [refuse('bad_design: constructor'), 'bad_design'],
    [refuse('duplicate_design'), 'duplicate'],
    [refuse('profile_hidden'), 'profile_hidden'],
    [refuse('post_not_found'), 'not_found'],
    [refuse('own_post'), 'own_post'],
    [refuse('rate_limited: likes'), 'rate_limited'],
    [refuse('not_admin', null, '42501', 403), 'not_admin'],
    [refuse('Not signed in', null, '42501', 403), 'signed_out'],
    [refuse('permission denied for function like_flag', null, '42501', 401), 'signed_out'],
    [{ data: null, error: { message: 'TypeError: Failed to fetch' }, status: 0 }, 'offline'],
    [refuse('boom', null, 'XX000', 500), 'offline'],
    [refuse('something else'), 'error'],
  ]
  for (const [res, kind] of cases) {
    X.forgetExploreMissing()
    const e = await X.supabaseExplore(fakeClient({ post_flag: res })).post(CODE).catch(x => x)
    assert.ok(e instanceof X.ExploreError, res.error?.message)
    assert.equal(e.kind, kind, res.error?.message)
    assert.equal(e.message, X.EXPLORE_MESSAGE[kind])
  }
  const e = X.exploreError({ code: 'P0001', message: 'already_posted_this_week', details: at }, 400)
  assert.equal(e.nextPostAt, at)
  assert.equal(X.nextPostText(e.nextPostAt), 'Next one on Monday, 30 Nov.')
  assert.equal(await X.supabaseExplore({ rpc: () => Promise.reject(new TypeError('Failed to fetch')) }).list('new', 0).catch(x => x.kind), 'offline')
  // Every refusal the SQL can raise has words here.
  const raised = [...read('supabase/migrations/20261129100000_explore.sql').matchAll(/raise exception '([a-z_]+)(?:: %)?'/g)].map(m => m[1]).filter(r => r !== 'bad_sort')
  assert.ok(raised.length >= 8, raised.join())
  for (const r of raised) assert.notEqual(X.exploreError({ code: 'P0001', message: r === 'bad_design' ? 'bad_design: words' : r }, 400).kind, 'error', r)
})

test('before the SQL is run: example flags, and no more calls this page load', async () => {
  X.forgetExploreMissing()
  assert.equal(X.isMissing({ code: 'PGRST202', message: 'Could not find the function public.explore' }, 404), true)
  assert.equal(X.isMissing({ code: '42883', message: 'function public.explore(text, integer) does not exist' }, 404), true)
  assert.equal(X.isMissing(null, 404), true, 'a bare 404')
  assert.equal(X.isMissing({ code: 'P0001', message: 'post_not_found' }, 400), false)
  const c = fakeClient({ explore: refuse('Could not find the function public.explore(page, sort) in the schema cache', null, 'PGRST202', 404) })
  const b = X.supabaseExplore(c)
  await assert.rejects(b.list('week', 0), e => e.kind === 'unavailable' && e.message === 'Explore isn’t open yet.')
  assert.equal(X.exploreMissing(), true)
  await assert.rejects(X.supabaseExplore(c).mine(), e => e.kind === 'unavailable', 'remembered for the page load')
  assert.equal(c.calls.length, 1, 'no more requests once known missing')
  X.forgetExploreMissing()
  for (const f of ['src/account/explore.ts', 'src/components/ExploreScreen.tsx', 'src/components/ExplorePost.tsx', 'src/components/ExploreParts.tsx']) {
    const code = read(f).replace(/\/\/.*$/gm, '')
    assert.ok(!/localStorage|indexedDB/.test(code), `${f}: no new storage keys (Explore lives on the server)`)
    // The one exception: explore.ts notes in this tab that the SQL was missing.
    const session = [...code.matchAll(/sessionStorage\b(\.\w+\((\w+))?/g)].map(m => m[2] ?? '?')
    assert.ok(session.every(k => k === 'MISSING_KEY') && (session.length === 0 || f === 'src/account/explore.ts'), `${f}: only the "SQL missing" note goes in sessionStorage`)
  }
})

// A stand-in for the browser's sessionStorage (Node has none).
function fakeSession() {
  const m = new Map()
  globalThis.sessionStorage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }
  return m
}

test('before the SQL is run: calls made together cost one failed request', async () => {
  X.forgetExploreMissing()
  let answer
  const c = fakeClient({ explore: () => new Promise(r => { answer = r }) })
  const b = X.supabaseExplore(c)
  const all = [b.list('week', 0), b.list('all', 0), b.mine(), X.supabaseExplore(c).like(7, true)].map(p => p.catch(e => e.kind))
  await new Promise(r => setTimeout(r, 0))
  assert.equal(c.calls.length, 1, 'the others wait for the first answer')
  answer(refuse('Could not find the function public.explore', null, 'PGRST202', 404))
  assert.deepEqual(await Promise.all(all), ['unavailable', 'unavailable', 'unavailable', 'unavailable'])
  assert.equal(c.calls.length, 1)
  // When the first answer is a dropped connection, the next call asks for itself.
  X.forgetExploreMissing()
  let n = 0
  const d = fakeClient({ explore: () => (n++ ? ok([]) : { data: null, error: { message: 'TypeError: Failed to fetch' }, status: 0 }) })
  const both = await Promise.all([X.supabaseExplore(d).list('week', 0).catch(e => e.kind), X.supabaseExplore(d).list('all', 0)])
  assert.deepEqual(both, ['offline', []])
  assert.equal(d.calls.length, 2)
  X.forgetExploreMissing()
})

test('before the SQL is run: the tab remembers for a few minutes, then asks once more', async () => {
  const store = fakeSession()
  try {
    X.forgetExploreMissing()
    const missingSql = fakeClient({ explore: refuse('Could not find the function', null, 'PGRST202', 404), my_explore: refuse('Could not find the function', null, 'PGRST202', 404) })
    await assert.rejects(X.supabaseExplore(missingSql).list('week', 0), e => e.kind === 'unavailable')
    assert.equal(store.size, 1, 'noted in this tab')
    // A new page load in the same tab: the examples at once, no request.
    X.forgetExploreMissing()
    assert.equal(X.exploreMissing(), true)
    await assert.rejects(X.supabaseExplore(missingSql).mine(), e => e.kind === 'unavailable')
    assert.equal(missingSql.calls.length, 1)
    // Once the note is RECHECK_MS old, the next page load asks again: the SQL is there now.
    const [key] = store.keys()
    store.set(key, String(Date.now() - X.RECHECK_MS - 1))
    X.forgetExploreMissing()
    assert.equal(X.exploreMissing(), false)
    const sqlRun = fakeClient({ explore: ok([row()]) })
    assert.deepEqual((await X.supabaseExplore(sqlRun).list('week', 0)).map(p => p.id), [7])
    assert.equal(store.size, 0, 'a call that went through clears the note')
    assert.equal(X.exploreMissing(), false)
    // A note from the future (a clock change) doesn't count.
    store.set(key, String(Date.now() + 60_000))
    X.forgetExploreMissing()
    assert.equal(X.exploreMissing(), false)
  } finally {
    delete globalThis.sessionStorage
    X.forgetExploreMissing()
  }
})

test('the example flags are real share codes, clearly labelled, and could be posted', () => {
  assert.ok(X.EXAMPLE_FLAGS.length >= 6)
  for (const x of X.EXAMPLE_FLAGS) {
    const d = decodeDesign(x.code)
    assert.ok(d, x.label)
    assert.ok(/^(layout:|stripes$)/.test(d.base), `${x.label}: draws without a download`)
    assert.equal(json(x.code).n, '')
    assert.ok(d.overlays.length >= 1, `${x.label}: its symbol decoded`)
    assert.equal(X.isUntouched(d), false, x.label)
    assert.equal(X.stripCode(x.code), x.code)
    assert.equal(X.designProblem(x.code), null, x.label)
  }
  const screen = read('src/components/ExploreScreen.tsx')
  assert.match(screen, /Example flags: Explore opens soon/)
  assert.match(screen, /not real posts/)
})

// ── Where Explore sits in the app ───────────────────────────────────────────

test('Explore is a tool next to Flag Studio (not a game), so the game count stays 59; hidden while the Vault is off', () => {
  const ids = REGISTRY.map(e => e.id)
  const e = EXPLORE_ENTRY
  assert.equal(e.id, 'explore')
  assert.equal(e.title, 'Explore flags')
  assert.equal(e.subtitle, 'Flags made by players')
  assert.equal(e.group, REGISTRY.find(x => x.id === 'flagstudio').group)
  assert.ok(e.tool && e.tab === 'play' && !e.sandbox && !e.featured)
  assert.ok(!GAMES.includes(e))
  assert.equal(GAME_COUNT, 59)
  if (VAULT_ENABLED) {
    assert.equal(ids[ids.indexOf('flagidentifier') + 1], 'explore')
    assert.ok(REGISTRY.includes(e) && TOOLS.includes(e))
  } else {
    // Hidden (src/features.ts): on no shelf, in no search, no ?play=explore, no /play/explore/ page.
    assert.ok(!ids.includes('explore') && !TOOLS.includes(e))
    assert.equal(currentId('explore'), null, '?play=explore opens Today')
  }
  assert.match(read('src/ui/registry.ts'), /\.\.\.\(VAULT_ENABLED \? \[EXPLORE_ENTRY\] : \[\]\)/)
  const app = read('src/App.tsx')
  assert.match(app, /\{VAULT_ENABLED && screen === "explore"/)
  assert.match(app, /onExplore=\{VAULT_ENABLED \? id =>/)
  assert.match(app, /lazy\(\(\) => import\("\.\/components\/ExploreScreen"\)\)/, 'its own chunk')
  assert.match(read('src/components/icons.tsx'), /explore: Compass/)
  assert.match(read('src/components/GamePoster.tsx'), /case "explore":/)
  assert.match(read('scripts/prerender.mjs'), /\n  explore: '/)
})

test('Flag Studio: Post to Explore sits under Make it public, after Save and Share and before the nation card, and My flags links to Explore and the profile', () => {
  const s = read('src/components/FlagStudioScreen.tsx')
  const save = s.indexOf('<h2 id="fs-sec-save" className="fs-h">{t("Save")}</h2>')
  const share = s.indexOf('<h2 id="fs-sec-share" className="fs-h">{t("Download & share")}</h2>')
  const pub = s.indexOf('<h2 id="fs-sec-public" className="fs-h">{t("Make it public")}</h2>')
  const post = s.indexOf('<Compass size={16} /> {t("Post to Explore…")}</button>')
  const card = s.indexOf('<h3 className="fs-h3">{t("Nation card")}</h3>')
  assert.ok(save > 0 && save < share && share < pub && pub < post && post < card, 'Save, then Download & share, then Make it public with Post to Explore, then the nation card')
  assert.match(s, /lazy\(\(\) => import\("\.\/ExplorePost"\)\)/, 'the post sheet loads only when asked for')
  assert.match(s, /Explore flags other players made/)
  assert.match(s, /aria-label=\{t\("Show \{name\} on my profile", \{ name: d\.name \|\| t\("Untitled"\) \}\)\}/)
  assert.match(s, /saveProfile\(\{ designs:/, 'the same Published flags list Edit profile uses')
  const sheet = read('src/components/ExplorePost.tsx')
  for (const words of ['This posts your flag to Explore for everyone to see, under your username', 'You can post one flag a week.',
    'Only the flag is posted; its name and motto stay private.', 'Post this flag', 'Sign in to post', 'Pick a username first',
    'You’ve posted this week’s flag', 'Flags with your own pictures can’t go on Explore', 'Make it your own first', 'This flag can’t be posted'])
    assert.ok(sheet.includes(words), words)
})

// ── The SQL and the policies ────────────────────────────────────────────────

const SQL = 'supabase/migrations/20261129100000_explore.sql'
const code = () => read(SQL).replace(/--.*$/gm, '')

test('supabase/explore-setup.sql is the explore migration, unchanged, plus a check', () => {
  const setup = read('supabase/explore-setup.sql')
  assert.ok(setup.includes(read(SQL).trim()), 'paste the migration into explore-setup.sql again')
  assert.match(setup, /' of 8 ready'/)
  assert.match(setup, /--   6 \| moderation +\| your profile "sean" can moderate/)
  assert.match(setup, /--   7 \| posted flags +\| every layer checked/)
  assert.match(setup, /to_regprocedure\('private\.explore_layer\(jsonb\)'\)/, 'row 7 says the strict check is in')
  assert.match(read(SQL), /to_regclass\('public\.profiles'\) is null/, 'says to run the profiles setup first')
})

test('explore SQL: row level security on, no table access, definer functions in private with thin wrappers', () => {
  const m = code()
  for (const t of ['explore_posts', 'explore_likes', 'explore_reports']) {
    assert.match(m, new RegExp(`alter table public\\.${t} enable row level security;`))
    assert.match(m, new RegExp(`revoke all on table public\\.${t} from public, anon, authenticated;`))
    assert.ok(!new RegExp(`grant [^;]* on table public\\.${t}`).test(m), `nobody reads or writes ${t} through the API`)
    const body = m.match(new RegExp(`create table if not exists public\\.${t} \\(([\\s\\S]*?)\\n\\);`))[1]
    assert.match(body, /user_id +uuid not null references auth\.users \(id\) on delete cascade/, `${t}: deleting an account deletes its rows`)
  }
  assert.match(m, /pg_get_serial_sequence\('public\.explore_posts', 'id'\)/, 'the id sequence is closed too')
  assert.match(m, /constraint explore_posts_one_a_week unique \(user_id, week\)/, 'one flag a week')

  const fns = [...m.matchAll(/create or replace function (\w+)\.(\w+)\(([^)]*)\)\s*returns ([\s\S]*?)\nas \$\$/g)]
  const priv = fns.filter(f => f[1] === 'private'), pub = fns.filter(f => f[1] === 'public')
  const API = ['explore', 'explore_reported', 'like_flag', 'moderate_flag', 'my_explore', 'post_flag', 'remove_flag', 'report_flag']
  assert.deepEqual(pub.map(f => f[2]).sort(), API)
  for (const f of priv) {
    assert.match(f[4], /security definer/, `private.${f[2]} is security definer`)
    assert.match(f[4], /set search_path = ''/, `private.${f[2]} has a fixed, empty search_path`)
  }
  for (const f of pub) {
    const name = f[2]
    assert.match(f[4], /security invoker/, `public.${name} is a plain wrapper`)
    assert.match(f[4], /set search_path = ''/)
    assert.match(m, new RegExp(`function public\\.${name}\\([^)]*\\)[\\s\\S]*?as \\$\\$\\s*select (\\* from )?private\\.${name}\\(`), `public.${name} calls private.${name}`)
    assert.ok(priv.some(p => p[2] === name), `private.${name} exists`)
    assert.match(m, new RegExp(`revoke all on function public\\.${name}\\([^)]*\\) from public, anon, authenticated;`))
    const visitors = name === 'explore'
    assert.equal(new RegExp(`grant execute on function public\\.${name}\\([^)]*\\) to anon, authenticated;`).test(m), visitors, `${name}: ${visitors ? 'visitors can browse' : 'signed in only'}`)
    assert.match(m, new RegExp(`grant execute on function (public|private)\\.${name}\\([^)]*\\) to ${visitors ? 'anon, ' : ''}authenticated;`))
  }
  const CHECKS = ['explore_colour', 'explore_number', 'explore_flag', 'explore_base', 'explore_ids', 'explore_colours', 'explore_pattern', 'explore_options',
    'explore_layer', 'explore_stripes', 'explore_bars', 'explore_keys_once', 'explore_design_problem']
  for (const helper of ['explore_week', 'explore_next_week', ...CHECKS, 'is_explore_admin', 'explore_visible', 'explore_posts_before_write', 'explore_likes_count', 'explore_reports_count']) {
    assert.match(m, new RegExp(`revoke all on function private\\.${helper}\\([^)]*\\) from public, anon, authenticated;`))
    assert.ok(!new RegExp(`grant execute on function private\\.${helper}`).test(m), `${helper} isn't callable from the app`)
  }
  for (const f of pub.filter(f => /returns table/.test(f[4]))) {
    const cols = f[4].match(/returns table \(([^)]*)\)/)[1]
    assert.ok(!/user_id|email|is_public|hidden_by_owner/.test(cols), `${f[2]} returns ${cols}`)
  }
})

test('explore SQL: the rules', () => {
  const m = code()
  assert.match(m, /date_trunc\('week', t at time zone 'America\/New_York'\)::date/, 'weeks are New York’s, Monday first')
  assert.equal(X.TIME_ZONE, 'America/New_York')
  assert.match(m, /raise exception 'already_posted_this_week' using errcode = 'P0001',\s+detail = /)
  assert.match(m, /if j \? 'm' or j \? 'f' or \(j \? 'n' and/, 'no motto, nation facts or name')
  // Its bases are a subset of what the app's decodeDesign reads (the check is stricter: known layouts, flag codes' shapes).
  assert.match(read('src/utils/flagStudio.ts'), /\/\^\(flag\|real\|layout\):\[a-z0-9-\]\{1,24\}\$\/\.test\(json\.b\) \|\| json\.b === "stripes"/)
  assert.match(m, /private\.explore_base\(j ->> 'b'\) is not true then\s+return 'base';/)
  assert.match(m, /char_length\(code\) > 8000/)
  assert.match(m, /jsonb_typeof\(e\) = 'array' and e -> 0 = '"image"'::jsonb\) then\s+return 'picture';/, 'uploaded pictures refused')
  assert.match(m, /return 'untouched';/)
  // A cross layout's bars ride in g (flagStudio.ts → encodeDesign): numbers only, and a change of their own.
  assert.match(m, /k not in \('n', 'b', 'p', 'o', 'r', 's', 'g'\)/, 'g is a key a flag can have')
  assert.match(m, /private\.explore_bars\(j ->> 'b', j -> 'g'\) is not true/, 'bars hold two numbers, within their layout’s limits')
  assert.match(m, /and not j \? 'g'\s+and jsonb_array_length/, 'bars made thicker are a change')
  assert.match(read('src/utils/flagStudio.ts'), /\? \{ g: cleanBars\(d\.bars, d\.base\) \}/, 'the app writes bars as g')
  assert.match(m, /where not p\.hidden and not p\.removed and not pr\.hidden_by_owner/, 'hidden and taken-down flags, and hidden profiles, stay off Explore')
  assert.match(m, /case when pr\.is_public then pr\.picture end, case when pr\.is_public then e\.badge end/, 'a private profile shows its username only')
  assert.match(m, /if target\.user_id = me then\s+raise exception 'own_post'/)
  assert.match(m, /\) >= 200 then\s+raise exception 'rate_limited: likes'/)
  assert.match(m, /\) >= 20 then\s+raise exception 'rate_limited: reports'/)
  assert.match(m, /\) >= 3\s+where p\.id = new\.post_id/, 'three reports hide a flag')
  assert.equal(X.REPORTS_TO_HIDE, 3)
  assert.equal(X.LIKES_A_DAY, 200)
  assert.equal(X.REPORTS_A_DAY, 20)
  assert.equal(X.PAGE_SIZE, 24)
  assert.match(m, /limit 24 offset first_row;/)
  assert.match(m, /p\.username_key = 'sean'/, 'the owner moderates')
  assert.equal(X.ADMIN_USERNAME, 'sean')
  assert.match(read('src/profile/words.ts'), /sean/, 'sean is reserved, so nobody else can claim it')
  assert.match(m, /update public\.explore_posts p set removed = true where p\.id = post and p\.user_id = me;/, 'a flag taken down keeps its row, so its week stays used')
})

test('supabase/explore-rls-check.sql runs in one transaction that is rolled back, and counts its checks', () => {
  const text = read('supabase/explore-rls-check.sql')
  const c = text.replace(/--.*$/gm, '').trim()
  assert.match(c, /^begin;/)
  assert.match(c, /rollback;$/)
  assert.ok(!/\bcommit\b/i.test(c))
  assert.match(c, /set local role authenticated/)
  assert.match(c, /set local role anon/)
  const numbers = new Set([...c.matchAll(/(?:refused\(|select )(\d+), '/g)].map(m => +m[1]))
  assert.ok(text.includes(`"${numbers.size} of ${numbers.size} checks passed"`), `the header should expect ${numbers.size} checks`)
  for (const must of ['already_posted_this_week', 'bad_design: untouched', 'bad_design: picture', 'bad_design: words', 'needs_username', 'own_post',
    'rate_limited: likes', 'rate_limited: reports', 'not_admin', 'delete_account\\(\\)', 'select 1 from public\\.explore_posts', "explore_week\\('2026-03-09",
    'A key written twice is refused', 'Words hidden inside a layer are refused', 'more is too big'])
    assert.match(c, new RegExp(must), must)
})

test('the privacy policy and terms say what Explore shows and keeps', () => {
  const privacy = read('public/privacy.html')
  assert.match(privacy, /<h2 id="explore">Explore<\/h2>/)
  for (const words of ['never its name, motto or nation facts', 'only your username shows', 'nobody, not even the flag’s author, can see who liked it',
    'We keep who reported which flag', 'Take down', 'Deleting your account deletes your flags, your likes and your reports'])
    assert.ok(privacy.includes(words), words)
  assert.ok(!privacy.includes('no followers, messages, comments or likes'), 'Explore has likes now')
  const terms = read('public/terms.html')
  assert.match(terms, /<h2>Explore<\/h2>/)
  assert.match(terms, /nothing hateful, offensive, sexual or threatening/)
})
