import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { test } from 'node:test'
import { saxMusic } from '../../client/src/audio/saxMusic'
import notes from '../../client/src/audio/music/after-the-rain.json'
import views from '../../client/src/geo/blockViews.json'
import { saxCorner, saxCue, songOffset, songSeconds } from '../../client/src/three/life/saxCorner'

test('The hands follow the tenor through connected notes, breaths and the loop boundary', () => {
  const cycle = songSeconds * 1000
  assert.equal(songOffset(123 * cycle + 1250), 1.25)
  assert.deepEqual(saxCue(songOffset(cycle)), { note: 0, breath: 0 })
  for (const [start, note, duration] of notes) {
    assert.ok(start + duration < cycle / 10)
    assert.equal(saxCue((start + duration / 2) / 100).note, note)
  }
  assert.equal(saxCue(0.85).breath, 1)
  assert.deepEqual(saxCue(5.9), { note: 0, breath: 0 })
})

test('The busker loads locally, follows the listener and stops on mute or departure', async () => {
  const starts: number[] = []
  let stops = 0,
    requests = 0
  const param = () => ({
    value: 0,
    setTargetAtTime(value: number) {
      this.value = value
    },
  })
  const gain = param(),
    pan = param(),
    frequency = param()
  const connect = (node: AudioNode) => node
  const ctx = {
    currentTime: 1,
    createGain: () => ({ gain, connect }),
    createStereoPanner: () => ({ pan, connect }),
    createBiquadFilter: () => ({ Q: param(), frequency, connect }),
    createBufferSource: () => ({
      connect,
      start: (_: number, offset: number) => starts.push(offset),
      stop: () => stops++,
    }),
  }
  const listen = saxMusic(ctx as unknown as AudioContext, {} as GainNode, async (url) => {
    assert.ok(statSync(url).size < 550 * 1024)
    requests++
    return { duration: songSeconds } as AudioBuffer
  })
  const near = { ...saxCorner, yaw: 0, x: saxCorner.x - 5 }
  const far = { ...near, x: 0 }
  listen(far)
  assert.equal(requests, 0)
  listen(near)
  listen(near)
  listen(far)
  await Promise.resolve()
  assert.equal(requests, 1)
  assert.equal(starts.length, 0)
  listen(near, false)
  assert.equal(starts.length, 1)
  assert.ok(starts[0] >= 0 && starts[0] < songSeconds)
  const loud = gain.value
  const bright = frequency.value
  assert.ok(loud > 0 && pan.value > 0)
  listen({ ...near, x: saxCorner.x + 30 })
  assert.ok(gain.value < loud && pan.value < 0)
  listen(far)
  listen(far)
  assert.equal(stops, 1)
  // Arriving directly at Flat Iron should fetch the song. The same distance
  // up Sidney Street remains silent.
  const [x, z] = views.find((v) => v.id === 'w1211951051')!.pos
  const flatIron = { x, z, yaw: 0 }
  const distance = Math.hypot(x - saxCorner.x, z - saxCorner.z)
  listen({ ...saxCorner, z: saxCorner.z - distance, yaw: 0 })
  assert.equal(requests, 1)
  listen(flatIron)
  await Promise.resolve()
  listen(flatIron, false)
  const faint = gain.value
  assert.ok(faint > loud * 0.06 && faint < loud * 0.12)
  assert.ok(frequency.value < bright / 3 && pan.value > 0)
  listen({ ...flatIron, x: x - 5 })
  assert.ok(gain.value > 0 && gain.value < faint)
  listen({ ...flatIron, x: x - 10 })
  assert.equal(stops, 2)
  listen({ ...flatIron, x: 168, z: -220.8 })
  assert.ok(gain.value > faint && gain.value < loud)
  listen(near)
  listen(near, false)
  assert.equal(gain.value, loud)
  listen()
  assert.equal(requests, 2)
  assert.equal(stops, 3)
})
