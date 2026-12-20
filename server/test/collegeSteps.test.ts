import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import corpus from '../../client/src/three/blocks/w148880379'
import wilkins from '../../client/src/three/blocks/w164708968'
import { buildingLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('Both Wilkins fronts meet the court with stepped doors and a low sill at staircase A', () => {
  const site = city.buildings.find((f) => f.id === wilkins.id)!
  const level = buildingLevel(wilkins.id)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    let treads = 0
    // Compare each leading edge with the rise at both corners and the
    // centre. The approach to A runs up to the doors themselves.
    for (const [start, end] of [
      [50, 46],
      [45, 43],
      [34, 30],
      [25, 24],
      [16, 14],
      [11, 9],
      [1, 57],
    ]) {
      const a = site.points[start],
        b = site.points[end]
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2
      const yaw = yawOf(a, b)
      const sill = scope === 'district' && start === 25
      k.box = (u, y, d, w, h, depth, colour) => {
        if (colour !== 'portland:#ac987d' || w < 2.5 || depth < 0.6) return
        treads++
        if (depth < 1 && !sill) return
        for (const dx of [-w / 2, 0, w / 2]) {
          const floor = scope === 'building' ? 0 : k.ground(u + dx, d + depth / 2) - level
          const rise = y + h / 2 - floor
          assert.ok(y - h / 2 < floor)
          assert.ok(sill ? rise > 0 && rise < 0.05 : rise > 0.08 && rise < 0.2)
        }
      }
      const face = { a, b, w: length(a, b), h: 14, x, z, yaw }
      k.at(x, 0, z, yaw, () => wilkins.facade(k, face))
    }
    assert.equal(treads, scope === 'district' ? 25 : 27)
  }
})

test('The four Corpus steps meet Trumpington Street and the recessed gate', () => {
  const k = new Kit()
  const level = buildingLevel(corpus.id)
  const yaw = -Math.atan2(66.01, 13.41)
  const tops: number[] = []
  k.box = (x, y, z, w, h, d, colour) => {
    if (w < 4.3 || w > 5 || d < 0.6 || h > 0.4 || !colour.startsWith('stone:')) return
    if (tops.length === 0) {
      const f = z + d / 2
      for (const u of [x - w / 2, x, x + w / 2]) {
        const a = 18.44 + (u + 0.139) * Math.cos(yaw) + f * Math.sin(yaw)
        const b = 123.6 - (u + 0.139) * Math.sin(yaw) + f * Math.cos(yaw)
        const pavement = walkHeight(a, b) - level
        const rise = y + h / 2 - pavement
        assert.ok(y - h / 2 < pavement && rise > 0.14 && rise < 0.2)
      }
    } else {
      assert.ok(Math.abs(y - h / 2 - tops.at(-1)!) < 0.001)
      assert.ok(h > 0.16 && h < 0.2)
    }
    tops.push(y + h / 2)
  }
  corpus.extra(k)
  assert.equal(tops.length, 4)
})
