import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { cityBoundary, withinCity, insetCityPoint, terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { inCity } from '../../client/src/geo/walkingRoute'
import { andrewShelters } from '../../client/src/three/AndrewStops'
import { cityCollision } from '../../client/src/three/CitySurface'
import { walkHeight } from '../../client/src/three/walkHeight'
import { safeLanding } from '../../client/src/three/navigation'
import { perimeter } from '../../client/src/three/Perimeter'

test('The former St Andrew’s Street boundary is open and Rapier follows the entire regional outline', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  try {
    cityCollision().attach(world, R)
    const player = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
    world.step()
    // The old barrier must no longer cut across the carriageway.
    const street = { x: 357, y: walkHeight(357, -36) + 1, z: -36 }
    assert.equal(world.castRay(new R.Ray(street, { x: 1, y: 0, z: 0 }), 2, true), null)
    const landing = safeLanding(world, R, player, [365, -31])
    assert.ok(landing && !landing.snapped && Math.abs(landing.y - walkHeight(365, -31) - 0.02) < 0.001)
    const edge = safeLanding(world, R, player, [371, -10])
    assert.ok(edge && !edge.snapped && edge.x === 371 && edge.z === -10)

    // Standing room beneath each canopy, with a solid ceiling on jumps.
    assert.equal(andrewShelters.length, 3)
    for (const { x, z, yaw, ref } of andrewShelters) {
      const y = walkHeight(x, z)
      const origin = { x: x + 0.9 * Math.sin(yaw), y: y + 0.1, z: z + 0.9 * Math.cos(yaw) }
      const roof = world.castRay(new R.Ray(origin, { x: 0, y: 1, z: 0 }), 3, true)
      assert.ok(roof && Math.abs(roof.timeOfImpact + origin.y - y - 2.43) < 0.001, ref)
    }

    // Verify an inset landing fits at concave corners and acute bends.
    for (const [i, a] of cityBoundary.entries()) {
      const b = cityBoundary[(i + 1) % cityBoundary.length]
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2
      const length = Math.hypot(a[0] - b[0], a[1] - b[1])
      const dx = (b[1] - a[1]) / length,
        dz = (a[0] - b[0]) / length
      const adjusted = insetCityPoint(...a, 0.4)
      assert.ok(withinCity(...adjusted, 0.4))
      // Acute bends can require more than one capsule radius of movement.
      const previous = cityBoundary[(i + cityBoundary.length - 1) % cityBoundary.length]
      const ux = a[0] - previous[0],
        uz = a[1] - previous[1]
      const cosine = (uz * dx - ux * dz) / Math.hypot(ux, uz)
      const cornerOffset = 0.4 * Math.sqrt(2 / (1 + cosine))
      assert.ok(
        Math.hypot(adjusted[0] - a[0], adjusted[1] - a[1]) < cornerOffset + 0.001,
        'Drifting pin at ' + a
      )
      const gap = Math.min(1, length / 4)
      const outside: Vec2 = [x + dx * gap, z + dz * gap]
      assert.ok(inCity([x, z]))
      assert.ok(!inCity(outside))
      assert.equal(safeLanding(world, R, player, outside), undefined)
    }

    // The low rails share their seams with the visible barrier. Probe each
    // section just below its top, close enough to avoid adjacent buildings.
    const starts = new Set(perimeter.map(([a]) => a.toString()))
    for (const a of cityBoundary) assert.ok(starts.has(a.toString()), 'Missing bend at ' + a)
    for (const [i, [a, b]] of perimeter.entries()) {
      assert.deepEqual(b, perimeter[(i + 1) % perimeter.length][0])
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2
      const length = Math.hypot(a[0] - b[0], a[1] - b[1])
      const dx = (b[1] - a[1]) / length,
        dz = (a[0] - b[0]) / length
      assert.ok(inCity([x, z]) && !withinCity(x, z, 0.01))
      const ray = new R.Ray(
        { x: x - dx * 0.005, y: terrainHeight(x, z) + 1.2, z: z - dz * 0.005 },
        { x: dx, y: 0, z: dz }
      )
      const wall = world.castRay(ray, 0.01, true)
      assert.ok(wall && Math.abs(wall.timeOfImpact - 0.005) < 0.001, `Boundary at ${x},${z}`)
    }
  } finally {
    world.free()
  }
})
