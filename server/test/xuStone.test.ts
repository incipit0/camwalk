import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { xuStoneGeometry } from '../../client/src/three/XuStone'
import { carveMarble, xuAtlas } from '../../client/src/three/xuMarble'
import { xuZhimo } from '../../client/src/geo/xuZhimo'

test('The inscribed face points towards the landing and fits the memorial collider', () => {
  const stone = xuStoneGeometry()
  const { min, max } = stone.boundingBox!
  assert.ok(min.y <= 0 && Math.abs(max.y - xuZhimo.height) < 0.05)
  assert.ok(Math.abs(max.x - min.x - xuZhimo.width) < 0.06)
  assert.ok(Math.abs(max.z - min.z - xuZhimo.depth) < 0.06)
  const { yaw, view, pos } = xuZhimo
  const dx = pos[0] - view[0],
    dz = pos[1] - view[1]
  const front = dx * Math.sin(yaw) + dz * Math.cos(yaw)
  assert.ok(front / Math.hypot(dx, dz) > 0.95)
  assert.ok(stone.getAttribute('normal').getZ(0) > 0.8)
  assert.ok(stone.getAttribute('uv').array.every((v) => v >= 0 && v <= 1))
  stone.dispose()
})

test('The atlas preserves the marble and outlines narrow chisel cuts on all five lines', () => {
  const { width, height, left, top } = xuAtlas
  const pixels = new Uint8ClampedArray(4 * width * height).fill(236)
  const at = (x: number, y: number) => 4 * ((y - top) * width + (x - left))
  // The first pixel of each baseline and two neighbouring grains.
  const strokes = [
    [1150, 842],
    [1151, 1007],
    [907, 1383],
    [893, 1564],
    [805, 1747],
  ]
  for (const [x, y] of strokes) pixels.fill(120, at(x, y), at(x, y) + 3)
  carveMarble(pixels)
  for (const [x, y] of strokes) {
    const i = at(x, y)
    assert.ok(pixels[i] < 12)
    assert.ok(pixels[i + 4] > pixels[i] && pixels[i + 4] < 80)
    assert.equal(pixels[i + 8], 236)
    assert.equal(pixels[i + 3], 236)
  }
  assert.equal(pixels[0], 236)
  assert.equal(pixels.at(-1), 236)
})

test('The original photograph is present and still matches the traced pixel coordinates', () => {
  const photo = readFileSync(new URL('../../client/public/xu-zhimo/stone.jpg', import.meta.url))
  assert.equal(
    createHash('sha256').update(photo).digest('hex'),
    'c1cd066af2caa7f48e1030142aa5ff7853d661b9aa95e4621bdce4ccb23a0573'
  )
})
