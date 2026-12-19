import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import type { Connection } from '../../client/src/App'
import { VoiceRoom } from '../../client/src/VoiceRoom'

function setup(t: TestContext) {
  let now = 0,
    level = 0
  let meter: (() => void) | undefined
  t.mock.method(performance, 'now', () => now)
  const timer = {
    setInterval(tick: () => void) {
      meter = tick
      return 1
    },
    clearInterval() {
      meter = undefined
    },
  }
  const track = { enabled: true, muted: false, readyState: 'live', stop: t.mock.fn(), onended: () => {} }
  const stream = { getAudioTracks: () => [track], getTracks: () => [track] }
  const mediaDevices = { getUserMedia: t.mock.fn(async () => stream) }
  for (const [key, value] of Object.entries({ window: timer, navigator: { mediaDevices } })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  const analyser = {
    connect: t.mock.fn(),
    disconnect: t.mock.fn(),
    getFloatTimeDomainData: (data: Float32Array) => data.fill(level),
  }
  const source = { connect: t.mock.fn(), disconnect: t.mock.fn() }
  const ctx = { state: 'running', createAnalyser: () => analyser, createMediaStreamSource: () => source }
  const socket = { on() {}, off() {}, emit: t.mock.fn() }
  const speech: boolean[] = []
  const room = new VoiceRoom(
    socket as unknown as Connection,
    ctx as unknown as AudioContext,
    'team',
    new Set(),
    () => {},
    () => {},
    () => {},
    (value) => speech.push(value)
  )
  function sample(amplitude: number) {
    now += 80
    level = amplitude
    assert.ok(meter)
    meter()
  }
  return { room, track, analyser, source, socket, speech, sample, ctx, active: () => !!meter }
}

test('An open mic ducks the street only during local speech, without playback or level messages', async (t) => {
  const { room, analyser, source, socket, speech, sample, active } = setup(t)
  assert.ok(!active())
  await room.enableMic()
  assert.equal(source.connect.mock.calls[0].arguments[0], analyser)
  assert.equal(analyser.connect.mock.callCount(), 0)
  const events = socket.emit.mock.callCount()
  sample(0)
  sample(0.003)
  assert.deepEqual(speech, [])
  sample(0.1)
  sample(0.07)
  sample(0)
  sample(0)
  assert.deepEqual(speech, [true])
  sample(0)
  assert.deepEqual(speech, [true, false])
  assert.equal(socket.emit.mock.callCount(), events)
  sample(0.1)
  room.setScope('nearby')
  assert.deepEqual(speech, [true, false, true, false])
  assert.ok(!active())
  assert.equal(source.disconnect.mock.callCount(), 1)
  assert.equal(analyser.disconnect.mock.callCount(), 1)
})

test('Device mute, suspended audio and disconnect clear the hold without waiting for silence', async (t) => {
  const { room, track, ctx, speech, sample, active } = setup(t)
  await room.enableMic()
  sample(0.1)
  track.muted = true
  sample(0.1)
  track.muted = false
  sample(0.1)
  ctx.state = 'suspended'
  sample(0.1)
  ctx.state = 'running'
  sample(0.1)
  track.onended()
  assert.deepEqual(speech, [true, false, true, false, true, false])
  assert.ok(!active())
})

test('A cancelled permission request never starts a local meter', async (t) => {
  const { room, track, source, active } = setup(t)
  const pending = room.enableMic()
  room.stop()
  await pending
  assert.ok(!active())
  assert.equal(track.stop.mock.callCount(), 1)
  assert.equal(source.connect.mock.callCount(), 0)
})

test('An unavailable mic analyser does not prevent voice chat or leave capture on after mute', async (t) => {
  const { ctx, room, active, socket, track } = setup(t)
  ctx.createMediaStreamSource = () => {
    throw Error('unavailable')
  }
  await room.enableMic()
  assert.equal(active(), false)
  assert.deepEqual(socket.emit.mock.calls.at(-1)?.arguments, ['voice', true, 'team', true])
  room.muteMic()
  assert.deepEqual(socket.emit.mock.calls.at(-1)?.arguments, ['voice', true, 'team', false])
  assert.equal(track.stop.mock.callCount(), 1)
})
