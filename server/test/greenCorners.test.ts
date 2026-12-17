import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { city, type Vec2 } from '../../client/src/geo'
import marvins from '../../client/src/three/blocks/w1288644221'
import knoops from '../../client/src/three/blocks/w1288648592'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { radius } from '../../client/src/three/motor'
import { streetClear, yawOf } from '../../client/src/three/streetPlan'

test('Green Street walkers can reach the chamfered doors without crossing the joinery', async () => {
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
    world.step()
    for (const [model, index] of [
      [knoops, 4],
      [marvins, 8],
    ] as const) {
      const block = city.buildings.find((b) => b.id === model.id)!
      // The old corner was a full-height solid, also shared with Blue Boar at no. 12.
      assert.ok(streetClear(...block.points[index], radius), model.name)
      const door = model.shell(block).points
      const a = door[index],
        b = door[index + 1]
      const yaw = yawOf(a, b)
      const dx = Math.sin(yaw),
        dz = Math.cos(yaw)
      const at = (d: number): Vec2 => [(a[0] + b[0]) / 2 + d * dx, (a[1] + b[1]) / 2 + d * dz]
      assert.ok(streetClear(...at(radius + 0.26), radius), model.name)
      assert.ok(!streetClear(...at(radius + 0.2), radius), model.name)
      const [x, z] = at(1.6)
      const hit = world.castRay(new R.Ray({ x, y: 1, z }, { x: -dx, y: 0, z: -dz }), 2, true)
      assert.ok(hit && Math.abs(1.6 - hit.timeOfImpact - 0.23) < 0.003, model.name)
    }
  } finally {
    geo.dispose()
    world.free()
  }
})
