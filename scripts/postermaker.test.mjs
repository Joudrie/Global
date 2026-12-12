// Poster Maker (test site only: src/features.ts → POSTER_MAKER_TEST): the
// switch and where the tool lives, the presets (data/posterPresets.ts), the
// flags we don't print (data/posterBlocklist.ts), the countries' print art
// (data/posterCountryFlags.ts), the layout and export sizes
// (utils/posterLayout.ts) and the PNG and PDF writer (utils/posterEncode.ts).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')

const F = await src('features.ts')
const R = await src('ui/registry.ts')
const { FLAGS } = await src('data/flags.ts')
const { fp } = await src('data/flagUrl.ts')
const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
const { withProposals } = await src('data/flagProposals.ts')
const { withGreekLife } = await src('data/greekLife.ts')
const T = await src('data/megaTags.ts')
const P = await src('data/posterPresets.ts')
const B = await src('data/posterBlocklist.ts')
const { POSTER_COUNTRY_FLAGS } = await src('data/posterCountryFlags.ts')
const L = await src('utils/posterLayout.ts')
const { PosterEncoder, crc32 } = await src('utils/posterEncode.ts')
const { needsCredit, creditsLine } = await src('utils/posterCredits.ts')

// The Mega Codex as the test site has it before the towns arrive.
const ALL = withGreekLife(withProposals(ALL_FLAGS_AZ))
const TAGS = T.buildMegaTags(ALL)
const BY_KEY = new Map(ALL.filter(f => f.key).map(f => [f.key, f]))
const az = (a, b) => a.title.localeCompare(b.title)

test('the switch: on in dev and on the test site (/Global/), off on globalio.app; ?posters= forces it', () => {
  assert.equal(F.posterMakerOn('', false, '/'), false, 'globalio.app: off')
  assert.equal(F.posterMakerOn('', true, '/'), true, 'dev')
  assert.equal(F.posterMakerOn('', false, '/Global/'), true, 'the test site')
  assert.equal(F.posterMakerOn('?posters=0', true, '/Global/'), false)
  assert.equal(F.posterMakerOn('?posters=1', false, '/'), true)
  assert.equal(F.posterMakerOn('?play=postermaker', false, '/'), false)
  assert.equal(F.POSTER_MAKER_TEST(), false, 'no window (the tests): off')
  // Off, it's in no list: not on Play, not a tool, not in the menu, and ?play=postermaker opens Today.
  assert.ok(!R.REGISTRY.some(e => e.id === 'postermaker'))
  assert.equal(R.currentId('postermaker'), null)
})

test('where it lives: a tool beside Flag Studio on Play and under Flag Identifier in the menu, lazily loaded, its own icon, no ads', () => {
  const e = R.POSTER_MAKER_ENTRY
  assert.equal(e.id, 'postermaker')
  assert.equal(e.tool, true, 'a tool, not a game: the game count leaves it out')
  assert.equal(e.tab, 'play')
  assert.equal(e.group, R.REGISTRY.find(x => x.id === 'flagstudio').group, 'on the shelf with Flag Studio')
  assert.match(e.icon, /^[a-z]+$/, 'a LineIcon name, never an emoji')
  assert.match(read('src/components/icons.tsx'), /postermaker: LayoutGrid,/)
  const registry = read('src/ui/registry.ts')
  assert.match(registry, /\{ id: "flagstudio",[^\n]+\n {2}\.\.\.\(POSTER_MAKER_TEST\(\) \? \[POSTER_MAKER_ENTRY\] : \[\]\),/, 'right after Flag Studio, only with the switch on')
  const menu = read('src/ui/sideMenu.ts')
  assert.match(menu, /const tools = \[flagMapItem\(\), identifierItem\(\), posterItem\(\)\]/, 'the menu\'s Browse: under Flag Identifier (Sean, 2026-12)')
  assert.match(read('src/components/SideMenu.tsx'), /\{identifier && <Row[^\n]+\n\s+\{poster && <Row item=\{poster\}/)
  assert.match(menu, /NOT_IN_GAMES = new Set\(\[[^\]]*"postermaker"/)
  const app = read('src/App.tsx')
  assert.match(app, /const PosterMakerScreen = lazy\(\(\) => import\("\.\/components\/PosterMakerScreen"\)\)/, 'its own chunk')
  assert.match(app, /const POSTER_MAKER_ON = POSTER_MAKER_TEST\(\)/)
  assert.match(app, /\{POSTER_MAKER_ON && screen === "postermaker" && <PosterMakerScreen /)
  for (const f of ['src/components/PosterMakerScreen.tsx', 'src/components/PosterPicker.tsx']) {
    const code = read(f)
    assert.doesNotMatch(code, /AdBox|AdSlot|AD_SLOTS|adsbygoogle/, `${f}: no ads`)
    assert.doesNotMatch(code, /[Oo]rder now|checkout|Checkout|price|Buy\b/, `${f}: nothing to buy yet`)
  }
})

test('every preset resolves to real flags: keys in the Mega Codex, none blocked, at most 200, no duplicates', () => {
  const ids = new Set()
  for (const p of P.POSTER_PRESETS) {
    assert.ok(!ids.has(p.id), `${p.id}: one id`); ids.add(p.id)
    assert.ok(P.PRESET_GROUPS.some(g => g.id === p.group), `${p.id}: its group`)
    for (const [group, picks] of Object.entries(p.tags ?? {})) {
      const g = TAGS.groups.find(x => x.spec.id === group)
      assert.ok(g, `${p.id}: the tag group ${group}`)
      for (const id of picks) assert.ok(g.spec.options.some(o => o.id === id), `${p.id}: the tag ${group}:${id}`)
    }
    const r = P.resolvePreset(p, TAGS, az)
    assert.ok(r.flags.length >= 4, `${p.id}: only ${r.flags.length} flags`)
    assert.ok(r.flags.length <= P.MAX_POSTER_FLAGS, `${p.id}: ${r.flags.length} flags`)
    assert.equal(new Set(r.flags.map(f => f.key)).size, r.flags.length, `${p.id}: a flag twice`)
    for (const f of r.flags) {
      assert.equal(BY_KEY.get(f.key), f, `${p.id}: ${f.title} is a Mega Codex flag`)
      assert.ok(!B.isBlocked(f), `${p.id}: ${f.title} is blocked`)
      if (p.keys) assert.ok(f.key.startsWith(p.keys), `${p.id}: ${f.key}`)
    }
  }
  const of = id => P.resolvePreset(P.POSTER_PRESETS.find(p => p.id === id), TAGS, az)
  assert.equal(of('world').flags.length, FLAGS.length, 'Flags of the World: all 197')
  assert.deepEqual(of('world').flags.map(f => f.key).sort(), FLAGS.map(f => `country:${f.code}`).sort())
  const europe = of('europe').flags.map(f => f.key)
  for (const c of ['FR', 'DE', 'IS', 'UA', 'VA']) assert.ok(europe.includes(`country:${c}`), `Europe: ${c}`)
  for (const c of ['JP', 'BR', 'EG']) assert.ok(!europe.includes(`country:${c}`), `Europe: not ${c}`)
  assert.equal(of('us-states').flags.filter(f => /^sub:us-/.test(f.key)).length, of('us-states').flags.length)
  assert.ok(of('us-states').flags.some(f => f.title === 'Texas'))
  assert.equal(of('de-states').flags.length, 16)
  assert.ok(of('pride').flags.every(f => f.kind === 'pride'))
  assert.ok(of('pink').flags.length > 20, 'every flag with pink (up to 200)')
  assert.ok(of('nordic').flags.some(f => f.key === 'country:SE'))
  // A preset with Nazi Germany's flag leaves it out and counts it.
  assert.ok(of('axis').blocked >= 1, 'Axis and occupation: the swastika flag is left out')
  assert.ok(!of('axis').flags.some(f => /nazi germany$/i.test(f.title)))
  // More than 200 flags: the first 200, countries first.
  const big = P.resolvePreset({ id: 'x', title: 'x', group: 'design', tags: { design: ['color:red'] } }, TAGS, az)
  assert.equal(big.flags.length, P.MAX_POSTER_FLAGS)
  assert.ok(big.over > 0)
  assert.ok(big.flags.filter(f => f.kind === 'country').length >= 100, 'countries first')
})

test('the blocklist: Nazi swastika flags only, explicit, and kept off every poster (presets and picks)', () => {
  assert.ok(B.POSTER_BLOCKLIST.length >= 1 && B.POSTER_BLOCKLIST.length <= 8, 'small: only Nazi swastika flags')
  for (const b of B.POSTER_BLOCKLIST) {
    assert.match(b.title, /Nazi|NSDAP|Reichskriegsflagge/, b.title)
    if (b.hosted) assert.equal(b.hosted, fp(b.file), `${b.file}: our copy`)
  }
  const nazi = B.POSTER_BLOCKLIST[0]
  assert.equal(nazi.file, 'Flag_of_the_German_Reich_(1935–1945).svg')
  // Every flag in the data that shows it is blocked, under every title.
  const showing = ALL.filter(f => f.url === nazi.hosted)
  assert.ok(showing.length >= 2, 'Nazi Germany, and the Anschluss row')
  for (const f of showing) assert.ok(B.isBlocked(f), f.title)
  for (const k of nazi.keys) assert.ok(B.isBlocked(BY_KEY.get(k) ?? { url: '', key: k }), k)
  // On the test site the address carries its base; a hotlink names the file.
  assert.ok(B.isBlocked({ url: '/Global/cf/d25035e3f3ce3a27.svg' }))
  assert.ok(B.isBlocked({ url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_the_NSDAP_(1920%E2%80%931945).svg' }))
  assert.ok(B.isBlocked({ url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/War_Ensign_of_Germany_(1938%E2%80%931945).svg/640px-x.png' }))
  // Nothing else: the other Axis flags, the 1933–35 tricolor and the Jain flag (a swastika of another tradition) stay.
  const jain = BY_KEY.get('eth:In-jain.svg')
  assert.ok(jain, 'the Jain flag is in the data')
  assert.ok(!B.isBlocked(jain), 'the Jain flag is not blocked')
  for (const k of ['cx:DE:Nazi Germany (transitional)', 'hist:first-slovak-republic', 'country:DE']) assert.ok(!B.isBlocked(BY_KEY.get(k)), k)
  const blockedAll = ALL.filter(B.isBlocked)
  assert.deepEqual([...new Set(blockedAll.map(f => f.url))], [nazi.hosted], 'only the swastika flag\'s picture')
  // A list that names it (a pick, a later "from Flag Studio" list) still leaves it out.
  assert.deepEqual(P.posterFlags(['country:FR', 'hist:nazi-germany', 'cx:AT:Anschluss (annexed by Nazi Germany)', 'nope', 'country:DE'], BY_KEY).map(f => f.key), ['country:FR', 'country:DE'])
  // The picker and the editor both check it; the message is Sean's.
  assert.match(read('src/components/PosterPicker.tsx'), /if \(!f\.key \|\| isBlocked\(f\)\) return/)
  assert.match(read('src/components/PosterPicker.tsx'), /We don't print this flag\. We don't think it's right to make money from it, whatever the reason you want it, historical ones included\. Sorry for the inconvenience\./)
  assert.match(read('src/components/PosterMakerScreen.tsx'), /posterFlags\(keys, byKey\)/)
})

test('countries print in their official proportions, from our own copies of the Commons files', () => {
  const codes = Object.keys(POSTER_COUNTRY_FLAGS)
  assert.ok(codes.length >= 190, `${codes.length} countries`)
  for (const [code, [file, url]] of Object.entries(POSTER_COUNTRY_FLAGS)) {
    assert.ok(FLAGS.some(f => f.code === code), code)
    assert.equal(url, fp(file), `${code}: ${file}`)
    assert.match(url, /^\/(cf\/[0-9a-f]{16}|flags\/wm\/[a-z0-9-]+)\.svg$/, code)
    assert.ok(fs.existsSync(path.join(ROOT, 'public', url)), `${code}: public${url}`)
  }
})

test('export sizes: each paper at 150 dpi or more, landscape turned', () => {
  const want = { '18x24': [2700, 3600], '24x36': [3600, 5400], a2: [2480, 3508], a1: [3508, 4967] }
  assert.deepEqual(L.PAPERS.map(p => p.id), Object.keys(want))
  for (const [id, [w, h]] of Object.entries(want)) {
    assert.deepEqual(L.exportSize(id, false), { w, h }, id)
    assert.deepEqual(L.exportSize(id, true), { w: h, h: w }, `${id} landscape`)
    const p = L.paperOf(id)
    assert.ok(w / p.w >= 149.9 && h / p.h >= 149.9, `${id}: 150 dpi`)
    const page = L.pageSize(id, false)
    assert.ok(Math.abs(page.w - p.w * 72) < 0.01 && Math.abs(page.h - p.h * 72) < 0.01, `${id}: the PDF page is the paper`)
  }
  assert.equal(L.POSTER_DPI, 150)
})

test('the layout: every flag inside the margins, none overlapping, auto columns make them largest', () => {
  const names = i => FLAGS[i % FLAGS.length].name
  for (const [n, o] of [
    [197, { ...L.DEFAULT_OPTIONS, title: 'Flags of the World' }],
    [48, { ...L.DEFAULT_OPTIONS, title: 'Flags of Europe', shape: 'circle', fit: 'crop', landscape: true }],
    [20, { ...L.DEFAULT_OPTIONS, title: 'My Flags', subtitle: 'Twenty favorites', shape: 'square', fit: 'fit', paper: 'a1' }],
    [200, { ...L.DEFAULT_OPTIONS, title: 'Lots', labels: false, columns: 12, paper: '24x36' }],
    [1, { ...L.DEFAULT_OPTIONS, title: '' }],
  ]) {
    const lay = L.layoutPoster(n, o, names, i => [1.5, 2, 1, 0.82, 2.55][i % 5], L.roughMeasure, 'Image credits: A: someone, CC BY-SA 4.0.')
    assert.equal(lay.cells.length, n)
    assert.ok(lay.margin >= L.POSTER_DPI / 2, 'at least half an inch')
    const inside = (x, y, w, h) => x >= lay.margin - 0.5 && y >= lay.margin - 0.5 && x + w <= lay.w - lay.margin + 0.5 && y + h <= lay.h - lay.margin + 0.5
    for (const c of lay.cells) {
      assert.ok(inside(c.x, c.y, c.w, c.h), `${n}: a tile outside the margin`)
      assert.ok(c.fx >= c.x - 0.5 && c.fy >= c.y - 0.5 && c.fx + c.fw <= c.x + c.w + 0.5 && c.fy + c.fh <= c.y + c.h + 0.5, 'the flag inside its tile')
      if (o.labels) assert.ok(c.label && c.label.lines.length >= 1 && c.label.lines.length <= 2)
    }
    for (let i = 1; i < lay.cells.length; i++) {
      const a = lay.cells[i - 1], b = lay.cells[i]
      assert.ok(b.y > a.y + a.h || b.x >= a.x + a.w, `${n}: tiles ${i - 1} and ${i} overlap`)
    }
    if (o.columns) assert.equal(lay.columns, o.columns)
    assert.ok(lay.credits && lay.credits.y > lay.cells.at(-1).y + lay.cells.at(-1).h, 'the credits under the flags')
    assert.ok(lay.footer.y + lay.footer.lineH <= lay.h - lay.margin + 1, 'globalio.app inside the margin')
  }
  assert.deepEqual(L.wrapText('Saint Vincent and the Grenadines', 200, '600 20px x', L.roughMeasure, 2).length, 2)
  assert.match(L.wrapText('Saint Vincent and the Grenadines', 100, '600 20px x', L.roughMeasure, 2)[1], /…$/)
  assert.deepEqual(L.wrapText('France', 500, '600 20px x', L.roughMeasure, 2), ['France'])
})

test('the PNG and the PDF: the rows come back exactly, at 150 dpi, on a page the paper\'s size', async () => {
  assert.equal(crc32(new TextEncoder().encode('IEND')), 0xae426082)
  const w = 37, h = 23
  const enc = new PosterEncoder(w, h)
  const rgba = new Uint8Array(w * h * 4)
  for (let i = 0; i < w * h; i++) rgba.set([(i * 7) & 255, (i * 13) & 255, (i * 31) & 255, 255], i * 4)
  // Fed in bands, as the renderer does.
  await enc.addRows(rgba.subarray(0, w * 10 * 4), 10)
  await enc.addRows(rgba.subarray(w * 10 * 4), h - 10)
  const { png, pdf } = await enc.finish({ dpi: 150, page: { w: 1296, h: 1728 }, title: 'Flags of Europe' })
  const bytes = new Uint8Array(await png.arrayBuffer())
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  // Read the chunks back.
  const view = new DataView(bytes.buffer)
  const chunks = []
  for (let at = 8; at < bytes.length;) {
    const len = view.getUint32(at), type = new TextDecoder().decode(bytes.subarray(at + 4, at + 8))
    const data = bytes.subarray(at + 8, at + 8 + len)
    assert.equal(view.getUint32(at + 8 + len), crc32(data, crc32(bytes.subarray(at + 4, at + 8))), `${type}: its CRC`)
    chunks.push({ type, data })
    at += 12 + len
  }
  assert.deepEqual(chunks.map(c => c.type).filter((t, i, a) => a.indexOf(t) === i), ['IHDR', 'pHYs', 'IDAT', 'IEND'])
  const ihdr = new DataView(chunks[0].data.buffer, chunks[0].data.byteOffset)
  assert.equal(ihdr.getUint32(0), w); assert.equal(ihdr.getUint32(4), h)
  assert.equal(new DataView(chunks[1].data.buffer, chunks[1].data.byteOffset).getUint32(0), Math.round(150 / 0.0254), 'pixels per meter: 150 dpi')
  const raw = zlib.inflateSync(Buffer.concat(chunks.filter(c => c.type === 'IDAT').map(c => c.data)))
  assert.equal(raw.length, h * (1 + w * 3))
  for (let y = 0; y < h; y++) {
    const row = raw.subarray(y * (1 + w * 3), (y + 1) * (1 + w * 3))
    assert.equal(row[0], 1, 'the Sub filter')
    for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {
      const left = x ? row[1 + (x - 1) * 3 + c] : 0
      row[1 + x * 3 + c] = (row[1 + x * 3 + c] + left) & 255
      assert.equal(row[1 + x * 3 + c], rgba[(y * w + x) * 4 + c])
    }
  }
  // The PDF: one page the paper's size, the same compressed rows as its image.
  const text = Buffer.from(await pdf.arrayBuffer()).toString('latin1')
  assert.match(text, /^%PDF-1\.4/)
  assert.match(text, /\/MediaBox \[0 0 1296\.00 1728\.00\]/)
  assert.match(text, new RegExp(`/Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /DecodeParms << /Predictor 15 /Colors 3 /BitsPerComponent 8 /Columns ${w} >>`))
  const startxref = Number(/startxref\n(\d+)/.exec(text)[1])
  assert.ok(text.slice(startxref).startsWith('xref'), 'startxref points at the table')
  const offsets = [...text.slice(startxref).matchAll(/(\d{10}) 00000 n/g)].map(m => Number(m[1]))
  offsets.forEach((o, i) => assert.ok(text.slice(o).startsWith(`${i + 1} 0 obj`), `object ${i + 1}'s offset`))
  await assert.rejects(new PosterEncoder(4, 4).finish({ dpi: 150, page: { w: 1, h: 1 } }), /rows/)
})

test('image credits: CC BY and CC BY-SA need one, public domain and CC0 don\'t', () => {
  for (const l of ['CC BY-SA 4.0', 'CC BY 3.0', 'CC-BY-SA-3.0', 'GFDL', 'CC BY-SA 2.5']) assert.ok(needsCredit(l), l)
  for (const l of ['Public domain', 'CC0', 'PD-self', '']) assert.ok(!needsCredit(l), l)
  assert.equal(creditsLine([], 'Image credits:'), '')
  assert.equal(creditsLine([{ name: 'Peace flag', author: 'Fibonacci', license: 'CC BY-SA 3.0' }], 'Image credits:'), 'Image credits: Peace flag: Fibonacci, CC BY-SA 3.0.')
})
