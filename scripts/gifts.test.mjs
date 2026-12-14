// Gift pulls: extra Flag Gacha pulls the owner gives a player, kept on the
// server. Which pull the button spends (the free daily pull first, then a
// gift pull), the lines Flag Gacha shows, reading the server's answers and
// its refusals, the calls against a fake Supabase (and the SQL not run yet,
// down to a missing column), where the owner's tool sits in Settings, and
// the SQL files and their owner check. (The SQL itself is tested against a
// real Postgres with supabase/gift-pulls-rls-check.sql; see its header.)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const G = await import(path.join(ROOT, 'src/account/gifts.ts'))

const SQL = 'supabase/migrations/20261130100000_gift_pulls.sql'
const SETUP = 'supabase/gift-pulls-setup.sql'
const CHECK = 'supabase/gift-pulls-rls-check.sql'
const code = () => read(SQL).replace(/--.*$/gm, '')

// ── Which pull, and what the screen says ────────────────────────────────────

test('the free pull of the day goes first, then a gift pull', () => {
  assert.equal(G.nextPull(1, 5), 'daily')
  assert.equal(G.nextPull(1, 0), 'daily')
  assert.equal(G.nextPull(1, null), 'daily', 'signed out: the daily pull as before')
  assert.equal(G.nextPull(0, 5), 'gift')
  assert.equal(G.nextPull(0, 1), 'gift')
  assert.equal(G.nextPull(0, 0), null)
  assert.equal(G.nextPull(0, null), null)
  assert.equal(G.nextPull(-1, 0), null)
  assert.equal(G.pullsLeft(1, 5), 6, '"Pull again (6)" counts both')
  assert.equal(G.pullsLeft(0, 5), 5)
  assert.equal(G.pullsLeft(1, null), 1)
  assert.equal(G.pullsLeft(0, null), 0)
})

test('sign-up bonus pulls come after the daily pull and before gift pulls', () => {
  assert.equal(G.nextPull(1, 5, 5), 'daily', 'the daily pull first: it can’t be saved for later')
  assert.equal(G.nextPull(0, 5, 5), 'bonus', 'then a bonus pull, kept on the device')
  assert.equal(G.nextPull(0, null, 2), 'bonus', 'signed out with bonus pulls left: still a bonus pull')
  assert.equal(G.nextPull(0, 5, 0), 'gift', 'then a gift pull, from the server')
  assert.equal(G.nextPull(0, 0, 0), null)
  assert.equal(G.pullsLeft(1, 3, 5), 9)
  assert.equal(G.pullsLeft(0, null, 4), 4)
  assert.equal(G.pullsText(1, 0, 5), '1 daily pull + 5 bonus pulls')
  assert.equal(G.pullsText(0, null, 1), '1 bonus pull')
  assert.equal(G.pullsText(0, 3, 4), '4 bonus pulls + 3 gift pulls')
  assert.equal(G.pullsText(1, 3, 4), '1 daily, 4 bonus and 3 gift pulls')
  assert.equal(G.pullsText(1, null, 0), '1 pull available', 'no bonus: as before')
})

// ── The owner's unlimited pulls ─────────────────────────────────────────────

const account = (username, over = {}) => ({ ready: true, signedIn: true, profile: { status: 'ready', mine: username == null ? null : { username } }, ...over })

test('the owner (the profile "sean", signed in) has unlimited pulls; nobody else does', () => {
  assert.equal(G.hasUnlimitedPulls(account('sean')), true)
  assert.equal(G.hasUnlimitedPulls(account('Sean')), true)
  for (const [why, view] of [
    ['signed out', account('sean', { signedIn: false })],
    ['the session is still being checked', account('sean', { ready: false })],
    ['no username yet', account(null)],
    ['another player', account('aburex')],
    ['a lookalike', account('sean_2')],
    ['a lookalike', account('seann')],
    ['no account at all', null],
    ['no account at all', undefined],
    ['no profile', { ready: true, signedIn: true }],
  ]) {
    assert.equal(G.hasUnlimitedPulls(view), false, why)
    assert.equal(G.isOwnerView(view), false, why)
  }
  assert.equal(G.isOwnerView(account('sean')), true)
  // The owner's pull comes first and spends nothing; the count never runs out.
  assert.equal(G.nextPull(0, 0, 0, true), 'unlimited')
  assert.equal(G.nextPull(1, 5, 5, true), 'unlimited', 'not the daily, bonus or gift pull')
  assert.equal(G.pullsLeft(0, 0, 0, true), Infinity)
  assert.equal(G.pullsText(0, 0, 0, true), 'Unlimited pulls')
  assert.equal(G.pullsText(1, 5, 5, true), 'Unlimited pulls')
})

test('everyone else pulls exactly as before', () => {
  for (const [daily, gifts, bonus] of [[1, null, 0], [0, null, 0], [1, 5, 0], [0, 5, 0], [0, 0, 0], [1, 0, 3], [0, 2, 3]]) {
    assert.equal(G.nextPull(daily, gifts, bonus, false), G.nextPull(daily, gifts, bonus), `${daily}/${gifts}/${bonus}`)
    assert.notEqual(G.nextPull(daily, gifts, bonus, false), 'unlimited')
    assert.equal(G.pullsLeft(daily, gifts, bonus, false), daily + (gifts ?? 0) + bonus)
    assert.notEqual(G.pullsText(daily, gifts, bonus, false), 'Unlimited pulls')
  }
  assert.equal(G.nextPull(0, 0, 0, false), null, 'out of pulls is still out of pulls')
  // The screen asks hasUnlimitedPulls about the signed-in account's own
  // profile (read from the server), and the owner's pull spends nothing.
  const s = read('src/components/FlagGachaScreen.tsx')
  assert.match(s, /const unlimited = hasUnlimitedPulls\(account\)/)
  assert.match(s, /if \(source === "unlimited"\) \{ reveal1\("none"\); return \}/)
  assert.match(s, /const again = unlimited \? t\("Pull again"\) : t\("Pull again \(\{n\}\)", \{ n: left \}\)/)
  assert.match(s, /pullsText\(save\.tokens, giftCount, bonus, unlimited\)/)
  assert.ok(!/isOwnerName/.test(s), 'one owner check, in src/account/gifts.ts')
})

test('the line under the pull button names both kinds, and reads as before without gifts', () => {
  assert.equal(G.pullsText(1, 5), '1 daily pull + 5 gift pulls')
  assert.equal(G.pullsText(1, 1), '1 daily pull + 1 gift pull')
  assert.equal(G.pullsText(0, 5), '5 gift pulls')
  assert.equal(G.pullsText(0, 1), '1 gift pull')
  assert.equal(G.pullsText(1, 0), '1 pull available')
  assert.equal(G.pullsText(1, null), '1 pull available')
  assert.equal(G.gaveText('aburex', 5, 5), 'Gave aburex 5 pulls. They now have 5.')
  assert.equal(G.gaveText('aburex', 1, 12), 'Gave aburex 1 pull. They now have 12.')
  assert.equal(G.notFoundText('aburex'), 'No player called aburex.')
  assert.equal(G.GIFT_MESSAGE.not_owner, 'Only the owner can do this')
  assert.equal(G.GIFT_MESSAGE.unavailable, 'Gift pulls aren’t set up yet: run supabase/gift-pulls-setup.sql')
})

test('Flag Gacha: a gift pull is taken on the server first, and the flag shows only once it is', () => {
  const s = read('src/components/FlagGachaScreen.tsx')
  const pull = s.slice(s.indexOf('const pull = async'), s.indexOf('const pullLabel'))
  assert.match(pull, /nextPull\(save\.tokens, giftCount, bonus, unlimited\)/)
  assert.match(pull, /if \(source === "daily" \|\| source === "bonus"\) \{ reveal1\(source\); return \}/, 'the daily and bonus pulls are spent on the device')
  const use = pull.indexOf('await gifts.backend.use()'), show = pull.indexOf('reveal1("none")', use)
  assert.ok(use > 0 && show > use, 'use_gacha_pull first, then the reveal')
  assert.ok(pull.slice(pull.indexOf('catch'), pull.indexOf('finally')).indexOf('reveal1') < 0, 'a failed gift pull shows no flag and spends nothing here')
  assert.match(pull, /setBusy\(true\)/, 'a loading state while the server answers')
  assert.match(s, /Opening a gift pull…/)
  assert.match(s, /\{!!giftCount && !unlimited && <Gift /, 'gift pulls waiting: the gift icon beside the count')
  assert.match(s, /pullsText\(save\.tokens, giftCount, bonus, unlimited\)/)
  assert.match(s, /t\("Pull again \(\{n\}\)", \{ n: left \}\)/)
  assert.match(s, /Checking your pulls…/)
  assert.match(s, /role="alert"/, 'a failed pull says so')
  // The daily pull and its sync rule are unchanged.
  assert.match(s, /if \(s\.lastDaily !== todayString\(\)\) \{ s\.tokens = 1; s\.lastDaily = todayString\(\); s\.seeded = true \}/)
  assert.match(read('src/utils/mergeProgress.ts'), /out\.tokens = newer \? \(isNum\(newer\.tokens\) \? newer\.tokens : 0\)\n\s+: Math\.min\(/)
  // The reveal is still there: the pin's (PinStage), with the burst once it lands.
  for (const bit of ['<PinStage code={reveal.item.code} mode="reveal"', 'gacha-burst', 'onLand={() => setLanded(n)}']) assert.ok(s.includes(bit), bit)
})

test('gift pulls live on the server: no new storage keys, lucide icons only, no emoji', () => {
  for (const f of ['src/account/gifts.ts', 'src/components/GiveGachaPulls.tsx']) {
    const s = read(f).replace(/\/\/.*$/gm, '')
    assert.ok(!/localStorage|sessionStorage|indexedDB/.test(s), `${f}: no storage`)
    assert.ok(!/["']globalio_[a-z0-9_]+["']/.test(s), `${f}: no new globalio_ keys`)
  }
  for (const f of ['src/components/GiveGachaPulls.tsx', 'src/components/FlagGachaScreen.tsx']) {
    const s = read(f)
    assert.ok(!/\p{Extended_Pictographic}/u.test(s), `${f}: no emoji`)
    assert.match(s, /from "lucide-react"/)
  }
})

// ── The owner's tool in Settings ────────────────────────────────────────────

test('Settings: Give Gacha pulls shows for the profile "sean" (any case), with 16px fields and 44px controls', () => {
  assert.equal(G.isOwnerName('sean'), true)
  assert.equal(G.isOwnerName('Sean'), true)
  assert.equal(G.isOwnerName('SEAN '), true)
  assert.equal(G.isOwnerName('sean_2'), false)
  assert.equal(G.isOwnerName(null), false)
  assert.equal(G.OWNER_USERNAME, 'sean')
  const settings = read('src/components/SettingsScreen.tsx')
  assert.match(settings, /const owner = !!view\?\.ready && view\.signedIn && isOwnerName\(view\.profile\.mine\?\.username\)/)
  assert.match(settings, /\{\(creator \|\| owner\) && \(/)
  assert.match(settings, /\{owner && <Suspense fallback=\{null\}><GiveGachaPulls \/><\/Suspense>\}/)
  const tool = read('src/components/GiveGachaPulls.tsx')
  const inputs = [...tool.matchAll(/<input\b[\s\S]*?\/>/g)].map(m => m[0])
  assert.equal(inputs.length, 2, 'a username box and a number box')
  for (const tag of inputs) assert.match(tag, /className="pf-input"/, 'a focus ring')
  assert.match(tool, /const FIELD = \{ minHeight: 44, [^}]*fontSize: 16/, 'no zoom on iPhone, 44px tall')
  assert.match(tool, /width: 44, height: 44/, 'the stepper buttons are 44px')
  assert.match(tool, /height: 44/)
  assert.match(tool, /useState\(String\(GIVE_DEFAULT\)\)/)
  assert.equal(G.GIVE_DEFAULT, 5)
  assert.match(tool, /\{busy \? t\("Giving…"\)/, 'a loading state')
  assert.match(tool, /role="status" aria-live="polite"/)
  assert.ok(!/translate|rotate|scale\(/.test(tool.replace(/\/\*[\s\S]*?\*\//g, '')), 'no lifting or tilting')
})

test('usernames and counts are checked before anything is sent', () => {
  assert.equal(G.playerName(' @Aburex '), 'Aburex')
  assert.equal(G.playerName('aburex'), 'aburex')
  assert.equal(G.playerName('ab'), null)
  assert.equal(G.playerName('no spaces'), null)
  assert.equal(G.playerName('x'.repeat(21)), null)
  assert.equal(G.playerName(''), null)
  assert.equal(G.giveCount(5), 5)
  assert.equal(G.giveCount('5'), 5)
  assert.equal(G.giveCount(' 100 '), 100)
  for (const bad of [0, 101, -1, 2.5, '0', '101', '', 'five', null, undefined, NaN]) assert.equal(G.giveCount(bad), null, String(bad))
  assert.equal(G.readPulls(5), 5)
  assert.equal(G.readPulls('7'), 7)
  assert.equal(G.readPulls(0), 0)
  for (const junk of [-3, 2.5, null, undefined, 'x', {}, [], NaN]) assert.equal(G.readPulls(junk), 0, String(junk))
  assert.equal(G.readPulls(5000), 1000)
})

// ── The calls, against a fake Supabase ──────────────────────────────────────

const UID = '00000000-0000-4000-8000-00000000abcd'
function fakeClient(answers = {}) {
  const calls = []
  const answer = (name, args) => {
    const a = answers[name]
    return Promise.resolve(typeof a === 'function' ? a(args) : a ?? { data: null, error: null, status: 200 })
  }
  return {
    calls,
    rpc(fn, args) { calls.push([fn, args]); return answer(fn, args) },
    from(table) {
      const q = { table, select: null, eq: [] }
      const chain = {
        select(cols) { q.select = cols; return chain },
        eq(col, v) { q.eq.push([col, v]); return chain },
        maybeSingle() { calls.push(['from', q]); return answer(`from:${table}`, q) },
      }
      return chain
    },
  }
}
const ok = data => ({ data, error: null, status: 200 })
const refuse = (message, code = 'P0001', status = 400) => ({ data: null, error: { code, message, details: null, hint: null }, status })

test('the calls ask for exactly what the database has, and read what it returns', async () => {
  G.forgetGiftsMissing()
  const c = fakeClient({ 'from:entitlements': ok({ gacha_pulls: 5 }), use_gacha_pull: ok(4), give_gacha_pulls: ok(9) })
  const b = G.supabaseGifts(c, UID)
  assert.equal(await b.mine(), 5)
  assert.deepEqual(c.calls[0], ['from', { table: 'entitlements', select: 'gacha_pulls', eq: [['user_id', UID]] }], 'its own select, so Supporter and the badge never depend on gift pulls')
  assert.equal(await b.use(), 4)
  assert.deepEqual(c.calls[1], ['use_gacha_pull', undefined])
  assert.equal(await b.give(' @Aburex ', 5), 9)
  assert.deepEqual(c.calls[2], ['give_gacha_pulls', { player: 'Aburex', pulls: 5 }])
  await assert.rejects(b.give('a b', 5), e => e.kind === 'not_found')
  await assert.rejects(b.give('aburex', 0), e => e.kind === 'bad_pulls')
  await assert.rejects(b.give('aburex', 101), e => e.kind === 'bad_pulls')
  assert.equal(c.calls.length, 3, 'nothing malformed is sent')
  assert.equal(await G.supabaseGifts(fakeClient({ 'from:entitlements': ok(null) }), UID).mine(), 0, 'no entitlements row: no gift pulls')
  assert.equal(await G.supabaseGifts(fakeClient({ 'from:entitlements': ok({ gacha_pulls: 'junk' }) }), UID).mine(), 0)
  const out = G.supabaseGifts(fakeClient(), null)
  await assert.rejects(out.mine(), e => e.kind === 'signed_out')
  await assert.rejects(out.use(), e => e.kind === 'signed_out')
})

test('the database’s refusals read as plain words', async () => {
  const cases = [
    [refuse('no_gift_pulls'), 'no_pulls'],
    [refuse('player_not_found'), 'not_found'],
    [refuse('not_owner', '42501', 403), 'not_owner'],
    [refuse('bad_pulls'), 'bad_pulls'],
    [refuse('Not signed in', '42501', 403), 'signed_out'],
    [refuse('permission denied for function give_gacha_pulls', '42501', 401), 'signed_out'],
    [{ data: null, error: { message: 'TypeError: Failed to fetch' }, status: 0 }, 'offline'],
    [refuse('boom', 'XX000', 500), 'offline'],
    [refuse('something else'), 'error'],
  ]
  for (const [res, kind] of cases) {
    G.forgetGiftsMissing()
    const e = await G.supabaseGifts(fakeClient({ give_gacha_pulls: res }), UID).give('aburex', 5).catch(x => x)
    assert.ok(e instanceof G.GiftError, res.error?.message)
    assert.equal(e.kind, kind, res.error?.message)
    assert.equal(e.message, G.GIFT_MESSAGE[kind])
  }
  assert.equal(await G.supabaseGifts({ rpc: () => Promise.reject(new TypeError('Failed to fetch')) }, UID).use().catch(x => x.kind), 'offline')
  // Every refusal the SQL can raise has words here.
  const raised = [...read(SQL).matchAll(/raise exception '([a-z_]+)'/g)].map(m => m[1])
  assert.deepEqual(raised.sort(), ['bad_pulls', 'no_gift_pulls', 'not_owner', 'player_not_found'])
  for (const r of raised) assert.notEqual(G.giftError({ code: 'P0001', message: r }, 400).kind, 'error', r)
})

test('before the SQL is run: the daily pull only, and no more gift calls this page load', async () => {
  for (const [err, status] of [
    [{ code: '42703', message: 'column entitlements.gacha_pulls does not exist' }, 400],
    [{ code: 'PGRST202', message: 'Could not find the function public.use_gacha_pull without parameters in the schema cache' }, 404],
    [{ code: 'PGRST205', message: 'Could not find the table' }, 404],
    [{ code: '42883', message: 'function public.use_gacha_pull() does not exist' }, 404],
    [{ code: '42P01', message: 'relation does not exist' }, 404],
    [{ code: '3F000', message: 'schema "private" does not exist' }, 400],
    [null, 404],
  ]) assert.equal(G.isMissing(err, status), true, err?.code ?? 'a bare 404')
  assert.equal(G.isMissing({ code: 'P0001', message: 'no_gift_pulls' }, 400), false)
  assert.equal(G.isMissing({ code: '42501', message: 'not_owner' }, 403), false)

  G.forgetGiftsMissing()
  const c = fakeClient({ 'from:entitlements': refuse('column entitlements.gacha_pulls does not exist', '42703', 400), give_gacha_pulls: refuse('Could not find the function', 'PGRST202', 404) })
  const b = G.supabaseGifts(c, UID)
  await assert.rejects(b.mine(), e => e.kind === 'unavailable')
  assert.equal(G.giftsMissing(), true)
  await assert.rejects(b.use(), e => e.kind === 'unavailable', 'remembered for the page load')
  assert.equal(c.calls.length, 1, 'no more requests once known missing')
  // The owner's tool always asks (the SQL may have just been run), and says what to do.
  await assert.rejects(b.give('aburex', 5), e => e.kind === 'unavailable' && e.message === 'Gift pulls aren’t set up yet: run supabase/gift-pulls-setup.sql')
  assert.equal(c.calls.length, 2)
  const after = fakeClient({ give_gacha_pulls: ok(5), 'from:entitlements': ok({ gacha_pulls: 5 }) })
  assert.equal(await G.supabaseGifts(after, UID).give('aburex', 5), 5)
  assert.equal(G.giftsMissing(), false, 'a call that goes through switches gift pulls back on')
  assert.equal(await G.supabaseGifts(after, UID).mine(), 5)
  G.forgetGiftsMissing()
  // Flag Gacha hides gift pulls quietly on any failure to read them.
  assert.match(read('src/components/FlagGachaScreen.tsx'), /\.catch\(\(\) => \{ if \(live\) setGifts\(\{ status: "off" \}\) \}\)/)
})

// ── The SQL ─────────────────────────────────────────────────────────────────

test('supabase/gift-pulls-setup.sql is the gift pulls migration, unchanged, plus a check and today’s request', () => {
  const setup = read(SETUP)
  assert.ok(setup.includes(read(SQL).trim()), 'paste the migration into gift-pulls-setup.sql again')
  assert.match(setup, /' of 2 ready'/)
  assert.match(setup, /-- The last query prints what was set up\. Expected:/)
  assert.match(setup, /--   5 \| owner +\| your profile "sean" can give pulls/)
  for (const status of ['ready (0 to 1000), row level security on', 'cannot see or use gift pulls', 'read their own pulls, change them only by pulling', 'your profile "sean" can give pulls'])
    assert.ok(setup.split(status).length >= 3, `"${status}" is in the expected table and the check`)
  assert.match(read(SQL), /to_regclass\('public\.profiles'\) is null then\s+raise exception 'Run supabase\/profiles-setup\.sql first/, 'says to run the profiles setup first')
  assert.match(read(SQL), /to_regclass\('public\.entitlements'\) is null then\s+raise exception 'Run supabase\/setup\.sql first/)
  // Today's request is ready to run on its own, and never runs with the setup
  // (so running the setup twice gives nobody anything).
  const live = setup.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '')
  assert.ok(!/aburex/i.test(live), 'the Aburex statement is inside a comment')
  assert.ok(!/insert into public\.entitlements/i.test(live.slice(live.lastIndexOf('notify pgrst'))), 'nothing after the migration writes')
  const block = setup.slice(setup.lastIndexOf('/*'))
  const stmt = block.split(/^-{30,}$/m)[1]
  assert.ok(stmt, 'between two dashed rules')
  assert.match(stmt, /select p\.user_id, 5 from public\.profiles p where p\.username_key = lower\('aburex'\)/, 'by username, as the SQL editor (no auth.uid()) can')
  assert.match(stmt, /on conflict \(user_id\) do update set gacha_pulls = least\(e\.gacha_pulls \+ excluded\.gacha_pulls, 1000\)/)
  assert.match(stmt, /'Nobody found: no profile has the username aburex, so nothing changed\.'/)
  assert.ok(!/give_gacha_pulls|auth\.uid/.test(stmt))
  assert.match(block, /Gave Aburex 5 gift pulls\. They now have 5\./, 'the expected output')
})

test('gift pulls SQL: a 0 to 1000 column players only read, definer functions in private with thin wrappers', () => {
  const m = code()
  assert.match(m, /alter table public\.entitlements add column if not exists gacha_pulls int not null default 0\s+constraint entitlements_gacha_pulls_range check \(gacha_pulls between 0 and 1000\);/)
  assert.match(m, /revoke all on table public\.entitlements from anon, authenticated;\s+grant select on table public\.entitlements to authenticated;/, 'the select grant covers the new column; no writes')
  assert.ok(!/grant (insert|update|delete|all)[^;]* on table public\.entitlements/.test(m))
  assert.ok(!/drop |delete from|truncate/i.test(m), 'nothing is deleted')
  const fns = [...m.matchAll(/create or replace function (\w+)\.(\w+)\(([^)]*)\)\s*returns ([\s\S]*?)\nas \$\$/g)]
  const priv = fns.filter(f => f[1] === 'private'), pub = fns.filter(f => f[1] === 'public')
  assert.deepEqual(priv.map(f => f[2]).sort(), ['give_gacha_pulls', 'is_owner', 'use_gacha_pull'])
  assert.deepEqual(pub.map(f => f[2]).sort(), ['give_gacha_pulls', 'use_gacha_pull'])
  for (const f of priv) {
    assert.match(f[4], /security definer/, `private.${f[2]} is security definer`)
    assert.match(f[4], /set search_path = ''/, `private.${f[2]} has a fixed, empty search_path`)
  }
  for (const f of pub) {
    const name = f[2]
    assert.match(f[4], /security invoker/, `public.${name} is a plain wrapper`)
    assert.match(f[4], /set search_path = ''/)
    assert.match(m, new RegExp(`function public\\.${name}\\([^)]*\\)[\\s\\S]*?as \\$\\$\\s*select private\\.${name}\\(`), `public.${name} calls private.${name}`)
    for (const schema of ['public', 'private']) {
      assert.match(m, new RegExp(`revoke all on function ${schema}\\.${name}\\([^)]*\\) from public, anon, authenticated;`))
      assert.match(m, new RegExp(`grant execute on function ${schema}\\.${name}\\([^)]*\\) to authenticated;`), `${schema}.${name}: signed in only`)
      assert.ok(!new RegExp(`grant execute on function ${schema}\\.${name}\\([^)]*\\) to anon`).test(m))
    }
  }
  assert.match(m, /revoke all on function private\.is_owner\(\) from public, anon, authenticated;/)
  assert.ok(!/grant execute on function private\.is_owner/.test(m), 'the owner check isn’t callable from the app')
  assert.match(m, /notify pgrst, 'reload schema';/)
})

test('gift pulls SQL: only the owner gives, 1 to 100 at a time, 1000 at most; a pull is one atomic step', () => {
  const m = code()
  const owner = m.match(/create or replace function private\.is_owner\(\)[\s\S]*?\$\$;/)[0]
  assert.match(owner, /p\.user_id = \(select auth\.uid\(\)\) and p\.username_key = 'sean'/, 'the owner is the profile "sean"')
  assert.ok(!/is_explore_admin/.test(m), 'its own owner check, not the Explore one (which may not be run)')
  assert.match(read('src/profile/words.ts'), /sean/, 'sean is reserved, so nobody else can claim it')
  const give = m.match(/create or replace function private\.give_gacha_pulls[\s\S]*?\$\$;/)[0]
  assert.ok(give.indexOf("if not private.is_owner() then\n    raise exception 'not_owner' using errcode = '42501'") > 0, 'the owner check comes first')
  assert.ok(give.indexOf('is_owner()') < give.indexOf('insert into'))
  assert.match(give, /if pulls is null or pulls < 1 or pulls > 100 then\s+raise exception 'bad_pulls'/)
  assert.match(give, /where p\.username_key = lower\(btrim\(coalesce\(player, ''\)\)\);/, 'by username, any case')
  assert.match(give, /raise exception 'player_not_found'/)
  assert.match(give, /on conflict \(user_id\) do update set gacha_pulls = least\(e\.gacha_pulls \+ excluded\.gacha_pulls, 1000\)/, 'adds, at most 1000, and leaves Supporter and the badge alone')
  assert.equal(G.GIVE_MIN, 1)
  assert.equal(G.GIVE_MAX, 100)
  assert.equal(G.PULLS_MAX, 1000)
  const use = m.match(/create or replace function private\.use_gacha_pull[\s\S]*?\$\$;/)[0]
  assert.match(use, /if me is null then\s+raise exception 'Not signed in' using errcode = '42501';/)
  assert.match(use, /update public\.entitlements e set gacha_pulls = e\.gacha_pulls - 1\s+where e\.user_id = me and e\.gacha_pulls > 0\s+returning e\.gacha_pulls into left_over;/, 'one statement: never below 0, even at once')
  assert.match(use, /if not found then\s+raise exception 'no_gift_pulls'/)
})

test('supabase/gift-pulls-rls-check.sql runs in one transaction that is rolled back, and counts its checks', () => {
  const text = read(CHECK)
  const c = text.replace(/--.*$/gm, '').trim()
  assert.match(c, /^begin;/)
  assert.match(c, /rollback;$/)
  assert.ok(!/\bcommit\b/i.test(c))
  assert.match(c, /set local role authenticated/)
  assert.match(c, /set local role anon/)
  const numbers = [...c.matchAll(/(?:refused\(|select )(\d+), '/g)].map(m => +m[1])
  assert.equal(new Set(numbers).size, numbers.length, 'each check has its own number')
  assert.deepEqual([...numbers].sort((a, b) => a - b), numbers.map((_, i) => i + 1), 'numbered 1, 2, 3…')
  assert.ok(text.includes(`"${numbers.length} of ${numbers.length} checks passed"`), `the header should expect ${numbers.length} checks`)
  for (const must of ['not_owner', 'no_gift_pulls', 'player_not_found', 'bad_pulls', "'Not signed in'", '23514', 'delete_account\\(\\)',
    "give_gacha_pulls\\('RLSCHECK_alice', 1\\)", "give_gacha_pulls\\('rlscheck_Bob', 100\\)", 'select private\\.is_owner\\(\\)'])
    assert.match(c, new RegExp(must), must)
})

test('the privacy policy says gift pulls are kept with the account', () => {
  assert.match(read('public/privacy.html'), /any extra Flag Gacha pulls we give you, until you use them/)
})

test('the owner has every achievement: unlocked for real, only when signed in as the owner', () => {
  const g = read('src/components/OwnerGrants.tsx')
  assert.match(g, /const owner = isOwnerView\(view\)/)
  assert.match(g, /useEffect\(\(\) => \{ if \(owner\) unlockAll\(\) \}, \[owner\]\)/)
  assert.match(read('src/App.tsx'), /<OwnerGrants \/>/)
  // unlockAll records every achievement id, like a game's unlock.
  assert.match(read('src/profile/achievements.ts'), /export function unlockAll\(\): string\[\] \{\n  return record\(ACHIEVEMENTS\.map\(a => a\.id\)\)\n\}/)
})

test('unlockAll unlocks every achievement once and keeps earlier unlock times', async () => {
  const store = new Map([['globalio_achievements', JSON.stringify({ 'daily-first': 1000 })]])
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) }
  try {
    const { unlockAll, ACHIEVEMENTS_KEY } = await import(path.join(ROOT, 'src/profile/achievements.ts'))
    const { ACHIEVEMENTS } = await import(path.join(ROOT, 'src/data/achievements.ts'))
    const fresh = unlockAll()
    assert.equal(fresh.length, ACHIEVEMENTS.length - 1, 'everything but the one already unlocked')
    const saved = JSON.parse(store.get(ACHIEVEMENTS_KEY))
    assert.deepEqual(Object.keys(saved).sort(), ACHIEVEMENTS.map(a => a.id).sort())
    assert.equal(saved['daily-first'], 1000, 'an earlier unlock keeps its time')
    assert.deepEqual(unlockAll(), [], 'a second run unlocks nothing')
  } finally { delete globalThis.localStorage }
})
