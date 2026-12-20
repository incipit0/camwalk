import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { InstancedMesh, Matrix4, Vector3 } from 'three'
import { camDeckHeight } from '../../client/src/three/bridgeProfile'
import { trafficRoutes, trafficMotion, carriageHeight } from '../../client/src/three/life/trafficRoutes'
import { vehicleFleet } from '../../client/src/three/life/trafficVehicles'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { streetClear } from '../../client/src/three/streetPlan'

test('Queen’s Road keeps left, private traffic stays west of the bus gate and U1 crosses Silver Street', () => {
  const { north, south, bus } = trafficRoutes()
  const p = new Vector3()
  for (const path of [north, south]) {
    const d = path.nearest(-425.57, -194.92)
    const sign = path === north ? -1 : 1
    path.sample(d, p)
    assert.ok((p.x + 425.57) * sign > 1)
    const z = p.z
    assert.ok((path.sample(d + 3, p).z - z) * sign > 2)
    for (let i = 0; i < path.length; i += 2) assert.ok(path.sample(i, p).x < -250)
  }
  for (let d = 7; d < bus.length - 15; d += 2) {
    bus.sample(d, p)
    assert.ok(streetClear(p.x, p.z, 1.28))
  }
  bus.sample(bus.nearest(-143.82, 232.53), p)
  assert.ok(Math.abs(p.y - (camDeckHeight(p.x, p.z)! + 0.005)) < 1e-5)
  bus.sample(bus.nearest(63, 274), p)
  assert.ok(Math.abs(p.y - (terrainHeight(p.x, p.z) - 0.008)) < 1e-5)
})

test('both lanes ease over the low Grange Road bridge lips', () => {
  const { north, south } = trafficRoutes()
  const p = new Vector3()
  for (const path of [north, south]) {
    const centre = path.nearest(-796, -157)
    let previous = 0
    for (let i = -50; i <= 50; i++) {
      path.sample(centre + i / 10, p)
      const lift = p.y - terrainHeight(p.x, p.z) + 0.008
      if (Math.abs(i) === 50) assert.ok(Math.abs(lift) < 1e-5)
      if (!i) assert.ok(Math.abs(lift - 0.04) < 1e-5)
      assert.ok(Math.abs(lift - previous) < 0.005)
      previous = lift
    }
  }
})

test('cars yield on both sides of an occupied crossing and move off again', () => {
  const { vehicles, advance } = trafficMotion()
  const crossing = { x: -379.82, z: 83.85 }
  for (let t = 0; t < 600; t++) advance(0.2, crossing, false, false)
  const queue = vehicles.filter(
    (v) => v.kind === 'car' && v.speed < 0.01 && Math.hypot(v.pos.x - crossing.x, v.pos.z - crossing.z) < 9
  )
  assert.equal(queue.length, 2)
  for (const v of queue) {
    const gap = v.path.nearest(crossing.x, crossing.z) - v.at
    assert.ok(gap >= 5.59 && gap < 6)
  }
  for (let t = 0; t < 40; t++) advance(0.2, { x: 0, z: 0 }, false, false)
  assert.ok(queue.every((v) => v.speed > 5))
})

test('U1 yields to a walker on Silver Street and passes a rider beneath the same spot', () => {
  const { vehicles, advance } = trafficMotion()
  const [bus] = vehicles
  const crossing = bus.path.nearest(-143.82, 232.53)
  const observer = bus.path.sample(crossing, new Vector3())
  for (let i = 0; i < 600; i++) advance(0.2, observer, false, false)
  assert.ok(bus.speed < 0.01 && crossing - bus.at > 7 && crossing - bus.at < 8)
  observer.y = 0.3
  for (let i = 0; i < 40; i++) advance(0.2, observer, false, false)
  assert.ok(bus.at > crossing + 6)
})

test('a walker at the Fitzwilliam can see repeat runs and doors open only at the four stops', () => {
  const {
    vehicles: [bus],
    advance,
  } = trafficMotion()
  const { stops } = trafficRoutes()
  const served = new Set<number>()
  const walker = { x: 250.2, z: 506.84 }
  let visits = 0
  for (let tick = 0; tick < 5000; tick++) {
    const open = bus.doors > 0
    advance(0.2, walker, false, false)
    if (bus.doors > 0) {
      const stop = stops.findIndex((d) => Math.abs(d - bus.at) < 0.01)
      assert.ok(stop >= 0)
      assert.equal(bus.speed, 0)
      if (!stop && !open) visits++
      served.add(stop)
    }
  }
  assert.equal(served.size, 4)
  assert.ok(visits >= 2)
})

test('U1 and following cars clear both shared junctions even after queuing', () => {
  const { vehicles, advance } = trafficMotion()
  const [bus, ...cars] = vehicles
  let trips = 0
  const walker = { x: 0, z: 0 }
  // Project oriented body rectangles onto their longitudinal and lateral axes.
  function heading(v: typeof bus) {
    const front = v.path.point(v.at + (v.id ? 1.343 : 3.2), v.front)
    return front.sub(v.path.point(v.at - (v.id ? 1.379 : 2.65), v.rear)).normalize()
  }
  for (let tick = 0; tick < 36000; tick++) {
    const before = bus.at
    advance(0.25, walker, false, false)
    if (bus.at < before) trips++
    for (const car of cars) {
      const x = bus.pos.x - car.pos.x,
        z = bus.pos.z - car.pos.z
      if (x * x + z * z > 100) continue
      const a = heading(bus),
        b = heading(car)
      const dot = Math.abs(a.dot(b)),
        cross = Math.abs(a.x * b.z - b.x * a.z)
      assert.ok(
        Math.abs(x * a.x + z * a.z) > 6 + 2.2 * dot + 0.92 * cross ||
          Math.abs(x * b.x + z * b.z) > 2.2 + 6 * dot + 1.28 * cross ||
          Math.abs(x * a.z - z * a.x) > 1.28 + 0.92 * dot + 2.2 * cross ||
          Math.abs(x * b.z - z * b.x) > 0.92 + 1.28 * dot + 6 * cross
      )
    }
  }
  assert.ok(trips >= 22)
})

test('a quiet street allocates no traffic meshes, the whole fleet shares five batches', () => {
  const fleet = vehicleFleet()
  fleet.begin()
  fleet.end()
  assert.equal(fleet.group.children.length, 0)
  fleet.begin()
  for (const v of trafficMotion().vehicles)
    fleet.add(v.kind, v.id, v.pos.x, v.pos.z, 0, v.at, false, true, true)
  fleet.end()
  assert.equal(fleet.group.children.length, 5)
  assert.ok(fleet.group.visible)
  // Painted cars and untinted trim should take the same shader path.
  const meshes = fleet.group.children.filter((o) => o instanceof InstancedMesh)
  assert.equal(meshes.length, 4)
  assert.equal(new Set(meshes.map((o) => o.material)).size, 1)
  for (const mesh of meshes) assert.ok(mesh.instanceColor)
  const plain = meshes.filter((m) => m.instanceColor!.array.every((value) => value === 1))
  assert.equal(plain.length, 3)
  assert.ok(plain.every((m) => m.instanceColor!.version === 0))
  fleet.begin()
  fleet.end()
  assert.ok(!fleet.group.visible)
  fleet.dispose()
})

test('the drawn U1 and cars keep all four tyres on sloping roads and the Silver Street deck', (t) => {
  const { north, south, bus } = trafficRoutes()
  const fleet = vehicleFleet()
  t.after(fleet.dispose)
  const a = new Vector3(),
    b = new Vector3(),
    p = new Vector3()
  const body = new Matrix4(),
    wheel = new Matrix4(),
    up = new Vector3(),
    point = new Vector3()
  function draw(path: typeof bus, d: number, id: number) {
    path.sample(d, p)
    path.point(d - (id ? 1.379 : 2.65), a)
    path.point(d + (id ? 1.343 : 3.2), b)
    const yaw = Math.atan2(b.x - a.x, b.z - a.z)
    fleet.begin()
    fleet.add(id ? 'car' : 'bus', id, p.x, p.z, yaw, d, false, false, false)
    fleet.end()
    const parts = fleet.group.children.filter((m) => m instanceof InstancedMesh)
    const chassis = parts.find((m) => m.count === 1)!
    const tyres = parts.find((m) => m.count === 4)!
    assert.ok(chassis.castShadow && tyres.castShadow)
    chassis.getMatrixAt(0, body)
    up.setFromMatrixColumn(body, 1).normalize()
    // The 3D model faces +Z. Pitch and roll must preserve its heading.
    point.setFromMatrixColumn(body, 2)
    assert.ok(Math.abs(point.x * Math.cos(yaw) - point.z * Math.sin(yaw)) < 1e-5)
    for (let i = 0; i < 4; i++) {
      tyres.getMatrixAt(i, wheel)
      point.setFromMatrixPosition(wheel).addScaledVector(up, id ? -0.303 : -0.485)
      assert.ok(Math.abs(point.y - carriageHeight(point.x, point.z)) < 0.01)
      if (path === bus) {
        // The outer edges of the treads must stay inside the raised kerbs.
        const edge = (i % 2 ? -1 : 1) * 0.485 * 0.29
        assert.ok(pavementLift(point.x + edge * body.elements[0], point.z + edge * body.elements[2]) < 0.012)
      }
    }
  }
  for (const [index, path] of [north, south, bus].entries()) {
    let climbed = false,
      banked = false
    for (let d = 7; d < path.length - 15; d += 9) {
      draw(path, d, path === bus ? 0 : index + 1)
      climbed ||= Math.abs(body.elements[9]) > 0.01
      banked ||= Math.abs(body.elements[1]) > 0.01
    }
    assert.ok(climbed && banked)
  }
  for (const at of [bus.nearest(247, 492), bus.nearest(21, 178), bus.nearest(-256, 342)]) {
    for (let d = at - 10; d <= at + 10; d += 0.2) draw(bus, d, 0)
  }
  const centre = bus.nearest(-143.82, 232.53)
  for (let d = centre - 30; d <= centre + 30; d += 0.15) {
    draw(bus, d, 0)
    assert.ok(Math.abs(p.y - body.elements[13]) < 0.32)
    // Follow the actual lower skirt from the back bumper to the doors.
    for (const x of [-1.2, 0, 1.2])
      for (let j = -11; j <= 11; j++) {
        point.set(x, 0.21, j * 0.54).applyMatrix4(body)
        const deck = camDeckHeight(point.x, point.z)
        const road = deck === undefined ? terrainHeight(point.x, point.z) - 0.008 : deck + 0.005
        assert.ok(point.y > road)
      }
  }
})
