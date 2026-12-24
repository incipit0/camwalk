import assert from 'node:assert/strict'
import test from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn, terrainHeight } from '@camwalk/shared'
import { gamepadControls } from '../../client/src/three/gamepad'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'

test('bumpers use and drop held items once per press and are ignored in menus', () => {
  const controls = gamepadControls()
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  const pad = { id: 'Xbox', connected: true, index: 0, mapping: 'standard', axes: [], buttons } as const
  const read = (paused = false) => controls.read([pad], paused, true, paused ? 'menu' : undefined)
  buttons[4].pressed = true
  assert.equal(read().itemAction, 'use')
  assert.equal(read().itemAction, undefined)
  buttons[4].pressed = false
  buttons[5].pressed = true
  assert.equal(read(true).itemAction, undefined)
  assert.equal(read().itemAction, undefined)
  buttons[5].pressed = false
  read()
  buttons[5].pressed = true
  assert.equal(read().itemAction, 'drop')
  assert.equal(read().itemAction, undefined)
})

test('standard controllers apply dead zones, use RT to sprint and report button presses once', () => {
  const controls = gamepadControls()
  const axes = [0.1, 0.1, 0, 0]
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  const pad = {
    id: 'Xbox Wireless Controller',
    connected: true,
    index: 0,
    mapping: 'standard',
    axes,
    buttons,
  } as const
  const read = (paused = false) => controls.read([pad], paused, true)
  read()
  assert.equal(controls.input.x, 0)
  assert.equal(controls.input.z, 0)

  axes[1] = -1
  axes[2] = 0.5
  buttons[5].pressed = true
  buttons[0].pressed = buttons[3].pressed = true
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
  assert.equal(read().panel, 'map')
  assert.equal(read(true).panel, undefined)
  assert.equal(controls.input.z, 0)
  buttons[1].pressed = true
  const back = read(true)
  assert.equal(back.panel, 'back')
  assert.equal(back.blinkPressed, false)
  assert.equal(read().blinkPressed, false, 'Holding B as the map closes must not blink')
  assert.equal(read().jumpPressed, false)
  assert.equal(controls.input.z, 0)

  controls.read([], false, true)
  assert.equal(controls.input.jumpHeld, false)
  assert.equal(controls.input.sprint, false)
  assert.equal(read().panel, undefined)
  assert.equal(controls.input.z, 0)
  axes.fill(0)
  buttons.forEach((button) => Object.assign(button, { pressed: false, value: 0 }))
  read()
  axes[1] = -1
  assert.equal(read().jumpPressed, false)
  assert.equal(controls.input.z, -1)
})

test('the right face button blinks once while walking and reports its controller layout', () => {
  for (const [id, layout] of [
    ['Xbox Wireless Controller', 'xbox'],
    ['Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'playstation'],
    ['Nintendo Switch Pro Controller', 'nintendo'],
    ['Generic controller', 'generic'],
  ]) {
    const controls = gamepadControls()
    const button = { pressed: false, touched: false, value: 0 }
    const pad = {
      id,
      connected: true,
      index: 0,
      mapping: 'standard',
      axes: [],
      buttons: [{ ...button }, button],
    } as const
    const read = () => controls.read([pad], false, true)
    assert.equal(read().activity, undefined)
    button.pressed = true
    const press = read()
    assert.equal(press.activity, layout)
    assert.equal(press.blinkPressed, true)
    assert.equal(press.panel, undefined)
    assert.equal(read().blinkPressed, false)
  }
})

test('Menu opens settings and settings input stays separate from walking actions', () => {
  const controls = gamepadControls()
  const axes = [0, 0, 0, 0]
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  const pad = { id: 'DualSense', connected: true, index: 0, mapping: 'standard', axes, buttons } as const
  const read = (now: number, settings = true) =>
    controls.read([pad], settings, true, settings ? 'menu' : undefined, now)

  buttons[9].pressed = true
  axes[1] = -1
  const menu = read(0, false)
  assert.equal(menu.panel, 'settings')
  assert.equal(menu.activity, 'playstation')
  assert.equal(controls.input.z, 0)
  assert.equal(read(20).menuInput, undefined, 'A stick already held while opening cannot move focus')
  axes[1] = 0
  buttons[9].pressed = false
  read(30)

  buttons[13].pressed = true
  assert.equal(read(40).menuInput, 'down')
  assert.equal(read(350).menuInput, undefined)
  assert.equal(read(360).menuInput, 'down')
  assert.equal(read(420).menuInput, undefined)
  assert.equal(read(445).menuInput, 'down')
  buttons[13].pressed = false
  axes[0] = 0.8
  assert.equal(read(455).menuInput, 'right')
  assert.equal(controls.input.x, 0)
  buttons[0].pressed = true
  const select = read(460)
  assert.equal(select.menuInput, 'select')
  assert.equal(select.jumpPressed, false)
  assert.equal(read(470).menuInput, undefined)
  buttons[1].pressed = true
  const back = read(480)
  assert.equal(back.panel, 'back')
  assert.equal(back.menuInput, undefined)
  assert.equal(back.blinkPressed, false)
  assert.equal(read(500, false).jumpPressed, false)
  assert.equal(controls.input.x, 0, 'The stick must return to neutral before walking resumes')
})

test('the map uses the right stick and triggers independently of place navigation', () => {
  const controls = gamepadControls()
  const axes = [0, 0, 0, 0]
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  const pad = {
    id: 'Xbox Wireless Controller',
    connected: true,
    index: 0,
    mapping: 'standard',
    axes,
    buttons,
  } as const
  const read = (now: number) => controls.read([pad], true, true, 'map', now)
  assert.equal(read(0).mapInput, undefined)
  axes[2] = 0.8
  axes[1] = -0.8
  buttons[7].value = 0.7
  const pan = read(20)
  assert(pan.mapInput && pan.mapInput.panX > 0)
  assert.equal(pan.mapInput.zoom, 0.7)
  assert.equal(pan.mapInput.navigation, 'up')
  assert.equal(controls.input.lookX, 0)
  assert.equal(controls.input.z, 0)
  assert.equal(controls.input.sprint, false)
  assert.equal(pan.menuInput, undefined)
  assert.equal(read(40).mapInput?.navigation, undefined)
  assert.equal(read(340).mapInput?.navigation, 'up')

  buttons[7].value = 0
  buttons[6].value = 0.9
  buttons[0].pressed = true
  const select = read(350)
  assert.equal(select.mapInput?.zoom, -0.9)
  assert.equal(select.mapInput?.navigation, 'select')
  assert.equal(select.jumpPressed, false)
  buttons[2].pressed = buttons[3].pressed = true
  const shortcuts = read(360)
  assert(shortcuts.mapInput?.dropPin && shortcuts.mapInput.topFacePressed)
  assert.equal(shortcuts.interactPressed, false)
  assert.equal(shortcuts.chargingRizz, undefined)
  assert.equal(read(370).mapInput?.dropPin, false)
  buttons[1].pressed = true
  const close = read(380)
  assert.equal(close.panel, 'back')
  assert.equal(close.mapInput, undefined)
  assert.equal(close.blinkPressed, false)
})

test('the left face button charges the three Rizz ranges and casts only when released on foot', () => {
  const controls = gamepadControls()
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  const pad = {
    id: 'Xbox Wireless Controller',
    connected: true,
    index: 0,
    mapping: 'standard',
    axes: [],
    buttons,
  } as const
  const read = (now: number, open?: 'map') => controls.read([pad], !!open, true, open, now)
  for (const [start, duration, key] of [
    [0, 80, 'z'],
    [1000, 399, 'x'],
    [2000, 650, 'c'],
  ] as const) {
    buttons[2].pressed = true
    const press = read(start)
    assert.equal(press.chargingRizz, 'z')
    assert.equal(press.interactPressed, false)
    const hold = read(start + duration)
    assert.equal(hold.chargingRizz, key)
    assert.equal(hold.castRizz, undefined)
    buttons[2].pressed = false
    const release = read(start + duration + 1)
    assert.equal(release.chargingRizz, undefined)
    assert.equal(release.castRizz, key)
    assert.equal(read(start + duration + 2).castRizz, undefined)
  }
  buttons[2].pressed = true
  assert.equal(read(3000).chargingRizz, 'z')
  assert.equal(read(3200, 'map').chargingRizz, undefined)
  buttons[2].pressed = false
  assert.equal(read(3900).castRizz, undefined)
  buttons[2].pressed = true
  assert.equal(read(4000).chargingRizz, 'z')
  controls.suspend()
  buttons[2].pressed = false
  assert.equal(read(4800).castRizz, undefined)
})

test('a controller tap matches the normal jump and a longer hold raises the apex', async () => {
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
        if (i > 60) assert(Math.abs(pose.y - start) < 0.03, 'Holding jump must not bounce on landing')
      }
      return highest - start
    }
    const hop = peak('variable', 1)
    const medium = peak('variable', 10)
    const full = peak('variable', 90)
    assert.equal(hop, peak(true, 1), 'A controller tap matches the previous full jump')
    assert.equal(hop, peak('variable', 5), 'A short press still counts as a tap')
    assert(hop < medium && medium < full)
    assert(full >= hop + 0.4)
  } finally {
    motor.dispose()
    world.free()
  }
})
