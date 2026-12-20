import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { foundationLevel, wallProfile } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { garagePlan, paintGarage } from '../../client/src/three/regional/garages'
import { groundFloor } from '../../client/src/three/regional/groundFloor'
import { length, yawOf } from '../../client/src/three/streetPlan'

function wall(id: string, i: number, front = false) {
  const site = region.buildings.find((b) => b.id === id)!
  const a = site.points[i],
    b = site.points[(i + 1) % site.points.length]
  const plan = garagePlan(site, front ? a : undefined)!
  const level = foundationLevel(site)
  const face = {
    a,
    b,
    w: length(a, b),
    h: plan.eaves,
    yaw: yawOf(a, b),
    x: (a[0] + b[0]) / 2,
    z: (a[1] + b[1]) / 2,
  }
  const ground = groundFloor(face, level, wallProfile(a, b, level, -0.12), front ? 0 : 0.075)
  assert.ok(ground)
  const kit = new Kit()
  const boxes: { x: number; base: number; top: number; width: number; depth: number; tint: string }[] = []
  kit.box = (x, y, _z, width, height, depth, tint) => {
    assert.ok(height > 0)
    boxes.push({ x, base: y - height / 2, top: y + height / 2, width, depth, tint })
  }
  paintGarage(kit, plan, { ...face, ground }, front)
  return { boxes, ground }
}

test('Each lock-up follows its own threshold under a level lintel', () => {
  const { boxes, ground } = wall('w172294564', 0, true)
  const shutters = boxes.filter((b) => b.depth === 0.061)
  assert.equal(shutters.length, 16)
  for (const leaf of shutters) {
    const step = ground.threshold(leaf.x)
    assert.ok(Math.abs(leaf.base - step - 0.0615) < 1e-6)
    assert.ok(Math.abs(leaf.top - shutters[0].top) < 1e-6)
    const handle = boxes.find((b) => b.depth === 0.048 && b.x === leaf.x)!
    assert.ok(Math.abs((handle.base + handle.top) / 2 - step - 0.922) < 1e-6)
  }
})

test('Grafton West piers reach the low side and the uphill sills clear the slope', () => {
  const west = wall('w3986814', 9)
  const piers = west.boxes.filter((b) => b.depth === 0.218)
  assert.equal(piers.length, 3)
  for (const pier of piers) assert.ok(pier.base <= west.ground.threshold(pier.x))
  const east = wall('w3986814', 3)
  const openings = east.boxes.filter((b) => b.tint === '#394045')
  assert.equal(openings.length, 4)
  for (const bay of openings) {
    assert.ok(bay.base >= east.ground.sill(bay.x, bay.width) - 1e-6)
    assert.ok(Math.abs(bay.top - openings[0].top) < 1e-6)
  }
})

test('The car park entrance meets the low side of the approach', () => {
  const { boxes, ground } = wall('w47379891', 2, true)
  const entry = boxes.find((b) => b.tint === '#394045' && b.x === 0)!
  for (const x of [-entry.width / 2, 0, entry.width / 2]) assert.ok(entry.base <= ground.threshold(x))
})
