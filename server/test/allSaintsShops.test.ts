import assert from 'node:assert/strict'
import { test } from 'node:test'
import { surveyHeight } from '../../client/src/geo/heights'
import { shopApproaches } from '../../client/src/geo/shopApproaches'
import row from '../../client/src/three/blocks/w965378226'
import { Kit } from '../../client/src/three/kit'
import { radius } from '../../client/src/three/motor'
import { elevation, facade } from './frontageSurvey'

const h = surveyHeight(row.id)!.eaves
const shops = shopApproaches.filter((shop) => shop.id === row.id)

test('Both faces of the All Saints’ Passage corner retain their individual shop targets', () => {
  const first = shops.find((s) => s.node === 'n1248007975')!
  assert.equal(row.name, first.name)
  assert.deepEqual(row.aliases, first.aliases)
  assert.deepEqual(row.view, [...first.pos, ...first.view, 1.68])
  assert.equal(shops.length, 6)
  const targets = new Set<string>()
  for (const i of [1, 2]) {
    const { face } = elevation(row.id, i, i + 1, h)
    const c = Math.cos(face.yaw),
      s = Math.sin(face.yaw)
    const k = new Kit()
    const panes: number[] = [],
      fascias: [number, number][] = []
    k.sign = () => {}
    k.box = (x, y, z, w, height, d, material) => {
      assert(w > 0 && height > 0 && d > 0)
      if (y - height / 2 < 2.1) assert(z + d / 2 < radius)
      if (w > 3.5 && height > 0.4 && height < 0.45) fascias.push([x - w / 2, x + w / 2])
      if (!material.startsWith('plateGlass:')) return
      panes.push(x)
    }
    assert.ok(row.facade(k, face))
    assert.equal(panes.length, i === 1 ? 4 : 2)
    assert.equal(fascias.length, panes.length)
    for (const [a, b] of fascias) assert.equal(panes.filter((x) => x > a && x < b).length, 1)
    for (const shop of shops) {
      const dx = shop.view[0] - face.a[0],
        dz = shop.view[1] - face.a[1]
      if (Math.abs(dx * s + dz * c) > 0.015) continue
      // The pin points to the display or its adjacent door, on this street.
      const along = dx * c - dz * s
      const index = fascias.findIndex(([a, b]) => a < along && b > along)
      assert.ok(index >= 0)
      fascias.splice(index, 1)
      assert.ok((shop.pos[0] - face.x) * s + (shop.pos[1] - face.z) * c > 2.5)
      targets.add(shop.name)
    }
    assert.equal(fascias.length, 0)
  }
  assert.equal(targets.size, 6)
  for (const i of [0, 3, 4, 5]) {
    assert.equal(row.facade(new Kit(), elevation(row.id, i, (i + 1) % 6, h).face), false)
  }
})

test('Six thresholds clear the paving at both jambs, with flat bases on the standalone model', () => {
  for (const scope of ['district', 'building'] as const) {
    const levels: number[] = []
    for (const i of [1, 2]) {
      const { k, paint, above, height } = facade(row, i, i + 1, scope, h)
      k.box = (x, y, z, w, ht, d, material) => {
        if (material !== 'portland:#a1998d' || y < 0) return
        levels.push(height(y - ht / 2))
        for (const offset of [-w / 2, 0, w / 2]) {
          const lip = above(x + offset, y + ht / 2, z + d / 2)
          if (scope === 'district') assert.ok(lip > 0.03 && lip < 0.17)
          else assert.ok(Math.abs(lip - 0.1) < 1e-6)
        }
      }
      paint()
    }
    assert.equal(levels.length, 6)
    if (scope === 'district') assert.ok(Math.max(...levels) - Math.min(...levels) > 0.25)
    else assert.deepEqual(levels, Array(6).fill(0))
  }
})
