import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pembrokeWalls } from '../../client/src/three/PembrokePhoto'
import { pembrokeCrop, pembrokeSourceHeight, pembrokeSourceWidth } from '../../client/src/three/pembrokeCrop'

test('The Pembroke crop retains every wall and gable sample at full resolution', () => {
  const full = pembrokeWalls(false)
  const cropped = pembrokeWalls(true)
  assert.deepEqual(cropped.index?.array, full.index?.array)
  assert.deepEqual(cropped.attributes.position.array, full.attributes.position.array)
  assert.deepEqual(cropped.attributes.normal.array, full.attributes.normal.array)
  const { left, top, width, height } = pembrokeCrop
  const raw = full.attributes.uv
  const uv = cropped.attributes.uv
  assert.equal(uv.count, raw.count)
  assert.equal(uv.count, cropped.attributes.position.count)
  for (let i = 0; i < uv.count; i++) {
    const x = uv.getX(i) * width
    const y = (1 - uv.getY(i)) * height
    assert.ok(Math.min(x, width - x, y, height - y) >= 128, 'Keep the mip gutter at vertex ' + i)
    assert.ok(Math.abs(left + x - raw.getX(i) * pembrokeSourceWidth) < 0.001)
    assert.ok(Math.abs(top + y - (1 - raw.getY(i)) * pembrokeSourceHeight) < 0.001)
  }
  full.dispose()
  cropped.dispose()
})
