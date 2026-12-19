import assert from 'node:assert/strict'
import { test } from 'node:test'
import { InstancedMesh, Vector3 } from 'three'
import { camDeckHeight } from '../../client/src/three/bridgeProfile'
import { trafficRoutes, trafficMotion, busSuspension } from '../../client/src/three/life/trafficRoutes'
import { vehicleFleet } from '../../client/src/three/life/trafficVehicles'
import { streetClear } from '../../client/src/three/streetPlan'

test('Queen’s Road keeps left, private traffic stays west of the bus gate and U1 climbs the bridge', () => {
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
  assert.ok(bus.sample(bus.nearest(-143.82, 232.53), p).y > 0.84)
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
    const front = v.path.sample(v.at + (v.id ? 1.343 : 3.2), v.front)
    return front.sub(v.path.sample(v.at - (v.id ? 1.379 : 2.65), v.rear)).normalize()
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

test('The bus clears the Silver Street ramps from the back bumper to the doors', () => {
  const { bus } = trafficRoutes()
  const p = new Vector3(),
    a = new Vector3(),
    b = new Vector3()
  const centre = bus.nearest(-143.82, 232.53)
  for (let i = centre - 30; i <= centre + 30; i += 0.15) {
    bus.sample(i, p)
    bus.sample(i - 2.65, a)
    bus.sample(i + 3.2, b)
    const yaw = Math.atan2(b.x - a.x, b.z - a.z)
    const pitch = Math.atan2(b.y - a.y, 5.85)
    const y = a.y + ((b.y - a.y) * 2.65) / 5.85
    const lift = busSuspension(p.x, p.z, y, yaw, pitch)
    assert.ok(lift < 0.32)
    for (let j = -5.94; j <= 5.94; j += 0.54) {
      const reach = j * Math.cos(pitch)
      const road = camDeckHeight(p.x + reach * Math.sin(yaw), p.z + reach * Math.cos(yaw)) ?? 0
      assert.ok(y + lift + j * Math.sin(pitch) + 0.21 * Math.cos(pitch) > road)
    }
  }
})
