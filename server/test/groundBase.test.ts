import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cityBounds } from '@camwalk/shared'
import { city } from '../../client/src/geo'
import { groundBase } from '../../client/src/three/groundBase'

test('Grass and stone infills cover their bounds with short upward faces below the roads', () => {
  const { west, east, north, south } = cityBounds
  const [[x, z], [u, v]] = city.bounds
  const layers = new Map([
    ['grass', { left: west - 410, right: east + 410, top: north - 410, bottom: south + 410, y: -0.1, area: 0 }],
    ['pavement', { left: x, right: u, top: z, bottom: v, y: -0.085, area: 0 }],
  ])
  groundBase({
    tri(a, b, c, finish, uv) {
      const layer = layers.get(finish.split(':')[0])
      assert.ok(layer, finish)
      assert.equal(uv, undefined, 'Project UVs in world metres across cell edges')
      for (const [x, y, z] of [a, b, c]) {
        assert.equal(y, layer.y)
        assert.ok(x >= layer.left && x <= layer.right && z >= layer.top && z <= layer.bottom)
      }
      // Large faces can obscure the pavement in oblique views along Mill Road.
      for (const i of [0, 2]) assert.ok(Math.max(a[i], b[i], c[i]) - Math.min(a[i], b[i], c[i]) <= 192 + 1e-9)
      const area = ((b[2] - a[2]) * (c[0] - a[0]) - (c[2] - a[2]) * (b[0] - a[0])) / 2
      assert.ok(area > 0)
      layer.area += area
    },
  })
  for (const [name, { left, right, top, bottom, area }] of layers)
    assert.ok(Math.abs(area - (right - left) * (bottom - top)) < 1e-6, name)
})
