import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { cityBoundary, cityBounds, mapEast } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { inCity } from '../../client/src/geo/walkingRoute'
import { andrewShelters } from '../../client/src/three/AndrewStops'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { safeLanding } from '../../client/src/three/navigation'

test('The map and Rapier open the same 22 m strip on St Andrew’s Street', async () => {
  assert.equal(mapEast, 380)
  assert.equal(mapEast - cityBounds.east, 22)
  assert.equal(Math.max(...cityBoundary.map(([x]) => x)), mapEast)
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  const geo = collisionSurface()
  try {
    world.createCollider(
      R.ColliderDesc.trimesh(
        Float32Array.from(geo.getAttribute('position').array),
        Uint32Array.from(geo.index!.array)
      )
    )
    const player = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
    world.step()
    // The old barrier must no longer cut across the carriageway.
    assert.equal(world.castRay(new R.Ray({ x: 357, y: 1, z: -36 }, { x: 1, y: 0, z: 0 }), 2, true), null)
    const landing = safeLanding(world, R, player, [365, -31])
    assert.ok(landing && !landing.snapped && Math.abs(landing.y - 0.02) < 0.001)
    const edge = safeLanding(world, R, player, [371, -10])
    assert.ok(edge && edge.snapped && edge.x === 371 && Math.abs(edge.z + 10.4) < 0.001)

    // Standing room beneath each canopy, with a solid ceiling on jumps.
    assert.equal(andrewShelters.length, 3)
    for (const { x, z, yaw, ref } of andrewShelters) {
      const origin = { x: x + 0.9 * Math.sin(yaw), y: 0.1, z: z + 0.9 * Math.cos(yaw) }
      const roof = world.castRay(new R.Ray(origin, { x: 0, y: 1, z: 0 }), 3, true)
      assert.ok(roof && Math.abs(roof.timeOfImpact + origin.y - 2.43) < 0.001, ref)
    }

    // Cross the two shoulders, the new east edge and the original wall on either side.
    for (const [x, z, dx, dz] of [
      [365, -87, 0, -1],
      [365, -10, 0, 1],
      [380, -33, 1, 0],
      [358, -89, 1, 0],
      [358, -8, 1, 0],
    ]) {
      const outside: Vec2 = [x + dx, z + dz]
      assert.ok(inCity([x, z]))
      assert.ok(!inCity(outside))
      assert.equal(safeLanding(world, R, player, outside), undefined)
      const ray = new R.Ray({ x: x - dx / 4, y: 1, z: z - dz / 4 }, { x: dx, y: 0, z: dz })
      const wall = world.castRay(ray, 0.5, true)
      assert.ok(wall && Math.abs(wall.timeOfImpact - 0.25) < 0.001, `Boundary at ${x},${z}`)
    }
  } finally {
    geo.dispose()
    world.free()
  }
})
