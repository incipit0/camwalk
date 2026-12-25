import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import type { Vec2 } from '../../client/src/geo'
import { Kit } from '../../client/src/three/kit'
import range, { courtBays, pairs, singles } from '../../client/src/three/blocks/w161131046'
import passage, { gate, lights } from '../../client/src/three/blocks/w161131059'
import { buttresses } from '../../client/src/three/regional/emmanuelPlan'
import library, { bays } from '../../client/src/three/blocks/w161131063'
import {
  archOpening,
  inset,
  pairWidth,
  profile,
  slope,
  tudorOpening,
} from '../../client/src/three/regional/emmanuelNewCourt'
import { courtOutline, herbBeds, streetGarden } from '../../client/src/three/regional/emmanuelNewCourtGround'
import { gardenEdge } from '../../client/src/three/regional/emmanuelWalls'
import { length, nearest, occupies, streetClear, yawOf } from '../../client/src/three/streetPlan'

const site = (id: string) => region.buildings.find((b) => b.id === id)!
const area = (ring: Vec2[]) =>
  Math.abs(
    ring.reduce((s, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      return s + x * v - z * u
    }, 0)
  ) / 2

test('Every opening on the New Court fronts has a pier of wall beside it', () => {
  const [a, b, c, d] = site(range.id).points
  const columns = [
    [length(a, b), courtBays.map((s) => [s, 2])],
    [length(c, d), [...singles.map((s) => [s, 1]), ...pairs.map((s) => [s, 2])]],
  ] as const
  for (const [w, row] of columns) {
    let end = 0
    for (const [s, n] of [...row].sort((p, q) => p[0] - q[0])) {
      const hole = tudorOpening(s, n, 1, 2)
      assert.ok(hole.w > pairWidth(n))
      assert.ok(s - hole.w / 2 - end > 0.6, `${s} m`)
      end = s + hole.w / 2
    }
    assert.ok(w - end > 0.6)
  }
  // The three staircases mirror each other about the college arms.
  courtBays.forEach((s, i) => assert.ok(Math.abs(s + courtBays[8 - i] - 31.6) < 0.05))
})

test('The passage arch meets the path from the Queen’s Building between two buttresses', () => {
  const [, corner, yard] = site(passage.id).points
  const path = region.roads.find((f) => f.id === 'w161131094')!
  const t = gate.x / length(corner, yard)
  const centre: Vec2 = [corner[0] + t * (yard[0] - corner[0]), corner[1] + t * (yard[1] - corner[1])]
  assert.ok(length(centre, path.points[0]) < 0.4)
  for (const [x, half] of [[gate.x, gate.half + 0.24], ...lights.map((s) => [s, 0.55])])
    for (const s of buttresses) assert.ok(Math.abs(x - s) > half + 0.25)
  const curve = profile(gate)
  assert.ok(curve.every(([, y]) => y >= gate.spring - 1e-9 && y < archOpening(gate, 0, 0.4).head))
  assert.ok(curve.every(([x], i) => !i || x > curve[i - 1][0]))
})

test('Slopes carry upright slates and cover the plan behind the parapets', () => {
  const k = new Kit('building')
  let plan = 0
  k.tri = (a, b, c, finish, uv) => {
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    assert.ok(up > 0)
    const [p, q, r] = uv!
    assert.ok(Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) > 0.01)
    if (finish === range.roof) plan += up / 2
  }
  for (const points of [
    [
      [0, 3, 0],
      [4, 3, 0],
      [4, 5, -3],
      [0, 5, -3],
    ],
    [
      [4, 3, 0],
      [0, 3, 0],
      [2, 5, -3],
    ],
  ] as [number, number, number][][])
    slope(k, points, 'metal:#ffffff')
  k.box = k.rod = k.cyl = () => {}
  const draw = k.tri
  k.tri = (a, b, c, finish, uv, shade) => {
    if (finish === range.roof) draw(a, b, c, finish, uv, shade)
  }
  const { points } = site(range.id)
  assert.equal(range.mass!(k, site(range.id)), true)
  assert.ok(Math.abs(plan - area(inset(points, 0.3))) < 0.5, `${plan} m²`)
})

test('Library dormers stand over matching windows on both sides', () => {
  const [hall, , , , north] = site(library.id).points
  assert.ok(bays.every((s, i) => s > (i ? bays[i - 1] + 3 : 2) && s < length(north, hall) - 2))
  const k = new Kit('building')
  let panes = 0,
    top = 0
  k.box = (_x, y, _z, w, h, d) => {
    assert.ok(Math.min(w, h, d) > 0)
    top = Math.max(top, y + h / 2)
  }
  k.tri = (a, b, c, finish) => {
    for (const p of [a, b, c]) assert.ok(p.every(Number.isFinite))
    if (finish === 'glass:#4a545a') panes++
  }
  assert.equal(library.mass!(k, site(library.id)), true)
  // Eight hall windows and the one in the gable, two triangles each.
  assert.equal(panes, 18)
  assert.ok(top > 11.7 && top < 12.2)
})

test('Party walls close the passage only when it is exported alone', () => {
  const area = (scope: 'building' | 'district') => {
    const k = new Kit(scope)
    let total = 0
    k.tri = (a, b, c, finish) => {
      if (finish !== passage.wall || a[2] !== b[2] || b[2] !== c[2]) return
      total += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
    }
    assert.equal(passage.mass!(k, site(passage.id)), true)
    return total
  }
  // New Court and the library supply 14 m of wall in the walk.
  assert.ok(area('building') > area('district') + 35)
})

test('Each clipped bed stands clear of the court walls and the other beds, around its own tree', () => {
  const [kitchen, corner] = courtOutline
  const yaw = yawOf(kitchen, corner),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const world = ([x, z]: Vec2): Vec2 => [kitchen[0] + x * c + z * s, kitchen[1] - x * s + z * c]
  const beds = herbBeds.map(({ ring, across, tree }) => ({
    ring: ring.map(world),
    across: across.map((line) => line.map(world)),
    tree: world(tree.at),
  }))
  const edge = (p: Vec2, ring: Vec2[]) =>
    Math.sqrt(Math.min(...ring.map((a, i) => nearest(...p, a, ring[(i + 1) % ring.length]))))
  const inside = (p: Vec2, points: Vec2[]) => occupies(...p, { points, tags: {} } as never, 0)
  for (const [i, bed] of beds.entries()) {
    for (const p of bed.ring) {
      assert.ok(inside(p, courtOutline))
      assert.ok(edge(p, courtOutline) > 1.4, `${p}`)
      for (const other of beds)
        if (other !== bed) assert.ok(!inside(p, other.ring) && edge(p, other.ring) > 1.5, `${i}: ${p}`)
    }
    for (const p of bed.across.flat()) assert.ok(inside(p, bed.ring) || edge(p, bed.ring) < 0.35, `${i}: ${p}`)
    assert.ok(inside(bed.tree, bed.ring) && edge(bed.tree, bed.ring) > 0.5)
  }
})

test('The street garden keeps its wall, railings and trees off the pavement', () => {
  const garden = region.grass.find((f) => f.id === 'w161131167')!
  const k = new Kit()
  const at = (x: number, z: number) =>
    new Vector3(x, 0, z).applyMatrix4((k as unknown as { base: Matrix4 }).base)
  let railings = 0
  k.box = (x, _y, z) => {
    const p = at(x, z)
    railings++
    assert.ok(occupies(p.x, p.z, garden, 0.2), `${p.x}, ${p.z}`)
  }
  k.ball = k.box as never
  streetGarden(k)
  assert.ok(railings > 200)
  for (const p of gardenEdge) assert.ok(occupies(...p, garden, 0.1))
  // The public footway and the open courtyard gate stay clear.
  for (const p of [
    [420.4, -39.8],
    [412.6, -32.2],
    [430.5, -50.5],
    [433.6, -46],
    [441, -34],
  ] as Vec2[])
    assert.ok(streetClear(...p, 0.45), p.join())
  assert.ok(area(courtOutline) > 650)
})
