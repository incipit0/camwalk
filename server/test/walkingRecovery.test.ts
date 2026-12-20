import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn } from '@camwalk/shared'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'

test('Only a fallen walker returns to the last supported position, never across a teleport or boarding', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  const motor = pedestrian(world)
  try {
    const p = spawn('parade', 0)
    const { x, y, z, yaw } = p
    world.createCollider(R.ColliderDesc.cuboid(2, 0.1, 2).setTranslation(x, y - 0.1, z))
    const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
    const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
    function step(speed = 0) {
      motor.move(body, capsule, p, speed, 0, false)
      world.step()
    }
    function stand() {
      Object.assign(p, { x, y, z })
      motor.place(body, p)
      world.step()
      for (let i = 0; i < 20; i++) step()
    }
    stand()
    // Deliberately leave the edge open. The camera must stay on the
    // falling player until it really passes below the river.
    for (let i = 0; i < 100 && p.y > -0.1; i++) step(4)
    assert.ok(p.x > x + 2 && p.y > -0.5 && p.y <= -0.1)
    for (let i = 0; i < 60; i++) step()
    assert.ok(p.x > x && p.x < x + 2.1 && Math.abs(p.y - y) < 0.03, JSON.stringify(p))
    assert.equal(p.yaw, yaw)

    Object.assign(p, { x: x + 5, y: 0 })
    motor.place(body, p)
    world.step()
    for (let i = 0; i < 30; i++) step()
    assert.ok(p.y < -0.5 && p.x > x + 4)

    stand()
    motor.reset()
    p.punt = { id: 0, x, z, yaw, phase: 0, stroke: 0, drive: 0, steer: 0, low: 0, control: true, speed: 0 }
    for (let i = 0; i < 110; i++) step(4)
    assert.ok(p.y < -0.5 && p.x > x + 4)
  } finally {
    motor.dispose()
    world.free()
  }
})
