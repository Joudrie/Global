// A flag's enamel pin in live 3D (three.js): Flag Gacha's reveal and the pin
// sheet, and scripts/pins/bake.mjs, which renders each pin's still picture
// with this same code so the two always match. Loaded on its own (a dynamic
// import), never with the first page.
//
// The maps come from src/pins/make.ts, baked into public/pins/ (see pinFiles).
// The face is a finely divided plane raised by the height map, with a normal
// map worked out here from the same heights; the body is the pin's outline
// extruded, in polished silver. A small studio of thin, bright strip lights
// gives the crisp reflections.
import * as THREE from "three"

export interface PinData {
  color: TexImageSource
  surface: TexImageSource
  shape: [number, number][]
  w: number
  h: number
}

export interface PinShape { w: number; h: number; shape: [number, number][] }

const BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"

/** Where a country's baked pin lives (lower-case code). */
export const pinFiles = (code: string) => {
  const c = code.toLowerCase()
  return { color: `${BASE}pins/maps/${c}.webp`, surface: `${BASE}pins/maps/${c}.png`, thumb: `${BASE}pins/${c}.webp`, shapes: `${BASE}pins/shapes.json` }
}

let shapes: Promise<Record<string, PinShape>> | null = null
function loadShapes(): Promise<Record<string, PinShape>> {
  if (!shapes) {
    shapes = fetch(pinFiles("xx").shapes).then(r => { if (!r.ok) throw new Error(`shapes ${r.status}`); return r.json() })
    shapes.catch(() => { shapes = null })
  }
  return shapes
}

function image(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => {
    const img = new Image()
    img.decoding = "async"
    img.onload = () => ok(img)
    img.onerror = () => no(new Error(`couldn't load ${src}`))
    img.src = src
  })
}

/** A country's pin, from its baked files. */
export async function loadPin(code: string): Promise<PinData> {
  const f = pinFiles(code)
  const [all, color, surface] = await Promise.all([loadShapes(), image(f.color), image(f.surface)])
  const s = all[code.toUpperCase()]
  if (!s) throw new Error(`no pin for ${code}`)
  return { color, surface, shape: s.shape, w: s.w, h: s.h }
}

/** Whether this device can draw the pins at all. */
export function canDraw3D(): boolean {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch { return false }
}

function pixels(src: TexImageSource, w: number, h: number): Uint8ClampedArray {
  const c = document.createElement("canvas"); c.width = w; c.height = h
  const g = c.getContext("2d", { willReadFrequently: true })!
  g.drawImage(src as CanvasImageSource, 0, 0, w, h)
  return g.getImageData(0, 0, w, h).data
}

/** The normal map, from the surface map's heights (its red channel). */
function normalMap(surface: TexImageSource, W: number, H: number): THREE.DataTexture {
  const s = pixels(surface, W, H)
  const out = new Uint8Array(W * H * 4)
  const k = 9 / 255
  const hAt = (x: number, y: number) => s[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = -(hAt(x + 1, y) - hAt(x - 1, y)) * k, ny = (hAt(x, y + 1) - hAt(x, y - 1)) * k
    const l = Math.hypot(nx, ny, 1)
    // DataTexture rows run bottom-up: write row y at H-1-y.
    const p = ((H - 1 - y) * W + x) * 4
    out[p] = (nx / l * 0.5 + 0.5) * 255; out[p + 1] = (ny / l * 0.5 + 0.5) * 255; out[p + 2] = (1 / l * 0.5 + 0.5) * 255; out[p + 3] = 255
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat)
  t.generateMipmaps = true
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

function studio(renderer: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x2a3244, side: THREE.BackSide })))
  const strip = (w: number, h: number, x: number, y: number, z: number, c: number, k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  strip(12, 0.9, 0, 6, 5, 0xffffff, 9)      // long strip overhead
  strip(0.8, 10, -7, 0, 4, 0xfff1e0, 6)     // warm strip left
  strip(0.8, 10, 7, 0, 3, 0xe3edff, 5)      // cool strip right
  strip(6, 6, 0, 0, 10, 0xffffff, 0.7)      // soft fill from the front
  strip(12, 0.5, 0, -6, 5, 0xffffff, 2.5)   // thin kicker below
  strip(0.5, 12, -3, 0, -8, 0xffffff, 4)    // strips behind: a tilted pin still catches light
  strip(0.5, 12, 3, 0, -8, 0xffffff, 4)
  strip(12, 0.5, 0, 7, -3, 0xffffff, 5)
  const pm = new THREE.PMREMGenerator(renderer)
  const env = pm.fromScene(s, 0).texture
  pm.dispose()
  s.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose() } })
  return env
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3)
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)

export interface PinViewOptions {
  /** Drag to tilt, double-tap to flip. */
  interactive?: boolean
  /** A gentle sway when left alone. */
  sway?: boolean
  /** For the still pictures: keep the drawing buffer, no sway, a fixed pose. */
  still?: boolean
}

/** How the reveal goes, in ms from its start. */
export const REVEAL = { charge: 1100, land: 1900, end: 2600 }

export class PinView {
  readonly renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  private pin = new THREE.Group()
  private sweep = new THREE.PointLight(0xffffff, 0, 5, 2)
  private glow = new THREE.PointLight(0xffd27a, 0, 8, 2)
  private silver = new THREE.MeshPhysicalMaterial({ color: 0xdfe2e8, metalness: 1, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.03 })
  private disposables: { dispose(): void }[] = []
  private size = { bw: 2.4, bh: 1.6 }
  private raf = 0
  private ro: ResizeObserver | null = null
  private host: HTMLElement
  private opts: PinViewOptions
  private reduce: boolean
  // pose
  private rx = 0; private ry = 0; private tx = 0; private ty = 0; private vy = 0
  private flip = 0; private idle = 0; private dragging = false; private lx = 0; private ly = 0
  private anim: { t0: number; landed: boolean; onLand?: () => void; onEnd?: () => void } | null = null
  private last = performance.now()
  private offs: (() => void)[] = []

  constructor(host: HTMLElement, opts: PinViewOptions = {}) {
    this.host = host
    this.opts = opts
    this.reduce = !opts.still && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.still, powerPreference: "high-performance" })
    this.renderer = r
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.still ? 1 : 2))
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1
    r.setClearColor(0x000000, 0)
    r.domElement.style.display = "block"
    r.domElement.style.width = "100%"
    r.domElement.style.height = "100%"
    host.appendChild(r.domElement)
    const env = studio(r)
    this.disposables.push(env)
    this.scene.environment = env
    const key = new THREE.DirectionalLight(0xffffff, 1.6)
    key.position.set(2, 3, 5)
    this.scene.add(key, this.sweep, this.glow, this.pin)
    this.glow.position.set(0, 0, -1.2)
    this.camera.position.set(0, 0, 7)
    if (opts.interactive) this.bindPointer()
    if (typeof ResizeObserver !== "undefined" && !opts.still) {
      this.ro = new ResizeObserver(() => this.resize())
      this.ro.observe(host)
    }
    this.resize()
    if (!opts.still) this.raf = requestAnimationFrame(this.frame)
  }

  /** Put a pin in the scene (replacing any other). */
  setPin(d: PinData) {
    this.clearPin()
    const tex = new THREE.Texture(d.color as THREE.Texture["image"])
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
    tex.needsUpdate = true
    const surf = new THREE.Texture(d.surface as THREE.Texture["image"])
    surf.needsUpdate = true
    const normal = normalMap(d.surface, d.w, d.h)
    const u = 2.4 / Math.max(d.w, d.h), w = d.w * u, h = d.h * u
    this.size = { bw: w, bh: h }
    const depth = 0.08, bev = 0.018
    const shape = new THREE.Shape(d.shape.map(([x, y]) => new THREE.Vector2(x * u - w / 2, h / 2 - y * u)))
    const body = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.7, bevelSegments: 4, curveSegments: 4 })
    const plate = new THREE.Mesh(body, this.silver)
    plate.position.z = -depth - bev - 0.004
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex, alphaTest: 0.5, roughnessMap: surf, metalnessMap: surf, normalMap: normal,
      displacementMap: surf, displacementScale: 0.03, displacementBias: -0.004,
      roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.02,
    })
    // The displacement reads the red channel: the height.
    const seg = 300, landscape = d.w >= d.h
    const plane = new THREE.PlaneGeometry(w, h, landscape ? seg : Math.round(seg * d.w / d.h), landscape ? Math.round(seg * d.h / d.w) : seg)
    const face = new THREE.Mesh(plane, mat)
    this.pin.add(plate, face)
    this.disposables.push(tex, surf, normal, body, plane, mat)
    this.resize()
    // Build the shaders now, so the first frames of a reveal aren't lost to it.
    try { this.renderer.compile(this.scene, this.camera) } catch { /* drawn on the first frame instead */ }
  }

  private clearPin() {
    this.pin.clear()
    for (const d of this.disposables.splice(1)) d.dispose()
  }

  /** The pull: face down and charging, then a fast spin to face up, a landing
   *  and a shine across it. onLand fires as it lands, onEnd when it's still. */
  reveal(onLand?: () => void, onEnd?: () => void) {
    this.tx = this.ty = this.flip = this.vy = 0
    this.rx = 0; this.ry = 0
    if (this.reduce) { onLand?.(); onEnd?.(); return }
    // The clock starts at the first frame drawn, not now: a slow first frame
    // mustn't eat the charge.
    this.anim = { t0: -1, landed: false, onLand, onEnd }
  }

  /** Jump to the end of the reveal. */
  skip() {
    const a = this.anim
    if (!a) return
    this.anim = null
    this.sweep.intensity = 0; this.glow.intensity = 0
    if (!a.landed) a.onLand?.()
    a.onEnd?.()
  }

  get revealing() { return !!this.anim }

  /** A still pose: a slight turn so the metal and depth show. */
  pose(rx: number, ry: number) { this.rx = this.tx = rx; this.ry = this.ty = ry; this.render(performance.now()) }

  render(now = performance.now()) {
    let s = 1, z = 0, spin = 0, shake = 0
    const a = this.anim
    if (a) {
      if (a.t0 < 0) a.t0 = now
      const t = now - a.t0
      if (t < REVEAL.charge) {
        // face down, far off, turning slowly and shaking harder as it charges
        const k = t / REVEAL.charge
        spin = Math.PI + Math.sin(t / 260) * 0.25
        z = -5
        shake = k * k * 0.06
        this.glow.intensity = 30 * k
      } else if (t < REVEAL.land) {
        const k = ease(clamp01((t - REVEAL.charge) / (REVEAL.land - REVEAL.charge)))
        spin = (1 - k) * (Math.PI * 5)        // two and a half turns, slowing to face up
        z = (1 - k) * -5
        this.glow.intensity = 30 * (1 - k)
      } else {
        if (!a.landed) { a.landed = true; a.onLand?.() }
        const k = clamp01((t - REVEAL.land) / (REVEAL.end - REVEAL.land))
        s = 1 + Math.sin(Math.min(1, k * 2.5) * Math.PI) * 0.06
        const sw = clamp01((t - REVEAL.land + 100) / 650)
        this.sweep.intensity = sw > 0 && sw < 1 ? Math.sin(sw * Math.PI) * 14 : 0
        this.sweep.position.set(-this.size.bw * 0.9 + sw * this.size.bw * 1.8, this.size.bh * 0.6 - sw * this.size.bh * 1.2, 0.9)
        this.glow.intensity = 0
        if (t >= REVEAL.end) { this.anim = null; this.sweep.intensity = 0; a.onEnd?.() }
      }
    }
    this.pin.rotation.set(this.rx + (shake ? Math.sin(now / 37) * shake : 0), this.ry + spin, shake ? Math.sin(now / 29) * shake : 0)
    this.pin.position.z = z
    this.pin.scale.setScalar(s)
    this.renderer.render(this.scene, this.camera)
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    if (!this.dragging && !this.anim) {
      this.ty += this.vy; this.vy *= 0.92
      this.idle += dt
      if (this.opts.sway && !this.reduce && this.idle > 1.5) {
        const base = Math.round(this.ty / (Math.PI * 2)) * Math.PI * 2
        this.tx += (Math.sin(now / 1700) * 0.14 - this.tx) * 0.02
        this.ty += (base + Math.sin(now / 2300) * 0.28 - this.ty) * 0.02
      }
    }
    this.rx += (this.tx - this.rx) * 0.15
    this.ry += (this.ty + this.flip - this.ry) * 0.12
    this.render(now)
    this.raf = requestAnimationFrame(this.frame)
  }

  private bindPointer() {
    const el = this.renderer.domElement
    el.style.touchAction = "none"
    el.style.cursor = "grab"
    const down = (e: PointerEvent) => { this.dragging = true; this.lx = e.clientX; this.ly = e.clientY; el.setPointerCapture?.(e.pointerId) }
    const move = (e: PointerEvent) => {
      if (!this.dragging) return
      const dx = e.clientX - this.lx, dy = e.clientY - this.ly
      this.lx = e.clientX; this.ly = e.clientY
      this.ty += dx * 0.01; this.tx = Math.max(-0.9, Math.min(0.9, this.tx + dy * 0.008)); this.vy = dx * 0.006; this.idle = 0
    }
    const up = () => { this.dragging = false }
    const dbl = () => { this.flip += Math.PI; this.idle = 0 }
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("dblclick", dbl)
    this.offs.push(() => {
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("dblclick", dbl)
    })
  }

  resize() {
    const w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    const tan = Math.tan((this.camera.fov / 2) * Math.PI / 180)
    // the pin and a little room to tilt
    const dist = Math.max(this.size.bh / 2 / tan, this.size.bw / 2 / (tan * this.camera.aspect)) * 1.18 + 0.1
    this.camera.position.z = dist
    this.camera.updateProjectionMatrix()
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    this.ro?.disconnect()
    for (const off of this.offs) off()
    this.clearPin()
    this.silver.dispose()
    for (const d of this.disposables) d.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss?.()
    this.renderer.domElement.remove()
  }
}
