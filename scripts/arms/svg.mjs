// A small SVG toolkit for scripts/arms/parts.mjs: an XML parser, a sanitizer
// (a whitelist of SVG elements and attributes; CSS resolved to attributes;
// <use> inlined; every shape carrying its own fill and stroke), and the path
// geometry used to measure and round shapes. No dependencies.

export const SVG_NS = 'http://www.w3.org/2000/svg'
const XLINK_NS = 'http://www.w3.org/1999/xlink'
const INKSCAPE_NS = 'http://www.inkscape.org/namespaces/inkscape'

// ── XML ──────────────────────────────────────────────────────────────────────
const XML_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
function decodeEntities(s, custom) {
  if (!s.includes('&')) return s
  return s.replace(/&(#x[0-9a-f]+|#\d+|[\w.-]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''
    }
    if (e in XML_ENTITIES) return XML_ENTITIES[e]
    if (custom && e in custom) return custom[e]
    return m
  })
}

/** Parses XML into { name, attrs, children, parent } elements and { text } nodes. */
export function parseXml(src) {
  const custom = {}
  const root = { name: '#document', attrs: {}, children: [], parent: null }
  let cur = root
  let i = 0
  const n = src.length
  const attrRe = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/y
  while (i < n) {
    const lt = src.indexOf('<', i)
    if (lt < 0) { pushText(src.slice(i)); break }
    if (lt > i) pushText(src.slice(i, lt))
    if (src.startsWith('<!--', lt)) {
      const end = src.indexOf('-->', lt + 4)
      i = end < 0 ? n : end + 3
    } else if (src.startsWith('<![CDATA[', lt)) {
      const end = src.indexOf(']]>', lt + 9)
      cur.children.push({ text: src.slice(lt + 9, end < 0 ? n : end), cdata: true })
      i = end < 0 ? n : end + 3
    } else if (src.startsWith('<!DOCTYPE', lt) || src.startsWith('<!doctype', lt)) {
      // Internal subset: Illustrator declares namespaces as entities (&ns_svg;).
      let j = lt + 9, depth = 0
      for (; j < n; j++) {
        if (src[j] === '[') depth++
        else if (src[j] === ']') depth--
        else if (src[j] === '>' && depth <= 0) break
      }
      for (const m of src.slice(lt, j).matchAll(/<!ENTITY\s+([\w.-]+)\s+(?:"([^"]*)"|'([^']*)')\s*>/g)) custom[m[1]] = m[2] ?? m[3]
      i = j + 1
    } else if (src[lt + 1] === '?' || src[lt + 1] === '!') {
      const end = src.indexOf('>', lt)
      i = end < 0 ? n : end + 1
    } else if (src[lt + 1] === '/') {
      const end = src.indexOf('>', lt)
      const name = src.slice(lt + 2, end).trim()
      // Close up to the matching element (tolerates stray end tags).
      let k = cur
      while (k && k !== root && k.name !== name) k = k.parent
      if (k && k !== root) cur = k.parent
      i = end < 0 ? n : end + 1
    } else {
      let j = lt + 1
      while (j < n && !/[\s/>]/.test(src[j])) j++
      const el = { name: src.slice(lt + 1, j), attrs: {}, children: [], parent: cur }
      for (;;) {
        while (j < n && /\s/.test(src[j])) j++
        if (src[j] === '/' || src[j] === '>' || j >= n) break
        attrRe.lastIndex = j
        const m = attrRe.exec(src)
        if (!m) { // a bare or broken attribute: skip a word
          while (j < n && !/[\s/>]/.test(src[j])) j++
          continue
        }
        el.attrs[m[1]] = decodeEntities(m[2] ?? m[3], custom)
        j = attrRe.lastIndex
      }
      const selfClose = src[j] === '/'
      i = src.indexOf('>', j) + 1 || n
      cur.children.push(el)
      if (!selfClose) cur = el
    }
  }
  function pushText(t) { cur.children.push({ text: decodeEntities(t, custom) }) }
  return root.children.find(c => c.name && /(^|:)svg$/.test(c.name)) ?? null
}

// ── Whitelists ───────────────────────────────────────────────────────────────
const SHAPES = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'])
const RESOURCES = new Set(['linearGradient', 'radialGradient', 'pattern', 'clipPath', 'mask', 'filter', 'marker'])
const FE = ['feBlend', 'feColorMatrix', 'feComponentTransfer', 'feComposite', 'feConvolveMatrix', 'feDiffuseLighting', 'feDisplacementMap', 'feDistantLight', 'feDropShadow', 'feFlood', 'feFuncA', 'feFuncB', 'feFuncG', 'feFuncR', 'feGaussianBlur', 'feMerge', 'feMergeNode', 'feMorphology', 'feOffset', 'fePointLight', 'feSpecularLighting', 'feSpotLight', 'feTile', 'feTurbulence']
const ELEMENTS = new Set(['svg', 'g', 'defs', 'symbol', 'use', 'switch', 'a', 'text', 'tspan', 'textPath', 'image', 'stop', 'title', ...SHAPES, ...RESOURCES, ...FE])
/** Dropped with everything inside them. */
const DROP = new Set(['script', 'foreignObject', 'metadata', 'desc', 'style', 'animate', 'animateMotion', 'animateTransform', 'animateColor', 'set', 'mpath', 'iframe', 'video', 'audio', 'canvas', 'handler', 'listener', 'link', 'cursor', 'font', 'font-face', 'glyph', 'missing-glyph', 'view', 'feImage', 'discard', 'solidcolor', 'hatch', 'meshgradient', 'color-profile'])

/** Presentation properties: from CSS, style="" or attributes. */
export const PROPS = new Set(['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'display', 'visibility', 'clip-path', 'clip-rule', 'mask', 'filter', 'stop-color', 'stop-opacity', 'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'font-stretch', 'text-anchor', 'letter-spacing', 'word-spacing', 'dominant-baseline', 'alignment-baseline', 'baseline-shift', 'text-decoration', 'writing-mode', 'paint-order', 'vector-effect', 'flood-color', 'flood-opacity', 'lighting-color', 'color-interpolation-filters', 'color-interpolation', 'shape-rendering', 'marker-start', 'marker-mid', 'marker-end', 'overflow', 'isolation', 'mix-blend-mode'])
const INHERITED = new Set(['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'visibility', 'clip-rule', 'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'font-stretch', 'text-anchor', 'letter-spacing', 'word-spacing', 'dominant-baseline', 'writing-mode', 'paint-order', 'color-interpolation-filters', 'color-interpolation', 'shape-rendering', 'marker-start', 'marker-mid', 'marker-end'])
/** Geometry and structural attributes, per element (beyond PROPS). */
const GEOMETRY = {
  svg: ['viewBox', 'width', 'height', 'x', 'y', 'preserveAspectRatio'],
  symbol: ['viewBox', 'width', 'height', 'x', 'y', 'preserveAspectRatio'],
  g: ['transform'], a: ['transform'], switch: ['transform'],
  use: ['href', 'x', 'y', 'width', 'height', 'transform'],
  path: ['d', 'transform', 'pathLength'],
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry', 'transform'],
  circle: ['cx', 'cy', 'r', 'transform'],
  ellipse: ['cx', 'cy', 'rx', 'ry', 'transform'],
  line: ['x1', 'y1', 'x2', 'y2', 'transform'],
  polyline: ['points', 'transform'], polygon: ['points', 'transform'],
  text: ['x', 'y', 'dx', 'dy', 'rotate', 'textLength', 'lengthAdjust', 'transform', 'xml:space'],
  tspan: ['x', 'y', 'dx', 'dy', 'rotate', 'textLength', 'lengthAdjust'],
  textPath: ['href', 'startOffset', 'method', 'spacing', 'side'],
  image: ['href', 'x', 'y', 'width', 'height', 'preserveAspectRatio', 'transform'],
  stop: ['offset'],
  linearGradient: ['href', 'x1', 'y1', 'x2', 'y2', 'gradientUnits', 'gradientTransform', 'spreadMethod'],
  radialGradient: ['href', 'cx', 'cy', 'r', 'fx', 'fy', 'fr', 'gradientUnits', 'gradientTransform', 'spreadMethod'],
  pattern: ['href', 'x', 'y', 'width', 'height', 'patternUnits', 'patternContentUnits', 'patternTransform', 'viewBox', 'preserveAspectRatio'],
  clipPath: ['clipPathUnits', 'transform'],
  mask: ['x', 'y', 'width', 'height', 'maskUnits', 'maskContentUnits'],
  filter: ['x', 'y', 'width', 'height', 'filterUnits', 'primitiveUnits'],
  marker: ['viewBox', 'refX', 'refY', 'markerWidth', 'markerHeight', 'markerUnits', 'orient', 'preserveAspectRatio'],
}
const FE_ATTRS = ['in', 'in2', 'result', 'x', 'y', 'width', 'height', 'stdDeviation', 'dx', 'dy', 'mode', 'operator', 'k1', 'k2', 'k3', 'k4', 'type', 'values', 'tableValues', 'slope', 'intercept', 'amplitude', 'exponent', 'offset', 'radius', 'baseFrequency', 'numOctaves', 'seed', 'stitchTiles', 'scale', 'xChannelSelector', 'yChannelSelector', 'surfaceScale', 'diffuseConstant', 'specularConstant', 'specularExponent', 'kernelUnitLength', 'azimuth', 'elevation', 'pointsAtX', 'pointsAtY', 'pointsAtZ', 'limitingConeAngle', 'z', 'order', 'kernelMatrix', 'divisor', 'bias', 'targetX', 'targetY', 'edgeMode', 'preserveAlpha', 'edgeMode']
for (const fe of FE) GEOMETRY[fe] = FE_ATTRS

// ── Colours ──────────────────────────────────────────────────────────────────
const NAMED = { aliceblue: 'f0f8ff', antiquewhite: 'faebd7', aqua: '00ffff', aquamarine: '7fffd4', azure: 'f0ffff', beige: 'f5f5dc', bisque: 'ffe4c4', black: '000000', blanchedalmond: 'ffebcd', blue: '0000ff', blueviolet: '8a2be2', brown: 'a52a2a', burlywood: 'deb887', cadetblue: '5f9ea0', chartreuse: '7fff00', chocolate: 'd2691e', coral: 'ff7f50', cornflowerblue: '6495ed', cornsilk: 'fff8dc', crimson: 'dc143c', cyan: '00ffff', darkblue: '00008b', darkcyan: '008b8b', darkgoldenrod: 'b8860b', darkgray: 'a9a9a9', darkgreen: '006400', darkgrey: 'a9a9a9', darkkhaki: 'bdb76b', darkmagenta: '8b008b', darkolivegreen: '556b2f', darkorange: 'ff8c00', darkorchid: '9932cc', darkred: '8b0000', darksalmon: 'e9967a', darkseagreen: '8fbc8f', darkslateblue: '483d8b', darkslategray: '2f4f4f', darkslategrey: '2f4f4f', darkturquoise: '00ced1', darkviolet: '9400d3', deeppink: 'ff1493', deepskyblue: '00bfff', dimgray: '696969', dimgrey: '696969', dodgerblue: '1e90ff', firebrick: 'b22222', floralwhite: 'fffaf0', forestgreen: '228b22', fuchsia: 'ff00ff', gainsboro: 'dcdcdc', ghostwhite: 'f8f8ff', gold: 'ffd700', goldenrod: 'daa520', gray: '808080', grey: '808080', green: '008000', greenyellow: 'adff2f', honeydew: 'f0fff0', hotpink: 'ff69b4', indianred: 'cd5c5c', indigo: '4b0082', ivory: 'fffff0', khaki: 'f0e68c', lavender: 'e6e6fa', lavenderblush: 'fff0f5', lawngreen: '7cfc00', lemonchiffon: 'fffacd', lightblue: 'add8e6', lightcoral: 'f08080', lightcyan: 'e0ffff', lightgoldenrodyellow: 'fafad2', lightgray: 'd3d3d3', lightgreen: '90ee90', lightgrey: 'd3d3d3', lightpink: 'ffb6c1', lightsalmon: 'ffa07a', lightseagreen: '20b2aa', lightskyblue: '87cefa', lightslategray: '778899', lightslategrey: '778899', lightsteelblue: 'b0c4de', lightyellow: 'ffffe0', lime: '00ff00', limegreen: '32cd32', linen: 'faf0e6', magenta: 'ff00ff', maroon: '800000', mediumaquamarine: '66cdaa', mediumblue: '0000cd', mediumorchid: 'ba55d3', mediumpurple: '9370db', mediumseagreen: '3cb371', mediumslateblue: '7b68ee', mediumspringgreen: '00fa9a', mediumturquoise: '48d1cc', mediumvioletred: 'c71585', midnightblue: '191970', mintcream: 'f5fffa', mistyrose: 'ffe4e1', moccasin: 'ffe4b5', navajowhite: 'ffdead', navy: '000080', oldlace: 'fdf5e6', olive: '808000', olivedrab: '6b8e23', orange: 'ffa500', orangered: 'ff4500', orchid: 'da70d6', palegoldenrod: 'eee8aa', palegreen: '98fb98', paleturquoise: 'afeeee', palevioletred: 'db7093', papayawhip: 'ffefd5', peachpuff: 'ffdab9', peru: 'cd853f', pink: 'ffc0cb', plum: 'dda0dd', powderblue: 'b0e0e6', purple: '800080', rebeccapurple: '663399', red: 'ff0000', rosybrown: 'bc8f8f', royalblue: '4169e1', saddlebrown: '8b4513', salmon: 'fa8072', sandybrown: 'f4a460', seagreen: '2e8b57', seashell: 'fff5ee', sienna: 'a0522d', silver: 'c0c0c0', skyblue: '87ceeb', slateblue: '6a5acd', slategray: '708090', slategrey: '708090', snow: 'fffafa', springgreen: '00ff7f', steelblue: '4682b4', tan: 'd2b48c', teal: '008080', thistle: 'd8bfd8', tomato: 'ff6347', turquoise: '40e0d0', violet: 'ee82ee', wheat: 'f5deb3', white: 'ffffff', whitesmoke: 'f5f5f5', yellow: 'ffff00', yellowgreen: '9acd32' }
const clamp255 = v => Math.max(0, Math.min(255, Math.round(v)))
const hex2 = v => clamp255(v).toString(16).padStart(2, '0')
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p }
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]
}
/** "#rrggbb" for any CSS colour; { alpha } when it has one; null for none/unknown. */
export function parseColour(v) {
  if (v == null) return null
  v = String(v).trim().toLowerCase().replace(/\s*!important$/, '')
  let m
  if ((m = v.match(/^#([0-9a-f]{3,8})$/))) {
    let h = m[1]
    if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('')
    if (h.length === 6) return { hex: '#' + h, alpha: 1 }
    if (h.length === 8) return { hex: '#' + h.slice(0, 6), alpha: parseInt(h.slice(6), 16) / 255 }
    return null
  }
  if (v in NAMED) return { hex: '#' + NAMED[v], alpha: 1 }
  if ((m = v.match(/^rgba?\(\s*([^)]*)\)$/))) {
    const parts = m[1].split(/[\s,/]+/).filter(Boolean)
    if (parts.length < 3) return null
    const c = parts.slice(0, 3).map(p => p.endsWith('%') ? parseFloat(p) * 2.55 : parseFloat(p))
    const a = parts[3] == null ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3])
    if (c.some(x => !Number.isFinite(x))) return null
    return { hex: '#' + c.map(hex2).join(''), alpha: Number.isFinite(a) ? a : 1 }
  }
  if ((m = v.match(/^hsla?\(\s*([^)]*)\)$/))) {
    const parts = m[1].split(/[\s,/]+/).filter(Boolean)
    if (parts.length < 3) return null
    const rgb = hslToRgb(parseFloat(parts[0]), parseFloat(parts[1]) / 100, parseFloat(parts[2]) / 100)
    const a = parts[3] == null ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3])
    return { hex: '#' + rgb.map(hex2).join(''), alpha: Number.isFinite(a) ? a : 1 }
  }
  return null
}
export const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
export const colourDistance = (a, b) => { const x = rgbOf(a), y = rgbOf(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) }

// ── CSS ──────────────────────────────────────────────────────────────────────
export function parseDeclarations(text) {
  const out = {}
  for (const decl of String(text).replace(/\/\*[\s\S]*?\*\//g, '').split(';')) {
    const k = decl.indexOf(':')
    if (k < 0) continue
    const prop = decl.slice(0, k).trim().toLowerCase()
    let val = decl.slice(k + 1).trim()
    const important = /!\s*important$/i.test(val)
    val = val.replace(/!\s*important$/i, '').trim()
    if (prop && val) out[prop] = { val, important }
  }
  return out
}
/** Simple selectors only: tag, .class, #id, compounds of them, and lists. */
function parseCss(text) {
  const rules = []
  text = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--|-->/g, '')
  // Drop at-rules (@import, @font-face, @media…) with their blocks.
  text = text.replace(/@[\w-]+[^{;]*;/g, '')
  let order = 0
  for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls = parseDeclarations(m[2])
    for (let sel of m[1].split(',')) {
      sel = sel.trim()
      if (!sel || sel.startsWith('@')) continue
      // Descendant selectors: match on the last compound only (rare in SVGs).
      const last = sel.split(/[\s>+~]+/).pop()
      const parsed = { tag: null, ids: [], classes: [], universal: false }
      const re = /([#.]?)([\w-]+|\*)/g
      let ok = true, mm, consumed = 0
      while ((mm = re.exec(last))) {
        if (mm.index !== consumed) { ok = false; break }
        consumed = re.lastIndex
        if (mm[2] === '*') parsed.universal = true
        else if (mm[1] === '#') parsed.ids.push(mm[2])
        else if (mm[1] === '.') parsed.classes.push(mm[2])
        else parsed.tag = mm[2]
      }
      if (!ok || consumed !== last.length) continue // pseudo-classes, attribute selectors: skip
      const spec = parsed.ids.length * 100 + parsed.classes.length * 10 + (parsed.tag ? 1 : 0)
      rules.push({ sel: parsed, spec, order: order++, decls })
    }
  }
  return rules
}
const matches = (sel, el, classes) =>
  (!sel.tag || sel.tag === el.name) && sel.ids.every(id => el.attrs.id === id) && sel.classes.every(c => classes.has(c))

// ── Transforms ───────────────────────────────────────────────────────────────
export const IDENTITY = [1, 0, 0, 1, 0, 0]
export const multiply = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
]
export const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
export function parseTransform(s) {
  let m = IDENTITY
  if (!s) return m
  for (const t of String(s).matchAll(/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g)) {
    const a = (t[2].match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi) ?? []).map(Number)
    let n = IDENTITY
    switch (t[1]) {
      case 'matrix': if (a.length >= 6) n = a.slice(0, 6); break
      case 'translate': n = [1, 0, 0, 1, a[0] ?? 0, a[1] ?? 0]; break
      case 'scale': n = [a[0] ?? 1, 0, 0, a[1] ?? a[0] ?? 1, 0, 0]; break
      case 'rotate': {
        const r = (a[0] ?? 0) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r)
        n = [c, sn, -sn, c, 0, 0]
        if (a.length >= 3) n = multiply(multiply([1, 0, 0, 1, a[1], a[2]], n), [1, 0, 0, 1, -a[1], -a[2]])
        break
      }
      case 'skewX': n = [1, 0, Math.tan((a[0] ?? 0) * Math.PI / 180), 1, 0, 0]; break
      case 'skewY': n = [1, Math.tan((a[0] ?? 0) * Math.PI / 180), 0, 1, 0, 0]; break
    }
    m = multiply(m, n)
  }
  return m
}
export const scaleOf = m => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1e-9
const isIdentity = m => m.every((v, i) => Math.abs(v - IDENTITY[i]) < 1e-9)
const sig = (v, digits = 6) => {
  if (Math.abs(v) < 1e-9) return '0'
  const s = Number(v.toPrecision(digits)).toString()
  return s.replace(/^(-?)0\./, '$1.')
}
export const formatMatrix = m => isIdentity(m) ? null
  : (m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1) ? `translate(${sig(m[4])} ${sig(m[5])})`
    : `matrix(${m.map(v => sig(v)).join(' ')})`

// ── Paths ────────────────────────────────────────────────────────────────────
const PARAMS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }
/** Absolute segments: M, L, C, Q, A, Z (H/V become L; S/T become C/Q). */
export function parsePath(d) {
  const segs = []
  if (!d) return segs
  const s = String(d)
  let i = 0
  const n = s.length
  const skip = () => { while (i < n && /[\s,]/.test(s[i])) i++ }
  const numRe = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y
  const num = () => { skip(); numRe.lastIndex = i; const m = numRe.exec(s); if (!m) return null; i = numRe.lastIndex; return Number(m[0]) }
  const flag = () => { skip(); const c = s[i]; if (c === '0' || c === '1') { i++; return c === '1' ? 1 : 0 } return null }
  let x = 0, y = 0, sx = 0, sy = 0, cmd = null, lastCtrl = null, lastQ = null
  while (i < n) {
    skip()
    if (i >= n) break
    if (/[a-zA-Z]/.test(s[i])) { cmd = s[i++]; if (!(cmd.toLowerCase() in PARAMS)) break }
    else if (cmd === null) break
    const lc = cmd.toLowerCase(), rel = cmd !== cmd.toUpperCase()
    if (lc === 'z') { segs.push({ c: 'Z' }); x = sx; y = sy; lastCtrl = lastQ = null; cmd = null; continue }
    const args = []
    for (let k = 0; k < PARAMS[lc]; k++) {
      const v = lc === 'a' && (k === 3 || k === 4) ? flag() : num()
      if (v === null) { i = n; break }
      args.push(v)
    }
    if (args.length < PARAMS[lc]) break
    const ox = rel ? x : 0, oy = rel ? y : 0
    switch (lc) {
      case 'm': x = args[0] + ox; y = args[1] + oy; sx = x; sy = y; segs.push({ c: 'M', x, y }); cmd = rel ? 'l' : 'L'; lastCtrl = lastQ = null; break
      case 'l': x = args[0] + ox; y = args[1] + oy; segs.push({ c: 'L', x, y }); lastCtrl = lastQ = null; break
      case 'h': x = args[0] + (rel ? x : 0); segs.push({ c: 'L', x, y }); lastCtrl = lastQ = null; break
      case 'v': y = args[0] + (rel ? y : 0); segs.push({ c: 'L', x, y }); lastCtrl = lastQ = null; break
      case 'c': {
        const seg = { c: 'C', x1: args[0] + ox, y1: args[1] + oy, x2: args[2] + ox, y2: args[3] + oy, x: args[4] + ox, y: args[5] + oy }
        segs.push(seg); x = seg.x; y = seg.y; lastCtrl = [seg.x2, seg.y2]; lastQ = null; break
      }
      case 's': {
        const [cx, cy] = lastCtrl ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y]
        const seg = { c: 'C', x1: cx, y1: cy, x2: args[0] + ox, y2: args[1] + oy, x: args[2] + ox, y: args[3] + oy }
        segs.push(seg); x = seg.x; y = seg.y; lastCtrl = [seg.x2, seg.y2]; lastQ = null; break
      }
      case 'q': {
        const seg = { c: 'Q', x1: args[0] + ox, y1: args[1] + oy, x: args[2] + ox, y: args[3] + oy }
        segs.push(seg); x = seg.x; y = seg.y; lastQ = [seg.x1, seg.y1]; lastCtrl = null; break
      }
      case 't': {
        const [cx, cy] = lastQ ? [2 * x - lastQ[0], 2 * y - lastQ[1]] : [x, y]
        const seg = { c: 'Q', x1: cx, y1: cy, x: args[0] + ox, y: args[1] + oy }
        segs.push(seg); x = seg.x; y = seg.y; lastQ = [cx, cy]; lastCtrl = null; break
      }
      case 'a': {
        const seg = { c: 'A', rx: Math.abs(args[0]), ry: Math.abs(args[1]), rot: args[2], large: args[3], sweep: args[4], x: args[5] + ox, y: args[6] + oy }
        segs.push(seg); x = seg.x; y = seg.y; lastCtrl = lastQ = null; break
      }
    }
  }
  return segs
}

/** Points along an arc (endpoint parameterisation, SVG spec F.6.5). */
function arcPoints(x1, y1, seg, steps = 12) {
  let { rx, ry } = seg
  const { x: x2, y: y2, large, sweep } = seg
  if (!rx || !ry) return [[x2, y2]]
  const phi = seg.rot * Math.PI / 180, cp = Math.cos(phi), sp = Math.sin(phi)
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2
  const x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam) }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
  let co = Math.sqrt(Math.max(0, num / den)) * (large === sweep ? -1 : 1)
  if (!Number.isFinite(co)) co = 0
  const cxp = co * rx * y1p / ry, cyp = -co * ry * x1p / rx
  const cx = cp * cxp - sp * cyp + (x1 + x2) / 2, cy = sp * cxp + cp * cyp + (y1 + y2) / 2
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
  if (!sweep && dt > 0) dt -= 2 * Math.PI
  if (sweep && dt < 0) dt += 2 * Math.PI
  const pts = []
  for (let k = 1; k <= steps; k++) {
    const t = t1 + dt * k / steps
    pts.push([cx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp, cy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp])
  }
  return pts
}
/** Subpaths as polylines (curves sampled), in the path's own coordinates. */
export function flatten(segs, steps = 8) {
  const polys = []
  let poly = null, x = 0, y = 0, sx = 0, sy = 0
  for (const g of segs) {
    if (g.c === 'M') { poly = [[g.x, g.y]]; polys.push(poly); x = sx = g.x; y = sy = g.y; continue }
    if (!poly) { poly = [[x, y]]; polys.push(poly) }
    if (g.c === 'Z') { poly.closed = true; x = sx; y = sy; poly = null; continue }
    if (g.c === 'L') poly.push([g.x, g.y])
    else if (g.c === 'C') {
      for (let k = 1; k <= steps; k++) {
        const t = k / steps, u = 1 - t
        poly.push([u * u * u * x + 3 * u * u * t * g.x1 + 3 * u * t * t * g.x2 + t * t * t * g.x, u * u * u * y + 3 * u * u * t * g.y1 + 3 * u * t * t * g.y2 + t * t * t * g.y])
      }
    } else if (g.c === 'Q') {
      for (let k = 1; k <= steps; k++) {
        const t = k / steps, u = 1 - t
        poly.push([u * u * x + 2 * u * t * g.x1 + t * t * g.x, u * u * y + 2 * u * t * g.y1 + t * t * g.y])
      }
    } else if (g.c === 'A') poly.push(...arcPoints(x, y, g))
    x = g.x; y = g.y
  }
  return polys
}

const fmt = (v, dec) => {
  let s = (Math.round(v * 10 ** dec) / 10 ** dec).toFixed(dec)
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '')
  if (s === '-0') s = '0'
  return s.replace(/^(-?)0\./, '$1.')
}
/** Compact relative path data, rounded to `dec` decimals without drift. */
export function formatPath(segs, dec) {
  const r = v => Math.round(v * 10 ** dec) / 10 ** dec
  let out = '', last = '', x = 0, y = 0, sx = 0, sy = 0, prevNum = ''
  const emit = (cmd, nums) => {
    let s = ''
    if (cmd !== last || cmd === 'm') { s += cmd; prevNum = '' }
    for (const v of nums) {
      const t = typeof v === 'string' ? v : fmt(v, dec)
      if (prevNum && !t.startsWith('-') && !(t.startsWith('.') && prevNum.includes('.') && !/e/i.test(prevNum))) s += ' '
      s += t
      prevNum = t
    }
    out += s
    last = cmd
  }
  for (const g of segs) {
    if (g.c === 'Z') { if (last !== 'z') emit('z', []); x = sx; y = sy; continue }
    const nx = r(g.x), ny = r(g.y)
    if (g.c === 'M') { emit('m', [nx - x, ny - y]); x = sx = nx; y = sy = ny; continue }
    if (g.c === 'L') {
      if (nx === x && ny === y) continue
      if (ny === y) emit('h', [nx - x])
      else if (nx === x) emit('v', [ny - y])
      else emit('l', [nx - x, ny - y])
    } else if (g.c === 'C') emit('c', [r(g.x1) - x, r(g.y1) - y, r(g.x2) - x, r(g.y2) - y, nx - x, ny - y])
    else if (g.c === 'Q') emit('q', [r(g.x1) - x, r(g.y1) - y, nx - x, ny - y])
    else if (g.c === 'A') emit('a', [g.rx, g.ry, fmt(g.rot, 2), g.large ? '1' : '0', g.sweep ? '1' : '0', nx - x, ny - y])
    x = nx; y = ny
  }
  return out
}

const len = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0 }
/** Basic shapes as path segments. */
export function shapeToSegs(el) {
  const a = el.attrs
  switch (el.name) {
    case 'path': return parsePath(a.d)
    case 'rect': {
      const x = len(a.x), y = len(a.y), w = len(a.width), h = len(a.height)
      if (w <= 0 || h <= 0) return []
      let rx = a.rx != null ? len(a.rx) : a.ry != null ? len(a.ry) : 0
      let ry = a.ry != null ? len(a.ry) : rx
      rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2)
      if (!rx || !ry) return [{ c: 'M', x, y }, { c: 'L', x: x + w, y }, { c: 'L', x: x + w, y: y + h }, { c: 'L', x, y: y + h }, { c: 'Z' }]
      const A = (ex, ey) => ({ c: 'A', rx, ry, rot: 0, large: 0, sweep: 1, x: ex, y: ey })
      return [{ c: 'M', x: x + rx, y }, { c: 'L', x: x + w - rx, y }, A(x + w, y + ry), { c: 'L', x: x + w, y: y + h - ry }, A(x + w - rx, y + h),
        { c: 'L', x: x + rx, y: y + h }, A(x, y + h - ry), { c: 'L', x, y: y + ry }, A(x + rx, y), { c: 'Z' }]
    }
    case 'circle': case 'ellipse': {
      const cx = len(a.cx), cy = len(a.cy)
      const rx = el.name === 'circle' ? len(a.r) : len(a.rx ?? a.ry), ry = el.name === 'circle' ? len(a.r) : len(a.ry ?? a.rx)
      if (rx <= 0 || ry <= 0) return []
      const A = (ex, ey) => ({ c: 'A', rx, ry, rot: 0, large: 0, sweep: 1, x: ex, y: ey })
      return [{ c: 'M', x: cx - rx, y: cy }, A(cx, cy - ry), A(cx + rx, cy), A(cx, cy + ry), A(cx - rx, cy), { c: 'Z' }]
    }
    case 'line': return [{ c: 'M', x: len(a.x1), y: len(a.y1) }, { c: 'L', x: len(a.x2), y: len(a.y2) }]
    case 'polyline': case 'polygon': {
      const v = (String(a.points ?? '').match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi) ?? []).map(Number)
      const segs = []
      for (let k = 0; k + 1 < v.length; k += 2) segs.push({ c: k ? 'L' : 'M', x: v[k], y: v[k + 1] })
      if (el.name === 'polygon' && segs.length) segs.push({ c: 'Z' })
      return segs
    }
  }
  return []
}

// ── Sanitizing ───────────────────────────────────────────────────────────────
const LABEL_KEY = 'data-label'
/** True for ids and labels that say nothing ("g1234", "path5", "Layer_1", "XMLID_12_"). */
export function cleanLabel(raw) {
  if (!raw) return null
  let s = String(raw).replace(/_x([0-9a-f]{2})_/gi, (_, h) => String.fromCharCode(parseInt(h, 16))) // Illustrator escapes
  s = s.replace(/\s+/g, ' ').replace(/^#+/, '').replace(/_\d+_$/, '').replace(/[-_]?(\d+|copy\d*)$/i, '').replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim()
  if (!/\p{L}{3}/u.test(s)) return null
  const GENERIC = /^(svg|g|path|layer|group|grupo|groupe|gruppe|rect|circle|ellipse|polygon|polyline|line|use|text|tspan|defs|clip|clippath|mask|image|shape|object|element|xmlid|lay|calque|ebene|capa|camada|warstwa|laag|vrstva|sloj|шар|слой|réteg|kerros|sluoksnis|livello|nivel|layer\s*\d*|g\d+|path\d+|linear|radial|gradient|pattern|filter|stop|symbol|base|copy|untitled|new|default|main|background|foreground|outline|outlines|contour|contours|color|colour|colors|shading|shadow|shadows|highlights?|lines?|details?|fill|fills|stroke|strokes|black|white|red|blue|green|yellow|gold|silver|elements?|objects?|vector|drawing|art|artwork|svg\d+|sketch|frame\d*|layer\s*\w)$/iu
  const words = s.toLowerCase().split(/\s+/)
  if (words.every(w => GENERIC.test(w) || GENERIC.test(w.replace(/\d+$/, '')) || /^\d+$/.test(w) || w.length < 3)) return null
  if (/^[0-9a-f]{6,}$/i.test(s.replace(/\s/g, ''))) return null
  return s.length > 40 ? s.slice(0, 40).trim() : s
}

let warnings = []
/**
 * Sanitizes an SVG string into a tree of whitelisted elements. Every shape and
 * text ends up with explicit `fill` and `stroke` ("#rrggbb", "none" or
 * "url(#id)"); groups keep only structure (transform, opacity, clip-path,
 * mask, filter) and inherited non-paint properties. Gradients, clip paths,
 * masks, patterns, filters and markers move to `resources`.
 */
export function sanitize(svgText) {
  warnings = []
  const doc = parseXml(svgText)
  if (!doc) throw new Error('no <svg> element')
  // 1. Namespaces: keep SVG elements; xlink:href → href; labels kept as data-label.
  function convert(el, nsMap, parent) {
    const ns = { ...nsMap }
    for (const [k, v] of Object.entries(el.attrs)) {
      if (k === 'xmlns') ns[''] = v
      else if (k.startsWith('xmlns:')) ns[k.slice(6)] = v
    }
    const [prefix, local] = el.name.includes(':') ? el.name.split(':') : ['', el.name]
    const elNs = ns[prefix] ?? (prefix ? null : SVG_NS)
    if (elNs !== SVG_NS || DROP.has(local) || !ELEMENTS.has(local)) {
      if (local === 'style' && elNs === SVG_NS) return { style: el.children.map(c => c.text ?? '').join('') }
      return null
    }
    const out = { name: local, attrs: {}, children: [], parent }
    for (const [k, v] of Object.entries(el.attrs)) {
      if (k === 'xmlns' || k.startsWith('xmlns:')) continue
      if (k.includes(':')) {
        const [p, l] = k.split(':')
        const ans = ns[p] ?? (p === 'xml' ? 'xml' : null)
        if (ans === XLINK_NS && l === 'href') out.attrs.href ??= v
        else if (ans === INKSCAPE_NS && l === 'label') out.attrs[LABEL_KEY] = v
        else if (ans === 'xml' && l === 'space') out.attrs['xml:space'] = v
        continue
      }
      out.attrs[k] = v
    }
    if (el.attrs['aria-label'] && !out.attrs[LABEL_KEY]) out.attrs[LABEL_KEY] = el.attrs['aria-label']
    for (const c of el.children) {
      if (c.text != null) { if (['text', 'tspan', 'textPath', 'title'].includes(local)) out.children.push({ text: c.text }); continue }
      const k = convert(c, ns, out)
      if (!k) continue
      if (k.style != null) styles.push(k.style)
      else out.children.push(k)
    }
    // A group's <title> names it, like a label.
    const title = out.children.find(c => c.name === 'title')
    if (title) {
      if (!out.attrs[LABEL_KEY]) out.attrs[LABEL_KEY] = title.children.map(c => c.text ?? '').join('').trim()
      out.children = out.children.filter(c => c !== title)
    }
    return out
  }
  const styles = []
  const root = convert(doc, {}, null)

  // 2. CSS cascade: style="" > stylesheet (by specificity, then order) > attributes.
  const rules = parseCss(styles.join('\n'))
  walk(root, el => {
    const classes = new Set(String(el.attrs.class ?? '').split(/\s+/).filter(Boolean))
    const winners = {}
    for (const r of rules) {
      if (!r.sel.universal && !r.sel.tag && !r.sel.ids.length && !r.sel.classes.length) continue
      if (!matches(r.sel, el, classes)) continue
      for (const [p, d] of Object.entries(r.decls)) {
        const w = winners[p]
        const rank = [d.important ? 1 : 0, r.spec, r.order]
        if (!w || cmp(rank, w.rank) >= 0) winners[p] = { val: d.val, rank }
      }
    }
    const inline = el.attrs.style ? parseDeclarations(el.attrs.style) : {}
    for (const [p, w] of Object.entries(winners)) if (PROPS.has(p) && !(p in inline && !(w.rank[0] && !inline[p].important))) el.attrs[p] = w.val
    for (const [p, d] of Object.entries(inline)) if (PROPS.has(p) && !(winners[p]?.rank[0] && !d.important)) el.attrs[p] = d.val
    delete el.attrs.style
    delete el.attrs.class
    // Properties that only mean something on one kind of element.
    if (el.name !== 'stop') { delete el.attrs['stop-color']; delete el.attrs['stop-opacity'] }
    if (!el.name.startsWith('fe')) for (const k of ['flood-color', 'flood-opacity', 'lighting-color']) delete el.attrs[k]
    // Event handlers and anything else not on the whitelist.
    const keep = new Set(GEOMETRY[el.name] ?? [])
    for (const k of Object.keys(el.attrs)) {
      if (k === 'id' || k === LABEL_KEY) continue
      if (!PROPS.has(k) && !keep.has(k)) delete el.attrs[k]
    }
    for (const [k, v] of Object.entries(el.attrs)) if (typeof v === 'string' && /inherit/i.test(v.trim()) && v.trim().toLowerCase() === 'inherit') delete el.attrs[k]
    // Only same-document references, and embedded raster images.
    if (el.attrs.href != null) {
      const h = el.attrs.href.trim()
      if (el.name === 'image') { if (!/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(h)) el.drop = true }
      else if (!h.startsWith('#')) el.drop = true
    }
    for (const k of ['fill', 'stroke', 'clip-path', 'mask', 'filter', 'marker-start', 'marker-mid', 'marker-end']) {
      const v = el.attrs[k]
      if (v && /url\(/i.test(v) && !/url\(\s*['"]?#/i.test(v)) el.attrs[k] = k === 'fill' || k === 'stroke' ? (v.replace(/url\([^)]*\)\s*/i, '').trim() || 'none') : 'none'
    }
  })
  prune(root, el => el.drop)

  // 3. Ids, then <use> and <switch> inlined, <a> unwrapped, nested <svg> as groups.
  const ids = new Map()
  walk(root, el => { if (el.attrs.id && !ids.has(el.attrs.id)) ids.set(el.attrs.id, el) })
  const refId = v => refIdOf(v, true)
  function inline(el, depth) {
    for (let k = 0; k < el.children.length; k++) {
      const c = el.children[k]
      if (!c.name) continue
      if (c.name === 'use') {
        const target = ids.get(refId(c.attrs.href))
        if (!target || depth > 12 || RESOURCES.has(target.name) || isAncestor(target, c)) { el.children.splice(k--, 1); continue }
        const g = { name: 'g', attrs: {}, children: [], parent: el }
        for (const [p, v] of Object.entries(c.attrs)) if (PROPS.has(p) || p === 'id' || p === LABEL_KEY) g.attrs[p] = v
        let m = multiply(parseTransform(c.attrs.transform), [1, 0, 0, 1, len(c.attrs.x), len(c.attrs.y)])
        let clone
        if (target.name === 'symbol' || target.name === 'svg') {
          clone = { name: 'g', attrs: {}, children: target.children.map(ch => cloneTree(ch)), parent: g }
          for (const [p, v] of Object.entries(target.attrs)) if (PROPS.has(p)) clone.attrs[p] = v
          const vb = viewBoxOf(target)
          const w = c.attrs.width != null ? len(c.attrs.width) : target.attrs.width != null ? len(target.attrs.width) : vb?.[2]
          const h = c.attrs.height != null ? len(c.attrs.height) : target.attrs.height != null ? len(target.attrs.height) : vb?.[3]
          if (vb && w && h) m = multiply(m, viewBoxMatrix(vb, w, h, target.attrs.preserveAspectRatio))
        } else clone = cloneTree(target)
        delete clone.attrs.id
        clone.parent = g
        if (!g.attrs[LABEL_KEY] && target.attrs[LABEL_KEY]) g.attrs[LABEL_KEY] = target.attrs[LABEL_KEY]
        if (!g.attrs.id && target.attrs.id) g.attrs['data-ref'] = target.attrs.id
        const t = formatMatrix(m)
        if (t) g.attrs.transform = t
        g.children.push(clone)
        el.children[k] = g
        inline(g, depth + 1)
        continue
      }
      if (c.name === 'switch') {
        const first = c.children.find(ch => ch.name && !ch.attrs.requiredExtensions && !ch.attrs.systemLanguage)
        c.name = 'g'
        c.children = first ? [first] : []
      }
      if (c.name === 'a') c.name = 'g'
      if (c.name === 'svg') {
        const vb = viewBoxOf(c)
        let m = [1, 0, 0, 1, len(c.attrs.x), len(c.attrs.y)]
        const w = c.attrs.width != null ? len(c.attrs.width) : vb?.[2], h = c.attrs.height != null ? len(c.attrs.height) : vb?.[3]
        if (vb && w && h) m = multiply(m, viewBoxMatrix(vb, w, h, c.attrs.preserveAspectRatio))
        c.name = 'g'
        for (const k2 of ['viewBox', 'width', 'height', 'x', 'y', 'preserveAspectRatio']) delete c.attrs[k2]
        const t = formatMatrix(m)
        if (t) c.attrs.transform = t
      }
      inline(c, depth)
    }
  }
  inline(root, 0)

  // 4. Resources out of the tree; <defs> and <symbol> dropped (their shapes
  //    were only drawn through <use>, now inlined).
  const resources = new Map()
  function lift(el) {
    el.children = el.children.filter(c => {
      if (!c.name) return true
      if (RESOURCES.has(c.name)) { if (c.attrs.id) resources.set(c.attrs.id, c); lift(c); return false }
      if (c.name === 'defs' || c.name === 'symbol') { lift(c); return false }
      lift(c)
      return true
    })
  }
  lift(root)
  // Resources may hold <use> too (a clip path drawn from a shape).
  for (const r of resources.values()) inline(r, 0)
  // Gradient and pattern href chains: copy what's missing, then drop the href.
  const resolveHref = (r, seen = new Set()) => {
    const t = resources.get(refId(r.attrs.href))
    delete r.attrs.href
    if (!t || seen.has(t)) return
    seen.add(t)
    resolveHref(t, seen)
    for (const [k, v] of Object.entries(t.attrs)) if (k !== 'id' && !(k in r.attrs) && (GEOMETRY[r.name] ?? []).includes(k)) r.attrs[k] = v
    if (!r.children.some(c => c.name === 'stop' || (r.name === 'pattern' && c.name))) r.children = t.children.map(ch => cloneTree(ch))
  }
  for (const r of resources.values()) if (['linearGradient', 'radialGradient', 'pattern'].includes(r.name)) resolveHref(r)
  // Stops: explicit colour and opacity.
  for (const r of resources.values()) {
    if (r.name !== 'linearGradient' && r.name !== 'radialGradient') continue
    r.children = r.children.filter(c => c.name === 'stop')
    for (const s of r.children) {
      const c = parseColour(s.attrs['stop-color'] ?? 'black')
      s.attrs['stop-color'] = c ? c.hex : '#000000'
      const op = (s.attrs['stop-opacity'] != null ? len(s.attrs['stop-opacity']) : 1) * (c?.alpha ?? 1)
      if (op < 1) s.attrs['stop-opacity'] = String(+op.toFixed(3)); else delete s.attrs['stop-opacity']
      for (const k of Object.keys(s.attrs)) if (!['offset', 'stop-color', 'stop-opacity'].includes(k)) delete s.attrs[k]
    }
  }

  // 5. Paint: every shape gets its own fill and stroke; invisible things go.
  const paint = (v, ctx, which) => {
    if (v == null) return null
    v = String(v).trim()
    if (/^currentcolor$/i.test(v)) v = ctx.color ?? 'black'
    if (/^(none|transparent)$/i.test(v)) return { val: 'none' }
    const u = v.match(/^url\(\s*['"]?#([^'")]+)['"]?\s*\)\s*(.*)$/i)
    if (u) {
      const r = resources.get(u[1].trim())
      if (r && ['linearGradient', 'radialGradient', 'pattern'].includes(r.name)) {
        // One-colour gradients are plain colours (so recolouring finds them).
        if (r.name !== 'pattern') {
          const stops = r.children
          if (!stops.length) return { val: 'none' }
          const cols = new Set(stops.map(s => s.attrs['stop-color']))
          const ops = new Set(stops.map(s => s.attrs['stop-opacity'] ?? '1'))
          if (cols.size === 1 && ops.size === 1) return { val: [...cols][0], alpha: Number([...ops][0]) }
        }
        return { val: `url(#${u[1].trim()})`, ref: u[1].trim() }
      }
      return u[2] ? paint(u[2], ctx, which) : { val: 'none' }
    }
    const c = parseColour(v)
    if (!c) { warnings.push(`unknown ${which} "${v}"`); return null }
    return { val: c.hex, alpha: c.alpha }
  }
  function resolve(el, ctx) {
    const a = el.attrs
    if ((a.display ?? '').trim() === 'none') return false
    const own = {}
    for (const p of INHERITED) if (a[p] != null) own[p] = a[p]
    const next = { ...ctx, ...own }
    if (a.color != null) next.color = parseColour(a.color)?.hex ?? ctx.color
    const op = a.opacity != null ? len(a.opacity) : 1
    if (op <= 0.001) return false
    if (el.name === 'g' || el.name === 'svg') {
      el.children = el.children.filter(c => !c.name || resolve(c, next))
      // Paint lives on the shapes now.
      for (const p of ['fill', 'stroke', 'fill-opacity', 'stroke-opacity', 'color', 'visibility']) delete a[p]
      return el.children.some(c => c.name)
    }
    if (el.name === 'image') return (next.visibility ?? 'visible') === 'visible' && len(a.width) > 0 && len(a.height) > 0
    if ((next.visibility ?? 'visible').trim() !== 'visible' && el.name !== 'text') return false
    const fill = paint(next.fill ?? 'black', next, 'fill') ?? { val: '#000000' }
    const stroke = paint(next.stroke ?? 'none', next, 'stroke') ?? { val: 'none' }
    const fo = (next['fill-opacity'] != null ? len(next['fill-opacity']) : 1) * (fill.alpha ?? 1)
    const so = (next['stroke-opacity'] != null ? len(next['stroke-opacity']) : 1) * (stroke.alpha ?? 1)
    const sw = next['stroke-width'] != null ? len(next['stroke-width']) : 1
    const hasFill = fill.val !== 'none' && fo > 0.001
    const hasStroke = stroke.val !== 'none' && so > 0.001 && sw > 0
    a.fill = hasFill ? fill.val : 'none'
    a.stroke = hasStroke ? stroke.val : 'none'
    if (hasFill && fo < 1) a['fill-opacity'] = String(+fo.toFixed(3)); else delete a['fill-opacity']
    if (hasStroke && so < 1) a['stroke-opacity'] = String(+so.toFixed(3)); else delete a['stroke-opacity']
    delete a.color
    if (!hasStroke) for (const p of ['stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset']) if (a[p] != null && el.name !== 'text') delete a[p]
    if (el.name === 'text') {
      // tspans inherit from the text; their own paint is resolved the same way.
      walk(el, t => {
        if (t === el || t.name !== 'tspan') return
        for (const p of ['fill', 'stroke']) if (t.attrs[p] != null) { const pv = paint(t.attrs[p], next, p); t.attrs[p] = pv?.val ?? 'none' }
        delete t.attrs.color
      })
      el.children = el.children.filter(c => c.text != null || c.name === 'tspan' || c.name === 'textPath')
      const txt = textOf(el)
      return txt.trim().length > 0 && (hasFill || hasStroke || el.children.some(c => c.attrs?.fill && c.attrs.fill !== 'none'))
    }
    const markers = ['marker-start', 'marker-mid', 'marker-end'].some(k => next[k] && /url\(/.test(next[k]))
    if (markers) for (const k of ['marker-start', 'marker-mid', 'marker-end']) if (next[k] != null) a[k] = next[k]
    if (!hasFill && !hasStroke && !markers) return false
    return SHAPES.has(el.name) && shapeToSegs(el).length > 1
  }
  const visible = resolve(root, {})
  if (!visible) throw new Error('nothing visible')
  // Masks, patterns and markers paint too; clip paths only need their shapes.
  for (const r of resources.values()) {
    if (['mask', 'pattern', 'marker'].includes(r.name)) r.children = r.children.filter(c => !c.name || resolve(c, {}))
    else if (r.name === 'clipPath') {
      // A clip is geometry only: paint means nothing inside it.
      prune(r, c => (c.attrs.display ?? '').trim() === 'none')
      walk(r, c => { if (c !== r) for (const k of Object.keys(c.attrs)) if (/^(fill|stroke|opacity|color|paint-order|marker)/.test(k) && k !== 'fill-rule') delete c.attrs[k] })
    }
  }
  // References to resources that don't exist are dropped.
  const exists = v => { const id = refIdOf(v); return id && resources.has(id) }
  const drop = el => { for (const k of ['clip-path', 'mask', 'filter', 'marker-start', 'marker-mid', 'marker-end']) if (el.attrs[k] != null && !exists(el.attrs[k])) delete el.attrs[k] }
  walk(root, drop)
  for (const r of resources.values()) walk(r, drop)
  // Parent links, after all the cloning.
  const relink = el => { for (const c of el.children) if (c.name) { c.parent = el; relink(c) } }
  relink(root)
  root.parent = null
  return { root, resources, warnings: [...new Set(warnings)], labelKey: LABEL_KEY }
}

const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0 }
export function walk(el, fn) { fn(el); for (const c of el.children ?? []) if (c.name) walk(c, fn) }
function prune(el, pred) { el.children = el.children.filter(c => !c.name || !pred(c)); for (const c of el.children) if (c.name) prune(c, pred) }
const isAncestor = (a, el) => { for (let p = el; p; p = p.parent) if (p === a) return true; return false }
export function cloneTree(el, parent = null) {
  if (el.text != null) return { ...el }
  const c = { name: el.name, attrs: { ...el.attrs }, children: [], parent }
  c.children = el.children.map(ch => cloneTree(ch, c))
  return c
}
export const textOf = el => el.text != null ? el.text : (el.children ?? []).map(textOf).join('')
export function viewBoxOf(el) {
  const v = String(el.attrs.viewBox ?? '').trim().split(/[\s,]+/).map(Number)
  return v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0 ? v : null
}
export function viewBoxMatrix(vb, w, h, par = 'xMidYMid meet') {
  const [x, y, vw, vh] = vb
  if (/none/.test(par ?? '')) return [w / vw, 0, 0, h / vh, -x * w / vw, -y * h / vh]
  const s = /slice/.test(par ?? '') ? Math.max(w / vw, h / vh) : Math.min(w / vw, h / vh)
  const ax = /xMin/.test(par ?? '') ? 0 : /xMax/.test(par ?? '') ? 1 : 0.5
  const ay = /YMin/.test(par ?? '') ? 0 : /YMax/.test(par ?? '') ? 1 : 0.5
  return [s, 0, 0, s, -x * s + (w - vw * s) * ax, -y * s + (h - vh * s) * ay]
}
export { len as lengthOf }
/** The id in url(#id); for href="#id" pass href = true. */
export const refIdOf = (v, href = false) => { const m = href ? String(v ?? '').match(/^\s*#(.+)$/) : String(v ?? '').match(/url\(\s*['"]?#([^'")]+)['"]?\s*\)/); return m ? m[1].trim() : null }
export { SHAPES }

// ── Simplifying ──────────────────────────────────────────────────────────────
// Traced artwork draws a lion's mane in thousands of tiny curves. Each run of
// segments between corners is sampled and refitted with as few cubic Béziers
// as stay within `tol` of every sample (P. J. Schneider, "An algorithm for
// automatically fitting digitized curves", Graphics Gems, 1990); straight runs
// are thinned with Douglas–Peucker. Corners (a turn of more than 30°) stay
// where they are, and so does every subpath's start.
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]]
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]]
const mul2 = (a, k) => [a[0] * k, a[1] * k]
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1]
const norm2 = a => { const l = Math.hypot(a[0], a[1]); return l > 1e-12 ? [a[0] / l, a[1] / l] : [0, 0] }
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const bez = (b, t) => { const u = 1 - t; return [u * u * u * b[0][0] + 3 * u * u * t * b[1][0] + 3 * u * t * t * b[2][0] + t * t * t * b[3][0], u * u * u * b[0][1] + 3 * u * u * t * b[1][1] + 3 * u * t * t * b[2][1] + t * t * t * b[3][1]] }
const bezD = (b, t) => { const u = 1 - t; return [3 * (u * u * (b[1][0] - b[0][0]) + 2 * u * t * (b[2][0] - b[1][0]) + t * t * (b[3][0] - b[2][0])), 3 * (u * u * (b[1][1] - b[0][1]) + 2 * u * t * (b[2][1] - b[1][1]) + t * t * (b[3][1] - b[2][1]))] }
const bezDD = (b, t) => [6 * ((1 - t) * (b[2][0] - 2 * b[1][0] + b[0][0]) + t * (b[3][0] - 2 * b[2][0] + b[1][0])), 6 * ((1 - t) * (b[2][1] - 2 * b[1][1] + b[0][1]) + t * (b[3][1] - 2 * b[2][1] + b[1][1]))]

function fitCubic(pts, t1, t2, err2, depth = 0) {
  const n = pts.length
  const p0 = pts[0], p3 = pts[n - 1]
  if (n === 2 || depth > 40) {
    const d = dist2(p0, p3) / 3
    return [[p0, add2(p0, mul2(t1, d)), add2(p3, mul2(t2, d)), p3]]
  }
  let u = [0]
  for (let i = 1; i < n; i++) u.push(u[i - 1] + dist2(pts[i], pts[i - 1]))
  const L = u[n - 1] || 1
  u = u.map(v => v / L)
  const generate = () => {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0
    for (let i = 0; i < n; i++) {
      const t = u[i], s = 1 - t
      const b0 = s * s * s, b1 = 3 * s * s * t, b2 = 3 * s * t * t, b3 = t * t * t
      const a0 = mul2(t1, b1), a1 = mul2(t2, b2)
      c00 += dot2(a0, a0); c01 += dot2(a0, a1); c11 += dot2(a1, a1)
      const tmp = sub2(pts[i], add2(mul2(p0, b0 + b1), mul2(p3, b2 + b3)))
      x0 += dot2(a0, tmp); x1 += dot2(a1, tmp)
    }
    const det = c00 * c11 - c01 * c01
    let al = det ? (x0 * c11 - x1 * c01) / det : 0, ar = det ? (c00 * x1 - c01 * x0) / det : 0
    const seg = dist2(p0, p3), eps = 1e-6 * seg
    if (al < eps || ar < eps || al > seg * 3 || ar > seg * 3) al = ar = seg / 3
    return [p0, add2(p0, mul2(t1, al)), add2(p3, mul2(t2, ar)), p3]
  }
  const maxErr = b => {
    let max = 0, at = Math.floor(n / 2)
    for (let i = 1; i < n - 1; i++) { const q = bez(b, u[i]); const d = (q[0] - pts[i][0]) ** 2 + (q[1] - pts[i][1]) ** 2; if (d > max) { max = d; at = i } }
    return [max, at]
  }
  let b = generate()
  let [e, at] = maxErr(b)
  if (e <= err2) return [b]
  if (e <= err2 * 9) {
    for (let it = 0; it < 6; it++) {
      u = u.map((t, i) => {
        const q = sub2(bez(b, t), pts[i]), d1 = bezD(b, t), d2 = bezDD(b, t)
        const den = dot2(d1, d1) + dot2(q, d2)
        const v = den ? t - dot2(q, d1) / den : t
        return Math.min(1, Math.max(0, v))
      })
      b = generate();
      [e, at] = maxErr(b)
      if (e <= err2) return [b]
    }
  }
  at = Math.min(n - 2, Math.max(1, at))
  const tc = norm2(sub2(pts[at - 1], pts[at + 1]))
  return [...fitCubic(pts.slice(0, at + 1), t1, tc, err2, depth + 1), ...fitCubic(pts.slice(at), mul2(tc, -1), t2, err2, depth + 1)]
}
function douglasPeucker(pts, tol) {
  if (pts.length <= 2) return pts
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    const A = pts[a], B = pts[b], d = sub2(B, A), l = Math.hypot(d[0], d[1])
    let max = -1, at = -1
    for (let i = a + 1; i < b; i++) {
      const v = sub2(pts[i], A)
      const dd = l > 1e-12 ? Math.abs(v[0] * d[1] - v[1] * d[0]) / l : Math.hypot(v[0], v[1])
      if (dd > max) { max = dd; at = i }
    }
    if (max > tol) { keep[at] = 1; stack.push([a, at], [at, b]) }
  }
  return pts.filter((_, i) => keep[i])
}
/** Every point along the fitted curves lies within `tol` of the original polyline. */
function followsPolyline(curves, pts, tol) {
  const t2 = tol * tol
  const near = q => {
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], d = sub2(b, a), l2 = dot2(d, d)
      const t = l2 > 0 ? Math.max(0, Math.min(1, dot2(sub2(q, a), d) / l2)) : 0
      const p = add2(a, mul2(d, t))
      if ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 <= t2) return true
    }
    return false
  }
  for (const b of curves) for (let k = 1; k < 16; k++) if (!near(bez(b, k / 16))) return false
  return true
}
/** Segments with fewer, equivalent curves (within `tol`); unchanged when that wouldn't help. */
export function simplifyPath(segs, tol) {
  if (segs.length < 6 || !(tol > 0)) return segs
  const out = []
  let i = 0, x = 0, y = 0, sx = 0, sy = 0
  const err2 = tol * tol
  const startTan = (g, p) => norm2(g.c === 'C' ? (dist2([g.x1, g.y1], p) > 1e-9 ? sub2([g.x1, g.y1], p) : dist2([g.x2, g.y2], p) > 1e-9 ? sub2([g.x2, g.y2], p) : sub2([g.x, g.y], p)) : g.c === 'Q' ? sub2([g.x1, g.y1], p) : sub2([g.x, g.y], p))
  const endTan = (g, p) => norm2(g.c === 'C' ? (dist2([g.x2, g.y2], [g.x, g.y]) > 1e-9 ? sub2([g.x2, g.y2], [g.x, g.y]) : dist2([g.x1, g.y1], [g.x, g.y]) > 1e-9 ? sub2([g.x1, g.y1], [g.x, g.y]) : sub2(p, [g.x, g.y])) : g.c === 'Q' ? sub2([g.x1, g.y1], [g.x, g.y]) : sub2(p, [g.x, g.y]))
  while (i < segs.length) {
    const g = segs[i]
    if (g.c === 'M') { out.push(g); x = sx = g.x; y = sy = g.y; i++; continue }
    if (g.c === 'Z') { out.push(g); x = sx; y = sy; i++; continue }
    // A run: drawing segments until a corner, a Z or an M.
    const run = []
    let px = x, py = y, prevEnd = null, turned = 0
    const angle = v => Math.atan2(v[1], v[0])
    const turn = (a, b) => { let d = angle(b) - angle(a); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d }
    while (i < segs.length && segs[i].c !== 'M' && segs[i].c !== 'Z') {
      const s = segs[i]
      if (Math.hypot(s.x - px, s.y - py) < 1e-9 && s.c !== 'C') { i++; continue }
      const st = startTan(s, [px, py])
      if (prevEnd && run.length && dot2(st, mul2(prevEnd, -1)) < Math.cos(Math.PI / 6)) break
      // A run turns at most 150° (a thin sliver's round end is a U-turn no
      // single curve follows).
      const out = mul2(endTan(s, [px, py]), -1)
      if (run.length && Math.abs(turned + turn(prevEnd ? mul2(prevEnd, -1) : st, st) + turn(st, out)) > Math.PI * 5 / 6) break
      if (prevEnd) turned += turn(mul2(prevEnd, -1), st)
      turned += turn(st, out)
      run.push({ s, from: [px, py] })
      prevEnd = endTan(s, [px, py])
      px = s.x; py = s.y; i++
    }
    if (!run.length) continue // only zero-length segments before an M, a Z or the end
    if (run.length < 2) { for (const r of run) out.push(r.s); x = px; y = py; continue }
    const allLines = run.every(r => r.s.c === 'L')
    if (allLines) {
      const pts = douglasPeucker([run[0].from, ...run.map(r => [r.s.x, r.s.y])], tol)
      for (const p of pts.slice(1)) out.push({ c: 'L', x: p[0], y: p[1] })
    } else {
      const pts = [run[0].from]
      for (const r of run) {
        const sp = flatten([{ c: 'M', x: r.from[0], y: r.from[1] }, r.s], Math.min(12, Math.max(2, Math.ceil(dist2(r.from, [r.s.x, r.s.y]) / (tol * 4)))))[0].slice(1)
        for (const p of sp) if (dist2(p, pts[pts.length - 1]) > tol * 0.05) pts.push(p)
      }
      const end = [run[run.length - 1].s.x, run[run.length - 1].s.y]
      if (dist2(pts[pts.length - 1], end) > 1e-9) pts.push(end); else pts[pts.length - 1] = end
      const fitted = pts.length >= 2 ? fitCubic(pts, startTan(run[0].s, run[0].from), endTan(run[run.length - 1].s, run[run.length - 1].from), err2) : []
      if (fitted.length && fitted.length < run.length && followsPolyline(fitted, pts, tol * 1.5)) for (const b of fitted) out.push({ c: 'C', x1: b[1][0], y1: b[1][1], x2: b[2][0], y2: b[2][1], x: b[3][0], y: b[3][1] })
      else for (const r of run) out.push(r.s)
    }
    x = px; y = py
  }
  return out.length < segs.length ? out : segs
}

// ── Tidying ──────────────────────────────────────────────────────────────────
const DEFAULTS = { 'fill-rule': 'nonzero', 'clip-rule': 'nonzero', 'stroke-miterlimit': '4', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', 'stroke-dasharray': 'none', 'stroke-dashoffset': '0', 'stroke-width': '1', opacity: '1', 'fill-opacity': '1', 'stroke-opacity': '1', visibility: 'visible', display: 'inline', 'font-style': 'normal', 'font-weight': 'normal', 'font-variant': 'normal', 'font-stretch': 'normal', 'text-anchor': 'start', 'letter-spacing': 'normal', 'word-spacing': 'normal', 'shape-rendering': 'auto', 'paint-order': 'normal', 'vector-effect': 'none', 'mix-blend-mode': 'normal', isolation: 'auto', 'dominant-baseline': 'auto', 'baseline-shift': 'baseline', 'writing-mode': 'horizontal-tb', 'stop-opacity': '1', 'flood-opacity': '1', 'text-decoration': 'none', 'alignment-baseline': 'auto', overflow: 'visible' }
const sameValue = (a, b) => a === b || (Number.isFinite(Number(a)) && Number.isFinite(Number(b)) && Number(a) === Number(b)) || (a === '400' && b === 'normal') || (a === 'normal' && b === '400')
/** Drops attributes that repeat what the element inherits or the default, and stroke="none" on shapes. */
export function dropRedundant(el, inherited = {}) {
  const next = { ...inherited }
  for (const [k, v] of Object.entries(el.attrs)) {
    if (!PROPS.has(k) || k === 'fill' || k === 'stroke' || v == null) continue
    const base = INHERITED.has(k) ? (inherited[k] ?? DEFAULTS[k]) : DEFAULTS[k]
    if (base !== undefined && sameValue(String(v).trim(), base)) { delete el.attrs[k]; continue }
    if (INHERITED.has(k)) next[k] = String(v).trim()
  }
  if ((SHAPES.has(el.name) || el.name === 'text') && el.attrs.stroke === 'none' && !inherited.stroke) delete el.attrs.stroke
  for (const c of el.children ?? []) if (c.name) dropRedundant(c, next)
}
/** Folds a group with one child into the child (transform, properties, label). */
export function collapseGroups(el) {
  for (const c of el.children ?? []) if (c.name) collapseGroups(c)
  el.children = (el.children ?? []).map(c => {
    if (c.name !== 'g') return c
    const kids = c.children.filter(k => k.name)
    if (kids.length !== 1 || c.children.some(k => k.text != null && k.text.trim())) return c
    const k = kids[0]
    if (['clip-path', 'mask', 'filter'].some(p => c.attrs[p])) return c
    if (c.attrs.opacity != null && k.attrs.opacity != null) return c
    if (k.name === 'tspan' || k.name === 'stop') return c
    const m = multiply(parseTransform(c.attrs.transform), parseTransform(k.attrs.transform))
    const t = formatMatrix(m)
    if (t) k.attrs.transform = t; else delete k.attrs.transform
    for (const [p, v] of Object.entries(c.attrs)) {
      if (p === 'transform' || p === 'id') continue
      if (p === 'data-label' || p === 'data-ref') { k.attrs[p] ??= v; continue }
      if (!(p in k.attrs)) k.attrs[p] = v
    }
    k.parent = el
    return k
  })
}
