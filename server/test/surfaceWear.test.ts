import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { makeShelter, shelter } from '../../client/src/three/surfaceWear'

type Edge = [Vec2, Vec2, number, number]

test('Sheltered edges match overlapping half-pixel stamps, including endpoints and clipped rows', (t) => {
  const n = 2048,
    pixels = n / 840
  const edges: Edge[] = [
    [[12, 6], [12, 6], 0.12, 173],
    [[-20, 6], [-19.94, 6.08], 1.06, 242],
    [[-14, -17.8], [31, -17.8], 0.72, 138],
    [[-3, 10], [-3, -20], 0.95, 174],
    [[-12.5, -8.7], [42.7, 35.6], 2.85, 95],
    [[42.7, 35.6], [-12.5, -8.7], 1.06, 242],
    [[-380, 56.9], [-256, 57.001], 0.67, 189],
    [[-460, -434], [-420, -456], 1.06, 242],
    [[408, 342], [349, 398], 2.85, 95],
    [[-450.1, 62], [-450.1, 62], 1.1, 173],
    [[400, -23], [395, 47], 0.95, 174],
  ]
  // Reference implementation stamps every sample, including those that
  // overlap earlier samples of the same line.
  const expected = new Uint8Array(n * n)
  for (const [[x, z], [u, v], radius, weight] of edges) {
    const dx = (u - x) * pixels,
      dz = (v - z) * pixels
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) * 2))
    const r = Math.max(1.32, radius * pixels)
    const scale = 1 / (r * r)
    for (let i = 0; i <= steps; i++) {
      const a = (x + 450) * pixels - 0.5 + (dx * i) / steps
      const b = (z + 450) * pixels - 0.5 + (dz * i) / steps
      for (let j = Math.max(0, Math.ceil(b - r)); j < n && j <= b + r; j++)
        for (let h = Math.max(0, Math.ceil(a - r)); h < n && h <= a + r; h++) {
          const d2 = ((a - h) ** 2 + (b - j) ** 2) * scale
          const k = j * n + h
          if (d2 < 1) expected[k] = Math.max(expected[k], weight * (1 - d2) ** 3)
        }
    }
  }
  t.after(() => {
    shelter.value?.dispose()
    shelter.value = null
  })
  makeShelter((line) => {
    for (const edge of edges) line(...edge)
  })
  const image = shelter.value!.image
  assert.deepEqual([image.width, image.height], [n, n])
  assert.deepEqual(image.data, expected)
  makeShelter(() => assert.fail('Repainted the cached shelter map'))
})
