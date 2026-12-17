import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import coop from '../../client/src/three/blocks/w134951136'
import marvins from '../../client/src/three/blocks/w134951127'
import upholsterer from '../../client/src/three/blocks/w134951135'
import vacant from '../../client/src/three/blocks/w134951132'
import rotana from '../../client/src/three/blocks/w135035482'
import grill from '../../client/src/three/blocks/w135033204'
import pair from '../../client/src/three/blocks/w135033205'
import pharmacy from '../../client/src/three/blocks/w135033202'
import { Kit } from '../../client/src/three/kit'
import { length, nearest, roadWidth, streetClear, yawOf } from '../../client/src/three/streetPlan'

const row = [coop, marvins, upholsterer, vacant, rotana, grill, pair, pharmacy]
const mill = region.roads.find((r) => r.id === 'w1530338643')!
function faces(shop: BuildingDetail) {
  const { points } = region.buildings.find((b) => b.id === shop.id)!
  return points.map((a, i) => {
    const b = points[(i + 1) % points.length]
    return {
      a,
      b,
      w: length(a, b),
      h: shop.eaves!,
      x: (a[0] + b[0]) / 2,
      z: (a[1] + b[1]) / 2,
      yaw: yawOf(a, b),
    }
  })
}

test('Mill Road 44A–56 face the opposite pavement, including the corner store with its longer side wall', () => {
  let previous = 0
  for (const shop of row) {
    const [x, z, tx, tz] = shop.view
    const edge =
      Math.sqrt(Math.min(...mill.points.slice(1).map((b, i) => nearest(x, z, mill.points[i], b)))) -
      roadWidth(mill) / 2
    assert.ok(streetClear(x, z, 0.52) && edge > 0.4 && edge < 1.85, shop.name)
    assert.ok(tx > previous, shop.name)
    previous = tx
    const signed: ReturnType<typeof faces> = []
    for (const face of faces(shop)) {
      const k = new Kit()
      k.sign = () => {
        if (!signed.includes(face)) signed.push(face)
      }
      assert.ok(shop.facade!(k, face), shop.name)
    }
    assert.equal(signed.length, 1, shop.name)
    const { a, b, x: cx, z: cz } = signed[0]
    assert.ok(Math.hypot(cx - tx, cz - tz) < 0.01, shop.name)
    assert.ok((x - cx) * (a[1] - b[1]) + (z - cz) * (b[0] - a[0]) > 0, shop.name)
  }
})

test('No. 48 retains only its number and keeps the freestanding post inside its setback', () => {
  const k = new Kit(),
    labels: string[] = []
  let post = false
  k.sign = (_x, _y, _z, _w, _h, text) => {
    labels.push(text)
  }
  k.box = (x, y, z, w, h, d) => {
    if (y - h / 2 > 0.05 || z < 0.8) return
    post = true
    // The main doors end at local x=0.40. The wall loops sit west of x=1.
    assert.ok(x - w / 2 > 0.4 && x + w / 2 < 1 && z + d / 2 < 1.7)
  }
  vacant.facade!(k, faces(vacant)[2])
  assert.deepEqual(labels, ['48'])
  assert.ok(post)
})

test('The two businesses at 54 share one gable with the café and outdoor seating on the east', () => {
  const k = new Kit(),
    signs = new Map<string, number>()
  let dx = 0,
    table = 0
  k.at = (x, _y, _z, _yaw, draw) => {
    dx += x
    draw()
    dx -= x
  }
  k.sign = (x, _y, _z, _w, _h, text) => {
    signs.set(text, dx + x)
  }
  k.cyl = (x, y, z, r) => {
    if (y > 1 || r < 0.28) return
    table = dx + x
    assert.ok(z + r < 1.2 && z - r > 0.3)
  }
  pair.facade!(k, faces(pair)[1])
  assert.ok(signs.get('Misù')! < 0 && signs.get('MR HO')! > 0)
  assert.ok(table < signs.get('Misù')!)
})
