import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Triangle, Vector3 } from 'three'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import {
  gabledRoof,
  housePlan,
  paintHouseFront,
  pathDepth,
  sharedBuildingWalls,
} from '../../client/src/three/regional/housing'
import { length, yawOf } from '../../client/src/three/streetPlan'

const walls = sharedBuildingWalls(region.buildings)
const get = (id: string) => region.buildings.find((f) => f.id === id)!
function rectangle(w: number, building = 'house'): Feature {
  return {
    id: 'w42',
    points: [
      [0, 0],
      [w, 0],
      [w, -8],
      [0, -8],
    ],
    tags: { building },
  }
}

test('Party walls use the whole surveyed edge in either winding, leaving passages and street doors clear', () => {
  const house = rectangle(5),
    neighbour = rectangle(5)
  neighbour.points = neighbour.points.map(([x, z]): Vec2 => [x + 5, z])
  for (const other of [neighbour, { ...neighbour, points: neighbour.points.slice().reverse() }]) {
    const shared = sharedBuildingWalls([house, other])
    assert.deepEqual(
      house.points.map((p) => shared.has(p)),
      [false, true, false, false]
    )
    assert.equal(other.points.filter((p) => shared.has(p)).length, 1)
    assert.equal(housePlan(house, house.points[1], shared, 6.74, 2), undefined)
    assert.equal(housePlan(house, house.points[0], shared, 6.74, 2)?.attached, true)
  }
  neighbour.points[0][0] += 0.1
  assert.ok(!sharedBuildingWalls([house, neighbour]).has(house.points[1]))
  for (const kind of ['garage', 'apartments', 'university', 'residential', 'yes']) {
    const b = rectangle(5, kind)
    assert.equal(housePlan(b, b.points[0], walls, 6.74, 2), undefined)
  }
  house.holes = [
    [
      [1, -1],
      [1, -2],
      [3, -2],
      [3, -1],
    ],
  ]
  assert.equal(housePlan(house, house.points[0], walls, 6.74, 2), undefined)
})

test('Attached roofs share their ridge endpoints and keep the right side up on both ring windings', () => {
  const k = new Kit()
  const peaks: Vec2[] = []
  k.rod = (x, _y, z, u, _v, w) => {
    peaks.push([x, z], [u, w])
  }
  let planes = 0
  k.tri = (a, b, c, finish) => {
    if (finish !== 'slate') return
    planes++
    const n = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c)).getNormal(new Vector3())
    assert.ok(n.y > 0.6)
  }
  for (const id of ['w430813496', 'w430813500']) {
    const b = get(id)
    const plan = housePlan(b, b.points[2], walls, 6.74, 2)!
    assert.ok(plan.attached)
    assert.ok(gabledRoof(k, plan, 6.74, 2.2, 'stock', 'slate'))
  }
  assert.equal(new Set(peaks.map((p) => p.join(','))).size, 3)
  for (const reverse of [false, true]) {
    const b = rectangle(6)
    if (reverse) b.points = [b.points[1], b.points[0], b.points[3], b.points[2]]
    const plan = housePlan(b, b.points[0], walls, 6.74, 2)!
    b.tags['roof:shape'] = 'hipped'
    assert.equal(gabledRoof(k, plan, 6.74, 2.2, 'stock', 'slate'), undefined)
    b.tags['roof:shape'] = 'gabled'
    assert.equal(gabledRoof(k, plan, 6.74, 2.2, 'stock', 'slate'), 4)
    b.points[3][0] += 1
    assert.equal(gabledRoof(k, plan, 6.74, 2.2, 'stock', 'slate'), undefined)
  }
  assert.equal(planes, 16)
})

function openings(b: Feature, i = 0) {
  const k = new Kit(),
    h = 6.74,
    a = b.points[i],
    end = b.points[(i + 1) % b.points.length]
  const plan = housePlan(b, a, walls, h, 2)!
  const w = length(a, end),
    x = (a[0] + end[0]) / 2,
    z = (a[1] + end[1]) / 2
  let doors = 0,
    windows = 0,
    caps = 0
  k.box = (u, y, _z, width, height, depth, finish) => {
    assert.ok(
      width > 0 && height > 0 && depth > 0 && Math.abs(u) + width / 2 <= w / 2 + 1e-5,
      b.id + ' detail crosses a boundary'
    )
    if (finish === 'glass:#87989e') doors++
    if (finish.startsWith('glass:') && height > 0.4 && y < h / 2) windows++
    assert.ok(!finish.startsWith('sash:'), b.id + ' still uses a window photograph')
    if (y > h && depth > 0.9) caps++
  }
  k.cyl = () => {}
  paintHouseFront(k, plan, { a, b: end, x, z, w, h, yaw: yawOf(a, end) }, 'stock', 2.2, undefined)
  return { doors, windows, caps }
}

test('Narrow plots retain a ground sash, long terraces have individual entrances and stacks stay on the roof', () => {
  assert.deepEqual(openings(get('w430813496'), 2), { doors: 1, windows: 1, caps: 1 })
  assert.deepEqual(openings(get('w133151982')), { doors: 8, windows: 8, caps: 4 })
  assert.deepEqual(openings(rectangle(15.6, 'terrace')), { doors: 3, windows: 3, caps: 2 })
  assert.equal(openings(rectangle(15.6)).doors, 1)
  assert.equal(openings(rectangle(15.6, 'terrace'), 1).doors, 1)
  assert.equal(openings(rectangle(3.2)).windows, 1)
  const skew = rectangle(5)
  skew.points[3][0] = 4.8
  assert.equal(openings(skew).caps, 0)
})

test('Short garden paths meet the near pavement from either side without crossing the road or its ends', () => {
  const p: Vec2 = [-10, 6],
    q: Vec2 = [10, 6],
    edge = 4.43
  assert.equal(pathDepth({ p, q, edge, sidewalk: 'right' }, 0, 0, 0), undefined)
  assert.equal(pathDepth({ p, q, edge, sidewalk: 'left' }, 0, 12, Math.PI), undefined)
  assert.ok(pathDepth({ p: q, q: p, edge, sidewalk: 'right' }, 0, 0, 0))
  for (const road of [
    { p, q, edge },
    { p: q, q: p, edge },
  ]) {
    assert.ok(Math.abs(pathDepth(road, 0, 0, 0)! - 1.73) < 1e-6)
    assert.ok(Math.abs(pathDepth(road, 0, 12, Math.PI)! - 1.73) < 1e-6)
    assert.equal(pathDepth(road, 9.9, 0, 0), undefined)
    assert.equal(pathDepth(road, 0, -8, 0), undefined)
    assert.equal(pathDepth(road, 0, 0, Math.PI / 2), undefined)
    assert.equal(pathDepth(road, 0, 0, Math.PI), undefined)
    assert.equal(pathDepth(road, 0, 2, 0), undefined)
  }
})
