import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import brights from '../../client/src/three/blocks/w23694402'
import pepys from '../../client/src/three/blocks/w23694476'
import garden from '../../client/src/three/blocks/w137975136'
import strip from '../../client/src/three/blocks/w137975135'
import quayside, { bays, outline } from '../../client/src/three/blocks/w1019985983'
import court, { sweep } from '../../client/src/three/blocks/w1204142217'
import { Kit } from '../../client/src/three/kit'
import { offset, pitch, plate, rect, type Point } from '../../client/src/three/regional/magdaleneRiver'
import { streetClear } from '../../client/src/three/streetPlan'

const models = [pepys, brights, strip, garden, court, quayside]
const site = (id: string) => region.buildings.find((f) => f.id === id)!
const cross = (a: Point, b: Point, c: Point): Point => {
  const [u, v] = [b, c].map((p) => p.map((n, i) => n - a[i]))
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
}

test('A wall plate faces outdoors and leaves its openings clear', () => {
  const k = new Kit('building')
  const holes = [
    rect(-1.5, 1, -0.5, 2.5),
    outline({ x: 1, sill: 1, w: 1.2, h: 1.6, arch: 0.3, across: 2, up: 3 }),
  ]
  let area = 0
  k.tri = (a, b, c) => {
    const n = cross(a, b, c)
    assert.ok(n[2] > 0)
    area += n[2] / 2
    const mid: Vec2 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]
    assert.ok(!(Math.abs(mid[0] + 1) < 0.49 && Math.abs(mid[1] - 1.75) < 0.74))
    assert.ok(!(Math.abs(mid[0] - 1) < 0.59 && Math.abs(mid[1] - 1.65) < 0.64))
  }
  plate(k, rect(-2.5, 0, 2.5, 3), holes, 'stock:#ffffff')
  const arched = Math.abs(
    holes[1].reduce((s, [x, y], i) => {
      const [u, v] = holes[1][(i + 1) % holes[1].length]
      return s + (x * v - y * u) / 2
    }, 0)
  )
  assert.ok(Math.abs(area - (15 - 1.5 - arched)) < 1e-6)
})

test('A roof plane faces the sky from either winding and an outline grows on every side', () => {
  const ring: Point[] = [
    [0, 3, 0],
    [4, 3, 0],
    [4, 5, -3],
    [2, 5, -3],
    [2, 4, -1.5],
    [0, 4, -1.5],
  ]
  for (const points of [ring, ring.slice().reverse()]) {
    const k = new Kit('building')
    let plan = 0
    k.tri = (a, b, c) => {
      const n = cross(a, b, c)
      assert.ok(n[1] > 0)
      plan += n[1] / 2
    }
    pitch(k, points, 'slate:#ffffff')
    assert.ok(Math.abs(plan - 9) < 1e-6)
  }
  for (const box of [rect(-2, -1, 2, 1), rect(-2, -1, 2, 1).reverse()]) {
    const grown = offset(box, () => 0.5)
    assert.equal(Math.max(...grown.map(([x]) => x)), 2.5)
    assert.equal(Math.min(...grown.map(([, z]) => z)), -1.5)
  }
})

test('The six river models own their outline, reach the ground and keep below their stacks', () => {
  // Highest masonry above each foundation. Bright’s has the tall stacks.
  const tops = [14.2, 15.6, 3.1, 6.2, 5.6, 13.4]
  models.forEach((model, i) => {
    const b = site(model.id)
    assert.ok(streetClear(model.view[0], model.view[1], 0.45), `${model.id} view`)
    for (const scope of ['building', 'district'] as const) {
      const k = new Kit(scope)
      let low = 9,
        high = 0
      const signs: string[] = []
      k.sign = (_x, _y, _z, _w, _h, text) => {
        signs.push(text)
      }
      k.box = (_x, y, _z, w, h, d, finish) => {
        assert.ok(Math.min(w, h, d) > 0, `${model.id} box ${w} ${h} ${d} ${finish}`)
        assert.doesNotMatch(finish, /Window:|^sash:|^lattice:/)
        if (h > 0.3) high = Math.max(high, y + h / 2)
      }
      k.tri = (...v) => {
        for (const p of v.slice(0, 3) as Point[]) {
          assert.ok(p.every(Number.isFinite))
          low = Math.min(low, p[1])
          high = Math.max(high, p[1])
        }
      }
      assert.equal(model.mass!(k, b), true)
      assert.ok(low < 0.05, `${model.id} stops at ${low}`)
      assert.ok(high < tops[i], `${model.id} rises to ${high}`)
      if (model === pepys) assert.match(signs.join(' '), /BIBLIOTHECA . PEPYSIANA . 1724/)
      else assert.deepEqual(signs, [])
    }
  })
})

test('Bright’s roof leaves its flush river dormers open and the river wall dips between its ends', () => {
  const k = new Kit('building')
  const openings = [4.8, 10.1, 15.25]
  const f = site(brights.id).points
  const w = Math.hypot(f[6][0] - f[5][0], f[6][1] - f[5][1])
  let planes = 0
  k.tri = (a, b, c, finish) => {
    if (finish !== brights.roof || Math.max(a[1], b[1], c[1]) < 11.9) return
    if (cross(a as Point, b as Point, c as Point)[2] <= 0) return
    planes++
    // No tile of the main slope covers a dormer face at the wall line.
    for (const m of openings) {
      const x = m - w / 2,
        z = 0.05
      const side = (p: Point, q: Point) => (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0])
      const s = [side(a as Point, b as Point), side(b as Point, c as Point), side(c as Point, a as Point)]
      assert.ok(!(s.every((n) => n > 1e-6) || s.every((n) => n < -1e-6)))
    }
  }
  brights.mass!(k, site(brights.id))
  assert.ok(planes > 0)

  assert.ok(sweep(0) < sweep(-6.4) - 0.8 && sweep(0) < sweep(6.7) - 0.8)
  for (let x = -7; x < 7; x += 0.1) assert.ok(Math.abs(sweep(x + 0.1) - sweep(x)) < 0.1)
  // The three hips meet at their valleys.
  assert.deepEqual(
    bays.slice(1).map((x, i) => +(x - bays[i]).toFixed(2)),
    [7.6, 7.6]
  )
})
