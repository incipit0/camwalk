import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { city, type Feature, type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import divinity from '../../client/src/three/blocks/w26987097'
import english from '../../client/src/three/blocks/w26378099'
import history from '../../client/src/three/blocks/w38006429'
import pendlebury from '../../client/src/three/blocks/w132558147'
import richard from '../../client/src/three/blocks/w132558228'
import villa from '../../client/src/three/blocks/w132558230'
import { Kit } from '../../client/src/three/kit'
import { streetCast } from '../../client/src/three/life/districtRoster'
import precinctLife from '../../client/src/three/life/streets/w132558199'
import {
  carPark,
  carParkGrounds,
  divinityGrounds,
  eastGround,
  englishGround,
  englishGrounds,
  field,
  historyGrounds,
  lay,
  richardGrounds,
  type Surface,
} from '../../client/src/three/regional/sidgwickPrecinct'
import { gardenWall, gateSpan } from '../../client/src/three/regional/sidgwickPlan'
import { nearest, occupies, streetClear } from '../../client/src/three/streetPlan'

const models = [history, english, divinity, richard, pendlebury, villa]
const grounds = { historyGrounds, divinityGrounds, englishGrounds, richardGrounds, carParkGrounds }
const surfaces: Surface[] = [field, ...eastGround, ...englishGround, ...carPark]
const way = (id: string) => region.roads.find((f) => f.id === id)!
const precinct = way('w132558199')
const nearby = region.buildings.filter((b) =>
  b.points.some(([x, z]) => x > -680 && x < -490 && z > 120 && z < 300)
)

const within = (x: number, z: number, ring: Vec2[]) => {
  let inside = false
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    if (b > z !== d > z && x < a + ((z - b) / (d - b)) * (c - a)) inside = !inside
  })
  return inside
}
const edge = (x: number, z: number, ring: Vec2[]) =>
  Math.sqrt(Math.min(...ring.map((a, i) => nearest(x, z, a, ring[(i + 1) % ring.length]))))
const covers = (s: Surface, x: number, z: number) =>
  within(x, z, s.ring) && !s.holes?.some((h) => within(x, z, h))

/** Map positions of everything below head height that stands on its own level. */
function standing(paint: (k: Kit) => unknown) {
  const k = new Kit()
  const parts: { finish: string; points: Vec2[] }[] = []
  let frame = new Matrix4(),
    upright = false,
    ground = 0
  k.at = (x, y, z, yaw, draw) => {
    const before = frame
    frame = before.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    draw()
    frame = before
  }
  k.place = (level, draw) => {
    const before = upright
    upright = level !== true
    draw()
    upright = before
  }
  const add = (finish: string, points: Vector3[], m = frame) => {
    const map = points.map((p) => p.clone().applyMatrix4(m))
    if (!upright) ground++
    else if (Math.min(...map.map((p) => p.y)) < 1.9)
      parts.push({ finish, points: map.map((p): Vec2 => [p.x, p.z]) })
  }
  const round = (x: number, y: number, z: number, r: number, s = r) =>
    Array.from(
      { length: 8 },
      (_, i) => new Vector3(x + r * Math.cos((i * Math.PI) / 4), y, z + s * Math.sin((i * Math.PI) / 4))
    )
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    const m = new Matrix4().compose(
      new Vector3(x, y, z),
      new Quaternion().setFromEuler(new Euler(rx, ry, rz)),
      new Vector3(w, h, d)
    )
    const corners = [-0.5, 0.5].flatMap((u) =>
      [-0.5, 0.5].flatMap((v) => [-0.5, 0.5].map((t) => new Vector3(u, v, t)))
    )
    add(finish, corners, frame.clone().multiply(m))
  }
  k.cyl = (x, y, z, top, foot, h, finish) => add(finish, round(x, y - h / 2, z, Math.max(top, foot)))
  k.ball = (x, y, z, rx, ry, rz, finish) => add(finish, round(x, y - ry, z, rx, rz))
  k.rod = (x, y, z, u, v, w, r, finish) =>
    // Long limbs only count where they are within reach of a walker.
    add(
      finish,
      [0, 0.25, 0.5, 0.75, 1]
        .map((t) => new Vector3(x + (u - x) * t, y + (v - y) * t, z + (w - z) * t))
        .filter((p) => p.y < 1.9 || p.y === Math.min(y, v))
    )
  k.tri = (a, b, c, finish) =>
    add(
      finish,
      [a, b, c].map((p) => new Vector3(...p))
    )
  k.sign = () => assert.fail('No source shows readable lettering outside the buildings')
  paint(k)
  return { parts, ground }
}
const settings = Object.entries(grounds).map(([name, paint]) => ({ name, ...standing(paint) }))
const parts = settings.flatMap((s) => s.parts)

test('Paving, lawns and beds cover the mapped Sidgwick precinct up to its buildings', () => {
  const xs = precinct.points.map((p) => p[0]),
    zs = precinct.points.map((p) => p[1])
  // The precinct meets the middle of West Road. Its own kerb and pavement
  // continue 7.64 m from the centre.
  const westRoad = city.roads.find((f) => f.id === 'w143475565')!.points
  const onStreet = (x: number, z: number) =>
    westRoad.slice(1).some((b, i) => nearest(x, z, westRoad[i], b) < 7.8 ** 2)
  let area = 0
  for (let x = Math.min(...xs) + 0.13; x < Math.max(...xs); x += 0.7)
    for (let z = Math.min(...zs) + 0.17; z < Math.max(...zs); z += 0.7) {
      if (!within(x, z, precinct.points) || edge(x, z, precinct.points) < 0.35) continue
      if (onStreet(x, z)) continue
      if (nearby.some((b) => occupies(x, z, b, 0.35))) continue
      area += 0.49
      assert.ok(
        surfaces.some((s) => covers(s, x, z)),
        'bare ground at ' + [x.toFixed(1), z.toFixed(1)]
      )
    }
  assert.ok(area > 5000, 'precinct ' + area)
})

test('Overlapping ground layers are at least 4 mm apart and face the sky', () => {
  for (const [i, a] of surfaces.entries()) {
    const k = new Kit()
    let total = 0
    k.tri = (p, q, r) => {
      const up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])
      assert.ok(up > 0, a.finish + ' faces down at ' + p)
      total += up / 2
    }
    lay(k, a)
    assert.ok(total > 1, a.finish)
    for (const b of surfaces.slice(0, i)) {
      if (Math.abs(a.y - b.y) > 0.0039) continue
      const xs = a.ring.map((p) => p[0]),
        zs = a.ring.map((p) => p[1])
      for (let x = Math.min(...xs) + 0.11; x < Math.max(...xs); x += 0.4)
        for (let z = Math.min(...zs) + 0.07; z < Math.max(...zs); z += 0.4)
          assert.ok(
            !covers(a, x, z) || !covers(b, x, z) || edge(x, z, a.ring) < 0.1 || edge(x, z, b.ring) < 0.1,
            a.finish + ' and ' + b.finish + ' share ' + [x, z]
          )
    }
  }
})

test('Trees, stands, lamps and walls leave the mapped paths, doors and buildings clear', () => {
  const paths = [
    'w132558196',
    'w627449977',
    'w148605330',
    'w148605331',
    'w148605329',
    'w148605326',
    'w132558189',
    'w3997871',
    'w138996689',
  ].map(way)
  assert.ok(parts.length > 5000)
  const near = (f: Feature, x: number, z: number) =>
    Math.sqrt(Math.min(...f.points.slice(1).map((b, i) => nearest(x, z, f.points[i], b))))
  for (const { finish, points } of parts)
    for (const [x, z] of points) {
      const at = finish + ' at ' + [x.toFixed(2), z.toFixed(2)]
      for (const f of paths) assert.ok(near(f, x, z) > 0.75, at + ' blocks ' + f.id)
      for (const m of models)
        assert.ok(Math.hypot(x - m.view[0], z - m.view[1]) > 0.9, at + ' blocks ' + m.name)
      assert.ok(!nearby.some((b) => occupies(x, z, b, -0.02)), at + ' enters a building')
    }
})

test('The brown garden wall joins the corner of Divinity and opens around the mapped footpath', () => {
  const [a, b] = gardenWall,
    d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const corner = region.buildings.find((f) => f.id === divinity.id)!.points
  assert.ok(corner.some(([x, z]) => Math.hypot(x - a[0], z - a[1]) < 0.01))
  const at = (s: number): Vec2 => [a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d]
  const near = (x: number, z: number) => {
    const { points } = way('w138996689')
    return Math.sqrt(Math.min(...points.slice(1).map((q, i) => nearest(x, z, points[i], q))))
  }
  // Brickwork stands along the whole wall except in the gateway.
  const bricks = parts.filter((p) => p.finish.startsWith('stock:')).map((p) => p.points)
  for (let s = 0.05; s < d; s += 0.1) {
    const [x, z] = at(s)
    const built = bricks.some((points) => {
      const run = points.map((p) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / d)
      const off = points.map((p) => ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / d)
      return Math.max(...off.map(Math.abs)) < 0.3 && Math.min(...run) <= s && Math.max(...run) >= s
    })
    const open = s > gateSpan[0] && s < gateSpan[1]
    assert.equal(built, !open, 'wall at ' + s.toFixed(2))
    if (!open) assert.ok(near(x, z) > 0.6)
  }
})

test('People in the precinct walk and stand clear of its furniture and planting', () => {
  for (const p of streetCast(precinct, precinctLife)) {
    const a: Vec2 = [p.x, p.z],
      b: Vec2 = [p.x + p.dx, p.z + p.dz]
    for (const { finish, points } of parts)
      for (const [x, z] of points)
        assert.ok(nearest(x, z, a, b) > 0.5 ** 2, p.action + ' meets ' + finish + ' at ' + [x, z])
    for (const m of models) assert.ok(streetClear(m.view[0], m.view[1], 0.45), m.name)
  }
})

test('A standalone building export leaves the shared precinct behind', () => {
  for (const m of models) {
    const k = new Kit('building')
    k.box = k.cyl = k.ball = k.rod = k.tri = k.sign = () => {}
    k.place = () => assert.fail(m.name + ' paints its setting')
    m.mass!(k, region.buildings.find((b) => b.id === m.id)!)
  }
})
