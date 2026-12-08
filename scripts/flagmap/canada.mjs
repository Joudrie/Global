// Flag Map: Canadian municipal flags beyond Wikidata's flag image (P41).
//
// Wikidata gives a flag (P41) to barely a hundred of Canada's census
// divisions and subdivisions, while the English and French Wikipedia articles
// of many more show one in their infobox (`image_flag`; `drapeau`). The
// article is found through the place's own Wikidata item, the one carrying its
// Statistics Canada code (P3012), never by its name: code → item → the item's
// article → its infobox's flag. Only a flag parameter is read (never the coat
// of arms, seal or logo beside it), and flags.mjs still keeps only files on
// Wikimedia Commons under a free licence (an article's local, non-free copy of
// a flag is never used).
//
// Which articles to read: DBpedia (dbpedia.org, fr.dbpedia.org), which
// extracts the same infobox parameters, says which of the items' articles have
// a flag parameter at all, so only those (a few hundred, not 8,000) are asked
// of the Wikipedia API, whose current text is what counts. Both are asked
// politely (fetchRetry honours Wikipedia's Retry-After) and cached: re-runs ask
// nothing again.
import { cached, sleep } from './common.mjs'
import { sgcKey, infoboxFlag, qid } from './match.mjs'

/** Every item with a Statistics Canada code (P3012), and its English and French Wikipedia articles. */
export const sgcItemsQuery = `
SELECT ?item ?id ?en ?fr WHERE {
  ?item wdt:P3012 ?id .
  OPTIONAL { ?enl schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?en }
  OPTIONAL { ?frl schema:about ?item ; schema:isPartOf <https://fr.wikipedia.org/> ; schema:name ?fr }
}`

const DBPEDIA = {
  en: { url: 'https://dbpedia.org/sparql', props: ['http://dbpedia.org/property/imageFlag', 'http://dbpedia.org/property/flagImage'] },
  fr: { url: 'http://fr.dbpedia.org/sparql', props: ['http://fr.dbpedia.org/property/drapeau'] },
}

/** The items (Wikidata ids) whose `lang` article DBpedia says has a flag parameter. */
async function dbpediaHasFlag(lang, items) {
  const { url, props } = DBPEDIA[lang]
  const out = new Set()
  for (let i = 0; i < items.length; i += 200) {
    const query = `SELECT DISTINCT ?w WHERE {
  VALUES ?w { ${items.slice(i, i + 200).map(q => `<http://www.wikidata.org/entity/${q}>`).join(' ')} }
  ?s <http://www.w3.org/2002/07/owl#sameAs> ?w ; ?p ?flag .
  FILTER(?p IN (${props.map(p => `<${p}>`).join(', ')}))
}`
    const got = await cached(url, {
      method: 'POST', body: new URLSearchParams({ query }).toString(), tries: 8,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json' },
    }, async r => (await r.json()).results.bindings.map(b => qid(b.w.value)), `dbpedia:${lang}:`)
    for (const q of got) out.add(q)
  }
  process.stderr.write(`dbpedia ${lang}: ${out.size} of ${items.length} articles have a flag parameter\n`)
  return out
}

/** The articles' current infobox flags: Map(title → file), 50 articles a request.
 *  Titles that redirect are followed (the asked title keys the answer). */
async function articleFlags(lang, titles) {
  const out = new Map()
  const list = [...new Set(titles)].sort()
  for (let i = 0; i < list.length; i += 50) {
    const batch = list.slice(i, i + 50)
    const body = new URLSearchParams({
      action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1',
      format: 'json', formatversion: '2', titles: batch.join('|'),
    }).toString()
    let fetched = false
    const got = await cached(`https://${lang}.wikipedia.org/w/api.php`, {
      method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, tries: 30,
    }, async r => {
      fetched = true
      const j = await r.json()
      const back = new Map()
      for (const n of j.query?.normalized ?? []) back.set(n.to, n.from)
      for (const n of j.query?.redirects ?? []) back.set(n.to, back.get(n.from) ?? n.from)
      const flags = {}
      for (const p of j.query?.pages ?? []) {
        const text = p.revisions?.[0]?.slots?.main?.content
        const file = text && infoboxFlag(text, lang)
        if (file) flags[back.get(p.title) ?? p.title] = file
      }
      return flags
    }, `infobox-flag:${lang}:`)
    for (const [t, f] of Object.entries(got)) out.set(t, f)
    if (fetched) await sleep(2000)
  }
  process.stderr.write(`wikipedia ${lang}: ${out.size} of ${list.length} articles show a flag\n`)
  return out
}

/** Rows ({ item, id, file, lang }) for each item with a Statistics Canada code
 *  whose English or French article shows a flag in its infobox (match.mjs →
 *  indexWikipedia, matchStatcanWikipedia). */
export async function wikipediaRows(sparql) {
  const items = await sparql(sgcItemsQuery)
  const rows = []
  for (const lang of ['en', 'fr']) {
    const withArticle = items.filter(x => x[lang])
    const has = await dbpediaHasFlag(lang, [...new Set(withArticle.map(x => qid(x.item.value)))].sort())
    const wanted = withArticle.filter(x => has.has(qid(x.item.value)))
    const flags = await articleFlags(lang, wanted.map(x => x[lang].value))
    for (const x of wanted) {
      const id = sgcKey(x.id.value), file = flags.get(x[lang].value)
      if (id && file) rows.push({ item: qid(x.item.value), id, file, lang })
    }
  }
  process.stderr.write(`wikipedia: ${rows.length} infobox flags for ${items.length} rows with a Statistics Canada code\n`)
  return rows
}

// ── Commons' own categories of municipal flags ──────────────────────────────
// A few flags are on Commons, in its "Flags of municipalities in <province>"
// categories, but neither on Wikidata nor in an article. Their files are named
// for their place ("Flag of Whistler.svg", "Kindersley SK Flag.svg"): the
// fallback by name, province and kind of municipality (match.mjs →
// flagFileName, matchStatcanName), for subdivisions nothing else gave a flag.
const PROVINCE_CATEGORY = {
  10: 'Newfoundland_and_Labrador', 11: 'Prince_Edward_Island', 12: 'Nova_Scotia', 13: 'New_Brunswick', 24: 'Quebec',
  35: 'Ontario', 46: 'Manitoba', 47: 'Saskatchewan', 48: 'Alberta', 59: 'British_Columbia', 60: 'Yukon',
  61: 'the_Northwest_Territories', 62: 'Nunavut',
}

/** The files in each province's categories of municipal flags (and its SVG
 *  ones), read from the category pages: [{ file, pr }]. */
export async function commonsCategoryFiles() {
  const out = []
  for (const [pr, name] of Object.entries(PROVINCE_CATEGORY)) {
    for (const cat of [`Flags_of_municipalities_in_${name}`, `SVG_flags_of_municipalities_of_${name}`]) {
      let fetched = false
      const files = await cached(`https://commons.wikimedia.org/wiki/Category:${cat}`, { headers: { Accept: 'text/html' }, tries: 6 }, async r => {
        fetched = true
        const html = await r.text()
        // (The gallery only: the files in the category itself, not those its subcategories name.)
        const gallery = html.slice(html.indexOf('id="mw-category-media"'))
        return [...new Set([...gallery.matchAll(/href="\/wiki\/File:([^"#?]+)"/g)].map(m => decodeURIComponent(m[1]).replace(/_/g, ' ')))]
      }, 'category:').catch(e => { if (/^404\b/.test(e.message)) return []; throw e })
      for (const file of files) out.push({ file, pr })
      if (fetched) await sleep(1000)
    }
  }
  process.stderr.write(`commons: ${out.length} files in the provinces' categories of municipal flags\n`)
  return out
}
