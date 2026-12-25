import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Euler, Matrix4, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import lodgeModel from '../../client/src/three/blocks/w95408670'
import tennis, { corners } from '../../client/src/three/blocks/w95408684'
import queensModel from '../../client/src/three/blocks/w13419053'
import bowls, { plan, sweepLine } from '../../client/src/three/blocks/w1541291997'
import toilets, { doors, roofPlanes } from '../../client/src/three/blocks/w299736826'
import { Kit } from '../../client/src/three/kit'
import { gatePosts, leaves, railing, world } from '../../client/src/three/regional/emmanuelCourt'
import { facePoint, around, piers, queens, stair } from '../../client/src/three/regional/emmanuelQueens'

const models = [queensModel, lodgeModel, tennis, toilets, bowls]
const siteOf = (id: string) => region.buildings.find((b) => b.id === id)!
const span = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])

function toEdge([x, z]: Vec2, [ax, az]: Vec2, [bx, bz]: Vec2) {
  const dx = bx - ax,
    dz = bz - az
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(x - ax - t * dx, z - az - t * dz)
}
const toRing = (p: Vec2, ring: Vec2[]) =>
  Math.min(...ring.map((a, i) => toEdge(p, a, ring[(i + 1) % ring.length])))
function inside([x, z]: Vec2, ring: Vec2[]) {
  let hit = false
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax)) hit = !hit
  })
  return hit
}

/** Paint a model without a renderer. Keep map positions and triangle counts. */
function record(model: (typeof models)[number], scope: 'building' | 'district') {
  const k = new Kit(scope)
  let matrix = new Matrix4(),
    ground = false,
    triangles = 0
  const points: Vector3[] = [],
    dressing: Vector3[] = [],
    boxes: { tint: string; w: number; h: number; p: Vector3 }[] = [],
    signs: string[] = []
  const put = (x: number, y: number, z: number) => {
    const p = new Vector3(x, y, z).applyMatrix4(matrix)
    assert.ok(Number.isFinite(p.x + p.y + p.z), model.id)
    ;(ground ? dressing : points).push(p)
    return p
  }
  k.at = (x, y, z, yaw, paint) => {
    const prior = matrix
    matrix = prior.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    matrix = prior
  }
  k.place = (level, paint) => {
    const prior = ground
    ground = level === true
    paint()
    ground = prior
  }
  k.box = (x, y, z, w, h, d, tint, rx = 0, ry = 0, rz = 0) => {
    assert.ok(w > 0 && h > 0 && d > 0, [model.id, tint, w, h, d].join(' '))
    const turn = new Matrix4().makeRotationFromEuler(new Euler(rx, ry, rz))
    for (const i of [-0.5, 0.5])
      for (const j of [-0.5, 0.5])
        for (const l of [-0.5, 0.5]) {
          const p = new Vector3(i * w, j * h, l * d).applyMatrix4(turn)
          put(x + p.x, y + p.y, z + p.z)
        }
    if (!ground) boxes.push({ tint, w, h, p: new Vector3(x, y, z).applyMatrix4(matrix) })
    triangles += 12
  }
  k.cyl = (x, y, z, _top, _bottom, _h, _tint, sides = 12) => {
    put(x, y, z)
    triangles += 4 * sides
  }
  k.rod = (x, y, z, X, Y, Z, _r, _tint, sides = 8) => {
    put(x, y, z)
    put(X, Y, Z)
    triangles += 4 * sides
  }
  k.ball = (x, y, z) => {
    put(x, y, z)
    triangles += 80
  }
  k.tri = (a, b, c, tint) => {
    const [p, q, r] = [a, b, c].map(([x, y, z]) => put(x, y, z))
    const area = q.clone().sub(p).cross(r.clone().sub(p)).length()
    assert.ok(area > 1e-9, model.id + ' empty triangle in ' + tint)
    triangles++
  }
  k.sign = (x, y, z, _w, _h, text) => {
    put(x, y, z)
    signs.push(text)
  }
  assert.equal(model.mass!(k, siteOf(model.id)), true)
  return { points, dressing, boxes, signs, triangles }
}

test('The Queen’s Building has 28 even bays on its mapped outline', () => {
  assert.equal(piers.length, 29)
  assert.ok(Math.abs(piers.at(-1)! - around) < 1e-9)
  const gaps = piers.slice(1).map((s, i) => s - piers[i])
  assert.ok(Math.min(...gaps) > 2.5 && Math.max(...gaps) < 2.8, gaps.map((g) => g.toFixed(2)).join(' '))
  const ring = siteOf('w13419053').points
  for (let s = 0; s < around; s += 0.25) {
    const [x, , z] = facePoint(s, 0, 0)
    const d = toRing(world(x, z), ring)
    assert.ok(d < 0.5, s + ' is ' + d.toFixed(2) + ' m from the outline')
  }
  // The stair tower stands clear of the oval and inside its own mapped bulge.
  assert.ok(Math.hypot(stair.x - queens.half, stair.z) > queens.radius)
})

test('Both gate leaves fold back and leave a wide way into the court', () => {
  const [[hingeA, tipA], [hingeB, tipB]] = leaves
  assert.deepEqual([hingeA, hingeB], gatePosts)
  assert.ok(span(gatePosts[0], gatePosts[1]) > 3.6)
  for (const tip of [tipA, tipB]) assert.ok(toEdge(tip, hingeA, hingeB) > 1.1)
  for (const [a, b, c, d] of [
    [hingeA, tipA, hingeB, tipB],
    [hingeB, tipB, hingeA, tipA],
  ])
    for (let t = 0; t <= 1; t += 0.1)
      assert.ok(toEdge([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], c, d) > 3)
  assert.deepEqual(railing[0], gatePosts[0])
  const ring = siteOf('w13419053').points
  for (const p of railing) assert.ok(!inside(p, ring) && toRing(p, ring) > 1.7)
})

test('Each arrival stands outdoors and looks at its own wall', () => {
  const names = new Set(models.map((m) => m.name))
  assert.equal(names.size, models.length)
  for (const { id, view } of models) {
    const [x, z, tx, tz] = view as number[]
    for (const b of region.buildings)
      if (Math.abs(b.points[0][0] - x) < 80 && Math.abs(b.points[0][1] - z) < 80)
        assert.ok(!inside([x, z], b.points), id + ' stands in ' + b.id)
    assert.ok(toRing([tx, tz], siteOf(id).points) < 1.6, id)
  }
})

test('Low buildings keep their measured height, budget and outline', () => {
  for (const [model, high, triangles, spill] of [
    [queensModel, 12.1, 60_000, 4.5],
    // The entrance steps stand on their mapped line, outside the footprint.
    [lodgeModel, 8.2, 25_000, 3.8],
    [tennis, 3.4, 2_000, 0.5],
    [toilets, 4.6, 6_000, 0.6],
    [bowls, 4.5, 8_000, 0.8],
  ] as const) {
    const r = record(model, 'building')
    const ring = siteOf(model.id).points
    assert.ok(r.triangles < triangles, model.id + ' has ' + r.triangles + ' triangles')
    const top = Math.max(...r.points.map((p) => p.y))
    assert.ok(top < high && top > high - 1.2, model.id + ' is ' + top.toFixed(2) + ' m high')
    assert.ok(Math.min(...r.points.map((p) => p.y)) > -0.8, model.id)
    for (const p of r.points) {
      const d = toRing([p.x, p.z], ring)
      assert.ok(d < spill || inside([p.x, p.z], ring), [model.id, p.x, p.y, p.z, d].join(' '))
    }
    assert.equal(r.dressing.length, 0, model.id + ' bakes paving into its own model')
  }
  // The court, the pavement and the slabs belong to the district only.
  for (const model of [queensModel, toilets, bowls])
    assert.ok(record(model, 'district').dressing.length > 0, model.id)
})

test('The tennis room and pavilion follow every mapped corner', () => {
  const place = (points: (readonly [number, number])[], [ox, oz]: Vec2, yaw: number) =>
    points.map(
      ([x, z]): Vec2 => [ox + x * Math.cos(yaw) + z * Math.sin(yaw), oz - x * Math.sin(yaw) + z * Math.cos(yaw)]
    )
  for (const p of place(corners, [507.5, -41], Math.atan2(-6.3, -6.9)))
    assert.ok(Math.min(...tennisRing.map((q) => span(p, q))) < 0.1, p.join(' '))
  for (const p of place(plan, [509.3, -124.9], 1.892))
    assert.ok(Math.min(...bowlsRing.map((q) => span(p, q))) < 0.1, p.join(' '))
  // The slate roof gets steeper from the eaves to the ridge.
  const slopes = sweepLine.slice(1).map(([out, y], i) => (y - sweepLine[i][1]) / (sweepLine[i][0] - out))
  for (let i = 1; i < slopes.length; i++) assert.ok(slopes[i] > slopes[i - 1] * 1.4)
  assert.deepEqual(record(bowls, 'building').signs, ['CITY OF', 'CAMBRIDGE', 'BOWLS', 'CLUB'])
})
const tennisRing = siteOf('w95408684').points,
  bowlsRing = siteOf('w1541291997').points

test('The toilet roof closes at every hip, ridge and valley', () => {
  const uses = new Map<string, number>()
  const name = (p: number[]) => p.map((v) => v.toFixed(3)).join(',')
  for (const { face } of roofPlanes()) {
    face.forEach((p, i) => {
      const key = [name(p), name(face[(i + 1) % face.length])].sort().join(' ')
      uses.set(key, (uses.get(key) ?? 0) + 1)
    })
    for (let i = 2; i < face.length; i++) {
      const [a, b, c] = [face[0], face[i - 1], face[i]].map((p) => new Vector3(...p))
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
      assert.ok(n.y > 0.6 && n.y < 0.9, 'slope ' + n.y)
    }
  }
  const open = [...uses].filter(([, n]) => n === 1).map(([key]) => key)
  assert.equal(open.length, 6)
  // Only the six eaves may stay open.
  for (const key of open)
    assert.ok(key.split(' ').every((p) => Math.abs(Number(p.split(',')[1]) - 2.43) < 0.01))
  assert.ok([...uses.values()].every((n) => n < 3))
})

test('Five green doors stand apart on Drummer Street', () => {
  assert.equal(doors.length, 5)
  for (let i = 1; i < doors.length; i++) {
    const [a, w] = doors[i - 1],
      [b, v] = doors[i]
    assert.ok(b - a - (w + v) / 2 > 0.7)
  }
  const ring = siteOf('w299736826').points
  const leaf = record(toilets, 'building').boxes.filter(
    (b) => b.tint.startsWith('enamel:') && b.h > 1.8 && b.w > 0.7
  )
  assert.equal(leaf.length, 5)
  for (const { p } of leaf)
    assert.ok(toEdge([p.x, p.z], [487.4, -123.7], [501.3, -117.2]) < 0.3 && toRing([p.x, p.z], ring) < 0.3)
})
