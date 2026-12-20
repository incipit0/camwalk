import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector2 } from 'three'
import { roomBands } from '../../client/roomBand'
import { windowUV } from '../../client/src/export/materials/interior'
import { rooms } from '../../client/src/three/materials'
import { photoSizes, roomExposures } from '../../client/src/three/textureURL'

test('the tallest shopfront rays keep their panorama texels through preview and full resolution', () => {
  // Tallest box of each finish across the core and regional districts.
  const tallest: Record<string, number> = {
    cafeWindow: 4.698,
    shopWindow: 3.862,
    phoneWindow: 3.091,
    restaurantWindow: 3.586,
    retailWindow: 5.78,
  }
  assert.deepEqual(new Set(Object.keys(roomBands)), new Set(rooms.values()))
  const uv = new Vector2()
  for (const [finish, file] of rooms) {
    const { left, top, width, height } = roomBands[file]
    const original = roomExposures[file] ? [2048, 1024] : photoSizes[file]
    assert.deepEqual([width, height + 2 * top], original, file)
    assert.equal(left, 0, file) // Every longitude including the horizontal seam.
    assert.equal(top % 64, 0, file)
    // The full vertical component of a unit viewing ray at the pane's
    // centre line is the worst case, including when standing over it.
    const edge = tallest[finish] / 2 + 1.36
    for (const x of [-6, 0, 6]) {
      for (const y of [-edge, 0, edge]) {
        windowUV(uv, x, y, 0.99)
        for (const w of roomExposures[file] ? [width] : [768, width]) {
          const h = (w * height) / width
          assert.ok(Number.isInteger(h), file)
          const v = 0.5 + (uv.y - 0.5) * ((0.5 * w) / h)
          const sourceY = v * h + (top * w) / width
          assert.ok(Math.abs(sourceY - uv.y * (w / 2)) < 1e-8, file)
          assert.ok(Math.min(v, 1 - v) * h >= (64 * w) / width, file)
        }
      }
    }
  }
})
