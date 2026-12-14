// The welcome (components/Onboarding.tsx) shows once per device: never when
// the player came from another Globalio page (Safari's private tabs each have
// their own storage), and not on the test site unless ?welcome=1.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cameFromGlobalio, welcomeSkippedOnSite } from '../src/utils/storage.ts'
import { readFileSync } from 'node:fs'

test('a Globalio page in the referrer means not a first visit', () => {
  assert.equal(cameFromGlobalio('https://globalio.app/flags/', 'https://globalio.app'), true)
  assert.equal(cameFromGlobalio('https://globalio.app/', 'https://globalio.app'), true)
  assert.equal(cameFromGlobalio('https://www.google.com/', 'https://globalio.app'), false)
  assert.equal(cameFromGlobalio('', 'https://globalio.app'), false)
  assert.equal(cameFromGlobalio('not a url', 'https://globalio.app'), false)
})

test('the test site skips it; ?welcome=1 shows it', () => {
  assert.equal(welcomeSkippedOnSite('/Global/', ''), true)
  assert.equal(welcomeSkippedOnSite('/Global/', '?welcome=1'), false)
  assert.equal(welcomeSkippedOnSite('/', ''), false)
})

test('the app asks shouldWelcome, and ?welcome=1 is not a deep link', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.match(app, /!OPENED_BY_LINK && shouldWelcome\(\)/)
  assert.match(app, /\|ref\|lang\|welcome\)\$/)
  const st = readFileSync(new URL('../src/utils/storage.ts', import.meta.url), 'utf8')
  assert.match(st, /if \(skip\) \{ markOnboarded\(\); return false \}/)
})
