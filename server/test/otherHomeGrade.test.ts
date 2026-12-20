import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { foundationLevel, wallProfile } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { groundFloor } from '../../client/src/three/regional/groundFloor'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { paintOtherHome } from '../../client/src/three/regional/otherHomes'
import { length, yawOf } from '../../client/src/three/streetPlan'

function wall(id: string, index: number, front = true) {
  const site = region.buildings.find((b) => b.id === id)!
  const p = site.points
  let a = p[index],
    b = p[(index + 1) % p.length]
  if (p.reduce((s, [x, z], i) => s + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0], 0) > 0)
    [a, b] = [b, a]
  const level = foundationLevel(site)
  const { home, h } = buildingLayout(site, new WeakSet(), front ? p[index] : undefined)
  const face = { a, b, w: length(a, b), h, yaw: yawOf(a, b), x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2 }
  const ground = groundFloor(face, level, wallProfile(a, b, level, -0.12), front ? 0 : 0.075)
  assert.ok(home && ground)
  const kit = new Kit()
  let step = 0
  kit.at = (_x, y, _z, _yaw, draw) => {
    step += y
    draw()
    step -= y
  }
  const boxes: { x: number; top: number; base: number; width: number; depth: number; tint: string }[] = []
  kit.box = (x, y, _z, width, height, depth, tint) => {
    boxes.push({ x, top: y + step + height / 2, base: y + step - height / 2, width, depth, tint })
  }
  paintOtherHome(kit, home, face, front)
  const flat = boxes.splice(0)
  paintOtherHome(kit, home, { ...face, ground }, front)
  return { flat, boxes, ground }
}

test('Terrace fanlights follow each step while the roof and downpipe heads stay level', () => {
  for (const [id, i, count] of [
    ['w172167264', 0, 20],
    ['w175419991', 5, 1],
    ['w52160156', 2, 1],
  ] as const) {
    const { flat, boxes, ground } = wall(id, i)
    const doors = boxes.filter((b) => b.depth === 0.287)
    assert.equal(doors.length, count)
    assert.equal(boxes.length, flat.length)
    for (const door of doors) {
      const level = ground.threshold(door.x)
      assert.ok(door.base < level && Math.abs(door.top - level - 0.096) < 1e-6)
      const letter = boxes.find((b) => b.tint === 'metal:#bf9e67' && b.x === door.x)!
      assert.ok(Math.abs((letter.base + letter.top) / 2 - level - 1.036) < 1e-6)
    }
    for (const [j, b] of boxes.entries()) {
      if (b.depth === 0.106 || b.depth === 0.121) assert.ok(b.base <= ground.plinth + 1e-6)
      if (flat[j].top > 3 || b.depth === 0.121) assert.ok(Math.abs(b.top - flat[j].top) < 1e-6)
    }
  }
})

test('The low glass doorway and uphill return windows use different parts of the same slope', () => {
  const { boxes, ground } = wall('w164348336', 3)
  const door = boxes.find((b) => b.tint === 'glass:#475960')!
  assert.ok(ground.threshold(door.x) < -1)
  assert.ok(Math.abs(door.base - ground.threshold(door.x) - 0.131) < 1e-6)
  const back = wall('w164348336', 0, false)
  const panes = back.boxes.filter((b) => b.tint === 'glass:#7b929e' && b.top < 3)
  const flat = back.flat.filter((b) => b.tint === 'glass:#7b929e' && b.top < 3)
  assert.ok(panes.some((b, i) => b.base > flat[i].base + 1))
  for (const [i, b] of panes.entries()) {
    assert.ok(b.base >= back.ground.sill(b.x, b.width) - 1e-6)
    assert.ok(Math.abs(b.top - flat[i].top) < 1e-6)
  }
})
