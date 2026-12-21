import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { city } from '../../client/src/geo'
import bishop from '../../client/src/three/blocks/w166155937'
import david from '../../client/src/three/blocks/r2196957'
import franco from '../../client/src/three/blocks/w1288730360'
import johnLewis from '../../client/src/three/blocks/w40937939'
import laundress from '../../client/src/three/blocks/w136330938'
import library from '../../client/src/three/blocks/w107708973'
import theatre from '../../client/src/three/blocks/w165500554'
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
import { walkHeight } from '../../client/src/three/walkHeight'
import { elevation, facade, survey } from './frontageSurvey'

test('The Arts Theatre threshold meets Peas Hill under the fixed fascia', () => {
  for (const scope of ['district', 'building'] as const) {
    const { k, paint, above, height } = facade(theatre, 17, 18, scope)
    let stones = 0,
      doors = 0
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish === 'shopWindow:#ba9d84') {
        doors++
        assert.ok(Math.abs(height(y + h / 2) - 2.712) < 1e-6)
        const base = above(x, y - h / 2, z + d / 2)
        assert.ok(base > 0.04 && base < 0.12)
      }
      if (d !== 0.392) return
      stones++
      for (const dx of [-w / 2, 0, w / 2]) {
        const lip = above(x + dx, y + h / 2, z + d / 2)
        if (scope === 'district') assert.ok(lip > 0.05 && lip < h)
        else assert.ok(Math.abs(lip - 0.1175) < 1e-6)
      }
    }
    paint()
    assert.deepEqual([stones, doors], [1, 1])
  }
})

test('Guildhall service doors meet the Wheeler Street and Peas Hill pavements below level lintels', () => {
  for (const [a, b, count] of [
    [3, 4, 2],
    [24, 27, 4],
  ]) {
    const { face, level } = elevation('w5094872', a, b)
    const { k, above, height } = survey(level)
    let leaves = 0
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish !== '#554135') return
      leaves++
      assert.ok(Math.abs(height(y + h / 2) - 2.915) < 1e-6)
      for (const dx of [-w / 2, 0, w / 2]) {
        const gap = above(x + dx, y - h / 2, z + d / 2)
        assert.ok(gap > 0.02 && gap < 0.16)
      }
    }
    k.at(face.x, 0, face.z, face.yaw, () => guildReturn(k, { ...face, h: 17.6 }))
    assert.equal(leaves, count)
  }
})

test('The four Market Street thresholds follow the paving and retain the upper parapets', () => {
  for (const scope of ['district', 'building'] as const) {
    const { k, paint, above, height } = facade(marketShops, 0, 24, scope)
    const parapets: number[] = []
    let steps = 0
    k.box = (x, y, z, w, h, d) => {
      if (d === 1.412) parapets.push(height(y))
      if (d !== 0.301) return
      steps++
      for (const dx of [-w / 2, 0, w / 2]) {
        const gap = above(x + dx, y + h / 2, z + d / 2)
        assert.ok(gap > 0.05 && gap < 0.12)
      }
    }
    paint()
    assert.equal(steps, 4)
    assert.deepEqual(
      parapets.map((p) => Math.round(p * 1000)),
      [12060, 11640, 11320, 11795]
    )
  }
})

test('The three gables stay level above the higher Petty Cury entrance and both display plinths', () => {
  for (const scope of ['district', 'building'] as const) {
    const { k, paint, above, height } = facade(boots, 2, 3, scope)
    let sills = 0,
      doors = 0,
      displays = 0,
      gables = 0
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish === '#d4b990' && y > 12.8 && h === 0.235) {
        assert.equal(height(y), 10.97 + 1.842)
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
        const gap = above(x + dx, y + h / 2, z + d / 2)
        if (door) assert.ok(gap > 2.3 && gap < 2.6)
        else {
          assert.ok(gap <= h + 1e-6)
          assert.ok(sill ? gap > 0.04 && gap < 0.12 : gap > 0.23 && gap < 0.37)
        }
      }
    }
    paint()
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
    const { k, paint, above } = facade(lionYard, a, b)
    let pairs = 0
    k.box = (x, y, z, w, h, d) => {
      if (d !== 0.12 || h !== 0.106 || y > 1) return
      pairs++
      // The bottom rail rests above the sill across both door leaves.
      for (const dx of [-w / 2, 0, w / 2]) {
        const gap = above(x + dx, y, z + d / 2)
        assert.ok(gap > 0.05 && gap < 0.18)
      }
    }
    paint()
    assert.equal(pairs, count)
  }
})

test('The five shop doors and eight piers follow the pavement around Christ’s Lane', () => {
  for (const i of [19, 20, 22, 24]) {
    const { face, level } = elevation(christsLane.id, i, i + 1)
    const { k, above, height } = survey(level)
    let piers = 0
    const lips: number[] = []
    k.box = (x, y, z, w, h, d) => {
      if (d !== 0.335 && d !== 0.369) return
      const lip = y + h / 2
      for (const dx of [-w / 2, 0, w / 2]) {
        const step = above(x + dx, lip, z + d / 2)
        assert.ok(step > 0.015 && step < 0.15 && step < h)
      }
      lips.push(height(lip))
    }
    k.cyl = (x, y, z, r, _rb, h, finish) => {
      if (r < 0.25 || !finish.startsWith('stone:')) return
      piers++
      const top = above(x, y + h / 2, z)
      assert.ok(top > 0.18 && top < 0.32 && top < h)
    }
    const { w, h, x, z, yaw } = face
    k.at(x, 0, z, yaw, () => {
      if (!christsLane.facade(k, face)) eastFacade(k, christsLane.id, w, h, x, z, yaw)
    })
    assert.equal(piers, 2)
    assert.equal(lips.length, i === 19 ? 2 : 1)
    if (i === 19) assert.ok(lips[0] - lips[1] > 0.25)
  }
})

test('The St Tibb’s Row louvre and both service walls follow the drop towards the loading dock', () => {
  const { k, paint, above } = facade(johnLewis, 2, 1, 'district', 20)
  let louvres = 0,
    panels = 0
  k.box = (x, y, z, w, h, d, finish) => {
    if (w === 2.436 && h === 1.821) {
      louvres++
      for (const dx of [-w / 2, w / 2]) {
        const sill = above(x + dx, y - h / 2, z)
        assert.ok(sill > 0.45 && sill < 0.77)
      }
    }
    if (finish === 'plaster:#cdcfc9' || finish === 'plaster:#bdbcb5') {
      panels++
      for (const dx of [-w / 2, 0, w / 2]) assert.ok(above(x + dx, y - h / 2, z + d / 2) < 0)
    }
  }
  paint()
  assert.deepEqual([louvres, panels], [1, 3])

  for (const i of [7, 8]) {
    const wall = facade(hilton, i, i + 1, 'district', 20)
    let panels = 0
    wall.k.box = (x, y, z, w, h, d, finish) => {
      if (finish !== 'plaster:#a7a396' && finish !== 'metal:#3e3f41') return
      panels++
      const cap = finish === 'plaster:#a7a396' ? 1.244 : 1.334
      assert.ok(Math.abs(wall.height(y + h / 2) - cap) < 1e-6)
      for (const dx of [-w / 2, 0, w / 2]) assert.ok(wall.above(x + dx, y - h / 2, z + d / 2) < 0)
    }
    wall.paint()
    assert.ok(panels > 2)
  }
})

test('The Downing Street doors and arches clear both ends of their bays under the Hilton vaults', () => {
  const { k, paint, above } = facade(hilton, 1, 7)
  let windows = 0,
    doors = 0,
    roofs = 0
  k.box = (x, y, z, width, height, depth, material) => {
    const bottom = y - height / 2
    if (material === 'glass:#4a5255' || material === 'glass:#665e50') {
      if (material === 'glass:#4a5255') windows++
      else doors++
      for (const end of [-width / 2, width / 2]) {
        const gap = above(x + end, bottom, z)
        assert.ok(gap > 0.04 && gap < 0.35)
      }
    }
    if (width > 14 && depth > 3) {
      roofs++
      for (const u of [-5, 0, 5]) assert.ok(above(u, bottom, z + depth / 2) > 2.65)
    }
  }
  paint()
  assert.deepEqual([windows, doors, roofs], [8, 6, 1])
})

test('Pembroke Arch keeps both gates above the pavement under the same upper windows', () => {
  const site = city.buildings.find((b) => b.id === zoology.id)!
  const level = foundationLevel(site)
  for (const scope of ['district', 'building'] as const) {
    const { k, above, height } = survey(level, scope)
    let rails = 0,
      plinths = 0,
      lights = 0
    k.box = (x, y, z, w, h, d, finish) => {
      if (z === -0.04 && w === 1.884) {
        if (above(x, y, z) > 0.25) return
        for (const dx of [-w / 2, w / 2]) {
          const rail = above(x + dx, y, z)
          assert.ok(rail > 0.1 && rail < 0.16)
        }
        rails++
      }
      if (z === 0.455) {
        for (const dx of [-w / 2, w / 2]) {
          const floor = scope === 'district' ? k.ground(x + dx, z + d / 2) - level + infill.pavement : 0
          assert.ok(height(y - h / 2) <= floor && height(y + h / 2) > floor + 0.28)
        }
        plinths++
      }
      if (finish === 'glass:#506170' && y < 7) {
        assert.ok(Math.abs(height(y + h / 2) - 6.635) < 0.001 && h > 0.85)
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

test('Ward Library basement openings clear the rising lane and the Granta Place service apron', () => {
  for (const [a, b, lights, doors] of [
    [10, 9, 6, 2],
    [0, 10, 4, 0],
  ]) {
    const { k, above, paint } = facade(library, a, b, 'district', 6.7)
    let panes = 0,
      leaves = 0
    k.box = (u, y, z, w, h, d, finish) => {
      if (y >= 0) return
      const door = finish === 'metal:#383734'
      if (!door && !/^(sash|grate):/.test(finish)) return
      if (door) leaves++
      else panes++
      for (const dx of [-w / 2, 0, w / 2]) {
        const gap = above(u + dx, y - h / 2, z + d / 2)
        assert.ok(door ? gap <= 0 && gap > -0.1 : gap > 0.22 && gap < 0.86)
      }
    }
    k.cyl = (u, y, z, _top, _bottom, h) => {
      const gap = above(u, y - h / 2, z)
      assert.ok(gap > -0.09 && gap < 0.012)
    }
    paint()
    assert.deepEqual([panes, leaves], [lights, doors])
  }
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
    const { k, above } = survey(level, scope)
    let boards = 0,
      bases = 0,
      trim = 0
    k.box = (u, y, v, w, h, d, finish) => {
      const oak = finish === '#473c32' || finish === '#504136'
      // The centre strip and three edges of the wicket sit on the boards.
      const mounted = !oak && finish.startsWith('#')
      if (!oak && y - h / 2 > 0.1) return
      if (oak) boards++
      else if (mounted) trim++
      else bases++
      const t = v + d / 2
      for (const a of [u - w / 2, u, u + w / 2]) {
        const gap = above(a, y - h / 2, t)
        if (mounted) assert.ok(gap > 0.01 && gap < 0.12)
        else if (scope === 'building') assert.ok(Math.abs(gap) < 0.03)
        else if (oak) assert.ok(gap > 0.01 && gap < 0.08)
        else assert.ok(gap < 0 && gap > -0.25)
      }
    }
    bishop.extra(k)
    assert.deepEqual([boards, bases, trim], [25, 9, 4])
  }
})

test('The Laundress Lane door and level window course clear the rise towards Silver Street', () => {
  const { k, paint, above, height } = facade(laundress, 0, 8)
  let threshold = 0
  const sills: number[] = []
  k.box = (x, y, z, w, h, d, color) => {
    if (color === 'stone:#b3ab98') {
      for (const dx of [-w / 2, 0, w / 2]) {
        const lip = above(x + dx, y + h / 2, z + d / 2)
        assert.ok(lip < h && lip > 0.05 && lip < 0.14)
      }
      threshold++
    }
    if (color === '#c9bc9f' && y < 3) {
      assert.ok(above(x + w / 2, y - h / 2, z + d / 2) > 0.35)
      sills.push(height(y))
    }
  }
  paint()
  assert.equal(threshold, 1)
  assert.equal(sills.length, 6)
  assert.equal(new Set(sills).size, 1)
})

test('The corner shop door and Silver Street pair meet separate floors under a level fascia', () => {
  for (const scope of ['district', 'building'] as const) {
    const { k, paint, above } = facade(tailors, 2, 1, scope)
    let leaves = 0
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish !== 'wood:#242321' && finish !== 'wood:#202423') return
      leaves++
      for (const dx of [-w / 2, 0, w / 2]) {
        const gap = above(x + dx, y - h / 2, z + d / 2)
        assert.ok(gap > 0.02 && gap < 0.11)
      }
    }
    tailors.extra(k)
    paint()
    assert.equal(leaves, 3)
  }
})

test('The Rose Crescent rails and St Edward’s Passage valance clear the uphill end of each awning', () => {
  for (const [shop, i, j, count] of [
    [franco, 0, 1, 4],
    [david, 11, 10, 1],
  ] as const) {
    const { k, paint, above } = facade(shop, i, j)
    let edges = 0
    const check = (x: number, y: number, z: number, width: number, height: number) => {
      if (z < 1 || width < 1) return
      edges++
      for (const dx of [-width / 2, 0, width / 2]) {
        const gap = above(x + dx, y - height / 2, z)
        assert.ok(gap > 2, shop.name + ' has ' + gap + ' m clearance')
      }
    }
    k.box = check
    k.sign = check
    paint()
    assert.equal(edges, count)
  }
})

test('Market Hostel’s turret and shop bases reach both sides of the corner', () => {
  let sills = 0,
    displays = 0,
    turrets = 0
  for (const [i, j] of [
    [5, 4],
    [6, 5],
  ]) {
    const { k, paint, above } = facade(david, i, j)
    k.box = (x, y, z, w, h, d, finish) => {
      const sill = finish === 'stone:#b7a994'
      if (!sill && d !== 0.439) return
      if (sill) sills++
      else displays++
      for (const u of [x - w / 2, x, x + w / 2]) {
        const top = above(u, y + h / 2, z + d / 2)
        assert.ok(top < h)
        if (sill) assert.ok(top > 0.04 && top < 0.12)
      }
    }
    k.cyl = (x, y, z, _top, r, h, _color, n, _rx, yaw = 0) => {
      if (n !== 8 || r !== 1.32) return
      turrets++
      for (let j = 0; j < n; j++) {
        const a = yaw + (2 * Math.PI * j) / n
        assert.ok(above(x + r * Math.sin(a), y - h / 2, z + r * Math.cos(a)) < 0)
      }
    }
    paint()
  }
  assert.deepEqual([sills, displays, turrets], [4, 11, 1])
})

test('The bookseller’s first shelves clear the paving and the valance clears the rolled cloth', () => {
  const { k, paint, above } = facade(david, 11, 10)
  let hem = 0,
    lettering = 0,
    shelves = 0
  k.box = (x, y, z, w, h, d, finish, tilt = 0) => {
    if (finish === '#536284') hem = z + (d * Math.cos(tilt) + h * Math.sin(tilt)) / 2
    if (finish !== '#83523b' || y > 0.4) return
    shelves++
    for (const dx of [-w / 2, w / 2]) {
      const gap = above(x + dx, y - h / 2, z)
      assert.ok(gap > 0.04 && gap < 0.09)
    }
  }
  k.sign = (_x, _y, z, _w, _h, text) => {
    if (text === 'DAVID') lettering = z
  }
  paint()
  assert.equal(shelves, 2)
  assert.ok(hem > 1 && lettering > hem)
})

test('John Lewis keeps both entrance thresholds and display cases above their respective pavements', () => {
  for (const [i, j, windows] of [
    [0, 32, 6],
    [28, 27, 3],
  ] as const) {
    const { k, paint, above } = facade(johnLewis, i, j)
    let doors = 0,
      steps = 0,
      displays = 0
    k.box = (x, y, z, w, h, d, finish) => {
      const door = finish === 'shopWindow:#f2ede3'
      const step = z === 0.408 && d === 0.818
      const display = finish === 'metal:#565858'
      if (!door && !step && !display) return
      if (door) doors++
      if (step) steps++
      if (display) displays++
      for (const dx of [-w / 2, 0, w / 2]) {
        const top = above(x + dx, y + h / 2, z + d / 2)
        if (door) assert.ok(top > 2.3 && top < 3)
        else {
          assert.ok(top < h)
          assert.ok(display ? top > 0.15 && top < 0.45 : top > 0.01 && top < 0.15)
        }
      }
    }
    paint()
    assert.deepEqual([doors, steps, displays], [1, 1, windows])
  }
})
