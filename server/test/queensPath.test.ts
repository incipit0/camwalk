import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { walkingRoute } from '../../client/src/geo/walkingRoute'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { length, nearest, streetAxes, streetClear } from '../../client/src/three/streetPlan'
import { westFurniture } from '../../client/src/three/WestPaving'

test('Queen’s Road shared path follows the west verge and leaves the traffic lanes clear', () => {
  const core = (id: string) => streetAxes.find((f) => f.id === id)!.points
  const outer = (id: string) => region.roads.find((f) => f.id === id)!.points
  const south = core('w80993449').slice(8)
  const north = outer('w1564060112')
  assert.deepEqual(south.at(-1), north[0])
  assert.deepEqual(north[0], outer('w23659370')[1])
  const [x, z] = south.at(-2)!
  const [X, Z] = north[0]
  const ramp = (t: number) => pavementLift(x + (X - x) * t, z + (Z - z) * t)
  assert.ok(Math.abs(ramp(0.25) - 0.00625) < 0.001)
  assert.equal(ramp(0.75), 0)

  function sample(points: Vec2[], visit: (p: Vec2, dx: number, dz: number) => void) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        d = length(a, b)
      const dx = (b[0] - a[0]) / d,
        dz = (b[1] - a[1]) / d
      for (let u = 0.25; u < d; u += 0.5) visit([a[0] + dx * u, a[1] + dz * u], dx, dz)
    }
  }
  sample(south.slice(0, -1), (p) => {
    assert.ok(Math.abs(pavementLift(...p) - 0.014) < 1e-5, 'No raised asphalt at ' + p)
    assert.ok(streetClear(...p) && westFurniture.every(({ pos, r }) => length(pos, p) > r + 0.33))
  })
  sample([...core('w3792612').slice(4), ...core('w862944906').slice(1, 3)], ([x, z], dx, dz) => {
    if (z > -204) return
    for (const r of [0.5, 1.5, 2.5, 3.5])
      assert.equal(pavementLift(x - dz * r, z + dx * r), 0, 'Raised path in traffic at ' + [x, z])
  })
})

test('Queen’s Road signal crossings have dropped kerbs and continuous waiting areas on both sides', () => {
  for (const [x, z, angle, half] of [
    [-425.57, -194.92, 0.092, 3.2],
    [-379.82, 83.85, 0.225, 1.2],
  ]) {
    for (const side of [-1, 1]) {
      const height = (u: number, v: number) =>
        pavementLift(
          x + side * u * Math.cos(angle) + v * Math.sin(angle),
          z - side * u * Math.sin(angle) + v * Math.cos(angle)
        )
      const depth = half < 2 ? 1.6 : side > 0 ? 4.8 : 2.8
      for (const offset of [-1, 1]) {
        const lane = offset * half * 0.6
        assert.equal(height(3.8, lane), 0)
        const lip = height(4, lane)
        assert.ok(lip > 0 && lip < 0.025, 'High kerb through crossing at ' + [x, z, side, lane])
        for (let u = 4.08; u < 4 + depth; u += 0.12)
          assert.ok(
            Math.abs(height(u, lane) - 0.022) < 1e-5,
            'Missing waiting area at ' + [x, z, side, u, lane]
          )
        assert.ok(height(4.04, offset * (half + 1.5)) > 0.04, 'Low kerb outside crossing')
      }
    }
  }
  // From the lower tactile mat to the mapped bend of the Queens’ Green path.
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    const lift = pavementLift(-374.46 + 4.82 * t, 82.61 + 1.6 * t)
    assert.ok(Math.abs(lift - 0.022 * (1 - t)) < 0.001, 'Abrupt change on the approach at ' + t)
  }
})

test('Guided walks stay between the signals on both sides of Queen’s Road', () => {
  function cross(a: Vec2, b: Vec2, openings: Vec2[], half: number) {
    for (const path of [walkingRoute(a, b), walkingRoute(b, a)]) {
      const passes = (point: Vec2, radius: number) =>
        path.slice(1).some((q, i) => nearest(...point, path[i], q) < radius * radius)
      for (const middle of openings) assert.ok(passes(middle, half), 'Detour outside the signals at ' + middle)
      for (const { pos, r } of westFurniture)
        assert.ok(!passes(pos, r + 0.45), 'Tight turn by the post at ' + pos)
    }
  }

  // Burrell’s Walk to Garret Hostel Lane, including both outer lanes.
  const toucan: Vec2[] = [
    [-429.89, -194.52],
    [-421.25, -195.32],
  ]
  cross([-437, -193.94], [-411.4, -194.25], toucan, 3.2)
  cross([-432.26, -196.69], [-417.37, -198.07], toucan, 3.2)
  cross([-431.82, -191.93], [-416.94, -193.31], toucan, 3.2)
  // The shared path to the first bend on Queens’ Green.
  cross(
    [-385.86, 85.23],
    [-369.79, 84.21],
    [
      [-384.05, 84.82],
      [-375.59, 82.88],
    ],
    1.2
  )
})
