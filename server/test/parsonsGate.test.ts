import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn, terrainHeight } from '@camwalk/shared'
import { parsonsGate, parsonsGateHeight } from '../../client/src/geo/coreJunctions'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'

test('Repeated jumps at the Parsons Court gate require support underfoot', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  const motor = pedestrian(world)
  try {
    const [[x, z], [u, v]] = parsonsGate
    const h = parsonsGateHeight
    const a = terrainHeight(x, z),
      b = terrainHeight(u, v),
      floor = (a + b) / 2
    // Match the two triangles in CitySurface.wall. The shared diagonal can
    // briefly register as ground when the player jumps against the bars.
    world.createCollider(
      R.ColliderDesc.trimesh(
        Float32Array.of(x, a - 0.25, z, u, b - 0.25, v, u, b + h, v, x, a + h, z),
        Uint32Array.of(0, 1, 2, 0, 2, 3)
      )
    )
    world.createCollider(R.ColliderDesc.cuboid(10, 0.1, 10).setTranslation(x, floor - 0.1, z))
    const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
    const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
    const p = spawn('parade', 0)
    function step(dx = 0, dz = 0, jump = false) {
      motor.move(body, capsule, p, dx, dz, jump)
      world.step()
    }
    function place(x: number, y: number, z: number) {
      Object.assign(p, { x, y, z })
      motor.place(body, p)
      world.step()
      for (let i = 0; i < 12; i++) step()
    }
    const length = Math.hypot(u - x, v - z)
    for (const sign of [-1, 1]) {
      const nx = ((v - z) * sign) / length,
        nz = ((x - u) * sign) / length
      place(x + 0.67 * (u - x) + 0.85 * nx, floor + 0.02, z + 0.67 * (v - z) + 0.85 * nz)
      let peak = 0
      for (let i = 0; i < 150; i++) {
        step(-7.3 * nx, -7.3 * nz, true)
        assert.ok((p.x - x) * nx + (p.z - z) * nz > 0.3, 'Crossed the gate')
        peak = Math.max(peak, p.y - floor)
      }
      assert.ok(peak > 0.7 && peak < 1, 'Unexpected jump height ' + peak)
    }

    // A player on a real elevated surface must still be able to jump.
    world.createCollider(R.ColliderDesc.cuboid(2, 0.1, 2).setTranslation(x - 4, floor + 1, z))
    place(x - 4, floor + 1.12, z)
    const start = p.y
    step(0, 0, true)
    for (let i = 0; i < 15; i++) step()
    assert.ok(start > floor + 1 && p.y > start + 0.7)
  } finally {
    motor.dispose()
    world.free()
  }
})
