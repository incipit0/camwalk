import assert from 'node:assert/strict'
import test from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn, terrainHeight } from '@camwalk/shared'
import { gamepadControls } from '../../client/src/three/gamepad'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'

test('standard controllers apply dead zones, use RT to sprint and report button presses once', () => {
  const controls = gamepadControls()
  const axes = [0.1, 0.1, 0, 0]
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  const pad = { connected: true, index: 0, mapping: 'standard', axes, buttons } as const
  const read = (paused = false) => controls.read([pad], paused, true)
  read()
  assert.equal(controls.input.x, 0)
  assert.equal(controls.input.z, 0)

  axes[1] = -1
  axes[2] = 0.5
  buttons[5].pressed = true
  buttons[0].pressed = buttons[2].pressed = true
  const press = read()
  assert(controls.input.z < -0.9)
  assert(controls.input.lookX > 0)
  assert.equal(controls.input.sprint, false)
  assert(press.jumpPressed && press.interactPressed)
  assert(controls.input.jumpHeld)
  buttons[7].value = 0.8
  const held = read()
  assert(controls.input.sprint)
  assert(!held.jumpPressed && !held.interactPressed)

  buttons[8].pressed = true
  assert.equal(read().mapButton, 'toggle')
  assert.equal(read(true).mapButton, undefined)
  assert.equal(controls.input.z, 0)
  buttons[1].pressed = true
  assert.equal(read(true).mapButton, 'close')
  assert.equal(read().jumpPressed, false)
  assert.equal(controls.input.z, 0)

  controls.read([], false, true)
  assert.equal(controls.input.jumpHeld, false)
  assert.equal(controls.input.sprint, false)
  assert.equal(read().mapButton, undefined)
  assert.equal(controls.input.z, 0)
  axes.fill(0)
  buttons.forEach((button) => Object.assign(button, { pressed: false, value: 0 }))
  read()
  axes[1] = -1
  assert.equal(read().jumpPressed, false)
  assert.equal(controls.input.z, -1)
})

test('releasing a variable jump early cuts the ascent while holding reaches full jump height', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  const pose = spawn('centre', 0)
  const floor = terrainHeight(pose.x, pose.z)
  world.createCollider(R.ColliderDesc.cuboid(4, 0.1, 4).setTranslation(pose.x, floor - 0.1, pose.z))
  const player = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
  const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), player)
  const motor = pedestrian(world)
  try {
    function peak(jump: true | 'variable', heldSteps: number) {
      pose.y = floor
      motor.place(player, pose)
      for (let i = 0; i < 5; i++) {
        motor.move(player, capsule, pose, 0, 0, false)
        world.step()
      }
      const start = pose.y
      let highest = start
      for (let i = 0; i < 90; i++) {
        motor.move(player, capsule, pose, 0, 0, i === 0 && jump, i < heldSteps)
        world.step()
        highest = Math.max(highest, pose.y)
        if (i > 35) assert(Math.abs(pose.y - start) < 0.03, 'Holding jump must not bounce on landing')
      }
      return highest - start
    }
    const hop = peak('variable', 1)
    const medium = peak('variable', 5)
    const full = peak('variable', 90)
    assert(hop > 0.15 && hop < 0.4, 'The tap should visibly clear the ground')
    assert(hop < medium && medium < full)
    assert(full > 0.7)
    assert.equal(full, peak(true, 1), 'A full controller jump matches the existing jump')
  } finally {
    motor.dispose()
    world.free()
  }
})
