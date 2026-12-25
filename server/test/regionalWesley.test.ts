import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { streetClear } from '../../client/src/three/streetPlan'
import { arcade } from '../../client/src/three/blocks/w100414432'
import house31 from '../../client/src/three/blocks/w100414432'
import house32, { bays } from '../../client/src/three/blocks/w100414433'
import house33 from '../../client/src/three/blocks/w100355792'
import house34 from '../../client/src/three/blocks/w100355793'
import rank, { fin } from '../../client/src/three/blocks/w329732237'
import gutteridge, { gateLeaf } from '../../client/src/three/blocks/w408942229'
import { brickFace, header } from '../../client/src/three/regional/wesleyCourt'
import chapel, { tiers } from '../../client/src/three/blocks/w408945080'

type Point = [number, number, number]
type Part = { finish: string; points: Point[]; box: boolean }
const site = (id: string) => region.buildings.find((f) => f.id === id)!

// Collect every box corner and triangle in map coordinates.
function parts(model: typeof rank, scope: 'building' | 'district') {
  const k = new Kit(scope),
    found: Part[] = []
  const world = (p: Point) => new Vector3(...p).applyMatrix4(k['base']).toArray() as Point
  k.tri = (a, b, c, finish) => {
    found.push({ finish, points: [a, b, c].map(world), box: false })
  }
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, `${model.id} has an empty ${finish} box at ${[x, y, z]}`)
    const points: Point[] = []
    k.at(x, y, z, ry, () => {
      for (const u of [-w / 2, w / 2])
        for (const v of [-h / 2, h / 2]) for (const t of [-d / 2, d / 2]) points.push(world([u, v, t]))
    })
    if (!rx && !rz) found.push({ finish, points, box: true })
  }
  assert.equal(model.mass!(k, site(model.id)), true)
  return found
}

test('The Wesley House and Jesus Lane models stay whole in both scopes with a clear view', () => {
  const heights: [typeof rank, number, number][] = [
    [rank, 15, 16.5],
    [gutteridge, 13.5, 14.2],
    [chapel, 12, 15.5],
    [house31, 14.4, 14.8],
    [house32, 14.4, 14.9],
    [house33, 14.3, 14.7],
    [house34, 13.9, 14.2],
  ]
  for (const [model, low, high] of heights) {
    assert.ok(streetClear(model.view[0], model.view[1], 0.45), `${model.name} view`)
    for (const scope of ['building', 'district'] as const) {
      const all = parts(model, scope)
      assert.ok(all.every((p) => p.points.flat().every(Number.isFinite)))
      const top = Math.max(...all.flatMap((p) => p.points.map((q) => q[1])))
      assert.ok(top > low && top < high, `${model.name} rises to ${top.toFixed(2)} m`)
      assert.ok(all.every((p) => !/Window:|^sash:|^lattice:/.test(p.finish)))
    }
  }
})

test('Split stone fins keep to the wall line and never fold back through their neighbours', () => {
  const k = new Kit('building')
  for (let seed = 0; seed < 40; seed++) {
    k.tri = (a, b, c, finish) => {
      for (const p of [a, b, c]) {
        assert.ok(Math.abs(p[0]) <= 0.0561 && p[2] <= 0.09 && p[2] >= -0.311)
        assert.ok(p[1] >= -0.4 && p[1] <= 3.14)
      }
      if (finish === 'portland:#ecd9b8')
        assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > -1e-9)
    }
    fin(k, 0, seed * 7.3, -0.4)
  }
})

test('Dark bricks at Wesley House cover whole bricks and keep clear of the openings', () => {
  const k = new Kit('building')
  const holes = [{ x: 0.4, w: 1.2, sill: 1, head: 2.5, depth: 0.1 }]
  let count = 0
  k.tri = (a, b, c, finish) => {
    if (finish !== header) return
    count++
    const xs = [a[0], b[0], c[0]],
      ys = [a[1], b[1], c[1]]
    const [l, r, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    // Headers and stretchers only, one course high.
    assert.ok(r - l > 0.09 && r - l < 0.29 && high - low < 0.08)
    assert.ok(l > -4 && r < 4 && low > 0 && high < 6)
    assert.ok(r < -0.2 || l > 1 || high < 1 || low > 2.5)
  }
  brickFace(k, 8, 0, 6, holes)
  // The photographs count about eight to ten dark bricks a square metre.
  // The rest are drawn in the milder tone.
  const density = count / 2 / (48 - 1.8)
  assert.ok(density > 5 && density < 10, `${density.toFixed(1)} dark bricks a square metre`)
})

test('Roof slates at 34 Jesus Lane stop inside the blank Malcolm Street gable', () => {
  const p = site(house34.id).points
  const [a, b] = [p[1], p[2]]
  const run = Math.hypot(b[0] - a[0], b[1] - a[1])
  const slates = parts(house34, 'district').filter((q) => q.finish.startsWith('slate:') && !q.box)
  assert.ok(slates.length >= 4)
  for (const q of slates)
    for (const [x, , z] of q.points) {
      const along = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / run
      assert.ok(along > 0.05 && along < run + 0.1, `slates reach ${along.toFixed(3)} m`)
    }
})

test('Cut letters stay inside the closed gates', () => {
  const k = new Kit('building')
  let strokes = 0
  const within = (x: number, y: number) => assert.ok(Math.abs(x) <= 0.911 && y > 0 && y < 2.74)
  k.box = (x, y, _z, w, h, _d, _finish, _rx, _ry, rz = 0) => {
    strokes++
    const [c, s] = [Math.abs(Math.cos(rz)), Math.abs(Math.sin(rz))]
    within(Math.abs(x) + (w * c + h * s) / 2 - 0.01, y)
  }
  k.tri = (a, b, c) => {
    strokes++
    for (const p of [a, b, c]) within(p[0], p[1])
  }
  gateLeaf(k, 0, 1.82, 0.05, 2.7, 3)
  assert.ok(strokes > 100)
  assert.ok(tiers.every((y, i) => !i || y - tiers[i - 1] > 1))
})

test('Sky shows through nine arches in the chimney at 31 Jesus Lane', () => {
  assert.equal(arcade.length, 9)
  const k = new Kit('building')
  const level: [number, number][] = []
  k.box = (x, y, _z, w, h, _d, finish) => {
    if (finish === 'stock:#605e5b' && w < 3 && y - h / 2 < 14 && y + h / 2 > 14.05)
      level.push([x - w / 2, x + w / 2])
  }
  house31.mass!(k, site(house31.id))
  assert.equal(level.length, 10)
  for (const x of arcade) assert.ok(level.every(([a, b]) => b <= x - 0.11 || a >= x + 0.11))
})

test('The bays, steps and railings of the older houses keep to their plots', () => {
  assert.ok(bays.every((x, i) => !i || x - bays[i - 1] > 1.04 + 2 * 0.26))
  for (const model of [house33, house34]) {
    const p = site(model.id).points
    const [a, b] = [p[1], p[2]]
    const run = Math.hypot(b[0] - a[0], b[1] - a[1])
    const u = [(b[0] - a[0]) / run, (b[1] - a[1]) / run]
    for (const part of parts(model, 'district')) {
      if (part.finish.startsWith('pavement:')) continue
      for (const [x, y, z] of part.points) {
        const along = (x - a[0]) * u[0] + (z - a[1]) * u[1],
          out = (x - a[0]) * u[1] - (z - a[1]) * u[0]
        // Only the front has ground-level fittings. The Malcolm Street
        // paving begins against the bare east wall.
        if (y < 3)
          assert.ok(along > -0.16 && along < run + 0.2, `${model.name} spreads ${along.toFixed(2)} m along`)
        if (y < 3) assert.ok(Math.abs(out) < 8.7 + 1.5)
      }
    }
  }
})
