import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import vineryHouse from '../../client/src/three/blocks/w132854414'
import shop from '../../client/src/three/blocks/w620733684'
import foundry from '../../client/src/three/blocks/w651715770'
import vincentCourt from '../../client/src/three/blocks/w653534856'
import millYard from '../../client/src/three/blocks/w690792120'
import foundryB from '../../client/src/three/blocks/w905010882'
import gatehouse from '../../client/src/three/blocks/w905010884'
import gardenWing from '../../client/src/three/blocks/w905010886'
import { Kit } from '../../client/src/three/kit'
import { streetClear } from '../../client/src/three/streetPlan'

const models = [vineryHouse, shop, millYard, vincentCourt, gardenWing, foundry, foundryB, gatehouse]
const siteOf = (id: string) => region.buildings.find((b) => b.id === id)!

/** Everything one model draws, as plain triangles in map coordinates. */
class Faces {
  base = new T.Matrix4()
  points: number[] = []
  signs: string[] = []
  tints = new Set<string>()
  constructor(readonly scope: 'building' | 'district' = 'building') {}
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  place(_: true | number, paint: () => void) {
    paint()
  }
  ground() {
    return 0
  }
  tri(a: number[], b: number[], c: number[], tint: string) {
    this.tints.add(tint)
    for (const p of [a, b, c]) this.points.push(...new T.Vector3(...p).applyMatrix4(this.base).toArray())
  }
  solid(geometry: T.BufferGeometry, m: T.Matrix4) {
    const g = geometry.toNonIndexed().applyMatrix4(m.premultiply(this.base))
    this.points.push(...(g.attributes.position.array as unknown as number[]))
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, a = 0, b = 0, c = 0) {
    assert.ok(w > 0 && h > 0 && d > 0, [tint, x, y, z, w, h, d].join(' '))
    this.tints.add(tint)
    const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
    this.solid(
      new T.BoxGeometry(),
      new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(w, h, d))
    )
  }
  cyl(x: number, y: number, z: number, top: number, bottom: number, h: number) {
    assert.ok(h > 0)
    this.solid(new T.CylinderGeometry(top, bottom, h, 8), new T.Matrix4().setPosition(x, y, z))
  }
  rod() {}
  ball() {}
  sign(_x: number, _y: number, _z: number, w: number, h: number, text: string) {
    assert.ok(w > 0 && h > 0)
    this.signs.push(text)
  }
}
const drawn = models.map((model) => {
  const k = new Faces()
  assert.equal(model.mass!(k as unknown as Kit, siteOf(model.id)), true)
  return { model, k, site: siteOf(model.id) }
})

/** Distance to the first face along a ray, negative when it is seen from behind. */
function look(p: number[], from: T.Vector3, ray: T.Vector3) {
  const [a, b, c] = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
  const line = new T.Ray(from, ray),
    hit = new T.Vector3(),
    normal = new T.Vector3()
  let best = Infinity,
    front = true
  for (let i = 0; i < p.length; i += 9) {
    a.fromArray(p, i)
    b.fromArray(p, i + 3)
    c.fromArray(p, i + 6)
    if (!line.intersectTriangle(a, b, c, false, hit)) continue
    const d = hit.distanceTo(from)
    if (d >= best) continue
    best = d
    front = normal.copy(b).sub(a).cross(c.clone().sub(a)).dot(ray) < 0
  }
  return front ? best : -best
}
const inside = ([x, z]: Vec2, ring: Vec2[]) =>
  ring.reduce((odd, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !odd : odd
  }, false)

test('The models beside the mosque keep their names, groups and clear public views', () => {
  assert.equal(new Set(models.map((m) => m.name)).size, models.length)
  assert.equal(gardenWing.partOf, vincentCourt.id)
  assert.equal(foundryB.partOf, foundry.id)
  assert.equal(gatehouse.partOf, 'w674380818')
  for (const { id, view, partOf, aliases } of models) {
    assert.ok(streetClear(view[0], view[1], 0.45), id)
    if (partOf) assert.equal(aliases, undefined)
  }
})

test('Only the names of the buildings and streets are lettered', () => {
  const allowed = ['MILL ROAD', 'VINERY ROAD', 'VINERY HOUSE', 'MILL YARD', 'The Cam Foundry']
  for (const { model, k } of drawn)
    for (const text of k.signs) assert.ok(allowed.includes(text), model.id + text)
  // Traders at 301 to 305 have changed, so the boards stay blank.
  assert.deepEqual(drawn[1].k.signs, [])
})

test('Roofs are closed and face upwards over every outline', () => {
  const down = new T.Vector3(0, -1, 0)
  for (const { model, k, site } of drawn) {
    assert.ok(k.points.every(Number.isFinite), model.id)
    assert.ok(k.points.length / 9 < 60_000, model.id)
    const xs = site.points.map((p) => p[0]),
      zs = site.points.map((p) => p[1])
    let count = 0
    const step = 0.83
    for (let x = Math.min(...xs) + 0.31; x < Math.max(...xs); x += step)
      for (let z = Math.min(...zs) + 0.27; z < Math.max(...zs); z += step) {
        // Leave out the outer half metre, where a front stands behind its outline.
        if (
          ![0, 1, 2, 3].every((i) =>
            inside([x + [0.62, -0.62, 0, 0][i], z + [0, 0, 0.62, -0.62][i]], site.points)
          )
        )
          continue
        const d = look(k.points, new T.Vector3(x, 30, z), down)
        assert.ok(d > 0 && 30 - d > 2, `${model.id} ${x.toFixed(1)} ${z.toFixed(1)} ${d.toFixed(2)}`)
        count++
      }
    assert.ok(count > 5, model.id)
  }
})

test('Every side of the outlines is a closed wall seen from outside', () => {
  for (const { model, k, site } of drawn) {
    const ring = site.points
    const turn = Math.sign(
      ring.reduce(
        (s, [a, b], i) => s + a * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * b,
        0
      )
    )
    ring.forEach(([a, b], i) => {
      const [c, d] = ring[(i + 1) % ring.length]
      const w = Math.hypot(c - a, d - b)
      // The unmapped yard wing stands against the back of Mill Yard.
      if (w < 1.2 || (model === millYard && i === 1)) return
      const ray = new T.Vector3((-turn * (d - b)) / w, 0, (turn * (c - a)) / w)
      for (const t of [0.13, 0.37, 0.61, 0.86])
        for (const y of [0.23, 1.31, 2.21]) {
          const from = new T.Vector3(a + (c - a) * t, y, b + (d - b) * t).addScaledVector(ray, -2)
          const seen = look(k.points, from, ray)
          // The brick pattern of the mosque is drawn with either side out.
          const far = model === gatehouse ? Math.abs(seen) : seen
          assert.ok(far > 0 && far < 3.6, `${model.id} edge ${i} at ${t} ${y} ${far.toFixed(2)}`)
        }
    })
  }
})

test('Heights follow the 2019 surface', () => {
  const top = (i: number) => drawn[i].k.points.reduce((s, y, j) => (j % 3 === 1 ? Math.max(s, y) : s), 0)
  for (const [i, low, high] of [
    [0, 10.5, 11.4],
    [1, 8.8, 9.2],
    [2, 8.9, 9.6],
    [3, 10.6, 11.3],
    [4, 8.3, 8.8],
    [5, 11.4, 11.9],
    [6, 11.9, 12.4],
    [7, 3, 3.2],
  ])
    assert.ok(top(i) >= low && top(i) <= high, models[i].id + ' ' + top(i))
})

test('The forecourt of The Cam Foundry is paved in the street but not in the single building', () => {
  const street = new Faces('district')
  foundry.mass!(street as unknown as Kit, siteOf(foundry.id))
  const paved = (k: Faces) => [...k.tints].some((t) => t.startsWith('pavement:'))
  assert.ok(paved(street))
  assert.ok(!paved(drawn[5].k))
})
