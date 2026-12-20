import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesh, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { city } from '../../client/src/geo'
import { surveyHeight } from '../../client/src/geo/heights'
import lane from '../../client/src/three/blocks/w4273290'
import { Kit, disposeGroup } from '../../client/src/three/kit'
import { streetClear } from '../../client/src/three/streetPlan'
import { elevation, facade } from './frontageSurvey'

const site = city.buildings.find((b) => b.id === lane.id)!
const h = surveyHeight(lane.id)!.eaves

test('All four glazed projections face St Andrew’s Street, including the short middle return', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const k = new Kit('building')
  lane.extra(k, site, h)
  const group = k.finish()
  t.after(() => disposeGroup(group))
  for (const i of [10, 12, 15, 18]) {
    const { at, face } = elevation(lane.id, i, i + 1, h)
    // On the longer steps reject the generic windows too.
    if (face.w >= 1.7) assert.ok(lane.facade(k, face))
    const [x, z] = at(0, 1)
    const { yaw } = face
    const direction = new Vector3(-Math.sin(yaw), 0, -Math.cos(yaw))
    for (const y of [5.75, 9.25]) {
      const ray = new Raycaster(new Vector3(x, y, z), direction, 0, 1)
      const hit = ray.intersectObject(group)[0]
      assert.ok(hit && hit.object instanceof Mesh && !Array.isArray(hit.object.material))
      assert.equal(hit.object.material.name, 'glass')
      assert.ok(hit.distance > 0.35 && hit.distance < 0.7)
    }
  }
})

test('The inner shopfronts and 7–21 Christ’s Lane entry meet the local footway and export floor', () => {
  for (const scope of ['district', 'building'] as const) {
    let doors = 0,
      plinths = 0
    for (const [i, j] of [
      [9, 10],
      [11, 12],
      [13, 14],
      [14, 15],
      [16, 18],
    ]) {
      const { k, paint, above } = facade(lane, i, j, scope, h)
      k.box = (x, y, z, w, height, depth, material) => {
        const front = z + depth / 2
        if (above(x, y - height / 2, front) < 3) assert.ok(front < 0.28)
        const door = material === 'metal:#aaa9a6' && w > 1.5
        if (!door && !material.startsWith('stone:')) return
        if (door) doors++
        else plinths++
        for (const dx of [-w / 2, 0, w / 2]) {
          const top = above(x + dx, y + height / 2, front)
          assert.ok(top > (door ? 0.035 : 0.13) && top < (door ? 0.105 : 0.26))
          assert.ok(top - height < 1e-6)
        }
      }
      paint()
    }
    assert.deepEqual([doors, plinths], [3, 13])
  }
  const { at, face } = elevation(lane.id, 16, 18, h)
  const approach = at(face.w / 2 - 1.23, 1.3)
  assert.ok(streetClear(...approach, 0.42))
})
