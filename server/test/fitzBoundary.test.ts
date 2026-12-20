import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { fitzBoundary } from '../../client/src/three/regional/fitzBoundary'
import { streetClear } from '../../client/src/three/streetPlan'

test('Fitzwilliam Museum keeps its central gate and courtyard path open across the boundary', () => {
  const paths: [Vec2, Vec2][] = [
    [
      [164.08, 400.99],
      [155.07, 408.1],
    ],
    [
      [224.56, 466.38],
      [203.35, 484.85],
    ],
    [
      [135.91, 377.57],
      [132.5, 380.46],
    ],
  ]
  for (const [[x, z], [u, v]] of paths) {
    for (let i = 0; i <= 40; i++)
      assert.ok(streetClear(x + ((u - x) * i) / 40, z + ((v - z) * i) / 40, 0.41), [x, z, i].join(', '))
  }
  assert.ok(!streetClear(182.89, 434.54), 'Garden gate is private')
  for (const { centre, id } of fitzBoundary) assert.ok(!streetClear(...centre, 0.01), id)
})

test('The west flagstones meet the museum gates without covering the carriageway', () => {
  for (const [x, z] of [
    [134.21, 379.02],
    [157.7, 406.06],
    [182.89, 434.54],
    [216.95, 472.94],
    [220.93, 477.38],
  ]) {
    for (let i = 0.09; i <= 2.5; i += 0.05) {
      assert.ok(pavementLift(x + 0.751 * i, z - 0.66 * i) > 0.001, [x, z, i].join(', '))
    }
  }
  assert.equal(pavementLift(164.08, 400.99), 0)
  assert.equal(pavementLift(224.56, 466.38), 0)
})

test('The stone crossings meet the kerb and flags across the museum runnel', () => {
  for (const [x, z] of [
    [136.55, 376.09],
    [161.17, 403.3],
    [221.75, 468.8],
  ]) {
    const lift = (t: number, d: number) => pavementLift(x + 0.67 * t - 0.74 * d, z + 0.74 * t + 0.67 * d)
    for (const t of [-0.8, 0, 0.8])
      for (let i = -4; i <= 24; i++) {
        const h = lift(t, i * 0.025)
        assert.ok(h > 0.041 && h < 0.047, [x, z, t, i, h].join(', '))
      }
    assert.equal(lift(2.5, 0.2), 0, 'open channel alongside the crossing')
  }
})
