import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bridgeApproaches } from '../../client/src/geo/bridgeApproaches'
import { surveyHeight } from '../../client/src/geo/heights'
import surgery from '../../client/src/three/blocks/w965378230'
import { radius } from '../../client/src/three/motor'
import { elevation, facade } from './frontageSurvey'

const h = surveyHeight(surgery.id)!.eaves

test('The surgery has a raised entrance between the four tall lights on All Saints’ Passage', () => {
  const approach = bridgeApproaches.find((shop) => shop.node === 'n2384369054')!
  assert.equal(approach.id, surgery.id)
  assert.equal(approach.name, surgery.name)
  assert.deepEqual(surgery.aliases, approach.aliases)
  assert.deepEqual(surgery.view, [...approach.pos, ...approach.view, 1.68])
  const { face } = elevation(surgery.id, 2, 3, h)
  assert.ok(Math.hypot(face.x - approach.view[0], face.z - approach.view[1]) < 0.02)
  for (const scope of ['district', 'building'] as const) {
    const { k, paint, above, height } = facade(surgery, 2, 3, scope, h)
    let arches = 0,
      steps = 0
    k.box = (x, y, z, w, ht, d, finish) => {
      assert(w > 0 && ht > 0 && d > 0)
      if (height(y - ht / 2) < 2.1) assert(z + d / 2 < radius)
      if (finish.startsWith('glass:') && ht > 2) arches++
      if (finish === 'portland:#a1998d') {
        steps++
        for (const offset of [-w / 2, 0, w / 2]) {
          const lip = above(x + offset, y + ht / 2, z + d / 2)
          assert.ok(lip > 0.06 && lip < 0.14)
        }
      }
    }
    paint()
    assert.equal(steps, 1)
    assert.equal(arches, 4)
  }
})

test('The detailed side window fits the exposed end beside Lichfield House', () => {
  const { k, paint } = facade(surgery, 1, 2, 'district', h)
  const { face } = elevation(surgery.id, 1, 2, h)
  let lights = 0
  k.box = (x, _y, _z, w, ht, _d, finish) => {
    assert.ok(x - w / 2 + face.w / 2 > 9.08)
    if (finish.startsWith('glass:') && ht > 2) lights++
  }
  paint()
  assert.equal(lights, 1)
})
