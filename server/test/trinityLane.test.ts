import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import type { Kit } from '../../client/src/three/kit'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { trinityLane } from '../../client/src/three/TrinityLane'

test('The Great Court footway continues past the two towers and drops across Nevile’s Gate', () => {
  // Walk down the north side, sampling between the kerb and the mapped
  // wall, including the fronts of both projecting octagonal turrets.
  for (const [x, z] of [
    [37.6, -253.66],
    [22, -258.46],
    [-23, -267.56],
    [-35, -268.19],
    [-41, -268.46],
    [-54.38, -267.75],
    [-55.75, -267.75],
    [-61, -268],
    [-62.25, -268],
  ]) {
    for (const dz of [-0.19, 0, 0.19]) {
      const h = pavementLift(x, z + dz)
      assert.ok(h > 0.04 && h <= 0.053, `${x}, ${z + dz} on flags: ${h}`)
    }
    // The central asphalt carries no support plane for the paint.
    assert.equal(pavementLift(x, z + 1.52), 0)
  }
  for (let z = -267.4; z < -264.7; z += 0.1) {
    const h = pavementLift(-79.12, z)
    assert.ok(h > 0.01 && h < 0.028, `at gate ${z}: ${h}`)
  }
})

test('Trinity Lane keeps its two painted edges inside the carriageway without folding at the bend', () => {
  const path = city.roads.find((r) => r.id === 'w3993027')!.points.slice()
  path[0] = [42.32, -250.53]
  let first = 0
  type Point = [number, number, number]
  const lines: number[] = []
  trinityLane(
    {
      at() {},
      tri(a: Point, b: Point, c: Point, material: string) {
        const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])
        assert.ok(Math.abs(area) > 1e-6, material)
        if (first) {
          assert.ok(area * first > 0, material)
          first = 0
        } else first = area
        if (material.startsWith('marking:')) {
          // Sample both gutters on the long straight between the courts.
          for (const [p, q] of [
            [a, b],
            [b, c],
            [c, a],
          ]) {
            if (p[0] < -35 === q[0] < -35) continue
            const at = p[2] + ((q[2] - p[2]) * (-35 - p[0])) / (q[0] - p[0])
            lines.push(at)
          }
        }
      },
    } as unknown as Kit,
    path
  )
  assert.equal(first, 0)
  const spots: number[] = []
  for (const z of lines.sort((a, b) => a - b)) {
    assert.equal(pavementLift(-35, z), 0)
    if (!spots.length || z - spots.at(-1)! > 0.065) spots.push(z)
  }
  assert.equal(spots.length, 4)
})
