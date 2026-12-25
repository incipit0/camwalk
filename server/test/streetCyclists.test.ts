import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import * as T from 'three'
import { bridgeSection, camDeckHeight, terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { nearest, streetAxes, streetClear } from '../../client/src/three/streetPlan'
import { roadSection } from '../../client/src/three/regional/roadSection'
import { walkHeight } from '../../client/src/three/walkHeight'
import { cycleRoutes, cycleTraffic } from '../../client/src/three/life/cycleRoutes'
import { bicycles } from '../../client/src/three/life/Cyclists'
import { streetCast } from '../../client/src/three/life/districtRoster'
import { listenToStreet } from '../../client/src/three/life/sources'
import { onStreet } from '../../client/src/three/life/streetObserver'

// A signed shared path and the crossing that continues a cycle route.
const sharedPaths = new Set(['w501347257', 'w1127507076'])

test('Cycle tracks stay on public ways, return on the left and follow both faces of the raised deck', () => {
  const p = new T.Vector3(),
    before = new T.Vector3()
  const { height } = bridgeSection({ id: 'w143623493' })
  const shoulder = (height(0.5) + Math.max(height(0), height(1))) / 2
  let crests = 0,
    directions = 0,
    highRoad = false
  for (const path of cycleRoutes()) {
    for (const id of path.ways) {
      const { tags } = streetAxes.find((f) => f.id === id) ?? region.roads.find((f) => f.id === id)!
      assert.ok(tags.highway === 'cycleway' || tags.highway === 'living_street' || sharedPaths.has(id))
      assert.notEqual(tags.access, 'private')
      assert.ok(!tags.oneway || tags.oneway === 'no')
    }
    path.sample(-0.2, before)
    for (let m = 0; m < path.length; m += 0.2) {
      path.sample(m, p)
      // Test tyre clearance, including the narrow channel west of the bridge.
      assert.ok(streetClear(p.x, p.z, 0.15), path.name + ' ' + m)
      assert.ok(p.distanceTo(before) <= 0.201)
      const deck = camDeckHeight(p.x, p.z)
      if (deck !== undefined) {
        assert.ok(Math.abs(p.y - deck) < 0.001)
        assert.ok(path.speed(m, p, 0.1) <= 2.8)
        if (p.y > shoulder && before.y <= shoulder) crests++
      } else {
        // Paths have different surfacings. The short approaches to Garret
        // Hostel ease over the small lip between the road and deck surveys.
        const offset = path.name === "King's Parade" ? -0.008 : path.name === "Burrell's Walk" ? 0.017 : -0.017
        const lift = p.y - terrainHeight(p.x, p.z)
        if (path.name === 'Garret Hostel Lane') assert.ok(Math.abs(lift) < 0.05)
        else if (path.name === 'Eddington Avenue')
          assert.ok(Math.abs(p.y + 0.012 - walkHeight(p.x, p.z)) < 0.001)
        else assert.ok(Math.abs(lift - offset) < 0.001)
        if (p.y > 4 && path.speed(m, p, 0.1) > 4) highRoad = true
      }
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
  assert.ok(highRoad, 'Only bridges should impose the climbing speed limit')
})

test('Riders use both red tracks of Eddington Avenue one way, with the road on their right', () => {
  const path = cycleRoutes().find(({ name }) => name === 'Eddington Avenue')!
  const [p, ahead, behind] = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
  const ridden = new Map([
    ['w448966838', 0],
    ['w1388501060', 0],
  ])
  for (let m = 0; m < path.length; m += 0.5) {
    path.sample(m, p)
    path.sample(m + 0.5, ahead)
    path.sample(m - 0.5, behind)
    const heading = ahead.clone().sub(p).setY(0).normalize()
    const turn = p.clone().sub(behind).setY(0).angleTo(heading)
    assert.ok(turn < 0.5 / 1.8, 'Tight turn at ' + m)
    // Fast enough to balance, slow enough for the bend.
    const v = path.speed(m, p, 0)
    assert.ok(v >= 1.3 && (v ** 2 * turn) / 0.5 < 2.2, 'Speed at ' + m)
    for (const id of ridden.keys()) {
      const { points } = region.roads.find((f) => f.id === id)!
      for (let i = 0; i < points.length - 1; i++) {
        const { d, point } = roadSection({ id, points, tags: {} }, i)
        const [ax, , az] = point(0, 0, 0),
          [bx, , bz] = point(1, 0, 0)
        const u = (bx - ax) / d,
          w = (bz - az) / d
        const along = (p.x - ax) * u + (p.z - az) * w,
          across = (p.z - az) * u - (p.x - ax) * w
        if (along < 0 || along > d || Math.abs(across) > 3) continue
        // The block footway lies on the left half.
        assert.ok(across > 0.3 && across < 1.8, id + ' ' + across)
        assert.ok(heading.x * u + heading.z * w > 0.9, id + ' wrong way')
        ridden.set(id, ridden.get(id)! + 0.5)
        break
      }
    }
  }
  assert.ok(ridden.get('w448966838')! > 98 && ridden.get('w1388501060')! > 108)
})

test('No cycle route brushes a district walker', async () => {
  const folder = new URL('../../client/src/three/life/streets/', import.meta.url)
  const lanes = cycleRoutes().map((path) => {
    const points = Array.from({ length: Math.ceil(path.length) }, () => new T.Vector3())
    points.forEach((p, m) => path.sample(m, p))
    return { ...path, points }
  })
  for (const file of readdirSync(folder)) {
    const way = region.roads.find((f) => f.id === file.slice(0, -3))!
    for (const { x, z, dx, dz } of streetCast(way, (await import(new URL(file, folder).href)).default))
      for (const { name, bounds, points } of lanes) {
        if (x < bounds.min.x - 99 || x > bounds.max.x + 99 || z < bounds.min.z - 99 || z > bounds.max.z + 99)
          continue
        const gap = Math.sqrt(Math.min(...points.map((p) => nearest(p.x, p.z, [x, z], [x + dx, z + dz]))))
        // Half a handlebar and half a pair of shoulders, with room to pass.
        assert.ok(gap > 0.9, name + ' passes ' + way.id + ' at ' + gap.toFixed(2))
      }
  }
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

test('On Garret Hostel a rider yields to someone on the deck and rolls past the same point below it', () => {
  const path = cycleRoutes()[1]
  const traffic = cycleTraffic()[1]
  const walker = new T.Vector3()
  const rider = traffic.riders.find((r) => {
    path.sample(r.at + 10, walker)
    return camDeckHeight(walker.x, walker.z) !== undefined
  })
  assert.ok(rider)
  for (let frame = 0; frame < 300; frame++) traffic.advance(1 / 30, walker, false)
  assert.ok(rider.speed < 0.01 && rider.rolled < 10)
  walker.y = 0
  for (let frame = 0; frame < 150; frame++) traffic.advance(1 / 30, walker, false)
  assert.ok(rider.rolled > 12)
})

test('Neither a punt driver nor a passenger blocks street traffic when only horizontal position is available', () => {
  const [x, z] = bridgeSection({ id: 'w143623493' }).point(0.5, 0)
  const punt = { id: 1, x, z, yaw: 0, phase: 0, stroke: 0, drive: 0, steer: 0, low: 0, control: true, speed: 0 }
  assert.ok(onStreet({ x, z }))
  assert.ok(!onStreet({ x, z, punt }))
  assert.ok(!onStreet({ x, z, punt: { ...punt, seat: 1, control: false } }))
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
    camera.position.set(5.45, terrainHeight(5.45, -10) + 1.65, -10)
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
