import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn, terrainHeight, type Pose } from '@camwalk/shared'
import { bridges, streetClear } from '../../client/src/three/streetPlan'
import {
  anchorSteps,
  bridgeSection,
  raised,
  camDeckHeight,
  camHeadroom,
  deckSteps,
} from '../../client/src/three/bridgeProfile'
import { attachWalkSurfaces } from '../../tools/verification/walkSurfaces.mjs'
import { initialHeight, walkHeight } from '../../client/src/three/walkHeight'
import { forEachRegionalDeck, regionalDeckHeight } from '../../client/src/three/regional/bridgeDecks'
import { pembrokeRoute, onPembrokeLawn } from '../../client/src/three/pembrokePlan'
import { pedestrian, axisHeight, radius, halfHeight, standingEyeHeight } from '../../client/src/three/motor'
import type { Vec2 } from '../../client/src/geo'
import { destinations, walkingRoute } from '../../client/src/geo/walkingRoute'
let world: R.World
before(async () => {
  await R.init()
  world = new R.World({ x: 0, y: -20, z: 0 })
  attachWalkSurfaces(world)
  world.step()
})
after(() => world?.free())
function walker(x: number, z: number, y = walkHeight(x, z)) {
  const p: Pose = { ...spawn('parade', 0), x, z, y }
  const body = world.createRigidBody(
    R.RigidBodyDesc.kinematicPositionBased().setTranslation(x, y + axisHeight, z)
  )
  const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
  const kcc = pedestrian(world)
  world.step()
  const ticks = { steps: 0, deckPeak: 0, lift: 0 }
  function step(x: number, z: number, jump = false, maxRise = 1) {
    kcc.move(body, capsule, p, x, z, jump)
    world.step()
    ticks.steps++
    ticks.lift = Math.max(ticks.lift, p.y - terrainHeight(p.x, p.z))
    if (camDeckHeight(p.x, p.z) !== undefined) ticks.deckPeak = Math.max(ticks.deckPeak, p.y)
    const dy = p.y - walkHeight(p.x, p.z, p.y)
    assert.ok(dy >= -0.032 && dy < maxRise, 'Unexpected elevation ' + dy + ' at ' + JSON.stringify(p))
  }
  function walk(route: Vec2[], speed = 6.4) {
    for (const [x, z] of route) {
      const distance = () => Math.hypot(p.x - x, p.z - z)
      const limit = Math.ceil((distance() * 90) / speed) + 120
      for (let count = 0; distance() > 0.13; count++) {
        assert.ok(count < limit, 'Blocked toward ' + [x, z] + ' at ' + JSON.stringify(p))
        const v = speed / distance()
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
  assert.ok(a.ticks.deckPeak > 3 && Math.abs(a.p.y - walkHeight(a.p.x, a.p.z)) < 0.06)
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
  assert.ok(a.ticks.lift > 0.025 && a.ticks.lift < 0.15)
  for (let n = 0; n < 70; n++) a.step(0, 0, n === 3)
  assert.ok(a.ticks.lift > 0.68 && Math.abs(a.p.y - walkHeight(a.p.x, a.p.z)) < 0.02)
  a.finish()
})
test('The six Cam crossings carry walkers in both directions above a clear navigable arch', () => {
  const spans = bridges.filter(raised)
  assert.equal(spans.length, 6)
  for (const f of spans) {
    const { point, angle, w, approach, top } = bridgeSection(f)
    // The Trinity crown is lower than the other five arches.
    const clearance = f.id === 'w166155996' ? 2.32 : 2.55
    const [cx, cz] = point(0.5, 0)
    const dx = Math.cos(angle),
      dz = -Math.sin(angle)
    // Both abutments should meet their banks to within a low kerb,
    // well below the controller's maximum automatic step of 29 cm.
    for (const t of [-approach / deckSteps, 1 + approach / deckSteps]) {
      const bank = point(t, 0)
      assert.ok(Math.abs(terrainHeight(...bank) - camDeckHeight(...bank)!) < 0.1, f.id + ' join ' + t)
    }
    // A horizontal ray at head height catches invisible parapet or prop
    // collisions left behind at water level, even when the deck is clear.
    for (const m of [-2, -1, 0, 1, 2]) {
      const x = cx + m * dx,
        z = cz + m * dz
      assert.ok(camHeadroom(x, z) >= clearance, f.id)
      assert.equal(camHeadroom(x - dz * (w + 1), z + dx * (w + 1)), Infinity)
      const ray = new R.Ray(
        { x: x - dz * (w + 0.5), y: Math.min(clearance, 2.4), z: z + dx * (w + 0.5) },
        { x: dz, y: 0, z: -dx }
      )
      assert.ok(!world.castRay(ray, 2 * w + 1, true), f.id + ' at ' + m)
      // A horizontal ray alone can miss an uncut patch of terrain
      // running through the water below an otherwise clear arch.
      const fromWater = new R.Ray({ x, y: -0.1, z }, { x: 0, y: 1, z: 0 })
      assert.ok(!world.castRay(fromWater, clearance + 0.1, true), f.id + ' channel at ' + m)
    }
    const start = point(-(approach + 1) / deckSteps, 0)
    // The eastern end of the timber bridge terminates flush with the
    // Queens’ College building w148215562. Walk up to its threshold.
    const end = point(f.id === 'w148215555' ? 0.96 : 1 + (approach + 1) / deckSteps, 0)
    const a = walker(...start)
    try {
      a.walk([[cx, cz], end, [cx, cz], start])
      assert.ok(Math.abs(a.ticks.deckPeak - Math.max(...top)) < 0.08, f.id + ' crest')
      assert.ok(Math.abs(a.p.y - walkHeight(a.p.x, a.p.z)) < 0.1, f.id + ' bank')
    } finally {
      a.finish()
    }
  }
})
test('The punt camera clears the water polygon join south of Silver Street', () => {
  for (const y of [1.2, 2.4, 3.4]) {
    const eye = { x: -135.89, y, z: 241.86 }
    const arm = { x: -138.47 - eye.x, y: 0, z: 238.79 - eye.z }
    assert.equal(world.castRay(new R.Ray(eye, arm), 1, true), null)
    const sweep = world.castShape(eye, { x: 0, y: 0, z: 0, w: 1 }, arm, new R.Ball(0.16), 0, 1, true)
    assert.equal(sweep, null)
  }
})
test('A stationary walker stays planted on bridge ramps, the Anchor stairs and Castle Mound', () => {
  const slopes: Vec2[] = [
    bridgeSection({ id: 'w148215555' }).point(0.2, 0),
    anchorSteps.side(0, 0.5),
    [-189.9, -892],
  ]
  for (const [x, z] of slopes) {
    const a = walker(x, z, walkHeight(x, z) + 0.1)
    try {
      for (let i = 0; i < 30; i++) a.step(0, 0)
      const rest = { ...a.p }
      for (let i = 0; i < 300; i++) a.step(0, 0)
      assert.ok(Math.hypot(a.p.x - rest.x, a.p.y - rest.y, a.p.z - rest.z) < 0.001, 'Drift at ' + [x, z])
    } finally {
      a.finish()
    }
  }
})
test('The Silver Street footway connects to the landing below The Anchor', () => {
  const { side } = anchorSteps
  const start = side(0, -0.3)
  const a = walker(...start)
  try {
    a.walk([side(0, 1.1)])
    assert.ok(Math.abs(a.p.y - anchorSteps.foot) < 0.03)
    a.walk([start])
    assert.ok(Math.abs(a.p.y - walkHeight(...start)) < 0.03)
  } finally {
    a.finish()
  }
})
test('The Cam bank meets the parapets even where bridge ends cross the bank at a skew', () => {
  // Run at the water just behind each exposed bridge end. These routes
  // used to pass through gaps between the parapet and the bank cutout.
  for (const [x, z, u, v, jumpAt] of [
    [-243.55, 26.5, -243.55, 31], // King's west
    [-243.32, 27.03, -242.79, 30.39], // inside the bend in the same bank
    [-254.92, -197.45, -253.14, -194.55], // Garret Hostel west
    [-239.1, -294.7, -239.4, -291.31], // Trinity east
    [-241.93, 26.46, -242.87, 30, 3], // jump downhill into the King's parapet
    [-147.29, 240.19, -144, 241.81, 3], // jump from the raised Silver Street flags
  ]) {
    const a = walker(x, z)
    try {
      for (let i = 0; i < 65; i++) {
        const dx = u - a.p.x,
          dz = v - a.p.z
        const speed = 6.4 / Math.hypot(dx, dz)
        a.step(dx * speed, dz * speed, i === jumpAt)
      }
      assert.ok(a.p.y > 2 && Math.hypot(a.p.x - u, a.p.z - v) > 1, JSON.stringify(a.p))
    } finally {
      a.finish()
    }
  }
})
test('The two island footbridges keep a runner between the rails over the side channel', () => {
  for (const [x, z, dx, dz] of [
    [-228.894, 387.552, 0.98, 0.2],
    [-217.15, 352.4, 0.93, -0.37],
  ]) {
    for (const side of [-1, 1]) {
      const a = walker(x, z)
      try {
        for (let i = 0; i < 60; i++) a.step(side * dx * 4, side * dz * 4, i === 3)
        assert.ok(Math.hypot(a.p.x - x, a.p.z - z) < 0.9, JSON.stringify(a.p))
      } finally {
        a.finish()
      }
    }
  }
})
test('King’s College Bridge has a climb and descent between grassy banks', () => {
  const a = walker(-216, 21.48)
  a.walk([
    [-230, 23.7],
    [-243.15, 25.77],
    [-245, 26],
  ])
  assert.ok(a.ticks.deckPeak > 4.4 && Math.abs(a.p.y - walkHeight(a.p.x, a.p.z)) < 0.04)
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
        const a = walker(p.x, p.z, initialHeight(p))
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

test('Regional deck colliders follow their profiles and join the banks in both directions', () => {
  const routes = new Map<string, Vec2[]>()
  forEachRegionalDeck((a, b, c, d, way) => {
    const first: Vec2 = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2]
    const last: Vec2 = [(c[0] + d[0]) / 2, (c[2] + d[2]) / 2]
    const path = routes.get(way.id) ?? [first]
    path.push(last)
    routes.set(way.id, path)
    const x = (first[0] + last[0]) / 2,
      z = (first[1] + last[1]) / 2
    const y = regionalDeckHeight(x, z)
    assert.ok(y !== undefined, way.id)
    const ray = new R.Ray({ x, y: y + 1, z }, { x: 0, y: -1, z: 0 })
    const hit = world.castRay(ray, 1.25, true)
    assert.ok(hit && Math.abs(hit.timeOfImpact - 1) < 0.03, way.id + ' at ' + [x, z])
  })
  // The enclosed gallery has private approaches, and Green Dragon
  // lies beyond the city fence. Both still need correct physical decks.
  assert.ok(routes.has('w172186487') && routes.has('w4008103'))
  for (const id of [
    'w26201064',
    'w3986910',
    'w3992971',
    'w1447831381',
    'w1447830675',
    'w4241931',
    'w53664089',
    'w4276093',
    'w3709356',
  ]) {
    const path = routes.get(id)!
    const a = walker(...path[0], walkHeight(...path[0]) + 0.04)
    try {
      a.walk(path)
      a.walk(path.slice().reverse())
    } finally {
      a.finish()
    }
  }
})

test('The public stairways connect Mill Road and Carter Bridge to their lower paths', () => {
  for (const path of [
    [
      [1638.4, 607.1],
      [1640.9, 601.8],
      [1641.8, 602.26],
      [1650.6, 606.3],
      [1657.7, 603.2],
    ],
    [
      [1378.6, 881.5],
      [1379.4, 878.7],
      [1380.7, 873.7],
      [1386.6, 874.8],
    ],
  ] as Vec2[][]) {
    const a = walker(...path[0])
    const top = a.p.y
    try {
      a.walk(path, 4)
      assert.ok(a.p.y < top - 2.5)
      a.walk(path.slice().reverse(), 4)
      assert.ok(Math.abs(a.p.y - top) < 0.08)
    } finally {
      a.finish()
    }
  }
})

test('The Hills Road busway and cycleway and the paths below Carter remain passable', () => {
  for (const [from, to] of [
    [
      [1196.78, 1447.31],
      [1187.03, 1466.73],
    ],
    [
      [1189.16, 1472.31],
      [1199.41, 1452.97],
    ],
    [
      [1390.04, 882.31],
      [1394.15, 887.65],
    ],
    [
      [1390.53, 886.9],
      [1385.79, 880.9],
    ],
  ] as [Vec2, Vec2][]) {
    const a = walker(...from, terrainHeight(...from) + 0.03)
    try {
      a.walk([to, from])
      assert.ok(a.ticks.lift < 0.1)
    } finally {
      a.finish()
    }
  }
})

test('Diagonal jumps cannot cross the narrow handrails on Crusoe Bridge', () => {
  const x = 17.25,
    z = 648.05
  const length = Math.hypot(8.1, -4.5),
    tx = 8.1 / length,
    tz = -4.5 / length
  for (const side of [-0.8, 0.8]) {
    for (const along of [-0.6, 0.6]) {
      const a = walker(x, z)
      try {
        for (let i = 0; i < 49; i++) {
          a.step(7.3 * (along * tx - side * tz), 7.3 * (along * tz + side * tx), i === 3)
          assert.ok(Math.abs((a.p.z - z) * tx - (a.p.x - x) * tz) < 0.82 - radius + 0.03)
        }
      } finally {
        a.finish()
      }
    }
  }
})

test('A downhill jump off Crusoe steps lands on the bank without obstructing the camera', () => {
  const x = 23.3,
    z = 644.7
  const eye = { x, y: walkHeight(x, z) + standingEyeHeight, z }
  const ray = new R.Ray(eye, { x: 0.482, y: 0, z: 0.876 })
  assert.ok(world.castRay(ray, 1.2, true)?.collider.isSensor())
  assert.equal(world.castRay(ray, 1.2, true, R.QueryFilterFlags.EXCLUDE_SENSORS), null)
  for (const [u, v, dx, dz] of [
    [x, z, 6.65, 3.005], // over the water-facing handrail
    [22.7, 645.03, 6.843, 4.141], // beyond its foot toward the bank
  ]) {
    const a = walker(u, v)
    try {
      for (let i = 0; i < 18; i++) a.step(0, 0)
      for (let i = 0; i < 86; i++) a.step(dx, dz, i === 3, 2.4)
      assert.ok(streetClear(a.p.x, a.p.z, radius) && a.p.x > 29)
    } finally {
      a.finish()
    }
  }
})

test('Jumping down the Hills Road steps keeps the walker off the retaining wall', () => {
  const x = 1223.68,
    z = 1508.79
  const eye = { x, y: walkHeight(x, z) + standingEyeHeight, z }
  const ray = new R.Ray(eye, { x: 0.91, y: 0, z: -0.415 })
  assert.equal(world.castRay(ray, 1.4, true, R.QueryFilterFlags.EXCLUDE_SENSORS), null)
  for (const [dx, dz] of [
    [0, 4],
    [3.1, 2.5],
  ]) {
    const a = walker(x, z, walkHeight(x, z) + 0.06)
    try {
      for (let i = 0; i < 12; i++) a.step(0, 0)
      for (let i = 0; i < 34; i++) a.step(dx, dz, i === 0, 2.2)
      for (let i = 0; i < 60; i++) a.step(0, 0, false, 2.2)
      const y = regionalDeckHeight(a.p.x, a.p.z)
      assert.ok(y !== undefined && Math.abs(a.p.y - y) < 0.08)
    } finally {
      a.finish()
    }
  }
})

test('The Victoria Avenue towpath stays below the deck and stops at the riverbank', () => {
  const x = 564,
    z = -1017.6
  const a = walker(x, z, terrainHeight(x, z) + 0.02)
  try {
    a.walk([
      [556, z],
      [572, z],
      [x, z],
    ])
    assert.ok(a.p.y < walkHeight(x, z) - 3)
    for (let i = 0; i < 90; i++) a.step(0, -4)
    assert.ok(a.p.z > -1021 && a.p.z < -1020, 'Missing bank below bridge ' + a.p.z)
  } finally {
    a.finish()
  }
})
