import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { city } from '../../client/src/geo'
import { coreFrontage } from '../../client/src/three/coreFrontage'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

function elevation(id: string, i: number, j: number) {
  const site = city.buildings.find((b) => b.id === id)!
  const a = site.points[i],
    b = site.points[j]
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  const w = length(a, b),
    yaw = yawOf(a, b)
  const at = (u: number, depth: number): [number, number] => [
    x + u * Math.cos(yaw) + depth * Math.sin(yaw),
    z - u * Math.sin(yaw) + depth * Math.cos(yaw),
  ]
  return { face: { a, b, x, z, w, yaw, h: 12 }, level: foundationLevel(site), at }
}

test('The Mill Lane and Queens’ entrances follow opposite grades without changing the exported floor', () => {
  for (const [id, a, b, sign] of [
    ['w136330919', 2, 0, -1],
    ['w148215563', 17, 13, 1],
  ] as const) {
    const { face, level, at } = elevation(id, a, b)
    const bay = face.w / 6,
      axis = (sign * bay) / 2
    const fit = coreFrontage(new Kit(), face, level, axis, bay - 0.154, true)!
    assert.ok(fit.step * sign > 1)
    assert.ok(Math.abs(level + fit.step - walkHeight(...at(axis, 0.25))) < 1e-6)
    for (const dx of [-1.29, 0, 1.29]) assert.ok(level + fit.plinth < terrainHeight(...at(axis + dx, 0.32)))
    assert.equal(coreFrontage(new Kit('building'), face, level, axis, bay - 0.154, true), undefined)
  }
})

test('Old Schools stone bands stop at the arch and the eastern windows clear the slope', () => {
  const { face, level, at } = elevation('w135762301', 3, 2)
  const bay = face.w / 18,
    axis = bay / 2
  const k = new Kit()
  const fit = coreFrontage(k, face, level, axis, bay - 0.154, true)!
  const spans: number[][] = []
  k.box = (x, _y, _z, w) => {
    spans.push([x - w / 2, x + w / 2])
  }
  fit.band(3.9, 0.101, 0.123, 0.263, 'stone')
  assert.equal(spans.length, 2)
  assert.ok(spans[0][1] < axis - 1.2 && spans[1][0] > axis + 1.2)
  assert.ok(fit.sill(axis, 1.53, true) > fit.step + 3.2)
  const u = face.w / 2 - bay / 2
  const sill = level + fit.sill(u, 1.53, false)
  for (const dx of [-0.765, 0, 0.765]) assert.ok(sill - terrainHeight(...at(u + dx, 0.17)) > 0.3)
})

test('The Peterhouse downpipe reaches the Granta Place end of the range', () => {
  const { face, level, at } = elevation('w107708973', 10, 9)
  const pipe = -face.w / 2 + 0.214
  const fit = coreFrontage(new Kit(), face, level, undefined, 0, false)!
  const ground = walkHeight(...at(pipe, 0.25))
  assert.ok(ground < level - 2)
  assert.ok(Math.abs(level + fit.outlet(pipe) - ground) < 0.04)
})

test('The high corner of the Arts School threshold clears the crossfall', () => {
  const { face, level, at } = elevation('w1204681318', 6, 3)
  const bay = face.w / 7,
    axis = -2 * bay
  const fit = coreFrontage(new Kit(), face, level, axis, bay - 0.154, true)!
  const stone = level + fit.step + 0.09
  for (const dx of [-1.29, 0, 1.29]) assert.ok(stone > walkHeight(...at(axis + dx, 0.3215)))
  assert.ok(stone - walkHeight(...at(axis, 0.3215)) < 0.16)
})
