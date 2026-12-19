import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn, type Pose } from '@camwalk/shared'
import { bridges, streetClear } from '../../client/src/three/streetPlan'
import {
  anchorSteps,
  bridgeSection,
  raised,
  camDeckHeight,
  camHeadroom,
  deckSteps,
} from '../../client/src/three/bridgeProfile'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { collegeGeometry } from '../../client/src/three/Pembroke'
import { collegeYaw, gate, pembrokeRoute, onPembrokeLawn } from '../../client/src/three/pembrokePlan'
import { pedestrian, axisHeight, radius, halfHeight } from '../../client/src/three/motor'
import type { Vec2 } from '../../client/src/geo'
import { destinations, walkingRoute } from '../../client/src/geo/walkingRoute'
let world: R.World
before(async () => {
  await R.init()
  world = new R.World({ x: 0, y: -20, z: 0 })
  for (const [mesh, x, z, yaw] of [
    [collisionSurface(), 0, 0, 0],
    [collegeGeometry(), ...gate, collegeYaw],
  ] as const) {
    const geo = R.ColliderDesc.trimesh(
      Float32Array.from(mesh.getAttribute('position').array),
      Uint32Array.from(mesh.index!.array)
    )
    world.createCollider(
      geo.setTranslation(x, 0, z).setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) })
    )
    mesh.dispose()
  }
  world.step()
})
after(() => world?.free())
function walker(x: number, z: number, y = 0) {
  const p: Pose = { ...spawn('parade', 0), x, z, y }
  const body = world.createRigidBody(
    R.RigidBodyDesc.kinematicPositionBased().setTranslation(x, y + axisHeight, z)
  )
  const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
  const kcc = pedestrian(world)
  world.step()
  const ticks = { steps: 0, peak: 0 }
  function step(x: number, z: number, jump = false) {
    kcc.move(body, capsule, p, x, z, jump)
    world.step()
    ticks.steps++
    ticks.peak = Math.max(ticks.peak, p.y)
    const limit = Math.max(2, (camDeckHeight(p.x, p.z) ?? 0) + 0.2)
    assert.ok(p.y >= -0.032 && p.y < limit, 'Unexpected elevation at ' + JSON.stringify(p))
  }
  function walk(route: Vec2[]) {
    for (const [x, z] of route) {
      const distance = () => Math.hypot(p.x - x, p.z - z)
      const limit = Math.ceil(distance() * 14) + 120
      for (let count = 0; distance() > 0.13; count++) {
        assert.ok(count < limit, 'Blocked toward ' + [x, z] + ' at ' + JSON.stringify(p))
        const v = 6.4 / distance()
        step(v * (x - p.x), v * (z - p.z))
      }
    }
  }
  function finish() {
    kcc.dispose()
    world.removeRigidBody(body)
  }
  return { p, step, walk, ticks, finish }
}

test('single continuous Rapier walk from King’s Parade through Pembroke, along Silver Street to the Cam and over the bridge', () => {
  const a = walker(...pembrokeRoute[0])
  a.walk(pembrokeRoute)
  assert.ok(onPembrokeLawn(a.p.x, a.p.z))
  a.walk([...pembrokeRoute.slice(4)].reverse())
  a.walk([
    [-3.22, 183.74],
    [-26.12, 190.04],
    [-69.88, 199.6],
    [-99.83, 206.42],
    [-115.61, 210.73],
    [-119.78, 213.23],
    [-137.43, 227.33],
    [-149.26, 237.25],
    [-162.12, 246.91],
  ])
  assert.ok(a.ticks.steps > 4400)
  assert.ok(a.ticks.peak > 0.8 && a.p.y < 0.06)
  a.finish()
})
test('capsule cannot pass through a wall and slides along a college wall', () => {
  const a = walker(5.45, -10)
  for (let n = 0; n < 160; n++) a.step(4, 0)
  const x = a.p.x
  assert.ok(x > 8 && x < 10, 'East wall ' + x)
  for (let n = 0; n < 45; n++) a.step(3, -3)
  assert.ok(a.p.z < -11.7 && a.p.x < 10)
  a.finish()
})
test('step over the kerb, jump and land on level stone', () => {
  const a = walker(8.9, -40.5)
  a.walk([[12.75, -40.5]])
  assert.ok(a.ticks.peak > 0.025)
  for (let n = 0; n < 70; n++) a.step(0, 0, n === 3)
  assert.ok(a.ticks.peak > 0.68 && a.p.y < 0.02)
  a.finish()
})
test('The six Cam crossings carry walkers in both directions above a clear navigable arch', () => {
  const spans = bridges.filter(raised)
  assert.equal(spans.length, 6)
  for (const f of spans) {
    const { point, angle, w, approach, height } = bridgeSection(f)
    const [cx, cz] = point(0.5, 0)
    const dx = Math.cos(angle),
      dz = -Math.sin(angle)
    // A horizontal ray at head height catches invisible parapet or prop
    // collisions left behind at water level, even when the deck is clear.
    for (const m of [-2, -1, 0, 1, 2]) {
      const x = cx + m * dx,
        z = cz + m * dz
      assert.ok(camHeadroom(x, z) >= 2.55, f.id)
      assert.equal(camHeadroom(x - dz * (w + 1), z + dx * (w + 1)), Infinity)
      const ray = new R.Ray({ x: x - dz * (w + 0.5), y: 2.4, z: z + dx * (w + 0.5) }, { x: dz, y: 0, z: -dx })
      assert.ok(!world.castRay(ray, 2 * w + 1, true), f.id + ' at ' + m)
    }
    const start = point(-(approach + 1) / deckSteps, 0)
    // The eastern end of the timber bridge terminates flush with the
    // Queens’ College building w148215562. Walk up to its threshold.
    const end = point(f.id === 'w148215555' ? 0.96 : 1 + (approach + 1) / deckSteps, 0)
    const a = walker(...start)
    try {
      a.walk([[cx, cz], end, [cx, cz], start])
      assert.ok(Math.abs(a.ticks.peak - height(0.5)) < 0.08 && a.p.y < 0.1, f.id)
    } finally {
      a.finish()
    }
  }
})
test('The Silver Street footway connects to the landing below The Anchor', () => {
  const { side } = anchorSteps
  const start = side(0, -0.7)
  const a = walker(...start, camDeckHeight(...start)! + 0.03)
  try {
    a.walk([side(0, 1.25)])
    assert.ok(a.p.y < 0.1)
    a.walk([start])
    assert.ok(a.p.y > 0.8)
  } finally {
    a.finish()
  }
})
test('King’s College Bridge has a climb and descent between grassy banks', () => {
  const a = walker(-216, 21.48)
  a.walk([
    [-230, 23.7],
    [-243.15, 25.77],
    [-245, 26],
  ])
  assert.ok(a.ticks.peak > 1.45 && a.p.y < 0.04)
  a.finish()
})
test('walk through the north end of the street to Market Square', () => {
  const a = walker(5.45, -10)
  a.walk([
    [7.74, -28.8],
    [11.12, -63.41],
    [20.31, -122.34],
    [44.85, -124.59],
    [83.45, -128.13],
    [85.29, -128.26],
    [88.6, -133.5],
  ])
  a.finish()
})
test('Rapier can follow the waypoints drawn on the city map', () => {
  for (const [origin, destination] of [
    ['parade', 'court'],
    ['court', 'dock'],
    ['parade', 'market'],
    ['parade', 'bridge'],
  ] as const) {
    const a = walker(...destinations[origin])
    try {
      a.walk(walkingRoute(destinations[origin], destinations[destination]))
      assert.ok(Math.hypot(a.p.x - destinations[destination][0], a.p.z - destinations[destination][1]) < 1.9)
    } finally {
      a.finish()
    }
  }
})
test('partners joining on foot start outside buildings, within reach of the dock route', () => {
  for (const zone of ['court', 'parade', 'market', 'river', 'trumpington'] as const) {
    for (const slot of [0, 1]) {
      const p = spawn(zone, slot)
      assert.ok(streetClear(p.x, p.z, 0.45), zone + ' spawn ' + slot + ' is obstructed')
      if (zone === 'river') {
        assert.ok(Math.abs(p.y - camDeckHeight(p.x, p.z)!) < 0.04)
        const a = walker(p.x, p.z, p.y)
        try {
          // Mill Lane is around the corner from the Silver Street approach.
          a.walk(walkingRoute([p.x, p.z], destinations.dock))
          assert.ok(Math.hypot(a.p.x - destinations.dock[0], a.p.z - destinations.dock[1]) < 1.5)
        } finally {
          a.finish()
        }
      }
    }
  }
})
