import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city, type Vec2 } from '../../client/src/geo'
import { walkingRoute } from '../../client/src/geo/walkingRoute'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { streetClear } from '../../client/src/three/streetPlan'

const pembroke = city.roads.find((way) => way.id === 'w3993065')!.points

test('Pembroke Street carries both raised walks past Botolph Court and No. 13', () => {
  // Distances along and across the original survey tangent, in metres.
  const [, [x, z], [u, v]] = pembroke
  const d = Math.hypot(u - x, v - z)
  const dx = (u - x) / d,
    dz = (v - z) / d
  for (const [along, north, south] of [
    [11.9, -2.33, 3.47],
    [23.7, -1.83, 3.73],
    [29.4, -1.74, 3.38],
    [33.6, -1.75, 3.09],
    [39.1, -1.97, 2.57],
    [48.5, -4, 1.16],
  ]) {
    for (const edge of [north, south]) {
      const point = (offset: number): Vec2 => {
        const across = edge + Math.sign(edge) * offset
        return [x + dx * along - dz * across, z + dz * along + dx * across]
      }
      const at = (offset: number) => pavementLift(...point(offset))
      assert.equal(at(-0.12), 0)
      assert.ok(at(0.04) > 0.045)
      assert.ok(at(0.22) > at(0.65) && at(0.65) > 0.032)
      assert.ok(streetClear(...point(0.52)))
    }
  }
  // The public approach opposite No. 13, then the two sides of the Heycock return.
  for (const [x, z] of [
    [121.25, 187.62],
    [131.8, 164],
    [133.16, 163.33],
  ]) {
    assert.ok(streetClear(x, z))
    assert.ok(pavementLift(x, z) > 0.033)
  }
})

test('The raised walk wraps 17 Botolph Lane and reaches the opposite return', () => {
  const { points } = city.buildings.find((b) => b.id === 'w149032864')!
  const [, west, corner, south] = points
  for (const [from, to] of [
    [corner, west],
    [south, corner],
  ]) {
    const dx = to[0] - from[0],
      dz = to[1] - from[1]
    const d = Math.hypot(dx, dz)
    for (let i = 1; i < 40; i++) {
      for (const offset of [0.38, 0.56]) {
        const x = from[0] + (dx * i) / 40 - (dz * offset) / d
        const z = from[1] + (dz * i) / 40 + (dx * offset) / d
        assert.ok(streetClear(x, z) && pavementLift(x, z) > 0.032, `Missing footway at ${x}, ${z}`)
      }
    }
  }
  // Curve, Heycock recess and open apron at the Conservation workshop.
  assert.ok(pavementLift(125.68, 163.58) > 0.032)
  assert.ok(pavementLift(132.82, 164.06) > 0.032)
  assert.equal(pavementLift(118.8, 162.2), 0)
})

test('The mapped and guided lines stay clear of the kerbs at Free School Lane', () => {
  const school = city.roads.find((way) => way.id === 'w3993063')!.points
  function check(path: Vec2[]) {
    assert.ok(path.length >= 2)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.1)
      for (let j = 0; j <= steps; j++) {
        const px = x + ((u - x) * j) / steps,
          pz = z + ((v - z) * j) / steps
        assert.equal(pavementLift(px, pz), 0)
        assert.ok(streetClear(px, pz))
      }
    }
  }
  check(pembroke.slice(1, 5))
  check(school)
  const north = city.roads.find((r) => r.id === 'w365877271')!.points.slice(0, 3)
  const lane = city.roads.find((r) => r.id === 'w40801389')!.points
  check(north)
  check(lane)
  for (const end of [north[2], school[0]]) {
    check(walkingRoute(lane[1], end))
    check(walkingRoute(end, lane[1]))
  }
  for (const end of [pembroke[4], school[1], north[2], lane[1]]) {
    check(walkingRoute(pembroke[1], end))
    check(walkingRoute(end, pembroke[1]))
  }
})
