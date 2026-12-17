import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toneWindow } from '../../client/windowTone'

test('Window backdrops bake linear exposure once and keep top-down RGB scanlines', () => {
  // Two uncompressed RGBE rows. Red at 1 and green at 1/4 above blue at
  // 8 and a near-black grey at 1/512. Read from a slice of a larger buffer.
  const input = Buffer.concat([
    Buffer.from('pad#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 2 +X 2\n'),
    Buffer.from([255, 0, 0, 128, 0, 255, 0, 126, 0, 0, 255, 131, 255, 255, 255, 119]),
  ]).subarray(3)
  const room = toneWindow(input, 0.84)
  assert.deepEqual([room.width, room.height], [2, 2])
  assert.deepEqual(room.data, Buffer.from([189, 0, 0, 0, 125, 0, 0, 0, 242, 7, 7, 7]))
  assert.deepEqual(toneWindow(input, 3.12).data, Buffer.from([230, 0, 0, 0, 185, 0, 0, 0, 251, 21, 21, 21]))
  assert.throws(() => toneWindow(input.subarray(0, -4), 0.84), /Incomplete/)
})
