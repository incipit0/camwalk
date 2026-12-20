import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import corpus from '../../client/src/three/blocks/w148880379'
import wilkins from '../../client/src/three/blocks/w164708968'
import { buildingLevel } from '../../client/src/three/foundations'
import { disposeGroup, Kit } from '../../client/src/three/kit'
import { elevation, facade, survey } from './frontageSurvey'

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

test('The angled Wilkins return stops before staircase A in the city and on the flat export', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { face, at } = elevation(wilkins.id, 25, 24, 14)
  const { face: east, at: returnAt } = elevation(wilkins.id, 26, 25, 14)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    for (const side of [face, east]) k.at(side.x, 0, side.z, side.yaw, () => wilkins.facade(k, side))
    const model = k.finish()
    t.after(() => disposeGroup(model))
    model.updateMatrixWorld()
    const ray = new Raycaster(new Vector3(), new Vector3(-Math.sin(face.yaw), 0, -Math.cos(face.yaw)))
    // The lower course is below the landing on the old, stepped export.
    const heights = scope === 'district' ? [0.29, 0.39, 0.72, 1.008, 1.108] : [0.72, 1.008, 1.108]
    for (const y of heights) {
      // Left jamb, timber stile and both lower panels, from the outside.
      for (const [u, depth] of [
        [-1.18, 0.4645],
        [-0.9, 0.3635],
        [-0.7, 0.398],
        [0.7, 0.398],
      ]) {
        const [x, z] = at(u - face.w / 2, 1)
        ray.ray.origin.set(x, y, z)
        const hit = ray.intersectObject(model)[0]
        assert.ok(hit && Math.abs(1 - hit.distance - depth) < 0.001, [scope, u, y].join(' '))
      }
    }
    // The string course continues on the short return beyond the jamb.
    const [x, z] = returnAt(-0.72, 1)
    ray.ray.origin.set(x, 1.108, z)
    ray.ray.direction.set(-Math.sin(east.yaw), 0, -Math.cos(east.yaw))
    assert.ok(Math.abs(ray.intersectObject(model)[0].distance - 0.7105) < 0.001)
  }
})
