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
  for (const end of [pembroke[4], school[1]]) {
    check(walkingRoute(pembroke[1], end))
    check(walkingRoute(end, pembroke[1]))
  }
})
