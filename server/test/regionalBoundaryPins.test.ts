import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { publicApproach, walkingRoute } from '../../client/src/geo/walkingRoute'
import { emmanuelRails } from '../../client/src/three/regional/emmanuelBoundary'
import { fitzBoundary } from '../../client/src/three/regional/fitzBoundary'
import { length, streetClear } from '../../client/src/three/streetPlan'

test('Pins on railings at Emmanuel and the Fitzwilliam face the public footway', () => {
  for (const span of [...emmanuelRails, ...fitzBoundary]) {
    const [x, z] = span.centre
    const dx = Math.sin(span.yaw),
      dz = Math.cos(span.yaw)
    for (const side of [-1, 1]) {
      const offset = side * (length(span.points[0], span.points[1]) / 2 + 0.3)
      const pin: Vec2 = [x + dx * offset, z + dz * offset]
      assert.ok(!streetClear(...pin, 0.36))
      const q = publicApproach(pin)
      assert.ok(streetClear(...q, 0.42), span.id)
      assert.ok((q[0] - x) * dx + (q[1] - z) * dz > 0.8, span.id)
      const clear: Vec2 = [x + dx * side * 1.5, z + dz * side * 1.5]
      if (streetClear(...clear, 0.36)) assert.deepEqual(publicApproach(clear), clear)
    }
  }
})

test('A blocked pin and a walk to it agree across the museum and college fences', () => {
  for (const [src, pin] of [
    [[414.4, 50.6], emmanuelRails[5].centre],
    [
      [164.08, 400.99],
      [182.89, 434.54],
    ],
  ] as [Vec2, Vec2][]) {
    const q = publicApproach(pin)
    const end = walkingRoute(src, pin).at(-1)
    assert.ok(end && length(end, q) < 1.5)
  }
  for (const p of [
    [414.4, 50.6],
    [134.21, 379.02],
    [157.7, 406.06],
    [216.95, 472.94],
  ] as Vec2[])
    assert.deepEqual(publicApproach(p), p)
})
