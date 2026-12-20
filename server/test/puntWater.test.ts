import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hireBerths, withinCity, type Pose } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { bridgeSection, raised } from '../../client/src/three/bridgeProfile'
import { hireFleet } from '../../client/src/three/life/hireFleet'
import { millBerth, millGate } from '../../client/src/three/life/millBerth'
import { puntRoutes } from '../../client/src/three/life/puntMotion'
import { canFloat, puntClearance } from '../../client/src/three/life/puntWater'
import { togglePunt, updatePunt } from '../../client/src/three/life/selfHire'

test('Each hire punt can reverse and turn out of a full row without crossing a landing', () => {
  assert.equal(hireBerths.length, 28)
  for (const [id, { x, z, yaw, height }] of hireBerths.entries()) {
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    assert.ok(canFloat(x, z, yaw, id))
    assert.equal(puntClearance(x, z), Infinity)
    assert.equal(canFloat(x - 0.04 * s, z - 0.04 * c, yaw, id), false)
    const p: Pose = { x: x - 4.1 * s, y: height, z: z - 4.1 * c, yaw: yaw + Math.PI, pitch: 0 }
    for (let i = 0; i < 215; i++) updatePunt(p, 2 * s, 2 * c, 0, 0, 1 / 60)
    togglePunt(p)
    const b = p.punt
    assert.ok(b?.control && b.id === id)
    for (let i = 0; i < 600 && Math.hypot(b.x - x, b.z - z) < 8; i++) updatePunt(p, 0, 0, -1, 0, 1 / 60)
    // Above the weir the bow must clear the bevels before turning
    // parallel to the narrow bank. Take the same turn on the lower Cam.
    for (let i = 0; i < 120; i++) updatePunt(p, 0, 0, i < 60 ? 0 : -1, i < 52 ? -1 : 0, 1 / 60)
    assert.ok(
      Math.hypot(b.x - x, b.z - z) > 9 && b.yaw - yaw > 0.6 && b.speed < -0.5,
      'Launch from berth ' + id
    )
  }
})

test('A punt clears all three water edges of the Mill Lane ticket queue', () => {
  // Take the boat in the last slot by the kiosk. Its empty berth leaves
  // room to turn the bow against the diagonal at the end of the pontoon.
  assert.ok(canFloat(-113.7, 274.7, -Math.PI / 3, 1))
  assert.equal(canFloat(-113.4, 274.7, -Math.PI / 3, 1), false)
  assert.ok(canFloat(-114.1, 277, -Math.PI / 2))
  assert.equal(canFloat(-114, 277, -Math.PI / 2), false)
  assert.ok(canFloat(-112.2, 282.5, -Math.PI / 3))
  assert.equal(canFloat(-112.2, 282.1, -Math.PI / 3), false)
})

test('An occupied berth clears as its boat leaves but the boat itself still blocks the river', () => {
  const hulls = hireBerths.map(({ x, z, yaw }) => ({ x, z, yaw }))
  const { x, z, yaw } = hulls[0]
  assert.equal(canFloat(x, z, yaw, 1, hulls), false)
  const destination = { x: -225, z: -20, yaw: 0 }
  hulls[0] = destination
  assert.ok(canFloat(x, z, yaw, 1, hulls))
  assert.ok(canFloat(destination.x, destination.z, 0, 0, hulls))
  assert.equal(canFloat(destination.x, destination.z, 0, 1, hulls), false)
})

test('Late movement packets can leave hulls touching, but the driver can still back away', () => {
  const fleet = hireFleet('local')
  const p: Pose = { x: -225, y: 0.4, z: -17.14, yaw: 0, pitch: 0 }
  const local = { x: -225, z: -20, yaw: 0 }
  Object.assign(fleet.hulls[0], local)
  Object.assign(fleet.hulls[1], { x: -225, z: -27.32, yaw: Math.PI })
  p.punt = { ...local, id: 0, control: true, phase: 0, stroke: 0, drive: 0, steer: 0, speed: 0, low: 0 }
  const b = p.punt
  assert.equal(canFloat(b.x, b.z, b.yaw, b.id, fleet.hulls), false)
  for (let i = 0; i < 30; i++) updatePunt(p, 0, 0, 1, 0, 1 / 60, fleet)
  assert.equal(b.z, local.z)
  for (let i = 0; i < 60; i++) updatePunt(p, 0, 0, -1, 0, 1 / 60, fleet)
  assert.ok(b.z > local.z + 0.08)
  assert.ok(canFloat(b.x, b.z, b.yaw, b.id, fleet.hulls))
})

test('All guided circuits clear the moorings on both sides of the weir and stay inside the map', () => {
  for (const route of puntRoutes()) {
    for (let t = 0; t < route.duration; t += 0.5) {
      const { x, z, yaw } = route.sample(t)
      assert.ok(withinCity(x, z, 4))
      assert.ok(canFloat(x, z, yaw - Math.PI / 2, -1), 'Guide at ' + x + ',' + z)
    }
  }
})

test('Both hull ends and the sides have to clear the banks', () => {
  assert.ok(canFloat(-225, -20, 0))
  assert.equal(canFloat(-225, -20, Math.PI / 2), false)
  // All four corners are in water but the bank below Queens’ catches the gunwale.
  assert.equal(canFloat(-172.6, 178.1, 0), false)
  assert.ok(canFloat(-172.8, 178.1, 0))
  assert.equal(canFloat(0, 0, 0), false)
  assert.equal(canFloat(-127, -450, 0), false) // Wren Bridge is outside the navigable reaches.
})

test('Each central arch admits the standing punter near its crown and blocks its low sides', () => {
  for (const bridge of city.bridges.filter(raised)) {
    const { point, angle } = bridgeSection(bridge)
    assert.ok(puntClearance(...point(0.5, 0)) >= 2.3, bridge.id)
    assert.ok(canFloat(...point(0.5, 0), angle), bridge.id)
    for (const t of [0.05, 0.95]) assert.equal(canFloat(...point(t, 0), angle), false, bridge.id)
    // The surveyed King's and Clare arches also admit a punt a
    // quarter of the way across. The other openings are narrower.
    const wide = bridge.id === 'w12727892' || bridge.id === 'w25757308'
    assert.equal(canFloat(...point(0.25, 0), angle), wide, bridge.id)
  }
})

test('Back out, turn and punt through all six arches and back to Mill Lane for a bow-first landing', () => {
  // Walk from the bow onto the till. Steer solely by the controller's inputs.
  const { x, z, yaw } = millBerth
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  const p: Pose = { x: x - 4 * s, z: z - 4 * c, y: millGate.height, yaw: yaw + Math.PI, pitch: 0 }
  for (let i = 0; i < 215; i++) updatePunt(p, 2 * s, 2 * c, 0, 0, 1 / 60)
  togglePunt(p)
  const boat = p.punt
  assert.ok(boat?.control)
  const outward: Vec2[] = [
    [x + 10 * s, z + 10 * c],
    [-137.6, 241],
    [-143.35, 232.28], // Silver Street
    [-167.51, 198.865], // Mathematical
    [-178, 179],
    [-201, 130],
    [-214, 94],
    [-225, 55],
    [-230.2, 23], // King's
    [-234, -53],
    [-236.8, -111.55], // Clare
    [-240, -199],
    [-242, -206], // Garret Hostel
    [-243, -240],
    [-249.53, -296.385], // Trinity
    [-244, -318],
    [-232, -345],
    [-219, -370],
    [-182, -383],
    [-158, -396],
    [-134, -417],
    [-130, -441],
  ]
  const route = [...outward, ...outward.slice(0, -1).reverse(), [x, z]]
  let crossings = 0,
    under = false
  for (const [index, [a, b]] of route.entries()) {
    let steps = 0
    const tolerance = index === route.length - 1 ? 0.9 : 2.25
    while (Math.hypot(boat.x - a, boat.z - b) > tolerance) {
      if (++steps > 90 * 60) assert.fail(`stuck before ${a},${b}`)
      const delta = Math.atan2(boat.x - a, boat.z - b) - boat.yaw + (index === 0 ? Math.PI : 0)
      const angle = Math.atan2(Math.sin(delta), Math.cos(delta))
      const turn = Math.abs(angle) < 0.04 ? 0 : -Math.sign(angle)
      const drive = index === 0 ? -1 : 1
      updatePunt(p, 0, 0, Math.abs(angle) < 0.55 ? drive : 0, turn, 1 / 60)
      const overhead = puntClearance(p.x, p.z) < Infinity
      if (overhead && !under) crossings++
      if (overhead) assert.ok(boat.low > 0.95, 'pole lowered before entering the arch')
      under = overhead
    }
  }
  assert.equal(crossings, 12)
  togglePunt(p)
  assert.equal(boat.control, false)
  assert.equal(boat.x, x)
  assert.equal(boat.z, z)
  assert.ok(Math.cos(boat.yaw - yaw) > 0.99)
  for (let i = 0; i < 300 && p.punt; i++) updatePunt(p, -2 * s, -2 * c, 0, 0, 1 / 60)
  assert.equal(p.punt, undefined)
  assert.ok(Math.abs(p.y - millGate.height) < 0.01)
})
