import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Triangle, Vector3 } from 'three'
import type { Feature } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { garagePlan, garageRoof, paintGarage } from '../../client/src/three/regional/garages'
import { length, yawOf } from '../../client/src/three/streetPlan'

const get = (id: string) => region.buildings.find((b) => b.id === id)!
function wall(b: Feature, i: number, facade: boolean) {
  const a = b.points[i],
    end = b.points[(i + 1) % b.points.length],
    plan = garagePlan(b, facade ? a : undefined)!
  const w = length(a, end),
    h = plan.eaves
  const k = new Kit()
  const finishes: string[] = []
  let highest = 0
  k.box = (x, y, z, width, height, depth, finish) => {
    assert.ok([x, y, z, width, height, depth].every(Number.isFinite), b.id)
    assert.ok(Math.min(width, height, depth) > 0)
    assert.ok(2 * Math.abs(x) + width <= w + 1e-6, b.id + ' exceeded its wall')
    assert.ok(z + depth / 2 < 0.25)
    highest = Math.max(highest, y + height / 2)
    finishes.push(finish)
  }
  const face = { a, b: end, w, h, yaw: yawOf(a, end), x: (a[0] + end[0]) / 2, z: (a[1] + end[1]) / 2 }
  paintGarage(k, plan, face, facade)
  return { highest, finishes, plan, count: (tint: string) => finishes.filter((s) => s === tint).length }
}

test('Vehicle doors fit the mapped depth and the selected frontage, never the side of a row', () => {
  const single = get('w238472292'),
    row = get('w162923918')
  const handle = 'metal:#d6dfd6'
  assert.equal(wall(single, 2, true).count(handle), 1)
  assert.equal(wall(single, 1, true).count(handle), 0)
  assert.equal(wall(row, 1, true).count(handle), 5)
  assert.equal(wall(row, 1, false).count(handle), 0)
  assert.equal(wall(row, 2, true).count(handle), 0)
  assert.equal(wall(row, 2, true).count('#574e44'), 1)
  assert.equal(garagePlan({ ...single, tags: { building: 'shed' } }), undefined)
})

test('Half levels pair into two and five bands with the roof deck open above its guard rail', () => {
  const west = wall(get('w3986814'), 2, false),
    east = wall(get('r546315'), 4, false)
  for (const [site, storeys] of [
    [west, 2],
    [east, 5],
  ] as const) {
    assert.equal(site.plan.roofRise, 0)
    assert.equal(site.plan.storeys, storeys)
    assert.ok(site.highest > site.plan.eaves && site.highest < site.plan.eaves + 0.23)
    assert.ok(site.count('#394045') > 0)
    assert.equal(site.count('#394045') % (storeys - 1), 0)
    assert.equal(site.count('#cbad62'), 0)
  }
  assert.equal(garagePlan(get('w93900112'))?.storeys, east.plan.storeys)
  assert.equal(wall(get('w47379891'), 2, true).count('#cbad62'), 1)
})

test('Glazed ridges join both measured gables in either winding and retain every survey corner', () => {
  for (const id of ['w157556175', 'w157556178', 'w158932429']) {
    const b = get(id)
    for (const points of [b.points, b.points.slice().reverse()]) {
      const k = new Kit()
      const plan = garagePlan(b)!
      let slopes = 0,
        ends = 0,
        bars = 0
      const corners = new Set<string>()
      k.tri = (a, b, c, finish) => {
        assert.equal(finish, 'glass:#94b3ad')
        const n = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c)).getNormal(new Vector3())
        if (Math.abs(n.y) < 1e-6) ends++
        else {
          assert.ok(n.y > 0.6)
          slopes++
        }
        for (const [x, y, z] of [a, b, c]) {
          if (y === plan.eaves) corners.add([x, z].join())
          else assert.equal(y, plan.eaves + plan.roofRise)
        }
      }
      k.rod = () => {
        bars++
      }
      assert.ok(garageRoof(k, plan, { ...b, points }, plan.eaves))
      assert.deepEqual([slopes, ends], [4, 2])
      assert.deepEqual(corners, new Set(points.map((p) => p.join())))
      assert.ok(bars >= 9)
    }
  }
})

test('Glazed returns preserve the ordinary footprint roof on irregular, flat and courtyard plans', () => {
  const b = get('w157556175')
  const glazed = { ...b, tags: { building: 'greenhouse' } }
  assert.equal(garagePlan(glazed)?.kind, 'glasshouse')
  for (const shape of [
    get('w157556176'),
    get('w157556177'),
    get('w238472292'),
    { ...b, holes: [b.points] },
    { ...glazed, tags: { ...glazed.tags, 'roof:shape': 'flat' } },
  ]) {
    const plan = garagePlan(shape)!
    assert.equal(garageRoof(new Kit(), plan, shape, plan.eaves), false)
  }
})

test('Regional garage, glasshouse and car park edges keep details inside the endpoints', () => {
  for (const b of region.buildings) {
    if (!garagePlan(b)) continue
    for (const points of [b.points, ...(b.holes ?? [])]) {
      for (let i = 0; i < points.length; i++) {
        const { finishes } = wall({ ...b, points }, i, points === b.points)
        assert.ok(finishes.length > 0)
      }
    }
  }
})

test('Jesus Lane garage aprons meet that side of the pavement, leaving the kerb uncovered', () => {
  const b = get('w161063772'),
    a = b.points[5],
    end = b.points[0],
    plan = garagePlan(b, a)!
  const [p, q] = region.roads
    .find((r) => r.id === 'w53142667')!
    .points.filter(([x]) => x === 480.1 || x === 584.6)
  const pavement = { p, q, edge: 5.9 / 2 + 1.48, sidewalk: 'both' }
  const face = {
    a,
    b: end,
    w: length(a, end),
    h: plan.eaves,
    yaw: yawOf(a, end),
    x: (a[0] + end[0]) / 2,
    z: (a[1] + end[1]) / 2,
  }
  const k = new Kit()
  k.box = () => {}
  let triangles = 0
  k.tri = (a, b, c) => {
    triangles++
    const tri = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c))
    assert.ok(tri.getNormal(new Vector3()).y > 0.999)
    for (const [x, y, z] of [a, b, c]) {
      assert.equal(y, -0.041)
      if (!z) continue
      const u = face.x + x * Math.cos(face.yaw) + z * Math.sin(face.yaw)
      const v = face.z - x * Math.sin(face.yaw) + z * Math.cos(face.yaw)
      const d = Math.abs((u - p[0]) * (q[1] - p[1]) - (v - p[1]) * (q[0] - p[0])) / length(p, q)
      assert.ok(d > pavement.edge - 0.17 && d < pavement.edge)
    }
  }
  paintGarage(k, plan, face, true, pavement)
  assert.equal(triangles, 6)
  paintGarage(k, plan, face, false, pavement)
  paintGarage(k, plan, face, true, { ...pavement, sidewalk: 'right' })
  assert.equal(triangles, 6)
})
