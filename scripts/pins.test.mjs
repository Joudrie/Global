// Flag Gacha's enamel pins (src/pins/, baked by scripts/pins/bake.mjs into
// public/pins/): one for every country, each with its maps, picture and
// outline, and the 3D code kept out of the first load.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const { FLAGS } = await import(path.join(ROOT, 'src/data/flags.ts'))
const pins = path.join(ROOT, 'public/pins')
const shapes = JSON.parse(fs.readFileSync(path.join(pins, 'shapes.json'), 'utf8'))

test('every country has a baked pin: picture, colour and surface maps, and an outline', () => {
  for (const f of FLAGS) {
    const cc = f.code.toLowerCase()
    for (const file of [`${cc}.webp`, `maps/${cc}.webp`, `maps/${cc}.png`]) {
      const p = path.join(pins, file)
      assert.ok(fs.existsSync(p) && fs.statSync(p).size > 1000, `${f.code}: ${file}`)
    }
    const s = shapes[f.code]
    assert.ok(s && s.w > 100 && s.h > 100, `${f.code}: size`)
    assert.ok(Array.isArray(s.shape) && s.shape.length >= 4, `${f.code}: outline`)
    for (const [x, y] of s.shape) assert.ok(x >= 0 && y >= 0 && x <= s.w && y <= s.h, `${f.code}: outline inside its maps`)
  }
  assert.deepEqual(Object.keys(shapes).sort(), FLAGS.map(f => f.code).sort(), 'no pins for anything else')
})

test('pins keep their flag\'s shape: Nepal\'s is Nepal-shaped, Switzerland\'s square', () => {
  assert.ok(shapes.NP.shape.length > 6, 'Nepal: its two pennants, not a rectangle')
  assert.ok(Math.abs(shapes.CH.w / shapes.CH.h - 1) < 0.02, 'Switzerland is square')
  assert.ok(shapes.US.w / shapes.US.h > 1.8, 'the US flag at 19:10')
})

test('the 3D code loads only when a pin is shown', () => {
  const stage = fs.readFileSync(path.join(ROOT, 'src/components/PinStage.tsx'), 'utf8')
  assert.match(stage, /import\("\.\.\/pins\/view"\)/)
  assert.ok(!/^import .*pins\/view/m.test(stage), 'no static import of the 3D code')
  for (const f of ['src/components/FlagGachaScreen.tsx', 'src/components/MainTabs.tsx']) {
    assert.ok(!/from "three"|pins\/view"/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f)
  }
  // The pin maker runs only in the bake.
  const src = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter(f => /\.tsx?$/.test(f))
  for (const f of src) {
    if (f.startsWith('pins')) continue
    assert.ok(!/pins\/make/.test(fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')), f)
  }
})
