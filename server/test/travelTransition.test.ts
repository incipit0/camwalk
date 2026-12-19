import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawn, type Pose } from '@camwalk/shared'
import { travelEffect } from '../../client/src/travelEffect'
import { travelTransition } from '../../client/src/travelTransition'

function capture() {
  const changes: boolean[] = []
  const arrivals: Pose[] = []
  const transition = travelTransition(
    (active) => changes.push(active),
    (pose) => arrivals.push(pose)
  )
  return { transition, changes, arrivals }
}

test('A rejected jump clears the request without changing the soundscape', () => {
  const { transition, changes, arrivals } = capture()
  transition.begin()
  transition.cancelPending()
  transition.cancelPending()
  assert.deepEqual(changes, [true, false])
  assert.deepEqual(arrivals, [])
})

test('The accepted pose changes sound immediately but only the destination draw ends the transition', () => {
  const { transition, changes, arrivals } = capture()
  const market = spawn('market', 0)
  transition.begin()
  const hop = transition.commit(market)
  // Pilot finishes the command before the newly selected district is visible.
  transition.cancelPending()
  assert.deepEqual(arrivals, [market])
  assert.deepEqual(changes, [true])
  transition.ready(hop)
  assert.deepEqual(changes, [true, false])
})

test('Successive mirrored jumps ignore stale frames and reuse the active fade', () => {
  const { transition, changes, arrivals } = capture()
  const market = spawn('market', 0)
  const river = spawn('river', 0)
  // A mirror received while paused may first be noticed at the physics step.
  const first = transition.commit(market)
  transition.begin()
  transition.ready(first)
  const next = transition.commit(river)
  transition.ready(first)
  assert.notEqual(first, next)
  assert.deepEqual(changes, [true])
  assert.deepEqual(arrivals, [market, river])
  transition.ready(next)
  assert.deepEqual(changes, [true, false])
})

test('Room changes and a suspended renderer cannot leave a dimmed view', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { transition, changes } = capture()
  const abandoned = transition.commit(spawn('parade', 0))
  t.mock.timers.tick(2000)
  transition.reset()
  const next = transition.commit(spawn('market', 0))
  transition.ready(abandoned)
  t.mock.timers.tick(1000)
  assert.deepEqual(changes, [true, false, true])
  t.mock.timers.tick(2000)
  assert.deepEqual(changes, [true, false, true, false])
  transition.ready(next)
  assert.equal(changes.length, 4)
})

test('An old destination frame never starts a crossfade over a replacement trip', (t) => {
  const frames: FrameRequestCallback[] = []
  Object.assign(globalThis, { requestAnimationFrame: (f: FrameRequestCallback) => frames.push(f) })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'requestAnimationFrame')
  })
  const changes: boolean[] = []
  const fx = travelEffect()
  const start = spawn('parade', 0)
  const transition = travelTransition(
    (active) => changes.push(active),
    (pose) => fx.land(start, pose),
    fx
  )
  const id = transition.commit(spawn('market', 0))
  transition.ready(id)
  assert.equal(frames.length, 1)
  transition.begin()
  frames.shift()!(0)
  assert.deepEqual(changes, [true])
  const next = transition.commit(spawn('river', 0))
  transition.ready(next)
  frames.shift()!(0)
  assert.deepEqual(changes, [true, false])
})
