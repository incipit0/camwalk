import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { foundationLevel, wallProfile } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { groundFloor } from '../../client/src/three/regional/groundFloor'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { paintWorkplace } from '../../client/src/three/regional/workplaces'
import { length, yawOf } from '../../client/src/three/streetPlan'

function compare(id: string, index: number, front = true) {
  const building = region.buildings.find((f) => f.id === id)!
  const a = building.points[index],
    b = building.points[(index + 1) % building.points.length]
  const { h, workplace } = buildingLayout(building, new WeakSet(), front ? a : undefined)
  assert.ok(workplace, id)
  const face = { a, b, w: length(a, b), h, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: yawOf(a, b) }
  const level = foundationLevel(building)
  const ground = groundFloor(face, level, wallProfile(a, b, level, -0.12), front ? 0 : 0.075)
  assert.ok(ground, id)
  function draw(placed: boolean) {
    const k = new Kit()
    const boxes: { x: number; w: number; top: number; bottom: number; d: number; finish: string }[] = []
    k.box = (x, y, z, w, height, d, finish) => {
      assert.ok(Math.min(w, height, d) > 0 && y + height / 2 <= h + 1e-6, id)
      boxes.push({ x, w, top: y + height / 2, bottom: y - height / 2, d, finish })
    }
    paintWorkplace(k, workplace!, placed ? { ...face, ground } : face, front)
    return boxes
  }
  return { ground, placed: draw(true), local: draw(false) }
}

test('Glazed entrances follow the pavement on both uphill and downhill frontages', () => {
  for (const [id, index] of [
    ['w119881102', 6],
    ['w116077927', 2],
    ['w96443894', 18],
    ['w761701363', 24],
    ['w194617269', 3],
    ['w127764634', 4],
    ['w146356316', 1],
  ] as const) {
    const { ground, placed, local } = compare(id, index)
    const step = placed.find((b) => b.finish === 'stone:#aba399')!
    const grade = ground.threshold(step.x)
    assert.ok(Math.abs(grade) > 0.25, id)
    assert.ok(Math.abs(step.top - grade - 0.088) < 1e-6, id)
    assert.equal(local.find((b) => b.finish === step.finish)!.top, 0.088)
    const glass = placed.find((b) => b.finish === 'glass:#474d48')!
    assert.ok(glass.top > grade + 1.85 && glass.bottom > step.top, id)
    const canopy = placed.find((b) => b.d === 0.897 || b.d === 1.054)
    if (canopy) assert.ok(canopy.bottom > glass.top + 0.17, id)
    // Check every low pane across a wide curtain wall, including the uphill end.
    for (const { x, w, bottom, d } of placed) {
      if (d !== 0.092 && d !== 0.106) continue
      for (const u of [x - w / 2, x, x + w / 2]) assert.ok(bottom > ground.threshold(u), id)
    }
    assert.deepEqual(
      placed.filter((b) => b.bottom > 4),
      local.filter((b) => b.bottom > 4)
    )
  }
})

test('Loading and rowing shutters meet the low edge of each bay without changing their heads', () => {
  for (const [id, index, front] of [
    ['w133378412', 2, true],
    ['w14020329', 1, false],
    ['w14021911', 7, false],
  ] as const) {
    const { ground, placed, local } = compare(id, index, front)
    const shutters = placed.filter((b) => b.d === 0.139)
    assert.ok(shutters.length > 0)
    const original = local.filter((b) => b.d === 0.139)
    assert.equal(shutters.length, original.length)
    shutters.forEach((b, i) => assert.ok(Math.abs(b.top - original[i].top) < 1e-6, id))
    for (const { x, w, bottom } of shutters) {
      const low = Math.min(ground.threshold(x - w / 2), ground.threshold(x), ground.threshold(x + w / 2))
      assert.ok(Math.abs(bottom - low) < 1e-6, id)
    }
  }
})
