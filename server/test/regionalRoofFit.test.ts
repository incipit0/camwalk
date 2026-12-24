import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import { Kit } from '../../client/src/three/kit'
import { pitchedCap } from '../../client/src/three/regional/housing'
import { buildingLayout } from '../../client/src/three/regional/layout'

const walls = new WeakSet<Vec2>()
const get = (id: string) => region.buildings.find((b) => b.id === id)!

test('A survey can refine the shell while the mapped use, floors and independent plans retain precedence', () => {
  const f = get('w860363254'),
    p = f.points[0]
  const plain = buildingLayout(f, walls, p)
  assert.ok(plain.plan)
  assert.equal(plain.floors, 2)
  assert.equal(plain.measured?.eaves, 5.9)
  assert.equal(plain.measured?.ridge, 8.2)
  assert.ok(Math.abs(plain.h - 5.9) < 0.1)
  const model = buildingLayout(f, walls, p, {
    id: f.id,
    name: 'Test',
    view: [0, 0, 0, 0, 0],
    eaves: 9,
    roofRise: 3.5,
  })
  assert.equal(model.measured, undefined)
  assert.equal(model.h, 9)
  assert.equal(model.rise, 3.5)
  const amend = (tags: Feature['tags']) => buildingLayout({ ...f, tags: { ...f.tags, ...tags } }, walls, p)
  assert.equal(amend({ height: '7.2' }).h, 7.2)
  assert.equal(amend({ 'roof:shape': 'flat' }).rise, 0)
  assert.equal(amend({ 'roof:shape': 'hipped' }).measured, undefined)
  assert.equal(amend({ 'roof:direction': '135' }).measured, undefined)
  const tall = amend({ 'building:levels': '3' })
  assert.equal(tall.measured, undefined)
  assert.equal(tall.floors, 3)
  assert.ok(tall.h >= 3 * 2.8)
  // The upper wing and ground-floor envelope overlap in plan.
  assert.equal(buildingLayout(get('w384977572'), walls).measured, undefined)
  assert.equal(buildingLayout(get('w164110938'), walls).measured, undefined)
})

test('Every measured axis fits its original footprint including the projected grid tolerance', () => {
  const k = new Kit()
  let sides = 0,
    ends = 0,
    ridges = 0,
    count = 0
  k.tri = (a, b, c, tint, uv) => {
    for (const v of [a, b, c]) assert.ok(v.every(Number.isFinite))
    assert.ok(uv && uv.length === 3)
    if (tint === 'slate') {
      // Upward face on both windings. Texture V follows the slope.
      assert.ok((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0)
      assert.ok(uv[2][1] > 0)
      sides++
    } else ends++
  }
  k.rod = (_x, y, _z, _u, v) => {
    assert.equal(y, v)
    ridges++
  }
  for (const b of region.buildings) {
    const m = regionalHeight(b.id)
    if (m?.eaveEdge === undefined) continue
    assert.ok(pitchedCap(k, b, m.eaveEdge, m.eaves, m.ridge - m.eaves, 'wall', 'slate', true), b.id)
    count++
  }
  assert.ok(count > 1000)
  assert.equal(sides, count * 4)
  assert.equal(ends, count * 2)
  assert.equal(ridges, count)
})

test('The ridge follows the eaves even when the front wall faces the end of the roof', () => {
  const k = new Kit()
  const corners: Vec2[] = [
    [0, 0],
    [6, 0],
    [6, 10],
    [0, 10],
  ]
  const f = get('w860363254')
  let ridge: number[][] = []
  k.tri = () => {}
  k.rod = (x, y, z, u, v, w) => {
    ridge = [
      [x, y, z],
      [u, v, w],
    ].sort(([a], [b]) => a - b)
  }
  for (const points of [corners, corners.slice().reverse()]) {
    ridge = []
    assert.equal(pitchedCap(k, { ...f, points }, 0, 6, 2, 'w', 's', true), 5)
    assert.deepEqual(ridge, [
      [0, 8, 5],
      [6, 8, 5],
    ])
    assert.equal(pitchedCap(k, { ...f, points, holes: [corners] }, 0, 6, 2, 'w', 's', true), undefined)
  }
})
