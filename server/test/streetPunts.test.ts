import assert from 'node:assert/strict'
import { test } from 'node:test'
import { InstancedMesh, PerspectiveCamera } from 'three'
import { puntFleet } from '../../client/src/three/life/Punting'
import { puntRoutes } from '../../client/src/three/life/puntMotion'
import { overlapsGuide, puntSpace } from '../../client/src/three/life/puntSpace'
import { listenToStreet } from '../../client/src/three/life/sources'
import { river } from '../../client/src/three/streetFrustum'
import { bridges, nearest, occupies, roadWidth } from '../../client/src/three/streetPlan'

test('Punt rails, stern pole and bow stay on their reach through every turn', () => {
  const spans = bridges.filter((b) => b.tags.name)
  for (const route of puntRoutes()) {
    const initial = route.sample(0)
    const water = river.find((f) => occupies(initial.x, initial.z, f))!
    for (let t = 0; t < route.duration; t += 0.5) {
      const { x, z, yaw, speed } = route.sample(t)
      assert.ok(speed >= 0 && speed < 1.4)
      const next = route.sample(t + 1 / 60)
      assert.ok(Math.abs(60 * Math.hypot(next.x - x, next.z - z) - speed) < 0.1)
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      for (const [u, v] of [
        [-5.5, -0.83],
        [-3.55, -0.76],
        [-3.55, 0.76],
        [3.55, -0.76],
        [3.55, 0.76],
      ]) {
        const X = x + u * c + v * s,
          Z = z - u * s + v * c
        assert.ok(occupies(X, Z, water), `Left ${water.id} at ${X}, ${Z}`)
        for (const b of spans)
          assert.ok(nearest(X, Z, b.points[0], b.points.at(-1)!) > (roadWidth(b) / 2 + 0.5) ** 2)
        if (water.tags.name === 'Mill Pond') {
          // Distance from the line of the wharf to the ends of the hire fleet.
          assert.ok(-(X + 108.82) * 0.924 + (Z - 271.968) * 0.383 > 9.5)
          assert.ok(Math.hypot(X + 135, Z - 249) > 5.25)
        }
      }
    }
  }
})

test('The Mill Pond guide leaves room for the turn from Mill Lane to Silver Street', (t) => {
  const routes = puntRoutes()
  const space = puntSpace(routes)
  t.after(space.clear)
  // Hull centres and headings from a two-player launch after backing 10 m
  // from the Mill Lane gate. A straight launch alone misses the stern swing.
  const turn = [
    [-125.36, 276.35, -0.41],
    [-125.43, 276.81, 0.1],
    [-125.42, 276.9, 0.29],
    [-124.82, 278.23, -0.11], // Same manoeuvre from the berth beside the kiosk.
  ]
  for (let time = 0; time < routes[3].duration; time += 0.1) {
    space.clear()
    space.sample(3, time)
    for (const [x, z, yaw] of turn) assert.ok(!overlapsGuide(x, z, yaw), `Blocked at ${time}s`)
  }
})

test('Pairs on the college reaches leave room to pass throughout the circuit', () => {
  const routes = puntRoutes()
  for (const [i, j] of [
    [1, 6],
    [2, 7],
  ]) {
    for (let t = 0; t < routes[i].duration; t += 0.25) {
      const a = routes[i].sample(t)
      const b = routes[j].sample(t)
      if (Math.hypot(a.x - b.x, a.z - b.z) > 11) continue
      for (let u = -4; u <= 4; u += 2)
        for (let v = -4; v <= 4; v += 2)
          assert.ok(
            Math.hypot(
              a.x + u * Math.cos(a.yaw) - b.x - v * Math.cos(b.yaw),
              a.z - u * Math.sin(a.yaw) - b.z + v * Math.sin(b.yaw)
            ) > 3
          )
    }
  }
})

test('Garret Hostel landing stays alongside for boarding, with no discontinuity as the circuit repeats', () => {
  const landing = puntRoutes()[0]
  const dock = { ...landing.sample(0) }
  assert.equal(dock.speed, 0)
  assert.equal(dock.ashore, 0)
  assert.equal(landing.sample(10).ashore, 1)
  assert.deepEqual(landing.sample(20), dock)
  assert.ok(landing.sample(25).speed > 0.6)
  const approach = landing.sample(landing.duration - 0.01)
  assert.ok(Math.hypot(approach.x - dock.x, approach.z - dock.z) < 0.001)
  assert.ok(approach.speed < 0.005)
  assert.deepEqual(landing.sample(landing.duration), dock)
})

test('The fleet batches visible passengers and keeps nearby punts audible out of frame', () => {
  const fleet = puntFleet()
  const camera = new PerspectiveCamera(65, 1.6, 0.08, 300)
  const sounds: number[] = []
  const stop = listenToStreet((kind, _x, _z, speed) => {
    assert.equal(kind, 'punt')
    sounds.push(speed)
  })
  function look(x: number) {
    camera.position.set(-113, 1.65, 274)
    camera.lookAt(x, 1, 274)
    camera.updateMatrixWorld()
  }
  try {
    look(-130)
    fleet.update(camera, 0, false, false)
    assert.ok(fleet.group.visible)
    assert.equal(fleet.group.children.length, 3)
    for (const m of fleet.group.children) {
      assert.ok(m instanceof InstancedMesh)
      assert.ok(m.count > 0 && m.count <= m.instanceMatrix.count)
      assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    }
    look(0)
    fleet.update(camera, 0, false, false)
    assert.ok(!fleet.group.visible)
    assert.equal(sounds.length, 2)
    assert.equal(sounds[0], sounds[1])
    assert.ok(sounds[0] > 0)
    look(-130)
    fleet.update(camera, 0, false, true)
    assert.ok(!fleet.group.visible)
    fleet.update(camera, 0, true, false)
    assert.ok(!fleet.group.visible)
    assert.equal(sounds.length, 2)
  } finally {
    stop()
    fleet.dispose()
  }
})
