import assert from 'node:assert/strict'
import { test } from 'node:test'
import old from '../../client/src/three/blocks/w148215563'
import library from '../../client/src/three/blocks/w148215564'
import walnut from '../../client/src/three/blocks/w148215565'
import { facade, elevation } from './frontageSurvey'

test('The Old Court gate meets the rising lane and preserves the Silver Street elevation', () => {
  for (const scope of ['district', 'building'] as const) {
    const { k, above, paint } = facade(old, 49, 46, scope, 9.1)
    let steps = 0,
      peaks = 0
    k.box = (x, y, z, w, h, d) => {
      if (d !== 0.393) return
      steps++
      for (const u of [x - w / 2, x, x + w / 2]) {
        const lip = above(u, y + h / 2, z + d / 2)
        assert.ok(lip > 0.032 && lip < 0.096, String(lip))
        assert.ok(above(u, y - h / 2, z + d / 2) < 0)
      }
    }
    k.cyl = (_x, y, _z, _top, _bottom, h) => {
      if (h < 8) return
      peaks++
      assert.ok(y + h / 2 > 17.5 && y + h / 2 < 18.1)
    }
    paint()
    assert.equal(steps, 1)
    assert.equal(peaks, 4)
    assert.equal(old.facade(k, elevation(old.id, 57, 56).face), false)
  }
})

test('The south-east stair clears the Silver Street photograph and its last dormer', () => {
  const lane = elevation(old.id, 56, 55)
  const { b, yaw, w } = elevation(old.id, 57, 56).face
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  // Outermost dormer centre and roof half-width in QueensPhoto.
  const inset = w * (1 - 6.526 / 7) - 0.748
  const { k, paint } = facade(old, 56, 55, 'district', 9.1)
  let found = false
  k.box = (x, _y, z, width, height, depth) => {
    if (height < 12) return
    found = true
    for (const u of [x - width / 2, x + width / 2])
      for (const v of [z - depth / 2, z + depth / 2]) {
        const [px, pz] = lane.at(u, v)
        const dx = px - b[0],
          dz = pz - b[1]
        assert.ok(dx * s + dz * c < 0)
        assert.ok(dx * c - dz * s > -inset)
      }
  }
  paint()
  assert.ok(found)
})

test('The library stair and parapet face the lane, and the three measured stacks stay on the east range', () => {
  const end = facade(library, 9, 8, 'district', 8.58)
  const stair = facade(library, 7, 6, 'district', 8.58)
  end.paint()
  stair.paint()
  const { k, above, paint } = facade(walnut, 5, 4, 'district', walnut.eaves)
  const flues: number[] = []
  k.box = (x, y, z, w, h, d) => {
    if (h < 12) return
    flues.push(x)
    for (const u of [x - w / 2, x + w / 2]) assert.ok(above(u, y - h / 2, z + d / 2) < 0)
  }
  paint()
  assert.equal(flues.length, 3)
  assert.ok(flues[0] < -11 && flues[1] < -3 && flues[2] > 2)
  assert.equal(walnut.facade(k, elevation(walnut.id, 3, 0).face), false)
})
