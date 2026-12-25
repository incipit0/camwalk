import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, BoxGeometry, Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import coachHouse from '../../client/src/three/blocks/w160958906'
import oldHall from '../../client/src/three/blocks/w121538874'
import pfeiffer from '../../client/src/three/blocks/w160958904'
import { Kit } from '../../client/src/three/kit'
import { arch, gates, plane, toMap, type P2, type P3 } from '../../client/src/three/regional/newnhamGate'
import { streetClear } from '../../client/src/three/streetPlan'

type Face = { points: [Vector3, Vector3, Vector3]; finish: string }
type Pane = { matrix: Matrix4; w: number; h: number; d: number }
const models = [pfeiffer, oldHall, coachHouse]

// Every box and separate triangle in the shared plan of the three
// buildings, where X runs east from the arch and Z runs south.
const corners = new BoxGeometry()
function record(paint: (k: Kit) => void, scope: 'building' | 'district' = 'building') {
  const k = new Kit(scope)
  const faces: Face[] = [],
    panes: Pane[] = []
  let base = new Matrix4()
  k.at = (x, y, z, yaw, paint) => {
    const before = base
    base = before.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    base = before
  }
  k.tri = (a, b, c, finish, coords = []) => {
    const points = [a, b, c].map((p) => new Vector3(...p).applyMatrix4(base)) as Face['points']
    assert.ok(points.every((p) => p.toArray().every(Number.isFinite)))
    assert.ok(coords.flat().every(Number.isFinite), `${finish} has no texture direction at ${a}`)
    faces.push({ points, finish })
  }
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, `${finish} box at ${x}, ${y}`)
    const turn = new Quaternion().setFromEuler(new Euler(rx, ry, rz))
    const matrix = base
      .clone()
      .multiply(new Matrix4().compose(new Vector3(x, y, z), turn, new Vector3(1, 1, 1)))
    if (/^(glass|leaded):/.test(finish) && d < 0.05 && w > 0.3) panes.push({ matrix, w, h, d })
    const size = new Matrix4().makeScale(w, h, d).premultiply(matrix)
    const { position } = corners.attributes
    const v = Array.from({ length: position.count }, (_, i) =>
      new Vector3().fromBufferAttribute(position, i).applyMatrix4(size)
    )
    const index = corners.index!.array
    for (let i = 0; i < index.length; i += 3)
      faces.push({ points: [v[index[i]], v[index[i + 1]], v[index[i + 2]]], finish })
  }
  const place = (p: P3) => {
    const v = new Vector3(...p).applyMatrix4(base)
    assert.ok(v.toArray().every(Number.isFinite))
    return v
  }
  let top = 0
  k.rod = (x, y, z, X, Y, Z) => {
    top = Math.max(top, place([x, y, z]).y, place([X, Y, Z]).y)
  }
  k.cyl = (x, y, z, a, b, h) => {
    assert.ok(Math.max(a, b) > 0 && h > 0)
    place([x, y, z])
  }
  k.ball = (x, y, z) => void place([x, y, z])
  k.sign = () => {}
  paint(k)
  // Undo the turn of the plan.
  const [x0, z0] = toMap(0, 0),
    [x1, z1] = toMap(1, 0)
  const undo = new Matrix4()
    .makeRotationY(Math.atan2(z0 - z1, x1 - x0))
    .setPosition(x0, 0, z0)
    .invert()
  if (base.equals(new Matrix4()))
    for (const v of new Set([...faces.flatMap((f) => f.points)])) v.applyMatrix4(undo)
  for (const p of panes) p.matrix.premultiply(undo)
  return { faces, panes, top }
}
const drawn = new Map(
  models.map((model) => {
    const site = region.buildings.find((b) => b.id === model.id)!
    return [model.id, record((k) => assert.equal(model.mass!(k, site), true))]
  })
)
const facesOf = (id: string) => drawn.get(id)!.faces

function meet([a, b, c]: Face['points'], from: Vector3, way: Vector3, reach: number) {
  // Distance along a ray to one triangle, seen from either side.
  const e = new Vector3().subVectors(b, a),
    f = new Vector3().subVectors(c, a)
  const p = new Vector3().crossVectors(way, f),
    det = e.dot(p)
  if (Math.abs(det) < 1e-9) return
  const s = new Vector3().subVectors(from, a),
    u = s.dot(p) / det
  if (u < 0 || u > 1) return
  const q = s.cross(e),
    v = way.dot(q) / det
  if (v < 0 || u + v > 1) return
  const t = f.dot(q) / det
  return t > 0 && t < reach ? t : undefined
}

test('One building owns the gatehouse, and Old Hall stops short of it', () => {
  const range = (id: string, axis: 'x' | 'z') => {
    const at = facesOf(id).flatMap((f) => f.points.map((p) => p[axis]))
    return [at.reduce((a, b) => Math.min(a, b)), at.reduce((a, b) => Math.max(a, b))]
  }
  assert.ok(range(oldHall.id, 'z')[0] > 6.9)
  // The south turrets reach across the mapped line through the arch.
  assert.ok(range(pfeiffer.id, 'z')[1] > 7 && range(pfeiffer.id, 'z')[1] < 8.6)
  assert.ok(facesOf(pfeiffer.id).some((f) => f.finish.startsWith('setts:')) === false)
  assert.ok(range(coachHouse.id, 'x')[0] > 6.6)
  // The vane is the highest point of all three.
  const tops = models.map((m) => drawn.get(m.id)!.top)
  assert.equal(Math.max(...tops), tops[0])
  assert.ok(tops[0] > 19 && tops[0] < 20)
})

test('The walls stand on the mapped outlines', () => {
  const plans = models.map((m) => region.buildings.find((b) => b.id === m.id)!.points)
  const outline = plans.flatMap((points) => points.map((a, i) => [a, points[(i + 1) % points.length]] as const))
  const inside = ([x, z]: P2, points: P2[]) =>
    points.reduce((odd, [a, b], i) => {
      const [c, d] = points[(i + 1) % points.length]
      return b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b) ? !odd : odd
    }, false)
  const away = ([x, z]: P2) =>
    outline.reduce((best, [a, b]) => {
      const u = b[0] - a[0],
        v = b[1] - a[1]
      const t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)))
      return Math.min(best, Math.hypot(a[0] + t * u - x, a[1] + t * v - z))
    }, Infinity)
  for (const model of models) {
    let feet = 0
    for (const { points, finish } of facesOf(model.id)) {
      if (!finish.startsWith('brick:')) continue
      for (const p of points) {
        if (p.y > 0) continue
        feet++
        const at = toMap(p.x, p.z)
        if (plans.some((points) => inside(at, points))) continue
        const d = away(at)
        assert.ok(d < 1.1, `${model.id} wall at ${p.x.toFixed(2)}, ${p.z.toFixed(2)} is ${d.toFixed(2)} m out`)
      }
    }
    assert.ok(feet > 50)
  }
})

test('No roof has a hole', () => {
  // Look straight down on a fine grid inside each range.
  for (const [id, x0, x1, z0, z1, floor] of [
    [pfeiffer.id, -6.2, 5.2, -7.1, 7.1, 11.5],
    [pfeiffer.id, -6.7, 5.2, -19.7, -7.4, 7],
    [oldHall.id, -6.4, 4.9, 7.7, 12.3, 7],
    [oldHall.id, -23.6, 5.1, 21.9, 35.5, 10.8],
    // The court cuts into the corner between these two.
    [oldHall.id, -24.4, -15, 11.7, 17.6, 11.9],
    [oldHall.id, -24.4, -16.7, 17.6, 23.4, 11.9],
    [oldHall.id, -6.4, 5.1, 12.7, 21.5, 11.9],
    [coachHouse.id, 8.6, 22.2, 13.4, 19.9, 4.6],
    [coachHouse.id, 7.3, 22.2, 13, 13.3, 3.5],
    [coachHouse.id, 7.3, 16.7, 9.1, 13, 2.4],
  ] as const) {
    const step = 0.31,
      nx = Math.floor((x1 - x0) / step),
      nz = Math.floor((z1 - z0) / step)
    const heights = new Float32Array((nx + 1) * (nz + 1)).fill(-9)
    for (const { points } of facesOf(id)) {
      const [a, b, c] = points
      const area = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)
      if (Math.abs(area) < 1e-7) continue
      const low = (p: number, q: number, r: number, from: number) =>
        Math.max(0, Math.ceil((Math.min(p, q, r) - from) / step))
      const high = (p: number, q: number, r: number, from: number, n: number) =>
        Math.min(n, Math.floor((Math.max(p, q, r) - from) / step))
      for (let j = low(a.z, b.z, c.z, z0); j <= high(a.z, b.z, c.z, z0, nz); j++)
        for (let i = low(a.x, b.x, c.x, x0); i <= high(a.x, b.x, c.x, x0, nx); i++) {
          const x = x0 + i * step - a.x,
            z = z0 + j * step - a.z
          const u = (x * (c.z - a.z) - z * (c.x - a.x)) / area,
            v = (z * (b.x - a.x) - x * (b.z - a.z)) / area
          if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
          const y = a.y + u * (b.y - a.y) + v * (c.y - a.y),
            n = j * (nx + 1) + i
          if (y > heights[n]) heights[n] = y
        }
    }
    heights.forEach((y, n) => {
      const x = x0 + (n % (nx + 1)) * step,
        z = z0 + Math.floor(n / (nx + 1)) * step
      assert.ok(y > floor, `${id} is open to ${y.toFixed(1)} m at ${x.toFixed(2)}, ${z.toFixed(2)}`)
    })
  }
})

test('No brickwork or roof covers a window', () => {
  for (const model of models) {
    const { faces, panes } = drawn.get(model.id)!
    assert.ok(panes.length > 10)
    const solid = faces
      .filter((f) => /^(brick|plaster|slate|metal):/.test(f.finish))
      .map(({ points }) => ({ points, box: new Box3().setFromPoints(points) }))
    for (const { matrix, w, h, d } of panes) {
      const way = new Vector3(0, 0, 1).transformDirection(matrix)
      const spots = [
        [0.21, 0.23],
        [-0.21, 0.23],
        [0.21, -0.23],
        [-0.21, -0.23],
      ].map(([u, v]) => new Vector3(u * w, v * h, d / 2 + 0.001).applyMatrix4(matrix))
      const reach = new Box3().setFromPoints(spots.flatMap((s) => [s, s.clone().addScaledVector(way, 0.6)]))
      const near = solid.filter((f) => f.box.intersectsBox(reach))
      const hidden = spots.filter((s) => near.some((f) => meet(f.points, s, way, 0.6) !== undefined))
      const { x, y, z } = spots[0]
      assert.ok(
        hidden.length < 2,
        `${model.id} window near ${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)} is covered`
      )
    }
  }
})

test('The court shows through the shut gates, and nothing else stands in the arch', () => {
  let blocked = 0,
    rays = 0
  const near = facesOf(pfeiffer.id).filter(({ points }) =>
    points.some((p) => p.x > -7 && p.x < 6.5 && Math.abs(p.z) < 2.8 && p.y < 4)
  )
  const way = new Vector3(-1, 0, 0)
  for (let y = 0.35; y < 2.5; y += 0.131)
    for (let z = -2.1; z <= 2.1; z += 0.137) {
      const from = new Vector3(7, y, z)
      const hits = near.map((f) => meet(f.points, from, way, 14)).filter((t) => t !== undefined)
      rays++
      if (hits.length) blocked++
      // The gates stand in one plane just inside the east arch.
      for (const t of hits) assert.ok(7 - t > 5.1 && 7 - t < 5.6, `Something at ${7 - t}, ${y}, ${z}`)
    }
  assert.ok(blocked / rays > 0.25 && blocked / rays < 0.7, `${blocked} of ${rays} rays are blocked`)
  // The scrolls all stay under the curve of the arch.
  const k = new Kit('building')
  k.box = () => {}
  const r = ((arch.w / 2) ** 2 + arch.rise ** 2) / (2 * arch.rise)
  let scrolls = 0
  k.tri = (...points) => {
    scrolls++
    for (const [x, y] of points.slice(0, 3) as P3[]) {
      assert.ok(Math.abs(x) < arch.w / 2 && y > 0)
      assert.ok(y < arch.spring + arch.rise - r + Math.sqrt(r * r - x * x), `A scroll reaches ${x}, ${y}`)
    }
  }
  gates(k)
  assert.ok(scrolls > 1000)
})

test('Brick courses and tiles keep their size on a slope', () => {
  const k = new Kit('building')
  let count = 0
  k.tri = (a, b, c, _finish, uv) => {
    count++
    const points = [a, b, c]
    for (const [i, j] of [
      [0, 1],
      [1, 2],
      [2, 0],
    ]) {
      const [p, q] = [points[i], points[j]]
      const solid = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
      const flat = Math.hypot(uv![i][0] - uv![j][0], uv![i][1] - uv![j][1])
      assert.ok(Math.abs(solid - flat) < 1e-6)
    }
    // Courses climb the slope.
    const [low, high] = a[1] < c[1] ? [0, 2] : [2, 0]
    if (points[low][1] < points[high][1]) assert.ok(uv![high][1] > uv![low][1])
  }
  for (const [x, z] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.6, 0.8],
  ])
    for (const rise of [0, 0.7, 2.6]) {
      const at = (u: number, v: number): P3 => [3 + x * v - z * u, 5 - rise * v, z * v + x * u]
      plane(k, [at(0, 1), at(4, 1), at(4, 0), at(0, 0)], 'slate:#d9a48c')
    }
  assert.equal(count, 30)
})

test('Both scopes draw, and each saved view starts in the open', () => {
  for (const model of models) {
    assert.ok(streetClear(model.view[0], model.view[1], 0.45), model.id)
    const site = region.buildings.find((b) => b.id === model.id)!
    const { faces } = record((k) => assert.equal(model.mass!(k, site), true), 'district')
    // Paving belongs to the district only.
    assert.equal(
      faces.some((f) => f.finish.startsWith('setts:')),
      model === pfeiffer
    )
    const low = faces.reduce((a, f) => Math.min(a, ...f.points.map((p) => p.y)), 9)
    assert.ok(low > -0.36 && low < -0.2)
  }
})
