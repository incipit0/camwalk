import { poseDistance, rizzImpactMs, teleportDistance, type Pose } from '@camwalk/shared'
import type { Conditions } from '../three/life/conditions'
import { listenToStreet, type StreetSource } from '../three/life/sources'
import { direction, surroundings, type Focus } from './places'
import { nextTake, recorded, type Recording } from './recordings'
import { marketFocus, marketSound, type Excerpt, type MarketSource } from './marketSound'
import { saxMusic } from './saxMusic'
import { sampleRate, type Effect } from './synthesis'
import { gameVolume } from './volume'

type Site = Pick<Pose, 'x' | 'y' | 'z'>
export type Listening = Conditions & {
  talking: boolean
  onBlink?: () => void
  onRizz?: () => void
  onJump?: (pose: Pose) => void
  onTeleport?: (part: 'rise' | 'fall', site?: Site, continuing?: boolean) => (() => void) | undefined
}
// Five time constants bring the outgoing layer below 1% before it stops.
const crossfade = 0.45
const fadeTime = crossfade / 5
const random = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const ranges = { car: 40, bus: 44, cycle: 19, punt: 26 }
type Moving = Focus & { speed: number; time: number }
const silent: Moving = { level: 0, pan: 0, speed: 0, time: -Infinity }

// Pixie Dust is an original 360 ms stereo effect. Decode it separately so a
// slow download never delays the synthetic sounds or starts a late impact.
const pixieDust = new URL('./pixie-dust.wav', import.meta.url)
type Sound = Effect | 'rizz'
async function loadPixieDust(ctx: AudioContext, samples: Map<Sound, AudioBuffer>) {
  try {
    const response = await fetch(pixieDust)
    if (!response.ok) return
    samples.set('rizz', await ctx.decodeAudioData(await response.arrayBuffer()))
  } catch {
    // Keep the other sounds available and try again on the next unmute.
  }
}

// The unmuted game keeps one sound bank across room changes. No
// microphone or remote audio is sampled. Worker failure leaves voice and
// normal control sounds available, and the next unmute retries loading.
let bank: Promise<Map<Sound, AudioBuffer>> | undefined
function loadBank(ctx: AudioContext) {
  return new Promise<Map<Sound, AudioBuffer>>((resolve, reject) => {
    const worker = new Worker(new URL('./effects.worker.ts', import.meta.url), { type: 'module' })
    worker.onerror = reject
    worker.onmessage = ({ data }: MessageEvent<[Effect, Float32Array][]>) => {
      const sounds = new Map<Sound, AudioBuffer>()
      for (const [name, pcm] of data) {
        const buffer = ctx.createBuffer(1, pcm.length, sampleRate)
        buffer.getChannelData(0).set(pcm)
        sounds.set(name, buffer)
      }
      resolve(sounds)
    }
  })
}

export function streetSound(
  ctx: AudioContext,
  listener: { current: Pose },
  conditions: { current: Listening },
  servedAt: ReadonlyMap<number, number>
) {
  let stopped = false
  let stop: (() => void) | undefined
  bank ??= loadBank(ctx)
  bank.then(
    (samples) => {
      if (!stopped) stop = mixStreet(ctx, listener, conditions, samples, servedAt)
    },
    () => {
      bank = undefined
    }
  )
  return () => {
    stopped = true
    stop?.()
  }
}

// Voice chat stays on its own graph. Only game sounds pass through this
// gain. Everything below uses the AudioContext clock.
function mixStreet(
  ctx: AudioContext,
  listener: { current: Pose },
  conditions: { current: Listening },
  samples: Map<Sound, AudioBuffer>,
  servedAt: ReadonlyMap<number, number>
) {
  if (!samples.has('rizz')) void loadPixieDust(ctx, samples)
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(gameVolume.output(ctx))
  const musician = saxMusic(ctx, master)
  const active = new Map<AudioBufferSourceNode, AudioParam>()
  type Anchor = Recording | 'mary' | 'trinity'
  type Clip = Sound | Excerpt
  type Shot = { when: number; gain: AudioParam; follow?: (now: number) => void }
  const shots = new Map<AudioBufferSourceNode, Shot>()
  let arrived = -Infinity
  let last: Pose | undefined
  let field: ReturnType<typeof surroundings>
  function source(kind: Clip, pan: number, level: number) {
    const play = ctx.createBufferSource(),
      position = ctx.createStereoPanner(),
      gain = ctx.createGain()
    play.buffer = typeof kind === 'string' ? samples.get(kind)! : kind.buffer
    position.pan.value = pan
    gain.gain.value = level
    gain.connect(position).connect(master)
    active.set(play, gain.gain)
    play.onended = () => {
      active.delete(play)
      shots.delete(play)
      play.disconnect()
      gain.disconnect()
      position.disconnect()
      if (!active.size) master.disconnect()
    }
    return { play, gain, position }
  }
  function strength(where: Anchor) {
    const { night, rain } = conditions.current
    const level = field[where].level
    if (where === 'mary' || where === 'trinity') return level
    if (where === 'ducks') return level * (night ? 0.55 : rain ? 0.8 : 1)
    return level * (night ? 0.16 : rain ? 0.56 : 1)
  }
  function focus(where: Anchor | MarketSource | Site) {
    if (typeof where === 'string') return { level: strength(where), pan: field[where].pan }
    if ('cue' in where) return marketFocus(last ?? listener.current, where, conditions.current)
    return direction(listener.current, where.x, where.z, 24)
  }
  function shot(
    kind: Clip,
    volume: number,
    where: number | Anchor | MarketSource | Site,
    pitch = 1,
    delay = 0
  ) {
    const start = typeof where === 'number' ? { pan: where, level: 1 } : focus(where)
    const level = volume * start.level
    const immediate =
      kind === 'lift' || kind === 'settle' || kind === 'pickup' || kind === 'blink' || kind === 'rizz'
    if (level < 0.0003 || (!immediate && active.size >= 24)) return
    const now = ctx.currentTime
    const amount = !immediate && now - arrived < crossfade ? 1 - Math.exp((arrived - now) / fadeTime) : 1
    const { play, gain, position } = source(kind, start.pan, level * amount)
    if (amount < 1) gain.gain.setTargetAtTime(level, now, fadeTime)
    const sound: Shot = { when: now + delay, gain: gain.gain }
    // Long bell tails and voices stay at their source as the listener turns.
    if (typeof where !== 'number')
      sound.follow = (now) => {
        const at = focus(where)
        gain.gain.setTargetAtTime(volume * at.level, now, 0.1)
        position.pan.setTargetAtTime(at.pan, now, 0.08)
      }
    shots.set(play, sound)
    play.connect(gain)
    play.playbackRate.value = pitch
    if (typeof kind === 'string') play.start(sound.when)
    else play.start(sound.when, kind.offset, kind.duration)
    return play
  }
  // One shared noise buffer. Filter and crossfade beds at control rate,
  // including their stereo image as the listener turns.
  function bed(hz: number, type: BiquadFilterType = 'lowpass') {
    const { play, gain, position } = source('noise', 0, 0)
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = hz
    filter.Q.value = 0.65
    play.loop = true
    play.playbackRate.value = random(0.79, 1.12)
    play.connect(filter).connect(gain)
    play.start(0, random(0, 3))
    let previous = 0,
      balance = 0,
      frequency = hz
    return (level: number, pan = 0, freq = hz) => {
      const t = ctx.currentTime
      const fading = t - arrived < crossfade
      if (fading || level !== previous) gain.gain.setTargetAtTime(level, t, fading ? fadeTime : 0.26)
      previous = level
      if (!level) return
      if (pan !== balance) position.pan.setTargetAtTime(pan, t, 0.14)
      if (freq !== frequency) filter.frequency.setTargetAtTime(freq, t, 0.23)
      balance = pan
      frequency = freq
    }
  }
  const market = marketSound(shot, servedAt)
  const wind = bed(245),
    trees = bed(1500, 'bandpass'),
    shower = bed(3600, 'bandpass')
  const river = bed(795),
    roads = bed(159),
    tyres = bed(640, 'bandpass')
  const moving: Record<StreetSource, Moving> = { car: silent, bus: silent, cycle: silent, punt: silent }
  const stopListening = listenToStreet((kind, x, z, speed) => {
    if (kind === 'coin') {
      const { level, pan } = direction(listener.current, x, z, 9)
      if (!document.hidden && ctx.state === 'running') shot('coin', 0.11 * level, pan, random(0.94, 1.06))
      return
    }
    const f = direction(listener.current, x, z, ranges[kind])
    const t = ctx.currentTime
    if (t - moving[kind].time > 0.025 || f.level >= moving[kind].level) moving[kind] = { ...f, speed, time: t }
  })
  const nearby = (kind: StreetSource) => (ctx.currentTime - moving[kind].time < 0.32 ? moving[kind] : silent)
  let wasNight = false,
    wasRaining = false,
    wasTalking = false
  const start = ctx.currentTime
  const next = { market: 0, parade: 0, square: 0, ducks: start + 2 }
  const previous: Partial<Record<Recording, number>> = {}
  function ambience(at: Recording, level: number, now: number) {
    if (now < next[at] || strength(at) * level < 0.0003) return
    const buffer = recorded(at, now)
    if (!buffer) return
    const take = nextTake(previous[at])
    previous[at] = take
    const pitch = random(0.97, 1.03)
    const duration = buffer.duration / 3
    shot({ buffer, offset: take * duration, duration }, level * random(0.87, 1.08), at, pitch)
    // Overlap the baked fades in busy places. Leave more room between
    // passing groups on the Parade, and let the river go quiet between calls.
    const night = conditions.current.night
    const gap =
      at === 'ducks'
        ? random(12, 29) * (night ? 3 : 1)
        : night
          ? random(7, 18)
          : at === 'parade'
            ? random(-1, 1.4)
            : random(-1.7, -1.1)
    next[at] = now + buffer.duration / (3 * pitch) + gap
  }
  let nextSplash = 0,
    nextSong = start + random(1, 5)
  let nextBell = start + random(8, 19),
    nextBike = start + 2,
    nextPunt = 0
  let gain = 0
  let pending = false
  // A suspended context can render before our first timer after resume.
  // A target ramp cannot advance on a frozen clock. Silence the street
  // immediately, including sounds already fading from the previous hop.
  function silence() {
    const now = ctx.currentTime
    gain = 0
    master.gain.setValueAtTime(0, now)
    for (const [play, level] of active) {
      if (play.loop) level.setValueAtTime(0, now)
      else {
        play.stop(now)
        active.delete(play)
      }
    }
    shots.clear()
    musician()
  }
  function update(p: Pose, landing = false) {
    const now = ctx.currentTime
    const { night, rain, talking } = conditions.current
    const target = document.hidden || ctx.state !== 'running' ? 0 : talking ? 0.21 : 0.68
    if (target !== gain) {
      gain = target
      master.gain.setTargetAtTime(target, now, target ? 0.15 : 0.035)
    }
    if (!gain) return musician()
    const jumped = landing || pending
    if (jumped) {
      arrived = now
      // Cancel queued replies before they start. A rapid return must not
      // re-open a departing sound when the spatial gains next update.
      for (const [play, sound] of shots) {
        if (pending || sound.when > now) {
          play.stop(now)
          active.delete(play)
        } else {
          sound.gain.setTargetAtTime(0, now, fadeTime)
          play.stop(now + crossfade)
        }
      }
      shots.clear()
      pending = false
      moving.car = moving.bus = moving.cycle = moving.punt = silent
      next.market = next.parade = next.square = 0
    }
    const moved = jumped || !last || last.x !== p.x || last.z !== p.z || last.yaw !== p.yaw
    last = p
    musician(p, moved, jumped ? crossfade : 0)
    if (moved) field = surroundings(p)
    if (moved || night !== wasNight || rain !== wasRaining || talking !== wasTalking) {
      for (const sound of shots.values()) sound.follow?.(now)
      wasNight = night
      wasRaining = rain
      wasTalking = talking
    }
    const { water, leaves, traffic, mary, trinity } = field
    const car = nearby('car'),
      bus = nearby('bus'),
      cycle = nearby('cycle'),
      punt = nearby('punt')
    const motor = car.level > bus.level ? car : bus
    const pass = motor.level * Math.min(1, motor.speed / 7)
    const gust = 0.55 + 0.17 * Math.sin(now * 0.56) + 0.23 * Math.sin(now * 0.177 + 0.55 * Math.sin(now * 0.44))
    wind(0.021 + (rain ? 0.047 : 0.021) * gust, 0.2 * Math.sin(now * 0.21), 180 + gust * 170)
    trees(leaves.level * (0.007 + 0.019 * gust), leaves.pan * 0.55, 840 + gust * 1150)
    shower(rain ? 0.038 + 0.023 * gust : 0, 0.09 * Math.sin(now * 0.63))
    river(water.level * (0.04 + 0.014 * Math.sin(now * 1.45)), water.pan * 0.75)
    roads(
      (night ? 0.041 : 0.08) * traffic.level + 0.047 * motor.level,
      motor.level ? motor.pan : traffic.pan * 0.6,
      150 + 130 * pass
    )
    tyres(
      0.036 * pass + 0.013 * cycle.level * Math.min(1, cycle.speed / 4),
      pass > 0.1 ? motor.pan : cycle.pan,
      pass > 0.1 ? 730 : 1700
    )
    if (water.level && now >= nextSplash) {
      shot('lap', water.level * random(0.045, 0.073), water.pan, random(0.7, 1.45))
      nextSplash = now + random(0.38, 2.1)
    }
    if (punt.level && punt.speed > 0.16 && now >= nextPunt) {
      shot('lap', punt.level * 0.12, punt.pan, 0.76)
      nextPunt = now + random(2.1, 3.9)
    }
    ambience('ducks', 0.065, now)
    ambience('market', 0.081, now)
    market(p, conditions.current, now, Date.now() / 1000)
    ambience('parade', 0.052, now)
    ambience('square', 0.072, now)
    if (!night && leaves.level && now >= nextSong) {
      const pitch = random(0.67, 1.22)
      const level = leaves.level * (rain ? 0.008 : 0.017)
      shot('bird', level, leaves.pan, pitch)
      shot('bird', level * 0.74, leaves.pan, pitch * random(0.84, 1.27), random(0.14, 0.34))
      if (Math.random() < 0.47) shot('bird', level * 0.66, leaves.pan, pitch * 0.88, 0.49)
      nextSong = now + random(3.3, 10) * (rain ? 2 : 1)
    }
    if (cycle.level > 0.38 && cycle.speed > 1 && now >= nextBike) {
      shot('ring', 0.05 * cycle.level, cycle.pan, random(0.9, 1.1))
      nextBike = now + random(17, 42)
    }
    // Condensed, illustrative clock calls. Trinity replies on a higher bell.
    if (!night && now >= nextBell && (mary.level || trinity.level)) {
      const college = trinity.level > mary.level
      const at = college ? 'trinity' : 'mary'
      shot('bell', 0.051, at, college ? 0.69 : 0.92)
      shot('bell', 0.043, at, college ? 1.17 : 0.73, 1.42)
      nextBell = now + random(78, 146)
    }
  }
  // The pose is committed before the next render. Schedule on the audio
  // clock immediately, even if building the new scene slows the next tick.
  function jump(pose: Pose) {
    if (conditions.current.onJump !== jump || !last) return
    // Stepping beside a nearby teammate leaves the same soundscape.
    if (!pending && poseDistance(pose, last) < teleportDistance) return
    try {
      if (document.hidden || ctx.state !== 'running') {
        pending = true
        if (ctx.state !== 'running' && ctx.state !== 'closed') silence()
        return
      }
      update({ ...pose }, true)
    } catch (error) {
      // An audio device failure must never interrupt the physics step.
      console.warn('Could not move street sounds', error)
    }
  }
  // The traveller hears one continuous gesture across the move. Witnesses
  // hear both notes at their own end, anchored to the paving even if the
  // traveller moves away. Keep the attack independent of the street fade.
  function teleport(part: 'rise' | 'fall', site?: Site, continuing = false) {
    if (conditions.current.onTeleport !== teleport || document.hidden || ctx.state !== 'running') return
    if (site && active.size > 22) return
    const here = site ? { x: site.x, y: site.y, z: site.z } : 0
    const notes: AudioBufferSourceNode[] = []
    function note(kind: 'lift' | 'settle' | 'pickup', level: number, delay = 0) {
      const play = shot(kind, level, here, 1, delay)
      if (play) notes.push(play)
    }
    function cancel() {
      const time = ctx.currentTime
      for (const play of notes) {
        const sound = shots.get(play)
        if (!sound) continue
        shots.delete(play)
        sound.gain.setTargetAtTime(0, time, 0.007)
        play.stop(sound.when > time ? time : time + 0.04)
      }
    }
    try {
      if (!site) note(part === 'rise' ? 'lift' : 'settle', 0.073)
      else if (part === 'rise') {
        note('lift', 0.054)
        note('settle', 0.022, 0.45)
      } else if (continuing) {
        note('settle', 0.054)
      } else {
        note('pickup', 0.035)
        note('settle', 0.054, 0.095)
      }
      if (notes.length) return cancel
    } catch (error) {
      cancel()
      console.warn('Could not play teleport sound', error)
    }
  }
  function blink() {
    if (conditions.current.onBlink !== blink || document.hidden || ctx.state !== 'running') return
    shot('blink', 0.18, 0, random(0.94, 1.05))
  }
  let lastRizz = -Infinity
  function rizz() {
    if (conditions.current.onRizz !== rizz || document.hidden || ctx.state !== 'running') return
    if (!samples.has('rizz')) return
    // Allow a little jitter between chained impacts. Each follow-up uses
    // the same reduced level, even on a long sequence.
    const now = ctx.currentTime
    const followUp = now - lastRizz < rizzImpactMs / 1000 + 0.2
    shot('rizz', 0.18 * (followUp ? 0.9 : 1), 0)
    lastRizz = now
  }
  conditions.current.onBlink = blink
  conditions.current.onRizz = rizz
  conditions.current.onJump = jump
  conditions.current.onTeleport = teleport
  const tick = () => update(listener.current)
  const timer = window.setInterval(tick, 80)
  document.addEventListener('visibilitychange', tick)
  return () => {
    if (conditions.current.onBlink === blink) delete conditions.current.onBlink
    if (conditions.current.onRizz === rizz) delete conditions.current.onRizz
    if (conditions.current.onJump === jump) delete conditions.current.onJump
    if (conditions.current.onTeleport === teleport) delete conditions.current.onTeleport
    musician()
    stopListening()
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', tick)
    const now = ctx.currentTime
    master.gain.setTargetAtTime(0, now, 0.012)
    for (const node of active.keys()) node.stop(now + 0.08)
  }
}
