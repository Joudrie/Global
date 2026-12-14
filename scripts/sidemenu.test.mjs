// The side menu (test site only): the ☰ button on the home header, its
// drawer (src/components/SideMenu.tsx) and what it lists (src/ui/sideMenu.ts).
// Its switch (src/features.ts → SIDE_MENU_TEST) is off outside the test site,
// so globalio.app shows no ☰ at all.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const F = await src('features.ts')
const M = await src('ui/sideMenu.ts')
const R = await src('ui/registry.ts')

test('the switch: on everywhere (globalio.app too), ?sidemenu= forces it', () => {
  assert.equal(F.sideMenuOn('', false, '/'), true, 'globalio.app has the side menu')
  assert.equal(F.sideMenuOn('?play=flagfusion', false, '/'), true)
  assert.equal(F.sideMenuOn('', false, '/Global/'), true, 'the test site')
  assert.equal(F.sideMenuOn('', true, '/'), true, 'dev')
  assert.equal(F.sideMenuOn('?sidemenu=1', false, '/'), true)
  assert.equal(F.sideMenuOn('?sidemenu=0', false, '/Global/'), false)
  assert.equal(F.sideMenuOn('?sidemenu=0', true, '/'), false)
  assert.equal(F.SIDE_MENU_TEST(), true)
})

test('the ☰ button and the drawer only exist behind the switch', () => {
  const tabs = read('src/components/MainTabs.tsx')
  assert.match(tabs, /const SIDE_MENU = SIDE_MENU_TEST\(\)/)
  assert.match(tabs, /\{SIDE_MENU && \(\n\s+<button onClick=\{\(\) => setMenuOpen\(true\)\} aria-label=\{t\("Menu"\)\}/)
  assert.match(tabs, /\{SIDE_MENU && menuOpen && \(/)
  assert.match(tabs, /const SideMenuLazy = lazy\(loadSideMenu\)/, 'the drawer loads lazily, never in globalio.app\'s first load')
  assert.equal(tabs.match(/setMenuOpen\(true\)/g)?.length, 1, 'only ☰ opens it')
  // No ads in the menu.
  assert.doesNotMatch(read('src/components/SideMenu.tsx'), /AdBox|AdSlot|AD_SLOTS/)
})

test('Games: every game on Play, in its order, with Flag Map, Flag Identifier, Flag Studio and Explore listed elsewhere', () => {
  const games = M.gameItems().map(i => i.id)
  const play = R.REGISTRY.filter(e => e.tab === 'play').map(e => e.id)
  assert.deepEqual(games, play.filter(id => !['flagmap', 'flagidentifier', 'flagstudio', 'postermaker', 'explore'].includes(id)))
  for (const id of ['flagle', 'connections']) assert.ok(!games.includes(id), `${id} is switched off`)
  assert.equal(M.flagMapItem().id, 'flagmap')
  // Flag Identifier is a tool: its own row under Flag Map, not under Games.
  assert.equal(M.identifierItem().id, 'flagidentifier')
  assert.ok(!games.includes('flagidentifier'))
  // Poster Maker too (where it's on): its own row under Flag Identifier, not in More.
  const poster = M.posterItem()
  if (poster) { assert.equal(poster.id, 'postermaker'); assert.ok(!games.includes('postermaker')); assert.ok(!M.pageItems().some(i => i.id === 'postermaker')) }
  const pages = M.pageItems().map(i => i.id)
  for (const id of ['flagstudio', 'explore', 'gacha', 'page:daily', 'page:you', 'page:settings']) assert.ok(pages.includes(id), id)
  // Every row once.
  const all = M.allMenuItems().map(i => i.id)
  assert.equal(new Set(all).size, all.length)
  // Each game and page opens as the registry entry Play launches.
  for (const i of [...M.gameItems(), M.flagMapItem(), M.identifierItem()]) assert.equal(i.go.entry, R.REGISTRY.find(e => e.id === i.id))
})

test('Codex: its sections in its order, each one CodexScreen can open', () => {
  const ids = M.codexItems().map(i => i.go.section)
  assert.deepEqual(ids, ['countries', 'mega', 'peoples', 'pride', 'separatist', 'civic', 'micronations', 'extinct', 'towns',
    'cities', 'orgs', 'signal', 'arms', 'formerstates', 'proposals', 'greek'])
  const codex = read('src/components/CodexScreen.tsx')
  // A section opens on its own (useJump), or by its id passed to the shared
  // section (Peoples, Extinct, Organizations, the Identity ones, Micronations).
  const known = id => codex.includes(`useState(useJump('${id}'))`) || codex.includes(`section="${id}"`) || Object.values(M.IDENTITY_SECTIONS).includes(id)
  for (const id of ids.filter(id => id !== 'countries')) assert.ok(known(id), `${id}: CodexScreen opens it`)
  assert.equal(codex.match(/useState\(useJump\(section\)\)/g)?.length, 2)
  assert.equal(codex.match(/data-codex-section=\{section\}/g)?.length, 2)
  for (const id of ['mega', 'towns', 'cities', 'signal', 'arms', 'formerstates']) assert.ok(codex.includes(`data-codex-section="${id}"`), `${id} can be scrolled to`)
})

test('favourites: in the order starred, unstarred and unknown ones left out', () => {
  const favs = {
    'codex:separatist': { on: true, at: 300 },
    flagfusion: { on: true, at: 100 },
    flagmap: { on: true, at: 200 },
    abroad: { on: false, at: 400 },
    'codex:gone': { on: true, at: 50 },
    oldgame: { on: true, at: 60 },
  }
  assert.deepEqual(M.favoriteItems(favs).map(i => i.id), ['flagfusion', 'flagmap', 'codex:separatist'])
  assert.deepEqual(M.favoriteItems({}), [])
})

test('the menu\'s own stars don\'t count as Play favourites', async () => {
  const FAV = await src('utils/favorites.ts')
  assert.equal(FAV.hasUsedFavorites({ 'codex:pride': { on: true, at: 1 }, 'page:daily': { on: false, at: 2 } }), false)
  assert.equal(FAV.hasUsedFavorites({ 'codex:pride': { on: true, at: 1 }, abroad: { on: false, at: 2 } }), true)
})
