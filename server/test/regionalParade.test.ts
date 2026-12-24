import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { foundationLevel, wallProfile } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { groundFloor } from '../../client/src/three/regional/groundFloor'
import { pitchedCap, sharedBuildingWalls } from '../../client/src/three/regional/housing'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { studies, shopRows } from '../../client/src/three/regional/streetStudies'
import { paintRow } from '../../client/src/three/regional/parade'
import gibson from '../../client/src/three/blocks/w972913152'

test('Each parade unit has a clear threshold and its own glazed display', () => {
  const shared = sharedBuildingWalls(region.buildings)
  const burleigh = new Set(studies.get('w134757107')!.parade!.map(([id]) => id))
  let total = 0
  for (const [id, row] of shopRows) {
    const b = region.buildings.find((b) => b.id === id)!
    const p = b.points
    let a = p[row.edge],
      v = p[(row.edge + 1) % p.length]
    const { h, floors, parade } = buildingLayout(b, shared, a)
    assert.equal(row, parade)
    assert.ok(!shared.has(a), id)
    if (p.reduce((sum, [x, z], i) => sum + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0], 0) > 0)
      [a, v] = [v, a]
    const yaw = yawOf(a, v),
      w = length(a, v)
    const face = { a, b: v, h, w, yaw, x: (a[0] + v[0]) / 2, z: (a[1] + v[1]) / 2 }
    const level = foundationLevel(b)
    const ground = groundFloor(face, level, wallProfile(a, v, level, -0.12), 0)!
    const k = new Kit()
    let x = 0,
      y = 0,
      doors = 0,
      cases = 0
    k.at = (u, s, _z, _yaw, paint) => {
      x += u
      y += s
      paint()
      y -= s
      x -= u
    }
    k.box = (u, _y, _z, width, height, depth, finish) => {
      assert.ok(width > 0 && height > 0 && depth > 0, id + ' ' + finish)
      assert.ok(!finish.includes('Window:'), id)
      if (finish.startsWith('plateGlass:')) cases++
      if (finish === 'stone:#ac9d83') {
        doors++
        const axis = x + u
        assert.ok(Math.abs(axis) + width / 2 <= w / 2, id)
        assert.ok(Math.abs(y - ground.threshold(axis)) < 1e-6, id)
        const px = face.x + axis * Math.cos(yaw) + 0.64 * Math.sin(yaw)
        const pz = face.z - axis * Math.sin(yaw) + 0.64 * Math.cos(yaw)
        assert.ok(streetClear(px, pz, 0.38), id)
      }
    }
    k.sign = () => assert.fail('No tenant inferred for ' + id)
    paintRow(k, { ...face, ground }, row, floors, Number.parseInt(id.slice(1)))
    assert.equal(doors, row.shops.length, id)
    assert.ok(cases >= doors, id)
    if (burleigh.has(id)) total += doors
    // A dedicated future block must be able to replace this anonymous row.
    assert.equal(buildingLayout(b, shared, a, { ...gibson, id }).parade, undefined)
  }
  assert.equal(total, 33)
})

test('The small Gwydir end gable rises across the shopfront, clear of the brewery tower', () => {
  const site = region.buildings.find((f) => f.id === 'w134415814')!
  const front = site.points[0]
  const shared = sharedBuildingWalls(region.buildings)
  const { h, rise, eaveEdge } = buildingLayout(site, shared, front)
  assert.equal(h, 6.41)
  assert.equal(h + rise, 8.16)
  assert.equal(eaveEdge, 1)
  const k = new Kit()
  let caps = 0
  k.tri = (a, b, c, finish) => {
    if (finish !== 'brick') return
    caps++
    assert.equal(b[1], 8.16)
    if (a[0] > 1429) {
      assert.equal(b[0], 1431)
      assert.equal(b[2], (445.1 + 440.2) / 2)
    }
    assert.equal(c[1], h)
  }
  assert.ok(pitchedCap(k, site, eaveEdge, h, rise, 'brick', 'slate', true))
  assert.equal(caps, 2)
  const fixed = { ...site, tags: { ...site.tags, 'roof:shape': 'flat' } }
  assert.equal(buildingLayout(fixed, shared, front).rise, 0)
})

test('Gibson House retains four shops beside the office lobby and the lower rear terrace', () => {
  const site = region.buildings.find((f) => f.id === gibson.id)!
  const k = new Kit()
  let shops = 0,
    doors = 0,
    terrace = 0
  const labels: string[] = []
  k.tri = (a, b, c, finish) => {
    if (finish === 'stone:#9b9486') {
      assert.ok([a, b, c].every((p) => p[1] === 3.46))
      terrace++
    }
  }
  k.box = (_u, _y, _z, width, height, depth, finish) => {
    assert.ok(width > 0 && height > 0 && depth > 0, finish)
    if (finish.startsWith('plateGlass:')) shops++
    if (finish === 'stone:#ac9d83') doors++
  }
  k.sign = (_x, _y, _z, _w, _h, label) => {
    labels.push(label)
  }
  assert.equal(gibson.mass!(k, site), true)
  assert.equal(shops, 4)
  assert.equal(doors, 5)
  assert.equal(terrace, site.points.length - 2)
  assert.deepEqual(labels, ['GIBSON HOUSE'])
})
