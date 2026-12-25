import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { absolute, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Kerbs, bands and paint along free lines, for a road whose edges do not run
// parallel to the mapped ways. All distances are metres.
export const road = -0.01,
  patch = -0.005,
  paint = 0.0005,
  kerbTop = 0.052
const concrete = 'pavement:#c9c3b6'

export const pairs = (flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i): Vec2 => [flat[i * 2], flat[i * 2 + 1]])
/** A line of X, Z and corner radius. A radius of 0 keeps the corner sharp. */
export function bend(flat: number[], closed = false) {
  const points = Array.from({ length: flat.length / 3 }, (_, i) => flat.slice(i * 3, i * 3 + 3)),
    n = points.length
  return points.flatMap(([x, z, r], i): Vec2[] => {
    if (!r || (!closed && (!i || i === n - 1))) return [[x, z]]
    const unit = ([u, v]: number[]) => {
      const d = Math.hypot(u - x, v - z)
      return { x: (u - x) / d, z: (v - z) / d, d }
    }
    // A curve may use up a whole end segment, but only half of a shared one.
    const a = unit(points[(i + n - 1) % n]),
      b = unit(points[(i + 1) % n])
    a.d *= !closed && i === 1 ? 0.95 : 0.48
    b.d *= !closed && i === n - 2 ? 0.95 : 0.48
    const angle = Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.z * b.z)))
    const t = Math.min(r / Math.tan(angle / 2), a.d, b.d)
    const turn = Math.PI - angle,
      radius = t * Math.tan(angle / 2),
      reach = radius / Math.sin(angle / 2) / Math.hypot(a.x + b.x, a.z + b.z)
    const steps = Math.max(2, Math.ceil(turn / 0.35))
    const cx = (a.x + b.x) * reach,
      cz = (a.z + b.z) * reach
    return Array.from({ length: steps + 1 }, (_, j) => {
      const u = Math.sin((1 - j / steps) * turn) / Math.sin(turn),
        v = Math.sin((j / steps) * turn) / Math.sin(turn)
      return [
        x + cx + (a.x * t - cx) * u + (b.x * t - cx) * v,
        z + cz + (a.z * t - cz) * u + (b.z * t - cz) * v,
      ]
    })
  })
}

export const seg = (x: number, z: number, X: number, Z: number): Vec2[] => [
  [x, z],
  [X, Z],
]

/** Offsets to the right of a line, sharing a mitre at each bend. */
export function beside(line: Vec2[], closed = false) {
  const n = line.length
  const normals = line.map((p, i): Vec2 => {
    const a = i || closed ? line[(i + n - 1) % n] : undefined,
      b = i < n - 1 || closed ? line[(i + 1) % n] : undefined
    const side = (q: Vec2, r: Vec2): Vec2 => {
      const d = length(q, r)
      return [(q[1] - r[1]) / d, (r[0] - q[0]) / d]
    }
    const u = a ? side(a, p) : side(p, b!),
      v = b ? side(p, b) : u
    const scale = 1 / Math.max(0.6, 1 + u[0] * v[0] + u[1] * v[1])
    return [(u[0] + v[0]) * scale, (u[1] + v[1]) * scale]
  })
  return (i: number, r: number): Vec2 => [
    line[i % n][0] + normals[i % n][0] * r,
    line[i % n][1] + normals[i % n][1] * r,
  ]
}

/** Leafy shoots over both cut ends of a thicket from ruralParts.ts, whose core narrows there. */
export function hedgeEnds(k: Kit, line: Vec2[], depth: number, height: number, size = 0.7) {
  const rand = rng(Math.round(line[0][0] * 53 + line[0][1] * 31 + 900000)),
    tip = Math.min(0.5, depth * 0.3)
  absolute(k, () => {
    for (const [a, b] of [
      [line[0], line[1]],
      [line[line.length - 1], line[line.length - 2]],
    ]) {
      const d = length(a, b)
      const u: Vec2 = [(a[0] - b[0]) / d, (a[1] - b[1]) / d]
      for (let i = Math.round(depth * height * 13); i > 0; i--) {
        // Root each shoot on the end face, or on the shoulders that slope back from it.
        const s = rand(2) - 1,
          v = rand(),
          out = tip * Math.min(1, (1 - Math.abs(s)) / 0.45, (1 - v) / 0.3),
          side = s * depth * 0.46,
          reach = size * (0.65 + rand(0.6)),
          run = (0.3 + rand(0.35)) * reach
        const x = a[0] + u[0] * out - u[1] * side,
          z = a[1] + u[1] * out + u[0] * side,
          y = terrainHeight(x, z) + height * v * 0.94 - reach * 0.15
        const tint = 'xuLeaves:' + ['#c3d0a4', '#a5ba8a', '#d0d69c'][i % 3]
        const at = (across: number, t: number): [number, number, number] => [
          x + (u[0] * run - u[1] * s * 0.3 * reach) * t - u[1] * across * 0.19 * reach,
          y + (0.5 + 0.4 * v) * reach * t,
          z + (u[1] * run + u[0] * s * 0.3 * reach) * t + u[0] * across * 0.19 * reach,
        ]
        k.tri(at(-1, 0), at(1, 0), at(1, 1), tint, [
          [0.13, 0.05],
          [0.875, 0.05],
          [0.875, 0.98],
        ])
        k.tri(at(-1, 0), at(1, 1), at(-1, 1), tint, [
          [0.13, 0.05],
          [0.875, 0.98],
          [0.13, 0.98],
        ])
      }
    }
  })
}

export const stationsOf = (line: Vec2[]) => {
  const stations = [0]
  for (let i = 1; i < line.length; i++) stations.push(stations[i - 1] + length(line[i - 1], line[i]))
  return stations
}
/** Distance along a line to the place nearest a point. */
export function project(line: Vec2[], [x, z]: Vec2) {
  const stations = stationsOf(line)
  let best = Infinity,
    at = 0
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = length(a, b)
    const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / d ** 2))
    const gap = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z)
    if (gap < best) {
      best = gap
      at = stations[i] + t * d
    }
  })
  return at
}
/**
 * The part of a line between two distances, with extra vertices where asked.
 * Vertices closer than the gap are dropped, since a wide band would fold there.
 */
export function part(line: Vec2[], from = 0, to = Infinity, extra: number[] = [], gap = 0.02) {
  const stations = stationsOf(line),
    end = Math.min(to, stations.at(-1)!)
  const at = (s: number): Vec2 => {
    const i = Math.max(
      1,
      stations.findIndex((v) => v >= s - 1e-6)
    )
    const t = (s - stations[i - 1]) / (stations[i] - stations[i - 1])
    const [a, b] = [line[i - 1], line[i]]
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  const own = stations.filter((s) => s > from + gap && s < end - gap)
  const added = extra.filter((s) => s > from + gap && s < end - gap && own.every((v) => Math.abs(v - s) > gap))
  return [from, ...[...own, ...added].sort((a, b) => a - b), end].map(at)
}
export const between = (line: Vec2[], a: Vec2, b: Vec2) =>
  part(line, project(line, a), project(line, b), [], 0.4)

type Level = number | number[]
/** A band between two offsets, right of the line when positive. */
export function strip(
  k: Kit,
  line: Vec2[],
  l: number,
  r: number,
  y: Level,
  Y: Level,
  finish: string,
  closed = false
) {
  const at = beside(line, closed)
  const h = (v: Level, i: number) => (typeof v === 'number' ? v : v[i % line.length])
  for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
    const [a, b, c, d] = [at(i, l), at(i, r), at(i + 1, r), at(i + 1, l)]
    const p: [number, number, number] = [a[0], h(y, i), a[1]],
      q: [number, number, number] = [c[0], h(Y, i + 1), c[1]]
    k.tri(p, [b[0], h(Y, i), b[1]], q, finish)
    k.tri(p, q, [d[0], h(y, i + 1), d[1]], finish)
  }
}
/** Painted line. Dashes keep one pitch along the whole line. */
export function stripe(k: Kit, line: Vec2[], offset: number, width: number, finish: string, on = 0, gap = 0) {
  if (!on) return strip(k, line, offset - width / 2, offset + width / 2, paint, paint, finish)
  const end = stationsOf(line).at(-1)!
  for (let s = gap / 2; s + on * 0.5 < end; s += on + gap)
    strip(k, part(line, s, s + on), offset - width / 2, offset + width / 2, paint, paint, finish)
}

export type Edge = { line: Vec2[]; lift: number[] }
/** Drop a kerb over 3.2 m where a crossing meets it. */
export function dropped(line: Vec2[], spots: Vec2[] = [], half = 1.6): Edge {
  const drops = spots.map((p) => project(line, p))
  const full = part(
    line,
    0,
    Infinity,
    drops.flatMap((s) => [s - half - 0.9, s - half, s + half, s + half + 0.9]),
    0.4
  )
  const stations = stationsOf(full)
  return {
    line: full,
    lift: stations.map((s) => Math.min(1, ...drops.map((d) => Math.max(0, Math.abs(s - d) - half) / 0.9))),
  }
}
/** Concrete kerb. The verge or island is on the right for a positive side. */
export function kerb(k: Kit, { line, lift }: Edge, side: 1 | -1, closed = false) {
  const y = lift.map((t) => 0.004 + t * (kerbTop - 0.004))
  const inner = 0.14 * side
  if (side > 0) strip(k, line, 0, inner, y, y, concrete, closed)
  else strip(k, line, inner, 0, y, y, concrete, closed)
  for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
    const j = (i + 1) % line.length,
      a = line[i],
      b = line[j]
    k.groundWall(
      [a[0], y[i], a[1]],
      [a[0], -0.03, a[1]],
      [b[0], -0.03, b[1]],
      [b[0], y[j], b[1]],
      'pavement:#968f83'
    )
  }
  // The wet dark channel at the foot of the kerb.
  if (side > 0) strip(k, line, -0.2, 0, patch, patch, 'asphalt:#7f7d78', closed)
  else strip(k, line, 0, 0.2, patch, patch, 'asphalt:#7f7d78', closed)
}
export function lip(k: Kit, { line, lift }: Edge, side: 1 | -1, out: number, back: number, finish: string) {
  const y = lift.map((t) => 0.002 + t * (kerbTop - 0.004))
  if (side > 0) strip(k, line, 0.14, out, y, back, finish)
  else strip(k, line, -out, -0.14, back, y, finish)
}

/** Blister paving, 40 cm slabs along a kerb. */
export function blisters(k: Kit, a: Vec2, b: Vec2, depth: number, tint = 'tactile:#c9826e') {
  const d = length(a, b)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    const [near, far] = [Math.min(0, depth), Math.max(0, depth)]
    const p: [number, number, number][] = [
      [-d / 2, 0.012, near],
      [-d / 2, 0.012, far],
      [d / 2, 0.012, far],
      [d / 2, 0.012, near],
    ]
    const uv = p.map(([x, , z]): Vec2 => [x / 0.4, z / 0.4])
    k.tri(p[0], p[1], p[2], tint, [uv[0], uv[1], uv[2]])
    k.tri(p[0], p[2], p[3], tint, [uv[0], uv[2], uv[3]])
  })
}

/** Blister paving behind a dropped kerb, on the right of the line for a positive depth. */
export function landing(k: Kit, line: Vec2[], spot: Vec2, depth: number, tint?: string) {
  const s = project(line, spot),
    edge = part(line, s - 1.4, s + 1.4)
  const at = beside(edge),
    r = Math.sign(depth) * 0.16
  blisters(k, at(0, r), at(edge.length - 1, r), depth, tint)
}
