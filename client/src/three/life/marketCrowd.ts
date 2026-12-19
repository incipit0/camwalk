import { marketStalls } from '@camwalk/shared'
import type { Conditions } from './conditions'

export type MarketActor =
  | { role: 'vendor'; stall: number }
  | { role: 'customer'; stall: number; slot: number }
  | { role: 'diner' | 'visitor'; stall: number; x: number; z: number; yaw: number }

// Give queues only to pitches with a wide apron. Each trader works to a
// slightly different rhythm. The second value controls the space to the side.
const lines: Record<number, [seconds: number, width: number]> = {
  6: [7.6, 1.13],
  16: [6.8, 1],
  20: [6.2, 1.16],
  33: [7.2, 0.92],
  89: [8.5, 1.25],
}

export const marketCast: MarketActor[] = [
  ...marketStalls.map(({ id }) => ({ role: 'vendor' as const, stall: id })),
  ...Object.keys(lines).flatMap((id) =>
    Array.from({ length: 5 }, (_, slot) => ({ role: 'customer' as const, stall: Number(id), slot }))
  ),
  // A shared lunch by the café and a pair beside the fountain. Keep all
  // six interactive chairs free and leave the main cross aisle open.
  { role: 'diner', stall: 16, x: 91.11, z: -144.72, yaw: -1.27 },
  { role: 'diner', stall: 20, x: 92.16, z: -145.04, yaw: 1.77 },
  { role: 'diner', stall: 33, x: 105.44, z: -152.03, yaw: -0.5 },
  { role: 'diner', stall: 83, x: 105.97, z: -153.04, yaw: 2.64 },
  { role: 'visitor', stall: 0, x: 89.68, z: -169.55, yaw: -1.93 },
  { role: 'visitor', stall: 6, x: 91.2, z: -156.68, yaw: -1.32 },
  { role: 'visitor', stall: 83, x: 119.64, z: -138.35, yaw: -1.45 },
  { role: 'visitor', stall: 107, x: 125.35, z: -170.04, yaw: 1.29 },
  { role: 'diner', stall: 107, x: 126.19, z: -169.33, yaw: 0.93 },
]

const clamp = (t: number) => Math.min(1, Math.max(0, t))
const ease = (u: number) => clamp(u) ** 2 * (3 - 2 * clamp(u))
const pulse = (seconds: number, duration = 0.84) => ease(1 - Math.abs(seconds) / duration)
const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

// One cycle lasts five sales. Step aside to eat with the last customer,
// wander back to the tail and shuffle up as the two people ahead are served.
// Coordinates are metres along and out from the eave. Queue on the left,
// leaving the right half of the counter and its approach clear for players.
function queue(width: number, slot: number) {
  const offset = 0.09 * Math.sin(slot * 4)
  const stops = [
    // Departure and arrival measured in sales, x, z, facing when stopped.
    [0.11, 0.49, -2.65 * width, 0.76 + offset, 2.5],
    [1.13, 1.44, -3.49 * width, 1.91 + offset, -0.62],
    [2.07, 2.62, -1.15 + offset, 2.4, -0.37],
    [3.32, 3.56, -0.78 + offset, 1.45, -0.27],
    [4.22, 4.45, -0.53, 0.48, -0.31],
  ]
  let distance = 0
  return stops.map(([start, end, x, z, yaw], i) => {
    const [, , u, v, facing] = stops[(i + stops.length - 1) % stops.length]
    const dx = x - u,
      dz = z - v
    const length = Math.hypot(dx, dz)
    const heading = Math.atan2(-dx, -dz)
    const leg = {
      start,
      end,
      u,
      v,
      dx,
      dz,
      heading,
      before: turn(heading, facing),
      after: turn(heading, yaw),
      length,
      distance,
    }
    distance += length
    return leg
  })
}

export function marketMotion(actor: MarketActor) {
  const { stall, role } = actor
  const counter = marketStalls.find((s) => s.id === stall)!
  const { x, z, yaw } = counter
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const line = lines[stall]
  const slot = actor.role === 'customer' ? actor.slot : 0
  const steps = actor.role === 'customer' ? queue(line[1], slot) : undefined
  const pose = { x, z, yaw, walk: 0, travelled: 0, serve: 0, eat: 0, food: false, look: 0 }
  if (role === 'vendor') {
    pose.x -= s * 1.33
    pose.z -= c * 1.33
    pose.yaw += Math.PI
  } else if ('x' in actor) {
    pose.x = actor.x
    pose.z = actor.z
    pose.yaw = actor.yaw
    pose.food = role === 'diner'
  }
  const seed = pose.x + 4 * slot
  return (t: number, weather: Conditions) => {
    const openLine =
      line &&
      (!weather.night || stall === 20 || stall === 89) &&
      (!weather.rain || stall === 20 || stall === 33)
    pose.look = 0.16 * Math.sin(0.86 * t + seed)
    if (role === 'diner' || role === 'visitor') {
      if (weather.rain || weather.night) return null
      if (role === 'diner') pose.eat = pulse(((t + seed) % 8) - 4)
      else pose.look += 0.32 * Math.sin(0.58 * t + seed)
      return pose
    }

    // Sample the same absolute clock for the vendor and everyone waiting.
    // Distance and gait can be recovered after any number of culled frames.
    const period = line?.[0] ?? 7
    const sale = (t / period + stall * 0.317 + slot) % 5
    if (role === 'vendor') {
      pose.serve = openLine ? pulse((sale - Math.round(sale)) * period, 0.6) : 0
      // Hand the serving over just once at the peak of the reach.
      pose.food = pose.serve > 0 && sale < Math.round(sale)
      pose.yaw = yaw + Math.PI - 0.26 * pose.serve + 0.13 * Math.sin(0.79 * t + seed)
      return pose
    }
    if (!openLine || !steps) return null
    let i = 0
    while (i < steps.length - 1 && sale > steps[i].end + 0.08) i++
    const leg = steps[i]
    const phase = clamp((sale - leg.start) / (leg.end - leg.start))
    const ramp = 0.17
    const fraction =
      phase < ramp
        ? phase ** 2 / (2 * ramp)
        : phase > 1 - ramp
          ? 1 - ramp - (1 - phase) ** 2 / (2 * ramp)
          : phase - ramp / 2
    const d = fraction / (1 - ramp)
    const u = leg.u + d * leg.dx,
      v = leg.v + d * leg.dz
    pose.x = x + c * u + s * v
    pose.z = z - s * u + c * v
    pose.walk = clamp(Math.min(phase, 1 - phase) / ramp)
    pose.travelled = leg.distance + d * leg.length
    pose.yaw =
      yaw +
      leg.heading +
      leg.before * ease((leg.start - sale + 0.03) / 0.11) +
      leg.after * ease((sale - leg.end + 0.03) / 0.11)
    pose.serve = pulse((sale - (sale > 2.5 ? 5 : 0)) * period, 0.6)
    pose.food = sale < 1.68
    pose.eat = Math.max(pulse((sale - 0.79) * period), pulse((sale - 1.67) * period))
    return pose
  }
}
