import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Raycaster, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { rails } from '../../client/src/three/causeway'
import { disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { causewayRails, fenceRails } from '../../client/src/three/terrainRails'

test('The Avenue and Garret Hostel Lane rails meet the uprights through changes of grade', (t) => {
  const k = new Kit()
  const [a, b] = city.walls.find((f) => f.id === 'w779691090')!.points
  const [p, q] = rails[0]
  terrain(k, () => {
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      fenceRails(k, a, b, 1.48, '#333333', '#999999')
    })
    causewayRails(k, p, q, '#333333')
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
  check(p, q, 2.23, [0.576, 1.062])
  ray.ray.direction.y = 1
  check(a, b, 0.42, [-0.12])
})
