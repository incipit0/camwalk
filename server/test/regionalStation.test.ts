import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn } from '@camwalk/shared'
import { Matrix4, ShapeUtils, Triangle, Vector2, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { physicalPosition } from '../../client/src/geo/mapLabels'
import { region } from '../../client/src/geo/region'
import { distance, publicApproach, resolveWaypoint } from '../../client/src/geo/walkingRoute'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import silo from '../../client/src/three/blocks/w1113723206'
import square from '../../client/src/three/blocks/w915481006'
import office from '../../client/src/three/blocks/w455715705'
import hotel from '../../client/src/three/blocks/w52158647'
import hall from '../../client/src/three/blocks/w5639400'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { Kit } from '../../client/src/three/kit'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'
import { followRoute } from '../../client/src/three/navigation'
import { isStationSquare, paveStationSquare } from '../../client/src/three/regional/stationSquare'
import { nearest, occupies, yawOf } from '../../client/src/three/streetPlan'

const crossing = region.roads.find((f) => f.id === 'w463499498')!
const station = resolveWaypoint('Cambridge Station')!

// The forecourt posts are visual detail. Check the actual model transforms
// as well as Rapier so a successful walk cannot pass through a visible post.
function frontage(model: BuildingDetail) {
  const building = region.buildings.find((f) => f.id === model.id)!
  const ring = model.shell!(building).points
  const signs = new Map<string, Vec2[]>()
  const benches: [Vec2, Vec2, number][] = []
  const posts: Vec2[] = []
  const k = new Kit()
  let frame = new Matrix4()
  function point(x: number, z: number): Vec2 {
    const p = new Vector3(x, 0, z).applyMatrix4(frame)
    return [p.x, p.z]
  }
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    frame = frame.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    frame = before
  }
  k.sign = (x, _y, z, _w, _h, name) => {
    signs.set(name, [...(signs.get(name) ?? []), point(x, z)])
  }
  k.box = (x, y, z, w, h, d) => {
    if ((model === square || model === silo) && y - h / 2 < 2) {
      for (const u of [-1, 1])
        for (const v of [-1, 1]) {
          const corner = point(x + (u * w) / 2, z + (v * d) / 2)
          assert.ok(occupies(...corner, building, 0.32), model.name + ' extends into the walk at ' + corner)
        }
    }
    // The seats are the only long, low slabs outside these buildings.
    if (w > 3 && y > 0.3 && y < 0.6 && h < 0.15 && d > 0.5)
      benches.push([point(x - w / 2, z), point(x + w / 2, z), d / 2])
  }
  k.cyl = (x, y, z, _top, _base, height) => {
    if (height > 0.9 && y - height / 2 <= 0) posts.push(point(x, z))
  }
  model.extra?.(k, building, model.eaves!)
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length]
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      yaw = yawOf(a, b)
    k.at(x, 0, z, yaw, () => model.facade!(k, { a, b, x, z, yaw, w: distance(a, b), h: model.eaves! }))
  }
  return { posts, signs, benches }
}

const shops = [
  ['Nero Station Square', 'CAFFÈ NERO'],
  ['Greggs Station Square', 'GREGGS'],
  ['Wasabi Station Square', 'wasabi'],
  ['Pret Station Square', '★ PRET ★'],
  ['Sainsburys Station Square', 'Sainsbury’s Local'],
]
const areas = region.roads.filter(isStationSquare)
const arcade = areas.find((f) => f.id === 'w1159704447')!
test('Shop pins face the right displays, independently of the Station Road lobby and central branches', () => {
  const { signs } = frontage(office)
  for (const [query, sign] of shops) {
    const place = resolveWaypoint(query)!
    const pin = physicalPosition(place)
    assert.ok(distance(pin, signs.get(sign)![0]) < 0.15, query)
    assert.deepEqual(publicApproach(pin), place.pos)
    assert.ok(occupies(...place.pos, arcade), query + ' must land on the paved square')
  }
  assert.equal(resolveWaypoint('Wasabi')!.name, 'Wasabi')
  assert.equal(resolveWaypoint('Pret')!.name, 'Pret A Manger')
  assert.equal(resolveWaypoint('Caffe Nero')!.name, 'Caffè Nero · King’s Parade')
  assert.equal(resolveWaypoint('Station Square')!.name, 'Station Square')
  assert.equal(resolveWaypoint('One The Square')!.name, office.name)
  assert.equal(resolveWaypoint('Tamburlaine Hotel')!.name, hotel.name)
  assert.ok(distance(physicalPosition(resolveWaypoint(office.name)!), signs.get('ONE')![0]) < 1.8)
  assert.ok(
    distance(physicalPosition(resolveWaypoint(hotel.name)!), frontage(hotel).signs.get('CLAYTON HOTEL')![0]) <
      4.3
  )
})

test('All four pedestrian areas are paved up to their mapped edges and clear of the bus turn', () => {
  assert.deepEqual(areas.map((f) => f.id).sort(), ['w1159704446', 'w1159704447', 'w1442892782', 'w1442894849'])
  for (const f of areas) {
    assert.equal(isStationSquare({ ...f, points: f.points.slice(0, -1) }), false)
    const outline = f.points.map((p) => new Vector2(...p))
    const triangles: Triangle[] = []
    const recorder: Pick<Kit, 'tri'> = {
      tri(a, b, c) {
        const triangle = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c))
        assert.ok(triangle.getNormal(new Vector3()).y > 0.99, 'Expected upward paving on ' + f.id)
        assert.ok(
          [a, b, c].every(([, y]) => y > -0.1 && y <= 0),
          'Paving must sit above the grass'
        )
        triangles.push(triangle)
      },
    }
    paveStationSquare(recorder, f)
    const area = triangles.reduce((sum, triangle) => sum + triangle.getArea(), 0)
    assert.ok(Math.abs(area - Math.abs(ShapeUtils.area(outline))) < 0.01, 'Incomplete paving on ' + f.id)
    const covers = ([x, z]: Vec2) => triangles.some((t) => t.containsPoint(new Vector3(x, t.a.y, z)))
    const forecourt = f.id === 'w1159704447'
    assert.equal(covers(station.pos), forecourt)
    assert.equal(covers(crossing.points[0]), forecourt)
    assert.equal(covers(crossing.points.at(-1)!), f.id === 'w1442892782')
    assert.equal(covers([1296, 1062]), f.id === 'w1442894849')
    assert.equal(covers([1257.6, 1044]), f.id === 'w1159704446')
    assert.ok(!covers([1332.6, 1086.2]), 'Paving spills into the Station Place carriageway')
  }
})

test('The south side of Station Square keeps the recessed shops behind the public walk', () => {
  for (const model of [silo, square]) {
    const building = region.buildings.find((b) => b.id === model.id)!
    const ring = model.shell!(building).points
    assert.equal(ring.length, building.points.length)
    for (const [x, z] of ring) assert.ok(occupies(x, z, building, 0), model.id)
    const [x, z, u, v] = model.view
    const stop = resolveWaypoint(model.aliases![0])!
    assert.deepEqual(stop.pos, [x, z])
    assert.equal(stop.name, model.name)
    assert.deepEqual(resolveWaypoint(model.name[0] + ' The Square'), stop)
    const signs = frontage(model).signs
    const name = model === silo ? 'GAIL’S' : '4  STATION SQUARE'
    assert.ok(signs.get(name)?.length)
    if (model === silo) {
      assert.deepEqual(resolveWaypoint('Gails Bakery Station Square'), stop)
      assert.deepEqual(resolveWaypoint('Gails Station Square'), stop)
      assert.notEqual(resolveWaypoint('Gails')?.name, stop.name)
      assert.ok(distance([u, v], signs.get(name)![0]) < 0.35)
      // A camera farther up the square can be clear yet see only the edge
      // of the bakery fascia. Keep it on the outer side, within 45 degrees.
      const [a, b] = building.points.slice(3, 5)
      const yaw = yawOf(a, b)
      assert.ok(((x - u) * Math.sin(yaw) + (z - v) * Math.cos(yaw)) / distance([x, z], [u, v]) > Math.SQRT1_2)
    }
  }
})

test('A single capsule walks from the hotel to the shops, ticket hall and Station Place and back', async () => {
  const start = resolveWaypoint(hotel.name)!.pos
  const stops: Vec2[] = [
    start,
    [1230, 1047.6],
    [1257.6, 1044],
    [1264.8, 1052.4],
    resolveWaypoint(office.name)!.pos,
    [1287.6, 1060.8],
    [1296, 1062],
    [1306.8, 1064.4],
    [1310.4, 1064.4],
    resolveWaypoint('Station Square')!.pos,
    ...shops.map(([name]) => resolveWaypoint(name)!.pos).reverse(),
    [1318.8, 1069.2],
    station.pos,
    resolveWaypoint(square.name)!.pos,
    resolveWaypoint(silo.name)!.pos,
    [1351.6, 1082.8],
    [1350.6, 1089.4],
    ...crossing.points,
  ]
  const { posts, signs } = frontage(hall)
  const { benches } = frontage(office)
  assert.equal(signs.get('Cambridge')!.length, 2)
  assert.ok(
    distance(physicalPosition(station), signs.get('Cambridge')![0]) < 0.5,
    'Pin must face the first signed entrance'
  )
  assert.ok(posts.length > 0 && benches.length > 0)
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  const motor = pedestrian(world)
  const ground = collisionSurface()
  try {
    world.createCollider(
      R.ColliderDesc.trimesh(
        Float32Array.from(ground.getAttribute('position').array),
        Uint32Array.from(ground.index!.array)
      )
    )
    const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
    const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
    const p = { ...spawn('parade', 0), x: start[0], z: start[1], y: 0.02 }
    motor.place(body, p)
    world.step()
    for (const target of [...stops.slice(1), ...stops.slice(0, -1).reverse()]) {
      const guide = followRoute(p, target)
      for (let tick = 0; ; tick++) {
        assert.ok(tick < 1200, 'Timed out walking to ' + target)
        const step = guide.step(p, 4, world.timestep)
        if (typeof step === 'string') {
          assert.equal(step, 'arrived', 'Walking to ' + target)
          assert.ok(distance([p.x, p.z], target) < 1.5, 'Stopped short of ' + target)
          break
        }
        motor.move(body, capsule, p, step.x, step.z, false)
        world.step()
        assert.ok(
          benches.every(([a, b, depth]) => nearest(p.x, p.z, a, b) > (radius + depth) ** 2),
          'Walk clips a bench at ' + [p.x, p.z]
        )
        assert.ok(Math.abs(p.y) < 0.08, 'Unexpected step at ' + [p.x, p.y, p.z])
        assert.ok(
          posts.every(([x, z]) => Math.hypot(x - p.x, z - p.z) > radius + 0.14),
          'Walk clips a station post'
        )
      }
    }
  } finally {
    ground.dispose()
    motor.dispose()
    world.free()
  }
})
