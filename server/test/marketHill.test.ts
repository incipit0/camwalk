import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import { pavementLift } from '../../client/src/three/pavementHeight'

test('Market Hill rises at both kerbs without crossing the asphalt or reaching the stalls', () => {
  const hill = city.roads.find((f) => f.id === 'w147493268')!.points.slice(1, -1)
  assert.equal(hill.length, 9)
  // Marks & Spencer, the Guildhall and the railings of Great St Mary's.
  for (const i of [0, 3, 7]) {
    const [x, z] = hill[i],
      [u, v] = hill[i + 1]
    const d = Math.hypot(u - x, v - z)
    for (const side of [-1, 1]) {
      const lift = (r: number) =>
        pavementLift((x + u) / 2 - (side * r * (v - z)) / d, (z + v) / 2 + (side * r * (u - x)) / d)
      assert.equal(lift(2.35), 0)
      assert.ok(lift(2.52) > 0.045)
      assert.ok(lift(2.8) > 0.025)
    }
  }
  // Stalls 89 and 107 stand less than half a metre behind the eastern kerb.
  assert.ok(pavementLift(127.81, -143.51) < 0.005)
  assert.ok(pavementLift(124.45, -170.66) < 0.005)
  // Open the pedestrian entries through the rim on both sides of the road.
  for (const [x, z] of [
    [133.69, -122.75],
    [129.32, -126.54],
    [89.37, -118.82],
    [91.48, -123.74],
    [82.77, -127.54],
    [87.8, -128.99],
  ])
    assert.ok(pavementLift(x, z) < 0.012)
})
