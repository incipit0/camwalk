import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { Matrix4, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import room from '../../client/src/three/blocks/w160958895'
import library from '../../client/src/three/blocks/w1203813629'
import hall from '../../client/src/three/blocks/w121541418'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { Kit } from '../../client/src/three/kit'
import { inFrame, plane, shapedWall, type Point } from '../../client/src/three/regional/newnhamLibrary'
import { occupies, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const site = (id: string) => region.buildings.find((b) => b.id === id)!
type Box = { m: Matrix4; size: Point; finish: string; ground: boolean }
type Face = { p: Vector3[]; finish: string }

// Record the pieces in map metres instead of building meshes.
function pieces(model: BuildingDetail, scope: 'building' | 'district' = 'building') {
  const k = new Kit(scope)
  const inner = k as unknown as { base: Matrix4; level: true | number }
  const boxes: Box[] = [],
    faces: Face[] = []
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, finish)
    if (rx || rz) return
    const m = inner.base.clone().multiply(new Matrix4().makeRotationY(ry).setPosition(x, y, z))
    boxes.push({ m, size: [w, h, d], finish, ground: inner.level === true })
  }
  k.tri = (a, b, c, finish) => {
    faces.push({ p: [a, b, c].map((v) => new Vector3(...v).applyMatrix4(inner.base)), finish })
  }
  assert.equal(model.mass!(k, site(model.id)), true)
  return { boxes, faces }
}

// Highest surface over one point, from cut panels and upright boxes.
function cover({ boxes, faces }: ReturnType<typeof pieces>, x: number, z: number) {
  let top = -1
  for (const { p } of faces) {
    const [a, b, c] = p
    const det = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)
    if (Math.abs(det) < 1e-6) continue
    const u = ((x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x)) / det
    const v = ((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x)) / det
    if (u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001)
      top = Math.max(top, a.y + u * (b.y - a.y) + v * (c.y - a.y))
  }
  for (const { m, size } of boxes) {
    const q = new Vector3(x, 0, z).applyMatrix4(m.clone().invert())
    if (Math.abs(q.x) <= size[0] / 2 && Math.abs(q.z) <= size[2] / 2)
      top = Math.max(top, m.elements[13] + size[1] / 2)
  }
  return top
}

function within(ring: Vec2[], x: number, z: number) {
  let odd = false
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    if (b > z !== d > z && x < a + ((z - b) / (d - b)) * (c - a)) odd = !odd
  })
  return odd
}

test('The roofs of Sidgwick Hall and both libraries leave no hole over the mapped outline', () => {
  for (const [model, low, high] of [
    [hall, 2.6, 14.6],
    [library, 1.6, 10.4],
    [room, 4.8, 8.4],
  ] as const) {
    const found = pieces(model),
      ring = site(model.id).points
    const xs = ring.map((p) => p[0]),
      zs = ring.map((p) => p[1])
    let points = 0,
      open = 0
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.83)
      for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.83) {
        const clear = [
          [0, 0],
          [0.45, 0],
          [-0.45, 0],
          [0, 0.45],
          [0, -0.45],
        ]
        if (!clear.every(([u, v]) => within(ring, x + u, z + v))) continue
        // The main range stands back from the garden gables, and the bowed
        // room rounds off the southern corner of its mapped rectangle.
        if (model === hall && !within(ring, x - 0.07, z + 1.05)) continue
        // The mapped projection on the avenue is a walled yard, open above.
        if (model === library && z < 409.2 && x > -640 && x < -636) continue
        // The shingled bay beside the old gable is set back as far as the
        // corner of the next building.
        if (model === library && z < 409.3 && x < -671.4) continue
        points++
        const y = cover(found, x, z)
        assert.ok(y < high, model.name + ' is too tall at ' + [x, z])
        if (y < low) open++
      }
    assert.ok(points > 90, model.name)
    assert.equal(open, 0, model.name)
  }
})

test('Roof slopes face the sky and cut brick keeps one winding', () => {
  for (const model of [hall, library, room])
    for (const { p, finish } of pieces(model).faces) {
      const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]))
      assert.ok(n.length() > 1e-6, model.name + ' has an empty face in ' + finish)
      if (finish.startsWith('slate:')) assert.ok(n.normalize().y > 0.3, model.name)
    }
  const k = new Kit('building')
  let area = 0
  k.tri = (a, b, c) => {
    if (a[2] === 0.1 && b[2] === 0.1 && c[2] === 0.1)
      area += ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2
  }
  const profile: Vec2[] = [
    [2, 0],
    [2, 1],
    [1, 1],
    [0, 3],
  ]
  shapedWall(k, profile, 0.1, -0.2, 'brick:#ffffff')
  assert.ok(Math.abs(area - 6) < 1e-9)
})

test('A sloping panel measures its courses in metres and level with the eaves', () => {
  const k = new Kit('building')
  let checked = 0
  k.tri = (a, b, c, _finish, uv) => {
    for (const [p, q, s, t] of [
      [a, b, uv![0], uv![1]],
      [b, c, uv![1], uv![2]],
    ] as [Point, Point, Vec2, Vec2][]) {
      assert.ok(
        Math.abs(Math.hypot(...p.map((v, i) => v - q[i])) - Math.hypot(s[0] - t[0], s[1] - t[1])) < 1e-9
      )
      if (p[1] === q[1]) assert.ok(Math.abs(s[1] - t[1]) < 1e-9)
      checked++
    }
  }
  const slope: Point[] = [
    [0, 7, 0],
    [5, 7, 1],
    [4.2, 12, -3],
    [-0.8, 12, -4],
  ]
  plane(k, slope, 'slate:#ffffff')
  plane(k, slope.reverse(), 'slate:#ffffff')
  assert.equal(checked, 8)
})

test('Katharine Stephen Room has sixteen level bands around two clear windows in each gable', () => {
  const { boxes } = pieces(room)
  const walls = boxes.filter((b) => /^(brick|stock):/.test(b.finish))
  const tops = new Map<string, string>()
  for (const b of walls) {
    const top = (b.m.elements[13] + b.size[1] / 2).toFixed(3)
    assert.equal(tops.get(top) ?? b.finish, b.finish)
    tops.set(top, b.finish)
  }
  assert.equal(tops.size, 16)
  const order = [...tops].sort((a, b) => +b[0] - +a[0]).map(([, f]) => f.split(':')[0])
  assert.deepEqual(
    order,
    order.map((_, i) => (i % 2 ? 'stock' : 'brick'))
  )
  const glass = boxes.filter((b) => b.finish.startsWith('glass:'))
  assert.equal(glass.length, 4)
  for (const g of glass)
    for (const u of [-0.4, 0, 0.4]) {
      const p = new Vector3(u, 0, 0.1).applyMatrix4(g.m)
      for (const { m, size } of walls) {
        const q = p.clone().applyMatrix4(m.clone().invert())
        assert.ok([q.x, q.y, q.z].some((v, i) => Math.abs(v) > size[i] / 2 + 1e-6))
      }
    }
})

test('The street wall stands behind the pavement and belongs to the avenue only', () => {
  assert.equal(pieces(library).boxes.filter((b) => b.ground).length, 0)
  const wall = pieces(library, 'district').boxes.filter((b) => b.ground)
  assert.ok(wall.length > 30)
  const outline = site(library.id)
  for (const { m, size } of wall)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const p = new Vector3((s * size[0]) / 2, 0, (t * size[2]) / 2).applyMatrix4(m)
        assert.ok(walkHeight(p.x, p.z) - terrainHeight(p.x, p.z) < 0.02, 'On the pavement at ' + [p.x, p.z])
        assert.ok(!within(outline.points, p.x, p.z) || p.z > 406.9)
      }
})

test('Each entrance view stands on clear ground and the straight frame keeps the outline', () => {
  for (const model of [hall, library, room]) {
    const [x, z, u, v] = model.view
    assert.ok(streetClear(x, z, 0.45), model.name)
    assert.ok(occupies(u, v, site(model.id), 1.6), model.name)
    inFrame(new Kit('building'), site(model.id), 0, 1, (ring) => {
      assert.ok(Math.abs(ring[1][1]) < 1e-9 && ring[1][0] > 0)
      site(model.id).points.forEach((p, i, all) => {
        const q = all[(i + 1) % all.length],
          [a, b] = [ring[i], ring[(i + 1) % ring.length]]
        assert.ok(Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - Math.hypot(a[0] - b[0], a[1] - b[1])) < 1e-9)
      })
    })
  }
})
