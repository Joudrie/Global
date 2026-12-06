// Small copies of the game share cards (public/og/games/<id>.jpg, 1200×630)
// for the cards on /games/: the card's poster (its left part, which every card
// draws in the same place, scripts/og/games.html) cropped out and saved as
// public/og/game-thumbs/<id>.webp, 240×141 pixels,
// a few KB each, so the page stays light. Committed like the cards; run again
// after a card is redrawn (scripts/og/games.mjs). Needs ImageMagick:
//   node scripts/og/game-thumbs.mjs [id …]
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '../..')
const FROM = path.join(ROOT, 'public/og/games')
const OUT = path.join(ROOT, 'public/og/game-thumbs')
const ids = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(FROM).filter(f => f.endsWith('.jpg')).map(f => f.slice(0, -4))
fs.mkdirSync(OUT, { recursive: true })
// Thumbnails for cards that are gone go too.
for (const f of fs.readdirSync(OUT)) if (!fs.existsSync(path.join(FROM, f.replace(/\.webp$/, '.jpg')))) fs.rmSync(path.join(OUT, f))
for (const id of ids) {
  execFileSync('convert', [path.join(FROM, `${id}.jpg`), '-crop', '544x320+38+155', '+repage', '-resize', '240x141!', '-strip', '-quality', '80', path.join(OUT, `${id}.webp`)])
}
console.log(`[game-thumbs] wrote ${ids.length} thumbnails to public/og/game-thumbs/`)
