import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawn, type Pose } from '@camwalk/shared'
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

test('A visible fade with a stale frame clock needs one catch-up frame', (t) => {
  const { transition, changes } = capture()
  let now = 0
  t.mock.method(performance, 'now', () => now)
  const timeline = { currentTime: 0 }
  const frames: FrameRequestCallback[] = []
  Object.assign(globalThis, {
    document: { timeline },
    requestAnimationFrame: (callback: FrameRequestCallback) => frames.push(callback),
  })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'document')
    Reflect.deleteProperty(globalThis, 'requestAnimationFrame')
  })
  function draw(age: number, lag: number, scheduled: boolean) {
    const id = transition.commit(spawn('market', 0))
    if (scheduled) transition.scheduled()
    now += age
    timeline.currentTime = now - lag
    transition.ready(id)
  }
  draw(183, 126, true) // short return trip
  draw(450, 70, true) // destination took two frames
  draw(600, 580, false) // reduced motion or no paint
  assert.equal(frames.length, 0)
  assert.deepEqual(changes, [true, false, true, false, true, false])
  draw(225, 115, true) // a partially dark compositor, document still inside the delay
  assert.equal(changes.at(-1), true)
  frames.shift()!(now)
  assert.equal(changes.at(-1), false)
  draw(419, 396, true) // one slow frame
  assert.equal(changes.at(-1), true)
  frames.shift()!(now)
  assert.equal(changes.at(-1), false)
  draw(616, 587, true)
  transition.begin()
  frames.shift()!(now)
  assert.equal(changes.at(-1), true, 'Late reveal interrupted the next jump')
  transition.cancelPending()
})
