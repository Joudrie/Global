// Flag Map's engine: a WebGL map that draws every level's areas with their
// flags glued on, and the gestures that move it. No React here; the screen
// (components/FlagMapScreen.tsx) gives it a canvas and listens.
//
// Smoothness: the geometry of a level is uploaded to the GPU once (the worker
// cuts it into triangles), so a frame is only a camera uniform and one draw
// per landmass. Each flag is a texture; its texture coordinates come from the
// map position through the flag's fixed rectangle in map units, so zooming
// can only sharpen it (a bigger texture once the gesture settles), never move it.
//
// The camera never moves on its own. A tap (down a level, or across to a
// neighbour), the breadcrumb, Back and the keyboard change only which level is
// drawn, in one frame, with no fit, glide or fade: a tap's level starts loading
// on pointerdown and the layers change once it's ready (the old view stays until
// then). Only the first view fits the map. Dragging, momentum and the wheel or
// trackpad move freely over the whole first level (not just the current
// level), and the zoom limits are the same at every level: out to the whole
// map, in to the deepest level's close-up. Zooming out well past where a level
// was entered goes up a level, with the camera kept (zoom.ts).
//
// Layers: each level draws its areas with their flags, then its patches (an
// unflagged area's flagged descendants, in their own shapes, no borders).
// Borders are faint, and thinner the further out the map is (a share of a
// typical area's size on screen, up to a cap per level: heaviest between
// counties and census divisions, lightest between towns and municipalities).
// The levels under the current one are drawn dimmed around it, so a neighbour (Mexico
// from a US state) is a tap away.
//
// The globe (the default; the screen's Map / Globe switch picks): every level
// drawn on a sphere (globe.ts), the world turning slowly when it opens. The
// first touch, click, wheel or key stops it for good; then a drag turns it,
// with the point under the finger kept under it, and a pinch, the wheel or + / −
// zoom it, from the whole globe to the same close-up of a town as the flat map.
// The levels, dimming, taps and zooming out to go up work as on the flat map,
// with one difference: going down (a tap on a country, a state…) glides the
// globe in to show the new level whole, and going back up by the breadcrumb,
// Back or the keyboard glides it back out (flyInto, flyOut; never from
// further out, or closer in, than it is). A tap never otherwise turns or
// zooms the globe. Switching between the map and the globe keeps the level and
// the place in the middle, at the same size.
//
// "All subdivisions" (setAllSubs, subs.ts; test site only): on the world
// level, each country with a level below it ("a1/<cc>") is drawn as that
// level's areas, each with its own flag, over the country's flag (which shows
// through where one has none, or none yet), with thin borders between them and
// the countries' a little stronger over them; on the map and the globe. The
// levels and flags load for what's in view, a few at a time, biggest first, and
// are the same objects a tap into the country uses. A tap on a subdivision
// there opens its card.
//
// Zooming: a pinch keeps the point between the fingers still; a mouse wheel
// glides to each step (a trackpad's pinch follows the fingers as they go);
// past the deepest close-up, or out past the whole world, the map gives a
// little and springs back. A flick coasts on, from how fast the finger moved
// as it lifted (a pause before lifting stops it).
import type { AreaData, Box, LayerData } from "./types"
import { isMouseWheel, leaveBase, leavesLevel, zoomFloor, WHEEL_GAP } from "./zoom"
import { hitTest, makeGrid, type Grid } from "./hit"
import { MAP_SCALE, LAT_MAX, capsMeet, eeInverse, eeScale, mapPoints, mapToSphere, rotate, rotation, pick, turnTo, viewCap, wrap, type View } from "./globe"
import { levelUrl, flagUrl } from "./dataUrl"
import { subKeyOf, onScreen, pickLevels, pickFlags, progress, LEVELS_AT_ONCE, FLAGS_AT_ONCE } from "./subs"

export type Mode = "fill" | "label"

export interface Crumb { id: string; name: string; en?: string; depth: number }
export interface CardInfo { id: string; name: string; en?: string; flag: string | null; credit: string[] | null; aspect: number }
export interface EngineEvents {
  /** The breadcrumb below the first level: one crumb per level down (the country, the state…). */
  path(depth: number, crumbs: Crumb[]): void
  card(c: CardInfo | null): void
  busy(on: boolean): void
  failed(): void
  /** "All subdivisions" filling in the view: how many of the countries in view are done, or null once all are (or it's off). */
  subs?(p: { done: number; total: number } | null): void
}

// Scene colours (art, not chrome): light tan water, dark tan land, faint borders.
const WATER = [0.949, 0.918, 0.847] as const
const LAND = [0.784, 0.659, 0.471] as const
const BORDER = [0.42, 0.33, 0.21] as const
const BORDER_ALPHA = 0.6  // the level in view; those under it, dimmed, get two thirds of it
const LABEL_INK = "#3d2f1c"
const LABEL_HALO = "rgba(242, 234, 216, 0.92)"
const DIM = 0.42          // how much a level's surroundings fade behind it
// The globe's sea: the water a shade deeper than the page, so the sphere stands
// out from the parchment it sits on; both darken a little towards the rim.
const GLOBE_WATER = [0.924, 0.879, 0.791] as const
const RIM = [0.42, 0.33, 0.21, 0.45] as const // the globe's outline: the borders' ink
const LIMB = 0.14         // how much darker the sphere is at its rim than in the middle
/** The globe's turn when it opens: radians per ms (about 4° a second), west to east. */
const SPIN = (4 * Math.PI) / 180 / 1000
/** The point the globe opens facing: the Atlantic side, Europe and Africa, tipped to show the north. */
const GLOBE_START = { lon: (12 * Math.PI) / 180, lat: (24 * Math.PI) / 180 }
const MAX_TEX = 2048
const FLAG_WAIT = 1500    // how long a level waits for its flags before showing without them
/** The first level: every country and territory (public/flagmap/geo/countries.json). */
const FIRST = "countries"
/** The widest a border gets, in CSS px, by level: the countries, their
 *  states, provinces and regions ("a1/…") and the regions' provinces ("a2/…"),
 *  the counties and census divisions (the heaviest: the lines a state or
 *  province view is built on) and the towns and municipalities (the lightest). */
const lineCap = (key: string) =>
  key === FIRST ? 0.8 : key.startsWith("a1/") || key.startsWith("a2/") ? 1
    : /^(t|ca\/s|br\/m|nl\/m|ch\/m|jp\/m)\//.test(key) ? 0.7 : 1.3
/** Below its cap, a border is this share of a typical area's size on screen
 *  (the median of the level's areas), so the lines thin out as the map zooms
 *  out and small countries keep their flags: at the world's first view on a
 *  phone, about a sixth of a CSS pixel (drawn a device pixel wide, fainter). */
const LINE_SHARE = 1 / 32
const REPEAT_TAP_MS = 350 // a second tap this soon on the same spot (a double-tap) doesn't go down again
/** The deepest close-up: 80 times the scale at which the smallest level today
 *  (Bristol County, Rhode Island's towns, about 2.3 map units of Equal Earth
 *  across) fits the screen. The same at every level. */
const DEEPEST = 2.3
const CLOSE_UP = 80
/** Past a zoom limit a pinch still gives a little (the scale goes as this power of the
 *  fingers' spread beyond it) and springs back when the fingers lift. */
const RUBBER = 0.3
/** A mouse wheel's step glides in over about this many ms (the time constant). */
const WHEEL_GLIDE = 60
/** Momentum: how fast it fades (a time constant, ms), and the fastest a flick may send the map (CSS px per ms). */
const COAST = 325
const MAX_FLING = 4
/** How long the globe takes to glide in to a level (down) or back out (up). */
const FLY_MS = 650
/** Levels whose buffers are kept on the GPU once they're no longer shown. */
const GPU_KEEP = 10
/** "All subdivisions" (subs.ts): the subdivisions' borders, thin and lighter (at most
 *  this wide, CSS px, a share of a typical subdivision's size on screen)… */
const SUB_LINE_CAP = 0.6
const SUB_LINE_SHARE = 1 / 28
const SUB_ALPHA = 0.5
/** …and the countries' over them, a little stronger, so the countries still read. */
const COUNTRY_LINE = [0.7, 1.4] as const // CSS px: at least, at most
const COUNTRY_ALPHA = 0.8
/** Subdivisions' flags put on the GPU while a frame is drawn stop after this many ms of it (the rest wait for the next frame). */
const UPLOAD_MS = 8

interface Level {
  layer: LayerData
  region: Box          // its areas' box: the scale it fits at is part of where zooming out leaves it (zoom.ts)
  parent: AreaData | null
  /** The camera's scale when this level was entered (by a tap, or by going up to it). */
  entered: number
}
/** One zoom gesture (a pinch, or a run of wheel events): the scale it began at
 *  (Infinity once it has left a level) and the scale it asks for, which may be
 *  below the camera's minimum while it pulls towards leaving the level. */
interface Zoom { from: number; v: number }

type Target =
  | { kind: "down"; area: AreaData; key: string }
  | { kind: "side"; area: AreaData; key: string | null; at: number }
  | { kind: "card"; area: AreaData }

interface Tex { img: HTMLImageElement | null; tex: WebGLTexture | null; w: number; h: number; failed: boolean; ready: Promise<void>; small: HTMLCanvasElement | null; used: number }
interface GpuLod { fillPos: WebGLBuffer; fillIdx: WebGLBuffer; linePos: WebGLBuffer; lineIdx: WebGLBuffer }
interface GpuGlobe { pos: WebGLBuffer; idx: WebGLBuffer; line: WebGLBuffer; lineIdx: WebGLBuffer }
interface GpuLayer { lods: (GpuLod | null)[]; globe: (GpuGlobe | undefined)[]; grid: Grid; used: number }
interface Cam { x: number; y: number; s: number } // centre in map units, CSS px per map unit

// ── shaders ─────────────────────────────────────────────────────────────────
const FILL_VS = `
attribute vec2 a_pos;
uniform vec4 u_cam;   // center (relative to the layer's origin), scale to clip space
uniform vec4 u_rect;  // the flag's rectangle (relative to the layer's origin)
varying vec2 v_uv;
void main() {
  vec2 p = (a_pos - u_cam.xy) * u_cam.zw;
  v_uv = (a_pos - u_rect.xy) / u_rect.zw;
  gl_Position = vec4(p, 0.0, 1.0);
}`
const FILL_FS = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_tex;
uniform float u_useTex;
uniform vec3 u_land;
uniform vec3 u_water;
uniform float u_dim;
uniform float u_alpha;
void main() {
  vec3 c = u_land;
  if (u_useTex > 0.5) {
    vec4 t = texture2D(u_tex, clamp(v_uv, 0.0, 1.0));
    c = mix(u_land, t.rgb, t.a); // straight alpha: a flag's transparent parts show the land
  }
  c = mix(c, u_water, u_dim);
  gl_FragColor = vec4(c * u_alpha, u_alpha);
}`
const LINE_VS = `
attribute vec2 a_pos;
attribute vec2 a_nrm;
attribute vec2 a_tan;
attribute float a_side;
uniform vec4 u_cam;
uniform float u_half; // half the quad's width (the line's, plus half a pixel to smooth), in map units
varying float v_side;
void main() {
  vec2 p = a_pos + (a_nrm + a_tan) * u_half;
  v_side = a_side;
  gl_Position = vec4((p - u_cam.xy) * u_cam.zw, 0.0, 1.0);
}`
// Smooth edges without multisampling (which a phone's GPU does cheaply but a
// software one, as in tests, doesn't): coverage falls off over the outer pixel.
const LINE_FS = `
precision mediump float;
uniform vec4 u_color; // premultiplied
uniform float u_halfPx; // the quad's half-width in device pixels
varying float v_side;
void main() { gl_FragColor = u_color * clamp((1.0 - abs(v_side)) * u_halfPx, 0.0, 1.0); }`

// The globe: the sea as a disc (an orthographic sphere), darker towards the
// rim, and its outline; the land and borders on the sphere, the far side hidden.
const DISC_VS = `
attribute vec2 a_q;
uniform vec2 u_scale; // the globe's radius in clip space
varying vec2 v_q;
void main() { v_q = a_q; gl_Position = vec4(a_q * u_scale, 0.0, 1.0); }`
const DISC_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v_q;
uniform float u_px;     // the radius in device px
uniform vec3 u_water;
uniform vec4 u_rim;     // premultiplied
uniform float u_rimOnly;
void main() {
  float d = length(v_q);
  float e = (1.0 - d) * u_px; // device px in from the rim
  float cover = clamp(e + 0.5, 0.0, 1.0);
  if (cover <= 0.0) discard;
  float rim = clamp(1.0 - abs(e - 0.5), 0.0, 1.0);
  if (u_rimOnly > 0.5) { gl_FragColor = u_rim * rim; return; }
  float k = 1.0 - sqrt(max(0.0, 1.0 - d * d));
  gl_FragColor = vec4(u_water * (1.0 - ${LIMB.toFixed(3)} * k * k) * cover, cover);
}`
// Each chunk of the globe's mesh (and tile of its borders) has its own origin:
// the engine turns it in doubles (u_o), the GPU adds the turned offset, so a
// town stays put on a globe millions of pixels across (globe.ts).
const GLOBE_FILL_VS = `
attribute vec2 a_uv;   // the flag's texture: from the landmass's own plane (globe.ts → globeFlagRects)
attribute vec3 a_d;    // on the unit sphere, less the chunk's origin
uniform mat3 u_rot;
uniform vec3 u_o;      // the chunk's origin, turned
uniform vec2 u_scale;
varying vec2 v_uv;
varying float v_z;
void main() {
  vec3 p = u_o + u_rot * a_d;
  v_uv = a_uv;
  v_z = p.z;
  gl_Position = vec4(p.xy * u_scale, 0.0, 1.0);
}`
const GLOBE_FILL_FS = `
precision mediump float;
varying vec2 v_uv;
varying float v_z;
uniform sampler2D u_tex;
uniform float u_useTex;
uniform vec3 u_land;
uniform vec3 u_water;
uniform float u_dim;
void main() {
  if (v_z < 0.0) discard;
  vec3 c = u_land;
  if (u_useTex > 0.5) {
    vec4 t = texture2D(u_tex, clamp(v_uv, 0.0, 1.0));
    c = mix(u_land, t.rgb, t.a);
  }
  c = mix(c, u_water, u_dim);
  float k = 1.0 - v_z;
  gl_FragColor = vec4(c * (1.0 - ${LIMB.toFixed(3)} * k * k), 1.0);
}`
const GLOBE_LINE_VS = `
attribute vec3 a_a;
attribute vec3 a_b;
attribute vec2 a_corner; // side (±1), which end (0: a, 1: b)
uniform mat3 u_rot;
uniform vec3 u_o;       // the tile's origin, turned
uniform float u_r;      // the globe's radius, CSS px
uniform vec2 u_clip;    // CSS px → clip space
uniform float u_half;   // the quad's half-width, CSS px
varying float v_side;
varying float v_z;
void main() {
  vec3 a = u_o + u_rot * a_a;
  vec3 b = u_o + u_rot * a_b;
  vec2 pa = a.xy * u_r;
  vec2 pb = b.xy * u_r;
  vec2 d = pb - pa;
  float len = length(d);
  d = len > 1e-5 ? d / len : vec2(1.0, 0.0);
  vec2 n = vec2(-d.y, d.x);
  float end = a_corner.y;
  vec2 p = mix(pa, pb, end) + (n * a_corner.x + d * (end * 2.0 - 1.0)) * u_half;
  v_side = a_corner.x;
  v_z = mix(a.z, b.z, end);
  gl_Position = vec4(p * u_clip, 0.0, 1.0);
}`
const GLOBE_LINE_FS = `
precision mediump float;
uniform vec4 u_color;
uniform float u_halfPx;
varying float v_side;
varying float v_z;
void main() {
  if (v_z < 0.0) discard;
  gl_FragColor = u_color * clamp((1.0 - abs(v_side)) * u_halfPx, 0.0, 1.0);
}`

/** How wide (map units) a texture of an area's flag must be to stay sharp on
 *  its biggest landmass: a flag of stripes stretched taller than its own
 *  proportions (fit.ts) needs it wider too. */
const flagSpan = (a: AreaData) => Math.max(...a.flag!.rects.map(r => Math.max(r[2], r[3] * a.flag!.aspect)))
/** The same on the globe, in its landmasses' own planes (map units: MAP_SCALE a radius). */
const globeFlagSpan = (a: AreaData) => a.flag!.globe ? Math.max(...a.flag!.globe.map(r => Math.max(r[4], r[5] * a.flag!.aspect))) : flagSpan(a)
/** A level's typical area size in map units: the median of its areas' sizes
 *  (the square root of each one's box). */
const typical = new WeakMap<LayerData, number>()
function typicalSize(layer: LayerData): number {
  let t = typical.get(layer)
  if (t === undefined) {
    const sizes = layer.areas.map(a => Math.sqrt(Math.max(0, a.box[2] - a.box[0]) * Math.max(0, a.box[3] - a.box[1]))).sort((a, b) => a - b)
    t = sizes[Math.floor(sizes.length / 2)] ?? 0
    typical.set(layer, t)
  }
  return t
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const pow2 = (n: number) => 2 ** Math.ceil(Math.log2(Math.max(1, n)))
const now = () => performance.now()

function compile(gl: WebGLRenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? "shader")
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  const u = (n: string) => gl.getUniformLocation(p, n)
  const a = (n: string) => gl.getAttribLocation(p, n)
  return { p, u, a }
}

export class FlagMapEngine {
  private canvas: HTMLCanvasElement
  private labels: HTMLCanvasElement
  private lctx: CanvasRenderingContext2D
  private gl!: WebGLRenderingContext
  private progs!: { fill: ReturnType<typeof compile>; line: ReturnType<typeof compile>; disc: ReturnType<typeof compile>; gfill: ReturnType<typeof compile>; gline: ReturnType<typeof compile> }
  private discBuf: WebGLBuffer | null = null
  private worker: Worker
  private base: string
  private ev: EngineEvents
  private reduced: boolean

  private W = 1
  private H = 1
  private dpr = 1
  private cam: Cam = { x: 480, y: 300, s: 0.4 }
  private stack: Level[] = []
  private mode: Mode = "fill"

  private layers = new Map<string, Promise<LayerData>>()
  private ready = new Map<string, Promise<LayerData>>() // loaded, flags decoded
  private uploads: { url: string; want: number }[] = []  // flags to put on the GPU between frames
  private uploading = false
  private gpu = new Map<string, GpuLayer>()
  private texs = new Map<string, Tex>()
  private pending = new Map<number, { ok: (l: LayerData) => void; fail: (e: Error) => void }>()
  private nextId = 1

  private raf = 0
  private dirty = true
  private anim: ((t: number) => boolean) | null = null // returns true while running
  private busyNav = false
  private navSeq = 0
  private lastNav = { t: 0, x: 0, y: 0 }
  private destroyed = false
  private frameHook: ((t: number) => void) | null = null

  // gestures
  private pointers = new Map<number, { x: number; y: number }>()
  private anchor: { mx: number; my: number; s0: number; d0: number } | null = null
  private samples: { t: number; x: number; y: number }[] = []
  private vel: { x: number; y: number } | null = null
  private downAt = 0
  private downPos = { x: 0, y: 0 }
  private moved = 0
  private settleTimer = 0
  private lastFrame = 0
  private pinch: Zoom | null = null
  private wheelAt = 0       // the last wheel event
  private wheelZoom: Zoom | null = null // this wheel gesture's zoom, if it has zoomed
  private wheelPad = false  // this wheel gesture is a trackpad's two-finger scroll: it pans
  /** A mouse wheel's zoom, gliding to `goal` round the screen point (px, py). */
  private smooth: { goal: number; px: number; py: number } | null = null
  /** The fingers' centre during a pinch, where a zoom past the limits springs back round. */
  private pinchAt = { x: 0, y: 0 }
  /** This touch gesture has had two fingers down (the fingers rarely lift at the same moment). */
  private pinched = false

  // the globe
  private globeOn: boolean
  private view: View = { ...GLOBE_START, r: 1 }
  private spinning = false
  /** The point under the fingers' centre, the radius and the fingers' distance when they came down. */
  private gAnchor: { lon: number; lat: number; r0: number; d0: number } | null = null
  private gSamples: { t: number; lon: number; lat: number }[] = []
  private gVel: { lon: number; lat: number } | null = null // radians per ms
  /** The level the globe is gliding in to (flyInto): a gesture that stops the glide makes where it stopped the level's entry. */
  private flying: Level | null = null
  private globeBuilds = new Map<string, Promise<void>>()
  private globeSeq = 0

  // "All subdivisions" (subs.ts)
  private subsOn = false
  /** The country levels loaded for it, by key ("a1/us"); the same objects as when a country is opened. */
  private subs = new Map<string, LayerData>()
  private subsLoading = new Set<string>()
  private subsFailed = new Set<string>()
  private subFlags = 0      // its flag images under way
  private subsTimer = 0
  private subsShownP = ""   // the progress last reported
  private frameUploadMs = 0 // time spent putting subdivisions' flags on the GPU in the frame being drawn

  constructor(canvas: HTMLCanvasElement, labels: HTMLCanvasElement, base: string, ev: EngineEvents, opts: { globe?: boolean } = {}) {
    this.globeOn = !!opts.globe
    this.canvas = canvas
    this.labels = labels
    this.lctx = labels.getContext("2d")!
    this.base = base
    this.ev = ev
    this.reduced = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" })
    this.worker.onmessage = (e: MessageEvent<{ id: number; layer?: LayerData; error?: string }>) => {
      const p = this.pending.get(e.data.id)
      if (!p) return
      this.pending.delete(e.data.id)
      if (e.data.layer) p.ok(e.data.layer)
      else p.fail(new Error(e.data.error ?? "load failed"))
    }
    if (!this.initGL()) { ev.failed(); return }
    for (const [type, fn, opts] of this.listeners) canvas.addEventListener(type, fn, opts)
  }
  private listeners: [string, EventListener, AddEventListenerOptions?][] = [
    ["webglcontextlost", e => this.onLost(e)],
    ["webglcontextrestored", () => this.onRestored()],
    ["pointerdown", e => this.onDown(e as PointerEvent)],
    ["pointermove", e => this.onMove(e as PointerEvent)],
    ["pointerup", e => this.onUp(e as PointerEvent)],
    ["pointercancel", e => this.onUp(e as PointerEvent)],
    ["wheel", e => this.onWheel(e as WheelEvent), { passive: false }],
    ["keydown", e => this.onKey(e as KeyboardEvent)],
    ["dblclick", e => e.preventDefault()],
  ]

  // ── setup ─────────────────────────────────────────────────────────────────
  private initGL(): boolean {
    const opts: WebGLContextAttributes = { antialias: false, alpha: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" }
    const gl = (this.canvas.getContext("webgl2", opts) ?? this.canvas.getContext("webgl", opts)) as WebGLRenderingContext | null
    if (!gl) return false
    if (!(gl instanceof (window.WebGL2RenderingContext ?? class {})) && !gl.getExtension("OES_element_index_uint")) return false
    this.gl = gl
    try {
      this.progs = {
        fill: compile(gl, FILL_VS, FILL_FS), line: compile(gl, LINE_VS, LINE_FS),
        disc: compile(gl, DISC_VS, DISC_FS), gfill: compile(gl, GLOBE_FILL_VS, GLOBE_FILL_FS), gline: compile(gl, GLOBE_LINE_VS, GLOBE_LINE_FS),
      }
    } catch { return false }
    this.discBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.discBuf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    return true
  }
  private onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(this.raf); this.raf = 0 }
  private onRestored = () => {
    this.gpu.clear()
    for (const t of this.texs.values()) { t.tex = null; t.w = 0; t.h = 0 }
    if (this.initGL()) { this.dirty = true; this.kick() }
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.raf)
    clearTimeout(this.settleTimer)
    clearTimeout(this.subsTimer)
    this.worker.terminate()
    for (const [type, fn] of this.listeners) this.canvas.removeEventListener(type, fn)
  }

  /** A new size keeps the camera's centre and scale (inside the new limits). */
  resize(w: number, h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.W = Math.max(1, w); this.H = Math.max(1, h); this.dpr = dpr
    for (const c of [this.canvas, this.labels]) {
      c.width = Math.round(this.W * dpr)
      c.height = Math.round(this.H * dpr)
    }
    if (this.stack.length) {
      const [lo, hi] = this.zoomLimits()
      this.cam.s = Math.max(lo, Math.min(hi, this.cam.s))
      this.clampCam()
      const [glo, ghi] = this.globeLimits()
      this.view.r = Math.max(glo, Math.min(ghi, this.view.r))
    }
    this.dirty = true
    this.kick()
  }

  /** Opens on the first level (the world so far), fitted to the screen: the
   *  only time the camera is placed for you. */
  async start() {
    this.ev.busy(true)
    try {
      const top = await this.load(FIRST)
      if (this.globeOn) await this.ensureGlobe(top)
      await this.loadFlags(top, 1200)
      if (this.destroyed) return
      this.cam = this.fitCam(top.box)
      this.stack = [{ layer: top, region: top.box, parent: null, entered: this.cam.s }]
      this.view.r = this.globeLimits()[0]
      if (this.isGlobe()) this.stack[0].entered = this.view.r
      // The globe opens whole, turning slowly (not with reduced motion).
      if (this.isGlobe()) this.spinning = !this.reduced
      this.ev.path(0, [])
      this.dirty = true
      this.kick()
      this.settleSoon()
      this.fillSubs()
      // Each level loads when it's needed: a tap's starts loading on pointerdown.
    } catch {
      this.ev.failed()
    } finally {
      this.ev.busy(false)
    }
  }

  setMode(m: Mode) {
    this.mode = m
    this.dirty = true
    this.kick()
    this.fillSubs()
  }

  /** "All subdivisions": on the world level, every country with a level below
   *  it drawn as its subdivisions, each with its own flag (subs.ts). Off, the
   *  map is as it was. */
  setAllSubs(on: boolean) {
    if (on === this.subsOn) return
    this.subsOn = on
    this.ev.card(null)
    this.dirty = true
    this.kick()
    if (on) this.fillSubs()
    else this.reportSubs(null)
  }

  /** The globe (true) or the flat map, at the same level, with the same place
   *  in the middle at the same size. The globe's meshes are built first for the
   *  levels shown (the flat map's are always there). */
  async setGlobe(on: boolean) {
    if (on === this.globeOn) return
    const seq = ++this.globeSeq
    if (this.busyNav) this.cancelNav()
    this.stopMoving()
    if (!this.stack.length) { this.globeOn = on; return }
    if (on) {
      this.ev.busy(true)
      try { await Promise.all(this.stack.map(l => this.ensureGlobe(l.layer))) } catch { return } finally { this.ev.busy(false) }
      if (this.destroyed || seq !== this.globeSeq) return
      this.stopMoving()
      const [lon, lat] = eeInverse(this.cam.x, this.cam.y)
      const k = eeScale(lon, lat)
      const [lo, hi] = this.globeLimits()
      this.view = { lon: wrap(lon), lat: Math.max(-LAT_MAX, Math.min(LAT_MAX, lat)), r: Math.max(lo, Math.min(hi, this.cam.s * k)) }
      for (const lv of this.stack) lv.entered *= this.view.r / this.cam.s
      this.globeOn = true
    } else {
      // The map point of the place in the middle: of its copies a turn east and west, the one on the map.
      const w = this.world()
      const pts = mapPoints(this.view.lon, this.view.lat)
      const at = pts.find(p => p[0] >= w[0] && p[0] <= w[2]) ?? pts[0]
      const k = eeScale(this.view.lon, this.view.lat)
      const [lo, hi] = this.zoomLimits()
      const s = Math.max(lo, Math.min(hi, this.view.r / k))
      for (const lv of this.stack) lv.entered *= s / this.view.r
      this.cam = { x: at[0], y: at[1], s }
      this.clampCam()
      this.globeOn = false
    }
    this.spinning = false
    this.ev.card(null)
    this.uploadFor(this.top().layer, this.cam)
    this.dirty = true
    this.kick()
    this.settleSoon()
    this.fillSubs()
  }
  /** Whether the globe is shown (or being made ready). */
  globeShown() { return this.globeOn }

  // ── data ──────────────────────────────────────────────────────────────────
  /** A level's file: the app's own for the first level, else its region's site (dataUrl.ts). */
  private url(key: string) {
    return new URL(levelUrl(key, this.base), window.location.href).href
  }
  private load(key: string): Promise<LayerData> {
    let p = this.layers.get(key)
    if (!p) {
      p = new Promise<LayerData>((ok, fail) => {
        const id = this.nextId++
        // Each flag from where its level is served (dataUrl.ts → flagUrl), as a full address.
        const resolve = (layer: LayerData) => {
          for (const a of [...layer.areas, ...layer.patches]) if (a.flag) a.flag.url = new URL(flagUrl(a.flag.url, key, this.base), window.location.href).href
          ok(layer)
        }
        this.pending.set(id, { ok: resolve, fail })
        this.worker.postMessage({ id, key, url: this.url(key), globe: this.globeOn })
      })
      p.catch(() => this.layers.delete(key))
      this.layers.set(key, p)
    }
    return p
  }
  /** A level loaded for the flat map gets its globe meshes (switching to the globe):
   *  the worker builds the level again, and the globe's parts join the level. */
  private ensureGlobe(layer: LayerData): Promise<void> {
    if (layer.globe) return Promise.resolve()
    let p = this.globeBuilds.get(layer.key)
    if (!p) {
      p = new Promise<LayerData>((ok, fail) => {
        const id = this.nextId++
        this.pending.set(id, { ok, fail })
        this.worker.postMessage({ id, key: layer.key, url: this.url(layer.key), globe: true })
      }).then(full => {
        layer.caps = full.caps
        layer.frame = full.frame
        const flags = (list: AreaData[], from: AreaData[]) => list.forEach((a, i) => { if (a.flag && from[i]?.flag) a.flag.globe = from[i].flag!.globe })
        flags(layer.areas, full.areas)
        flags(layer.patches, full.patches)
        layer.globe = full.globe
      })
      p.catch(() => this.globeBuilds.delete(layer.key))
      this.globeBuilds.set(layer.key, p)
    }
    return p
  }
  /** Starts every flag of a layer loading; resolves when they're ready or after `wait` ms. */
  private loadFlags(layer: LayerData, wait: number): Promise<void> {
    const all = [...layer.areas, ...layer.patches].filter(a => a.flag).map(a => this.tex(a.flag!.url).ready)
    return Promise.race([Promise.all(all).then(() => {}), new Promise<void>(r => setTimeout(r, wait))])
  }
  /** A level ready to show: its areas loaded and its flags decoded (or given up on after FLAG_WAIT). */
  private prepare(key: string): Promise<LayerData> {
    let p = this.ready.get(key)
    if (!p) {
      p = this.load(key).then(async layer => {
        await this.loadFlags(layer, FLAG_WAIT)
        return layer
      })
      p.catch(() => this.ready.delete(key))
      this.ready.set(key, p)
    }
    return p
  }
  /** Gets a level ready, then puts the flags it would show in the current view
   *  on the GPU a few per frame, at the size they'd be seen at (the camera
   *  stays put when it opens), so the switch itself has little left to do. */
  private prefetch(key: string, cam?: Cam) {
    this.prepare(key).then(layer => {
      if (this.destroyed) return
      for (const f of this.visibleFlags(cam ?? this.cam, layer)) this.uploads.push({ url: f.url, want: Math.min(1024, f.want) })
      this.pumpUploads()
    }, () => {})
  }
  /** Uploads queued flags, ≤ 6 ms a frame, and not while a finger moves the map. */
  private pumpUploads() {
    if (this.uploading || !this.uploads.length) return
    this.uploading = true
    const run = () => {
      if (this.destroyed) return
      if (this.pointers.size && this.moved >= 10) { requestAnimationFrame(run); return }
      const t0 = now()
      while (this.uploads.length && now() - t0 < 6) {
        const j = this.uploads.shift()!
        const t = this.tex(j.url)
        if (t.img && !t.failed) this.upload(t, j.want)
      }
      if (this.uploads.length) requestAnimationFrame(run)
      else this.uploading = false
    }
    requestAnimationFrame(run)
  }
  private tex(url: string): Tex {
    let t = this.texs.get(url)
    if (t) return t
    const img = new Image()
    // Flags from the region sites (dataUrl.ts) are another origin: GitHub Pages
    // sends Access-Control-Allow-Origin: *, so asked for with CORS they can go on the GPU.
    img.crossOrigin = "anonymous"
    img.decoding = "async"
    const entry: Tex = { img: null, tex: null, w: 0, h: 0, failed: false, ready: Promise.resolve(), small: null, used: 0 }
    entry.ready = new Promise<void>(resolve => {
      img.onload = () => {
        const done = () => { entry.img = img; this.dirty = true; this.kick(); resolve() }
        img.decode ? img.decode().then(done, done) : done()
      }
      img.onerror = () => { entry.failed = true; resolve() }
    })
    img.src = url
    this.texs.set(url, entry)
    return (t = entry)
  }
  // ── "All subdivisions" (subs.ts): what to fetch for the view ─────────────
  /** Fills in the view a little more: the levels of the countries in view (the
   *  biggest on screen first, LEVELS_AT_ONCE at a time), on the globe their
   *  meshes, then the flags of the subdivisions big enough to see (biggest
   *  first, FLAGS_AT_ONCE at a time). Runs again as each arrives and when the
   *  map comes to rest, so panning and zooming fill in the rest. */
  private fillSubs() {
    clearTimeout(this.subsTimer)
    this.subsTimer = 0
    if (!this.subsOn || !this.stack.length || this.destroyed) return
    const world = this.stack[0].layer
    const globe = this.globeOn
    if (globe && !world.caps) return // being made ready: setGlobe comes back
    const hidden = this.stack[1]?.parent?.id ?? null
    const cap = globe ? viewCap(this.view, this.W, this.H) : null
    const k = globe ? this.view.r / MAP_SCALE : this.cam.s
    const view = this.viewBox()
    const seen = (a: AreaData, i: number, caps: Float64Array | undefined) => globe
      ? caps && capsMeet(caps, i * 4, cap!) ? Math.sqrt(Math.max(0, a.box[2] - a.box[0]) * Math.max(0, a.box[3] - a.box[1])) * k : 0
      : onScreen(a.box, view, k)
    // The countries in view (the one the next level sits on is under it: left out).
    const inView = pickLevels(world.areas, (a, i) => (a.id === hidden ? 0 : seen(a, i, world.caps)), () => false)
    for (const key of inView) {
      if (this.subsLoading.size >= LEVELS_AT_ONCE) break
      if (this.subsFailed.has(key) || this.subsLoading.has(key)) continue
      const l = this.subs.get(key)
      if (!l) this.loadSub(key)
      else if (globe && !l.globe) this.globeSub(key, l)
    }
    // Their flags, where they're big enough to see.
    const settled = (url: string) => { const t = this.texs.get(url); return !!t && (!!t.img || t.failed) }
    const waiting = new Map<string, number>()
    const wanted: { url: string; size: number }[] = []
    if (this.mode === "fill") {
      for (const key of inView) {
        const l = this.subs.get(key)
        if (!l || (globe && !l.globe)) continue
        const list = pickFlags(l.areas, (a, i) => seen(a, i, l.caps), settled)
        waiting.set(key, list.length)
        for (const f of list) if (!this.texs.has(f.url)) wanted.push(f)
      }
    }
    wanted.sort((a, b) => b.size - a.size)
    for (const f of wanted) {
      if (this.subFlags >= FLAGS_AT_ONCE) break
      if (!this.texs.has(f.url)) this.loadSubFlag(f.url)
    }
    const p = progress(inView, key => this.subsFailed.has(key) || (!!this.subs.get(key) && (!globe || !!this.subs.get(key)!.globe) && !waiting.get(key)))
    this.reportSubs(p.done < p.total ? p : null)
  }
  private fillSubsSoon() {
    if (!this.subsOn || this.subsTimer) return
    this.subsTimer = window.setTimeout(() => this.fillSubs(), 60)
  }
  private loadSub(key: string) {
    this.subsLoading.add(key)
    this.load(key).then(l => { this.subs.set(key, l) }, () => { this.subsFailed.add(key) }).finally(() => {
      this.subsLoading.delete(key)
      this.dirty = true
      this.kick()
      this.fillSubsSoon()
    })
  }
  /** A country level loaded on the flat map gets its globe meshes. */
  private globeSub(key: string, l: LayerData) {
    this.subsLoading.add(key)
    this.ensureGlobe(l).catch(() => { this.subsFailed.add(key) }).finally(() => {
      this.subsLoading.delete(key)
      this.dirty = true
      this.kick()
      this.fillSubsSoon()
    })
  }
  private loadSubFlag(url: string) {
    this.subFlags++
    void this.tex(url).ready.then(() => { this.subFlags--; this.fillSubsSoon() })
  }
  private reportSubs(p: { done: number; total: number } | null) {
    const k = p ? `${p.done}/${p.total}` : ""
    if (k === this.subsShownP) return
    this.subsShownP = k
    this.ev.subs?.(p)
  }
  /** The country levels drawn over the world level now: loaded, in view, not
   *  under the level above (`hidden`), and on the globe with their meshes. */
  private subsShown(hidden: string | null): LayerData[] {
    const world = this.stack[0].layer
    const out = new Set<LayerData>()
    const globe = this.isGlobe()
    const cap = globe ? viewCap(this.view, this.W, this.H) : null
    const [vx0, vy0, vx1, vy1] = this.viewBox()
    world.areas.forEach((a, i) => {
      const key = a.id === hidden ? null : subKeyOf(a)
      const l = key ? this.subs.get(key) : undefined
      if (!l || out.has(l)) return
      if (globe ? !l.globe || !world.caps || !capsMeet(world.caps, i * 4, cap!) : a.box[2] < vx0 || a.box[0] > vx1 || a.box[3] < vy0 || a.box[1] > vy1) return
      out.add(l)
    })
    return [...out]
  }
  /** The subdivision of the world level's area `a` under map point (x, y), while "All subdivisions" shows it. */
  private subAt(a: AreaData, x: number, y: number): AreaData | null {
    const key = subKeyOf(a)
    const l = key ? this.subs.get(key) : undefined
    if (!l || (this.isGlobe() && !l.globe)) return null
    return hitTest(l, this.gpuLayer(l).grid, x, y)
  }
  /** Puts a subdivision's flag on the GPU while the frame's budget (UPLOAD_MS)
   *  lasts; past it, asks for another frame and leaves the flag for then. */
  private uploadSub(t: Tex, want: number) {
    if (this.frameUploadMs >= UPLOAD_MS) { this.dirty = true; return }
    const t0 = now()
    this.upload(t, want)
    this.frameUploadMs += now() - t0
  }
  /** "All subdivisions", for tests and the measurements: what's loaded and under way. */
  subsInfo() {
    let flags = 0, toUpload = 0
    for (const l of this.subs.values()) for (const a of l.areas) if (a.flag && this.texs.get(a.flag.url)?.img) flags++
    if (this.stack.length) for (const l of this.subsShown(this.stack[1]?.parent?.id ?? null)) for (const a of l.areas) { const t = a.flag && this.texs.get(a.flag.url); if (t && t.img && !t.tex && !t.failed) toUpload++ }
    return { on: this.subsOn, levels: this.subs.size, loading: this.subsLoading.size, failed: [...this.subsFailed], flagsLoading: this.subFlags, flags, toUpload, progress: this.subsShownP }
  }

  /** Rasterizes the flag into a power-of-two texture about `want` device px wide. */
  private upload(t: Tex, want: number) {
    const gl = this.gl
    // (A flag that failed to upload, a tainted canvas, isn't tried again every frame.)
    if (!t.img || t.failed || gl.isContextLost()) return
    const aspect = (t.img.naturalWidth || 3) / (t.img.naturalHeight || 2)
    const w = Math.min(MAX_TEX, Math.max(64, pow2(want)))
    const h = Math.min(MAX_TEX, Math.max(32, pow2(w / aspect)))
    if (t.tex && t.w >= w) return
    const c = document.createElement("canvas")
    c.width = w; c.height = h
    const ctx = c.getContext("2d")!
    try { ctx.drawImage(t.img, 0, 0, w, h) } catch { t.failed = true; return }
    // The texture is clamped, so its outermost texels fill any land past a
    // flag's rectangle (fit.ts: islands and spurs left out of a landmass's
    // main body, under a flag of stripes). A flag's rim is often drawn faint (antialiased, or a raster's
    // half-transparent last pixel, a texel or more once scaled up), which
    // would tint all that land: the rim takes the texels just inside it.
    const nw = t.img.naturalWidth || w, nh = t.img.naturalHeight || h
    const k = Math.min(4, Math.max(1, Math.ceil(Math.max(w / nw, h / nh))))
    ctx.imageSmoothingEnabled = false
    try {
      ctx.drawImage(c, 0, k, w, 1, 0, 0, w, k)
      ctx.drawImage(c, 0, h - 1 - k, w, 1, 0, h - k, w, k)
      ctx.drawImage(c, k, 0, 1, h, 0, 0, k, h)
      ctx.drawImage(c, w - 1 - k, 0, 1, h, w - k, 0, k, h)
    } catch { /* a tainted canvas: as drawn */ }
    if (!t.tex) t.tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t.tex)
    // An SVG with a picture inside (Saint Martin's, Mae Hong Son's) can leave the
    // canvas tainted in some browsers: that flag is left out, and the rest still load.
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c) } catch {
      gl.deleteTexture(t.tex); t.tex = null; t.failed = true; return
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST)
    gl.generateMipmap(gl.TEXTURE_2D)
    t.w = w; t.h = h
  }
  private smallFlag(t: Tex): HTMLCanvasElement | null {
    if (t.small || !t.img) return t.small
    const aspect = (t.img.naturalWidth || 3) / (t.img.naturalHeight || 2)
    const h = 48, w = Math.round(Math.min(96, h * aspect))
    const c = document.createElement("canvas")
    c.width = w; c.height = h
    try { c.getContext("2d")!.drawImage(t.img, 0, 0, w, h) } catch { return null }
    return (t.small = c)
  }
  private gpuLayer(layer: LayerData): GpuLayer {
    let g = this.gpu.get(layer.key)
    if (!g) {
      g = { lods: layer.lods.map(() => null), globe: [], grid: makeGrid(layer), used: 0 }
      this.gpu.set(layer.key, g)
    }
    g.used = now()
    return g
  }
  /** Frees the buffers of levels not shown for a while, beyond the GPU_KEEP most recent. */
  private evictGpu() {
    if (this.gpu.size <= GPU_KEEP + this.stack.length) return
    const shown = new Set(this.stack.map(l => l.layer.key))
    if (this.subsOn) for (const k of this.subs.keys()) shown.add(k)
    const old = [...this.gpu.entries()].filter(([k]) => !shown.has(k)).sort((a, b) => a[1].used - b[1].used)
    const gl = this.gl
    for (const [k, g] of old.slice(0, Math.max(0, old.length - GPU_KEEP))) {
      for (const b of g.lods) if (b) for (const x of [b.fillPos, b.fillIdx, b.linePos, b.lineIdx]) gl.deleteBuffer(x)
      for (const b of g.globe) if (b) for (const x of [b.pos, b.idx, b.line, b.lineIdx]) gl.deleteBuffer(x)
      this.gpu.delete(k)
    }
  }
  /** A level of detail's buffers, uploaded the first time it's drawn. */
  private gpuLod(layer: LayerData, g: GpuLayer, i: number): GpuLod {
    let b = g.lods[i]
    if (b) return b
    const gl = this.gl
    const lod = layer.lods[i]
    const buf = (target: number, data: ArrayBufferView) => {
      const x = gl.createBuffer()!
      gl.bindBuffer(target, x)
      gl.bufferData(target, data, gl.STATIC_DRAW)
      return x
    }
    b = {
      fillPos: buf(gl.ARRAY_BUFFER, lod.fillPos), fillIdx: buf(gl.ELEMENT_ARRAY_BUFFER, lod.fillIdx),
      linePos: buf(gl.ARRAY_BUFFER, lod.linePos), lineIdx: buf(gl.ELEMENT_ARRAY_BUFFER, lod.lineIdx),
    }
    g.lods[i] = b
    return b
  }
  /** The globe's mesh at a level of detail, uploaded the first time it's drawn. */
  private gpuGlobe(layer: LayerData, g: GpuLayer, i: number): GpuGlobe {
    let b = g.globe[i]
    if (b) return b
    const gl = this.gl
    const m = layer.globe![i]
    const buf = (target: number, data: ArrayBufferView) => {
      const x = gl.createBuffer()!
      gl.bindBuffer(target, x)
      gl.bufferData(target, data, gl.STATIC_DRAW)
      return x
    }
    b = { pos: buf(gl.ARRAY_BUFFER, m.pos), idx: buf(gl.ELEMENT_ARRAY_BUFFER, m.idx), line: buf(gl.ARRAY_BUFFER, m.line), lineIdx: buf(gl.ELEMENT_ARRAY_BUFFER, m.lineIdx) }
    g.globe[i] = b
    return b
  }
  /** The coarsest level of detail whose error stays under a pixel at this zoom
   *  (on the globe, a map unit is about a thousandth of its radius). */
  private lodFor(layer: LayerData, globe = false): number {
    const px = (globe ? this.view.r / MAP_SCALE : this.cam.s) * this.dpr
    let best = 0
    layer.lods.forEach((l, i) => { if (l.tol * px <= 0.8) best = i })
    return best
  }

  // ── camera ────────────────────────────────────────────────────────────────
  private top() { return this.stack[this.stack.length - 1] }
  /** The whole map: the first level's box. The camera moves over all of it, whatever level is shown. */
  private world() { return this.stack[0].layer.box }
  private pad() { return Math.min(28, this.W * 0.06) }
  private fitScale(b: Box) {
    const p = this.pad()
    return Math.min((this.W - 2 * p) / Math.max(1e-6, b[2] - b[0]), (this.H - 2 * p) / Math.max(1e-6, b[3] - b[1]))
  }
  /** The flat map's view: the screen's box in map units. */
  private viewBox(): Box {
    const hw = this.W / 2 / this.cam.s, hh = this.H / 2 / this.cam.s
    return [this.cam.x - hw, this.cam.y - hh, this.cam.x + hw, this.cam.y + hh]
  }
  private fitCam(b: Box): Cam { return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, s: this.fitScale(b) } }
  /** The same at every level: out to the whole map, in to the deepest close-up. */
  private zoomLimits(): [number, number] {
    const lo = this.fitScale(this.world())
    return [lo, Math.max(lo, this.fitScale([0, 0, DEEPEST, DEEPEST]) * CLOSE_UP)]
  }
  /** Keeps the centre over the whole map: any edge can come to the middle of
   *  the screen, no further. Says which axes it stopped. */
  private clampCam(): { x: boolean; y: boolean } {
    const b = this.world()
    const x = Math.max(b[0], Math.min(b[2], this.cam.x)), y = Math.max(b[1], Math.min(b[3], this.cam.y))
    const out = { x: x !== this.cam.x, y: y !== this.cam.y }
    this.cam.x = x; this.cam.y = y
    return out
  }
  private toMap(px: number, py: number) {
    return { x: this.cam.x + (px - this.W / 2) / this.cam.s, y: this.cam.y + (py - this.H / 2) / this.cam.s }
  }
  private local(e: PointerEvent | WheelEvent | MouseEvent) {
    const r = this.canvas.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  /** Zoom to scale `s` keeping the map point under (px, py) still. */
  private zoomAt(px: number, py: number, s: number) {
    const m = this.toMap(px, py)
    this.cam.s = s
    this.cam.x = m.x - (px - this.W / 2) / s
    this.cam.y = m.y - (py - this.H / 2) / s
  }

  // The zoom, on the map or the globe alike: the flat camera's scale (CSS px
  // per map unit) or the globe's radius (CSS px), its limits, and the scale at
  // which a level fits the screen.
  private scale() { return this.isGlobe() ? this.view.r : this.cam.s }
  private limitsNow(): [number, number] { return this.isGlobe() ? this.globeLimits() : this.zoomLimits() }
  private fitOf(lv: Level) { return this.isGlobe() ? this.globeFit(lv.layer) : this.fitScale(lv.region) }
  /** Zooms to `s` keeping the place under the screen point (px, py) still. */
  private zoomAround(px: number, py: number, s: number) {
    if (!this.isGlobe()) { this.zoomAt(px, py, s); this.clampCam(); return }
    const ll = this.globeAt(px, py)
    this.view.r = s
    if (ll) this.turnGlobe(ll[0], ll[1], px, py)
  }
  /** A zoom gesture asks for scale `raw`: held to the limits and to zoomFloor (zoom.ts). */
  private zoomStep(z: Zoom, raw: number) {
    const [lo, hi] = this.limitsNow()
    const lv = this.top()
    const base = leaveBase(lv.entered, this.fitOf(lv))
    z.v = Math.max(zoomFloor(this.depth(), z.v, lo, base, z.from), Math.min(hi, raw))
  }
  /** Up one level, keeping the camera, once a zoom gesture has crossed the line (zoom.ts). */
  private leaveIfZoomedOut(z: Zoom): boolean {
    const lv = this.top()
    if (!leavesLevel(this.depth(), z.v, this.fitOf(lv), lv.entered)) return false
    this.up(this.depth() - 1)
    // The rest of this gesture can't leave the next level too.
    z.from = Infinity
    z.v = this.scale()
    return true
  }
  /** A pinch: the scale the fingers ask for (spread `d`, from `a.d0` at scale `a.s0`),
   *  held to the limits, and the scale to show. Past the deepest close-up, or out
   *  past the whole world on the first level, it gives a little (RUBBER) and
   *  springs back when the fingers lift; elsewhere, held at a limit, the fingers
   *  carry on from there, so turning back responds at once. */
  private pinchScale(d: number, a: { s0: number; d0: number }): number {
    const z = this.pinch!
    const raw = (a.s0 * d) / a.d0
    this.zoomStep(z, raw)
    this.leaveIfZoomedOut(z)
    const [lo, hi] = this.limitsNow()
    if (raw > hi && z.v >= hi) return hi * (raw / hi) ** RUBBER
    if (this.depth() === 0 && raw < lo) return lo * (raw / lo) ** RUBBER
    if (z.v !== raw) a.s0 = (z.v * a.d0) / d
    return Math.max(lo, z.v)
  }
  /** After a pinch past a limit: back inside it, round the fingers' last centre. */
  private springBack() {
    const [lo, hi] = this.limitsNow()
    const s0 = this.scale(), s1 = Math.max(lo, Math.min(hi, s0))
    if (s1 === s0) return
    const { x, y } = this.pinchAt
    const t0 = now(), ms = this.reduced ? 0 : 220
    this.anim = (t: number) => {
      const k = ms <= 0 ? 1 : Math.min(1, (t - t0) / ms)
      this.zoomAround(x, y, s0 * (s1 / s0) ** ease(k))
      if (k >= 1) { this.settleSoon(); return false }
      return true
    }
    this.dirty = true
    this.kick()
  }
  /** Stops every movement under way: momentum, a glide, a wheel's zoom, the globe's turn. */
  private stopMoving() {
    this.vel = null
    this.gVel = null
    this.anim = null
    this.smooth = null
    this.spinning = false
    // A glide in to a level stopped halfway: where it stopped counts as where the level was entered.
    if (this.flying) { this.flying.entered = Math.min(this.flying.entered, this.scale()); this.flying = null }
  }

  // ── the globe's view ──────────────────────────────────────────────────────
  /** Whether the globe is shown: where the player picked it (the default), once every level shown has its mesh. */
  private isGlobe() { return this.globeOn && this.stack.length > 0 && this.stack.every(l => !!l.layer.globe) }
  /** Its radius: out to the whole globe with a margin, in to the flat map's
   *  deepest close-up (a town filling the screen). */
  private globeLimits(): [number, number] {
    const fit = Math.max(40, Math.min(this.W, this.H) / 2 - this.pad())
    return [fit, Math.max(fit * 2, this.zoomLimits()[1] * MAP_SCALE)]
  }
  /** The radius at which a level's land fits the screen (layer.frame), seen from above its middle. */
  private globeFit(layer: LayerData): number {
    const [lo, hi] = this.globeLimits()
    const f = layer.frame
    if (!f || f[2] >= 0.95 || f[3] >= 0.95) return lo
    const p = this.pad()
    const r = Math.min((this.W - 2 * p) / 2 / Math.max(1e-9, f[2]), (this.H - 2 * p) / 2 / Math.max(1e-9, f[3]))
    return Math.max(lo, Math.min(hi, r))
  }
  /** The longitude and latitude under a screen point; off the globe, null, or
   *  with `rim`, the nearest point on its rim. */
  private globeAt(px: number, py: number, rim = false): [number, number] | null {
    let u = (px - this.W / 2) / this.view.r, w = -(py - this.H / 2) / this.view.r
    const d = Math.hypot(u, w)
    if (d > 0.9999) {
      if (!rim) return null
      u *= 0.9999 / d; w *= 0.9999 / d
    }
    return pick(this.view, u, w)
  }
  /** Turns the globe so (lon, lat) is under the screen point (px, py); false where it can't quite. */
  private turnGlobe(lon: number, lat: number, px: number, py: number): boolean {
    const t = turnTo(this.view, lon, lat, (px - this.W / 2) / this.view.r, -(py - this.H / 2) / this.view.r)
    this.view.lon = t.lon
    this.view.lat = t.lat
    return t.exact
  }
  private globeReanchor() {
    const pts = [...this.pointers.values()]
    if (!pts.length) { this.gAnchor = null; return }
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length
    const d = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
    const ll = this.globeAt(cx, cy, true)!
    if (pts.length > 1 && !this.pinch) this.pinch = { from: this.view.r, v: this.view.r }
    this.gAnchor = { lon: ll[0], lat: ll[1], r0: this.pinch?.v ?? this.view.r, d0: d }
    this.gSamples = [{ t: now(), lon: this.view.lon, lat: this.view.lat }]
  }
  /** A drag turns the globe, keeping the point under the finger under it; a pinch zooms it too, round the fingers. */
  private globeMove() {
    if (!this.gAnchor) { this.globeReanchor(); return }
    const anchor = this.gAnchor
    const pts = [...this.pointers.values()]
    const cx = pts.reduce((a, q) => a + q.x, 0) / pts.length
    const cy = pts.reduce((a, q) => a + q.y, 0) / pts.length
    if (this.pointers.size === 1 && this.moved < 4) return
    if (pts.length > 1 && anchor.d0 > 0 && this.pinch) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      const a = { s0: anchor.r0, d0: anchor.d0 }
      const r = this.pinchScale(d, a)
      anchor.r0 = a.s0
      this.pinchAt = { x: cx, y: cy }
      this.view.r = r
    }
    // Where the point can't follow (off the rim, or past a pole), the point now under the finger takes over.
    if (!this.turnGlobe(anchor.lon, anchor.lat, cx, cy)) {
      const ll = this.globeAt(cx, cy, true)!
      anchor.lon = ll[0]; anchor.lat = ll[1]
    }
    const t = now()
    this.gSamples.push({ t, lon: this.view.lon, lat: this.view.lat })
    while (this.gSamples.length > 2 && t - this.gSamples[0].t > 100) this.gSamples.shift()
    this.dirty = true
    this.kick()
  }
  /** + / −: zooms the globe by `f`, gliding (or at once, with reduced motion). */
  private globeZoom(f: number) {
    const [lo, hi] = this.globeLimits()
    const r0 = this.view.r, r1 = Math.max(lo, Math.min(hi, r0 * f))
    const t0 = now(), ms = this.reduced ? 0 : 260
    this.anim = (t: number) => {
      const k = ms <= 0 ? 1 : Math.min(1, (t - t0) / ms)
      this.view.r = r0 * (r1 / r0) ** ease(k)
      if (k >= 1) { this.settleSoon(); return false }
      return true
    }
    this.gVel = null
    this.dirty = true
    this.kick()
  }
  private globeKey(k: string): boolean {
    const v = this.view
    const step = 80 / v.r
    if (k === "+" || k === "=") this.globeZoom(1.6)
    else if (k === "-" || k === "_") {
      // Up a level, view kept, where the step would cross the line (or the globe can't zoom out further).
      const lv = this.top()
      if (this.stack.length > 1 && (v.r <= this.globeLimits()[0] * 1.001 || leavesLevel(this.depth(), v.r / 1.6, this.fitOf(lv), lv.entered))) this.up(this.depth() - 1)
      else this.globeZoom(1 / 1.6)
    } else if (k.startsWith("Arrow")) {
      this.gVel = null
      v.lon = wrap(v.lon + (k === "ArrowLeft" ? -step : k === "ArrowRight" ? step : 0) / Math.max(0.05, Math.cos(v.lat)))
      v.lat = Math.max(-LAT_MAX, Math.min(LAT_MAX, v.lat + (k === "ArrowUp" ? step : k === "ArrowDown" ? -step : 0)))
      this.dirty = true
      this.kick()
      this.settleSoon()
    } else if (k === "Enter" || k === " ") this.activate(this.W / 2, this.H / 2)
    else return false
    return true
  }
  /** Glides the view to `to` (radius on a log scale, the turn along the shorter way). */
  private flyGlobe(to: View, ms: number, done: () => void) {
    const from = { ...this.view }
    const dl = wrap(to.lon - from.lon), lr = Math.log(to.r / from.r)
    const t0 = now()
    this.anim = (t: number) => {
      const k = ms <= 0 ? 1 : Math.min(1, (t - t0) / ms)
      const e = ease(k)
      this.view.lon = wrap(from.lon + dl * e)
      this.view.lat = from.lat + (to.lat - from.lat) * e
      this.view.r = from.r * Math.exp(lr * e)
      if (k >= 1) { done(); this.settleSoon(); return false }
      return true
    }
    this.gVel = null
    this.dirty = true
    this.kick()
  }
  /** Going down on the globe: it glides in to show the new level whole, above
   *  its middle (layer.frame). The one time a tap moves the camera; never out,
   *  so a level entered from closer in than that stays as it is. */
  private flyInto(lv: Level) {
    const f = lv.layer.frame
    const r1 = this.globeFit(lv.layer)
    lv.entered = this.view.r
    if (!f || r1 <= this.view.r * 1.05) return
    lv.entered = r1
    this.flying = lv
    const to = { lon: wrap(f[0]), lat: Math.max(-LAT_MAX, Math.min(LAT_MAX, f[1])), r: r1 }
    this.flyGlobe(to, this.reduced ? 0 : FLY_MS, () => { this.flying = null })
  }
  /** Going up on the globe (the breadcrumb, Back): it glides back out to show
   *  the level whole, or on the first level the whole globe, with the place in
   *  the middle kept. Never in. */
  private flyOut(lv: Level) {
    const r1 = this.globeFit(lv.layer)
    lv.entered = Math.min(this.view.r, r1)
    if (r1 >= this.view.r * 0.95) return
    const f = lv.layer.frame
    const to = this.stack.length > 1 && f ? { lon: wrap(f[0]), lat: Math.max(-LAT_MAX, Math.min(LAT_MAX, f[1])), r: r1 } : { lon: this.view.lon, lat: this.view.lat, r: r1 }
    this.flyGlobe(to, this.reduced ? 0 : FLY_MS, () => {})
  }

  // ── gestures ──────────────────────────────────────────────────────────────
  private reanchor() {
    if (this.isGlobe()) { this.globeReanchor(); return }
    const pts = [...this.pointers.values()]
    if (!pts.length) { this.anchor = null; return }
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length
    const d = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
    const m = this.toMap(cx, cy)
    if (pts.length > 1 && !this.pinch) this.pinch = { from: this.cam.s, v: this.cam.s }
    this.anchor = { mx: m.x, my: m.y, s0: this.pinch?.v ?? this.cam.s, d0: d }
    this.samples = [{ t: now(), x: cx, y: cy }]
  }
  private onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    this.canvas.focus({ preventScroll: true })
    try { this.canvas.setPointerCapture(e.pointerId) } catch { /* a synthetic pointer */ }
    this.pointers.set(e.pointerId, this.local(e))
    // The first touch stops whatever is moving (the globe's turn for good).
    this.stopMoving()
    if (this.pointers.size === 1) {
      this.pinched = false
      this.downAt = now()
      this.downPos = this.local(e)
      this.moved = 0
      // Start loading what a tap here would open, before the finger lifts.
      this.prefetchAt(this.downPos.x, this.downPos.y)
    }
    this.reanchor()
    this.kick()
  }
  private onMove = (e: PointerEvent) => {
    if (!this.pointers.has(e.pointerId)) return
    const p = this.local(e)
    this.pointers.set(e.pointerId, p)
    if (this.pointers.size === 1) this.moved = Math.max(this.moved, Math.hypot(p.x - this.downPos.x, p.y - this.downPos.y))
    else this.moved = 99
    // Moving the map cancels a level change still waiting for its data.
    if (this.busyNav && this.moved >= 10) this.cancelNav()
    if (this.isGlobe()) { this.globeMove(); return }
    const anchor = this.anchor
    if (!anchor) return
    const pts = [...this.pointers.values()]
    const cx = pts.reduce((a, q) => a + q.x, 0) / pts.length
    const cy = pts.reduce((a, q) => a + q.y, 0) / pts.length
    if (this.pointers.size === 1 && this.moved < 4) return
    let s = this.cam.s
    if (pts.length > 1 && anchor.d0 > 0 && this.pinch) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      // Zoomed out far enough: up a level, right now, mid-pinch, with the camera kept.
      s = this.pinchScale(d, anchor)
      this.pinchAt = { x: cx, y: cy }
    }
    // Keep the map point that was under the fingers under them, anywhere over the whole map.
    this.cam = { x: anchor.mx - (cx - this.W / 2) / s, y: anchor.my - (cy - this.H / 2) / s, s }
    const held = this.clampCam()
    // At an edge: the point under the fingers is the new anchor, so dragging back moves the map at once.
    if (held.x) anchor.mx = this.cam.x + (cx - this.W / 2) / s
    if (held.y) anchor.my = this.cam.y + (cy - this.H / 2) / s
    const t = now()
    this.samples.push({ t, x: cx, y: cy })
    while (this.samples.length > 2 && t - this.samples[0].t > 100) this.samples.shift()
    this.dirty = true
    this.kick()
  }
  private onUp = (e: PointerEvent) => {
    if (!this.pointers.has(e.pointerId)) return
    if (this.pointers.size > 1) this.pinched = true
    const wasPinch = this.pinched
    this.pointers.delete(e.pointerId)
    if (this.pointers.size) { this.reanchor(); return }
    this.anchor = null
    this.pinch = null
    this.gAnchor = null
    const t = now()
    const p = this.local(e)
    if (!wasPinch && this.moved < 10 && t - this.downAt < 500) {
      this.tap(p.x, p.y)
    } else if (wasPinch) {
      this.springBack()
    } else if (this.isGlobe()) {
      // Coasting: how far the globe turned over the last moments, up to the lift (a pause
      // before lifting means it was stopped), no faster than a flick can send it.
      const s = this.gSamples
      const a = s[0], b = s[s.length - 1]
      if (s.length > 1 && t - b.t < 50) {
        const dt = Math.max(16, t - a.t)
        const v = { lon: wrap(b.lon - a.lon) / dt, lat: (b.lat - a.lat) / dt }
        const px = Math.hypot(v.lon * Math.cos(this.view.lat), v.lat) * this.view.r
        if (px > MAX_FLING) { v.lon *= MAX_FLING / px; v.lat *= MAX_FLING / px }
        this.gVel = v
      }
    } else if (this.samples.length > 1) {
      const a = this.samples[0], b = this.samples[this.samples.length - 1]
      if (t - b.t < 50) {
        const dt = Math.max(16, t - a.t)
        const v = { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt }
        const sp = Math.hypot(v.x, v.y)
        if (sp > MAX_FLING) { v.x *= MAX_FLING / sp; v.y *= MAX_FLING / sp }
        this.vel = v
      }
    }
    this.samples = []
    this.gSamples = []
    this.kick()
    this.settleSoon()
  }
  /** A mouse wheel, Ctrl + wheel and a trackpad pinch zoom; a trackpad's
   *  two-finger scroll pans, or turns the globe (zoom.ts → isMouseWheel). A
   *  mouse wheel's steps glide; a trackpad's pinch follows at once. */
  private onWheel = (e: WheelEvent) => {
    e.preventDefault()
    if (!this.stack.length) return
    const p = this.local(e)
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1
    const t = now()
    if (t - this.wheelAt > WHEEL_GAP) { this.wheelZoom = null; this.wheelPad = false } // a new gesture
    this.wheelAt = t
    this.vel = null
    this.gVel = null
    this.anim = null
    this.spinning = false
    if (this.flying) { this.flying.entered = Math.min(this.flying.entered, this.scale()); this.flying = null }
    // Once a gesture looks like a trackpad's, it stays one (its coast can look like a wheel's steps).
    if (!e.ctrlKey && !isMouseWheel(e)) this.wheelPad = true
    if (!e.ctrlKey && this.wheelPad) {
      this.smooth = null
      if (this.isGlobe()) {
        const v = this.view
        v.lon = wrap(v.lon + (e.deltaX * unit) / v.r / Math.max(0.05, Math.cos(v.lat)))
        v.lat = Math.max(-LAT_MAX, Math.min(LAT_MAX, v.lat - (e.deltaY * unit) / v.r))
      } else {
        this.cam.x += (e.deltaX * unit) / this.cam.s
        this.cam.y += (e.deltaY * unit) / this.cam.s
        this.clampCam()
      }
    } else {
      const z = (this.wheelZoom ??= { from: this.scale(), v: this.scale() })
      // Steps add up from where the last one was headed.
      this.zoomStep(z, z.v * Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0022)))
      const left = this.leaveIfZoomedOut(z)
      const goal = Math.max(this.limitsNow()[0], z.v)
      if (e.ctrlKey || this.reduced || left) { this.smooth = null; this.zoomAround(p.x, p.y, goal) }
      else this.smooth = { goal, px: p.x, py: p.y }
    }
    this.dirty = true
    this.kick()
    this.settleSoon()
  }
  private onKey = (e: KeyboardEvent) => {
    if (!this.stack.length) return
    this.stopMoving()
    if (this.isGlobe()) { if (this.globeKey(e.key)) e.preventDefault(); return }
    const step = 80 / this.cam.s
    const k = e.key
    if (k === "+" || k === "=") this.zoomTo(this.W / 2, this.H / 2, 1.6)
    else if (k === "-" || k === "_") {
      // Up a level, camera kept, where the step would cross the line (or the map can't zoom out further).
      const lv = this.top()
      const out = this.cam.s / 1.6
      if (this.stack.length > 1 && (this.cam.s <= this.zoomLimits()[0] * 1.001 || leavesLevel(this.depth(), out, this.fitScale(lv.region), lv.entered))) this.up(this.depth() - 1)
      else this.zoomTo(this.W / 2, this.H / 2, 1 / 1.6)
    } else if (k.startsWith("Arrow")) {
      this.vel = null
      this.cam.x += k === "ArrowLeft" ? -step : k === "ArrowRight" ? step : 0
      this.cam.y += k === "ArrowUp" ? -step : k === "ArrowDown" ? step : 0
      this.clampCam()
      this.dirty = true
      this.kick()
      this.settleSoon()
    } else if (k === "Enter" || k === " ") this.activate(this.W / 2, this.H / 2)
    else return
    e.preventDefault()
  }

  /** A tap acts at once (no waiting to tell it from a double-tap: pinch,
   *  the wheel and + / − zoom). The second tap of a quick double-tap on the
   *  same spot is ignored, so it doesn't go down two levels. */
  private tap(x: number, y: number) {
    const t = now()
    if (t - this.lastNav.t < REPEAT_TAP_MS && Math.hypot(x - this.lastNav.x, y - this.lastNav.y) < 30) return
    this.lastNav = { t, x, y }
    this.activate(x, y)
  }
  /** + / −: zooms by `f` around a point, gliding (or at once, with reduced motion). */
  private zoomTo(px: number, py: number, f: number) {
    const [lo, hi] = this.zoomLimits()
    const from = { ...this.cam }
    const s1 = Math.max(lo, Math.min(hi, from.s * f))
    const m = this.toMap(px, py)
    const b = this.world()
    const to = {
      s: s1,
      x: Math.max(b[0], Math.min(b[2], m.x - (px - this.W / 2) / s1)),
      y: Math.max(b[1], Math.min(b[3], m.y - (py - this.H / 2) / s1)),
    }
    this.glide(from, to, this.reduced ? 0 : 260, () => {}, () => this.settleSoon())
  }

  // ── navigation ────────────────────────────────────────────────────────────
  /** What a tap at (x, y) would do: down into an area of the current level, a
   *  card for one with nothing below, or across to a place on a dimmed level
   *  around it (Canada from a US state, a county next door), however far the
   *  map has been moved from the current level. On the globe, the point under
   *  the finger is tried where it is on the map and a turn east and west, where
   *  a place carried past 180° (Chukotka, Fiji's Lau Islands) has its land. */
  private targetAt(x: number, y: number): Target | null {
    if (!this.stack.length) return null
    let pts: [number, number][]
    if (this.isGlobe()) {
      const ll = this.globeAt(x, y)
      if (!ll) return null
      pts = mapPoints(ll[0], ll[1])
    } else {
      const m = this.toMap(x, y)
      pts = [[m.x, m.y]]
    }
    const top = this.top()
    for (const [mx, my] of pts) {
      const a = hitTest(top.layer, this.gpuLayer(top.layer).grid, mx, my)
      // "All subdivisions" on the world level: a subdivision opens its card.
      const sub = a && this.subsOn && this.stack.length === 1 ? this.subAt(a, mx, my) : null
      if (sub) return { kind: "card", area: sub }
      if (a) return a.kids ? { kind: "down", area: a, key: a.kids } : { kind: "card", area: a }
    }
    for (let i = this.stack.length - 2; i >= 0; i--) {
      const lv = this.stack[i]
      for (const [mx, my] of pts) {
        const b = hitTest(lv.layer, this.gpuLayer(lv.layer).grid, mx, my)
        if (b && b.id !== this.stack[i + 1].parent?.id) return { kind: "side", area: b, key: b.kids, at: i }
      }
    }
    return null
  }
  private prefetchAt(x: number, y: number) {
    const t = this.targetAt(x, y)
    if (t && t.kind !== "card" && t.key) this.prefetch(t.key)
  }
  private activate(x: number, y: number) {
    if (this.busyNav) return
    const t = this.targetAt(x, y)
    if (!t) { this.ev.card(null); return }
    if (t.kind === "card") { this.ev.card(this.cardOf(t.area)); return }
    this.ev.card(null)
    if (t.kind === "down") void this.down(t.area, t.key)
    else if (t.key) void this.side(t.at, t.area, t.key)
    else this.ev.card(this.cardOf(t.area))
  }
  private cardOf(a: AreaData): CardInfo {
    return { id: a.id, name: a.name, en: a.en, flag: a.flag ? a.flag.url : null, credit: a.flag?.credit ?? null, aspect: a.flag?.aspect ?? 1.5 }
  }
  private crumbs(): Crumb[] {
    return this.stack.slice(1).map((l, i) => ({ id: l.parent!.id, name: l.parent!.name, en: l.parent!.en, depth: i + 1 }))
  }

  /** Waits for `key`'s level (the current view stays meanwhile), then hands it
   *  to `show`, which switches in one go. Null if cancelled or failed. On the
   *  globe, with its globe mesh. */
  private async fetchLevel(key: string): Promise<LayerData | null> {
    const seq = ++this.navSeq
    this.busyNav = true
    const slow = window.setTimeout(() => { if (seq === this.navSeq) this.ev.busy(true) }, 150)
    try {
      const layer = await this.prepare(key)
      if (this.globeOn && !layer.globe) await this.ensureGlobe(layer)
      return seq === this.navSeq && !this.destroyed ? layer : null
    } catch {
      return null
    } finally {
      clearTimeout(slow)
      if (seq === this.navSeq) { this.busyNav = false; this.ev.busy(false) }
    }
  }
  private cancelNav() {
    this.navSeq++
    this.busyNav = false
    this.ev.busy(false)
  }
  /** Shows the stack's top level in the next frame, with the camera exactly
   *  where it is: no fit, no glide, no fade. Stops any coasting, so the map is
   *  still when the level changes. */
  private show() {
    this.stopMoving()
    this.uploadFor(this.top().layer, this.cam)
    this.ev.path(this.stack.length - 1, this.crumbs())
    this.evictGpu()
    this.dirty = true
    this.kick()
    this.settleSoon()
  }
  /** Down one level: into `area`, showing `key`'s areas. */
  private async down(area: AreaData, key: string) {
    const layer = await this.fetchLevel(key)
    if (!layer) return
    this.stack.push({ layer, region: layer.box, parent: area, entered: this.scale() })
    this.show()
    if (this.isGlobe()) this.flyInto(this.top())
  }
  /** Across: to `area`, a place on the dimmed level `at` (below the current
   *  one), showing `key`'s areas in its place. */
  private async side(at: number, area: AreaData, key: string) {
    const layer = await this.fetchLevel(key)
    if (!layer || at >= this.stack.length - 1) return
    this.stack.splice(at + 1)
    this.stack.push({ layer, region: layer.box, parent: area, entered: this.scale() })
    this.show()
  }
  /** Up to `depth` (0: the first level) by the breadcrumb, Back or the
   *  keyboard: on the flat map with the camera kept; on the globe, gliding back
   *  out to show that level (flyOut). */
  goTo(depth: number) {
    if (!this.stack.length || depth >= this.stack.length - 1) return
    this.up(depth)
    if (this.isGlobe()) this.flyOut(this.top())
  }
  /** Up to `depth`, with the camera kept (and zooming out past a level). */
  private up(depth: number) {
    if (!this.stack.length || depth >= this.stack.length - 1) return
    this.ev.card(null)
    if (this.busyNav) this.cancelNav()
    this.stack.splice(depth + 1)
    // Arriving counts as entering: leaving it again is measured from here.
    this.top().entered = this.scale()
    this.show()
  }
  /** Opens on a place (a deep link: the Codex's "Show on Flag Map",
   *  ?play=flagmap&at=us/33/33001/3300128740): down through each id in turn
   *  from the first level, as taps there would go, and the last one's card when
   *  it has nothing below. A deep link is a first view, so the camera is placed
   *  once more: on the flat map fitted round the place, on the globe gliding in
   *  to it, as going down does. Resolves false (the map where the last id found
   *  left it) when an id isn't on its level. */
  async openPath(ids: string[]): Promise<boolean> {
    if (!this.stack.length || !ids.length) return false
    let place: AreaData | null = null
    let found = true
    for (const id of ids) {
      const a = this.top().layer.areas.find(x => x.id === id)
      if (!a) { found = false; break }
      if (!a.kids) { place = a; break }
      const layer = await this.fetchLevel(a.kids)
      if (!layer || this.destroyed) return false
      this.stack.push({ layer, region: layer.box, parent: a, entered: this.scale() })
    }
    if (this.stack.length === 1 && !place) return false
    const lv = this.top()
    // The place with room round it (its neighbours show), or the level it opened.
    const b = place?.box ?? lv.region
    const m = place ? Math.max(b[2] - b[0], b[3] - b[1]) * 0.75 : 0
    const cam = this.fitCam([b[0] - m, b[1] - m, b[2] + m, b[3] + m])
    const [lo, hi] = this.zoomLimits()
    cam.s = Math.max(lo, Math.min(hi, cam.s))
    this.stopMoving()
    if (this.isGlobe()) {
      const [lon, lat] = eeInverse(cam.x, cam.y)
      const [glo, ghi] = this.globeLimits()
      const to = { lon: wrap(lon), lat: Math.max(-LAT_MAX, Math.min(LAT_MAX, lat)), r: Math.max(glo, Math.min(ghi, cam.s * eeScale(lon, lat))) }
      this.show()
      lv.entered = to.r
      this.flying = lv
      this.flyGlobe(to, this.reduced ? 0 : FLY_MS * 1.6, () => { this.flying = null })
    } else {
      this.cam = cam
      this.clampCam()
      lv.entered = this.cam.s
      this.show()
    }
    if (place) this.ev.card(this.cardOf(place))
    return found
  }
  depth() { return this.stack.length - 1 }
  /** Where an area (or patch) of the deepest level is on screen (CSS px in the canvas), for tests. */
  screenOf(id: string): { x: number; y: number } | null {
    const top = this.stack.length ? this.top().layer : null
    const a = top ? top.areas.find(x => x.id === id) ?? top.patches.find(x => x.id === id) : null
    if (a && this.isGlobe()) {
      const p = this.globeLabel(a, rotation(this.view))
      return p && p.z > 0 ? { x: p.x, y: p.y } : null
    }
    const p = a?.label ?? (a ? [(a.box[0] + a.box[2]) / 2, (a.box[1] + a.box[3]) / 2] : null)
    return p ? { x: (p[0] - this.cam.x) * this.cam.s + this.W / 2, y: (p[1] - this.cam.y) * this.cam.s + this.H / 2 } : null
  }
  isBusy() { return this.busyNav }
  /** Whether anything is moving (a glide, momentum, a wheel's zoom, the turn), for tests. */
  isMoving() { return !!(this.anim || this.vel || this.gVel || this.smooth || this.spinning) }
  /** The camera, for tests. */
  camera(): Cam { return { ...this.cam } }
  /** The globe's view, while it's shown, for tests. */
  globe(): (View & { spinning: boolean; limits: [number, number] }) | null {
    return this.isGlobe() ? { ...this.view, spinning: this.spinning, limits: this.globeLimits() } : null
  }
  /** The zoom limits and the whole map's box, for tests. */
  limits(): { zoom: [number, number]; world: Box } | null {
    return this.stack.length ? { zoom: this.zoomLimits(), world: [...this.world()] as Box } : null
  }

  private glide(from: Cam, to: Cam, ms: number, step: (k: number) => void, done: () => void) {
    const t0 = now()
    const ls0 = Math.log(from.s), ls1 = Math.log(to.s)
    // Interpolate the centre in screen terms, so the glide feels even while it zooms.
    this.anim = (t: number) => {
      const k = ms <= 0 ? 1 : Math.min(1, (t - t0) / ms)
      const e = ease(k)
      const s = Math.exp(ls0 + (ls1 - ls0) * e)
      const w = Math.abs(ls1 - ls0) < 1e-3 ? e : (1 / from.s - 1 / s) / (1 / from.s - 1 / to.s)
      const u = Number.isFinite(w) ? Math.max(0, Math.min(1, w)) : e
      this.cam = { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u, s }
      step(e)
      if (k >= 1) { done(); return false }
      return true
    }
    this.vel = null
    this.dirty = true
    this.kick()
  }

  // ── frames ────────────────────────────────────────────────────────────────
  /** Calls `fn` with how long each frame's drawing took, in ms (the frame-time probe). */
  onFrame(fn: ((t: number) => void) | null) { this.frameHook = fn }

  private kick() {
    if (!this.raf && !this.destroyed) this.raf = requestAnimationFrame(this.frame)
  }
  private frame = (t: number) => {
    this.raf = 0
    if (this.destroyed || this.gl.isContextLost()) return
    const dt = this.lastFrame ? Math.min(50, t - this.lastFrame) : 16
    this.lastFrame = t
    let moving = false
    if (this.anim) {
      if (this.anim(t)) moving = true
      else this.anim = null
      this.dirty = true
    } else if (this.smooth && !this.pointers.size && this.stack.length) {
      // A mouse wheel's step, gliding in: a share of the way each frame, round the pointer.
      const z = this.smooth, cur = this.scale()
      let next = cur * (z.goal / cur) ** (1 - Math.exp(-dt / WHEEL_GLIDE))
      if (Math.abs(Math.log(z.goal / next)) < 0.002) { next = z.goal; this.smooth = null; this.settleSoon() }
      this.zoomAround(z.px, z.py, next)
      moving = true
      this.dirty = true
    } else if (this.isGlobe() && this.gVel && !this.pointers.size) {
      // The globe's momentum, slowing as the flat map's does; it stops at a pole.
      const v = this.view, g = this.gVel
      v.lon = wrap(v.lon + g.lon * dt)
      const lat = v.lat + g.lat * dt
      v.lat = Math.max(-LAT_MAX, Math.min(LAT_MAX, lat))
      const decay = Math.exp(-dt / COAST)
      g.lon *= decay
      g.lat = v.lat !== lat ? 0 : g.lat * decay
      if (Math.hypot(g.lon * Math.cos(v.lat), g.lat) * v.r < 0.02) { this.gVel = null; this.settleSoon() }
      moving = true
      this.dirty = true
    } else if (this.isGlobe() && this.spinning && !this.pointers.size) {
      // Its turn when it opens: west to east, as the Earth turns.
      this.view.lon = wrap(this.view.lon - SPIN * dt)
      moving = true
      this.dirty = true
    } else if (this.vel && !this.pointers.size && this.stack.length && !this.isGlobe()) {
      // Momentum, slowing like a puck on ice, anywhere over the whole map; it stops dead at the map's edge.
      this.cam.x -= (this.vel.x * dt) / this.cam.s
      this.cam.y -= (this.vel.y * dt) / this.cam.s
      const held = this.clampCam()
      const decay = Math.exp(-dt / COAST)
      this.vel.x = held.x ? 0 : this.vel.x * decay
      this.vel.y = held.y ? 0 : this.vel.y * decay
      if (Math.hypot(this.vel.x, this.vel.y) < 0.02) { this.vel = null; this.settleSoon() }
      moving = true
      this.dirty = true
    }
    if (this.dirty) {
      this.dirty = false
      const t0 = now()
      this.draw()
      this.frameHook?.(now() - t0)
    }
    if (moving || this.anim || this.dirty) this.kick()
    else this.lastFrame = 0
  }

  /** Once the map is still: sharper flags where they're now drawn bigger. */
  private settleSoon() {
    clearTimeout(this.settleTimer)
    this.settleTimer = window.setTimeout(() => {
      if (this.pointers.size || this.vel || this.gVel || this.anim || this.smooth) { this.settleSoon(); return }
      this.sharpen()
      this.fillSubs()
    }, 120)
  }
  private visibleFlags(cam: Cam, layer: LayerData, patches = true): { url: string; want: number }[] {
    const out: { url: string; want: number }[] = []
    const list = patches ? layer.areas.concat(layer.patches) : layer.areas
    if (this.globeOn && layer.caps) {
      // On the globe: what the view's cap meets, at the globe's scale in its middle.
      const cap = viewCap(this.view, this.W, this.H), k = this.view.r / MAP_SCALE, caps = layer.caps
      list.forEach((a, i) => {
        if (a.flag && capsMeet(caps, i * 4, cap)) out.push({ url: a.flag.url, want: globeFlagSpan(a) * k * this.dpr })
      })
      return out
    }
    const vx0 = cam.x - this.W / 2 / cam.s, vx1 = cam.x + this.W / 2 / cam.s
    const vy0 = cam.y - this.H / 2 / cam.s, vy1 = cam.y + this.H / 2 / cam.s
    for (const a of list) {
      if (!a.flag || a.box[2] < vx0 || a.box[0] > vx1 || a.box[3] < vy0 || a.box[1] > vy1) continue
      out.push({ url: a.flag.url, want: flagSpan(a) * cam.s * this.dpr })
    }
    return out
  }
  private uploadFor(layer: LayerData, cam: Cam) {
    for (const f of this.visibleFlags(cam, layer)) this.upload(this.tex(f.url), Math.min(f.want, 1024))
  }
  private sharpen() {
    const jobs: { t: Tex; want: number }[] = []
    for (const lv of this.stack) {
      for (const f of this.visibleFlags(this.cam, lv.layer)) {
        const t = this.tex(f.url)
        if (t.img && !t.failed && t.w < Math.min(MAX_TEX, pow2(f.want))) jobs.push({ t, want: f.want })
      }
    }
    // "All subdivisions": the subdivisions' flags in view (only those loaded: never starts one).
    if (this.subsOn && this.mode === "fill" && this.stack.length) {
      for (const l of this.subsShown(this.stack[1]?.parent?.id ?? null)) {
        for (const f of this.visibleFlags(this.cam, l, false)) {
          const t = this.texs.get(f.url)
          if (t?.img && !t.failed && t.tex && t.w < Math.min(MAX_TEX, pow2(f.want))) jobs.push({ t, want: f.want })
        }
      }
    }
    // A few per frame, so sharpening never holds up a touch.
    const run = () => {
      if (this.destroyed || this.pointers.size || this.anim) return
      const t0 = now()
      while (jobs.length && now() - t0 < 8) {
        const j = jobs.shift()!
        this.upload(j.t, j.want)
        this.dirty = true
      }
      this.kick()
      if (jobs.length) requestAnimationFrame(run)
    }
    if (jobs.length) requestAnimationFrame(run)
  }

  private draw() {
    const gl = this.gl
    this.frameUploadMs = 0
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    if (this.isGlobe()) {
      this.drawGlobe()
      this.drawLabels(this.top())
      return
    }
    gl.clearColor(WATER[0], WATER[1], WATER[2], 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    // Drawn bottom to top; each level dims what's under it (each level is
    // faded towards the water by every dim above it: no extra full-screen
    // pass). A country is hidden under its states; its neighbour shows, dimmed.
    const n = this.stack.length
    for (let i = 0; i < n; i++) {
      const above = n - 1 - i
      const dim = 1 - (1 - DIM) ** above
      // The area the next level sits on is hidden under it: skip it.
      const hidden = this.stack[i + 1]?.parent?.id ?? null
      this.drawLayer(this.stack[i], i === n - 1, dim, hidden)
    }
    this.drawLabels(this.top())
  }
  private camUniform(layer: LayerData): [number, number, number, number] {
    return [this.cam.x - layer.origin[0], this.cam.y - layer.origin[1], (2 * this.cam.s) / this.W, (-2 * this.cam.s) / this.H]
  }
  /** A border's width (device px) and strength: a level's own (see lineCap);
   *  with "All subdivisions", the subdivisions' (thin, lighter) and the
   *  countries' over them (a little stronger). `k` is CSS px per map unit. */
  private lineStyle(layer: LayerData, k: number, focus: boolean, dim: number, kind: "level" | "sub" | "country"): { px: number; ba: number } {
    const share = typicalSize(layer) * k
    const css = kind === "sub" ? Math.min(SUB_LINE_CAP, share * SUB_LINE_SHARE)
      : kind === "country" ? Math.max(COUNTRY_LINE[0], Math.min(COUNTRY_LINE[1], share * LINE_SHARE * 2))
      : Math.min(lineCap(layer.key), share * LINE_SHARE)
    const px = css * (focus ? 1 : 0.75) * this.dpr
    const a = kind === "sub" ? SUB_ALPHA : kind === "country" ? COUNTRY_ALPHA : BORDER_ALPHA
    return { px, ba: a * (focus ? 1 : 2 / 3) * (1 - dim) * Math.min(1, px) }
  }
  private drawLayer(level: Level, focus: boolean, dim: number, hidden: string | null) {
    const layer = level.layer
    // "All subdivisions" on the world level: each country with a level below it
    // as its subdivisions, over its own flag (which shows through where one has
    // no flag, or none yet); their borders thin, the countries' over them.
    const world = this.subsOn && level === this.stack[0]
    const subs = world ? this.subsShown(hidden) : []
    this.drawFills(layer, dim, hidden, false)
    for (const l of subs) this.drawFills(l, dim, null, true)
    for (const l of subs) this.drawBorders(l, this.lineStyle(l, this.cam.s, focus, dim, "sub"))
    this.drawBorders(layer, this.lineStyle(layer, this.cam.s, focus, dim, world ? "country" : "level"))
  }
  /** A level's fills: one draw per landmass, with its flag's texture and
   *  rectangle; then its patches. `sub`: a country's subdivisions over the world
   *  level, drawn only where a flag is ready (never starting one: fillSubs does),
   *  without patches. */
  private drawFills(layer: LayerData, dim: number, hidden: string | null, sub: boolean) {
    const gl = this.gl
    const g = this.gpuLayer(layer)
    const li = this.lodFor(layer)
    const lod = layer.lods[li]
    const b = this.gpuLod(layer, g, li)
    const cam = this.camUniform(layer)
    const [vx0, vy0, vx1, vy1] = this.viewBox()
    const off = (ar: AreaData) => ar.box[2] < vx0 || ar.box[0] > vx1 || ar.box[3] < vy0 || ar.box[1] > vy1
    const f = this.progs.fill
    gl.useProgram(f.p)
    gl.bindBuffer(gl.ARRAY_BUFFER, b.fillPos)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.fillIdx)
    const ap = f.a("a_pos")
    gl.enableVertexAttribArray(ap)
    gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0)
    gl.uniform4f(f.u("u_cam"), ...cam)
    gl.uniform3f(f.u("u_land"), LAND[0], LAND[1], LAND[2])
    gl.uniform3f(f.u("u_water"), WATER[0], WATER[1], WATER[2])
    gl.uniform1f(f.u("u_dim"), dim)
    gl.uniform1f(f.u("u_alpha"), 1)
    gl.uniform1i(f.u("u_tex"), 0)
    gl.activeTexture(gl.TEXTURE0)
    const uRect = f.u("u_rect"), uUse = f.u("u_useTex")
    const fill = this.mode === "fill"
    const flagTex = (ar: AreaData): Tex | null => {
      if (!fill || !ar.flag) return null
      const t = sub ? this.texs.get(ar.flag.url) : this.tex(ar.flag.url)
      if (!t) return null
      const want = Math.min(1024, flagSpan(ar) * this.cam.s * this.dpr)
      if (!t.tex && t.img) { if (sub) this.uploadSub(t, want); else this.upload(t, want) }
      return t.tex ? t : null
    }
    const drawArea = (ar: AreaData, di: number, t: Tex | null) => {
      gl.uniform1f(uUse, t ? 1 : 0)
      if (t) { gl.bindTexture(gl.TEXTURE_2D, t.tex); t.used = now() }
      for (const [gi, start, count] of lod.draws[di]) {
        if (t) {
          const r = ar.flag!.rects[gi] ?? ar.flag!.rects[0]
          gl.uniform4f(uRect, r[0] - layer.origin[0], r[1] - layer.origin[1], r[2], r[3])
        }
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, start * 4)
      }
    }
    layer.areas.forEach((ar, ai) => {
      if (ar.id === hidden || off(ar)) return
      const t = flagTex(ar)
      if (t || !sub) drawArea(ar, ai, t)
    })
    // Flags showing through unflagged areas, over them (in Label mode they'd be plain land: skipped).
    const na = layer.areas.length
    if (!sub) {
      layer.patches.forEach((pa, pi) => {
        if (pa.parent === hidden || off(pa)) return
        const t = flagTex(pa)
        if (t) drawArea(pa, na + pi, t)
      })
    }
    gl.disableVertexAttribArray(ap)
  }
  /** A level's borders, `px` device px wide at strength `ba` (lineStyle); only the tiles in view. */
  private drawBorders(layer: LayerData, { px, ba }: { px: number; ba: number }) {
    if (ba < 0.01) return
    const gl = this.gl
    const g = this.gpuLayer(layer)
    const li = this.lodFor(layer)
    const lod = layer.lods[li]
    const b = this.gpuLod(layer, g, li)
    const [vx0, vy0, vx1, vy1] = this.viewBox()
    const l = this.progs.line
    gl.useProgram(l.p)
    gl.bindBuffer(gl.ARRAY_BUFFER, b.linePos)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.lineIdx)
    const lp = l.a("a_pos"), ln = l.a("a_nrm"), lt = l.a("a_tan"), ls = l.a("a_side")
    for (const [loc, off, n] of [[lp, 0, 2], [ln, 8, 2], [lt, 16, 2], [ls, 24, 1]] as const) {
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 28, off)
    }
    gl.uniform4f(l.u("u_cam"), ...this.camUniform(layer))
    // Thinner than a device pixel, it's drawn a pixel wide and fainter instead
    // (lineStyle). Drawn half a device pixel wider each side, which the shader fades.
    const halfPx = Math.max(1, px) / 2 + 0.5
    gl.uniform1f(l.u("u_half"), halfPx / this.dpr / this.cam.s)
    gl.uniform1f(l.u("u_halfPx"), halfPx)
    gl.uniform4f(l.u("u_color"), BORDER[0] * ba, BORDER[1] * ba, BORDER[2] * ba, ba)
    const m = 2 / this.cam.s // a little margin for the line's width
    for (const [first, count, x0, y0, x1, y1] of lod.lineTiles) {
      if (x1 < vx0 - m || x0 > vx1 + m || y1 < vy0 - m || y0 > vy1 + m) continue
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, first * 4)
    }
    for (const loc of [lp, ln, lt, ls]) gl.disableVertexAttribArray(loc)
  }
  /** The globe: the sea; each level, bottom to top, as on the flat map (its
   *  landmasses with their flags, its borders; the levels under the current one
   *  dimmed, the area the next sits on left out); the rim. Only the chunks and
   *  border tiles the view can see are drawn. */
  private drawGlobe() {
    const gl = this.gl
    const v = this.view
    const R = rotation(v)
    const sx = (2 * v.r) / this.W, sy = (2 * v.r) / this.H
    // Close up the rim is far off the screen: the sea is one colour (the middle's).
    const whole = v.r < 2 * Math.hypot(this.W, this.H)
    const sea = whole ? WATER : GLOBE_WATER
    gl.clearColor(sea[0], sea[1], sea[2], 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const disc = (rimOnly: boolean) => {
      const d = this.progs.disc
      gl.useProgram(d.p)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.discBuf)
      const aq = d.a("a_q")
      gl.enableVertexAttribArray(aq)
      gl.vertexAttribPointer(aq, 2, gl.FLOAT, false, 0, 0)
      gl.uniform2f(d.u("u_scale"), sx, sy)
      gl.uniform1f(d.u("u_px"), v.r * this.dpr)
      gl.uniform3f(d.u("u_water"), GLOBE_WATER[0], GLOBE_WATER[1], GLOBE_WATER[2])
      gl.uniform4f(d.u("u_rim"), RIM[0] * RIM[3], RIM[1] * RIM[3], RIM[2] * RIM[3], RIM[3])
      gl.uniform1f(d.u("u_rimOnly"), rimOnly ? 1 : 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      gl.disableVertexAttribArray(aq)
    }
    if (whole) disc(false)
    const n = this.stack.length
    for (let i = 0; i < n; i++) {
      const dim = 1 - (1 - DIM) ** (n - 1 - i)
      this.drawGlobeLevel(this.stack[i], i === n - 1, dim, this.stack[i + 1]?.parent?.id ?? null, R, sx, sy)
    }
    if (whole) disc(true)
  }
  private drawGlobeLevel(level: Level, focus: boolean, dim: number, hidden: string | null, R: number[], sx: number, sy: number) {
    const layer = level.layer
    const k = this.view.r / MAP_SCALE
    // "All subdivisions" on the world level, as on the flat map (drawLayer).
    const world = this.subsOn && level === this.stack[0]
    const subs = world ? this.subsShown(hidden) : []
    this.globeFills(layer, dim, hidden, false, R, sx, sy)
    for (const l of subs) this.globeFills(l, dim, null, true, R, sx, sy)
    for (const l of subs) this.globeBorders(l, this.lineStyle(l, k, focus, dim, "sub"), R)
    this.globeBorders(layer, this.lineStyle(layer, k, focus, dim, world ? "country" : "level"), R)
  }
  /** A turned origin, for the GPU to add its offsets to (in doubles). */
  private globeOrigin(loc: WebGLUniformLocation | null, R: number[], o: ArrayLike<number>, at: number) {
    this.gl.uniform3f(loc, R[0] * o[at] + R[1] * o[at + 1] + R[2] * o[at + 2], R[3] * o[at] + R[4] * o[at + 1] + R[5] * o[at + 2], R[6] * o[at] + R[7] * o[at + 1] + R[8] * o[at + 2])
  }
  /** A level's fills on the globe: one draw per chunk of a landmass, with its
   *  flag's texture; `sub` as drawFills. */
  private globeFills(layer: LayerData, dim: number, hidden: string | null, sub: boolean, R: number[], sx: number, sy: number) {
    const gl = this.gl
    const v = this.view
    const g = this.gpuLayer(layer)
    const li = this.lodFor(layer, true)
    const mesh = layer.globe![li]
    const b = this.gpuGlobe(layer, g, li)
    const rot = new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]) // column by column
    const cap = viewCap(v, this.W, this.H)
    const caps = layer.caps!
    const k = v.r / MAP_SCALE
    const f = this.progs.gfill
    gl.useProgram(f.p)
    gl.bindBuffer(gl.ARRAY_BUFFER, b.pos)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.idx)
    const au = f.a("a_uv"), ad = f.a("a_d")
    gl.enableVertexAttribArray(au)
    gl.enableVertexAttribArray(ad)
    gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 20, 0)
    gl.vertexAttribPointer(ad, 3, gl.FLOAT, false, 20, 8)
    gl.uniformMatrix3fv(f.u("u_rot"), false, rot)
    gl.uniform2f(f.u("u_scale"), sx, sy)
    gl.uniform3f(f.u("u_land"), LAND[0], LAND[1], LAND[2])
    gl.uniform3f(f.u("u_water"), GLOBE_WATER[0], GLOBE_WATER[1], GLOBE_WATER[2])
    gl.uniform1f(f.u("u_dim"), dim)
    gl.uniform1i(f.u("u_tex"), 0)
    gl.activeTexture(gl.TEXTURE0)
    const uO = f.u("u_o"), uUse = f.u("u_useTex")
    const fill = this.mode === "fill"
    const na = layer.areas.length
    const all = sub ? layer.areas : layer.areas.concat(layer.patches)
    all.forEach((ar, ai) => {
      if (ai < na ? ar.id === hidden : ar.parent === hidden) return
      if (!capsMeet(caps, ai * 4, cap)) return
      let t: Tex | null = null
      if (fill && ar.flag) {
        t = (sub ? this.texs.get(ar.flag.url) : this.tex(ar.flag.url)) ?? null
        const want = Math.min(1024, globeFlagSpan(ar) * k * this.dpr)
        if (t && !t.tex && t.img) { if (sub) this.uploadSub(t, want); else this.upload(t, want) }
        if (t && !t.tex) t = null
      }
      // A patch is only its flag: plain land in Label mode, so skipped (and a subdivision with no flag ready shows its country's).
      if ((ai >= na || sub) && !t) return
      gl.uniform1f(uUse, t ? 1 : 0)
      if (t) { gl.bindTexture(gl.TEXTURE_2D, t.tex); t.used = now() }
      for (const d of mesh.draws[ai]) {
        if (!capsMeet(d, 3, cap)) continue
        this.globeOrigin(uO, R, d, 3)
        gl.drawElements(gl.TRIANGLES, d[2], gl.UNSIGNED_INT, d[1] * 4)
      }
    })
    gl.disableVertexAttribArray(au)
    gl.disableVertexAttribArray(ad)
  }
  /** A level's borders on the globe (as thin as the flat map's at the same scale: lineStyle); only the tiles in view. */
  private globeBorders(layer: LayerData, { px, ba }: { px: number; ba: number }, R: number[]) {
    if (ba < 0.01) return
    const gl = this.gl
    const v = this.view
    const g = this.gpuLayer(layer)
    const li = this.lodFor(layer, true)
    const mesh = layer.globe![li]
    const b = this.gpuGlobe(layer, g, li)
    const rot = new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]])
    const cap = viewCap(v, this.W, this.H)
    const l = this.progs.gline
    gl.useProgram(l.p)
    gl.bindBuffer(gl.ARRAY_BUFFER, b.line)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.lineIdx)
    const la = l.a("a_a"), lb = l.a("a_b"), lc = l.a("a_corner")
    for (const [loc, off, n] of [[la, 0, 3], [lb, 12, 3], [lc, 24, 2]] as const) {
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 32, off)
    }
    const halfPx = Math.max(1, px) / 2 + 0.5
    gl.uniformMatrix3fv(l.u("u_rot"), false, rot)
    gl.uniform1f(l.u("u_r"), v.r)
    gl.uniform2f(l.u("u_clip"), 2 / this.W, 2 / this.H)
    gl.uniform1f(l.u("u_half"), halfPx / this.dpr)
    gl.uniform1f(l.u("u_halfPx"), halfPx)
    gl.uniform4f(l.u("u_color"), BORDER[0] * ba, BORDER[1] * ba, BORDER[2] * ba, ba)
    const lo = l.u("u_o")
    // (A little margin for the lines' width.)
    const lineCapView = [cap[0], cap[1], cap[2], cap[3] + 4 / v.r]
    for (const tile of mesh.lineTiles) {
      if (!capsMeet(tile, 2, lineCapView)) continue
      this.globeOrigin(lo, R, tile, 2)
      gl.drawElements(gl.TRIANGLES, tile[1], gl.UNSIGNED_INT, tile[0] * 4)
    }
    for (const loc of [la, lb, lc]) gl.disableVertexAttribArray(loc)
  }

  // ── Label mode: names and small flags, drawn over the map each frame ──────
  private labelSph = new WeakMap<AreaData, [number, number, number]>()
  /** Where an area's label is on the globe: on screen (CSS px), and how far round towards you (z, 1 in the middle). */
  private globeLabel(a: AreaData, R: number[]): { x: number; y: number; z: number } | null {
    if (!a.label) return null
    let p = this.labelSph.get(a)
    if (!p) { p = mapToSphere(a.label[0], a.label[1]); this.labelSph.set(a, p) }
    const q = rotate(R, p)
    return { x: this.W / 2 + q[0] * this.view.r, y: this.H / 2 - q[1] * this.view.r, z: q[2] }
  }
  private textW = new Map<string, number>()
  private labelsShown = true
  private sorted = new WeakMap<AreaData[], AreaData[]>()
  /** Biggest first, so a big area's label wins over its small neighbours'. */
  private bySize(layer: LayerData, patches: boolean): AreaData[] {
    const list = patches ? layer.patches : layer.areas
    let s = this.sorted.get(list)
    if (!s) {
      const size = (a: AreaData) => (a.box[2] - a.box[0]) * (a.box[3] - a.box[1])
      s = [...list].sort((a, b) => size(b) - size(a))
      this.sorted.set(list, s)
    }
    return s
  }
  /** Label mode: the level's names, and small flags for what has one. Flags
   *  showing through (patches: a flagged town in an unflagged county) go
   *  first, however small, so they aren't crowded out by the bigger names. */
  private drawLabels(level: Level | undefined) {
    const c = this.lctx
    if (this.mode !== "label" && !this.labelsShown) return
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, this.labels.width, this.labels.height)
    this.labelsShown = this.mode === "label"
    // Nothing to name before the first level has loaded (Label chosen while the map opens).
    if (!this.labelsShown || !level) return
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    const placed: Box[] = []
    // On the globe: only the near side's, foreshortened towards the rim.
    const globe = this.isGlobe(), R = globe ? rotation(this.view) : null, k = this.view.r / MAP_SCALE
    for (const a of this.bySize(level.layer, true).concat(this.bySize(level.layer, false))) {
      if (!a.label) continue
      let x: number, y: number, sw: number
      if (R) {
        const p = this.globeLabel(a, R)
        if (!p || p.z < 0.3) continue
        x = p.x; y = p.y
        sw = (a.box[2] - a.box[0]) * k * (0.4 + 0.6 * p.z)
      } else {
        sw = (a.box[2] - a.box[0]) * this.cam.s
        x = (a.label[0] - this.cam.x) * this.cam.s + this.W / 2
        y = (a.label[1] - this.cam.y) * this.cam.s + this.H / 2
      }
      if (sw < 28 && !a.parent) continue
      if (x < -80 || x > this.W + 80 || y < -40 || y > this.H + 40) continue
      const name = this.labelName(a)
      const size = sw > 160 ? 13 : 11
      c.font = `600 ${size}px Inter, system-ui, sans-serif`
      const key = `${size}|${name}`
      let tw = this.textW.get(key)
      if (tw === undefined) { tw = c.measureText(name).width; this.textW.set(key, tw) }
      if (tw > sw * 1.6 && !a.parent) continue
      const t = a.flag ? this.tex(a.flag.url) : null
      const small = t ? this.smallFlag(t) : null
      const fh = small ? Math.round(Math.min(18, Math.max(a.parent ? 12 : 10, sw / 8))) : 0
      const fw = small ? Math.round((fh * small.width) / small.height) : 0
      const hgt = fh + (fh ? 3 : 0) + size
      const box: Box = [x - Math.max(tw, fw) / 2 - 3, y - hgt / 2 - 2, x + Math.max(tw, fw) / 2 + 3, y + hgt / 2 + 2]
      // (On the globe, a label is shown whole or not at all, and on the globe: one at the rim
      // would hang off it into the sky, or off the screen.)
      if (R && (box[0] < 0 || box[2] > this.W)) continue
      if (R) {
        const cx = this.W / 2, cy = this.H / 2, r2 = this.view.r * this.view.r
        if ([[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].some(([bx, by]) => (bx - cx) ** 2 + (by - cy) ** 2 > r2)) continue
      }
      if (placed.some(b => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3])) continue
      placed.push(box)
      let ty = y - hgt / 2
      if (small) {
        c.drawImage(small, x - fw / 2, ty, fw, fh)
        c.strokeStyle = "rgba(61, 47, 28, 0.5)"
        c.lineWidth = 0.5
        c.strokeRect(x - fw / 2, ty, fw, fh)
        ty += fh + 3
      }
      c.textAlign = "center"
      c.textBaseline = "top"
      c.lineJoin = "round"
      c.lineWidth = 3
      c.strokeStyle = LABEL_HALO
      c.strokeText(name, x, ty)
      c.fillStyle = LABEL_INK
      c.fillText(name, x, ty)
    }
  }
  /** Set by the screen: an area's name in the player's language. */
  labelName: (a: { id: string; name: string; en?: string }) => string = a => a.name
}
