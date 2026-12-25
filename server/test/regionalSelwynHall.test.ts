import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import bar from '../../client/src/three/blocks/w112682554'
import hall from '../../client/src/three/blocks/w112682566'
import steps from '../../client/src/three/blocks/w138996688'
import { stair } from '../../client/src/three/regional/selwynPlan'
import { york } from '../../client/src/three/regional/selwynCourt'
import { clockFace, fleche } from '../../client/src/three/regional/selwynFleche'
import { toHall } from '../../client/src/three/regional/selwynHall'
import { streetClear } from '../../client/src/three/streetPlan'

const site = (id: string) => region.buildings.find((b) => b.id === id)!
const way = (id: string) => region.roads.find((f) => f.id === id)!

type Piece = { tint: string; corners: T.Vector3[]; ground: boolean }
/** Every triangle and box in map space, with heights above the foundation. */
function trace(paint: (k: Kit) => void, scope: 'district' | 'building' = 'district') {
  const k = new Kit(scope)
  let base = new T.Matrix4(),
    ground = false
  const tris: Piece[] = [],
    boxes: Piece[] = []
  const move = (p: number[], m = base) => new T.Vector3(p[0], p[1], p[2]).applyMatrix4(m)
  k.at = (x, y, z, yaw, draw) => {
    const before = base
    base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    draw()
    base = before
  }
  k.place = (level, draw) => {
    const before = ground
    ground = level === true
    draw()
    ground = before
  }
  k.tri = (a, b, c, tint) => {
    for (const p of [a, b, c]) assert.ok(p.every(Number.isFinite))
    tris.push({ tint, ground, corners: [move(a), move(b), move(c)] })
  }
  k.convexGround = (points, y, tint) => {
    for (let i = 2; i < points.length; i++)
      tris.push({
        tint,
        ground,
        corners: [points[0], points[i - 1], points[i]].map(([x, z]) => move([x, y, z])),
      })
  }
  k.box = (x, y, z, w, h, d, tint, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, `${tint} ${w} ${h} ${d}`)
    assert.doesNotMatch(tint, /Window:|^sash:|^lattice:/)
    const m = base
      .clone()
      .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z))
    const corners = [-0.5, 0.5].flatMap((u) =>
      [-0.5, 0.5].flatMap((v) => [-0.5, 0.5].map((t) => move([u * w, v * h, t * d], m)))
    )
    boxes.push({ tint, ground, corners })
  }
  k.cyl = k.ball = k.rod = () => {}
  k.sign = () => {}
  paint(k)
  return { tris, boxes }
}

function inside(points: Vec2[], x: number, z: number) {
  let hit = false
  points.forEach(([a, b], i) => {
    const [c, d] = points[(i + 1) % points.length]
    if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) hit = !hit
  })
  return hit
}
function gap(p: Vec2, a: Vec2, b: Vec2) {
  const u = b[0] - a[0],
    v = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v)))
  return Math.hypot(p[0] - a[0] - t * u, p[1] - a[1] - t * v)
}
const edgeGap = (points: Vec2[], x: number, z: number) =>
  Math.min(...points.map((a, i) => gap([x, z], a, points[(i + 1) % points.length])))

/** Highest upward-facing triangle over a point. */
function cover(tris: Piece[], x: number, z: number) {
  let top = -Infinity
  for (const { corners } of tris) {
    const [a, b, c] = corners
    const area = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
    if (area < 1e-6) continue
    const s = ((x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x)) / -area,
      t = ((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x)) / -area
    if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue
    top = Math.max(top, a.y + s * (b.y - a.y) + t * (c.y - a.y))
  }
  return top
}

test('Selwyn Hall, its steps and the Bar supply complete shells and clear arrivals', () => {
  for (const model of [hall, steps, bar]) {
    assert.equal(model.partOf, 'w112682557')
    assert.equal(model.aliases, undefined)
    assert.ok(streetClear(model.view[0], model.view[1], 0.45), model.name)
    for (const scope of ['building', 'district'] as const) {
      const { tris, boxes } = trace((k) => assert.equal(model.mass!(k, site(model.id)), true), scope)
      assert.ok(tris.length + 12 * boxes.length < 72_000, `${model.name} ${tris.length} ${boxes.length}`)
      const paved = [...tris, ...boxes].filter((p) => p.tint === york || p.tint === 'setts:#b9afa1')
      assert.equal(paved.length > 0, scope === 'district' && model !== steps)
      assert.ok(paved.every((p) => p.ground))
    }
  }
})

test('The Hall and Bar roofs close over their mapped plans from above', () => {
  for (const [model, low] of [
    [hall, 6.4],
    [bar, 6.5],
  ] as const) {
    const b = site(model.id)
    // Roof planes alone, so no stack or coping can hide a hole.
    const { tris } = trace((k) => model.mass!(k, b), 'building')
    const planes = tris.filter((p) => /^(slate:|metal:#7c858f|matte:#4e5457)/.test(p.tint))
    const xs = b.points.map((p) => p[0]),
      zs = b.points.map((p) => p[1])
    const holes: string[] = []
    let count = 0
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.57)
      for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.57) {
        if (!inside(b.points, x, z) || edgeGap(b.points, x, z) < 0.6) continue
        const y = cover(planes, x, z)
        if (y < low) holes.push(`${toHall([x, z]).map((v) => v.toFixed(2))} ${y.toFixed(2)}`)
        count++
      }
    assert.deepEqual(holes, [], model.name)
    assert.ok(count > 300)
  }
})

test('The kitchen roof reaches both fronts on Sidgwick Avenue', () => {
  // Every piece here, since the coping closes the last of the slope.
  const { tris } = trace((k) => hall.mass!(k, site(hall.id)), 'building')
  // Hall metres: X runs west from the door and the avenue is towards -Z.
  const planes = tris.map((p) => ({
    ...p,
    corners: p.corners.map((c) => {
      const [x, z] = toHall([c.x, c.z])
      return c.clone().set(x, c.y, z)
    }) as typeof p.corners,
  }))
  for (const [from, to, front] of [
    [-5.8, 5.9, -21.3],
    [6.6, 22.6, -22.5],
  ])
    for (let x = from; x <= to; x += 0.37)
      for (let z = front + 0.12; z < front + 3; z += 0.11)
        assert.ok(cover(planes, x, z) > 6.8, `${x.toFixed(2)} ${z.toFixed(2)}`)
})

test('Three even flights join the mapped step ways to the Hall door', () => {
  const { level, door, risers, upper } = stair
  const rise = level / risers,
    climb = (door - level) / upper
  for (const r of [rise, climb]) assert.ok(r > 0.12 && r < 0.17)
  // The centre line of each flight, in the axes of the Hall front.
  const [foot, head] = way('w138996705').points.map(toHall)
  const [east] = way('w138996710').points.map(toHall)
  const [, hallEnd] = way('w138996697').points.map(toHall)
  const mid = (stair.front + stair.rear) / 2
  for (const p of [foot, head, east]) assert.ok(Math.abs(p[1] - mid) < 0.6)
  assert.ok(Math.abs(foot[0] - (stair.centre + stair.foot)) < 0.5)
  assert.ok(Math.abs(east[0] - (stair.centre - stair.foot)) < 0.5)
  assert.ok(Math.abs(hallEnd[1] - stair.head) < 0.6)
  assert.ok(Math.abs(hallEnd[0] - stair.centre) < 0.3)
  // Treads climb without a gap or a doubled step.
  const { boxes } = trace((k) => steps.mass!(k, site(steps.id)), 'building')
  const tops = [
    ...new Set(
      boxes
        .filter((p) => p.tint === 'stone:#d3ccbf')
        .map((p) => Math.max(...p.corners.map((c) => c.y)).toFixed(3))
    ),
  ]
    .map(Number)
    .sort((a, b) => a - b)
  assert.equal(tops.length, risers + upper)
  tops.reduce((a, b) => {
    assert.ok(b - a > 0.1 && b - a < 0.17, `${a} ${b}`)
    return b
  }, 0)
  assert.ok(Math.abs(tops.at(-1)! - door) < 1e-6)
})

test('The wall, fence and open gates leave the drive and pavement clear', () => {
  const b = site(hall.id)
  const { boxes } = trace((k) => hall.mass!(k, b))
  const outside = boxes.filter((p) => p.corners.every((c) => !inside(b.points, c.x, c.z)))
  const drive = way('w138996735').points
  let near = Infinity
  for (const p of outside)
    for (const c of p.corners) if (c.y < 2.2) near = Math.min(near, gap([c.x, c.z], drive[0], drive[1]))
  assert.ok(near > 0.95 && near < 1.6, `${near}`)
  // Boards stay behind the pavement and stop short of the White Cottage.
  const boards = boxes.filter((p) => p.tint.startsWith('matte:#') && p.ground)
  assert.ok(boards.length > 200)
  for (const c of boards.flatMap((p) => p.corners)) assert.ok(c.x < -697 && c.z < 394.6)
})

test('Four matching dials share fixed hands on the Hall ridge', () => {
  const { tris, boxes } = trace((k) => fleche(k))
  const hands = boxes.filter((p) => p.tint === '#d8c48d')
  assert.equal(hands.length, 8)
  const one = trace((k) => clockFace(k, 0.38))
  assert.equal(tris.filter((p) => p.tint === '#d8c48d').length, one.tris.length * 4)
  for (const p of one.tris)
    for (const c of p.corners) assert.ok(Math.hypot(c.x, c.y) < 0.38 && Math.hypot(c.x, c.y) > 0.24)
  const lowest = Math.min(...tris.flatMap((p) => p.corners.map((c) => c.y)))
  assert.ok(lowest < 13.6, 'The skirt meets both slopes of the roof')
})
