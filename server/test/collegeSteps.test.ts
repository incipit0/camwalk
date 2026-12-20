import assert from 'node:assert/strict'
import { test } from 'node:test'
import corpus from '../../client/src/three/blocks/w148880379'
import wilkins from '../../client/src/three/blocks/w164708968'
import { buildingLevel } from '../../client/src/three/foundations'
import { facade, survey } from './frontageSurvey'

test('Both Wilkins fronts meet the court with stepped doors and a low sill at staircase A', () => {
  for (const scope of ['district', 'building'] as const) {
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
      const { k, above, paint } = facade(wilkins, start, end, scope, 14)
      const sill = scope === 'district' && start === 25
      k.box = (u, y, d, w, h, depth, colour) => {
        if (colour !== 'portland:#ac987d' || w < 2.5 || depth < 0.6) return
        treads++
        if (depth < 1 && !sill) return
        for (const dx of [-w / 2, 0, w / 2]) {
          const rise = above(u + dx, y + h / 2, d + depth / 2)
          assert.ok(rise < h)
          assert.ok(sill ? rise > 0 && rise < 0.05 : rise > 0.08 && rise < 0.2)
        }
      }
      paint()
    }
    assert.equal(treads, scope === 'district' ? 25 : 27)
  }
})

test('Corpus has four steps on Trumpington Street and three on the flat building export', () => {
  for (const scope of ['district', 'building'] as const) {
    const { k, above, height } = survey(buildingLevel(corpus.id), scope)
    const street = scope === 'district'
    const tops: number[] = []
    k.box = (x, y, z, w, h, d, colour) => {
      if (w < 4.3 || w > 5 || d < 0.6 || h > 0.4 || !colour.startsWith('stone:')) return
      if (tops.length === 0) {
        for (const u of [x - w / 2, x, x + w / 2]) {
          const rise = above(u, y + h / 2, z + d / 2)
          if (street) assert.ok(rise < h && rise > 0.14 && rise < 0.2)
          else assert.ok(Math.abs(rise - 0.13) < 0.001 && Math.abs(rise - h) < 0.001)
        }
      } else {
        assert.ok(Math.abs(height(y - h / 2) - tops.at(-1)!) < 0.001)
        assert.ok(street ? h > 0.16 && h < 0.2 : Math.abs(h - 0.13) < 0.001)
      }
      tops.push(height(y + h / 2))
    }
    corpus.extra(k)
    assert.equal(tops.length, street ? 4 : 3)
  }
})
