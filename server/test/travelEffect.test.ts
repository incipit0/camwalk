import assert from 'node:assert/strict'
import { test } from 'node:test'
import { travelEffect } from '../../client/src/travelEffect'
import { travelTransition } from '../../client/src/travelTransition'
import { maxLights } from '../../client/src/visitorTeleports'
import { spawn } from '@camwalk/shared'

const start = { x: 5.45, y: 0, z: -10 }
const dock = { x: -108, y: 0.47, z: 268.8 }

test('The lift snapshots the intended landing and releases it on arrival or cancellation', () => {
  const fx = travelEffect()
  const target = { ...dock, yaw: 1.2 }
  const from = { ...start, yaw: 0.8 }
  assert.ok(fx.rise(from, target, 0))
  const saved = fx.destination
  target.x += 20
  target.yaw = 2.5
  assert.deepEqual(saved, { x: dock.x, z: dock.z, yaw: 1.2 })
  assert.equal(fx.rise(from, target, 50), false)
  assert.equal(fx.destination, saved)
  fx.clear()
  assert.equal(fx.destination, undefined)
  assert.ok(fx.rise(from, dock, 100))
  assert.deepEqual(fx.destination, { x: dock.x, z: dock.z, yaw: from.yaw })
  fx.land(from, target)
  assert.equal(fx.destination, undefined)
  const reduced = travelEffect(() => true)
  assert.equal(reduced.rise(from, target, 0), false)
  assert.equal(reduced.destination, undefined)
})

test('The column lifts from the departure paving and descends from full height on the first destination frame', () => {
  const fx = travelEffect()
  const moving = { ...dock }
  const origin = { ...start }
  assert.equal(fx.sample(0), undefined)
  assert.equal(fx.rise(origin, dock, 20), true)
  origin.x += 1
  assert.deepEqual(fx.sample(20), { ...start, progress: 0 })
  assert.equal(fx.waiting(280), true)
  assert.deepEqual(fx.sample(280), { ...start, progress: 0.5 })
  assert.equal(fx.waiting(540), true, 'Wait for the last departure draw')
  assert.deepEqual(fx.sample(550), { ...start, progress: 1 })
  assert.equal(fx.waiting(551), false)
  assert.equal(fx.rise(origin, dock, 550), false, 'A second physics step cannot restart the lift')
  assert.equal(fx.land(start, moving), true)
  moving.z += 1
  assert.equal(fx.rising, false)
  assert.deepEqual(fx.sample(1140), { ...dock, progress: 1 })
  assert.deepEqual(fx.sample(1470), { ...dock, progress: 0.5 })
  assert.equal(fx.sample(1800), undefined)
  assert.equal(fx.sample(1850), undefined)
})

test('Cancelling the lift releases the player and stops the motor exactly once without a landing', () => {
  let cancellations = 0
  const fx = travelEffect(undefined, () => () => {
    cancellations++
  })
  const changes: boolean[] = []
  const travel = travelTransition(
    (active) => changes.push(active),
    () => assert.fail('unexpected arrival'),
    fx
  )
  travel.begin()
  assert.equal(travel.depart(spawn('parade', 0), dock), true)
  assert.equal(fx.rising, true)
  travel.cancelPending()
  travel.cancelPending()
  assert.equal(cancellations, 1)
  assert.equal(fx.active, false)
  assert.equal(fx.waiting(performance.now()), false)
  assert.equal(changes.at(-1), false)
})

test('Short trips show the light and the handoff is bounded if no frame draws', () => {
  const fx = travelEffect()
  const nearby = { ...start, x: start.x + 5 }
  assert.equal(fx.rise(start, nearby, 0), true)
  assert.equal(fx.waiting(620), false)
  assert.equal(fx.land(start, nearby), true)
})

test('An accepted move finishes the lift without sending a cancellation', () => {
  const fx = travelEffect(undefined, () => () => assert.fail('cancelled a completed lift'))
  fx.rise(start, dock, 0)
  fx.land(start, dock)
  fx.clear()
})

test('A vertical trip between the Victoria Avenue towpath and deck lights both floors', () => {
  const path = { x: 564, y: 1.16, z: -1017.6 }
  const bridge = { ...path, y: 5.1 }
  const fx = travelEffect()
  assert.equal(fx.rise(path, { ...path, y: path.y + 2.9 }, 0), false)
  assert.equal(fx.rise(path, bridge, 0), true)
  assert.equal(fx.sample(260)?.y, path.y)
  assert.equal(fx.land(path, bridge), true)
  assert.equal(fx.sample(550)?.y, bridge.y)
  fx.visitors.observe('Ada', 'rise', path, 0)
  fx.visitors.observe('Ada', 'fall', bridge, 520)
  assert.equal(fx.visitors.avatarOpacity('Ada', path, 675), 0)
  assert.ok(fx.visitors.avatarOpacity('Ada', bridge, 675) > 0)
})

test('Both ends can coexist while a teammate’s position update is still in flight', () => {
  const { visitors } = travelEffect()
  const atlas = new Float32Array(maxLights * 4)
  const alpha = (point: typeof start, now: number) => visitors.avatarOpacity('a', point, now)
  visitors.observe('a', 'rise', start, 0)
  assert.equal(alpha(start, 10), 1)
  assert.ok(alpha(start, 260) < 1 && alpha(start, 260) > 0)
  assert.equal(alpha(start, 510), 0)
  assert.equal(visitors.write(atlas, 0, start, 260), 1)
  assert.equal(atlas[3], 0.5)
  visitors.observe('a', 'fall', dock, 520)
  assert.equal(alpha(start, 530), 0)
  assert.equal(alpha(dock, 530), 0)
  assert.ok(alpha(dock, 760) > 0 && alpha(dock, 760) < 1)
  assert.equal(alpha(dock, 1100), 1)
  assert.equal(visitors.avatarOpacity('other', start, 530), 1)
  assert.equal(visitors.write(atlas, 0, dock, 850), 1)
  assert.equal(atlas[0], dock.x)
  assert.equal(atlas[3], 0.5)
  assert.equal(visitors.write(atlas, 0, dock, 1200), 0)
})

test('Nearby endpoints share a single motor glide and cannot hide the landed player', () => {
  const { visitors } = travelEffect()
  const near = { ...start, x: start.x + 4 }
  const notes: string[] = []
  function play(phase: string, point: typeof start, continuing = false) {
    notes.push(continuing ? 'continue' : phase)
    return () => notes.push('stop ' + phase)
  }
  visitors.observe('a', 'rise', start, 0, play)
  visitors.observe('a', 'fall', near, 555, play)
  assert.deepEqual(notes, ['rise', 'continue', 'stop rise'])
  assert.equal(visitors.avatarOpacity('a', near, 556), 0)
  assert.ok(visitors.avatarOpacity('a', near, 800) > 0)
  visitors.write(new Float32Array(maxLights * 4), 0, near, 1300)
  assert.equal(visitors.avatarOpacity('a', near, 1300), 1)
})

test('An interrupted remote lift cancels its queued tail and restores the avatar', () => {
  const { visitors } = travelEffect()
  const calls: string[] = []
  visitors.observe('a', 'rise', start, 0, (phase, point) => {
    assert.deepEqual(point, start)
    calls.push(phase)
    return () => calls.push('stop')
  })
  assert.equal(visitors.avatarOpacity('a', start, 500), 0)
  visitors.observe('a', 'cancel', start, 501)
  assert.equal(visitors.avatarOpacity('a', start, 510), 1)
  visitors.clear()
  assert.deepEqual(calls, ['rise', 'stop'])
})

test('A newly visible visitor can arrive without an earlier lift, respecting viewer motion preferences', () => {
  let reduced = false
  const { visitors } = travelEffect(() => reduced)
  const buffer = new Float32Array(maxLights * 4)
  visitors.observe('a', 'fall', dock, 20)
  assert.equal(visitors.avatarOpacity('a', dock, 20), 0)
  assert.equal(visitors.write(buffer, 0, dock, 20), 1)
  assert.equal(buffer[3], 1)
  reduced = true
  assert.equal(visitors.avatarOpacity('a', dock, 30), 1)
  assert.equal(visitors.write(buffer, 0, dock, 30), 0)
  visitors.clear()
  reduced = false
  assert.equal(visitors.write(buffer, 0, dock, 40), 0)
})

test('Concurrent public jumps leave the local column intact and expire on their own', () => {
  const { visitors } = travelEffect()
  const buffer = new Float32Array(maxLights * 4)
  buffer[0] = 42
  for (let i = 0; i < maxLights + 2; i++) visitors.observe(String(i), 'rise', start, 0)
  assert.equal(visitors.write(buffer, 1, start, 350), maxLights)
  assert.equal(buffer[0], 42)
  assert.equal(visitors.write(buffer, 0, start, 800), 0)
  assert.equal(visitors.avatarOpacity('1', start, 2510), 1)
})

test('Nearby hops, motion preferences and replacement trips suppress stale effects', () => {
  let reduced = false
  const fx = travelEffect(() => reduced)
  assert.equal(fx.land(start, dock), true)
  fx.sample(130)
  const near = { ...dock, x: dock.x + 2 }
  assert.equal(fx.rise(dock, near, 150), false)
  assert.equal(fx.land(dock, near), false)
  assert.equal(fx.sample(150), undefined)
  reduced = true
  assert.equal(fx.rise(dock, start, 200), false)
  assert.equal(fx.land(dock, start), false)
  assert.equal(fx.sample(240), undefined)
  reduced = false
  fx.land(dock, start)
  assert.deepEqual(fx.sample(305), { ...start, progress: 1 })
  fx.clear()
  assert.equal(fx.sample(345), undefined)
})

test('A suspended renderer cannot replay a column on a later frame', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const fx = travelEffect()
  const changes: boolean[] = []
  const travel = travelTransition(
    (active) => changes.push(active),
    (pose) => fx.land(start, pose),
    fx
  )
  travel.commit(spawn('market', 0))
  assert.equal(fx.active, true)
  t.mock.timers.tick(2500)
  assert.equal(fx.sample(3000), undefined)
  assert.deepEqual(changes, [true, false])
})
