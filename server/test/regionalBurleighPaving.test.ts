import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { burleighPaving, burleighWay } from '../../client/src/three/regional/burleighStreet'
import { roadSection } from '../../client/src/three/regional/roadSection'
import { streetClear } from '../../client/src/three/streetPlan'

test('Burleigh has continuous flush paving from both shop rows to the pedestrian aisle', () => {
  const road = region.roads.find((f) => f.id === burleighWay)!
  assert.equal(road.points.length, 2)
  const section = roadSection(road, 0)
  const triangles: Vec2[][] = []
  const cross = ([x, z]: Vec2, [u, v]: Vec2, [p, q]: Vec2) => (u - x) * (q - z) - (v - z) * (p - x)
  burleighPaving(
    {
      tri(a, b, c, _, uv) {
        assert.ok(uv)
        assert.equal(a[1], b[1])
        assert.equal(a[1], c[1])
        assert.ok(a[1] > -0.017 && a[1] <= 0)
        const triangle = [a, b, c].map(([x, , z]): Vec2 => [x, z])
        assert.ok(cross(triangle[0], triangle[1], triangle[2]) < 0)
        triangles.push(triangle)
      },
    },
    section
  )
  const coverage = (p: Vec2) =>
    triangles.filter((t) => t.every((v, i) => cross(v, t[(i + 1) % 3], p) < 1e-9)).length
  for (let s = 0.27; s < section.d; s += 0.501) {
    for (const t of [-2.36, -1.71, 0.021, 1.83, 2.42]) {
      const [x, , z] = section.point(s / section.d, t, 0)
      assert.equal(coverage([x, z]), 1, s + 'm at ' + t)
      if (Math.abs(t) < 1.8) assert.ok(streetClear(x, z, 0.38))
    }
  }
  // Include the deep setback of the Grafton and the stepped corner
  // facing the narrowest point in the northern row.
  for (const [id, edge] of [
    ['w172147515', 3],
    ['w172147515', 4],
    ['w172147515', 6],
    ['w104591113', 5],
    ['w972913152', 4],
    ['w1037950895', 3],
    ['w1037936456', 5],
    ['w1037936457', 7],
    ['w1037936459', 3],
    ['w1037936462', 1],
  ] as const) {
    const { points } = region.buildings.find((b) => b.id === id)!
    const a = points[edge],
      b = points[(edge + 1) % points.length]
    for (let i = 1; i < 50; i++) {
      const p: Vec2 = [a[0] + ((b[0] - a[0]) * i) / 50, a[1] + ((b[1] - a[1]) * i) / 50]
      assert.equal(coverage(p), 1, id + ' ' + p)
    }
  }
})
