import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { city } from '../../client/src/geo'
import david from '../../client/src/three/blocks/r2196957'
import franco from '../../client/src/three/blocks/w1288730360'
import johnLewis from '../../client/src/three/blocks/w40937939'
import laundress from '../../client/src/three/blocks/w136330938'
import tailors from '../../client/src/three/blocks/w157588880'
import { coreFrontage } from '../../client/src/three/coreFrontage'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { arcade, courtBay } from '../../client/src/three/queensLevels'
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

test('Both Lodge thresholds and all five sills clear the climb through Cloister Court', () => {
  const level = foundationLevel(city.buildings.find((b) => b.id === 'w148215562')!)
  const { x, z, yaw } = arcade
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const surface = (u: number, d: number) => walkHeight(x + c * u + s * d, z - s * u + c * d) - level
  for (const [left, right, n] of [
    [0.33, 8.764, 3],
    [12.999, 24.179, 4],
  ]) {
    for (let i = 0; i < n; i++) {
      const u = left + ((i + 0.5) * (right - left)) / n
      const door = i === 1
      const { course, lift, fit } = courtBay(u, door, level)
      assert.ok(course > surface(u, 0.35))
      if (door) {
        assert.ok(fit && fit.head >= 2 && fit.step + fit.head <= 2.37)
        for (const dx of [-0.83, 0, 0.83]) {
          const rise = fit.step + 0.09 - surface(u + dx, 0.3825)
          assert.ok(rise > 0.05 && rise < 0.13)
        }
      } else {
        for (const dx of [-0.6, 0.6]) assert.ok(0.653 + lift - surface(u + dx, 0.198) > 0.39)
        assert.ok(1.305 - lift >= 0.78)
      }
      assert.deepEqual(courtBay(u, door), { course: 0.148, lift: 0 })
    }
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

test('The Laundress Lane door and level window course clear the rise towards Silver Street', () => {
  const { face, at, level } = elevation(laundress.id, 0, 8)
  const k = new Kit()
  let threshold = 0
  const sills: number[] = []
  k.sign = () => {}
  k.box = (x, y, z, w, h, d, color) => {
    if (color === 'stone:#b3ab98') {
      for (const dx of [-w / 2, 0, w / 2]) {
        const ground = walkHeight(...at(x - face.w / 2 + dx, z + d / 2)) - level
        assert.ok(y - h / 2 < ground)
        assert.ok(y + h / 2 - ground > 0.05 && y + h / 2 - ground < 0.14)
      }
      threshold++
    }
    if (color === '#c9bc9f' && y < 3) {
      const ground = walkHeight(...at(x + w / 2, z + d / 2)) - level
      assert.ok(y - h / 2 - ground > 0.35)
      sills.push(y)
    }
  }
  laundress.facade(k, face)
  assert.equal(threshold, 1)
  assert.equal(sills.length, 6)
  assert.equal(new Set(sills).size, 1)
})

test('The corner shop door and Silver Street pair meet separate floors under a level fascia', () => {
  const { face, level } = elevation(tailors.id, 2, 1)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    let leaves = 0
    k.sign = () => {}
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish !== 'wood:#242321' && finish !== 'wood:#202423') return
      leaves++
      for (const dx of [-w / 2, 0, w / 2]) {
        const floor = scope === 'district' ? k.ground(x + dx, z + d / 2) - level : 0
        const gap = y - h / 2 - floor
        assert.ok(gap > 0.02 && gap < 0.11)
      }
    }
    tailors.extra(k)
    k.at(face.x, 0, face.z, face.yaw, () => tailors.facade(k, face))
    assert.equal(leaves, 3)
  }
})

test('The Rose Crescent rails and St Edward’s Passage valance clear the uphill end of each awning', () => {
  for (const [shop, i, j, count] of [
    [franco, 0, 1, 4],
    [david, 11, 10, 1],
  ] as const) {
    const { face, level, at } = elevation(shop.id, i, j)
    const k = new Kit()
    let edges = 0
    const check = (x: number, y: number, z: number, width: number, height: number) => {
      if (z < 1 || width < 1) return
      edges++
      for (const dx of [-width / 2, 0, width / 2]) {
        const gap = level + y - height / 2 - walkHeight(...at(x + dx, z))
        assert.ok(gap > 2, shop.name + ' has ' + gap + ' m clearance')
      }
    }
    k.box = check
    k.sign = check
    shop.facade(k, face)
    assert.equal(edges, count)
  }
})

test('The bookseller’s first shelves clear the paving and the valance clears the rolled cloth', () => {
  const { face, level, at } = elevation(david.id, 11, 10)
  const k = new Kit()
  let hem = 0,
    lettering = 0,
    shelves = 0
  k.box = (x, y, z, w, h, d, finish, tilt = 0) => {
    if (finish === '#536284') hem = z + (d * Math.cos(tilt) + h * Math.sin(tilt)) / 2
    if (finish !== '#83523b' || y > 0.4) return
    shelves++
    for (const dx of [-w / 2, w / 2]) {
      const gap = level + y - h / 2 - walkHeight(...at(x + dx, z))
      assert.ok(gap > 0.04 && gap < 0.09)
    }
  }
  k.sign = (_x, _y, z, _w, _h, text) => {
    if (text === 'DAVID') lettering = z
  }
  k.at(face.x, 0, face.z, face.yaw, () => david.facade(k, face))
  assert.equal(shelves, 2)
  assert.ok(hem > 1 && lettering > hem)
})

test('John Lewis keeps both entrance thresholds and display cases above their respective pavements', () => {
  for (const [i, j, windows] of [
    [0, 32, 6],
    [28, 27, 3],
  ] as const) {
    const { face, level, at } = elevation(johnLewis.id, i, j)
    const k = new Kit()
    let u = 0,
      rise = 0,
      doors = 0,
      steps = 0,
      displays = 0
    k.at = (x, y, _z, _yaw, paint) => {
      u += x
      rise += y
      paint()
      u -= x
      rise -= y
    }
    k.sign = () => {}
    k.box = (x, y, z, w, h, d, finish) => {
      const door = finish === 'shopWindow:#f2ede3'
      const step = z === 0.408 && d === 0.818
      const display = finish === 'metal:#565858'
      if (!door && !step && !display) return
      if (door) doors++
      if (step) steps++
      if (display) displays++
      for (const dx of [-w / 2, 0, w / 2]) {
        const top = level + rise + y + h / 2 - walkHeight(...at(u + x + dx, z + d / 2))
        if (door) assert.ok(top > 2.3 && top < 3)
        else {
          assert.ok(top < h)
          assert.ok(display ? top > 0.15 && top < 0.45 : top > 0.01 && top < 0.15)
        }
      }
    }
    johnLewis.facade(k, face)
    assert.deepEqual([doors, steps, displays], [1, 1, windows])
  }
})
