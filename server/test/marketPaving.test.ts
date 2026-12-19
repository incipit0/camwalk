import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city, type Vec2 } from '../../client/src/geo'
import { marketPaving } from '../../client/src/three/MarketPaving'
import { marketRoofs } from '../../client/src/three/streetPlan'

function area(ring: Vec2[]) {
  return (
    Math.abs(
      ring.reduce((sum, [x, z], i) => {
        const [u, v] = ring[(i + 1) % ring.length]
        return sum + x * v - z * u
      }, 0)
    ) / 2
  )
}

test('Market Square paving continues under the pitches with flush inlaid gullies and an open north lightwell', () => {
  const square = city.plazas.find(({ id }) => id === 'r8117433')!
  let paved = 0,
    grates = 0
  const heights = new Map<string, number>()
  const { apron, lip } = marketPaving(
    {
      tri(a, b, c, material, uv) {
        assert.ok(uv && uv.length === 3 && uv.flat().every(Number.isFinite))
        const cross = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
        assert.ok(cross > 0, 'inverted or collapsed paving')
        paved += cross / 2
        for (const [x, y, z] of [a, b, c]) {
          const key = x.toFixed(5) + ',' + z.toFixed(5)
          assert.equal(heights.get(key) ?? y, y, 'step at a shared edge')
          heights.set(key, y)
          assert.ok(y <= 0 && y > -0.03, 'stay at foot level')
          if (material.startsWith('grate:')) {
            assert.ok(y < -0.01)
            grates++
          }
        }
      },
    },
    square
  )
  const [opening, field] = apron.holes
  assert.ok(grates > 0)
  assert.equal(apron.holes.length, 2)
  assert.equal(square.holes!.length, marketRoofs.length + 1)
  assert.ok(opening.every(([, z]) => z < -180))
  for (const [x, z] of field) assert.equal(heights.get(x.toFixed(5) + ',' + z.toFixed(5)), lip)
  assert.ok(Math.abs(paved - area(field)) < 1e-6)
})
