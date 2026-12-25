import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { civicEaves, civicPlan, paintCivic } from '../../client/src/three/regional/civic'
import { institutionPlan } from '../../client/src/three/regional/institutions'
import { paintLibrary } from '../../client/src/three/regional/rockRoad'
import { length, yawOf } from '../../client/src/three/streetPlan'

const get = (id: string) => region.buildings.find((b) => b.id === id)!

function dimensions(b: Feature) {
  const college = ['university', 'college', 'church', 'chapel'].includes(b.tags.building)
  const floors = Number(b.tags['building:levels']) || (college ? 3 : 2 + (Number.parseInt(b.id.slice(1)) % 2))
  const h = Number.parseFloat(b.tags.height) || civicEaves(b) || (college ? 3.85 : 3.05) * floors + 0.64
  return { h, floors }
}

function paint(b: Feature, a: Vec2, v: Vec2, front = false) {
  const { h, floors } = dimensions(b),
    plan = civicPlan(b, h, floors, front ? a : undefined)!
  const k = new Kit(),
    w = length(a, v)
  let boxes = 0,
    triangles = 0,
    thresholds = 0,
    niches = 0
  const finishes = new Set<string>()
  k.box = (x, y, z, width, height, depth, tint) => {
    assert.ok(Math.min(width, height, depth) > 0, b.id)
    assert.ok(Math.abs(x) + width / 2 <= w / 2 + 1e-6, b.id)
    assert.ok(y - height / 2 >= -1e-6 && y + height / 2 <= h + 1e-6, b.id)
    if (y - height / 2 < 2.1) assert.ok(z + depth / 2 <= 0.32, b.id)
    if (y === 0.035 && height === 0.07) thresholds++
    finishes.add(tint.split(':')[0])
    boxes++
  }
  k.tri = (a, b1, c) => {
    for (const [x, y, z] of [a, b1, c]) assert.ok(Math.abs(x) <= w / 2 && y >= 0 && y <= h && z <= 0.32, b.id)
    assert.ok((b1[0] - a[0]) * (c[1] - a[1]) > (b1[1] - a[1]) * (c[0] - a[0]), b.id)
    triangles++
  }
  k.cyl = (x, y, z, r) => {
    assert.ok(Math.abs(x) + r <= w / 2 && y >= r && y + r <= h && z < 0.32, b.id)
    niches++
  }
  paintCivic(k, plan, { a, b: v, w, h, x: (a[0] + v[0]) / 2, z: (a[1] + v[1]) / 2, yaw: yawOf(a, v) }, front)
  return { kind: plan.kind, thresholds, boxes, triangles, niches, finishes }
}

test('Regional civic studies retain tagged heights and roofs and decline other uses', () => {
  const church = get('w118943804')
  assert.equal(civicEaves(church), 5.45)
  assert.equal(civicPlan(get('w44020544'), 4.49, 1)?.kind, 'romanesque')
  for (const [tag, value] of [
    ['height', '8.5'],
    ['building:levels', '2'],
  ])
    assert.equal(civicEaves({ ...church, tags: { ...church.tags, [tag]: value } }), undefined)
  const b = get('w39640956')
  assert.equal(civicPlan(b, 16.04, 4)?.roofRise, 0)
  const roof = { ...b, tags: { ...b.tags, 'roof:shape': 'pitched', 'roof:material': 'tile' } }
  assert.equal(civicPlan(roof, 16.04, 4)?.roofRise, undefined)
  assert.equal(civicPlan(roof, 16.04, 4)?.roof, undefined)
  for (const building of ['apartments', 'yes', 'castle', 'retail', 'offices', 'house', 'commercial'])
    assert.equal(civicPlan({ ...b, tags: { building } }, 16.04, 4), undefined)
})

test('The Abbey porch, Polar niche, Battcock entrance and screened Judge wall use the surveyed street faces', () => {
  function street(id: string, i: number) {
    const b = get(id)
    return paint(b, b.points[i], b.points[(i + 1) % b.points.length], true)
  }
  const abbey = street('w118943804', 0)
  assert.equal(abbey.kind, 'abbey')
  assert.ok(abbey.triangles >= 120 && abbey.finishes.has('rubble'))
  const polar = street('w8115699', 24)
  assert.ok(polar.niches === 2 && polar.thresholds === 1 && polar.finishes.has('sash'))
  const battcock = street('w271459207', 0)
  assert.ok(battcock.thresholds === 1 && battcock.finishes.has('glass') && battcock.finishes.has('metal'))
  const judge = street('w39640956', 19)
  assert.ok(judge.thresholds === 0 && judge.finishes.has('glass') && judge.finishes.has('stone'))
  assert.equal(street('w127812958', 6).thresholds, 0)
  assert.equal(street('w92878394', 12).thresholds, 0)
})

test('The segmented drum has a continuous clerestory on all thirteen short edges', () => {
  const b = get('w138142299')
  for (const [i, a] of b.points.entries()) {
    const v = b.points[(i + 1) % b.points.length]
    assert.ok(length(a, v) < 1.6)
    const edge = paint(b, a, v)
    assert.equal(edge.kind, 'drum')
    assert.ok(edge.finishes.has('glass') && edge.finishes.has('metal'))
  }
})

test('Rock Road Library keeps the stepped parapet and the single right-hand entrance on the west wall', () => {
  const { points } = get('w171422730')
  const doors: number[] = []
  for (const [i, a] of points.entries()) {
    const v = points[(i + 1) % points.length]
    const k = new Kit(),
      w = length(a, v),
      h = 5.05
    let crest = 0
    k.box = (x, y, z, width, height, depth, tint) => {
      assert.ok(width > 0 && height > 0 && depth > 0)
      assert.ok(Math.abs(x) + width / 2 <= w / 2 + 1e-6 && y - height / 2 >= -1e-6)
      if (y - height / 2 < 2.1) assert.ok(z + depth / 2 < 0.32)
      if (tint === 'stone:#91897b') doors.push(x)
      crest = Math.max(crest, y + height / 2)
    }
    paintLibrary(k, { a, b: v, w, h, x: (a[0] + v[0]) / 2, z: (a[1] + v[1]) / 2, yaw: yawOf(a, v) })
    assert.ok(Math.abs(crest - (i === 3 ? 5.98 : h)) < 1e-6)
    if (i !== 3) assert.equal(doors.length, 0)
  }
  assert.ok(doors.length === 1 && doors[0] > 4)
})

test('Regional civic returns and courts fit the survey with no extra entrances and a bounded instance count', () => {
  let boxes = 0,
    baseline = 0,
    triangles = 0
  const kinds = new Set<string>()
  for (const b of region.buildings) {
    const { h, floors } = dimensions(b)
    if (!civicPlan(b, h, floors) || institutionPlan(b, h, floors)) continue
    for (const ring of [b.points, ...(b.holes ?? [])])
      for (const [i, a] of ring.entries()) {
        const v = ring[(i + 1) % ring.length],
          w = length(a, v)
        if (w < 0.01) continue
        const side = paint(b, a, v)
        assert.equal(side.thresholds, 0, b.id)
        assert.ok(side.boxes > 0, b.id)
        kinds.add(side.kind)
        boxes += side.boxes
        triangles += side.triangles
        if (w >= 1.8) baseline += 1 + 2 * floors * Math.max(1, Math.round(w / 3.18))
      }
  }
  assert.ok(kinds.size >= 18)
  assert.ok(
    boxes < baseline * 1.35 && triangles < baseline,
    'boxes=' + boxes + ' triangles=' + triangles + ' baseline=' + baseline
  )
})
