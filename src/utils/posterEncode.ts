// Poster Maker's PNG and PDF writer (utils/posterRender.ts). A print-size
// poster (3600 × 5400 px for 24 × 36 in at 150 dpi) is bigger than a phone's
// largest canvas (iOS Safari stops at 16.7 million pixels), so the poster is
// drawn a band at a time and its rows are fed here, compressed as they come.
// One compressed stream makes both files: the PNG's image data, and the PDF's
// image (FlateDecode with the PNG predictor reads the same bytes), so the PDF
// costs a few hundred bytes more. Works in the browser and in Node (the tests).

const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])

let CRC_TABLE: Uint32Array | null = null
function crcTable(): Uint32Array {
  if (CRC_TABLE) return CRC_TABLE
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return (CRC_TABLE = t)
}
/** CRC-32 of the bytes, continuing from `crc`. */
export function crc32(bytes: Uint8Array, crc = 0): number {
  const t = crcTable()
  let c = ~crc >>> 0
  for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  return ~c >>> 0
}

const u32 = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255])
const ascii = (s: string) => new TextEncoder().encode(s)

/** One PNG chunk: length, type, data, CRC. */
function chunk(type: string, data: Uint8Array): Uint8Array[] {
  const head = ascii(type)
  return [u32(data.length), head, data, u32(crc32(data, crc32(head)))]
}

/** A zlib stream written a piece at a time: CompressionStream("deflate") where
 *  the browser has it (zlib's format), else stored blocks (no compression,
 *  still a valid stream). */
class Zlib {
  private parts: Uint8Array[] = []
  private writer: WritableStreamDefaultWriter<BufferSource> | null = null
  private reading: Promise<void> | null = null
  private adlerA = 1
  private adlerB = 0
  private stored: boolean
  constructor() {
    this.stored = typeof CompressionStream === "undefined"
    if (this.stored) {
      this.parts.push(new Uint8Array([0x78, 0x01]))
      return
    }
    const cs = new CompressionStream("deflate")
    this.writer = cs.writable.getWriter()
    const reader = cs.readable.getReader()
    this.reading = (async () => {
      for (; ;) {
        const { done, value } = await reader.read()
        if (done) break
        this.parts.push(value as Uint8Array)
      }
    })()
  }
  async write(bytes: Uint8Array) {
    if (this.writer) { await this.writer.write(bytes as Uint8Array<ArrayBuffer>); return }
    // Stored blocks of at most 65,535 bytes, and the Adler-32 kept for the end.
    for (let at = 0; at < bytes.length; at += 65535) {
      const piece = bytes.subarray(at, Math.min(bytes.length, at + 65535))
      const len = piece.length
      this.parts.push(new Uint8Array([0, len & 255, len >>> 8, ~len & 255, (~len >>> 8) & 255]), piece.slice())
    }
    let a = this.adlerA, b = this.adlerB
    for (let i = 0; i < bytes.length; i++) { a = (a + bytes[i]) % 65521; b = (b + a) % 65521 }
    this.adlerA = a; this.adlerB = b
  }
  async end(): Promise<Uint8Array[]> {
    if (this.writer) {
      await this.writer.close()
      await this.reading
    } else {
      this.parts.push(new Uint8Array([1, 0, 0, 255, 255]), u32(((this.adlerB << 16) | this.adlerA) >>> 0))
    }
    return this.parts
  }
}

/**
 * A PNG and a PDF of one RGB picture, fed row by row (each row's RGBA, as
 * canvas getImageData gives it). `dpi` goes in the PNG (pHYs); the PDF's page
 * is `page` points (the paper's size).
 */
export class PosterEncoder {
  private z = new Zlib()
  private rows = 0
  readonly width: number
  readonly height: number
  constructor(width: number, height: number) {
    this.width = width; this.height = height
  }
  get rowsWritten() { return this.rows }
  /** Adds `count` rows from RGBA pixels (alpha is dropped: the poster is opaque). */
  async addRows(rgba: Uint8Array | Uint8ClampedArray, count: number) {
    const w = this.width
    // A band's rows go to the compressor together: one write per band, not per row.
    const out = new Uint8Array(count * (1 + w * 3))
    for (let r = 0; r < count; r++) {
      const row = out.subarray(r * (1 + w * 3), (r + 1) * (1 + w * 3))
      row[0] = 1 // the Sub filter: each byte minus the one to its left (flat colors become zeros)
      const src = r * w * 4
      let pr = 0, pg = 0, pb = 0
      for (let x = 0, s = src, d = 1; x < w; x++, s += 4, d += 3) {
        const cr = rgba[s], cg = rgba[s + 1], cb = rgba[s + 2]
        row[d] = (cr - pr) & 255; row[d + 1] = (cg - pg) & 255; row[d + 2] = (cb - pb) & 255
        pr = cr; pg = cg; pb = cb
      }
    }
    this.rows += count
    await this.z.write(out)
  }
  /** The finished files. */
  async finish(opts: { dpi: number; page: { w: number; h: number }; title?: string }): Promise<{ png: Blob; pdf: Blob }> {
    if (this.rows !== this.height) throw new Error(`rows: ${this.rows} of ${this.height}`)
    const data = await this.z.end()
    const ihdr = new Uint8Array(13)
    ihdr.set(u32(this.width), 0); ihdr.set(u32(this.height), 4)
    ihdr.set([8, 2, 0, 0, 0], 8) // 8 bits, RGB, deflate, adaptive filters, no interlace
    const ppm = Math.round(opts.dpi / 0.0254)
    const phys = new Uint8Array(9)
    phys.set(u32(ppm), 0); phys.set(u32(ppm), 4); phys[8] = 1
    // IDAT chunks of up to 1 MB, from the compressed parts.
    const idat: Uint8Array[] = []
    const MAX = 1 << 20
    let buf: Uint8Array[] = [], size = 0
    const flush = () => {
      if (!size) return
      const all = new Uint8Array(size)
      let at = 0
      for (const b of buf) { all.set(b, at); at += b.length }
      idat.push(...chunk("IDAT", all))
      buf = []; size = 0
    }
    for (const p of data) {
      for (let at = 0; at < p.length;) {
        const take = Math.min(p.length - at, MAX - size)
        buf.push(p.subarray(at, at + take)); size += take; at += take
        if (size >= MAX) flush()
      }
    }
    flush()
    const png = new Blob([PNG_SIGNATURE, ...chunk("IHDR", ihdr), ...chunk("pHYs", phys), ...idat, ...chunk("IEND", new Uint8Array(0))] as BlobPart[], { type: "image/png" })
    const pdf = pdfOf(data, this.width, this.height, opts.page, opts.title ?? "")
    return { png, pdf }
  }
}

/** A one-page PDF showing the compressed RGB rows (with their PNG filter bytes) over the whole page. */
function pdfOf(data: Uint8Array[], w: number, h: number, page: { w: number; h: number }, title: string): Blob {
  const length = data.reduce((n, p) => n + p.length, 0)
  const pw = page.w.toFixed(2), ph = page.h.toFixed(2)
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q\n`
  // The title as a PDF text string (UTF-16BE with its byte-order mark).
  const hex = [0xfe, 0xff, ...[...title].flatMap(ch => { const c = ch.codePointAt(0)!; return c > 0xffff ? [0xfffd >> 8, 0xfffd & 255] : [c >> 8, c & 255] })]
    .map(b => b.toString(16).padStart(2, "0")).join("")
  const parts: (string | Uint8Array)[] = []
  const offsets: number[] = []
  let at = 0
  const add = (p: string | Uint8Array) => { parts.push(p); at += typeof p === "string" ? new TextEncoder().encode(p).length : p.length }
  const obj = (n: number, body: string) => { offsets[n] = at; add(`${n} 0 obj\n${body}\nendobj\n`) }
  add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>")
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>")
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`)
  offsets[4] = at
  add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /DecodeParms << /Predictor 15 /Colors 3 /BitsPerComponent 8 /Columns ${w} >> /Length ${length} >>\nstream\n`)
  for (const p of data) add(p)
  add("\nendstream\nendobj\n")
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}endstream`)
  obj(6, `<< /Title <${hex}> /Producer (Globalio Poster Maker, globalio.app) >>`)
  const xref = at
  add(`xref\n0 7\n0000000000 65535 f \n${offsets.slice(1).map(o => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`)
  add(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  return new Blob(parts as BlobPart[], { type: "application/pdf" })
}
