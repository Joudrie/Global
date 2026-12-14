// The profile's flags (src/profile/flags.ts: up to three Mega Codex flags by
// the name, in the player's order, never a blocked one, kept in the profile so
// a backup and account sync carry them), the sign-in card on a signed-out
// profile and Flag Gacha's "saved only on this device" note and how often it
// shows (src/profile/nudges.ts).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')

const F = await src('profile/flags.ts')
const L = await src('profile/local.ts')
const N = await src('profile/nudges.ts')
const B = await src('data/posterBlocklist.ts')
const { mergeSnapshots, ruleFor } = await src('utils/mergeProgress.ts')
const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
const { withProposals } = await src('data/flagProposals.ts')
const { withGreekLife } = await src('data/greekLife.ts')

// The Mega Codex as the picker has it before the towns arrive.
const ALL = withGreekLife(withProposals(ALL_FLAGS_AZ))
const BY_KEY = new Map(ALL.filter(f => f.key).map(f => [f.key, f]))
const S = v => JSON.stringify(v)

class MemoryStorage {
  constructor(init = {}) { this.m = new Map(Object.entries(init)) }
  get length() { return this.m.size }
  key(i) { return [...this.m.keys()][i] ?? null }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null }
  setItem(k, v) { this.m.set(k, String(v)) }
  removeItem(k) { this.m.delete(k) }
}

const US = { key: 'country:US', title: 'United States', url: '/flags/us.svg', kind: 'country' }
const MA = { key: 'sub:us-ma', title: 'Massachusetts', url: '/flags/wm/flag-of-massachusetts.png', kind: 'subdivision' }
const PDT = { key: 'greek:phi-delta-theta', title: 'Phi Delta Theta (fraternity, ΦΔΘ)', url: '/greek/phi-delta-theta.svg', kind: 'greek' }
const FR = { key: 'country:FR', title: 'France', url: '/flags/fr.svg', kind: 'country' }

// ── Up to three, in order ───────────────────────────────────────────────────

test('at most three flags, in the order chosen; repeats and junk dropped', () => {
  assert.equal(F.MAX_PROFILE_FLAGS, 3)
  assert.deepEqual(F.profileFlagsOf([US, MA, PDT, FR]), [US, MA, PDT], 'the first three')
  assert.deepEqual(F.profileFlagsOf([PDT, US, MA]), [PDT, US, MA], 'order kept')
  assert.deepEqual(F.profileFlagsOf([US, US, 7, null, { key: 'x' }, { ...FR, url: 'javascript:alert(1)' }, { ...FR, url: '//evil.example/f.svg' }, MA]), [US, MA])
  assert.deepEqual(F.profileFlagsOf('nope'), [])
  assert.deepEqual(F.profileFlagsOf([{ ...US, kind: 'Not A Kind!' }]), [{ key: US.key, title: US.title, url: US.url }], 'an odd kind is left off')
  assert.deepEqual(F.profileFlagsOf([{ ...FR, url: 'https://upload.wikimedia.org/x.svg' }]), [{ ...FR, url: 'https://upload.wikimedia.org/x.svg' }], 'https pictures are fine')
})

test('the profile keeps them: profileOf reads them, saveProfile writes them', () => {
  const p = L.profileOf({ globalio_profile: S({ bio: 'hi', flags: [MA, US, PDT, FR], date: '2026-12-14T10:00:00.000Z' }) })
  assert.deepEqual(p.flags, [MA, US, PDT])
  assert.deepEqual(L.EMPTY_PROFILE.flags, [])
  assert.deepEqual(L.profileOf({}).flags, [])
  globalThis.localStorage = new MemoryStorage()
  try {
    assert.equal(L.saveProfile({ flags: [US, MA, PDT] }), true)
    assert.deepEqual(L.readProfile().flags, [US, MA, PDT])
    assert.equal(L.saveProfile({ bio: 'Boston' }), true)
    assert.deepEqual(L.readProfile().flags, [US, MA, PDT], 'another change keeps them')
    assert.equal(L.saveProfile({ flags: F.moveFlag(L.readProfile().flags, 2, 0) }), true)
    assert.deepEqual(L.readProfile().flags.map(f => f.key), [PDT.key, US.key, MA.key])
  } finally { delete globalThis.localStorage }
})

test('picked keys become the flags, from the Mega Codex, in the picker’s order', () => {
  const flags = F.flagsFromKeys(['country:US', 'sub:us-ma', 'greek:phi-delta-theta', 'country:FR'], BY_KEY)
  assert.deepEqual(flags.map(f => f.key), ['country:US', 'sub:us-ma', 'greek:phi-delta-theta'])
  assert.deepEqual(flags.map(f => f.title), ['United States', 'Massachusetts', 'Phi Delta Theta (fraternity, ΦΔΘ)'])
  assert.deepEqual(flags.map(f => f.kind), ['country', 'subdivision', 'greek'])
  for (const f of flags) assert.match(f.url, /^\/(flags|greek)\//)
  assert.deepEqual(F.flagsFromKeys(['nope', 'sub:us-ma'], BY_KEY).map(f => f.key), ['sub:us-ma'], 'a key the Codex lacks is left out')
  assert.deepEqual(F.moveFlag([US, MA, PDT], 0, 2), [MA, PDT, US])
  assert.deepEqual(F.moveFlag([US, MA, PDT], 0, 5), [US, MA, PDT], 'out of range: unchanged')
})

test('pictures are kept without the site’s base, so they draw on the test site and globalio.app', () => {
  assert.equal(F.storedUrl('/Global/greek/phi-delta-theta.svg', '/Global/'), '/greek/phi-delta-theta.svg')
  assert.equal(F.storedUrl('/flags/us.svg', '/'), '/flags/us.svg')
  assert.equal(F.storedUrl('https://joudrie.github.io/globalio-map-americas/flagmap/f/x.webp', '/Global/'), 'https://joudrie.github.io/globalio-map-americas/flagmap/f/x.webp')
  assert.equal(F.shownUrl('/greek/phi-delta-theta.svg', '/Global/'), '/Global/greek/phi-delta-theta.svg')
  assert.equal(F.shownUrl('/Global/flags/us.svg', '/Global/'), '/Global/flags/us.svg', 'never twice')
  assert.equal(F.shownUrl('/flags/us.svg', '/'), '/flags/us.svg')
  const greek = { ...BY_KEY.get('greek:phi-delta-theta'), url: '/Global/greek/phi-delta-theta.svg' }
  assert.equal(F.flagsFromKeys([greek.key], new Map([[greek.key, greek]]), '/Global/')[0].url, '/greek/phi-delta-theta.svg')
})

// ── The blocklist ───────────────────────────────────────────────────────────

test('a Nazi swastika flag can’t be chosen, and one in a save is dropped', () => {
  const blocked = ALL.filter(f => B.isBlocked(f))
  assert.ok(blocked.length >= 1, 'the Codex has the flag the list names')
  for (const f of blocked) {
    assert.deepEqual(F.flagsFromKeys([f.key], BY_KEY), [], `${f.key}: not from the picker`)
    assert.deepEqual(F.profileFlagsOf([{ key: f.key, title: f.title, url: f.url }]), [], `${f.key}: not from a save`)
  }
  // Under another key, or another title: its picture is enough.
  assert.deepEqual(F.profileFlagsOf([{ key: 'country:US', title: 'United States', url: '/cf/d25035e3f3ce3a27.svg' }, US]), [US])
  assert.deepEqual(F.profileFlagsOf([{ key: 'hist:nazi-germany', title: 'x', url: '/flags/us.svg' }]), [], 'by its key too')
  // The picker is Poster Maker's, which refuses a blocked flag, with the profile's own note.
  const picker = read('src/components/ProfileFlagsPicker.tsx')
  assert.match(picker, /<PosterPicker /)
  assert.match(picker, /blockedNote=\{t\("This flag can’t go on a profile\."\)\}/)
  assert.match(picker, /max=\{MAX_PROFILE_FLAGS - unknown\.length\}/)
  assert.match(read('src/components/PosterPicker.tsx'), /if \(!f\.key \|\| isBlocked\(f\)\) return/)
})

// ── Sync and backups ────────────────────────────────────────────────────────

test('the flags travel with the profile: account sync (later change wins) and backups', async () => {
  const rule = ruleFor('globalio_profile')
  assert.equal(rule.rule, 'dated')
  assert.match(rule.note, /flags/, 'the merge table says the profile holds the flags')
  const older = { globalio_profile: S({ bio: 'a', flags: [US], date: '2026-12-13T10:00:00.000Z' }) }
  const newer = { globalio_profile: S({ bio: 'a', flags: [MA, PDT], date: '2026-12-14T10:00:00.000Z' }) }
  for (const m of [mergeSnapshots(older, newer), mergeSnapshots(newer, older)]) assert.deepEqual(L.profileOf(m).flags, [MA, PDT])
  assert.deepEqual(L.profileOf(mergeSnapshots({}, newer)).flags, [MA, PDT], 'a new device takes them')

  const { isGameKey, snapshot, gameSnapshot } = await src('utils/snapshot.ts')
  assert.equal(isGameKey('globalio_profile'), true, 'sent with the account')
  const { MAIN_KEY } = await src('utils/mergeProgress.ts')
  globalThis.localStorage = new MemoryStorage({ [MAIN_KEY]: S({ username: 'Sean' }), globalio_profile: newer.globalio_profile, globalio_account_session: 'secret' })
  try {
    assert.equal(gameSnapshot().globalio_profile, newer.globalio_profile, 'in what sync sends')
    assert.equal(snapshot().globalio_profile, newer.globalio_profile, 'in a backup')
    const BK = await src('utils/backup.ts')
    const code = BK.exportProgress()
    const back = BK.readBackup(code)
    assert.deepEqual(L.profileOf(back).flags, [MA, PDT], 'a backup code carries them')
    assert.equal(back.globalio_account_session, undefined, 'never the session')
  } finally { delete globalThis.localStorage }
})

test('only on your own profile: no public profile field carries them, and the database is untouched', () => {
  const pub = read('src/profile/public.ts')
  assert.doesNotMatch(pub, /flags:/, 'the public row has no flags')
  const view = read('src/components/ProfileView.tsx')
  assert.doesNotMatch(view.slice(view.indexOf('export function playerData'), view.indexOf('// ── Words and numbers')), /flags:/, 'another player’s profile shows none')
  assert.match(read('src/components/YouProfile.tsx'), /flags: profile\.flags\.map\(f => \(\{ key: f\.key, name: shownName\(f\), url: shownUrl\(f\.url\) \}\)\)/)
})

// ── Sign in from the profile ────────────────────────────────────────────────

test('the sign-in card shows on the profile only while signed out', () => {
  assert.equal(N.isSignedOut({ ready: true, signedIn: false }, false), true)
  assert.equal(N.isSignedOut({ ready: true, signedIn: true }, true), false)
  assert.equal(N.isSignedOut({ ready: true, signedIn: false }, true), true, 'the account knows best once loaded')
  assert.equal(N.isSignedOut(null, false), true, 'before it loads: no session stored')
  assert.equal(N.isSignedOut(null, true), false, 'before it loads: a session stored')
  assert.equal(N.isSignedOut({ ready: false, signedIn: false }, true), false, 'still checking a stored session')
  const you = read('src/components/YouProfile.tsx')
  assert.match(you, /const signedOut = accountsConfigured\(\) && accountsVisible\(\) && isSignedOut\(view, hasStoredSession\(\)\)/)
  assert.match(you, /extra=\{signedOut \? <SignInPrompt onSignIn=\{onSignIn\} \/> : undefined\}/)
  // It opens the You tab's own sign-in row (AccountCard), not a new sign-in.
  assert.match(read('src/components/YouTab.tsx'), /<YouProfile state=\{state\} snap=\{snap\} onSetName=\{onSetName\} onNavigate=\{onNavigate\} onSignIn=\{openSignIn\} \/>/)
})

// ── Flag Gacha's note ───────────────────────────────────────────────────────

test('the gacha note: after the day’s first pull only, “Not now” for a week, kept on this device', () => {
  const d1 = '2026-12-14'
  let note = N.readGachaNote(null)
  assert.deepEqual(note, { shown: '', snooze: '' })
  assert.equal(N.shouldRemind(note, d1), true, 'the first pull ever')
  note = N.noteShown(note, d1)
  assert.equal(N.shouldRemind(note, d1), false, 'not on the second pull that day')
  assert.equal(N.shouldRemind(note, '2026-12-15'), true, 'the next day, once')
  note = N.noteSnoozed('2026-12-15')
  assert.deepEqual(note, { shown: '2026-12-15', snooze: '2026-12-22' })
  for (const day of ['2026-12-15', '2026-12-16', '2026-12-21']) assert.equal(N.shouldRemind(note, day), false, `snoozed on ${day}`)
  assert.equal(N.shouldRemind(note, '2026-12-22'), true, 'back after a week')
  assert.equal(N.addDays('2026-12-28', 7), '2027-01-04')
  assert.deepEqual(N.readGachaNote('{"shown":"junk","snooze":5}'), { shown: '', snooze: '' })
  assert.deepEqual(N.readGachaNote('not json'), { shown: '', snooze: '' })
  const r = ruleFor(N.GACHA_NOTE_KEY)
  assert.equal(r.rule, 'device', 'a device’s own note')
  // Shown under the reveal (never over it), only signed out, only on the pull that asked.
  const g = read('src/components/FlagGachaScreen.tsx')
  assert.match(g, /if \(signedOut && accountsConfigured\(\) && accountsVisible\(\)\) \{\s+const note = loadGachaNote\(\), today = todayString\(\)\s+if \(shouldRemind\(note, today\)\) \{ remind = true; saveGachaNote\(noteShown\(note, today\)\) \}/)
  assert.match(g, /\{reveal\.remind && signedOut && !laterSaid && \(\s+<KeepPullsNote /)
  assert.match(g, /onLater=\{\(\) => \{ saveGachaNote\(noteSnoozed\(todayString\(\)\)\); setLaterSaid\(true\) \}\}/)
  assert.doesNotMatch(g.slice(g.indexOf('function KeepPullsNote'), g.indexOf('/** Sign in (the app')), /position: "fixed"|createPortal|role="dialog"/, 'not a popup')
})
