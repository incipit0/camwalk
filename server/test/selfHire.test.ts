import assert from 'node:assert/strict'
import { test } from 'node:test'
import { area, hireBerths, puntSeat, type Pose } from '@camwalk/shared'
import { millBerth, millGate } from '../../client/src/three/life/millBerth'
import { hireFleet, rideVisitor } from '../../client/src/three/life/hireFleet'
import { puntMode, togglePunt, updatePunt } from '../../client/src/three/life/selfHire'

const { x, z, yaw } = millBerth
const s = Math.sin(yaw),
  c = Math.cos(yaw)
const atGate = (offset = 0): Pose => ({
  x: x - 4.11 * s + offset * c,
  z: z - 4.11 * c - offset * s,
  y: millGate.height,
  yaw: yaw + Math.PI,
  pitch: 0,
})
function move(p: Pose, steps: number, forward = 0, turn = 0) {
  for (let i = 0; i < steps; i++) {
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw)
    updatePunt(p, 4 * (turn * c - forward * s), -4 * (turn * s + forward * c), forward, turn, 1 / 60)
  }
}
function board() {
  const p = atGate()
  move(p, 215, 1)
  assert.equal(puntMode(p), 'berth')
  togglePunt(p)
  assert.equal(puntMode(p), 'launch')
  assert.equal(p.yaw, yaw)
  return p
}

test('Only a walker entering through the open gate can board. The pole is on the stern deck.', () => {
  for (const p of [atGate(0.74), { ...atGate(), y: 1.2 }]) {
    move(p, 1, 1)
    assert.equal(p.punt, undefined)
  }
  const p = atGate()
  move(p, 1, -1)
  assert.equal(puntMode(p), undefined)
  move(p, 24, 1)
  assert.equal(puntMode(p), 'bow')
  assert.ok(Math.abs(p.y - 0.4) < 1e-6)
  togglePunt(p)
  assert.equal(p.punt?.control, false)
  move(p, 104, 1)
  assert.equal(puntMode(p), 'bow')
  assert.equal(p.y, 0.115)
  togglePunt(p)
  assert.equal(p.punt?.control, false)
  move(p, 87, 1)
  assert.equal(puntMode(p), 'berth')
  assert.ok(Math.abs(p.y - 0.4) < 1e-6)
  move(p, 50, 1)
  assert.equal(puntMode(p), 'berth', 'the river end is not an exit')
  move(p, 250, -1)
  assert.equal(p.punt, undefined)
  assert.ok(Math.abs(p.y - millGate.height) < 1e-6)
})

test('Taking the pole while still walking forward keeps the bow tied up for passengers', () => {
  const p = board()
  move(p, 60, 1)
  assert.equal(puntMode(p), 'launch')
  assert.equal(p.punt!.drive, 0)
  const fleet = hireFleet('punter')
  fleet.hulls[0].driver = fleet.me
  togglePunt(p, fleet)
  // The server may still list this player as driver until the next packet.
  const before = [p.x, p.z, p.bodyYaw]
  updatePunt(p, 0, 0, 0, 0, 1 / 60, fleet)
  assert.deepEqual([p.x, p.z, p.bodyYaw], before)
})

test('A tap of S backs out and coasts, then W brings the bow back to the gate', () => {
  const p = board()
  const b = p.punt!
  const gap = () => Math.hypot(b.x - x, b.z - z)
  move(p, 1, -1)
  move(p, 45)
  assert.equal(b.drive, -1)
  assert.ok(b.stroke > 0 && b.speed < 0)
  move(p, 90)
  assert.equal(b.drive, 0)
  const speed = b.speed
  move(p, 10)
  assert.ok(b.speed < 0 && b.speed > speed)
  assert.ok(gap() > 1.6)
  move(p, 60, 1)
  assert.ok(b.speed > 0 && b.drive === 1)
  for (let i = 0; i < 360 && gap() > 0.5; i++) move(p, 1, 1)
  assert.equal(puntMode(p), 'moor')
  togglePunt(p)
  assert.equal(gap(), 0)
  assert.equal(b.speed, 0)
  assert.equal(b.yaw, yaw)
  move(p, 225, 1)
  assert.equal(p.punt, undefined)
})

test('A stern-first return keeps the same shore access until the punt resets', () => {
  const fleet = hireFleet('local')
  const p = board()
  Object.assign(p.punt!, { x: x + s, z: z + c, yaw: yaw + Math.PI })
  p.yaw = yaw + Math.PI
  assert.equal(puntMode(p, fleet), 'moor')
  togglePunt(p, fleet)
  assert.equal(p.punt!.yaw, yaw + Math.PI)
  move(p, 50, -1)
  assert.equal(p.punt, undefined)
  const visitor = atGate()
  for (let i = 0; i < 38; i++) updatePunt(visitor, 4 * s, 4 * c, 1, 0, 1 / 60, fleet)
  assert.equal(puntMode(visitor, fleet), 'berth')
  togglePunt(visitor, fleet)
  assert.equal(puntMode(visitor, fleet), 'helm')
})

test('Steering follows the hull while looking around, releasing the pole keeps feet on deck', () => {
  const p = board()
  const b = p.punt!
  move(p, 460, -1) // Clear both neighbouring hulls before turning.
  p.yaw += 0.3
  move(p, 40, 0, 1)
  assert.ok(b.yaw < yaw - 0.28 && b.steer > 0.9)
  assert.ok(Math.abs(p.yaw - b.yaw - 0.3) < 0.00001)
  assert.equal(p.bodyYaw, b.yaw)
  move(p, 52, 0, -1)
  assert.ok(b.yaw > yaw && b.steer < -0.9)
  togglePunt(p)
  assert.equal(b.control, false)
  assert.equal(b.drive, 0)
  assert.equal(puntMode(p), 'till')
  move(p, 300, -1, 1)
  assert.ok(p.punt)
  assert.ok(Math.hypot(p.x - b.x, p.z - b.z) < 3.5)
  togglePunt(p)
  assert.equal(b.control, true)
  assert.equal(p.yaw, b.yaw)
})

test('One shared hull carries a seated passenger who can take over after release', () => {
  const fleet = hireFleet('second')
  const helm = board()
  const state = fleet.hulls[0]
  fleet.sync([{ ...state, driver: 'first', riders: ['first'] }])
  const p = atGate()
  const walk = (steps: number, f = 0) => {
    for (let i = 0; i < steps; i++) updatePunt(p, 4 * f * s, 4 * f * c, f, 0, 1 / 60, fleet)
  }
  walk(24, 1)
  assert.equal(puntMode(p, fleet), 'riding')
  togglePunt(p, fleet)
  assert.equal(p.punt?.control, false)
  walk(140, 1)
  assert.equal(puntMode(p, fleet), 'sit')
  state.seats = ['first', null, null, null]
  togglePunt(p, fleet)
  assert.ok(p.seated)
  assert.equal(p.punt?.seat, 1)
  const seat = puntSeat(1)
  move(helm, 460, -1)
  move(helm, 60, -1, 1)
  fleet.moved('first', helm)
  fleet.step(1)
  walk(1)
  assert.equal(state.x, helm.punt!.x)
  assert.ok(Math.abs(p.x - state.x - seat.x * Math.cos(state.yaw) - seat.z * Math.sin(state.yaw)) < 0.001)
  assert.ok(Math.abs(p.z - state.z + seat.x * Math.sin(state.yaw) - seat.z * Math.cos(state.yaw)) < 0.001)
  assert.ok(Math.abs(p.yaw - state.yaw) < 0.001)
  assert.equal(p.seated, true)
  // A passenger can still move out of a seat after the other player leaves.
  fleet.sync([{ ...state, driver: undefined, seats: [null, 'second'], riders: ['second'], speed: 0 }])
  togglePunt(p, fleet)
  assert.equal(p.seated, false)
  for (let i = 0; i < 50; i++) updatePunt(p, 2 * Math.sin(p.yaw), 2 * Math.cos(p.yaw), -1, 0, 1 / 60, fleet)
  assert.equal(puntMode(p, fleet), 'till')
  togglePunt(p, fleet)
  assert.equal(p.punt?.control, true)
  assert.equal(p.punt?.id, 0)
})

test('Every parked punt can be boarded, seated, steered and vacated at its own mooring', () => {
  const fleet = hireFleet('local')
  for (const [id, boat] of hireBerths.entries()) {
    const { x, z, yaw, height } = boat
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    const p: Pose = { x: x - 4.1 * s, z: z - 4.1 * c, y: height, yaw: yaw + Math.PI, pitch: 0 }
    assert.equal(area(x, z), 'river')
    assert.equal(area(p.x, p.z), 'river')
    const walk = (n: number, f: number) => {
      for (let i = 0; i < n; i++) updatePunt(p, 3 * s * f, 3 * c * f, f, 0, 1 / 60, fleet)
    }
    walk(64, 1)
    assert.equal(p.punt?.id, id)
    const hull = fleet.hulls[id]
    hull.seats = [null, null, null, null]
    for (const expected of [2, 3, 0, 1]) {
      if (expected === 0) walk(100, 1)
      assert.equal(puntMode(p, fleet), 'sit')
      togglePunt(p, fleet)
      assert.equal(p.punt!.seat! < 2, expected < 2)
      const i: number = p.punt!.seat!
      assert.equal(hull.seats[i], null)
      hull.seats[i] = 'visitor'
      togglePunt(p, fleet)
    }
    walk(50, 1)
    assert.equal(puntMode(p, fleet), 'berth')
    togglePunt(p, fleet)
    assert.equal(p.punt?.control, true)
    togglePunt(p, fleet)
    walk(225, -1)
    assert.equal(p.punt, undefined)
    assert.ok(Math.abs(p.y - height) < 0.001)
  }
})

test('A walker can reach a stray punt across touching ends once both boats stop', () => {
  const fleet = hireFleet('rescuer')
  const p = board()
  Object.assign(p.punt!, { x: -230, z: 0, yaw: 0 })
  togglePunt(p, fleet)
  const stray = fleet.hulls[1]
  Object.assign(stray, { x: -230, z: -8.7, yaw: 0 })
  const onward = () => updatePunt(p, 0, -3, 1, 0, 1 / 60, fleet)
  for (let i = 0; i < 215; i++) onward()
  assert.equal(p.punt!.id, 0)
  Object.assign(stray, { z: -7.5, speed: 1 })
  onward()
  assert.equal(p.punt!.id, 0)
  stray.speed = 0
  onward()
  assert.equal(p.punt!.id, 1)
  togglePunt(p, fleet)
  assert.equal(p.punt!.control, true)
})

test('Spectators see one boat and returning an abandoned hire only resets that hull', () => {
  const f = hireFleet('viewer')
  const start = board()
  const other = board()
  const away = { ...f.hulls[0], x: x - 10, z: z + 2, yaw: yaw - 0.3 }
  const adjacent = { ...f.hulls[1], x: x - 20 }
  f.sync([away, adjacent])
  rideVisitor(other, start, f.hulls[0], 1)
  assert.equal(other.punt!.x, away.x)
  assert.ok(Math.abs(other.bodyYaw! - away.yaw) < 0.001)
  assert.equal(f.hulls[0].x, away.x)
  f.sync([adjacent])
  assert.equal(f.hulls[0].x, x)
  assert.equal(f.hulls[1].x, adjacent.x)
})
