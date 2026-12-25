import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import homes from '../../client/src/three/blocks/w133271222'
import hall from '../../client/src/three/blocks/w133271223'
import hut from '../../client/src/three/blocks/w133271221'
import west from '../../client/src/three/blocks/w133271117'
import south from '../../client/src/three/blocks/w133271132'
import { region } from '../../client/src/geo/region'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { eaves, eavesSpans, ranges, ridge } from '../../client/src/three/regional/danesburyCourt'
import { hallWall, pillars, toMap, vineryEdges, westEnd } from '../../client/src/three/regional/vineryPlan'
import { regionalFurniture, streetClear } from '../../client/src/three/streetPlan'

type Tri = { points: number[][]; tint: string }
type Box = { x: number; y: number; z: number; size: [number, number, number]; tint: string }
// Every face and box in map metres above the foundation.
function draw(model: BuildingDetail, scope: 'building' | 'district' = 'building') {
  const site = region.buildings.find((f) => f.id === model.id)!
  const k = new Kit(scope)
  const tris: Tri[] = [],
    boxes: Box[] = [],
    signs: string[] = []
  let frame = { x: 0, y: 0, z: 0, yaw: 0 }
  const at = k.at.bind(k)
  k.at = (x, y, z, yaw, paint) => {
    const last = frame
    const [c, s] = [Math.cos(last.yaw), Math.sin(last.yaw)]
    frame = { x: last.x + x * c + z * s, y: last.y + y, z: last.z - x * s + z * c, yaw: last.yaw + yaw }
    at(x, y, z, yaw, paint)
    frame = last
  }
  const map = (x: number, y: number, z: number) => {
    const [c, s] = [Math.cos(frame.yaw), Math.sin(frame.yaw)]
    return [frame.x + x * c + z * s, frame.y + y, frame.z - x * s + z * c]
  }
  const { tri, box } = { tri: k.tri.bind(k), box: k.box.bind(k) }
  k.tri = (a, b, c, tint, ...rest) => {
    tris.push({ points: [a, b, c].map((p) => map(...p)), tint })
    tri(a, b, c, tint, ...rest)
  }
  k.box = (x, y, z, w, h, d, tint, ...rest) => {
    assert.ok(Math.min(w, h, d) > 0, model.id + ' has an empty box')
    const [u, v, t] = map(x, y, z)
    boxes.push({ x: u, y: v, z: t, size: [w, h, d], tint })
    box(x, y, z, w, h, d, tint, ...rest)
  }
  k.sign = (_x, _y, _z, _w, _h, text) => void signs.push(text)
  assert.equal(model.mass!(k, site), true)
  return { site, tris, boxes, signs }
}
/** Unit normal and area. */
function normal([a, b, c]: number[][]) {
  const [u, v] = [b, c].map((p) => p.map((n, i) => n - a[i]))
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const size = Math.hypot(...n)
  return { n: n.map((x) => x / size), area: size / 2 }
}
const models = [homes, hall, hut, west, south]

test('The buildings off Vinery Road close their roofs over the outline at the surveyed heights', () => {
  const heights = { [homes.id]: 5.35, [hall.id]: 5.65, [hut.id]: 3.62, [west.id]: 7.2, [south.id]: 7.2 }
  const roofs = /^(#58595a|slate:|matte:)/
  for (const model of models) {
    const { site, tris } = draw(model)
    const outline = Math.abs(
      site.points.reduce((sum, [x, z], i) => {
        const [u, v] = site.points[(i + 1) % site.points.length]
        return sum + x * v - z * u
      }, 0) / 2
    )
    let covered = 0,
      top = -Infinity
    for (const { points, tint } of tris) {
      for (const p of points) for (const n of p) assert.ok(Number.isFinite(n))
      const { n, area } = normal(points)
      const low = Math.min(...points.map((p) => p[1]))
      if (!roofs.test(tint) || low < 2.9 || Math.abs(n[1]) < 0.5) continue
      assert.ok(n[1] > 0, `${model.id} has a roof slope facing down`)
      covered += area * n[1]
      top = Math.max(top, ...points.map((p) => p[1]))
    }
    assert.ok(Math.abs(top - heights[model.id]) < 0.06, `${model.id} rises to ${top}`)
    // The west range runs on past its outline at the same depth.
    const ground = outline * (model === west ? 1 + westEnd / 22.96 : 1)
    // The set-backs on the flats leave about a twentieth of the outline open.
    assert.ok(covered > ground * 0.93 && covered < ground * 1.2, `${model.id} covers ${covered} of ${ground}`)
    assert.ok(Math.abs(model.eaves! + model.roofRise! - heights[model.id]) < 0.01)
  }
})

test('Each home on Vinery Road has its own door and the links stand back from the boxes', () => {
  const { site, boxes, tris } = draw(homes)
  const [, , a, b] = site.points
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const along = (x: number, z: number) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / w
  const out = (x: number, z: number) => ((z - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1])) / w
  const plates = boxes.filter((v) => v.tint === 'metal:#c7a659')
  const at = plates.map((v) => along(v.x, v.z)).sort((p, q) => p - q)
  assert.equal(at.length, 5)
  for (const [i, x] of [1.75, 14.65, 22.55, 30.55, 39].entries()) assert.ok(Math.abs(at[i] - x) < 0.2)
  // Brick faces towards the road at half height of the first floor.
  const planes = new Set<string>()
  for (const { points, tint } of tris) {
    if (!tint.startsWith('brick:')) continue
    const { n, area } = normal(points)
    const facing = (n[2] * (b[0] - a[0]) - n[0] * (b[1] - a[1])) / w
    if (facing > 0.99 && area > 0.1 && Math.max(...points.map((p) => p[1])) > 4.5)
      planes.add(out(points[0][0], points[0][2]).toFixed(1))
  }
  for (const z of ['0.0', '-0.6', '-1.5', '-1.6', '0.1']) assert.ok(planes.has(z), 'missing plane ' + z)
})

test('Every pillar at Danesbury Court carries a red cap beside an upper door', () => {
  for (const [model, name] of [
    [west, 'west'],
    [south, 'south'],
  ] as const) {
    const site = region.buildings.find((f) => f.id === model.id)!
    const k = new Kit('building')
    let caps = 0,
      rings = 0
    k.cyl = (_x, y, _z, top, bottom, h, tint) => {
      assert.ok(Math.max(top, bottom) > 0 && h > 0)
      if (tint.startsWith('enamel:')) {
        caps++
        assert.ok(y > 3.9 && y < 4.25)
      } else if (tint === '#b9b6ac') rings++
    }
    model.mass!(k, site)
    const n = pillars[name].length
    assert.equal(caps, 4 * n)
    // Twelve treads and three more sections above the landing.
    assert.equal(rings, 15 * n)
    const w =
      (model === west ? westEnd : 0) +
      Math.hypot(
        site.points[ranges[name].edge + 1][0] - site.points[ranges[name].edge][0],
        site.points[ranges[name].edge + 1][1] - site.points[ranges[name].edge][1]
      )
    const spans = eavesSpans(w, ranges[name])
    assert.equal(spans.filter((s) => s.out > 0.5).length, n)
    for (const [i, s] of spans.entries()) {
      assert.ok(s.to > s.from)
      if (i) assert.equal(s.from, spans[i - 1].to)
    }
    assert.ok(Math.abs(spans[0].from + 0.1) < 1e-9 && Math.abs(spans.at(-1)!.to - w - 0.1) < 1e-9)
    for (const { recess, pillar } of ranges[name].bays) {
      assert.ok(recess[0] > 0 && recess[1] < w)
      // The pillar stands in front of the recess.
      assert.ok(pillar > recess[0] && pillar < recess[1])
    }
  }
  assert.ok(ridge > eaves)
})

test('The hall shows the one heading which can be read in the photograph', () => {
  assert.deepEqual(draw(hall).signs, ['CHRISTADELPHIAN MEETINGS'])
})

test('Walls and stairs beside the outlines leave the approaches open', () => {
  for (const model of models) {
    const [x, z, u, v] = model.view
    assert.ok(streetClear(x, z, 0.45), model.id)
    assert.ok(Math.hypot(u - x, v - z) > 6)
  }
  // The plan repeats the front corners of the survey.
  for (const [model, front, edge] of [
    [west, 'west', 0],
    [south, 'south', 1],
    [hall, 'hall', 3],
    [homes, 'homes', 2],
  ] as const) {
    const site = region.buildings.find((f) => f.id === model.id)!
    const [x, z] = toMap(front, front === 'west' ? westEnd : 0, 0)
    assert.ok(Math.hypot(x - site.points[edge][0], z - site.points[edge][1]) < 1e-9)
    assert.ok(foundationLevel(site) > 3)
  }
})

test('Everything built outside the outlines stops a walker, and the ways past stay free', () => {
  assert.equal(new Set(vineryEdges.map((e) => e.id)).size, vineryEdges.length)
  for (const edge of vineryEdges) {
    assert.ok(regionalFurniture.includes(edge), edge.id)
    assert.ok(edge.height > 0.5 && edge.height < 5.5)
    const [a, , c] = edge.points
    assert.ok(!streetClear((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0.1), edge.id)
  }
  const free = (front: Parameters<typeof toMap>[0], at: [number, number][]) => {
    for (const [x, z] of at) assert.ok(streetClear(...toMap(front, x, z), 0.33), `${front} ${x}, ${z}`)
  }
  // Round the wall in front of the hall to its door.
  const { posts, z } = hallWall
  free('hall', [
    [posts[0] - 0.6, z + 1],
    [posts[0] - 0.6, z],
    [posts[0] - 0.6, z - 1],
    [5.1, z - 1],
  ])
  // Along the west range past every stair: behind the south range, then the store.
  free(
    'west',
    Array.from({ length: 24 }, (_, i) => [2.5 + i, i < 7 ? 2.25 : 2.9])
  )
  // Between the fence and the store of the south range.
  free('south', [[0.4, 3.4]])
})
