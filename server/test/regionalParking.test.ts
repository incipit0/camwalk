import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { parkedCar } from '../../client/src/three/regional/parking'
import { parkedCars, burleighStands, parkingGuards } from '../../client/src/three/regional/parkingPlan'
import { footWidth, localFootway, roadSection } from '../../client/src/three/regional/roadSection'
import { nearest, regionalFurniture, streetClear } from '../../client/src/three/streetPlan'

test('The parked rows keep both footways, through lanes and the Burleigh aisle open', () => {
  for (const obstacle of parkingGuards) {
    assert.ok(regionalFurniture.includes(obstacle))
    assert.equal(streetClear(...obstacle.centre), false)
  }
  for (const id of new Set(parkedCars.map((car) => car.way))) {
    const road = region.roads.find((f) => f.id === id)!
    for (let i = 0; i < road.points.length - 1; i++) {
      const { d, point, half } = roadSection(road, i)
      for (let j = 0; j < d; j += 0.25)
        for (const side of [-1, 0, 1]) {
          // Step round a pillar box by the wall or a signal post by the kerb.
          // A footway behind a verge can narrow to the kerb at a house on the corner.
          const at = [0.5, 0.42, 0.67].map((t) => footWidth(road) * t)
          if (footWidth(road) > 2) at.push(localFootway / 2)
          const clear = at.some((off) => {
            const [x, , z] = point(j / d, side * (half + off), 0)
            return streetClear(x, z, side ? 0.46 : 0.77)
          })
          assert.ok(clear, [id, i, j, side].join())
        }
    }
  }
  const aisle = region.roads.find((f) => f.id === 'w134757107')!
  for (const rack of burleighStands)
    for (const p of rack.points) assert.ok(nearest(...p, aisle.points[0], aisle.points[1]) > 2.04 ** 2)
})

test('All four tyres sit on the grade and the static car shell stays inside its kerb', () => {
  for (const car of parkedCars) {
    const k = new Kit()
    const {
      centre: [x, z],
      yaw,
      scale,
    } = car
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const road = region.roads.find((f) => f.id === car.way)!
    const { half } = roadSection(road, car.segment)
    const contacts = new Set<number>()
    let n = 0
    k.at = (u, y, v, turn, draw) => {
      assert.deepEqual([u, v, turn], [x, z, yaw])
      draw()
    }
    k.tri = (a, b, d) => {
      for (const [u, y, v] of [a, b, d]) {
        n++
        const X = x + c * u + s * v,
          Z = z - s * u + c * v
        assert.ok(Number.isFinite(X + y + Z))
        assert.ok(
          nearest(X, Z, road.points[car.segment], road.points[car.segment + 1]) < (half + 0.025) ** 2,
          car.way
        )
        assert.ok(Math.abs(v) < 2.205 * scale)
        const clearance = y - terrainHeight(X, Z) + 0.009
        assert.ok(clearance > -0.01 && clearance < 1.61)
        if (clearance < 0.01) contacts.add(Math.sign(u) + Math.sign(v) * 10)
      }
    }
    parkedCar(k, car)
    assert.equal(contacts.size, 4)
    assert.ok(n > 500 && n / 3 < 920)
  }
})
