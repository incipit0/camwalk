import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, Triangle, Vector3 } from 'three'
import { city } from '../../client/src/geo'
import { streetObstacles } from '../../client/src/three/fixtures'
import type { Kit } from '../../client/src/three/kit'
import { northPaving } from '../../client/src/three/NorthPaving'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { shoppingStreets } from '../../client/src/three/ShoppingStreets'

type Point = [number, number, number]
type Floor = { plan: Triangle; box: Box3; heights: number[]; material: string }

// Sample the actual paving triangles. Props in local coordinate frames
// (benches, covers and bollards) do not form part of the paved surface.
const faces: Floor[] = []
const kit = {
  at() {},
  box() {},
  cyl() {},
  rod() {},
  ball() {},
  sign() {},
  tri(a: Point, b: Point, c: Point, material: string) {
    if (!material.includes(':') || a[1] > 0.06) return
    const flat = ([x, , z]: Point) => new Vector3(x, 0, z)
    const plan = new Triangle(flat(a), flat(b), flat(c))
    const box = new Box3().setFromPoints([plan.a, plan.b, plan.c])
    faces.push({ plan, box, heights: [a[1], b[1], c[1]], material })
  },
} as unknown as Kit
shoppingStreets(kit)
northPaving(kit)

function section(x: number, z: number, r: number) {
  const area = new Box3(new Vector3(x - r, 0, z - r), new Vector3(x + r, 0, z + r))
  const nearby = faces.filter(({ box }) => area.intersectsBox(box))
  return (x: number, z: number) => {
    const point = new Vector3(x, 0, z)
    const hits = nearby.filter(({ box, plan }) => box.containsPoint(point) && plan.containsPoint(point))
    assert.equal(hits.length, 1, `Paving at (${x}, ${z}) · ${hits.map((f) => f.material).join(', ')}`)
    return hits[0]
  }
}

test('Both edges of All Saints’ Passage stop short of Trinity Street’s brick lane', () => {
  const at = section(37, -370, 6)
  // Both sett margins used to break through the crossfall of the brick lane.
  assert.match(at(35.38, -372.61).material, /^brindle:/)
  assert.match(at(36.38, -368.65).material, /^brindle:/)
  assert.match(at(37.31, -369.72).material, /^wornFlags:/)
  assert.match(at(41.15, -372.11).material, /^wornFlags:/)
})

test('Trinity Street keeps the Angel Court posts on the dark setts beside the loading strip', () => {
  const at = section(39, -339, 8)
  const posts = streetObstacles.filter(({ pos: [x, z] }) => x > 37 && x < 39 && z > -341 && z < -337)
  assert.equal(posts.length, 3)
  for (const { pos, r } of posts) {
    const [x, z] = pos
    assert.equal(at(x, z).material, 'cobble:#857b6a')
    assert.equal(at(x + r, z).material, 'cobble:#857b6a')
    assert.equal(at(x + r + 0.12, z).material, 'cobble:#b9b7b3')
    assert.ok(Math.abs(pavementLift(x, z) - 0.039) < 0.001)
  }
  // Sample both sides of the square return, including the taper under the flags.
  for (let x = 37.27; x < 41.42; x += 0.171) for (let z = -340.8; z < -336.52; z += 0.203) at(x, z)
  // Crossing the street to the north face of No. 26, then into the doorway.
  assert.match(at(42.21, -340.11).material, /^brindle:/)
  assert.match(at(40.6, -340.11).material, /^grate:/)
  assert.match(at(39.24, -340.11).material, /^cobble:/)
  assert.match(at(38.23, -336.97).material, /^york:/)
})

test('St Mary’s Street and Market Hill meet on a continuous paved bend at the telephone boxes', () => {
  const at = section(82.97, -173.33, 5)
  // Sample off the centreline to catch the triangular gaps and overlaps
  // left by two ribbon end caps meeting at different angles (survey m18).
  for (let x = 81.29; x < 84.8; x += 0.193) for (let z = -176.87; z < -169.95; z += 0.211) at(x, z)
  at(82.04, -178.12)
})

test('The dropped crossing meets the asphalt across the width of the Market Hill approach', () => {
  const [[x0, z0], [x, z]] = city.roads.find((r) => r.id === 'w147493268')!.points.slice(-3)
  const at = section(x, z, 4)
  // A small cut flag closes the western corner against the kerb.
  assert.match(at(78.72, -166.47).material, /^flags:/)
  for (let offset = -2.28; offset < 2.28; offset += 0.183) {
    const lip = z - (offset * (x - x0)) / (z - z0)
    const height = (inset: number) => {
      const { plan, heights } = at(x + offset, lip - inset)
      const point = new Vector3(x + offset, 0, lip - inset)
      return plan.getBarycoord(point, new Vector3())!.dot(new Vector3().fromArray(heights))
    }
    assert.ok(Math.abs(height(0.003) + 0.008) < 0.001)
    assert.ok(Math.abs(height(0.82) - 0.031) < 0.001)
  }
})

test('Petty Cury leaves both sets of yellow lines exposed at Market Hill', () => {
  for (const [x, z] of [
    [133.845, -124.995],
    [133.681, -124.89],
    [132.182, -122.554],
    [132.191, -122.702],
  ]) {
    const mark = new Vector3(x, 0, z)
    assert.ok(!faces.some(({ plan, box }) => box.containsPoint(mark) && plan.containsPoint(mark)))
  }
  const at = section(135, -123, 5)
  for (const [x, z] of [
    [135, -122.4],
    [138.8, -126.2],
  ])
    assert.match(at(x, z).material, /^flags:/)
})

test('The fall to the market apron stops before the cobbled Market House crossing', () => {
  const at = section(119, -193, 2)
  const paver = at(119.28, -192.75)
  assert.match(paver.material, /^cobble:/)
  assert.deepEqual(paver.heights, [0.031, 0.031, 0.031])
})

test('Both Market Street drains and half-flag rows fit flush beside the buff walkway', () => {
  const at = section(150, -216, 8)
  // Straight portion by survey m09, before the bend into Market Passage.
  const length = Math.hypot(14.34, 6.97)
  for (const side of [-1, 1])
    for (let along = 4.27; along < 11; along += 0.213) {
      const band = (offset: number) =>
        at(
          143.21 + (14.34 * along + side * offset * 6.97) / length,
          -212.37 + (-6.97 * along + side * offset * 14.34) / length
        )
      assert.match(band(1.51).material, /^grate:/)
      for (const offset of [1.91, 2.18, 2.53]) {
        assert.deepEqual(band(offset).heights, [0.031, 0.031, 0.031])
      }
    }
})

test('Corn Exchange footways meet both kerbs and carry the Hilton exit over the grade', () => {
  for (const id of ['w1366628986', 'w1366627900', 'w3993051']) {
    const points = city.roads.find((road) => road.id === id)!.points
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1]
      if (z > 92) continue // The short Downing Street mitres are checked below
      const [u, v] = points[i]
      const d = Math.hypot(u - x, v - z)
      for (const t of [0.18, 0.82]) {
        const at = (r: number) =>
          pavementLift(x + (u - x) * t - (r * (v - z)) / d, z + (v - z) * t + (r * (u - x)) / d)
        for (const side of [-1, 1]) {
          assert.equal(at(side * 2.64), 0, 'road marking')
          assert.ok(at(side * 3.14) > 0.037, id + ' kerb seam')
          const lift = at(side * 3.45)
          assert.ok(lift > 0.024 && lift < 0.046, id + ' pavement')
        }
      }
    }
  }
  const at = section(248, 59, 13)
  // Both ends and the middle of the driveway follow the terrain.
  for (const [x, z] of [
    [244.06, 55.51],
    [247.99, 58.79],
    [251.98, 62.13],
  ]) {
    const { plan, heights, material } = at(x, z)
    assert.equal(material, 'asphalt:#88817a')
    const height = plan.getBarycoord(new Vector3(x, 0, z), new Vector3())!.dot(new Vector3().fromArray(heights))
    assert.ok(Math.abs(height - pavementLift(x, z)) < 0.001)
  }
  assert.match(at(243.28, 54.85).material, /^flags:/)
  assert.match(at(252.37, 62.46).material, /^flags:/)
  assert.ok(pavementLift(196.68, -9) < 0.016, 'Grand Arcade cycle entrance')
  assert.equal(pavementLift(242.72, 56.98), 0, 'service road')
})

test('Both Corn Exchange returns join Downing Street without raising the turning lanes', () => {
  // The junction narrows one kerb. A fixed offset from the centreline
  // would miss the actual stones on both of the last two spans.
  for (const [x, z, u, v] of [
    [284.25, 94.1, 283.13, 94.1],
    [277.21, 94.1, 278.13, 94.1],
    [284.88, 97.27, 283.7, 97.27],
    [278.37, 98.98, 279.28, 98.98],
  ]) {
    assert.ok(pavementLift(x, z) > 0.031)
    assert.equal(pavementLift(u, v), 0)
  }
  for (const [x, z] of [
    [281.48, 102.28],
    [287.77, 99.81],
    [276.77, 102.96],
  ])
    assert.equal(pavementLift(x, z), 0)
  assert.ok(pavementLift(284.79, 91.71) < 0.022, 'Hilton service crossing')
})

test('The riven flags continue through the changes of width along St Mary’s Passage', () => {
  const at = section(54, -125, 29)
  for (let x = 28.19; x < 81; x += 0.297)
    for (const offset of [-1.69, 0.13, 1.56]) {
      const z = -124.59 - 0.092 * (x - 44.85) + offset
      assert.match(at(x, z).material, /^wornFlags:/)
    }
})
