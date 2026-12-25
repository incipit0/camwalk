import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import almshouses from '../../client/src/three/blocks/w133619937'
import davison from '../../client/src/three/blocks/w134013026'
import slide from '../../client/src/three/blocks/w134016453'
import corner from '../../client/src/three/blocks/w134018346'
import { Kit } from '../../client/src/three/kit'
import { area, heightAt, roofHeight } from '../../client/src/three/regional/homePlan'
import { coat, joinRoofs, pitched } from '../../client/src/three/regional/vineryWork'
import { streetClear } from '../../client/src/three/streetPlan'

const inside = (ring: Vec2[], [u, v]: Vec2) =>
  ring.every(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    return (c - a) * (v - b) - (d - b) * (u - a) > 0
  })

test('Crossing roofs close every valley and never lie over each other', () => {
  const cover = 'plain:#634a3f'
  const roofs = [
    pitched({ u: [0, 12], v: [4, 10], along: 'u', eaves: 3, ridge: 5.4, hips: [0.8], cover }),
    pitched({ u: [7, 12], v: [-3, 7], along: 'v', eaves: 3, ridge: 5, cover }),
    pitched({ u: [1, 3], v: [2, 5], along: 'v', eaves: 2.4, ridge: 3.1, cover }),
  ]
  const parts = joinRoofs(roofs).flat()
  // The odd offsets keep the samples off the creases.
  let seen = 0
  for (let u = -0.97137; u < 13; u += 0.137)
    for (let v = -3.96283; v < 11; v += 0.139) {
      const at: Vec2 = [u, v]
      const over = roofs.filter(({ ring }) => inside(ring, at))
      const drawn = parts.filter(({ ring }) => inside(ring, at))
      assert.equal(drawn.length, over.length ? 1 : 0, `${u}, ${v}`)
      if (!over.length) continue
      const highest = Math.max(...over.map(({ planes }) => roofHeight(planes, at)))
      assert.ok(Math.abs(heightAt(drawn[0].plane, at) - highest) < 1e-5)
      seen++
    }
  assert.ok(seen > 5000)
  assert.ok(parts.every(({ ring }) => area(ring) > 0))
})

// Ridge heights over the floor from the LiDAR survey flown on 11 December 2019.
const buildings = [
  { detail: almshouses, tiles: 'plain:#634a3f', ridge: 4.93, signs: [] },
  { detail: corner, tiles: 'slate:#696c71', ridge: 8.7, signs: ['ST PHILIP’S ROAD'] },
  // These two also draw the street around them.
  { detail: davison, tiles: 'concrete:#5a4538', ridge: 10.05, signs: [], street: ['SEYMOUR STREET'] },
  { detail: slide, tiles: 'plain:#55483f', ridge: 5.5, signs: [], street: ['MILL ROAD', 'SUEZ ROAD'] },
]

test('The four buildings by Vinery Road keep their surveyed ridges and sound geometry', () => {
  for (const { detail, tiles, ridge, signs, street = [] } of buildings) {
    const site = region.buildings.find(({ id }) => id === detail.id)!
    const [x, z] = detail.view
    assert.ok(streetClear(x, z, 0.45), detail.name)
    const ground: Record<string, number> = {}
    for (const scope of ['building', 'district'] as const) {
      const k = new Kit(scope),
        lettering: string[] = []
      let top = -Infinity
      ground[scope] = 0
      const { tri, box, convexGround } = k
      k.tri = (...args) => {
        const [a, b, c, finish] = args
        assert.ok([...a, ...b, ...c].every(Number.isFinite), detail.name)
        if (finish === coat(tiles).tint) top = Math.max(top, a[1], b[1], c[1])
        tri.apply(k, args)
      }
      k.box = (...args) => {
        const [bx, by, bz, w, h, d] = args
        assert.ok([bx, by, bz, w, h, d].every(Number.isFinite), detail.name)
        assert.ok(Math.min(w, h, d) > 0, detail.name)
        box.apply(k, args)
      }
      k.convexGround = (...args) => {
        ground[scope]++
        convexGround.apply(k, args)
      }
      k.sign = (_x, _y, _z, _w, _h, text) => {
        lettering.push(text)
      }
      assert.equal(detail.mass!(k, site), true)
      assert.ok(Math.abs(top - ridge) < 0.06, `${detail.name}: ${top}`)
      assert.deepEqual(lettering, scope === 'district' ? [...signs, ...street] : signs)
    }
    // Lawns, paving and the court belong to the street only.
    assert.equal(ground.building, 0, detail.name)
    if (detail !== slide) assert.ok(ground.district > 0, detail.name)
  }
})
