import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withinCity } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import regionalBlockViews from '../../client/src/geo/regionalBlockViews.json'
import hall from '../../client/src/three/blocks/w172660675'
import annexe from '../../client/src/three/blocks/w172660704'
import pub from '../../client/src/three/blocks/w172791781'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { Kit } from '../../client/src/three/kit'
import { floors } from '../../client/src/three/regional/adkinsCorner'
import { adkinsWest, flats } from '../../client/src/three/regional/adkinsWest'
import { curve, inset } from '../../client/src/three/regional/lichfieldPlan'
import { scenery, type Scenery } from '../../client/src/three/regional/scenery'
import { length, nearest, streetClear } from '../../client/src/three/streetPlan'

type Tri = { p: number[][]; finish: string; up: number }
const site = (id: string) => region.buildings.find((b) => b.id === id)!

/** Everything a model draws, with its surfaces in world space. */
function draw(model: BuildingDetail | Scenery, scope: 'building' | 'district') {
  const k = new Kit(scope)
  const tris: Tri[] = [],
    signs: string[] = []
  let ground = 0,
    meshes = 0
  let frame = [0, 0, 0]
  const { at } = k
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    const [s, c] = [Math.sin(before[2]), Math.cos(before[2])]
    frame = [before[0] + x * c + z * s, before[1] - x * s + z * c, before[2] + yaw]
    at.call(k, x, y, z, yaw, paint)
    frame = before
  }
  k.tri = (a, b, c, finish) => {
    for (const v of [...a, ...b, ...c]) assert.ok(Number.isFinite(v))
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    const [s, t] = [Math.sin(frame[2]), Math.cos(frame[2])]
    const world = ([x, y, z]: number[]) => [frame[0] + x * t + z * s, y, frame[1] - x * s + z * t]
    tris.push({ p: [world(a), world(b), world(c)], finish, up: up / 2 })
  }
  k.box = (x, y, z, w, h, d) => {
    assert.ok(Math.min(w, h, d) > 0, `${model.id} box ${w} ${h} ${d}`)
    assert.ok([x, y, z].every(Number.isFinite))
  }
  k.convexGround = () => void ground++
  k.sign = (_x, _y, _z, _w, _h, text) => void signs.push(text)
  k.mountSign = () => void meshes++
  if ('paint' in model) model.paint(k, site(model.id))
  else assert.equal(model.mass!(k, site(model.id)), true)
  return { tris, signs, ground, meshes }
}

test('The four buildings around Lichfield and Perne Roads can be seen from clear ground', () => {
  const views = [hall, annexe, pub].map((model) => [model, model.view] as const)
  for (const [model, [x, z, u, v]] of [...views, [adkinsWest, [2403, 1858, 2422, 1862]] as const]) {
    assert.ok(streetClear(x, z, 0.45), model.id)
    const { points } = site(model.id)
    const gap = Math.sqrt(Math.min(...points.map((a, i) => nearest(u, v, a, points[(i + 1) % points.length]))))
    assert.ok(gap < 1.8, `${model.id} ${gap}`)
    // The catalogue view stands alone without any paving.
    assert.equal(draw(model, 'building').ground, 0)
    if (model !== annexe) assert.ok(draw(model, 'district').ground > 0)
  }
  assert.equal(annexe.partOf, hall.id)
})

test('The hall has a butterfly roof and its neighbour a single slope', () => {
  const roof = (model: BuildingDetail) =>
    draw(model, 'building')
      .tris.filter((t) => t.up > 1 && Math.min(...t.p.map((p) => p[1])) > 2.6)
      .flatMap((t) => t.p)
  const heights = (points: number[][]) => [...new Set(points.map((p) => p[1].toFixed(1)))].sort()
  const twin = roof(hall),
    single = roof(annexe)
  assert.equal(heights(twin).length, 3)
  assert.equal(heights(single).length, 2)
  // The valley runs between the two raised sides.
  const [low] = heights(twin)
  const valley = twin.filter((p) => p[1].toFixed(1) === low)
  const { points } = site(hall.id)
  for (const [x, , z] of valley) {
    const [a, b] = [1, 3].map((i) => Math.sqrt(nearest(x, z, points[i], points[(i + 1) % points.length])))
    assert.ok(a > 4 && b > 4, `${a} ${b}`)
  }
})

test('The pub carries no invented name and its tiles rise to one ridge', () => {
  const { tris, signs } = draw(pub, 'building')
  assert.deepEqual(signs, [])
  const top = Math.max(...tris.map((t) => Math.max(...t.p.map((p) => p[1]))))
  assert.ok(top > 7.8 && top < 8.1, String(top))
})

test('Adkins Corner turns on a smooth shopfront below three flat facets', () => {
  const { tris, signs, meshes } = draw(adkinsWest, 'district')
  assert.deepEqual([...new Set(signs)].sort(), ['FIREAWAY', 'PIZZA'])
  assert.equal(meshes, 1)
  // Two layers of flats over the shops and one level roof.
  const roof = tris.filter((t) => t.up > 0.5 && t.p.every((p) => p[1] > floors.second[1]))
  assert.ok(roof.length > 0)
  const area = roof.reduce((s, t) => s + t.up, 0)
  assert.ok(area > 140 && area < 200, String(area))
  for (const t of roof) for (const p of t.p) assert.ok(Math.abs(p[1] - floors.fascia[1]) < 0.05)
  for (let i = 2; i < flats.length; i++) {
    const w = length(flats[i - 1], flats[i])
    assert.ok(w > 3.1 && w < 3.3)
  }
  assert.ok(tris.length < 25000)
})

test('Adkins Corner stands beyond the walk, so it has no pin to land on', () => {
  assert.ok(scenery.has(adkinsWest.id))
  assert.ok(site(adkinsWest.id).points.every((p) => !withinCity(...p)))
  assert.ok(!regionalBlockViews.some((view) => view.id === adkinsWest.id))
})

test('Points on the curve are evenly spaced and an inset stays parallel', () => {
  const path = curve(
    [
      [0, 0],
      [3, 0],
      [6, 3],
      [6, 6],
    ],
    9
  )
  const steps = path.slice(1).map((p, i) => length(path[i], p))
  assert.ok(Math.max(...steps) - Math.min(...steps) < 0.03)
  const inner = inset(path, 0.3)
  for (const [i, p] of inner.entries()) assert.ok(Math.abs(length(p, path[i]) - 0.3) < 1e-9)
  // The line runs from left to right as seen from outside, which is south here.
  assert.ok(inner[0][1] < 0)
})
