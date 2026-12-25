import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import church from '../../client/src/three/blocks/w372216785'
import auditorium from '../../client/src/three/blocks/w242463243'
import hall from '../../client/src/three/blocks/w44023718'
import school from '../../client/src/three/blocks/w44023552'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { Kit } from '../../client/src/three/kit'
import { frameOn, onPlan, soldiers, wall, coat } from '../../client/src/three/regional/planBlocks'
import {
  bin,
  churchFrame,
  hobartEdges,
  hobartTrees,
  hobartWay,
} from '../../client/src/three/regional/hobartEdges'
import { paintHobartTrees } from '../../client/src/three/regional/hobartTrees'
import { homePlans, toWorld } from '../../client/src/three/regional/homePlan'
import { nearest, regionalFurniture, streetClear } from '../../client/src/three/streetPlan'

type Point = [number, number, number]
type Face = { points: Point[]; finish: string; up: number }

/** Every triangle of a model in map metres. */
function faces(model: BuildingDetail, scope: 'building' | 'district' = 'building') {
  const site = region.buildings.find((b) => b.id === model.id)!
  const k = new Kit(scope)
  const list: Face[] = [],
    signs: string[] = []
  let paved = 0
  let frame = (p: Point): Point => p
  const at = k.at.bind(k)
  k.at = (x, y, z, yaw, paint) => {
    const outer = frame
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
    frame = ([u, v, w]) => outer([x + u * c + w * s, y + v, z - u * s + w * c])
    at(x, y, z, yaw, paint)
    frame = outer
  }
  k.tri = (a, b, c, finish) => {
    const [p, q, r] = [a, b, c].map(frame)
    const up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])
    for (const v of [p, q, r]) assert.ok(v.every(Number.isFinite), model.name)
    list.push({ points: [p, q, r], finish, up: up / 2 })
  }
  k.box = (_x, _y, _z, w, h, d) => assert.ok(Math.min(w, h, d) > 0)
  const ground = k.convexGround.bind(k)
  k.convexGround = (ring, y, tint) => {
    if (tint.startsWith('asphalt:')) paved++
    ground(ring, y, tint)
  }
  // A sign without text is the plain sheet behind the lettering.
  k.sign = (_x, _y, _z, _w, _h, text) => {
    if (text) signs.push(text)
  }
  assert.equal(model.mass!(k, site), true)
  return { site, list, signs, paved }
}
function covers([p, q, r]: Point[], [x, z]: Vec2) {
  const side = (a: Point, b: Point) => (b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])
  const [a, b, c] = [side(p, q), side(q, r), side(r, p)]
  return (a >= -1e-6 && b >= -1e-6 && c >= -1e-6) || (a <= 1e-6 && b <= 1e-6 && c <= 1e-6)
}
/** Height of the roof over a point of the plan, or NaN where the highest face looks down. */
function roofAt(list: Face[], p: Vec2) {
  let top = -Infinity,
    under = -Infinity
  for (const { points, up } of list) {
    if (Math.abs(up) < 1e-5 || !covers(points, p)) continue
    const [a, b, c] = points
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2])
    const s = ((b[2] - c[2]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[2])) / d
    const t = ((c[2] - a[2]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[2])) / d
    const y = s * a[1] + t * b[1] + (1 - s - t) * c[1]
    if (up > 0) top = Math.max(top, y)
    else under = Math.max(under, y)
  }
  return under > top + 0.03 ? NaN : top
}

test('The roofs of the church and the school blocks cover their whole outlines and face up', () => {
  for (const [model, low, high] of [
    [church, 2.4, 7.3],
    [auditorium, 2.5, 8.9],
    [hall, 2.6, 5.8],
  ] as const) {
    const { site, list } = faces(model)
    const xs = site.points.map((p) => p[0]),
      zs = site.points.map((p) => p[1])
    let points = 0
    for (let x = Math.min(...xs) + 0.31; x < Math.max(...xs); x += 0.83)
      for (let z = Math.min(...zs) + 0.27; z < Math.max(...zs); z += 0.83) {
        const near = site.points.some((a, i) => {
          const b = site.points[(i + 1) % site.points.length]
          const d = Math.hypot(b[0] - a[0], b[1] - a[1])
          const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / d ** 2))
          return Math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])) < 0.25
        })
        let inside = false
        site.points.forEach((a, i) => {
          const b = site.points[(i + 1) % site.points.length]
          if (a[1] > z !== b[1] > z && x < a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) inside = !inside
        })
        // The corner beside the porch of the auditorium is open to the sky.
        const open = model === auditorium && Math.hypot(x - 2359.8, z - 1206.3) < 1.7
        if (!inside || near || open) continue
        points++
        const y = roofAt(list, [x, z])
        assert.ok(y > low && y < high, `${model.name} at ${x.toFixed(1)},${z.toFixed(1)}: ${y}`)
      }
    assert.ok(points > 200)
  }
})

test('The church has a tall front, a lower hall and wing, and a board with its name only', () => {
  const { list, signs, paved } = faces(church)
  // Points on the three ridges.
  const heights = (
    [
      [2393.9, 897.6],
      [2403, 900.2],
      [2410.2, 890.5],
    ] as Vec2[]
  ).map((p) => roofAt(list, p))
  assert.ok(heights[0] > 6.9 && heights[0] < 7.3)
  assert.ok(heights[1] > 5.6 && heights[1] < 5.9)
  assert.ok(heights[2] > 3.9 && heights[2] < 4.2)
  assert.deepEqual(signs, ['Seventh-day', 'Adventist Church'])
  // The car park belongs to the street, not to the building on its own.
  assert.equal(paved, 0)
  assert.ok(faces(church, 'district').paved > 3)
})

test('The bins at the church are solid and leave the way to its doors open', () => {
  const bins = hobartEdges.filter((edge) => edge.id.includes('-bin-'))
  assert.equal(bins.length, 2)
  for (const edge of bins) {
    assert.ok(regionalFurniture.includes(edge))
    assert.equal(streetClear(...edge.centre, 0.1), false)
    assert.ok(edge.height > 1 && edge.height < 1.2 && Math.abs(edge.width - bin.deep) < 1e-9)
  }
  // Along the pavement, then up the car park to both doors.
  const spots: Vec2[] = [
    ...Array.from({ length: 12 }, (_, i): Vec2 => [-2, i - 8]),
    ...Array.from({ length: 16 }, (_, i): Vec2 => [i - 1, 1.3]),
  ]
  for (const spot of spots) assert.ok(streetClear(...toWorld(churchFrame, spot)), spot.join())
})

test('The trees on Hobart Road have solid trunks clear of the houses, gates and parked cars', () => {
  const trunks = hobartEdges.filter((edge) => edge.id.includes('-tree-'))
  assert.equal(trunks.length, hobartTrees.length)
  const { points } = region.roads.find((f) => f.id === hobartWay)!
  const [a, b] = [points[1], points[2]]
  for (const [i, { at, h, r }] of hobartTrees.entries()) {
    assert.ok(regionalFurniture.includes(trunks[i]))
    assert.equal(streetClear(...at, 0.1), false)
    // The three large ones stand behind the kerb, with room to pass on the side of the houses.
    const off = nearest(...at, a, b) ** 0.5
    if (i < 3) assert.ok(off > 3.2 && off < 3.5, at.join())
    for (const f of [...region.buildings, ...regionalFurniture])
      if (f !== trunks[i])
        assert.ok(
          f.points.every((p) => Math.hypot(p[0] - at[0], p[1] - at[1]) > 0.7),
          f.id
        )
    const [x, z] = at
    for (const plan of homePlans.near({ west: x - 1, east: x + 1, north: z - 1, south: z + 1 }))
      for (const ring of plan.garden?.paving ?? [])
        for (const p of ring) {
          const [x, z] = toWorld(plan.frame, p)
          assert.ok(Math.hypot(x - at[0], z - at[1]) > 0.7, plan.id)
        }
    for (const way of region.roads)
      for (const [j, p] of way.points.slice(1).entries())
        if (way.id !== hobartWay) assert.ok(nearest(...at, way.points[j], p) > 1, 'a trunk stands on ' + way.id)
    assert.ok(r < h * 0.55)
  }
  let highest = 0,
    count = 0
  const k = new Kit('district')
  k.tri = (...corners) => {
    count++
    for (const [, y] of corners.slice(0, 3) as Point[]) highest = Math.max(highest, y)
  }
  paintHobartTrees(k, hobartWay, 0)
  assert.equal(count, 0)
  paintHobartTrees(k, hobartWay, 1)
  assert.ok(highest > 12.5 && highest < 15, String(highest))
  assert.ok(count > 6000 && count < 16000, String(count))
})

test('Public views of all three buildings are clear and the school blocks share one approach', () => {
  for (const { view } of [church, auditorium, hall]) assert.ok(streetClear(view[0], view[1], 0.45))
  // Both belong to the school on Radegund Road, which carries their other names.
  assert.equal(school.partOf, undefined)
  for (const wing of [auditorium, hall]) {
    assert.equal(wing.partOf, school.id)
    assert.equal(wing.aliases, undefined)
  }
  assert.ok(school.aliases?.includes('Coleridge College Arts and Music Building'))
})

test('A wall on a plan faces the right-hand side and keeps its opening clear', () => {
  const site = region.buildings.find((b) => b.id === church.id)!
  const k = new Kit('building')
  let area = 0
  k.tri = (a, b, c) => {
    if ([a, b, c].some((p) => p[2] !== 0)) return
    const twice = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    assert.ok(twice > 0)
    area += twice / 2
  }
  onPlan(k, site, frameOn([0, 0], [1, 0]), 3, (bed) =>
    wall(bed, [0, 0], [4, 0], {
      brick: coat('gault'),
      under: 3,
      foot: 0,
      openings: [{ x: 2, w: 1, low: 1, top: 2 }],
    })
  )
  assert.ok(Math.abs(area - 11) < 1e-6)
  let courses = 0
  k.tri = (_a, _b, _c, _tint, uv) => {
    courses = Math.max(courses, ...uv!.map(([, v]) => v))
  }
  soldiers(k, 0, 2, 2.4, 2.6, coat('gault'))
  assert.ok(courses > 1.9)
})
