// Flag Studio's Daily Design Brief, end to end, on an iPhone 13, a 320px-wide
// phone and a desktop: Today's card opens the studio on the brief; "Start this
// brief" lays down its blank layout as one undo step, without asking; the
// checklist ticks as the flag meets each rule; "Brief done!" offers Save and
// Share (the share sheet is stubbed, so its text can be read); the day is kept,
// with its run of days; Today's card then says so; a ?play=flagstudio&brief=1
// link opens the brief too; Back lands on Today.
//
// The brief is switched off for now (DESIGN_BRIEF_ENABLED in src/features.ts):
// set it to true and build before running this.
//
// The clock is pinned to 30 November 2026, midday in New York, whose brief is
// "A flag for a royal garden: Add a leaf or a wreath; Make it long, 1:2" on a
// blank bordered layout. If that day's brief changes, pick another simple day.
//
// Against a built site (or the dev server):
//   npm run build && npx vite preview --port 4334 --strictPort &
//   PLAYWRIGHT=/path/to/playwright node scripts/studio/brief.mjs
// (BASE=http://localhost:4334 by default; SHOTS=/some/dir saves screenshots
// there.) Exits 1 if anything is off.
import fs from 'node:fs'
import path from 'node:path'

const pw = await import(process.env.PLAYWRIGHT || 'playwright')
const { chromium, devices } = pw.chromium ? pw : pw.default
const BASE = process.env.BASE || 'http://localhost:4334'
const SHOTS = process.env.SHOTS || ''
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true })

const DAY = '2026-11-30'
const NOW = new Date('2026-11-30T17:00:00Z')
const THEME = 'A flag for a royal garden'
const RULES = ['Add a leaf or a wreath', 'Make it long, 1:2']

const results = []
const check = (name, ok, info = '') => { results.push(ok); console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}  ${info}`) }
const browser = await chromium.launch()

async function open(label, options) {
  const ctx = await browser.newContext({ ...options, reducedMotion: 'reduce' })
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('globalio_onboarded', '1')
      localStorage.setItem('globalio_fs_shuffle_hint', '1')
      // Two days done already: today's makes three in a row.
      if (!localStorage.getItem('globalio_flag_briefs')) localStorage.setItem('globalio_flag_briefs', '["2026-11-28","2026-11-29"]')
    } catch { /* private mode */ }
    // The share sheet, stubbed: what would be shared is kept to read back.
    window.__shared = []
    Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { window.__shared.push(data) } })
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false })
  })
  await ctx.route(/googletagmanager|goatcounter|googlesyndication|google-analytics|doubleclick|adsbygoogle/, r => r.abort())
  const page = await ctx.newPage()
  await page.clock.setFixedTime(NOW)
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  const shot = async (name, target) => {
    if (!SHOTS) return
    const file = path.join(SHOTS, `${name}-${label}.png`)
    await (target ?? page).screenshot({ path: file })
    console.log(`      saved ${file}`)
  }
  // The brief card alone, whole: the phone's pinned bar, flag and tabs let go of the top for a moment.
  const cardShot = async name => {
    if (!SHOTS) return
    const style = await page.addStyleTag({ content: '.fs-bar, .fs-phone .fs-stage, .fs-tabs { position: static !important; }' })
    await shot(name, await page.$('.fs-brief'))
    await style.evaluate(e => e.remove())
  }
  return { ctx, page, errors, shot, cardShot }
}

const wait = (page, ms) => page.waitForTimeout(ms)
const store = async (page, key = 'globalio_flagstudio_v1') => { await wait(page, 400); return JSON.parse(await page.evaluate(k => localStorage.getItem(k), key)) }
const card = 'button[aria-label^="Today\'s flag brief"]'
// Today's brief card loads as Today scrolls near it, so scroll until it shows.
async function findCard(page, timeout = 20000) {
  for (let i = 0; i < 20 && !(await page.$(card)); i++) {
    // Today scrolls inside its <main>, not the window.
    await page.evaluate(() => { document.querySelectorAll('main').forEach(m => m.scrollBy(0, 400)); window.scrollBy(0, 400) })
    await page.waitForTimeout(150)
  }
  await page.waitForSelector(card, { timeout })
}
const ruleTexts = page => page.$$eval('.fs-brief-rules li', lis => lis.map(li => ({ text: li.firstElementChild.nextElementSibling.firstChild.textContent, ok: li.classList.contains('ok') })))

async function phone(label, options) {
  const { ctx, page, errors, shot, cardShot } = await open(label, options)
  const tab = t => page.click(`.fs-tabs button:has-text("${t}")`)
  console.log(`\n${label}`)

  // 1. Today's card: the theme, its rules, "Design it".
  await page.goto(`${BASE}/`)
  await findCard(page)
  const el = await page.$(card)
  await el.scrollIntoViewIfNeeded()
  const aria = await el.getAttribute('aria-label')
  check('Today: the card names today\'s theme and rules', aria.includes(THEME) && RULES.every(r => aria.includes(r)), aria)
  check('Today: "Design it"', (await el.textContent()).includes('Design it'))
  const box = await el.boundingBox()
  const width = await page.evaluate(() => document.documentElement.clientWidth)
  check('Today: the card fits the screen', box.x >= 0 && box.x + box.width <= width + 0.5, `${Math.round(box.width)} of ${width}`)
  await shot('today-card', el)

  // 2. It opens the studio on Edit with the brief unfolded.
  await el.click()
  await page.waitForSelector('.fs-brief', { timeout: 20000 })
  await wait(page, 600)
  check('studio: the brief is open', (await page.getAttribute('.fs-brief-head', 'aria-expanded')) === 'true')
  check('studio: on the Edit tab', (await page.textContent('.fs-tabs button[aria-selected="true"]')) === 'Edit')
  let rules = await ruleTexts(page)
  check('studio: the checklist is today\'s rules', rules.map(r => r.text).join('|') === RULES.join('|'), rules.map(r => r.text).join(' · '))
  check('studio: nothing ticked yet', rules.every(r => !r.ok))
  await shot('brief-open', page)

  // 3. Start this brief: the blank layout, named for the brief, as an undo step, no question.
  const before = (await store(page)).current
  await page.click('.fs-brief-start button:has-text("Start this brief")')
  await wait(page, 300)
  check('Start: no question asked', !(await page.$('.fs-ask')))
  const started = (await store(page)).current
  check('Start: a blank bordered layout named for the brief', started.base === 'layout:border' && started.name === 'Royal Garden', `${started.base} ${started.name}`)
  check('Start: Undo is on', await page.isEnabled('button[aria-label="Undo"]'))
  check('Start: the brief isn\'t done by starting it', !(await page.$('.fs-brief-done')))
  check('Start: it offers to start over', (await page.textContent('.fs-brief-start button')) === 'Start over')

  // 4. A wreath ticks the first rule.
  await tab('Symbols')
  await page.click('button[aria-label="Add Laurel wreath"]')
  await wait(page, 300)
  await tab('Edit')
  await wait(page, 300)
  rules = await ruleTexts(page)
  check('a wreath ticks "Add a leaf or a wreath"', rules[0].ok && !rules[1].ok, JSON.stringify(rules.map(r => r.ok)))
  check('the count says 1/2', (await page.textContent('.fs-brief-count')).startsWith('1/2'))
  await page.$eval('.fs-brief', e => e.scrollIntoView({ block: 'end' }))
  await shot('brief-unmet', page)
  await cardShot('brief-card-unmet')

  // 5. The UK's shape meets the second: Brief done!, three days in a row, kept for today.
  await page.click('button[role="radio"][aria-label="1:2, like UK"]')
  await page.waitForSelector('.fs-brief-done', { timeout: 3000 }).catch(() => {})
  await wait(page, 900)
  rules = await ruleTexts(page)
  check('1:2 ticks the second rule', rules.every(r => r.ok))
  const done = await page.textContent('.fs-brief-done').catch(() => '')
  check('"Brief done!", three days in a row', done.includes('Brief done!') && done.includes('3 days in a row'), done)
  const days = await store(page, 'globalio_flag_briefs')
  check('today is kept as done', Array.isArray(days) && days.includes(DAY), JSON.stringify(days))
  check('the header says Done', (await page.textContent('.fs-brief-count')).includes('Done'))
  await page.$eval('.fs-brief', e => e.scrollIntoView({ block: 'center' }))
  await shot('brief-done', page)
  await cardShot('brief-card-done')

  // 6. Share: today's line, a tick per rule, the flag's link and the brief's.
  await page.click('.fs-brief-actions [data-share-result]')
  await wait(page, 300)
  const shared = await page.evaluate(() => window.__shared.map(d => d.text))
  const text = shared[0] ?? ''
  const lines = text.split('\n')
  check('share: one text, no picture', shared.length === 1 && !(await page.evaluate(() => window.__shared[0]?.files)))
  check('share: day, theme and ticks', lines[0] === `\u{1F3A8} Globalio Flag Brief · Nov 30: ${THEME} ✅✅`, lines[0])
  check('share: the flag\'s own link', lines[1]?.startsWith(`My flag: ${BASE}/?play=flagstudio&design=`), lines[1]?.slice(0, 70))
  check('share: the brief\'s link last', lines[2] === 'https://globalio.app/?play=flagstudio&brief=1' && lines.length === 3, lines[2])
  check('share: short enough', text.length <= 1000, `${text.length} characters`)
  check('share: the button says Shared', (await page.textContent('.fs-brief-actions [data-share-result]')).includes('Shared'))
  await shot('brief-shared', page)
  if (SHOTS && label === 'iphone13') {
    fs.writeFileSync(path.join(SHOTS, 'share-text.txt'), text)
    const p2 = await ctx.newPage()
    const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    await p2.setContent(`<body style="margin:0;background:#FBF4E4"><div style="margin:16px;padding:16px;border-radius:16px;background:#fff;border:1px solid #DDCEAF;font:16px/1.45 system-ui,sans-serif;color:#1F3A3C">
      <div style="font:600 11px system-ui;letter-spacing:.1em;text-transform:uppercase;color:#5F726D;margin-bottom:8px">navigator.share({ text })</div>
      <pre style="margin:0;white-space:pre-wrap;word-break:break-all;font:inherit">${esc}</pre></div></body>`)
    await p2.setViewportSize({ width: 390, height: 400 })
    await shot('share-text', p2)
    await p2.close()
  }

  // 7. Save it: into My flags. (Buttons ignore a tap within 350 ms of the
  // one before, the double-tap guard in gameUi.tsx, so pause after Share.)
  await wait(page, 400)
  await page.click('.fs-brief-actions button:has-text("Save it")')
  await wait(page, 300)
  check('Save it saves the flag', (await page.textContent('.fs-status')) === 'Saved in My flags' && (await page.textContent('.fs-brief-actions')).includes('Saved'))

  // 8. Back to Today: the card says it's done, three days in a row.
  await page.click('.fs-bar button[aria-label="Back"]')
  await findCard(page, 10000)
  const after = await page.$(card)
  await after.scrollIntoViewIfNeeded()
  const afterText = await after.textContent()
  check('Back lands on Today', !(await page.$('.fs-root')))
  check('Today: done, three days in a row', afterText.includes('Done · 3 days in a row') && afterText.includes('Open Flag Studio'), afterText)
  await shot('today-card-done', after)

  // 9. A ?brief=1 link opens the brief; the phone's Back returns to Today.
  await page.goto(`${BASE}/?play=flagstudio&brief=1`)
  await page.waitForSelector('.fs-brief', { timeout: 20000 })
  check('?brief=1 opens the brief unfolded', (await page.getAttribute('.fs-brief-head', 'aria-expanded')) === 'true')
  check('…and tidies the address', !page.url().includes('brief'), page.url())
  await page.goBack()
  await findCard(page, 10000).catch(() => {})
  check('Back from it lands on Today', !!(await page.$(card)) && !(await page.$('.fs-root')))

  // 10. Opened the plain way, the brief is one folded line; it unfolds.
  await page.goto(`${BASE}/?play=flagstudio`)
  await page.waitForSelector('.fs-brief', { timeout: 20000 })
  check('opened plainly, the brief is folded', (await page.getAttribute('.fs-brief-head', 'aria-expanded')) === 'false' && !(await page.$('.fs-brief-body')))
  const head = await page.$('.fs-brief-head')
  const hb = await head.boundingBox()
  check('its header is a full-size target', hb.height >= 44, `${Math.round(hb.height)}px`)
  await head.click()
  check('a tap unfolds it', !!(await page.$('.fs-brief-body')))

  check(`${label}: no page errors`, errors.length === 0, errors.join(' | '))
  await ctx.close()
}

await phone('iphone13', devices['iPhone 13'])
await phone('320px', { ...devices['iPhone SE'], viewport: { width: 320, height: 568 }, screen: { width: 320, height: 568 } })

// Desktop: the brief tops the right-hand panel.
{
  const { ctx, page, errors, shot } = await open('desktop', { viewport: { width: 1280, height: 800 } })
  console.log('\ndesktop')
  await page.goto(`${BASE}/?play=flagstudio&brief=1`)
  await page.waitForSelector('.fs-right .fs-brief', { timeout: 20000 })
  check('desktop: the brief is in the right-hand panel, open', (await page.getAttribute('.fs-brief-head', 'aria-expanded')) === 'true')
  await page.click('.fs-brief-start button')
  await wait(page, 300)
  await page.click('.fs-left .fs-tabs button:has-text("Symbols")')
  await page.click('button[aria-label="Add Laurel wreath"]')
  await wait(page, 400)
  await shot('brief-unmet', page)
  await page.click('button[role="radio"][aria-label="1:2, like UK"]')
  await wait(page, 900)
  check('desktop: Brief done!', !!(await page.$('.fs-brief-done')))
  await page.$eval('.fs-right', e => { e.scrollTop = 0 })
  await wait(page, 4000) // the "on the flag" note fades
  await shot('brief-done', page)
  check('desktop: no page errors', errors.length === 0, errors.join(' | '))
  await ctx.close()
}

await browser.close()
const passed = results.filter(Boolean).length
console.log(`\n${passed}/${results.length} passed`)
process.exit(passed === results.length ? 0 : 1)
