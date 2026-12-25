import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { streetFrontage } from '../../client/src/three/regional/frontage'
import { sharedBuildingWalls } from '../../client/src/three/regional/housing'
import { paintWorkplace, workplacePlan } from '../../client/src/three/regional/workplaces'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { Kit } from '../../client/src/three/kit'

const get = (id: string) => region.buildings.find((f) => f.id === id)!
const shared = sharedBuildingWalls(region.buildings)
const noDetail = () => false

test('St John’s regional retailers put their displays on the pedestrian way', () => {
  for (const [id, edge, count] of [
    ['w1288738593', 3, 2],
    ['w1288738598', 4, 1],
  ] as const) {
    const b = get(id)
    const { front, road } = streetFrontage(b, [], shared, noDetail)
    assert.equal(road?.f.id, 'w169496345')
    assert.equal(front, b.points[edge])
    assert.ok(front && !shared.has(front))
    const v = b.points[edge + 1]
    const floors = id === 'w1288738593' ? 3 : 2
    const h = floors * 3.05 + 0.64
    const plan = workplacePlan(b, h, floors, front)!
    assert.equal(plan.court, undefined)
    const k = new Kit()
    let displays = 0
    let steps = 0
    k.box = (_x, _y, z, _w, _h, d, finish) => {
      if (finish.startsWith('shopWindow:')) displays++
      if (finish === 'stone:#aba399') steps++
      assert.ok(z + d / 2 <= 0.32)
    }
    const x = (front[0] + v[0]) / 2,
      z = (front[1] + v[1]) / 2
    paintWorkplace(k, plan, { a: front, b: v, w: length(front, v), h, x, z, yaw: yawOf(front, v) }, true)
    assert.equal(displays, count)
    assert.equal(steps, 1)
    const blocked = new WeakSet<Vec2>(b.points.filter((p) => p === front || shared.has(p)))
    assert.equal(streetFrontage(b, [], blocked, noDetail).front, undefined)
    assert.equal(streetFrontage(b, [], shared, () => true).front, undefined)
  }
})

test('Existing regional fronts and non-retail neighbours retain their original treatment', () => {
  const b = get('w1288750542')
  const f = region.roads.find((way) => way.id === 'w104019045')!
  const nearby = f.points.slice(1).map((_, index) => ({ f, index }))
  const existing = streetFrontage(b, nearby, shared, noDetail)
  assert.equal(existing.front, b.points[0])
  assert.equal(existing.road?.f, f)
  assert.equal(streetFrontage(get('w1288738588'), [], shared, noDetail).front, undefined)
  assert.equal(streetFrontage(get('w151554007'), [], shared, noDetail).front, undefined)
})

test('A plain shop keeps its front off the wall of a model, but not its windows', () => {
  const shop = get('w143735534'),
    corner = get('r10326739')
  const wall = shop.points[2]
  const nearby = region.roads
    .filter((f) => f.tags.name === 'Perne Road')
    .flatMap((f) => f.points.slice(1).map((_, index) => ({ f, index })))
  for (const row of [
    [shop, corner],
    [corner, shop],
    // A third outline on the same edge.
    [corner, shop, { ...shop, id: 'w0', points: shop.points.map(([x, z]): Vec2 => [x, z]) }],
  ]) {
    const beside = new WeakSet<Vec2>()
    const between = sharedBuildingWalls(row, (id) => id === corner.id, beside)
    assert.equal(between.has(wall), row.length > 2)
    assert.ok(beside.has(wall))
    assert.ok(corner.points.every((p) => !beside.has(p) && !between.has(p)))
    assert.notEqual(streetFrontage(shop, nearby, beside, noDetail).front, wall)
    if (row.length < 3) assert.equal(streetFrontage(shop, nearby, between, noDetail).front, wall)
  }
})
