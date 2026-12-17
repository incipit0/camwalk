import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { apartmentPlan, paintApartments } from '../../client/src/three/regional/apartments'
import { sharedBuildingWalls } from '../../client/src/three/regional/housing'
import { length, yawOf } from '../../client/src/three/streetPlan'

const get = (id: string) => region.buildings.find((b) => b.id === id)!

test('Local apartment types keep explicit roofs and exclude ambiguous addresses', () => {
  const park = get('w260097237'),
    court = get('w501347110'),
    warehouse = get('w1215191861')
  assert.equal(apartmentPlan(park, 18.94, 6)?.kind, 'park')
  assert.equal(apartmentPlan(court, 12.84, 4)?.kind, 'court')
  assert.equal(apartmentPlan(warehouse, 12.84, 4)?.kind, 'warehouse')
  assert.equal(apartmentPlan(park, 18.94, 6)?.roofRise, 0)
  assert.equal(
    apartmentPlan({ ...park, tags: { ...park.tags, 'roof:shape': 'hipped' } }, 18.94, 6)?.roofRise,
    undefined
  )
  for (const id of ['w135037199', 'w134799585', 'w1302851209', 'w26378099', 'w430813496']) {
    assert.equal(apartmentPlan(get(id), 9.79, 3), undefined, id)
  }
  const b = get('w3987110')
  assert.equal(apartmentPlan(b, 7.2, 4), undefined)
  assert.equal(apartmentPlan({ ...b, tags: { building: 'residential' } }, 9.79, 3), undefined)
  assert.equal(apartmentPlan(b, 12.84, 4, [...b.points[0]]), undefined)
})

test('A wall shared with a block of flats cannot become a terrace entrance', () => {
  const house = get('w134670098')
  const a = house.points.find(([x, z]) => x === 1303 && z === 877.3)!
  assert.ok(a)
  assert.equal(sharedBuildingWalls(region.buildings).has(a), true)
  assert.equal(sharedBuildingWalls([house]).has(a), false)
})

function elevation(b: Feature, a: Vec2, v: Vec2, front: boolean) {
  const floors = Number(b.tags['building:levels']) || 2
  const h = 3.05 * floors + 0.64,
    w = length(a, v)
  const plan = apartmentPlan(b, h, floors, front ? a : undefined)!
  const k = new Kit()
  let pulls = 0,
    pieces = 0,
    paths = 0,
    end = 0
  k.box = (x, y, z, width, height, depth, finish) => {
    assert.ok(Math.min(width, height, depth) > 0, b.id)
    assert.ok(Math.abs(x) + width / 2 <= w / 2 + 1e-6, b.id)
    assert.ok(y + height / 2 <= h + 1e-6, b.id)
    if (y - height / 2 < 2.4) assert.ok(z + depth / 2 < 0.32, b.id)
    if (finish === 'metal:#ccc0a3') pulls++
    pieces++
  }
  k.tri = (a, b, c) => {
    end = Math.max(end, a[2], b[2], c[2])
    paths++
  }
  const face = { a, b: v, w, h, x: (a[0] + v[0]) / 2, z: (a[1] + v[1]) / 2, yaw: yawOf(a, v) }
  paintApartments(k, plan, face, front, { p: [-10, 4], q: [10, 4], edge: 2 })
  return { pulls, pieces, paths, end }
}

test('Only street elevations receive an entrance and an aligned pavement link', () => {
  const b = get('w3987110')
  for (const width of [1.94, 2.41, 2.55, 4.15, 6.51, 15.2]) {
    const left: Vec2 = [-width / 2, 0],
      right: Vec2 = [width / 2, 0]
    const f = { ...b, points: [left, right, [width / 2, -9], [-width / 2, -9]] as Vec2[] }
    const front = elevation(f, left, right, true),
      side = elevation(f, left, right, false)
    assert.equal(front.pulls, width >= 2.41 ? 2 : 0)
    assert.equal(front.paths, width >= 2.41 ? 2 : 0)
    assert.equal(side.pulls + side.paths, 0)
  }
})

test('Mapped footways take precedence over the road beyond the lawn', () => {
  for (const [id, i, gap] of [
    ['w501347110', 3, 5.44],
    ['w1215191861', 3, 2.45],
    ['w134555065', 22, 3.12],
  ] as const) {
    const b = get(id)
    const { paths, end } = elevation(b, b.points[i], b.points[(i + 1) % b.points.length], true)
    assert.equal(paths, 2, id)
    assert.ok(Math.abs(end - gap - 0.16) < 0.04, id + ' path ends at ' + end)
  }
})

test('Apartment returns stay within the survey and use a limited number of pieces', () => {
  let baseline = 0,
    pieces = 0
  for (const b of region.buildings) {
    const floors = Number(b.tags['building:levels']) || 2
    if (!apartmentPlan(b, floors * 3.05 + 0.64, floors)) continue
    for (const ring of [b.points, ...(b.holes ?? [])])
      for (const [i, a] of ring.entries()) {
        const v = ring[(i + 1) % ring.length],
          w = length(a, v)
        if (w < 1.8) continue
        const side = elevation(b, a, v, false)
        assert.equal(side.pulls + side.paths, 0)
        pieces += side.pieces
        baseline += 1 + 2 * floors * Math.max(1, Math.round(w / 3.18))
      }
  }
  assert.ok(pieces > 0 && pieces < baseline * 1.25, JSON.stringify({ pieces, baseline }))
})
