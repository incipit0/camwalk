import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import cameras from '../../client/src/geo/regionalBlockViews.json'
import { Kit } from '../../client/src/three/kit'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { duplicateOutlines } from '../../client/src/three/regional/outlines'
import { sharedBuildingWalls } from '../../client/src/three/regional/housing'
import { namedUse, paintStructure, structurePlan } from '../../client/src/three/regional/structures'
import { shopPaving } from '../../client/src/three/regional/shopPaving'
import { length, nearest, roadWidth, yawOf } from '../../client/src/three/streetPlan'

const buildings = region.buildings
const get = (id: string) => buildings.find((b) => b.id === id)!
const models = new Set(cameras.map((row) => row.id))
const duplicates = duplicateOutlines(buildings)
const shared = sharedBuildingWalls(
  buildings.filter((b) => !duplicates.has(b.id) && !models.has(b.id) && b.id !== 'w384977572')
)

test('Coincident ways render once, but distinct geometries, holes and unrelated IDs keep both shells', () => {
  assert.deepEqual(
    [...duplicates],
    [
      ['r317791', 'w44023552'],
      ['w1427203672', 'r19566059'],
    ]
  )
  for (const [alias, primary] of duplicates) {
    const a = get(alias),
      b = get(primary)
    assert.ok(b.points.some((v) => !shared.has(v)))
    const points: Vec2[] = a.points.map(([x, z]) => [x, z])
    points[0][0] += 0.1
    for (const changed of [
      { ...a, points },
      { ...a, holes: [points] },
      { ...a, id: 'w0' },
    ]) {
      assert.equal(duplicateOutlines([changed, b]).size, 0)
    }
  }
})

test('Every regional outline has one model or an applicable elevation, even without a mapped street', () => {
  assert.equal(new Set(buildings.map((b) => b.id)).size, buildings.length)
  for (const b of buildings) {
    if (duplicates.has(b.id) || models.has(b.id)) continue
    const open = b.points.filter((a) => !shared.has(a))
    assert.ok(open.length, b.id + ' has no exposed wall')
    const front = open.find((a) => length(a, b.points[(b.points.indexOf(a) + 1) % b.points.length]) >= 2.41)
    for (const p of front ? [undefined, front] : [undefined]) {
      const { plan, home, workplace, civic, garage, structure, institution, flats, h, rise } = buildingLayout(
        b,
        shared,
        p
      )
      assert.equal(
        [plan, home, workplace, civic, garage, structure, institution, flats].filter(Boolean).length,
        1,
        b.id
      )
      assert.ok(h >= 1.8 && h <= 62 && rise >= 0, b.id)
      if (b.tags.height) assert.equal(h, Math.min(62, Math.max(1.8, Number.parseFloat(b.tags.height))), b.id)
    }
  }
  for (const row of cameras) assert.ok(row.connected, row.id)
})

test('Map use and storey evidence override area estimates without changing shared tags', () => {
  const chapel = get('w138157375')
  assert.equal(namedUse(chapel).tags.building, 'church')
  assert.equal(chapel.tags.building, 'yes')
  assert.equal(namedUse(get('w161063739')).tags.building, 'yes', 'Chapel Court is not a chapel')
  const measured: Feature = {
    ...get('w165739819'),
    tags: { building: 'yes', 'building:levels': '4', height: '13.25', 'roof:shape': 'flat' },
  }
  const layout = buildingLayout(measured, shared)
  assert.equal(layout.floors, 4)
  assert.equal(layout.h, 13.25)
  assert.equal(layout.rise, 0)
  assert.equal(layout.structure?.kind, 'frame')
  assert.equal(structurePlan({ ...measured, tags: { building: 'unknown' } }), undefined)
  assert.equal(buildingLayout(get('w936814442'), shared).structure?.kind, 'plant')
  assert.equal(buildingLayout(get('w171422730'), shared).structure?.kind, 'library')
  assert.equal(buildingLayout(get('w1064072659'), shared).structure?.kind, 'locke')
})

test('Anonymous ranges and service buildings fit their measured wall widths and produce finite geometry', () => {
  const kit = new Kit()
  let pieces = 0,
    id = '',
    w = 0
  kit.box = (x, y, z, width, height, depth) => {
    assert.ok([x, y, z, width, height, depth].every(Number.isFinite), id)
    assert.ok(Math.min(width, height, depth) > 0, id)
    assert.ok(Math.abs(x) + width / 2 <= w / 2 + 0.05, id + ' overhangs the return')
    pieces++
  }
  kit.cyl = () => {
    pieces++
  }
  for (const b of buildings) {
    if (models.has(b.id) || duplicates.has(b.id)) continue
    const { h, floors, structure } = buildingLayout(b, shared)
    if (!structure) continue
    id = b.id
    const before = pieces
    for (const [i, a] of b.points.entries()) {
      if (shared.has(a)) continue
      const end = b.points[(i + 1) % b.points.length]
      w = length(a, end)
      const face = { a, b: end, w, h, x: (a[0] + end[0]) / 2, z: (a[1] + end[1]) / 2, yaw: yawOf(a, end) }
      paintStructure(kit, structure, face, false, floors)
      if (w >= 2.41) paintStructure(kit, structure, face, true, floors)
    }
    assert.ok(pieces > before, b.id)
  }
})

test('The shop forecourts meet the right pavement along their full frontage, including at road bends', () => {
  const frontages: [string, number, string[], number][] = [
    ['w191546289', 1, ['w147495430', 'w3986748'], 1.48],
    ['w134636570', 0, ['w3987006'], 1.48],
    ...['w135037196', 'w135037199', 'w135037211', 'w135037218', 'w135037221', 'w135037193'].map(
      (id): [string, number, string[], number] => [id, id === 'w135037193' ? 3 : 1, ['w1530338643'], 1.88]
    ),
    ...['w135037203', 'w135037208', 'w135037216'].map((id): [string, number, string[], number] => [
      id,
      1,
      ['w1530338643'],
      1.88,
    ]),
    ...['w135037191', 'w135037192', 'w135037214', 'w134557069', 'w134912769', 'w134912770'].map(
      (id): [string, number, string[], number] => [id, 3, ['w1530338643'], 1.88]
    ),
    ['w135037195', 1, ['w1530338643'], 1.88],
    ['w134912764', 7, ['w1530338643'], 1.88],
    ['w135037226', 4, ['w1530338643'], 1.88],
    ...['w134415817', 'w134415814', 'w134415820'].map((id): [string, number, string[], number] => [
      id,
      0,
      ['w1113762764'],
      1.48,
    ]),
    ...['w134808011', 'w134808010', 'w134808007'].map((id): [string, number, string[], number] => [
      id,
      3,
      ['w894616968'],
      1.88,
    ]),
  ]
  const joins = new Map<string, Vec2>()
  let checked = 0
  for (const [id, index, ids, sidewalk] of frontages) {
    const ring = get(id).points,
      a = ring[index],
      b = ring[(index + 1) % ring.length]
    const w = length(a, b),
      x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      yaw = yawOf(a, b)
    const roads = region.roads.filter((f) => ids.includes(f.id))
    const k = new Kit()
    function checkJoin(vertex: Vec2, [u, , v]: number[]) {
      const key = vertex.join(',')
      const end: Vec2 = [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)]
      const other = joins.get(key)
      if (other) {
        assert.ok(length(end, other) < 0.001, id + ' leaves a wedge in the pavement')
        checked++
      }
      joins.set(key, end)
    }
    let covered = 0
    k.tri = (p, q, r) => {
      const cross = (q[2] - p[2]) * (r[0] - p[0]) - (r[2] - p[2]) * (q[0] - p[0])
      assert.ok(cross > 0, id)
      if (!r[2]) {
        covered += r[0] - p[0]
        if (Math.abs(r[0] - w / 2) < 1e-6) checkJoin(b, q)
      } else if (Math.abs(p[0] + w / 2) < 1e-6) checkJoin(a, q)
      for (const [u, y, v] of [p, q, r]) {
        assert.ok(y > -0.046 && y < -0.037)
        if (!v) continue
        const px = x + u * Math.cos(yaw) + v * Math.sin(yaw)
        const pz = z - u * Math.sin(yaw) + v * Math.cos(yaw)
        const offset = Math.min(
          ...roads.flatMap((f) =>
            f.points.slice(1).map((end, i) => Math.sqrt(nearest(px, pz, f.points[i], end)) - roadWidth(f) / 2)
          )
        )
        assert.ok(
          offset > sidewalk - 0.2 && offset < sidewalk,
          id + ' misses the pavement by ' + (offset - sidewalk)
        )
      }
    }
    shopPaving(k, id, { a, b, x, z, yaw, w, h: 7 })
    assert.ok(Math.abs(w - covered) < 1e-6, id)
  }
  assert.equal(checked, 16)
})
