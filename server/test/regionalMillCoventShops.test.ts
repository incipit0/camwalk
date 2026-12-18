import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { BuildingDetail, Elevation } from '../../client/src/three/blocks/types'
import nipIn from '../../client/src/three/blocks/w135037195'
import mill from '../../client/src/three/blocks/w135037205'
import no34 from '../../client/src/three/blocks/w135037198'
import zis from '../../client/src/three/blocks/w135037197'
import penguin from '../../client/src/three/blocks/w135037194'
import vanderlyle from '../../client/src/three/blocks/w135037190'
import blends from '../../client/src/three/blocks/w135037223'
import { Kit } from '../../client/src/three/kit'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'

const shops = [nipIn, mill, no34, zis, penguin, vanderlyle, blends]
const site = (shop: BuildingDetail) => region.buildings.find((b) => b.id === shop.id)!
function elevation(shop: BuildingDetail, index: number): Elevation {
  const { points } = site(shop),
    a = points[index],
    b = points[(index + 1) % points.length]
  return { a, b, w: length(a, b), h: shop.eaves!, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: yawOf(a, b) }
}

test('Mill Road 30–42 face the opposite footway and only 5 Blends wraps onto Covent Garden', () => {
  for (const shop of shops) {
    const [x, z, tx, tz] = shop.view
    assert.ok(streetClear(x, z, 0.56), shop.name)
    const frontage = shop === mill ? 2 : shop === no34 ? 4 : 1
    for (const i of site(shop).points.keys()) {
      const face = elevation(shop, i)
      const k = new Kit(),
        signs: string[] = []
      k.sign = (_x, _y, _z, _w, _h, text) => {
        signs.push(text)
      }
      assert.ok(shop.facade!(k, face))
      if (i === frontage) {
        assert.ok(Math.hypot(tx - face.x, tz - face.z) < 0.001, shop.name)
        assert.ok((x - tx) * (face.a[1] - face.b[1]) + (z - tz) * (face.b[0] - face.a[0]) > 0, shop.name)
        assert.ok(signs.length, shop.name)
        if (shop === no34) assert.deepEqual(signs, ['34A'])
        if (shop === vanderlyle) assert.deepEqual(signs, ['BARNEYS'])
      } else if (shop === blends && i === 0) {
        assert.ok(signs.includes('COVENT GARDEN') && signs.includes('5 BLENDS COFFEE HOUSE'))
      } else assert.deepEqual(signs, [], shop.name + ' edge ' + i)
    }
  }
})

test('Roofs step up from No.30 to the matching gables at 32–34, then down behind the short return', () => {
  function roof(shop: BuildingDetail) {
    const vertices = new Map<string, number>()
    const gables: Map<string, number>[] = []
    const k = new Kit()
    k.tri = (a, b, c, tint) => {
      if (!tint.startsWith('slate:') && tint !== shop.wall) return
      const face = tint === shop.wall ? new Map<string, number>() : vertices
      for (const [x, y, z] of [a, b, c]) {
        const point = [x, z].join(',')
        if (face.has(point)) assert.equal(face.get(point), y, shop.name)
        face.set(point, y)
      }
      if (tint === shop.wall) gables.push(face)
    }
    shop.extra!(k, site(shop), shop.eaves!)
    assert.equal(vertices.size, 6, shop.name)
    return { vertices, gables }
  }
  const ranges = shops.map(roof)
  const joins = ranges
    .slice(1)
    .map(({ vertices }, i) => [...vertices].filter(([point, y]) => ranges[i].vertices.get(point) === y).length)
  assert.deepEqual(joins, [0, 3, 0, 3, 0, 0])

  // At 30/32 all three points coincide in plan. The higher building
  // must close the exposed west rake right up to its own ridge.
  const [low, high, adjoining] = ranges
  const rake = new Map([...high.vertices].filter(([point]) => low.vertices.has(point)))
  assert.equal(rake.size, 3)
  assert.equal(rake.get(elevation(mill, 2).b.join(',')), mill.eaves)
  const heights = (roof: Map<string, number>, points = rake.keys()) =>
    [...points].map((p) => roof.get(p)!).sort((a, b) => a - b)
  assert.equal(nipIn.eaves, 6.4)
  assert.deepEqual(heights(low.vertices), [6.4, 6.4, 8.83])
  assert.deepEqual(heights(high.vertices), [7.7, 7.7, 10.13])
  assert.deepEqual(high.gables, [rake])
  assert.equal(no34.eaves, mill.eaves)
  for (const { vertices } of [high, adjoining]) {
    assert.deepEqual(heights(vertices, vertices.keys()), [7.7, 7.7, 7.7, 7.7, 10.13, 10.13])
  }

  const step = elevation(no34, 3)
  assert.ok(step.w > 1 && step.w < 1.2)
  assert.deepEqual(step.a, elevation(zis, 1).b)
  assert.ok(zis.eaves! < no34.eaves!)
})

test('The two café tables and their chairs stay within the window bays, away from doors and the shelter', () => {
  for (const shop of [mill, no34]) {
    const k = new Kit()
    k.sign = () => {}
    let centre = 0,
      width = 0
    const seats: { x: number; z: number; r: number }[] = []
    // Seats and panes share the retail bay origin, shifted by the flat door.
    k.box = (x, _y, _z, w, _h, _d, tint) => {
      if (tint.startsWith('cafeWindow:') && w > 2) {
        centre = x
        width = w
      }
    }
    k.at = (x, _y, z, _yaw, draw) => {
      if (z > 0.6) seats.push({ x, z, r: 0.286 })
      draw()
    }
    k.cyl = (x, _y, z, r) => {
      if (r > 0.25) seats.push({ x, z, r })
    }
    shop.facade!(k, elevation(shop, shop === mill ? 2 : 4))
    assert.equal(seats.length, 3)
    for (const { x, z, r } of seats) {
      assert.ok(Math.abs(x - centre) + r < width / 2)
      assert.ok(z - r > 0.25 && z + r < 1.05)
    }
  }
})
