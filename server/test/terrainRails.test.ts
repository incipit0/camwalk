import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { rails } from '../../client/src/three/causeway'
import { disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { fenceRails } from '../../client/src/three/terrainRails'
import { hostelCauseway } from '../../client/src/three/WestPaving'

test('The Avenue and Garret Hostel Lane rails meet the uprights through changes of grade', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const k = new Kit()
  const [a, b] = city.walls.find((f) => f.id === 'w779691090')!.points
  terrain(k, () => {
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      fenceRails(k, a, b, 1.48, '#333333', '#999999')
    })
    hostelCauseway(k)
  })
  const model = k.finish()
  t.after(() => disposeGroup(model))
  model.updateMatrixWorld()
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  function check(start: Vec2, end: Vec2, spacing: number, levels: number[]) {
    const count = Math.ceil(length(start, end) / spacing)
    for (let i = 1; i < count; i++) {
      const x = start[0] + ((end[0] - start[0]) * i) / count,
        z = start[1] + ((end[1] - start[1]) * i) / count
      const ground = terrainHeight(x, z)
      ray.ray.origin.set(x, ground - ray.ray.direction.y * 2, z)
      const hits = ray.intersectObject(model)
      for (const h of levels)
        assert.ok(
          hits.some(({ point }) => Math.abs(point.y - ground - h) < 0.006),
          'Rail at ' + [x, h, z]
        )
    }
  }
  check(a, b, 0.42, [0.23, 1.52])
  for (const [p, q] of rails) {
    check(p, q, 2.23, [0.576, 1.062])
    // Rays through the real end posts meet both the coping and the finials.
    // The walkway must open again a step beyond each post.
    for (const [start, end] of [
      [p, q],
      [q, p],
    ]) {
      const [x, z] = start
      const h = terrainHeight(x, z)
      // Sample just inside the end face so Float32 rounding of a shared
      // triangle edge cannot move a ray off the coping.
      const lengthMetres = length(start, end)
      const inset = 0.012 / lengthMetres
      ray.ray.origin.set(x + (end[0] - x) * inset, h + 2, z + (end[1] - z) * inset)
      const hits = ray.intersectObject(model)
      assert.ok(hits.some(({ point }) => Math.abs(point.y - h - 0.174) < 0.003))
      assert.ok(hits.some(({ point }) => point.y - h > 1.08))
      assert.equal(streetClear(x, z), false)
      const t = 0.55 / lengthMetres
      assert.ok(streetClear(x + (x - end[0]) * t, z + (z - end[1]) * t))
    }
  }
  ray.ray.direction.y = 1
  check(a, b, 0.42, [-0.12])
})
