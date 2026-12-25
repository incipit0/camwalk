import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BoxGeometry,
  BufferGeometry,
  Euler,
  Float32BufferAttribute,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  Raycaster,
  Vector3,
} from 'three'
import { withinCity } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import regionalBlockViews from '../../client/src/geo/regionalBlockViews.json'
import { Kit } from '../../client/src/three/kit'
import { gables } from '../../client/src/three/regional/perneGables'
import { house } from '../../client/src/three/regional/perneHouses'
import {
  centre,
  perneRoundabout,
  radius,
  splitterIslands,
  splitters,
} from '../../client/src/three/regional/perneRoundabout'
import { terrace } from '../../client/src/three/regional/perneTerrace'
import { villas } from '../../client/src/three/regional/perneVillas'
import { scenery, type Scenery } from '../../client/src/three/regional/scenery'

const site = (id: string) => region.buildings.find((b) => b.id === id)!
// Each model with the ends of its street front.
const models: [Scenery, number, number][] = [
  [terrace, 13, 14],
  [gables, 1, 2],
  [villas, 1, 2],
]
const inside = ([x, z]: Vec2, ring: Vec2[]) =>
  ring.reduce((odd, [x0, z0], i) => {
    const [x1, z1] = ring[(i + 1) % ring.length]
    return z0 > z !== z1 > z && x < x0 + ((z - z0) / (z1 - z0)) * (x1 - x0) ? !odd : odd
  }, false)
const gap = ([x, z]: Vec2, ring: Vec2[]) =>
  Math.min(
    ...ring.map(([x0, z0], i) => {
      const [x1, z1] = ring[(i + 1) % ring.length]
      const [dx, dz] = [x1 - x0, z1 - z0]
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(x - x0 - t * dx, z - z0 - t * dz)
    })
  )

const cube = new BoxGeometry().toNonIndexed()
/** The building as plain faces, with rays given in the frame of its street front. */
function raised(model: Scenery, left: number, right: number) {
  const b = site(model.id)
  let toMap!: (p: Vec2) => Vec2
  house(new Kit('building'), b, left, right, (h) => {
    toMap = h.toMap
  })
  const k = new Kit('building')
  const base = () => (k as unknown as { base: Matrix4 }).base
  const points: number[] = []
  k.tri = (...corners) => {
    for (const p of corners.slice(0, 3) as [number, number, number][])
      points.push(...new Vector3(...p).applyMatrix4(base()).toArray())
  }
  k.box = (x, y, z, w, h, d, _finish, rx = 0, ry = 0, rz = 0) => {
    const turn = new Quaternion().setFromEuler(new Euler(rx, ry, rz))
    const m = new Matrix4().compose(new Vector3(x, y, z), turn, new Vector3(w, h, d))
    const g = cube.clone().applyMatrix4(m.premultiply(base()))
    points.push(...g.attributes.position.array)
  }
  model.paint(k, b)
  // One-sided, so a face turned the wrong way counts as a hole.
  const root = new Mesh(
    new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3)),
    new MeshBasicMaterial()
  )
  const cast = (from: Vector3, way: Vector3) =>
    new Raycaster(from, way.normalize()).intersectObject(root)[0]?.point
  const down = (p: Vec2) => {
    const [x, z] = toMap(p)
    return cast(new Vector3(x, 30, z), new Vector3(0, -1, 0))?.y ?? -Infinity
  }
  // Depth of the front at a height, positive towards the road.
  const front = (u: number, y: number) => {
    const [a, c] = [toMap([u, -12]), toMap([u, 0])]
    const hit = cast(new Vector3(a[0], y, a[1]), new Vector3(c[0] - a[0], 0, c[1] - a[1]))
    return hit ? 12 - Math.hypot(hit.x - a[0], hit.z - a[1]) : -Infinity
  }
  return { b, toMap, down, front }
}
const runs = (from: number, to: number, on: (u: number) => boolean) => {
  let count = 0,
    was = false
  for (let u = from; u <= to; u += 0.05) {
    const now = on(u)
    if (now && !was) count++
    was = now
  }
  return count
}

test('The three buildings by the roundabout are drawn whole, light and without unverified names', () => {
  for (const [model] of models) {
    const b = site(model.id)
    for (const scope of ['building', 'district'] as const) {
      const k = new Kit(scope)
      const words: string[] = []
      let triangles = 0,
        plants = 0
      const { tri, box } = k
      k.tri = (...a) => {
        triangles++
        if (a[3].startsWith('grass:')) plants++
        for (const p of a.slice(0, 3) as number[][]) assert.ok(p.every(Number.isFinite), model.id)
        tri.apply(k, a)
      }
      k.box = (...a) => {
        triangles += 12
        if (a[6].startsWith('grass:')) plants++
        assert.ok(Math.min(a[3], a[4], a[5]) > 0, `${model.id} ${a.join(' ')}`)
        box.apply(k, a)
      }
      k.sign = (_x, _y, _z, _w, _h, text) => {
        words.push(text)
      }
      model.paint(k, b)
      assert.deepEqual(words, model === gables ? ['THE GABLES', 'DENTAL PRACTICE'] : [], model.id)
      // Gardens and the island belong to the walk, not to a building shown alone.
      if (scope === 'building') {
        assert.equal(plants, 0, model.id)
        assert.ok(triangles < 25000, `${model.id} ${triangles}`)
      }
    }
  }
})

test('Every roof is closed over its outline and keeps the surveyed ridge', () => {
  for (const [model, left, right] of models) {
    const { b, toMap, down } = raised(model, left, right)
    let top = 0,
      count = 0
    for (let u = -5; u < 36; u += 0.61)
      for (let v = 0.3; v < 15; v += 0.61) {
        const p = toMap([u, v])
        if (!inside(p, b.points) || gap(p, b.points) < 0.25) continue
        const y = down([u, v])
        count++
        assert.ok(y > 1.9, `${model.id} open at ${u.toFixed(2)}, ${v.toFixed(2)}: ${y}`)
        if (y < 8.6) top = Math.max(top, y)
      }
    assert.ok(count > 150, `${model.id} ${count}`)
    assert.ok(Math.abs(top - 8.25) < 0.35, `${model.id} ${top}`)
  }
})

test('The terrace keeps seven bays on each floor, six arched doors and its stacks', () => {
  const { down, front } = raised(terrace, 13, 14)
  const long = 34.13
  for (const y of [1, 4.4])
    assert.equal(
      runs(0, long, (u) => front(u, y) > 0.18),
      7,
      `bays at ${y}`
    )
  assert.equal(
    runs(0, long, (u) => front(u, 1) < -0.25),
    6
  )
  assert.equal(
    runs(3, long, (u) => down([u, 4.15]) > 9),
    4
  )
})

test('The Gables steps its framed gable forward and the villas carry two bays over a veranda', () => {
  const a = raised(gables, 1, 2)
  assert.ok(a.front(6.45 + 0.46, 5.6) > 0.7 && Math.abs(a.front(10.2, 4.5)) < 0.1)
  // The low roof over the corner falls almost to the hedge.
  assert.ok(a.down([15, 0.1]) < 3 && a.down([15, 3.9]) > 5.4)
  const v = raised(villas, 1, 2)
  assert.equal(
    runs(0, 14.3, (u) => v.front(u, 4.3) > 0.4),
    2
  )
  // Posts, counted between the top of the front wall and the braces.
  assert.equal(
    runs(3, 14.8, (u) => v.front(u, 1.42) > 1.4),
    7
  )
  for (const u of [5, 9, 13]) assert.ok(Math.abs(v.down([u, -1.6]) - 2.4) < 0.25, `${u}`)
})

test('The island is one ring of blocks with 22 chevrons and a sign to each road', () => {
  const k = new Kit('district')
  const base = () => (k as unknown as { base: Matrix4 }).base
  let black = 0,
    yellow = 0
  const near = (x: number, y: number, z: number, room: number) => {
    const p = new Vector3(x, y, z).applyMatrix4(base())
    assert.ok(Math.hypot(p.x - centre[0], p.z - centre[1]) < radius + room)
  }
  k.tri = (a, b, c, finish) => {
    if (finish === 'paintedStock:#424346') black++
    for (const p of [a, b, c]) near(...(p as [number, number, number]), 0.01)
  }
  k.box = (x, y, z, _w, h, _d, finish) => {
    near(x, y, z, -1.5)
    if (finish === '#f0b81c' && h > 0.5) yellow++
  }
  perneRoundabout(k)
  assert.equal(black, 22 * 9 * 2)
  assert.equal(yellow, 4)
})

test('The islands in the roads stand beyond the walk, clear of the roundabout and face upwards', () => {
  const k = new Kit('district')
  const base = () => (k as unknown as { base: Matrix4 }).base
  let yellow = 0,
    flat = 0
  const place = (p: number[]) => new Vector3(...(p as [number, number, number])).applyMatrix4(base())
  const beyond = (p: Vector3) => {
    assert.ok(!withinCity(p.x, p.z), `${p.x.toFixed(2)}, ${p.z.toFixed(2)}`)
    assert.ok(Math.hypot(p.x - centre[0], p.z - centre[1]) > radius + 5)
  }
  k.tri = (a, b, c) => {
    const [p, q, r] = [a, b, c].map((v) => place(v as number[]))
    for (const v of [p, q, r]) beyond(v)
    const up = q.sub(p).cross(r.sub(p))
    if (Math.abs(a[1] - b[1]) + Math.abs(b[1] - c[1]) > 1e-6) return
    flat++
    assert.ok(up.y > 0)
  }
  k.convexGround = (ring, y) => {
    for (const [x, z] of ring) beyond(place([x, y, z]))
  }
  k.box = (x, y, z, _w, h, _d, finish) => {
    beyond(place([x, y, z]))
    if (finish === '#f0b81c' && h > 0.5) yellow++
  }
  splitterIslands(k)
  assert.equal(yellow, 2 * splitters.length)
  assert.equal(flat, 6 * 8 * 2)
})

test('Garden walls, hedges and islands stay beyond the walk, so none needs a collision outline', () => {
  for (const [model] of models) {
    const k = new Kit('district')
    const base = () => (k as unknown as { base: Matrix4 }).base
    const beyond = (x: number, y: number, z: number) => {
      const p = new Vector3(x, y, z).applyMatrix4(base())
      assert.ok(!withinCity(p.x, p.z), `${model.id} ${p.x.toFixed(2)}, ${p.z.toFixed(2)}`)
    }
    let pieces = 0
    k.tri = (...corners) => {
      pieces++
      for (const [x, y, z] of corners.slice(0, 3) as [number, number, number][]) beyond(x, y, z)
    }
    // Corners of the turned box.
    k.box = (x, y, z, w, h, d, _finish, rx = 0, ry = 0, rz = 0) => {
      pieces++
      for (const s of [-0.5, 0.5])
        for (const t of [-0.5, 0.5])
          for (const u of [-0.5, 0.5]) {
            const p = new Vector3(s * w, t * h, u * d).applyEuler(new Euler(rx, ry, rz))
            beyond(x + p.x, y + p.y, z + p.z)
          }
    }
    model.paint(k, site(model.id))
    assert.ok(pieces > 1000, model.id)
  }
})

test('The scenery stands beyond the walk and has no pin on the map', () => {
  // Adkins Corner has a test of its own.
  const rest = [...scenery.keys()].filter((id) => id !== 'r10326739')
  assert.deepEqual(rest.sort(), models.map(([model]) => model.id).sort())
  for (const id of scenery.keys()) {
    for (const p of site(id).points) assert.ok(!withinCity(...p), id)
    assert.ok(!regionalBlockViews.some((view) => view.id === id), id)
  }
})
