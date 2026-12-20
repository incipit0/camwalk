import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PipSpeech, pipWav } from '../../client/src/audio/pipSpeech'

function mic(rate = 48000) {
  const events: boolean[] = []
  const clips: Int16Array[] = []
  const speech = new PipSpeech(rate, (value) =>
    typeof value === 'boolean' ? events.push(value) : clips.push(value)
  )
  function play(ms: number, level = 0) {
    const input = new Float32Array(128).fill(level)
    for (let remaining = Math.round((rate * ms) / 1000); remaining > 0; remaining -= 128)
      speech.process(remaining >= 128 ? input : input.subarray(0, remaining))
  }
  return { play, events, clips }
}

test('Pip ignores silence and short clicks, and keeps a pause inside one utterance', () => {
  const { play, events, clips } = mic()
  play(2000, 0.003)
  play(40, 0.1)
  play(1000)
  assert.deepEqual(events, [])
  play(200, 0.1)
  play(380)
  play(260, 0.05)
  play(680)
  assert.deepEqual(events, [true])
  assert.equal(clips.length, 0)
  play(20)
  assert.deepEqual(events, [true, false])
  assert.equal(clips.length, 1)
  assert.ok(clips[0].length >= 0.84 * 16000 && clips[0].length < 1.2 * 16000)
  play(300, 0.15)
  play(750)
  assert.deepEqual(events, [true, false, true, false])
  assert.equal(clips.length, 2)
})

test('Pip encodes mobile and desktop mic rates as 16 kHz mono PCM WAV', async () => {
  for (const rate of [16000, 44100, 48000]) {
    const { play, clips } = mic(rate)
    play(1000, -0.5)
    play(800)
    assert.equal(clips.length, 1)
    const data = clips[0]
    assert.equal(data.length, 16000 + 6 * 320)
    assert.equal(data[0], -16383)
    assert.equal(data[15999], -16383)
    assert.equal(data[16000], 0)
    const blob = pipWav(data)
    assert.equal(blob.type, 'audio/wav')
    const bytes = await blob.arrayBuffer()
    const view = new DataView(bytes)
    assert.equal(view.getUint32(0), 0x52494646)
    assert.equal(view.getUint32(4, true), bytes.byteLength - 8)
    assert.equal(view.getUint32(8), 0x57415645)
    assert.equal(view.getUint32(12), 0x666d7420)
    assert.equal(view.getUint16(20, true), 1)
    assert.equal(view.getUint16(22, true), 1)
    assert.equal(view.getUint32(24, true), 16000)
    assert.equal(view.getUint16(34, true), 16)
    assert.equal(view.getUint32(36), 0x64617461)
    assert.equal(view.getUint32(40, true), data.byteLength)
    assert.equal(view.getInt16(44, true), data[0])
  }
})

test('A continuous signal is capped at a single upload until the next pause', () => {
  const { play, clips, events } = mic()
  play(28000, 0.2)
  assert.deepEqual(events, [true, false])
  assert.equal(clips.length, 1)
  assert.ok(pipWav(clips[0]).size <= 384000)
  play(800)
  play(200, 0.2)
  play(800)
  assert.equal(clips.length, 2)
})
