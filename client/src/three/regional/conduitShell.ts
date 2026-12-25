import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { pitched, sheet, type P3 } from './placeParts'

// Roof planes and rectangular wings for the houses at the north end of
// Conduit Head Road. Sizes are metres in the frame of one long wall: +X runs
// left to right as seen from outdoors, and +Z faces outdoors.

/** Local X and Z of a wall frame, from its first corner to its second, as map X and Z. */
export function mapper(a: Vec2, b: Vec2) {
  const yaw = yawOf(a, b)
  return (x: number, z: number): Vec2 => [
    a[0] + x * Math.cos(yaw) + z * Math.sin(yaw),
    a[1] - x * Math.sin(yaw) + z * Math.cos(yaw),
  ]
}

/** A roof plane that faces the sky whichever way its corners run, or the ground. */
export function plane(k: Kit, ring: P3[], finish: string, down = false) {
  const area = ring.reduce((sum, [x, , z], i) => {
    const [u, , v] = ring[(i + 1) % ring.length]
    return sum + z * u - x * v
  }, 0)
  sheet(k, area > 0 === down ? [...ring].reverse() : ring, finish)
}

/** A roof plane with its underside, for eaves and verges seen from below. */
export function slope(k: Kit, ring: P3[], finish: string, under: string) {
  plane(k, ring, finish)
  plane(
    k,
    ring.map(([x, y, z]) => [x, y - 0.07, z]),
    under,
    true
  )
}

/**
 * Rolls of a pantiled plane. Its first edge is level, and they climb at right
 * angles to it. Without a number of sides only the faces above the tiles and
 * the lower end are drawn.
 */
export function rolls(k: Kit, ring: P3[], finish: string, gap = 0.32, sides?: number) {
  const [a, b] = ring,
    w = Math.hypot(b[0] - a[0], b[2] - a[2])
  const e = [(b[0] - a[0]) / w, (b[2] - a[2]) / w]
  // Distance along the level edge, away from it, and up.
  const flat = ring.map(([x, y, z]): P3 => {
    const u = x - a[0],
      v = z - a[2]
    return [u * e[0] + v * e[1], v * e[0] - u * e[1], y - a[1]]
  })
  const far = flat.reduce((p, q) => (Math.abs(q[1]) > Math.abs(p[1]) ? q : p))
  const rise = far[2] / far[1],
    from = Math.min(...flat.map((p) => p[0])),
    n = Math.floor((Math.max(...flat.map((p) => p[0])) - from) / gap)
  for (let i = 0; i < n; i++) {
    const t = from + (i + 0.5) * gap
    const cuts = flat.flatMap((p, j) => {
      const q = flat[(j + 1) % flat.length]
      return p[0] < t === q[0] < t ? [] : [p[1] + ((q[1] - p[1]) * (t - p[0])) / (q[0] - p[0])]
    })
    if (cuts.length < 2) continue
    const at = (v: number): P3 => [a[0] + t * e[0] - v * e[1], a[1] + v * rise, a[2] + t * e[1] + v * e[0]]
    const ends = [at(Math.min(...cuts)), at(Math.max(...cuts))]
    if (sides) {
      k.rod(...ends[0], ...ends[1], 0.045, finish, sides)
      continue
    }
    const [p, q] = ends.sort((l, r) => l[1] - r[1]),
      run = Math.hypot(q[0] - p[0], q[2] - p[2]),
      long = Math.hypot(run, q[1] - p[1])
    // Out of the roof, and across the roll to the right of the climb.
    const x = (q[0] - p[0]) / run,
      z = (q[2] - p[2]) / run,
      tilt = (q[1] - p[1]) / long,
      out: P3 = [-x * tilt, run / long, -z * tilt]
    const edge = ([u, v, w]: P3, s: number, h: number): P3 => [
      u - s * z + h * out[0],
      v + h * out[1],
      w + s * x + h * out[2],
    ]
    const profile = [
      [-0.045, 0],
      [-0.024, 0.038],
      [0.024, 0.038],
      [0.045, 0],
    ]
    const foot = profile.map(([s, h]) => edge(p, s, h)),
      head = profile.map(([s, h]) => edge(q, s, h))
    for (let j = 0; j < 3; j++) {
      k.tri(foot[j], foot[j + 1], head[j + 1], finish)
      k.tri(foot[j], head[j + 1], head[j], finish)
    }
    k.tri(foot[3], foot[2], foot[1], finish)
    k.tri(foot[3], foot[1], foot[0], finish)
  }
}

/** Squared timber between two points. */
export function beam(k: Kit, p: P3, q: P3, h: number, d: number, finish: string) {
  const run = Math.hypot(q[0] - p[0], q[2] - p[2]),
    rise = q[1] - p[1]
  const mid = p.map((v, i) => (v + q[i]) / 2)
  k.at(mid[0], mid[1], mid[2], Math.atan2(p[2] - q[2], q[0] - p[0]), () =>
    k.box(0, 0, 0, Math.hypot(run, rise), h, d, finish, 0, 0, Math.atan2(rise, run))
  )
}

/** An upright convex outline, anticlockwise from +Z, carried from z0 forward to z1. */
export function prism(k: Kit, ring: Vec2[], z0: number, z1: number, finish: string) {
  sheet(
    k,
    ring.map(([x, y]) => [x, y, z1]),
    finish
  )
  sheet(k, ring.map(([x, y]): P3 => [x, y, z0]).reverse(), finish)
  ring.forEach(([x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    sheet(
      k,
      [
        [x, y, z1],
        [x, y, z0],
        [u, v, z0],
        [u, v, z1],
      ],
      finish
    )
  })
}

/** Upright timbers cut to a convex outline on the current wall. */
export function studs(k: Kit, ring: Vec2[], finish: string, gap = 0.42) {
  const xs = ring.map(([x]) => x),
    from = Math.min(...xs) + 0.08,
    run = Math.max(...xs) - 0.08 - from,
    n = Math.round(run / gap)
  for (let i = 0; i <= n; i++) {
    const t = from + (i / n) * run
    const cuts = ring.flatMap(([x, y], j) => {
      const [u, v] = ring[(j + 1) % ring.length]
      return x < t === u < t ? [] : [y + ((v - y) * (t - x)) / (u - x)]
    })
    const low = Math.min(...cuts),
      high = Math.max(...cuts)
    if (high - low > 0.15) k.box(t, (low + high) / 2, 0.02, 0.13, high - low, 0.05, finish)
  }
}

export type Plan = [x0: number, x1: number, z0: number, z1: number]
export type Side = 'front' | 'right' | 'back' | 'left'

/** One side of a rectangle as a wall frame, centred on that side. */
export function side(k: Kit, [x0, x1, z0, z1]: Plan, which: Side, paint: (w: number) => void) {
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2
  if (which === 'front') k.at(x, 0, z1, 0, () => paint(x1 - x0))
  if (which === 'back') k.at(x, 0, z0, Math.PI, () => paint(x1 - x0))
  if (which === 'right') k.at(x1, 0, z, Math.PI / 2, () => paint(z1 - z0))
  if (which === 'left') k.at(x0, 0, z, -Math.PI / 2, () => paint(z1 - z0))
}

/** The walls of one wing. A missing side is hidden by its neighbour. */
export function wing(
  k: Kit,
  plan: Plan,
  h: number,
  finish: string,
  sides: Partial<Record<Side, (w: number) => void>>,
  foot = -0.9
) {
  for (const [which, paint] of Object.entries(sides) as [Side, (w: number) => void][])
    side(k, plan, which, (w) => {
      k.box(0, (h + foot) / 2, -0.1, w + 0.02, h - foot, 0.2, finish)
      paint(w)
    })
}

/** A pitched roof on a rectangle. Hips are left then right, or front then back along Z. */
export function roofed(
  k: Kit,
  [x0, x1, z0, z1]: Plan,
  axis: 'x' | 'z',
  roof: Omit<Parameters<typeof pitched>[1], 'w' | 'd'>
) {
  const w = (x1 - x0) / 2,
    d = (z1 - z0) / 2
  k.at((x0 + x1) / 2, 0, (z0 + z1) / 2, axis === 'x' ? 0 : Math.PI / 2, () =>
    pitched(k, axis === 'x' ? { ...roof, w, d } : { ...roof, w: d, d: w })
  )
}
