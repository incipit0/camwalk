import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { xuStoneGeometry } from '../../client/src/three/XuStone'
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

test('The original photograph is present and still matches the traced pixel coordinates', () => {
  const photo = readFileSync(new URL('../../client/public/xu-zhimo/stone.jpg', import.meta.url))
  assert.equal(
    createHash('sha256').update(photo).digest('hex'),
    'c1cd066af2caa7f48e1030142aa5ff7853d661b9aa95e4621bdce4ccb23a0573'
  )
})
