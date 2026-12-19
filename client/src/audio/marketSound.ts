import { marketStalls, type Pose } from '@camwalk/shared'
import { cafe, fountain } from '../three/CitySurface'
import { counters } from '../three/Stalls'
import { marketMotion } from '../three/life/marketCrowd'
import { direction } from './places'
import { decode } from './recordings'
import type { Listening } from './streetSound'

const file = new URL('./field/stalls.mp3', import.meta.url)

// Start and length in seconds, including a little silence either side of
// the fade. All takes share one 22.05 kHz mono buffer. See field/README.md.
export const marketTakes = {
  grill: [
    [0, 5.5],
    [5.5, 5.5],
  ],
  steam: [
    [11, 3.5],
    [14.5, 2],
  ],
  cups: [
    [16.5, 0.5],
    [17, 0.8],
  ],
  paper: [
    [17.8, 1.3],
    [19.1, 1.3],
  ],
  board: [
    [20.4, 2],
    [22.4, 2],
  ],
  pour: [
    [24.4, 2],
    [26.4, 2],
  ],
  call: [
    [28.4, 2.8],
    [31.2, 2.4],
    [33.6, 1.7],
    [35.3, 1.5],
  ],
  thanks: [[36.8, 1]],
} as const

type Cue = keyof typeof marketTakes
type Point = { x: number; z: number; yaw?: number }
export type MarketSource = Point & { cue: Cue; order: boolean }
export type Excerpt = { buffer: AudioBuffer; offset: number; duration: number }
type Play = (clip: Excerpt, volume: number, source: MarketSource, pitch: number, delay: number) => void
const level = {
  grill: 0.065,
  steam: 0.053,
  cups: 0.069,
  paper: 0.049,
  board: 0.077,
  pour: 0.076,
  call: 0.088,
  thanks: 0.084,
}
const random = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const distance2 = (p: Point, q: Point) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2

// Calls carry over the awnings. Small sounds fall away within the aisle,
// especially when the listener rounds the corner behind a counter.
export function marketFocus(ear: Pose, source: MarketSource, weather: Listening) {
  const { cue, order, x, z, yaw } = source
  const voice = cue === 'call' || cue === 'thanks'
  const radius = cue === 'call' ? 29 : order ? 8 : cue === 'grill' ? 15 : 12
  const focus = direction(ear, x, z, radius)
  if (voice && (weather.talking || (weather.night && !order))) focus.level = 0
  if (!order) focus.level *= weather.night ? 0.48 : weather.rain ? 0.74 : 1
  if (yaw !== undefined && !voice) {
    const front = (ear.x - x) * Math.sin(yaw) + (ear.z - z) * Math.cos(yaw)
    focus.level *= Math.max(0.24, Math.min(1, 0.68 + front * 0.46))
  }
  return focus
}

// The fruit trader beside the fountain and the two staffed juice stands.
const [a, b] = counters[45]
const traders: Point[] = [
  { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2 },
  ...marketStalls.filter((s) => s.kind === 'juice'),
]
const tables = cafe.map(([x, z]) => ({ x, z }))
const closest = (p: Point, sites: Point[]) =>
  sites.reduce((a, b) => (distance2(p, a) < distance2(p, b) ? a : b))
const handover = { bakery: 'paper', coffee: 'cups', grill: 'paper', wraps: 'paper', juice: 'pour' } as const

export function marketSound(play: Play, servedAt: ReadonlyMap<number, number>, load = decode) {
  const stalls = marketStalls.map((stall) => ({
    stall,
    vendor: marketMotion({ role: 'vendor', stall: stall.id }),
    received: servedAt.get(stall.id),
    busyUntil: 0,
    nextSale: 0,
    nextPrep: 0,
  }))
  const last: Partial<Record<Cue, number>> = {}
  let buffer: AudioBuffer | undefined
  let retry = 0,
    near = false,
    nextCall = 0,
    nextThanks = 0,
    nextCups = 0,
    quietUntil = 0

  function emit(cue: Cue, site: Point, order = false, delay = 0) {
    const takes = marketTakes[cue]
    const previous = last[cue]
    const i =
      previous === undefined || takes.length === 1
        ? Math.floor(Math.random() * takes.length)
        : (previous + 1 + Math.floor(Math.random() * (takes.length - 1))) % takes.length
    last[cue] = i
    const [offset, duration] = takes[i]
    const voice = cue === 'call' || cue === 'thanks'
    const pitch = voice ? 1 : random(0.92, 1.06)
    const volume = level[cue] * (order ? 1.18 : random(0.84, 1))
    play(
      { buffer: buffer!, offset, duration },
      volume,
      { x: site.x, z: site.z, yaw: site.yaw, cue, order },
      pitch,
      delay
    )
  }

  // The mixer clock drives playback. Wall time only determines which
  // handovers are visible right now, including a fellow player's order.
  return (p: Pose, weather: Listening, now: number, wall: number) => {
    const d2 = (p.x - fountain[0]) ** 2 + (p.z - fountain[1]) ** 2
    near = d2 < 68 ** 2
    if (!near) {
      buffer = undefined
      return
    }
    if (d2 > 55 ** 2) return
    if (!buffer) {
      if (now >= retry) {
        retry = Infinity
        load(file).then(
          (audio) => {
            if (near) buffer = audio
            retry = 0
          },
          () => {
            retry = now + 30
          }
        )
      }
      return
    }

    for (const counter of stalls) {
      const { stall, vendor } = counter
      const d = distance2(p, stall)
      const at = servedAt.get(stall.id)
      if (at !== undefined && at !== counter.received) {
        counter.received = at
        if (wall - at < 1 && d < 8 ** 2) {
          // A drink already pouring, or two friends ordering together, should
          // sound like one transaction rather than doubled-up recordings.
          if (now >= counter.busyUntil) {
            emit(handover[stall.kind], stall, true, 0.12)
            counter.busyUntil = now + (stall.kind === 'juice' ? 2.3 : 1.3)
          }
          if (stall.kind === 'juice') counter.nextPrep = now + random(10, 21)
          counter.nextSale = now + 4
          quietUntil = now + 1.85
          if (!weather.talking && d < 4 ** 2 && now >= nextThanks) {
            emit('thanks', stall, true, 0.65)
            nextThanks = now + random(60, 95)
            nextCall = Math.max(nextCall, now + 10)
          }
        }
      }
      if (d > (stall.kind === 'grill' ? 15 : 12) ** 2) continue
      if (!counter.nextPrep) counter.nextPrep = now + random(0.35, 2.1)
      if (now < quietUntil) continue
      if (now >= counter.nextSale && vendor(wall, weather)!.serve > 0.84) {
        counter.nextSale = now + random(9, 16)
        emit(handover[stall.kind], stall)
        counter.busyUntil = now + 1
        quietUntil = now + 1.35
      }
      if (now < counter.nextPrep || now < quietUntil || stall.kind === 'bakery') continue
      const cue =
        stall.kind === 'coffee'
          ? 'steam'
          : stall.kind === 'grill'
            ? 'grill'
            : stall.kind === 'juice'
              ? 'pour'
              : 'board'
      emit(cue, stall)
      if (cue === 'pour') counter.busyUntil = now + 2.1
      counter.nextPrep = now + (cue === 'grill' ? random(5.7, 8.2) : random(10, 21)) * (weather.night ? 1.8 : 1)
      quietUntil = now + 1.45
    }

    if (now < quietUntil || weather.night) return
    if (!nextCall) nextCall = now + random(2.5, 6)
    if (now >= nextCall && !weather.talking) {
      const trader = closest(p, traders)
      if (distance2(p, trader) < 20 ** 2) {
        emit('call', trader)
        nextCall = now + random(23, 43) * (weather.rain ? 1.8 : 1)
        nextThanks = Math.max(nextThanks, now + 3)
        quietUntil = now + 2.8
      }
    }
    if (now >= nextCups && now >= quietUntil && !weather.rain) {
      const table = closest(p, tables)
      if (distance2(p, table) < 10 ** 2) {
        emit('cups', table)
        nextCups = now + random(12, 24)
        quietUntil = now + 0.85
      }
    }
  }
}
