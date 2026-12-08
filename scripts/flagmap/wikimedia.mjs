// Flag Map: Wikimedia Commons, politely (flags.mjs and country.mjs): each
// flag file's licence and author from its own page, Wikimedia's throttling
// waited out, and the files downloaded into public/flagmap/f/ (Commons'
// thumbnails for the big ones; flags the app already hosts are reused).
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { ROOT, FLAG_DIR, fetchRetry, cached, sleep } from './common.mjs'
import { canonName } from '../flags/cf/common.mjs'
import { parseFilePage } from './match.mjs'

/** Runs `fn` over `items`, `n` at a time. */
async function pool(items, n, fn) {
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k) } }))
}

// ── Commons: licence, author, download ──────────────────────────────────────
// Read from each file's own page on Commons (its licence box carries
// machine-readable licence fields), since Commons' API throttles shared
// cloud addresses hard; the file itself comes from upload.wikimedia.org.
export function authorOf(info) {
  let a = (info?.author ?? '').replace(/^(Original|Author|Image)\s*:\s*/i, '').replace(/\s+/g, ' ').trim()
    .replace(/(unknown author ?){2,}/gi, 'Unknown author ').trim() // Commons' template says it twice
  if (!a || /see file history|^unknown( author)?$|^own work$|no machine-readable author/i.test(a)) return ''
  return a.length > 60 ? a.slice(0, 58).replace(/[\s,;:(]+\S*$/, '') + '…' : a
}

/** Files whose page a throttled run couldn't read: they wait for the next run. */
export const unread = new Set()

// What each Commons file page said (licence, author, original's URL), kept in
// the repo so a re-run on another machine skips straight to the downloads.
export const PAGES = path.join(ROOT, 'scripts/flagmap/commons.json')
const readPages = () => (fs.existsSync(PAGES) ? JSON.parse(fs.readFileSync(PAGES, 'utf8')) : {})
/** Each file's page (Map(file → parseFilePage's record, or null)). `known`: the
 *  pages read before (commons.json's); `keep`: keep them all, not only the ones
 *  asked for (a FLAGMAP_ONLY run); `save`: where the pages go (commons.json). */
export async function commonsInfo(files, { keep = false, known = readPages(), save = pages => fs.writeFileSync(PAGES, JSON.stringify(pages, null, 1) + '\n') } = {}) {
  const out = new Map()
  // (NO_DOWNLOADS=1: only the pages already read; the rest wait for the next run.)
  let throttled = !!process.env.NO_DOWNLOADS
  const todo = [...new Set(files)].filter(f => {
    if (known[f]) out.set(f, known[f])
    return !known[f]
  })
  process.stderr.write(`commons: ${todo.length} file pages to read\n`)
  // One at a time, a second apart: Commons rate-limits bursts (429), briefly;
  // a block that outlasts the retries is waited out (pause()), then the rest
  // wait for the next run.
  await pool(todo, 1, async (f, k) => {
    const page = 'https://commons.wikimedia.org/wiki/' + encodeURIComponent('File:' + f.replace(/ /g, '_')).replace(/%3A/g, ':')
    const t0 = Date.now()
    for (;;) {
      try {
        out.set(f, await cached(page, { headers: { Accept: 'text/html' }, tries: 6 }, async r => parseFilePage(await r.text()), 'page:', { offline: throttled }))
      } catch (e) {
        if (/^429\b/.test(e.message) && await pause()) continue
        // Once Commons throttles for good, read only what's cached: the rest waits for the next run.
        if (/^429\b/.test(e.message)) throttled = true
        if (throttled) unread.add(f)
        process.stderr.write(`  ${f}: ${e.message.slice(0, 100)}\n`)
        out.set(f, null)
      }
      break
    }
    if (k % 200 === 0) process.stderr.write(`  commons ${k} of ${todo.length}\n`)
    if (Date.now() - t0 > 30) await sleep(1000) // fetched, not cached: be polite
  })
  // (FLAGMAP_ONLY=us: the other countries' pages are kept, though not asked for.)
  save(Object.fromEntries([...(keep ? Object.entries(known) : []), ...out].filter(([, v]) => v).sort(([a], [b]) => a.localeCompare(b))))
  return out
}

// When Wikimedia keeps refusing (429) past fetchRetry's retries, the run
// pauses two minutes and tries again, up to PAUSES times in all; after that,
// what's left waits for the next run.
const PAUSES = 8
let paused = 0
export async function pause() {
  if (paused >= PAUSES) return false
  paused++
  process.stderr.write(`  Wikimedia is throttling: pausing 2 minutes (${paused} of ${PAUSES})\n`)
  await sleep(120_000)
  return true
}

/** Makes an SVG drawable at any size: browsers (Firefox) won't draw an SVG
 *  with no width and height into a canvas, so give it its viewBox's. */
function sizedSvg(text) {
  const tag = text.match(/<svg\b[^>]*>/i)?.[0]
  if (!tag) return text
  const has = a => new RegExp(`\\s${a}\\s*=\\s*["']\\s*[\\d.]+\\s*(px)?\\s*["']`).test(tag)
  if (has('width') && has('height')) return text
  const vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)/i)
  if (!vb) return text
  const fixed = tag.replace(/\s(width|height)\s*=\s*["'][^"']*["']/g, '').replace(/^<svg\b/i, `<svg width="${vb[1]}" height="${vb[2]}"`)
  return text.replace(tag, fixed)
}

// Flags the app already hosts (scripts/flags/cf → /cf/, and the /flags/ copies
// in LOCAL_FLAGS) are reused, not downloaded twice.
const appHosted = new Map()
for (const f of ['src/data/hostedFlags.ts', 'src/data/localFlags.ts']) {
  for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/^\s*"([^"]+)":\s*"\/((?:cf|flags)\/[^"]+)",?\s*$/gm)) {
    if (fs.existsSync(path.join(ROOT, 'public', m[2]))) appHosted.set(canonName(m[1]), m[2])
  }
}


/** The flag under public/: the app's copy, else ours, downloading the original
 *  (one too heavy to ship becomes a 1280px PNG thumbnail). Ours is found by
 *  its name's stem whatever its extension, so a flag already re-encoded as
 *  WebP isn't downloaded again; a new one comes back as downloaded (PNG, JPEG,
 *  GIF), for webp.py. Once Wikimedia throttles downloads, the rest wait for the next run. */
let throttled = !!process.env.NO_DOWNLOADS // NO_DOWNLOADS=1: rebuild flags.json from what is already here
/** After a pause: downloads may go on. */
export const resetThrottle = () => { throttled = !!process.env.NO_DOWNLOADS }
/** `big`: the size past which a file comes as a thumbnail ({ svg, raster, w, thumb }); `dir`: where flags go. */
/** The app's own copy of a Commons file (under public/: "cf/….svg"), or null. */
export const hostedByApp = (file, info) => appHosted.get(canonName(file)) ?? appHosted.get(canonName(info.title.replace(/^File:/, ''))) ?? null
export async function download(file, info, big, dir = FLAG_DIR) {
  const hosted = hostedByApp(file, info)
  if (hosted) return hosted
  const name0 = createHash('sha1').update(file).digest('hex').slice(0, 16)
  const have = fs.readdirSync(dir).find(f => f.startsWith(name0 + '.') && !f.endsWith('.part'))
  if (have) return `flagmap/f/${have}`
  if (throttled) throw new Error('not downloaded yet (Wikimedia is throttling; re-run later)')
  let ext = info.url.split('.').pop().toLowerCase()
  if (ext === 'jpeg') ext = 'jpg'
  const get = async url => {
    try { return Buffer.from(await (await fetchRetry(url, { tries: 30 })).arrayBuffer()) } catch (e) {
      if (/^429\b/.test(e.message)) throttled = true
      throw e
    }
  }
  const base = info.url.split('/').pop()
  const thumb = () => get(info.url.replace('/wikipedia/commons/', '/wikipedia/commons/thumb/') + `/${big.w}px-${base}${ext === 'svg' ? '.png' : ''}`)
  let buf = null
  if (big.thumb) {
    // Thumbnail first, from Commons' own thumbnailer (thumb.php): upload.wikimedia.org
    // rate-limits originals and new thumbnails hard; thumb.php much less. A
    // picture narrower than the thumbnail has none (an error): then the original.
    const title = info.title.replace(/^File:/, '')
    try {
      const res = await fetchRetry(`https://commons.wikimedia.org/w/thumb.php?f=${encodeURIComponent(title)}&w=${big.w}`, { tries: 30 })
      const type = res.headers.get('content-type') ?? ''
      const got = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }[type.split(';')[0]]
      if (got) { buf = Buffer.from(await res.arrayBuffer()); ext = got }
    } catch (e) { if (!/^(400|404|500)\b/.test(e.message)) throw e }
    await sleep(500)
  }
  if (!buf) {
    buf = await get(info.url)
    await sleep(300)
    if (buf.length > (ext === 'svg' ? big.svg : big.raster)) {
      buf = await thumb()
      if (ext === 'svg') ext = 'png'
      await sleep(300)
    }
  }
  if (ext === 'svg') buf = Buffer.from(sizedSvg(buf.toString('utf8')))
  const name = `${name0}.${ext}`
  fs.writeFileSync(path.join(dir, name), buf)
  return `flagmap/f/${name}`
}

