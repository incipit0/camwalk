import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { region } from '../../client/src/geo/region'
import { streetAxes, streetClear } from '../../client/src/three/streetPlan'
import { cycleRoutes, cycleTraffic } from '../../client/src/three/life/cycleRoutes'
import { bicycles } from '../../client/src/three/life/Cyclists'
import { listenToStreet } from '../../client/src/three/life/sources'

test('Cycle tracks stay on public ways, return on the left and follow both faces of the raised deck', () => {
  const p = new T.Vector3(),
    before = new T.Vector3()
  let crests = 0,
    directions = 0
  for (const path of cycleRoutes()) {
    for (const id of path.ways) {
      const { tags } = streetAxes.find((f) => f.id === id) ?? region.roads.find((f) => f.id === id)!
      assert.ok(tags.highway === 'cycleway' || tags.highway === 'living_street')
      assert.notEqual(tags.access, 'private')
      assert.ok(!tags.oneway || tags.oneway === 'no')
    }
    path.sample(-0.2, before)
    for (let m = 0; m < path.length; m += 0.2) {
      path.sample(m, p)
      // Test tyre clearance, including the narrow channel west of the bridge.
      assert.ok(streetClear(p.x, p.z, 0.15), path.name + ' ' + m)
      assert.ok(p.distanceTo(before) <= 0.201)
      if (p.y > 1.44 && before.y <= 1.44) crests++
      if (path.name === "King's Parade") {
        assert.ok(p.z < 166) // turn north of the bus junction
        if (p.z > -10 && before.z <= -10) {
          assert.ok(p.x > 6.25)
          directions++
        }
        if (p.z < -10 && before.z >= -10) {
          assert.ok(p.x < 4)
          directions++
        }
      }
      before.copy(p)
    }
  }
  assert.equal(directions, 2)
  assert.equal(crests, 2)
})

test('A rider brakes for a stationary walker, then starts again without sliding the wheels', () => {
  const parade = cycleTraffic()[0],
    rider = parade.riders[0]
  const walker = new T.Vector3()
  const start = rider.at
  cycleRoutes()[0].sample(start + 10, walker)
  for (let frame = 0; frame < 300; frame++) parade.advance(1 / 30, walker, false)
  assert.ok(rider.speed < 0.01)
  assert.ok(Math.abs(rider.pos.distanceTo(walker) - 1.8) < 0.05)
  walker.x += 3
  for (let frame = 0; frame < 120; frame++) parade.advance(1 / 30, walker, false)
  assert.ok(rider.speed > 3.4)
  assert.ok(Math.abs(rider.at - start - rider.rolled) < 1e-8)
  assert.ok(rider.crank > 10)
  for (let frame = 0; frame < 120; frame++) parade.advance(1 / 30, walker, true)
  assert.ok(rider.speed < 3.4)
})

test('night riders can approach a walker without queuing behind hidden riders', () => {
  const parade = cycleTraffic()[0]
  const walker = new T.Vector3()
  cycleRoutes()[0].sample(parade.riders[1].at + 10, walker)
  for (let frame = 0; frame < 1500; frame++) parade.advance(1 / 30, walker, false, true)
  assert.equal(parade.riders[1].visible, false)
  const first = parade.riders[0]
  assert.equal(first.visible, true)
  assert.ok(first.speed < 0.01)
  assert.ok(Math.abs(first.pos.distanceTo(walker) - 1.8) < 0.05)
})

test('Three instance batches cover the riders. Off-camera passes still reach audio and distant routes stay idle', () => {
  const bikes = bicycles(),
    camera = new T.PerspectiveCamera(60, 1, 0.08, 300)
  const day = { night: false, rain: false }
  let passes = 0
  const stop = listenToStreet((kind, x, z, speed) => {
    assert.equal(kind, 'cycle')
    assert.ok(Math.hypot(x - camera.position.x, z - camera.position.z) < 20 && speed > 0)
    passes++
  })
  try {
    camera.position.set(5.45, 1.65, -10)
    camera.rotation.y = Math.PI
    camera.updateMatrixWorld()
    bikes.update(0, camera, day)
    const batches = bikes.group.children as T.InstancedMesh[]
    assert.equal(batches.length, 3)
    for (const m of batches) {
      assert.ok(m.count > 0 && m.count < m.instanceMatrix.count)
      assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    }
    assert.ok(passes > 0)
    const count = batches[0].count
    bikes.update(0, camera, { night: true, rain: true })
    assert.ok(batches[0].count < count)
    camera.position.set(-1200, 1.65, 800)
    camera.updateMatrixWorld()
    const version = batches[0].instanceMatrix.version
    bikes.update(1 / 60, camera, day)
    assert.ok(!bikes.group.visible)
    assert.equal(batches[0].instanceMatrix.version, version)
  } finally {
    stop()
    bikes.dispose()
  }
})
