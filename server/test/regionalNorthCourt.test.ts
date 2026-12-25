import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import northCourt from '../../client/src/three/blocks/w161131041'
import { Kit } from '../../client/src/three/kit'
import { stonework } from '../../client/src/three/regional/emmanuelStone'
import { face, pane, pierced, rough, tile, white } from '../../client/src/three/regional/northCourt'
import { streetClear } from '../../client/src/three/streetPlan'

const site = region.buildings.find((f) => f.id === northCourt.id)!
type Triangle = { points: Vector3[]; finish: string }

function survey(scope: 'building' | 'district') {
  const k = new Kit(scope)
  const place = () => (k as unknown as { base: Matrix4 }).base
  const triangles: Triangle[] = [],
    boxes: { at: Vector3; size: number[]; finish: string }[] = [],
    rods: { a: Vector3; b: Vector3; finish: string }[] = []
  const signs: string[] = []
  k.tri = (a, b, c, finish) => {
    triangles.push({ points: [a, b, c].map((p) => new Vector3(...p).applyMatrix4(place())), finish })
  }
  k.box = (x, y, z, w, h, d, finish) => {
    assert.ok(Math.min(w, h, d) > 0, `flat box of ${finish}`)
    boxes.push({ at: new Vector3(x, y, z).applyMatrix4(place()), size: [w, h, d], finish })
  }
  k.rod = (x, y, z, u, v, w, _r, finish) => {
    rods.push({
      a: new Vector3(x, y, z).applyMatrix4(place()),
      b: new Vector3(u, v, w).applyMatrix4(place()),
      finish,
    })
  }
  k.sign = (_x, _y, _z, _w, _h, text) => {
    signs.push(text)
  }
  assert.equal(northCourt.mass!(k, site), true)
  return { triangles, boxes, rods, signs }
}
const up = ([a, b, c]: Vector3[]) => (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
function over([a, b, c]: Vector3[], x: number, z: number) {
  const side = (p: Vector3, q: Vector3) => (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x)
  const s = [side(a, b), side(b, c), side(c, a)]
  return s.every((v) => v >= -1e-6) || s.every((v) => v <= 1e-6)
}
function clearance(x: number, z: number) {
  let inside = false,
    gap = Infinity
  site.points.forEach(([a, b], i) => {
    const [c, d] = site.points[(i + 1) % site.points.length]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
    const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
    gap = Math.min(gap, Math.hypot(x - a - t * (c - a), z - b - t * (d - b)))
  })
  return inside ? gap : -gap
}

// The foot of each tower on the mapped outline.
const towers = [1, 5, 9, 13, 18, 22, 26].map((i) => {
  const [a, b] = [site.points[i], site.points[i + 3]]
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  return {
    x: (a[0] + b[0]) / 2,
    z: (a[1] + b[1]) / 2,
    // Along the wall, and out towards the court.
    along: [(b[0] - a[0]) / w, (b[1] - a[1]) / w],
    out: [-(b[1] - a[1]) / w, (b[0] - a[0]) / w],
  }
})

test('Stone sheets keep their openings, face outdoors and carry metre-scale courses', () => {
  const k = new Kit('building')
  let area = 0
  k.tri = (a, b, c) => {
    if (a[2] !== 0 || b[2] !== 0 || c[2] !== 0) return
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    assert.ok(cross > 0)
    area += cross / 2
  }
  const holes = [
    { x: -1, w: 1.2, sill: 0.5, head: 2 },
    { x: 1.1, w: 0.8, sill: 1, head: 2.5 },
    // A doorway starts at the foot of the wall.
    { x: 2.5, w: 1, sill: 0, head: 2.1 },
  ]
  pierced(k, -4, 4, 0, 3, 0, 'stone:#ffffff', holes, 0.2)
  assert.ok(Math.abs(area - (24 - 1.8 - 1.2 - 2.1)) < 1e-6)

  k.tri = (a, b, c, _finish, uv) => {
    const [p, q, r] = [a, b, c].map((v) => new Vector3(...v))
    assert.ok(q.clone().sub(p).cross(r.clone().sub(p)).y > 0)
    const size = (i: number, j: number) => Math.hypot(uv![i][0] - uv![j][0], uv![i][1] - uv![j][1])
    assert.ok(Math.abs(size(0, 1) - p.distanceTo(q)) < 1e-6)
    assert.ok(Math.abs(size(1, 2) - q.distanceTo(r)) < 1e-6)
  }
  // A notched pitch, as at the foot of the swept hip.
  face(
    k,
    [
      [0, 0, 0],
      [6, 0, 0],
      [6, 4, -4],
      [2, 4, -4],
      [2, 2, -2],
      [0, 2, -2],
    ],
    tile
  )
})

test('Every wing of North Court is closed by tiles facing the sky', () => {
  const { triangles } = survey('building')
  const roof = triangles.filter((t) => t.finish === tile)
  assert.ok(roof.length > 60)
  for (const { points } of roof) assert.ok(up(points) > 0)
  const tops = triangles.filter((t) => t.finish === tile || t.finish === 'metal:#8b8d8b')
  let samples = 0
  for (let x = 389; x < 465; x += 0.9)
    for (let z = -143; z < -84; z += 0.9) {
      // Parapets and coped gables cover the outer 60 cm of the plan.
      if (clearance(x, z) < 0.62) continue
      // Solid ashlar heads fill the gutter behind the staircase towers.
      if (towers.some((t) => Math.hypot(t.x - x, t.z - z) < 1.9)) continue
      samples++
      assert.ok(
        tops.some((t) => over(t.points, x, z)),
        `open roof at ${x.toFixed(1)}, ${z.toFixed(1)}`
      )
    }
  assert.ok(samples > 900)
  const high = Math.max(...roof.flatMap((t) => t.points.map((p) => p.y)))
  assert.ok(high > 15.6 && high < 16)
})

test('North Court has seven clear staircase doors and white dormers only on the court side', () => {
  const { boxes, rods, signs } = survey('district')
  const leaves = boxes.filter((b) => b.finish === '#4a3526' && b.size[0] > 1.3 && b.size[1] > 2)
  assert.equal(leaves.length, 7)
  for (const { x, z, along, out } of towers) {
    assert.ok(leaves.some(({ at }) => Math.hypot(at.x - x, at.z - z) < 1))
    // No cycle hoop or lawn kerb stands in front of a door.
    for (const p of [
      ...rods.filter((r) => r.b.y < 1).map((r) => r.b),
      ...boxes.filter((b) => b.at.y < 0.06).map((b) => b.at),
    ]) {
      const dx = p.x - x,
        dz = p.z - z
      const u = dx * along[0] + dz * along[1],
        v = dx * out[0] + dz * out[1]
      assert.ok(v < 1.3 || v > 3.3 || Math.abs(u) > 1.1, `blocked at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
    }
  }
  const sills = boxes.filter((b) => b.finish === white && b.size[0] > 1.7 && b.size[1] < 0.125)
  assert.equal(sills.length, 11)
  for (const { at } of sills) assert.ok(clearance(at.x, at.z) > 0)
  assert.deepEqual(signs, ['EMMANUEL STREET'])
  assert.ok(streetClear(northCourt.view[0], northCourt.view[1], 0.45))
})

test('Rainwater pipes run between the windows on every wing', () => {
  const { triangles, rods } = survey('building')
  const panes = triangles.filter((t) => t.finish === pane)
  // Full-height pipes only, at least 5 m from foot to hopper.
  const pipes = rods.filter((r) => r.finish.startsWith('metal:') && r.b.y - r.a.y > 5)
  assert.ok(panes.length > 200 && pipes.length > 20)
  for (const { a } of pipes)
    for (const { points } of panes) {
      const flat = points.map((p) => p.clone().setY(0))
      const [p, q] = flat[0].distanceTo(flat[1]) > 0.01 ? flat : [flat[0], flat[2]]
      const along = q.clone().sub(p),
        off = a.clone().setY(0).sub(p)
      const t = Math.max(0, Math.min(1, off.dot(along) / along.lengthSq()))
      const gap = off.distanceTo(along.multiplyScalar(t))
      assert.ok(gap > 0.38, `pipe at ${a.x.toFixed(1)}, ${a.z.toFixed(1)}: ${gap.toFixed(2)}`)
    }
})

test('Split stone takes its own course height and light on a shared scan', () => {
  const k = new Kit('building')
  const seen: { uv?: [number, number][]; shade?: number[] }[] = []
  k.tri = (_a, _b, _c, _finish, uv, shade) => {
    seen.push({ uv, shade })
  }
  for (const finish of [rough, 'stone:#ffffff']) stonework(k).tri([0, 0, 0], [1, 0, 0], [1, 1, 0], finish)
  const [stone, other] = seen
  // The scan has 29 courses in 3.45 m. They come out at 6 to 7 cm.
  const course = 3.45 / 29 / stone.uv![2][1]
  assert.ok(course > 0.055 && course < 0.07, String(course))
  assert.ok(stone.shade!.every((s) => s > 1))
  assert.deepEqual(other, { uv: undefined, shade: undefined })
})

test('The court paving, kerb and hoops stay with the district', () => {
  const paving = (scope: 'building' | 'district') =>
    survey(scope).triangles.filter((t) => t.finish.startsWith('herringbone:'))
  assert.equal(paving('building').length, 0)
  const setts = paving('district')
  assert.ok(setts.length > 10)
  for (const { points } of setts) assert.ok(up(points) > 0)
  // The lawn stays grass, and the way in from the gate is paved.
  assert.ok(!setts.some((t) => over(t.points, 423, -93)))
  assert.ok(setts.some((t) => over(t.points, 436.5, -77)))
})
