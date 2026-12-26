import assert from 'node:assert/strict'
import { test } from 'node:test'
import { area, hireBerths, puntSeat, teamSize, type Pose } from '@camwalk/shared'
import { city } from '../../client/src/geo'
import { bridgeSection } from '../../client/src/three/bridgeProfile'
import { companionLanding, invitationTrip } from '../../client/src/three/companions'
import { millBerth, millGate } from '../../client/src/three/life/millBerth'
import { angle, hireFleet, rideVisitor } from '../../client/src/three/life/hireFleet'
import { till, tread } from '../../client/src/three/life/puntDeck'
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
function move(p: Pose, steps: number, forward = 0, turn = 0, sprinting = false) {
  for (let i = 0; i < steps; i++) {
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw)
    updatePunt(
      p,
      4 * (turn * c - forward * s),
      -4 * (turn * s + forward * c),
      forward,
      turn,
      1 / 60,
      undefined,
      sprinting
    )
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

test('Sprinting boosts a driven punt stroke while held', () => {
  const normal = board()
  const sprint = structuredClone(normal)
  move(sprint, 60, 0, 0, true)
  assert.deepEqual(sprint, normal)

  move(normal, 45, -1)
  move(sprint, 45, -1, 0, true)
  assert.ok(sprint.punt!.speed < normal.punt!.speed)
  assert.ok(
    Math.hypot(sprint.punt!.x - x, sprint.punt!.z - z) > Math.hypot(normal.punt!.x - x, normal.punt!.z - z)
  )

  const held = structuredClone(sprint)
  move(sprint, 15, -1)
  move(held, 15, -1, 0, true)
  assert.ok(held.punt!.speed < sprint.punt!.speed)
})

test('The boarding lane clears seat backs and eases around the punter while preserving either seat choice', () => {
  const fleet = hireFleet('friend')
  fleet.sync([{ ...fleet.hulls[0], driver: 'guide', riders: ['guide'] }])
  for (const side of [-1, 1]) {
    const p = atGate(side * 0.43)
    let last = 0.43 * side
    const choices: number[] = []
    for (let i = 0; i < 230; i++) {
      const previousHeight = p.y
      updatePunt(p, 4 * s, 4 * c, 1, 0, 1 / 60, fleet)
      const across = (p.x - x) * c - (p.z - z) * s
      const along = (p.x - x) * s + (p.z - z) * c
      assert.ok(Math.abs(across - last) < 0.026, 'no sudden sidestep')
      assert.ok(Math.abs(p.y - previousHeight) < 0.016, 'smooth step onto both raised decks')
      last = across
      const run = Math.min(along - tread.bow, tread.stern - along)
      if (run > 0 && run < tread.run) {
        const surface = till.height - (till.height - tread.floor) * (run / tread.run)
        assert.ok(Math.abs(p.y - surface) < 1e-6, 'feet follow the sloping plank')
      }
      for (const seat of [0, 2]) {
        const gap = Math.abs(along - puntSeat(seat).z)
        if (gap < 0.75) assert.ok(Math.abs(across) + 0.207 < 0.26, 'boots clear the seat backs')
        if (gap < 0.016) {
          const sitting = { ...p, punt: { ...p.punt! } }
          togglePunt(sitting, fleet)
          assert.equal(sitting.y, tread.floor)
          choices.push(sitting.punt.seat!)
        }
      }
      assert.ok(Math.hypot(across - till.x, along - till.z) > 0.58, 'room for the driver')
    }
    assert.equal(puntMode(p, fleet), 'riding')
    assert.deepEqual(choices, side > 0 ? [3, 1] : [2, 0])
  }
})

test('The water sees the rendered pole, clears it on handover and never sends it back as a hull field', () => {
  const fleet = hireFleet('friend')
  const hull = fleet.hulls[0]
  const p = board()
  updatePunt(p, 0, 0, -1, 0, 1 / 60, fleet)
  assert.equal(hull.pole, p.punt)
  assert.ok(hull.localDriver)
  fleet.sync([{ ...hull, driver: fleet.me }])
  assert.equal(hull.pole, p.punt)
  togglePunt(p, fleet)
  assert.equal(hull.pole, undefined)
  assert.equal(hull.localDriver, false)
  const remote = atGate()
  const target = board()
  fleet.sync([{ ...hull, driver: 'guide' }])
  fleet.moved('guide', target)
  rideVisitor(remote, target, hull, 1)
  const update = { ...target, punt: { ...target.punt!, phase: 0.4 } }
  fleet.moved('guide', update)
  rideVisitor(remote, update, hull, 0.5)
  assert.equal(hull.pole, remote.punt)
  assert.equal(remote.punt?.phase, 0.2)
  assert.deepEqual(Object.keys(remote.punt!).sort(), Object.keys(target.punt!).sort())
  fleet.sync([{ ...hull, driver: 'third' }])
  assert.equal(hull.pole, undefined)
  const replacement = board()
  const next = atGate()
  fleet.moved('third', replacement)
  rideVisitor(next, replacement, hull, 1)
  fleet.moved('guide', update)
  rideVisitor(remote, update, hull, 1)
  assert.equal(hull.pole, next.punt, 'late movement and render from the old driver cannot reclaim the pole')
  fleet.sync([])
  assert.equal(hull.pole, undefined)
  assert.equal(hull.expectedDriverPose, undefined)
  rideVisitor(remote, target, hull, 1)
  assert.equal(hull.pole, undefined)
})

test('A suspended claim yields to the winner before either a physics step or another E press', () => {
  for (const resume of ['step', 'toggle']) {
    const fleet = hireFleet('second')
    const hull = fleet.hulls[0]
    const state = { ...hull, driver: 'first', riders: ['first', fleet.me] }
    const p = board()
    updatePunt(p, 0, 0, -1, 0, 1 / 60, fleet)
    assert.equal(hull.pole, p.punt)

    // The tab sleeps before sending our claim. The other rider wins and backs out.
    const winner = board()
    move(winner, 460, -1)
    fleet.sync([state])
    fleet.moved('first', winner)
    fleet.step(5)
    const remote = atGate()
    rideVisitor(remote, winner, hull, 1)
    assert.ok(Math.hypot(hull.x - x, hull.z - z) > 5)
    // A render may send before the next 60 Hz input tick. A stale passenger
    // position more than 4.5 m from the hull also triggers a server warp.
    assert.deepEqual([p.punt!.x, p.punt!.z], [hull.x, hull.z])
    const before = { ...hull }
    if (resume === 'step') updatePunt(p, 0, 0, -1, 0, 1 / 60, fleet)
    else togglePunt(p, fleet)
    assert.equal(puntMode(p, fleet), 'riding')
    assert.deepEqual(hull, before)
    assert.equal(hull.pole, remote.punt)
    assert.equal(p.punt!.drive, 0)
    assert.equal(p.punt!.speed, hull.speed)
    assert.ok(Math.hypot(p.x - remote.x, p.z - remote.z) > 0.58)

    fleet.sync([{ ...hull, driver: undefined, speed: 0 }])
    fleet.step(1 / 60)
    assert.equal(p.punt!.speed, 0)
    togglePunt(p, fleet)
    assert.equal(hull.pole, p.punt)
    assert.ok(p.punt!.control)
  }
})

test('A sleeping claimant yields after a rival releases but keeps a deliberate local retake', () => {
  for (const resume of ['step', 'toggle']) {
    const fleet = hireFleet('second')
    const hull = fleet.hulls[0]
    const free = { ...hull, riders: ['first', fleet.me] }
    const p = board()
    fleet.aboard(p, p.punt!)
    fleet.sync([free])
    fleet.sync([{ ...free, driver: 'first' }])
    const winner = board()
    move(winner, 40, -1)
    const released = { ...free, x: winner.punt!.x, z: winner.punt!.z }
    const gap = Math.hypot(released.x - x, released.z - z)
    assert.ok(gap > 0.1 && gap < 0.6, 'a stale claim this close could pass the boarding tolerance')
    fleet.moved('first', winner)
    fleet.sync([released])
    fleet.step(1 / 120)
    assert.equal(p.punt!.control, false, 'a send before the next physics step cannot claim the pole')
    assert.deepEqual([p.punt!.x, p.punt!.z], [released.x, released.z])
    if (resume === 'step') updatePunt(p, 0, 0, -1, 0, 1 / 60, fleet)
    else togglePunt(p, fleet)
    assert.equal(puntMode(p, fleet), 'till')
    assert.deepEqual([hull.x, hull.z, hull.speed, hull.pole], [released.x, released.z, 0, undefined])
    assert.ok(Math.hypot(p.x - winner.x, p.z - winner.z) > 0.58)

    togglePunt(p, fleet)
    fleet.sync([{ ...released, driver: fleet.me }])
    togglePunt(p, fleet)
    togglePunt(p, fleet)
    fleet.sync([released])
    updatePunt(p, 0, 0, 0, 0, 1 / 60, fleet)
    assert.ok(p.punt!.control)
    assert.equal(hull.pole, p.punt)
  }
})

test('A shared release clears the till for a friend unless the punter starts walking', () => {
  const fleet = hireFleet('punter')
  const helm = board()
  fleet.sync([{ ...fleet.hulls[0], driver: fleet.me, riders: [fleet.me, 'friend'] }])
  togglePunt(helm, fleet)
  const { x, z } = helm
  for (let i = 0; i < 30; i++) {
    const { x, z } = helm
    updatePunt(helm, 0, 0, 0, 0, 1 / 60, fleet)
    assert.ok(Math.hypot(helm.x - x, helm.z - z) < 0.03)
  }
  assert.ok(Math.hypot(helm.x - x, helm.z - z) > 0.67)
  assert.equal(helm.bodyYaw, yaw)
  togglePunt(helm, fleet)
  togglePunt(helm, fleet)
  updatePunt(helm, -4 * s, -4 * c, 1, 0, 1 / 60, fleet)
  assert.ok(Math.abs((helm.x - x) * c - (helm.z - z) * s) < 1e-6)
})

test('The pole stays lowered through an under-arch handover and until the camera is clear', () => {
  const p = board()
  const b = p.punt!
  const { point, angle, w } = bridgeSection(city.bridges.find((f) => f.id === 'w13488289')!)
  const place = (distance: number) => {
    const [x, z] = point(0.5, till.z + distance)
    Object.assign(b, { x, z, yaw: angle + Math.PI })
    move(p, 1)
  }
  place(0)
  const partial = b.low
  togglePunt(p)
  assert.equal(b.low, partial, 'release preserves even a partial tuck')
  move(p, 1)
  assert.equal(b.low, 0)
  togglePunt(p)
  assert.ok(b.control)
  assert.equal(b.low, 1)
  assert.equal(p.pitch, -0.21)
  place(w + 5.5)
  assert.equal(b.low, 1)
  place(w + 6.4)
  assert.ok(b.low > 0.998 && b.low < 1, 'ease out of the lowered pose')
  b.speed = -0.2
  move(p, 2)
  assert.equal(b.low, 1)
  b.speed = 0
  place(w + 7)
  move(p, 24)
  assert.ok(b.low > 0.5 && b.low < 0.52, 'the camera rises over 0.85 seconds')
  move(p, 26)
  assert.equal(b.low, 0)
  place(w + 6.1)
  for (const speed of [-0.1, 0.1, -0.1]) {
    b.speed = speed
    move(p, 1)
    assert.equal(b.low, 0, 'small course corrections do not toggle the view')
  }
  b.speed = -1.7
  move(p, 1)
  assert.ok(b.low > 0 && b.low < 0.002, 'backing under the arch gives the camera extra lead')
})

test('Releasing mid-turn or partway through a tuck keeps the camera continuous', () => {
  const { point, angle } = bridgeSection(city.bridges.find((f) => f.id === 'w13488289')!)
  const [x, z] = point(0.5, till.z)
  for (const [low, pitch] of [
    [1, -0.21],
    [1, -0.2],
    [0.9, -0.21],
    [1, -0.5],
    [0.86, 0.18],
  ]) {
    const p = board()
    const b = p.punt!
    Object.assign(b, { x, z, yaw: angle + Math.PI })
    move(p, 60)
    b.low = low
    const yaw = b.yaw + 0.01
    Object.assign(p, { pitch, yaw })
    togglePunt(p)
    assert.equal(b.control, false)
    assert.deepEqual([b.low, p.yaw, p.pitch], [low, yaw, pitch])
    for (let i = 0; i < 52; i++) {
      const last = b.low
      const look = p.pitch
      move(p, 1)
      assert.ok(last >= b.low && last - b.low < 0.032)
      assert.ok(Math.abs(p.pitch - look) < 0.017)
      assert.equal(p.yaw, yaw)
    }
    assert.equal(b.low, 0)
    assert.ok(Math.abs(p.pitch - Math.max(0.05, pitch)) < 1e-6)
  }
})

test('Releasing under Silver frees the pole immediately and levels the default view without fighting input', () => {
  const { point, angle } = bridgeSection(city.bridges.find((f) => f.id === 'w13488289')!)
  const [x, z] = point(0.5, till.z)
  function release() {
    const p = board()
    Object.assign(p.punt!, { x, z, yaw: angle + Math.PI })
    p.yaw = p.punt!.yaw
    move(p, 60)
    togglePunt(p)
    assert.equal(puntMode(p), 'till')
    assert.equal(p.punt!.low, 1)
    return p
  }
  // Small movements while standing up preserve the player's offset
  // without cancelling the levelling needed for camera clearance.
  const adjusted = release()
  move(adjusted, 12)
  adjusted.yaw += 0.01
  adjusted.pitch += 0.01
  move(adjusted, 42)
  assert.equal(adjusted.yaw, adjusted.punt!.yaw + 0.01)
  assert.ok(Math.abs(adjusted.pitch - 0.06) < 1e-6)
  for (const delay of [0, 12, 36, 51]) {
    const q = release()
    move(q, delay)
    assert.equal(q.y, till.height)
    const low = q.punt!.low
    if (delay === 51) {
      assert.equal(low, 0)
      assert.ok(Math.abs(q.pitch - 0.05) < 1e-6)
    }
    togglePunt(q)
    assert.equal(q.punt!.control, true)
    assert.ok(q.punt!.low >= 0.6, 'the pole fits immediately on retake')
    if (delay <= 12) assert.equal(q.punt!.low, low, 'reverse the early rise without a jump')
    move(q, 54)
    assert.equal(q.punt!.low, 1)
    assert.ok(Math.abs(q.pitch + 0.21) < 1e-6)
  }
  for (const axis of ['yaw', 'pitch'] as const) {
    const q = release()
    move(q, 10)
    q[axis] += 0.16
    const view = [q.yaw, q.pitch]
    move(q, 50)
    assert.equal(q.punt!.low, 0)
    assert.deepEqual([q.yaw, q.pitch], view)
  }
  const p = release()
  move(p, 33, 1)
  assert.ok(p.punt!.low > 0)
  togglePunt(p)
  assert.ok(p.seated)
  assert.equal(p.punt!.low, 0, 'a seat takes over the camera immediately')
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

test('A pushes the stern left and turns the bow right, D reverses the turn, and the view follows', () => {
  const p = board()
  const b = p.punt!
  move(p, 460, -1) // Clear both neighbouring hulls before turning.
  p.yaw += 0.3
  move(p, 40, 0, -1)
  assert.ok(b.yaw < yaw - 0.28 && b.steer < -0.9)
  // Project the stern onto the original starboard axis, relative to the moving hull.
  const stern = () => Math.sin(b.yaw) * c - Math.cos(b.yaw) * s
  assert.ok(stern() < 0)
  assert.ok(Math.abs(p.yaw - b.yaw - 0.3) < 0.00001)
  assert.equal(p.bodyYaw, b.yaw)
  move(p, 52, 0, 1)
  assert.ok(b.yaw > yaw && b.steer > 0.9)
  assert.ok(stern() > 0)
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

test('Invites and map jumps put each teammate on the moving deck without taking a seat or pole', () => {
  const host = { ...board(), id: 'driver', name: 'Ada' }
  move(host, 395, -1)
  move(host, 45, -1, -1)
  const b = host.punt!
  const others: Pose[] = [host]
  const noShore = () => assert.fail('An afloat friend needs no shore search')
  for (let slot = 0; slot < teamSize; slot++) {
    const invite = invitationTrip(1, slot, host)
    const p = companionLanding(invite, noShore)
    assert.ok(p && 'punt' in p)
    const leader = { id: host.id, pose: host, slot, mirror: true, warp: true }
    const trip = { ...invite, meet: undefined, leader, kind: 'walk' as const }
    assert.deepEqual(companionLanding(trip, noShore), p)
    assert.ok(!p.punt.control && !p.seated && p.punt.seat === undefined)
    assert.equal(p.punt.speed, b.speed)
    for (const other of others) assert.ok(Math.hypot(other.x - p.x, other.z - p.z) > 0.65)
    const fleet = hireFleet('friend')
    fleet.sync([{ ...fleet.hulls[0], ...b, driver: host.id, riders: [host.id, fleet.me] }])
    fleet.aboard(p, p.punt)
    const start = { ...p }
    others.push(start)
    assert.equal(updatePunt(p, 0, 0, 0, 0, 1 / 60, fleet), 'aboard')
    assert.ok(Math.hypot(start.x - p.x, start.y - p.y, start.z - p.z) < 0.001)
    fleet.moved(host.id, { ...host, punt: { ...b, x: b.x + 1.5, yaw: b.yaw + 0.4 } })
    fleet.step(1)
    assert.ok(Math.abs(p.yaw - start.yaw - 0.4) < 0.001)
    assert.ok(Math.abs(p.punt.x - b.x - 1.5) < 0.001)
  }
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

test('A passenger glides through a turn across the yaw seam, including frames between physics steps', () => {
  for (const fps of [30, 60, 120]) {
    const fleet = hireFleet('filmer')
    const hull = fleet.hulls[0]
    const driver = board()
    const b = driver.punt!
    fleet.sync([{ ...hull, driver: 'guide', riders: ['guide', fleet.me] }])
    const p = atGate()
    for (let i = 0; i < 164; i++) updatePunt(p, 4 * s, 4 * c, 1, 0, 1 / 60, fleet)
    togglePunt(p, fleet)
    assert.equal(p.punt!.seat, 0)
    assert.equal(p.pitch, 0.02)
    p.yaw += 0.2
    const seat = puntSeat(0)
    const interval = Math.ceil(0.045 * fps)
    for (let i = 1; i <= 4 * fps; i++) {
      const before = p.yaw
      if (i % interval === 0) {
        b.yaw = angle(yaw - (0.65 * i) / fps)
        b.z = z - i / fps
        fleet.moved('guide', driver)
        // Seat and zone changes also send an authoritative fleet snapshot.
        if (i === 2 * fps) fleet.sync([{ ...hull, yaw: b.yaw, z: b.z, seats: [fleet.me] }])
      }
      fleet.step(1 / fps)
      if (fps <= 60 || i % 2 === 0) updatePunt(p, 0, 0, 0, 0, 1 / 60, fleet)
      assert.ok(Math.abs(angle(p.yaw - hull.yaw - 0.2)) < 1e-6, 'preserve the passenger’s view offset')
      assert.ok(Math.abs(p.x - hull.x - seat.x * Math.cos(hull.yaw) - seat.z * Math.sin(hull.yaw)) < 1e-6)
      assert.ok(Math.abs(p.z - hull.z + seat.x * Math.sin(hull.yaw) - seat.z * Math.cos(hull.yaw)) < 1e-6)
      if (i > fps) {
        assert.ok(Math.abs((before - p.yaw) * fps - 0.65) < 0.1, 'no camera lurch at each packet')
        assert.ok(Math.abs(hull.z - (z - i / fps)) < 0.11, 'no added playback buffer')
      }
    }
    fleet.sync([{ ...hull, driver: undefined, z: b.z, yaw: b.yaw, speed: 0 }])
    fleet.step(1 / fps)
    assert.equal(hull.z, b.z, 'release applies the final pose immediately')
    assert.equal(hull.yaw, b.yaw)
    assert.equal(p.punt!.z, hull.z)
    fleet.sync([])
    fleet.step(1 / fps)
    assert.equal(p.punt!.z, b.z, 'a departure detaches the previous passenger before the hull resets')
  }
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
