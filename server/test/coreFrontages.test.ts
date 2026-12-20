import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { city } from '../../client/src/geo'
import bishop from '../../client/src/three/blocks/w166155937'
import david from '../../client/src/three/blocks/r2196957'
import franco from '../../client/src/three/blocks/w1288730360'
import johnLewis from '../../client/src/three/blocks/w40937939'
import laundress from '../../client/src/three/blocks/w136330938'
import tailors from '../../client/src/three/blocks/w157588880'
import { guildReturn } from '../../client/src/three/Guildhall'
import marketShops from '../../client/src/three/blocks/w1288730358'
import boots from '../../client/src/three/blocks/w229676051'
import lionYard from '../../client/src/three/blocks/w40937938'
import christsLane from '../../client/src/three/blocks/w4273290'
import { eastFacade } from '../../client/src/three/EastFrontages'
import hilton from '../../client/src/three/blocks/w40939407'
import zoology from '../../client/src/three/blocks/w131662340'
import { infill } from '../../client/src/three/terrainMesh'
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

test('Guildhall service doors meet the Wheeler Street and Peas Hill pavements below level lintels', () => {
  for (const [a, b, count] of [
    [3, 4, 2],
    [24, 27, 4],
  ]) {
    const { face, level, at } = elevation('w5094872', a, b)
    const k = new Kit()
    let leaves = 0
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish !== '#554135') return
      leaves++
      assert.ok(Math.abs(y + h / 2 - 2.915) < 1e-6)
      for (const dx of [-w / 2, 0, w / 2]) {
        const gap = level + y - h / 2 - walkHeight(...at(x + dx, z + d / 2))
        assert.ok(gap > 0.02 && gap < 0.16)
      }
    }
    guildReturn(k, { ...face, h: 17.6 })
    assert.equal(leaves, count)
  }
})

test('The four Market Street thresholds follow the paving and retain the upper parapets', () => {
  const { face, level, at } = elevation(marketShops.id, 0, 24)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    const parapets: number[] = []
    let steps = 0
    k.sign = () => {}
    k.at = (u, step, _z, _yaw, paint) => {
      k.box = (x, y, z, w, h, d) => {
        if (d === 1.412) parapets.push(y + step)
        if (d !== 0.301) return
        steps++
        for (const dx of [-w / 2, 0, w / 2]) {
          const floor = scope === 'building' ? level : walkHeight(...at(u + x + dx, z + d / 2))
          const gap = level + step + y + h / 2 - floor
          assert.ok(gap > 0.05 && gap < 0.12)
        }
      }
      paint()
    }
    marketShops.facade(k, face)
    assert.equal(steps, 4)
    assert.deepEqual(
      parapets.map((p) => Math.round(p * 1000)),
      [12060, 11640, 11320, 11795]
    )
  }
})

test('The three gables stay level above the higher Petty Cury entrance and both display plinths', () => {
  const { face, level, at } = elevation(boots.id, 2, 3)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    let sills = 0,
      doors = 0,
      displays = 0,
      gables = 0
    k.sign = () => {}
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish === '#d4b990' && y > 12.8 && h === 0.235) {
        assert.equal(y, 10.97 + 1.842)
        gables++
      }
      const sill = finish === 'metal:#a7a194'
      const door = finish === 'glass:#615353'
      const plinth = d === 0.484
      if (!sill && !door && !plinth) return
      if (sill) sills++
      if (door) doors++
      if (plinth) displays++
      for (const dx of [-w / 2, 0, w / 2]) {
        const floor = scope === 'district' ? walkHeight(...at(x + dx, z + d / 2)) - level : 0
        const gap = y + h / 2 - floor
        if (door) assert.ok(gap > 2.3 && gap < 2.6)
        else {
          assert.ok(gap <= h + 1e-6)
          assert.ok(sill ? gap > 0.04 && gap < 0.12 : gap > 0.23 && gap < 0.37)
        }
      }
    }
    boots.facade(k, face)
    assert.deepEqual([sills, doors, displays, gables], [1, 2, 2, 3])
  }
})

test('The 17 pairs of doors along Petty Cury step down with the street', () => {
  for (const [a, b, count] of [
    [23, 22, 1],
    [25, 23, 5],
    [27, 26, 2],
    [28, 27, 9],
  ] as const) {
    const { face, level } = elevation(lionYard.id, a, b)
    const k = new Kit()
    k.sign = () => {}
    let pairs = 0
    k.box = (x, y, z, w, h, d) => {
      if (d !== 0.12 || h !== 0.106 || y > 1) return
      pairs++
      // The bottom rail rests above the sill across both door leaves.
      for (const dx of [-w / 2, 0, w / 2]) {
        const gap = level + y - k.ground(x + dx, z + d / 2)
        assert.ok(gap > 0.05 && gap < 0.18)
      }
    }
    k.at(face.x, 0, face.z, face.yaw, () => lionYard.facade(k, face))
    assert.equal(pairs, count)
  }
})

test('The five shop doors and eight piers follow the pavement around Christ’s Lane', () => {
  for (const i of [19, 20, 22, 24]) {
    const { face, level, at } = elevation(christsLane.id, i, i + 1)
    const k = new Kit()
    let u = 0,
      rise = 0,
      piers = 0
    const lips: number[] = []
    k.at = (x, y, _z, _yaw, paint) => {
      u += x
      rise += y
      paint()
      rise -= y
      u -= x
    }
    k.sign = () => {}
    k.box = (x, y, z, w, h, d) => {
      if (d !== 0.335 && d !== 0.369) return
      const lip = level + rise + y + h / 2
      for (const dx of [-w / 2, 0, w / 2]) {
        const step = lip - walkHeight(...at(u + x + dx, z + d / 2))
        assert.ok(step > 0.015 && step < 0.15 && step < h)
      }
      lips.push(lip)
    }
    k.cyl = (x, y, z, r, _rb, h, finish) => {
      if (r < 0.25 || !finish.startsWith('stone:')) return
      piers++
      const top = level + rise + y + h / 2 - walkHeight(...at(u + x, z))
      assert.ok(top > 0.18 && top < 0.32 && top < h)
    }
    const { w, h, x, z, yaw } = face
    if (!christsLane.facade(k, face)) eastFacade(k, christsLane.id, w, h, x, z, yaw)
    assert.equal(piers, 2)
    assert.equal(lips.length, i === 19 ? 2 : 1)
    if (i === 19) assert.ok(lips[0] - lips[1] > 0.25)
  }
})

test('The Downing Street doors and arches clear both ends of their bays under the Hilton vaults', () => {
  const { face, level, at } = elevation(hilton.id, 1, 7)
  const k = new Kit()
  let rise = 0,
    windows = 0,
    doors = 0,
    roofs = 0
  k.sign = () => {}
  k.at = (_u, y, _d, _yaw, paint) => {
    rise += y
    paint()
    rise -= y
  }
  k.box = (x, y, z, width, height, depth, material) => {
    const bottom = level + rise + y - height / 2
    if (material === 'glass:#4a5255' || material === 'glass:#665e50') {
      if (material === 'glass:#4a5255') windows++
      else doors++
      for (const end of [-width / 2, width / 2]) {
        const gap = bottom - walkHeight(...at(x + end, z))
        assert.ok(gap > 0.04 && gap < 0.35)
      }
    }
    if (width > 14 && depth > 3) {
      roofs++
      for (const u of [-5, 0, 5]) assert.ok(bottom - walkHeight(...at(u, z + depth / 2)) > 2.65)
    }
  }
  hilton.facade(k, face)
  assert.deepEqual([windows, doors, roofs], [8, 6, 1])
})

test('Pembroke Arch keeps both gates above the pavement under the same upper windows', () => {
  const site = city.buildings.find((b) => b.id === zoology.id)!
  const level = foundationLevel(site)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    let rails = 0,
      plinths = 0,
      lights = 0
    k.sign = () => {}
    k.box = (x, y, z, w, h, d, finish) => {
      if (z === -0.04 && w === 1.884) {
        const ground = scope === 'district' ? k.ground(x, z) - level : 0
        if (y - ground > 0.25) return
        for (const dx of [-w / 2, w / 2]) {
          const floor = scope === 'district' ? k.ground(x + dx, z) - level : 0
          assert.ok(y - floor > 0.1 && y - floor < 0.16)
        }
        rails++
      }
      if (z === 0.455) {
        for (const dx of [-w / 2, w / 2]) {
          const floor = scope === 'district' ? k.ground(x + dx, z + d / 2) - level + infill.pavement : 0
          assert.ok(y - h / 2 <= floor && y + h / 2 > floor + 0.28)
        }
        plinths++
      }
      if (finish === 'glass:#506170' && y < 7) {
        assert.ok(Math.abs(y + h / 2 - 6.635) < 0.001 && h > 0.85)
        lights++
      }
    }
    zoology.extra(k, site, 15)
    assert.equal(rails, 2)
    assert.equal(plinths, 2)
    assert.equal(lights, 1)
  }
})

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

test('Nevile’s Gate and the separate fence follow the slope of Trinity Lane', () => {
  const { level } = elevation(bishop.id, 0, 1)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    let boards = 0,
      bases = 0
    k.at = (x, rise, z, yaw, paint) => {
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      k.box = (u, y, v, w, h, d, finish) => {
        const oak = finish === '#483a31' || finish === '#4d4032'
        if (!oak && y - h / 2 > 0.1) return
        if (oak) boards++
        else bases++
        const t = v + d / 2
        for (const a of [u - w / 2, u, u + w / 2]) {
          const floor = scope === 'district' ? walkHeight(x + a * c + t * s, z - a * s + t * c) - level : 0
          const gap = rise + y - h / 2 - floor
          if (scope === 'building') assert.ok(Math.abs(gap) < 0.03)
          else if (oak) assert.ok(gap > 0.01 && gap < 0.08)
          else assert.ok(gap < 0 && gap > -0.25)
        }
      }
      paint()
    }
    bishop.extra(k)
    assert.deepEqual([boards, bases], [25, 5])
  }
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
