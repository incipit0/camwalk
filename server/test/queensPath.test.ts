import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { length, streetAxes, streetClear } from '../../client/src/three/streetPlan'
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
