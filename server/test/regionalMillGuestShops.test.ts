import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import spice from '../../client/src/three/blocks/w135037203'
import salon from '../../client/src/three/blocks/w135037191'
import noshe from '../../client/src/three/blocks/w135037192'
import kanZaman from '../../client/src/three/blocks/w135037214'
import noodles from '../../client/src/three/blocks/w135037208'
import cycles from '../../client/src/three/blocks/w135037226'
import brothers from '../../client/src/three/blocks/w135037216'
import { Kit } from '../../client/src/three/kit'
import { length, nearest, roadWidth, streetClear, yawOf } from '../../client/src/three/streetPlan'

const row = [spice, salon, noshe, kanZaman, noodles, cycles, brothers]
const building = (id: string) => region.buildings.find((b) => b.id === id)!
const mill = region.roads.find((r) => r.id === 'w1530338643')!
const guest = region.roads.find((r) => r.id === 'w3987083')!

test('Mill Road 14–28 share front eaves, ridge and back eaves across each party wall', () => {
  let previous = new Set<string>()
  for (const shop of row) {
    const vertices = new Set<string>()
    const k = new Kit()
    k.tri = (a, b, c, finish) => {
      if (!finish.startsWith('slate:')) return
      for (const p of [a, b, c]) vertices.add(p.join(','))
    }
    shop.extra!(k, building(shop.id), shop.eaves!)
    assert.equal(vertices.size, 6, shop.name)
    if (previous.size) assert.equal([...vertices].filter((v) => previous.has(v)).length, 3, shop.name)
    previous = vertices
  }
})

test('Each Mill Road shop has a single signed face opposite a clear pavement viewpoint', () => {
  for (const shop of row) {
    const [x, z, targetX, targetZ] = shop.view
    const edge = (street: typeof mill) =>
      Math.sqrt(Math.min(...street.points.slice(1).map((b, i) => nearest(x, z, street.points[i], b)))) -
      roadWidth(street) / 2
    assert.ok(streetClear(x, z), shop.name)
    assert.ok(edge(mill) > 0.33 && edge(mill) < 1.88 && edge(guest) > 0.33, shop.name)
    const { points } = building(shop.id)
    let signed = 0
    for (const [i, a] of points.entries()) {
      const b = points[(i + 1) % points.length]
      const k = new Kit(),
        signs: string[] = []
      k.sign = (_x, _y, _z, _w, _h, text) => {
        signs.push(text)
      }
      const face = {
        a,
        b,
        w: length(a, b),
        h: shop.eaves!,
        x: (a[0] + b[0]) / 2,
        z: (a[1] + b[1]) / 2,
        yaw: yawOf(a, b),
      }
      assert.ok(shop.facade!(k, face), shop.name)
      if (!signs.length) continue
      signed++
      assert.ok(
        signs.some((s) => s.toLowerCase() === shop.name.toLowerCase()),
        shop.name
      )
      assert.ok(Math.hypot(face.x - targetX, face.z - targetZ) < 0.01, shop.name)
      assert.ok((x - face.x) * (a[1] - b[1]) + (z - face.z) * (b[0] - a[0]) > 0, shop.name)
    }
    assert.equal(signed, 1, shop.name)
  }
})

test('The blue tables and chairs sit against the glazing, clear of both entrances at 20–22', () => {
  const { points } = building(kanZaman.id)
  const [, , x, z] = kanZaman.view
  const i = points.findIndex((p, j) => nearest(x, z, p, points[(j + 1) % points.length]) < 0.0001)
  const a = points[i],
    b = points[(i + 1) % points.length]
  const k = new Kit()
  const furniture: { x: number; z: number; radius: number }[] = []
  let pane = 0,
    width = 0
  k.sign = () => {}
  // All seating and glazing are local to the same retail opening. Account
  // for each chair's diagonal as it turns slightly towards its table.
  k.box = (x, _y, _z, w, _h, _d, finish) => {
    if (finish.startsWith('plateGlass:')) {
      pane = x
      width = w
    }
  }
  k.cyl = (x, _y, z, r) => {
    if (r > 0.25) furniture.push({ x, z, radius: r })
  }
  k.at = (x, _y, z, _yaw, paint) => {
    if (z > 0.5) furniture.push({ x, z, radius: 0.3 })
    paint()
  }
  kanZaman.facade!(k, { a, b, w: length(a, b), h: kanZaman.eaves!, x, z, yaw: yawOf(a, b) })
  assert.equal(furniture.length, 6)
  for (const item of furniture) {
    assert.ok(item.z + item.radius < 1.5 && item.z - item.radius > 0.25)
    assert.ok(Math.abs(item.x - pane) + item.radius < width / 2)
  }
})
