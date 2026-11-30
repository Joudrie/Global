// Share images for the game pages (/play/<id>/): one 1200×630 card per game and
// tool, the size social sites preview, with the game's poster from the app
// (src/components/GamePoster.tsx) beside its name and tagline
// (scripts/game-pages.mjs). Writes public/og/games/<id>.jpg, each under 120 KB.
//
// The card is a small page (scripts/og/games.html) that Vite serves, since the
// posters are React components. Needs Playwright, which isn't a project
// dependency:
//   npm i --no-save playwright && node scripts/og/games.mjs [id …]
// (set PLAYWRIGHT=/path/to/playwright/index.js to use an installed copy, and
// CHROMIUM=/path/to/chrome to use an installed browser). With ids, only those
// cards are redrawn.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const pw = await import(process.env.PLAYWRIGHT || 'playwright')
const { chromium } = pw.chromium ? pw : pw.default
const { createServer } = await import('vite')
const ROOT = path.resolve(import.meta.dirname, '../..')
const OUT = path.join(ROOT, 'public/og/games')
const MAX_BYTES = 120 * 1024
const { GAME_PAGES } = await import(path.join(ROOT, 'scripts/game-pages.mjs'))

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GAME_PAGES)
const unknown = ids.filter(id => !GAME_PAGES[id])
if (unknown.length) throw new Error(`No entry in scripts/game-pages.mjs for: ${unknown.join(', ')}`)

const server = await createServer({
  root: ROOT,
  configFile: path.join(ROOT, 'vite.config.ts'),
  logLevel: 'error',
  // Its own cache, so this never touches the dev server's.
  cacheDir: path.join(os.tmpdir(), 'globalio-og-vite'),
  optimizeDeps: { entries: ['scripts/og/games.html'] },
  server: { port: 5191, strictPort: false, hmr: false, fs: { strict: false } },
})
await server.listen()
const base = server.resolvedUrls.local[0]

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--headless=new'] })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  page.on('pageerror', e => console.error(`[og] page error: ${e.message}`))
  await page.goto(`${base}scripts/og/games.html`, { waitUntil: 'networkidle' })
  await page.waitForSelector('body[data-ready="1"]', { timeout: 60_000 })
  fs.mkdirSync(OUT, { recursive: true })
  for (const id of ids) {
    await page.evaluate(id => window.renderCard(id), id)
    const file = path.join(OUT, `${id}.jpg`)
    // Quality 80, stepping down only if a busy poster would pass the cap.
    let quality = 80
    for (;;) {
      await page.screenshot({ path: file, type: 'jpeg', quality })
      const size = fs.statSync(file).size
      if (size <= MAX_BYTES || quality <= 50) { console.log(`[og] ${id}.jpg  ${(size / 1024).toFixed(0)} KB  q${quality}`); break }
      quality -= 6
    }
  }
} finally {
  await browser.close()
  await server.close()
}
console.log(`[og] wrote ${ids.length} game cards to public/og/games/`)
