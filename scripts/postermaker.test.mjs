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

// ── Styles, sorts and picking (Sean's feedback, 2026-12) ────────────────────
const S = await src('utils/posterSort.ts')
const X = await src('utils/posterTexture.ts')
const { printUrl, pictureUrls } = await src('data/posterCountryFlags.ts')
const canada = () => {
  const mask = T.selectionMask(TAGS, { country: ['CA'] })
  return ALL.filter((_, i) => T.hasBit(mask, i))
}
const cmp = (a, b) => a.localeCompare(b)
const typeSort = list => S.sortFlags(list, 'type', { flag: f => f, name: f => f.title, compare: cmp, colors: () => null })

test('the limit is 500; past 200 the editor can say the flags print under an inch', () => {
  assert.equal(P.MAX_POSTER_FLAGS, 500)
  assert.equal(P.SMALL_FLAGS_FROM, 200)
  const code = read('src/components/PosterMakerScreen.tsx')
  assert.match(code, /n > SMALL_FLAGS_FROM && tileIn > 0 && tileIn < 1/)
})

test('smart order ("By type"): national, former national flags by date, subdivisions, cities, towns, the rest; A–Z inside', () => {
  const { items, groups } = typeSort(canada())
  assert.equal(items[0].key, 'country:CA', 'the country\'s own flag first')
  const order = ['national', 'historical', 'subdivision', 'city', 'town', 'other']
  const seen = groups.map(g => g.id)
  assert.deepEqual(seen, order.filter(k => seen.includes(k)), 'groups in order, each once')
  assert.ok(seen.includes('historical') && seen.includes('subdivision') && seen.includes('city') && seen.includes('other'))
  const hist = items.filter(f => S.kindGroupOf(f) === 'historical')
  for (let i = 1; i < hist.length; i++) assert.ok((hist[i - 1].years?.[0] ?? 1e9) <= (hist[i].years?.[0] ?? 1e9), 'historical: oldest first')
  const subs = items.filter(f => S.kindGroupOf(f) === 'subdivision').map(f => f.title)
  assert.deepEqual(subs, [...subs].sort(cmp), 'subdivisions A–Z')
  assert.equal(groups.reduce((a, g) => a + g.count, 0), items.length)
  // Presets keep the first in this order past the limit, and say how many they left out.
  const big = P.resolvePreset({ id: 'x', title: 'x', group: 'design', tags: { design: ['color:red'] } }, TAGS, az)
  assert.ok(big.flags.length <= P.MAX_POSTER_FLAGS)
  const ranks = big.flags.map(f => S.typeKey(f)[0])
  for (let i = 1; i < ranks.length; i++) assert.ok(ranks[i - 1] <= ranks[i], 'a preset in the smart order')
  // The picker's Add all and the default sort use it.
  assert.equal(L.DEFAULT_OPTIONS.sort, 'type')
  assert.match(read('src/components/PosterPicker.tsx'), /smartOrder\(addable,/)
  // By date: dated flags by their first year, undated last.
  const byDate = S.sortFlags(canada(), 'date', { flag: f => f, name: f => f.title, compare: cmp, colors: () => null }).items
  const years = byDate.map(f => f.years?.[0] ?? Infinity)
  for (let i = 1; i < years.length; i++) assert.ok(years[i - 1] <= years[i])
})

test('Hide dates: years and ranges in brackets come off a name, other brackets stay', () => {
  const cases = {
    'Canadian Red Ensign (1868–1921)': 'Canadian Red Ensign',
    'Republic of Canada (1837)': 'Republic of Canada',
    'Proposed flag of Canada by Ephrem Côté (1939)': 'Proposed flag of Canada by Ephrem Côté',
    'Flag (1965–present)': 'Flag',
    'Flag (c. 1500s–1707)': 'Flag',
    'Flag (1856–77, 1881–1902)': 'Flag',
    'Flag (since 1990)': 'Flag',
    'Four Leaves (proposed flag of Canada, 1964)': 'Four Leaves (proposed flag of Canada)',
    'Quebec (Fleurdelisé)': 'Quebec (Fleurdelisé)',
    'Patriote Movement (Lower Canada)': 'Patriote Movement (Lower Canada)',
    'Area 51 (Nevada)': 'Area 51 (Nevada)',
    '(1990)': '(1990)',
  }
  for (const [name, want] of Object.entries(cases)) assert.equal(S.stripDates(name), want, name)
})

test('Remove duplicates: the same picture twice keeps the first (Canada and the Maple Leaf Flag, Quebec twice)', () => {
  const list = typeSort(canada()).items
  const { kept, removed } = S.dedupeFlags(list, pictureUrls)
  assert.ok(removed.length >= 2, `${removed.length} removed`)
  assert.ok(kept.some(f => f.key === 'country:CA') && !kept.some(f => f.key === 'cx:CA:The Maple Leaf Flag'))
  assert.ok(kept.some(f => f.key === 'sub:ca-qc') && !kept.some(f => f.key === 'id:quebec'), 'the province stays, the second Quebec goes')
  const ids = kept.flatMap(f => pictureUrls(f).map(S.imageId))
  assert.equal(new Set(kept.map(f => S.imageId(f.url))).size, kept.length, 'no picture twice')
  assert.ok(ids.length >= kept.length)
  // The same Commons file under its two addresses, and our copy under the test site's base.
  assert.equal(S.imageId('https://commons.wikimedia.org/wiki/Special:FilePath/Flag%20of%20Quebec.svg'), S.imageId('https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Flag_of_Quebec.svg/640px-Flag_of_Quebec.svg.png'))
  assert.equal(S.imageId('/Global/cf/0123456789abcdef.svg'), S.imageId('/cf/0123456789abcdef.svg'))
  assert.equal(printUrl({ key: 'country:FR', url: '/flags/fr.svg' }), POSTER_COUNTRY_FLAGS.FR[1])
  // Both screens offer it.
  assert.match(read('src/components/PosterPicker.tsx'), /dedupeFlags\(pickedFlags, pictureUrls\)/)
  assert.match(read('src/components/PosterMakerScreen.tsx'), /dedupeFlags\(shown, i => pictureUrls\(i\.flag\)\)/)
})

test('the blocklist holds after sorting and removing duplicates', () => {
  const keys = ['hist:nazi-germany', 'country:DE', 'cx:AT:Anschluss (annexed by Nazi Germany)', 'country:CA', 'cx:CA:The Maple Leaf Flag', 'cx:DE:Nazi Germany']
  const flags = P.posterFlags(keys, BY_KEY)
  for (const sort of S.SORTS.map(s => s.id)) {
    const sorted = S.sortFlags(flags, sort, { flag: f => f, name: f => f.title, compare: cmp, colors: S.dataColors }).items
    const { kept } = S.dedupeFlags(sorted, pictureUrls)
    assert.ok(!sorted.some(B.isBlocked) && !kept.some(B.isBlocked), sort)
  }
  // Add all and the presets go through the same check.
  const nazi = P.resolvePreset({ id: 'x', title: 'x', group: 'history', tags: { country: ['DE'] } }, TAGS, az)
  assert.ok(nazi.blocked >= 1 && !nazi.flags.some(B.isBlocked))
  assert.match(read('src/components/PosterPicker.tsx'), /const addable = results\.hits\.filter\(f => f\.key && !set\.has\(f\.key\) && !isBlocked\(f\)\)/)
})

test('500 flags lay out inside the margins on every paper, in every arrangement', () => {
  const names = i => `${FLAGS[i % FLAGS.length].name} (19${String(i % 100).padStart(2, '0')})`
  const aspect = i => [1.5, 2, 1, 0.82, 2.55][i % 5]
  const groups = [{ label: 'National', count: 3 }, { label: 'Historical', count: 40 }, { label: 'Subdivisions', count: 157 }, { label: 'Cities', count: 300 }]
  for (const paper of L.PAPERS.map(p => p.id)) for (const arrangement of ['grid', 'circle', 'bands']) for (const labels of [true, false]) {
    const o = { ...L.DEFAULT_OPTIONS, paper, arrangement, labels, title: 'Everything Canada', frame: 'double', titleFont: 'caps' }
    const lay = L.layoutPoster(500, o, names, aspect, L.roughMeasure, 'Image credits: A: someone, CC BY-SA 4.0.', groups)
    const what = `${paper} ${arrangement}${labels ? ' with names' : ''}`
    assert.equal(lay.cells.length, 500, what)
    const inside = (x, y, w, h) => x >= lay.margin - 0.5 && y >= lay.margin - 0.5 && x + w <= lay.w - lay.margin + 0.5 && y + h <= lay.h - lay.margin + 0.5
    for (const c of lay.cells) {
      assert.ok(inside(c.x, c.y, c.w, c.h), `${what}: a tile outside the margin`)
      assert.ok(c.w > 20, `${what}: tiles ${c.w.toFixed(1)}px`)
      if (c.label) assert.ok(c.label.y + c.label.lines.length * c.label.lineH <= lay.h - lay.margin + 1, `${what}: a name below the margin`)
    }
    for (const h of lay.headings) assert.ok(inside(h.x, h.y, 1, h.lineH), `${what}: a heading outside`)
    // No two tiles overlap.
    const cs = [...lay.cells].sort((a, b) => a.y - b.y)
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length && cs[j].y < cs[i].y + cs[i].h; j++) {
      const a = cs[i], b = cs[j]
      assert.ok(a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5 || a.y + a.h <= b.y + 0.5, `${what}: tiles overlap`)
    }
    if (arrangement === 'bands') assert.equal(lay.headings.length, groups.length, `${what}: one name per bar`)
  }
})

test('styles: one tap sets their options; textures are seeded, the same in a strip as in the whole', () => {
  const st = id => L.POSTER_STYLES.find(s => s.id === id).set
  assert.deepEqual([st('modern').background, st('modern').shape, st('modern').labels], ['white', 'circle', false])
  assert.deepEqual([st('vintage').background, st('vintage').texture, st('vintage').fit, st('vintage').frame], ['parchment', 'vintage', 'true', 'thin'])
  assert.deepEqual([st('spectrum').sort, st('spectrum').labels], ['color', false])
  assert.deepEqual([st('classroom').sort, st('classroom').labels, st('classroom').background], ['az', true, 'white'])
  for (const s of L.POSTER_STYLES) assert.equal(L.styleOf({ ...L.DEFAULT_OPTIONS, ...s.set }).id, s.id)
  assert.equal(L.BACKGROUNDS.length, 12)
  for (const b of L.BACKGROUNDS) assert.match(b.bg + b.ink, /^#[0-9A-F]{6}#[0-9A-F]{6}$/i, b.id)
  // Textures: no pictures, the same paper every time, and a band of rows equals the same rows of the whole.
  const W = 240, H = 320
  for (const kind of X.TEXTURE_IDS) {
    const whole = new Uint8ClampedArray(W * H * 4), again = new Uint8ClampedArray(W * H * 4), band = new Uint8ClampedArray(W * 50 * 4)
    X.paintTexture(whole, W, H, [234, 219, 190], kind, W, H)
    X.paintTexture(again, W, H, [234, 219, 190], kind, W, H)
    assert.deepEqual(again, whole, `${kind}: seeded`)
    X.paintTexture(band, W, 50, [234, 219, 190], kind, W, H, 0, 137)
    assert.deepEqual(band, whole.subarray(137 * W * 4, 187 * W * 4), `${kind}: a strip is the whole's rows`)
    const values = new Set(); for (let p = 0; p < whole.length; p += 4) values.add(whole[p])
    if (kind === 'none') assert.equal(values.size, 1)
    else assert.ok(values.size > 4, `${kind}: it has a texture`)
  }
  assert.doesNotMatch(read('src/utils/posterTexture.ts'), /fetch\(|new Image|\.png|\.jpg/, 'made, not downloaded')
  assert.match(read('src/utils/posterRender.ts'), /paintTexture\(img\.data, cw, ch, rgbOf\(L\.background\.bg\), L\.texture, L\.w, L\.h, 0, y0, 1 \/ scale\)/)
  assert.match(read('src/components/PosterMakerScreen.tsx'), /paintTexture\(img\.data, w, h, rgbOf\(L\.background\.bg\), L\.texture, L\.w, L\.h, 0, 0, L\.w \/ w\)/)
})

test('color sort: spectrum order, a flag under its main color', () => {
  assert.deepEqual(S.FAMILIES.slice(0, 1), ['red'])
  assert.ok(S.FAMILIES.indexOf('orange') < S.FAMILIES.indexOf('yellow') && S.FAMILIES.indexOf('yellow') < S.FAMILIES.indexOf('green') && S.FAMILIES.indexOf('green') < S.FAMILIES.indexOf('blue'))
  assert.ok(S.FAMILIES.indexOf('blue') < S.FAMILIES.indexOf('black') && S.FAMILIES.indexOf('black') < S.FAMILIES.indexOf('white'))
  assert.equal(S.familyOfHex('#C8102E'), 'red'); assert.equal(S.familyOfHex('#0055A4'), 'blue'); assert.equal(S.familyOfHex('#FFFFFF'), 'white')
  const countries = ['JP', 'CA', 'IE', 'SE', 'FR', 'BR', 'NL', 'IT'].map(c => BY_KEY.get(`country:${c}`))
  const sorted = S.sortFlags(countries, 'color', { flag: f => f, name: f => f.title, compare: cmp, colors: S.dataColors })
  const main = sorted.items.map(f => S.mainFamily(S.dataColors(f)))
  const ranks = main.map(m => S.FAMILIES.indexOf(m))
  for (let i = 1; i < ranks.length; i++) assert.ok(ranks[i - 1] <= ranks[i], `${main}`)
  assert.notEqual(S.mainFamily(S.dataColors(BY_KEY.get('country:FR'))), 'white', 'France: under a color, not white')
  assert.equal(S.mainFamily(S.dataColors(BY_KEY.get('country:JP'))), 'red', 'Japan: under red, its only color')
})

test('SVGs are drawn without what would taint the export\'s canvas (a <foreignObject>, linked pictures)', async () => {
  const { canvasSafeSvg } = await src('utils/posterRender.ts')
  // The Canadian Red Ensigns (1921–1965) carry Inkscape's <foreignObject>: Chrome then can't read the rows back.
  const files = ['/cf/afd5fb6db6052cd8.svg', '/cf/0ddb0b4e3543cdd4.svg'].filter(f => fs.existsSync(path.join(ROOT, 'public', f)))
  assert.ok(files.length > 0)
  for (const f of files) {
    const raw = read(`public${f}`)
    assert.match(raw, /foreignObject/i)
    const safe = canvasSafeSvg(raw)
    assert.doesNotMatch(safe, /foreignObject/i, f)
    assert.match(safe, /<svg\b[\s\S]*<\/svg>\s*$/, `${f}: still a whole SVG`)
    assert.ok(safe.length > raw.length * 0.5, `${f}: the drawing stays`)
  }
  assert.equal(canvasSafeSvg('<svg><image href="https://x.org/a.png"/><rect/></svg>'), '<svg><rect/></svg>')
  assert.equal(canvasSafeSvg('<svg><image href="data:image/png;base64,AA"/></svg>'), '<svg><image href="data:image/png;base64,AA"/></svg>', 'embedded pictures stay')
  assert.match(read('src/utils/posterRender.ts'), /const svg = canvasSafeSvg\(await res\.text\(\)\)/)
})
