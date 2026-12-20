import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { walkingRoute } from '../../client/src/geo/walkingRoute'
import { cityCollision } from '../../client/src/three/CitySurface'
import { streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('Wilkins and Corpus stop walkers at the first tread without catching the camera', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  try {
    cityCollision().attach(world, R)
    world.step()
    // Midpoints and outward normals of the modelled leading edges.
    for (const [x, z, dx, dz] of [
      [-76.846, 34.046, 0.098, 0.9952],
      [-69.2, 7.128, -0.1019, -0.9948],
      [17.845, 123.863, -0.98, 0.1991],
    ]) {
      assert.ok(!streetClear(x, z))
      assert.ok(streetClear(x, z, 0.12, true))
      const start = { x: x + dx * 0.62, y: walkHeight(x, z) + 0.35, z: z + dz * 0.62 }
      assert.ok(streetClear(start.x, start.z))
      const ray = new R.Ray(start, { x: -dx, y: 0, z: -dz })
      const hit = world.castRay(ray, 0.8, true)
      assert.ok(hit && Math.abs(hit.timeOfImpact - 0.62) < 0.02)
      assert.equal(world.castRay(ray, 0.8, true, R.QueryFilterFlags.EXCLUDE_SENSORS), null)
    }
    // The low sill at A is still reachable, as is the enclosed path
    // alongside the stepped door at the other side of this wing.
    assert.ok(!streetClear(-25.056, 6.514))
    assert.ok(streetClear(-23.97, 6.12, 0.36))
    const approach = walkingRoute([-24.56, 0.06], [-23.97, 6.12]).at(-1)!
    assert.ok(Math.hypot(approach[0] + 23.97, approach[1] - 6.12) < 0.2)
    assert.ok(walkingRoute([-28.33, 22.2], [-23.3, 21.75]).length > 1)
    assert.ok(walkingRoute([-23.3, 21.75], [-28.33, 22.2]).length > 1)
  } finally {
    world.free()
  }
})
