import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, type TestContext } from 'node:test'
import { marketStalls, rizzImpactMs, type Pose } from '@camwalk/shared'
import { streetSound, type Listening } from '../../client/src/audio/streetSound'
import { durations, sampleRate, synthesise } from '../../client/src/audio/synthesis'
import { gameVolume, voiceVolume } from '../../client/src/audio/volume'
import { saxCorner } from '../../client/src/three/life/saxCorner'
import { reportStreetSound } from '../../client/src/three/life/sources'

const pose = (x: number, z: number): Pose => ({ x, z, y: 0, pitch: 0, yaw: 0 })
const dock = pose(-108, 268.8)
const sax = pose(saxCorner.x, saxCorner.z)
const stall = marketStalls.find((s) => s.kind === 'bakery')!
const shop = pose(stall.x + Math.sin(stall.yaw), stall.z + Math.cos(stall.yaw))
const settle = () => new Promise<void>((resolve) => setImmediate(resolve))

// Capture the last envelope sent to each Web Audio node. Advancing the
// context clock separately from the timer simulates a slow render.
class Param {
  value = 0
  target = { value: 0, at: 0, time: 0 }
  cancelScheduledValues() {}
  linearRampToValueAtTime(value: number) {
    this.value = value
  }
  setValueAtTime(value: number, at: number) {
    this.target = { value, at, time: 0 }
  }
  setTargetAtTime(value: number, at: number, time: number) {
    this.target = { value, at, time }
  }
}

class Output {
  input?: Output
  next?: Output
  connect(to: Output) {
    to.input = this
    this.next = to
    return to
  }
  disconnect() {}
}
class Gain extends Output {
  gain = new Param()
}
class Source extends Output {
  playbackRate = new Param()
  loop = false
  buffer?: { file: string; frames?: number }
  when = 0
  end?: number
  start(when: number) {
    this.when = when
  }
  stop(end: number) {
    this.end = end
  }
  get gain() {
    const node = this.next instanceof Gain ? this.next : this.next?.next
    assert.ok(node instanceof Gain)
    return node.gain.target
  }
  get pan() {
    const node = this.next?.next
    assert.ok(node && 'pan' in node && node.pan instanceof Param)
    return node.pan
  }
}

async function setup(t: TestContext, start: Pose) {
  let tick: () => void
  const timers = {
    setInterval(run: () => void) {
      tick = run
      return 1
    },
    clearInterval() {},
  }
  const page = Object.assign(new EventTarget(), { hidden: false })
  class Worker {
    onmessage!: (message: unknown) => void
    constructor() {
      queueMicrotask(() =>
        this.onmessage({
          data: Object.entries(durations).map(([name, seconds]) => [
            name,
            new Float32Array(Math.ceil(seconds * sampleRate)),
          ]),
        })
      )
    }
  }
  class OfflineAudioContext {
    async decodeAudioData(file: string) {
      return { duration: 18, file }
    }
  }
  t.mock.method(globalThis, 'fetch', async (url: URL) => ({ ok: true, arrayBuffer: async () => url.pathname }))
  for (const [key, value] of Object.entries({ window: timers, document: page, Worker, OfflineAudioContext })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  const clips: Source[] = []
  const ctx = {
    state: 'running',
    currentTime: 0,
    destination: new Output(),
    async decodeAudioData(file: string) {
      return { duration: 0.36, file }
    },
    createBuffer: (_channels: number, frames: number) => ({
      file: '',
      frames,
      getChannelData: () => new Float32Array(frames),
    }),
    createBufferSource() {
      const source = new Source()
      clips.push(source)
      return source
    },
    createGain() {
      return Object.assign(new Gain(), { context: this })
    },
    createBiquadFilter: () => Object.assign(new Output(), { Q: new Param(), frequency: new Param() }),
    createStereoPanner: () => Object.assign(new Output(), { pan: new Param() }),
  }
  const ear = { current: start }
  const weather: Listening = { night: false, rain: false, talking: false }
  const orders = new Map<number, number>()
  const stop = streetSound(ctx as unknown as AudioContext, ear, { current: weather }, orders)
  await settle()
  const jump = weather.onJump!
  assert.ok(jump)
  function move(now: number, to?: Pose) {
    ctx.currentTime = now
    if (to) {
      jump(to)
      ear.current = to
    } else tick()
  }
  move(0)
  await settle()
  const bed = (hz: number) =>
    clips.find((s) => s.loop && s.next && 'frequency' in s.next && (s.next.frequency as Param).value === hz)!
  return { clips, move, ctx, page, jump, stop, weather, orders, bed }
}

test('Game and voice levels stay independent of each other and the street mix', async (t) => {
  const { ctx, move, weather, stop } = await setup(t, dock)
  t.after(() => {
    gameVolume.set(100)
    voiceVolume.set(100)
  })
  const audio = ctx as unknown as AudioContext
  const game = ctx.destination.input
  assert.ok(game instanceof Gain && game.input instanceof Gain)
  assert.equal(game.gain.value, 1)
  gameVolume.set(35)
  voiceVolume.set(60)
  const voice = voiceVolume.output(audio)
  assert.equal(voice.gain.value, 0.6, 'A new peer starts at the saved volume')
  weather.talking = true
  move(0.1)
  assert.equal(game.input.gain.target.value, 0.21)
  assert.equal(game.gain.value, 0.35)
  voiceVolume.set(0)
  assert.equal(voice.gain.value, 0)
  assert.equal(game.gain.value, 0.35)
  assert.equal(gameVolume.output(audio), game)
  assert.equal(voiceVolume.output(audio), voice)
  stop()
})

test('Travel crossfades the sax and river immediately and reuses the loop on return', async (t) => {
  const { ctx, clips, move, stop, weather, bed, jump } = await setup(t, sax)
  reportStreetSound('car', sax.x, sax.z, 8)
  move(0.08)
  const songs = () => clips.filter((clip) => clip.buffer?.file.endsWith('after-the-rain.mp3'))
  const song = songs()[0]
  const water = bed(795)
  const tyres = bed(640)
  assert.ok(song.gain.value > 0 && tyres.gain.value > 0)
  assert.equal(water.gain.value, 0)
  move(0.1, dock)
  assert.deepEqual(song.gain, { value: 0, at: 0.1, time: 0.09 })
  assert.equal(tyres.gain.value, 0)
  assert.ok(water.gain.value > 0)
  assert.equal(water.gain.time, song.gain.time)
  assert.equal(water.gain.at, song.gain.at)
  move(0.24, sax)
  assert.equal(songs().length, 1)
  assert.ok(song.gain.value > 0)
  assert.equal(song.end, undefined)
  weather.talking = true
  move(0.33, dock)
  const master = ctx.destination.input?.input
  assert.ok(master instanceof Gain)
  assert.equal(master.gain.target.value, 0.21)
  move(0.81)
  assert.ok(song.end !== undefined)
  assert.equal(water.gain.time, 0.26)
  assert.equal(clips.filter((s) => s.loop).length, 7)
  stop()
  assert.equal(weather.onJump, undefined)
  const before = song.gain
  jump(sax)
  assert.equal(song.gain, before)
})

test('A vertical teleport crossfades the soundscape even at identical map coordinates', async (t) => {
  const path = { ...pose(564, -1017.6), y: 1.16 }
  const { move, stop, bed } = await setup(t, path)
  const water = bed(795)
  move(0.1, { ...path, y: path.y + 0.8 })
  assert.notEqual(water.gain.at, 0.1)
  move(0.2, { ...path, y: 5.1 })
  assert.equal(water.gain.at, 0.2)
  assert.equal(water.gain.time, 0.09)
  stop()
})

test('A nearby follow keeps the queue, a jump fades the market and cancels the delayed thank you', async (t) => {
  const { clips, orders, move, stop, ctx, page } = await setup(t, shop)
  orders.set(stall.id, Date.now() / 1000)
  move(0.08)
  const calls = () => clips.filter((s) => s.buffer?.file.endsWith('/stalls.mp3') && s.when > 0.5)
  const thanks = calls()[0]
  const crowds = () => clips.filter((s) => s.buffer?.file.endsWith('/market.mp3'))
  const crowd = crowds()[0]
  assert.ok(thanks && crowd)
  move(0.1, pose(shop.x + 1, shop.z))
  assert.equal(thanks.end, undefined)
  move(0.2, dock)
  assert.equal(thanks.end, ctx.currentTime)
  assert.equal(crowd.gain.value, 0)
  assert.equal(crowd.end, ctx.currentTime + 0.45)
  move(0.3, shop)
  await settle()
  move(0.38)
  assert.equal(calls().length, 1)
  assert.equal(crowd.gain.value, 0)
  assert.equal(crowds().length, 2)
  page.hidden = true
  page.dispatchEvent(new Event('visibilitychange'))
  const before = clips.length
  move(0.4, dock)
  assert.equal(clips.length, before)
  assert.equal(crowds()[1].end, undefined)
  page.hidden = false
  move(0.5)
  assert.equal(crowds()[1].end, ctx.currentTime)
  stop()
})

test('A frozen audio clock cannot replay a queued reply on resume, even after an immediate return', async (t) => {
  const { clips, orders, move, stop, ctx } = await setup(t, shop)
  orders.set(stall.id, Date.now() / 1000)
  move(0.08)
  const thanks = () => clips.filter((s) => s.buffer?.file.endsWith('/stalls.mp3') && s.when > 0.5)
  const master = ctx.destination.input?.input
  assert.ok(master instanceof Gain)
  assert.equal(thanks().length, 1)
  ctx.state = 'suspended'
  move(0.1, dock)
  assert.deepEqual(master.gain.target, { value: 0, at: 0.1, time: 0 })
  assert.equal(thanks()[0].end, 0.1)
  move(0.1, shop)
  move(0.1)
  ctx.state = 'running'
  // The audio device may already have rendered a block before the next timer.
  assert.deepEqual(master.gain.target, { value: 0, at: 0.1, time: 0 })
  move(0.18)
  assert.deepEqual(master.gain.target, { value: 0.68, at: 0.18, time: 0.15 })
  assert.equal(thanks().length, 1)
  stop()
})

test('A suspended reversal cuts both the current song and the previous crowd still fading out', async (t) => {
  const { clips, move, stop, ctx } = await setup(t, shop)
  move(0.08)
  const crowd = clips.find((s) => s.buffer?.file.endsWith('/market.mp3'))!
  move(0.1, sax)
  await settle()
  move(0.18)
  const song = clips.find((s) => s.buffer?.file.endsWith('after-the-rain.mp3'))!
  assert.ok(song.gain.value > 0)
  assert.equal(crowd.end, 0.55)
  ctx.state = 'suspended'
  move(0.2, shop)
  assert.equal(song.end, 0.2)
  assert.equal(crowd.end, 0.2)
  stop()
})

test('Motor notes glide up and down without a high-frequency buzz', () => {
  // Relative sample-to-sample change rises with pitch, regardless of gain.
  // A 630 Hz sine at 22.05 kHz has a ratio of about 0.18.
  function slope(pcm: Float32Array) {
    let signal = 0
    let change = 0
    for (let i = 1; i < pcm.length; i++) {
      signal += pcm[i] ** 2
      change += (pcm[i] - pcm[i - 1]) ** 2
    }
    return Math.sqrt(change / signal)
  }
  for (const part of ['lift', 'pickup', 'settle'] as const) {
    const pcm = synthesise(part)
    const early = slope(pcm.subarray(0, pcm.length / 3))
    const late = slope(pcm.subarray(-pcm.length / 3))
    assert.ok(slope(pcm) < 0.18, part)
    assert.ok(part === 'settle' ? early > late : early < late, part)
  }
})

test('Blink plays one centred gust and respects the street sound controls', async (t) => {
  const { clips, weather, page, ctx, stop } = await setup(t, dock)
  const blink = weather.onBlink!
  const before = clips.length
  blink()
  const gust = clips.at(-1)!
  assert.equal(gust.buffer?.frames, Math.ceil(sampleRate * durations.blink))
  assert.equal(clips.length, before + 1)
  assert.equal(gust.pan.value, 0)
  assert.equal(gust.when, ctx.currentTime)
  page.hidden = true
  blink()
  page.hidden = false
  ctx.state = 'suspended'
  blink()
  ctx.state = 'running'
  stop()
  assert.equal(weather.onBlink, undefined)
  blink()
  assert.equal(clips.length, before + 1)
})

const pixieDust = new URL('../../client/src/audio/pixie-dust.wav', import.meta.url)

test('Pixie Dust is a 360 ms stereo PCM clip that fits between Rizz impacts', () => {
  const wav = readFileSync(pixieDust)
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ')
  assert.equal(wav.readUInt16LE(20), 1) // PCM
  assert.equal(wav.readUInt16LE(22), 2)
  assert.equal(wav.readUInt32LE(24), 44100)
  assert.equal(wav.readUInt16LE(34), 16)
  assert.equal(wav.toString('ascii', 36, 40), 'data')
  assert.equal(wav.readUInt32LE(40), wav.length - 44)
  const durationMs = ((wav.length - 44) * 1000) / (44100 * 2 * 2)
  assert.equal(durationMs, 360)
  assert.ok(durationMs < rizzImpactMs)
})

test('Rizz reuses Pixie Dust at 90% gain for each follow-up and respects mute and suspension', async (t) => {
  const { clips, weather, page, ctx, stop } = await setup(t, dock)
  const rizz = weather.onRizz!
  const before = clips.length
  const interval = rizzImpactMs / 1000
  function impact(at: number, gain: number) {
    ctx.currentTime = at
    rizz()
    const chime = clips.at(-1)!
    assert.equal(chime.when, at)
    assert.equal(chime.buffer?.file, pixieDust.pathname)
    assert.equal(chime.buffer, clips[before].buffer)
    assert.equal(chime.pan.value, 0)
    assert.equal(chime.playbackRate.value, 1)
    assert.ok(chime.next instanceof Gain)
    assert.equal(chime.next.gain.value, gain)
  }
  impact(0, 0.18)
  impact(interval, 0.18 * 0.9)
  impact(interval * 2, 0.18 * 0.9)
  impact(interval * 2 + 1, 0.18)
  page.hidden = true
  rizz()
  page.hidden = false
  ctx.state = 'suspended'
  rizz()
  ctx.state = 'running'
  stop()
  assert.equal(weather.onRizz, undefined)
  rizz()
  assert.equal(clips.length, before + 4)
})

test('The traveller hears a centred lift and the return starts at full gain on the audio clock', async (t) => {
  const { weather, clips, move, ctx, page, stop } = await setup(t, dock)
  const play = weather.onTeleport!
  const before = clips.length
  const cancel = play('rise')
  assert.equal(clips.length, before + 1)
  const lift = clips.at(-1)!
  assert.equal(lift.buffer?.frames, Math.ceil(sampleRate * durations.lift))
  assert.equal(lift.pan.value, 0)
  ctx.currentTime = 0.14
  cancel!()
  assert.equal(lift.gain.value, 0)
  assert.ok(lift.end! > 0.14 && lift.end! < 0.2)
  move(0.65, shop)
  play('fall')
  const fall = clips.at(-1)!
  assert.equal(fall.buffer?.frames, Math.ceil(sampleRate * durations.settle))
  assert.equal(fall.when, 0.65)
  assert.ok(fall.next instanceof Gain && fall.next.gain.value > 0)
  page.hidden = true
  assert.equal(play('rise'), undefined)
  page.hidden = false
  ctx.state = 'suspended'
  assert.equal(play('fall', shop), undefined)
  ctx.state = 'running'
  stop()
  assert.equal(weather.onTeleport, undefined)
  assert.equal(play('rise'), undefined)
  assert.equal(clips.at(-1), fall)
})

test('Nearby witnesses hear both motor notes at the original spot, including when facing away', async (t) => {
  const { weather, clips, move, stop } = await setup(t, dock)
  const play = weather.onTeleport!
  const before = clips.length
  assert.equal(play('rise', shop), undefined)
  assert.equal(play('fall', shop), undefined)
  assert.equal(clips.length, before)
  const traveller = pose(dock.x + 5, dock.z)
  const cancel = play('rise', traveller)!
  assert.equal(clips.length, before + 2)
  const [lift, tail] = clips.slice(-2)
  assert.equal(lift.buffer?.frames, Math.ceil(sampleRate * durations.lift))
  assert.equal(tail.buffer?.frames, Math.ceil(sampleRate * durations.settle))
  assert.ok(lift.pan.value > 0.4 && tail.pan.value === lift.pan.value)
  assert.ok(tail.when > 0.3 && tail.when < durations.lift)
  Object.assign(traveller, shop)
  move(0.1, { ...dock, yaw: Math.PI })
  move(0.11)
  assert.ok(lift.pan.target.value < -0.4 && tail.pan.target.value === lift.pan.target.value)
  assert.ok(lift.gain.value > tail.gain.value && tail.gain.value > 0)
  cancel()
  assert.equal(tail.end, 0.11)
  assert.equal(lift.gain.value, 0)
  play('fall', dock)
  const [pickup, settle] = clips.slice(-2)
  assert.equal(pickup.buffer?.frames, Math.ceil(sampleRate * durations.pickup))
  assert.equal(settle.buffer?.frames, Math.ceil(sampleRate * durations.settle))
  assert.ok(settle.when > pickup.when && settle.when - pickup.when < durations.pickup)
  stop()
})
