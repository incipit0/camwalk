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
  const track = Object.assign(new EventTarget(), {
    enabled: true,
    muted: false,
    readyState: 'live',
    stop: t.mock.fn(),
    onended: () => {},
  })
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
  const levels: number[] = []
  const micState = t.mock.fn()
  const room = new VoiceRoom(
    socket as unknown as Connection,
    ctx as unknown as AudioContext,
    'team',
    new Set(),
    () => {},
    micState,
    () => {},
    (value) => speech.push(value),
    (value) => levels.push(value)
  )
  function sample(amplitude: number) {
    now += 80
    level = amplitude
    assert.ok(meter)
    meter()
  }
  return {
    room,
    track,
    analyser,
    source,
    socket,
    speech,
    levels,
    sample,
    ctx,
    mediaDevices,
    micState,
    active: () => !!meter,
  }
}

test('Manual switches keep one live mic and its meter until an automatic switch', async (t) => {
  const { room, track, socket, micState, mediaDevices, sample, speech, active } = setup(t)
  await room.enableMic()
  sample(0.1)
  room.setScope('nearby', 'manual')
  room.setScope('nearby') // React syncs the already selected channel.
  room.setScope('team', 'manual')
  assert.equal(mediaDevices.getUserMedia.mock.callCount(), 1)
  assert.equal(track.stop.mock.callCount(), 0)
  assert.ok(active())
  assert.deepEqual(speech, [true])
  assert.deepEqual(
    micState.mock.calls.map((call) => call.arguments[0]),
    ['asking', 'live']
  )
  room.setScope('nearby')
  assert.equal(track.stop.mock.callCount(), 1)
  assert.ok(!active())
  assert.deepEqual(speech, [true, false])
  assert.deepEqual(
    socket.emit.mock.calls.map((call) => call.arguments),
    [
      ['voice', true, 'team', false],
      ['voice', true, 'team', true],
      ['voice', true, 'nearby', true],
      ['voice', true, 'team', true],
      ['voice', true, 'nearby', false],
    ]
  )
})

test('Manual switches leave a muted microphone off without requesting access', (t) => {
  const { room, socket, mediaDevices } = setup(t)
  room.setScope('nearby', 'manual')
  room.setScope('team', 'manual')
  assert.equal(mediaDevices.getUserMedia.mock.callCount(), 0)
  assert.deepEqual(
    socket.emit.mock.calls.map((call) => call.arguments),
    [
      ['voice', true, 'team', false],
      ['voice', true, 'nearby', false],
      ['voice', true, 'team', false],
    ]
  )
})

test('The first friend joining keeps the host’s existing mic state without another permission request', async (t) => {
  const { room, socket, track, mediaDevices } = setup(t)
  room.setScope('nearby')
  room.setScope('team', 'firstFriend')
  assert.deepEqual(socket.emit.mock.calls.at(-1)?.arguments, ['voice', true, 'team', false])
  assert.equal(mediaDevices.getUserMedia.mock.callCount(), 0)
  room.setScope('nearby')
  await room.enableMic()
  room.setScope('team', 'firstFriend')
  assert.deepEqual(socket.emit.mock.calls.at(-1)?.arguments, ['voice', true, 'team', true])
  assert.equal(mediaDevices.getUserMedia.mock.callCount(), 1)
  assert.equal(track.stop.mock.callCount(), 0)
})

test('A late mic grant cannot start broadcasting in another channel', async (t) => {
  const { room, track, socket, active } = setup(t)
  const pending = room.enableMic()
  room.setScope('nearby', 'manual')
  await pending
  assert.equal(track.stop.mock.callCount(), 1)
  assert.ok(!active())
  assert.deepEqual(socket.emit.mock.calls.at(-1)?.arguments, ['voice', true, 'nearby', false])
})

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
  const { room, track, ctx, speech, levels, sample, active } = setup(t)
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
  assert.deepEqual(
    levels.map((level) => level > 0),
    speech
  )
  assert.ok(!active())
})

test('The local ring reflects the existing mic samples, holds between syllables and clears on mute', async (t) => {
  const { room, levels, speech, sample, socket } = setup(t)
  await room.enableMic()
  const events = socket.emit.mock.callCount()
  for (const volume of [0, 0.003, 0.02, 0.06, 0.2, 0.8, 0, 0, 0]) sample(volume)
  assert.deepEqual(levels.slice(0, 2), [0, 0])
  assert.ok(levels[2] > 0 && levels[2] < levels[3] && levels[3] < levels[4])
  assert.equal(levels[5], 1)
  assert.ok(levels[6] > 0 && levels[6] < levels[2])
  assert.equal(levels[8], 0)
  assert.deepEqual(speech, [true, false])
  assert.equal(socket.emit.mock.callCount(), events)
  sample(0.2)
  room.muteMic()
  assert.equal(levels.at(-1), 0)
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

test('A manual channel switch preserves the current Pip listener', async (t) => {
  const { room, track } = setup(t)
  const listener = { audio: t.mock.fn(), speaking: t.mock.fn(), error: t.mock.fn() }
  await room.enableMic()
  const stop = room.listenToPip(listener)
  assert.ok(stop)
  room.setScope('nearby', 'manual')
  // A subsequent device mute still reaches the active listener.
  track.dispatchEvent(new Event('mute'))
  assert.equal(listener.error.mock.callCount(), 1)
  assert.equal(track.stop.mock.callCount(), 0)
  stop()
})

test('An automatic channel switch cancels pending Pip capture and releases the mic', async (t) => {
  const { room, source, track } = setup(t)
  const listener = { audio: t.mock.fn(), speaking: t.mock.fn(), error: t.mock.fn() }
  await room.enableMic()
  const stop = room.listenToPip(listener)
  assert.ok(stop)
  room.setScope('nearby')
  track.dispatchEvent(new Event('mute'))
  stop()
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(source.connect.mock.callCount(), 1) // voice meter only
  assert.equal(track.stop.mock.callCount(), 1)
  assert.equal(listener.error.mock.callCount(), 0)
  assert.equal(listener.speaking.mock.callCount(), 0)
  assert.equal(listener.audio.mock.callCount(), 0)
})

test('Pip cannot start listening with the mic off', (t) => {
  const { room, source } = setup(t)
  const listener = { audio: t.mock.fn(), speaking: t.mock.fn(), error: t.mock.fn() }
  assert.equal(room.listenToPip(listener), undefined)
  assert.equal(source.connect.mock.callCount(), 0)
  assert.equal(listener.error.mock.callCount(), 1)
  assert.equal(listener.audio.mock.callCount(), 0)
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
