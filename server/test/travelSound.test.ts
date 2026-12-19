import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { marketStalls, type Pose } from '@camwalk/shared'
import { streetSound, type Listening } from '../../client/src/audio/streetSound'
import { durations } from '../../client/src/audio/synthesis'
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
  buffer?: { file: string }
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
        this.onmessage({ data: Object.keys(durations).map((name) => [name, new Float32Array(1)]) })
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
    createBuffer: () => ({ file: '', getChannelData: () => new Float32Array(1) }),
    createBufferSource() {
      const source = new Source()
      clips.push(source)
      return source
    },
    createGain: () => new Gain(),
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
  const master = ctx.destination.input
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
  const master = ctx.destination.input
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
