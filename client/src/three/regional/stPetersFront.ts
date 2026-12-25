import type { Vec2 } from '../../geo'
import { absolute, terrain, type Kit } from '../kit'
import { length } from '../streetPlan'
import type { P3 } from './placeParts'

// Walls with real openings, sashes and ironwork for St Peter's Terrace and the
// buildings around it. Each piece has only the faces that can be seen. Points are
// in the frame of the wall: +X to the right and +Z outdoors. Sizes are metres.
export const paint = '#f1eee6',
  iron = 'metal:#23262a'

/** Upright face towards +Z. */
export function face(k: Kit, x: number, X: number, y: number, Y: number, z: number, finish: string) {
  k.tri([x, y, z], [X, y, z], [X, Y, z], finish)
  k.tri([x, y, z], [X, Y, z], [x, Y, z], finish)
}

/** Upright face across the wall, from one depth to another, towards +X or -X. */
export function cheek(
  k: Kit,
  x: number,
  y: number,
  Y: number,
  z: number,
  Z: number,
  to: number,
  finish: string
) {
  const [a, b] = to > 0 ? [Z, z] : [z, Z]
  const uv: Vec2[] = [
    [a, y],
    [b, y],
    [b, Y],
    [a, Y],
  ]
  k.tri([x, y, a], [x, y, b], [x, Y, b], finish, [uv[0], uv[1], uv[2]])
  k.tri([x, y, a], [x, Y, b], [x, Y, a], finish, [uv[0], uv[2], uv[3]])
}

/** Level face between two depths, upwards or downwards. */
export function ledge(k: Kit, x: number, X: number, z: number, Z: number, y: number, finish: string, to = 1) {
  const [a, b] = to > 0 ? [Z, z] : [z, Z]
  k.tri([x, y, a], [X, y, a], [X, y, b], finish)
  k.tri([x, y, a], [X, y, b], [x, y, b], finish)
}

/** A thin stroke on the wall between two points. */
export function stroke(k: Kit, [x, y]: Vec2, [X, Y]: Vec2, w: number, z: number, finish: string) {
  const d = Math.hypot(X - x, Y - y),
    [u, v] = [((y - Y) / d) * (w / 2), ((X - x) / d) * (w / 2)]
  k.tri([x - u, y - v, z], [X - u, Y - v, z], [X + u, Y + v, z], finish)
  k.tri([x - u, y - v, z], [X + u, Y + v, z], [x + u, y + v, z], finish)
}

/** An opening by its middle, its sill, its size, and the rise of an arched head. */
export type Opening = { x: number; y: number; w: number; h: number; rise?: number }

/** Points round the head of an opening from left to right. */
export function arch({ x, y, w, h, rise = 0 }: Opening, steps = rise > w / 3 ? 10 : 4): Vec2[] {
  const top = y + h
  if (!rise)
    return [
      [x - w / 2, top],
      [x + w / 2, top],
    ]
  const r = ((w * w) / 4 + rise * rise) / (2 * rise)
  return Array.from({ length: steps + 1 }, (_, i) => {
    const u = (i / steps - 0.5) * w
    return [x + u, top - r + Math.sqrt(Math.max(0, r * r - u * u))]
  })
}

/** A flat wall with its openings cut through and lined to a depth. Openings must not overlap along X. */
export function pierced(
  k: Kit,
  x: number,
  X: number,
  y: number,
  Y: number,
  openings: Opening[],
  finish: string,
  { depth = 0.14, lining = finish, sill = '#d9d2bf' } = {}
) {
  let from = x
  for (const o of [...openings].sort((a, b) => a.x - b.x)) {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2],
      top = o.y + o.h
    if (l > from + 1e-3) face(k, from, l, y, Y, 0, finish)
    if (o.y > y) face(k, l, r, y, o.y, 0, finish)
    if (top < Y) face(k, l, r, top, Y, 0, finish)
    const head = arch(o),
      spring = head[0][1]
    cheek(k, l, o.y, spring, -depth, 0, 1, lining)
    cheek(k, r, o.y, spring, -depth, 0, -1, lining)
    ledge(k, l, r, -depth, 0, o.y, sill)
    head.slice(1).forEach(([u, v], i) => {
      const [s, t] = head[i]
      k.tri([s, t, -depth], [u, v, -depth], [u, v, 0], lining)
      k.tri([s, t, -depth], [u, v, 0], [s, t, 0], lining)
      // The wall between the curve and the level top of the cut
      if (t < top - 1e-3) k.tri([s, t, 0], [u, v, 0], [s, top, 0], finish)
      if (v < top - 1e-3) k.tri([u, v, 0], [u, top, 0], [s, top, 0], finish)
    })
    from = r
  }
  if (from < X - 1e-3) face(k, from, X, y, Y, 0, finish)
}

type Sash = { columns?: number; rows?: number; tint?: string; blind?: number; curtain?: string }
/** Sliding sash in an opening, with its glass at the given depth. Rows are panes over the whole height. */
export function sashes(
  k: Kit,
  { x, y, w, h }: Opening,
  depth: number,
  { columns = 3, rows = 4, tint = paint, blind = 0, curtain = '#d9d4c6' }: Sash = {}
) {
  const [l, r] = [x - w / 2, x + w / 2],
    top = y + h,
    mid = y + h / 2,
    z = -depth + 0.045,
    f = 0.062
  face(k, l, r, mid, top, -depth + 0.01, 'glass:#39444f')
  face(k, l, r, y, mid, -depth + 0.004, 'glass:#2f3842')
  if (blind) face(k, l + f, r - f, top - blind * h, top, -depth + 0.02, curtain)
  face(k, l, l + f, y, top, z, tint)
  face(k, r - f, r, y, top, z, tint)
  face(k, l, r, y, y + 0.085, z + 0.004, tint)
  face(k, l, r, top - f, top, z + 0.004, tint)
  face(k, l, r, mid - 0.028, mid + 0.028, z + 0.008, tint)
  ledge(k, l, r, -depth, z + 0.008, mid + 0.028, tint)
  for (let i = 1; i < columns; i++) {
    const u = l + (i / columns) * w
    face(k, u - 0.013, u + 0.013, y, top, z - 0.012, tint)
  }
  for (let i = 1; i < rows; i++) {
    const v = y + (i / rows) * h
    if (Math.abs(v - mid) > 0.05) face(k, l, r, v - 0.013, v + 0.013, z - 0.01, tint)
  }
}

/** Raised frame round an opening, with its outer edges. */
export function casing(k: Kit, { x, y, w, h }: Opening, wide: number, out: number, finish: string, foot = 0) {
  const [l, r, top] = [x - w / 2, x + w / 2, y + h]
  for (const [a, b] of [
    [l - wide, l],
    [r, r + wide],
  ])
    face(k, a, b, y - foot, top + wide, out, finish)
  face(k, l, r, top, top + wide, out, finish)
  cheek(k, l - wide, y - foot, top + wide, 0, out, -1, finish)
  cheek(k, r + wide, y - foot, top + wide, 0, out, 1, finish)
  cheek(k, l, y, top, 0, out, 1, finish)
  cheek(k, r, y, top, 0, out, -1, finish)
  ledge(k, l - wide, r + wide, 0, out, top + wide, finish)
}

/** Slim bar between two points of the same X, with two faces that show from the front and both sides. */
export function bar(k: Kit, [x, y, z]: P3, [, Y, Z]: P3, r = 0.012, finish = iron) {
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-r, 0] : [0, r],
      [p, q] = s < 0 ? [0, r] : [r, 0]
    k.tri([x + a, y, z + p], [x + b, y, z + q], [x + b, Y, Z + q], finish)
    k.tri([x + a, y, z + p], [x + b, Y, Z + q], [x + a, Y, Z + p], finish)
  }
}

/** Railing round three sides of a balcony: half width, floor, depth and height. A bellied one swells at its foot. */
export function balcony(k: Kit, half: number, y: number, out: number, high: number, belly = 0, back = 0.02) {
  const n = Math.round((2 * half) / 0.16),
    knee = y + 0.3 * high
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * 2 * half
    if (belly) {
      bar(k, [x, y, out - 0.05], [x, knee, out + belly])
      bar(k, [x, knee, out + belly], [x, y + high, out])
    } else bar(k, [x, y, out], [x, y + high, out])
    // Cast ornament half way up every bar
    k.tri(
      [x - 0.03, y + 0.6 * high, out + 0.035],
      [x, y + 0.5 * high, out + 0.035],
      [x, y + 0.7 * high, out + 0.035],
      iron
    )
    k.tri(
      [x, y + 0.5 * high, out + 0.035],
      [x + 0.03, y + 0.6 * high, out + 0.035],
      [x, y + 0.7 * high, out + 0.035],
      iron
    )
  }
  k.box(0, y + high, out, 2 * half + 0.05, 0.035, 0.045, iron)
  k.box(0, y + 0.04, out - (belly ? 0.04 : 0), 2 * half, 0.025, 0.03, iron)
  const m = Math.max(1, Math.round((out - back) / 0.16))
  for (const s of [-1, 1])
    k.at(s * half, 0, 0, (s * Math.PI) / 2, () => {
      // Out along the side: X runs back to the wall on the left and forward on the right.
      const at = (d: number) => -s * d
      for (let i = 0; i < m; i++) bar(k, [at(back + ((out - back) * i) / m), y, 0], [0, y + high, 0])
      for (const v of [0.04, high]) k.box(at((out + back) / 2), y + v, 0, out - back, 0.03, 0.035, iron)
    })
}

/** Point of a line of the map at a distance from its start, with its direction. */
function follow(line: Vec2[], from: number) {
  let left = from
  for (let i = 1; ; i++) {
    const [a, b] = [line[i - 1], line[i]],
      d = length(a, b)
    if (left > d + 1e-6 && i < line.length - 1) {
      left -= d
      continue
    }
    const [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    return { x: a[0] + u * left, z: a[1] + v * left, u, v }
  }
}

/**
 * Iron railings with spear heads along a line of the map, from the height of their kerb
 * or wall to their points. The bars are triangular, so that they show alike from everywhere.
 */
export function* spearRailing(
  k: Kit,
  line: Vec2[],
  foot: number,
  top: number,
  { gap = 0.155, bay = 2.8, post = 0.05 } = {}
) {
  const total = line.slice(1).reduce((sum, b, i) => sum + length(line[i], b), 0),
    n = Math.max(1, Math.round(total / gap)),
    every = Math.max(4, Math.round(bay / (total / n)))
  const spots = Array.from({ length: n + 1 }, (_, i) => {
    const p = follow(line, (i * total) / n)
    return { ...p, y: k.ground(p.x, p.z) }
  })
  const rail = (a: (typeof spots)[0], b: (typeof spots)[0], y: number) => {
    // Top and both sides of a flat bar 4 cm high
    const [s, t] = [-a.v * 0.016, a.u * 0.016]
    const p = (q: typeof a, side: number, h: number): P3 => [q.x + side * s, q.y + h, q.z + side * t]
    for (const side of [-1, 1]) {
      const [l, r] = side > 0 ? [a, b] : [b, a]
      const [e, f, g, h] = [p(r, side, y - 0.04), p(l, side, y - 0.04), p(l, side, y), p(r, side, y)]
      const d = length([a.x, a.z], [b.x, b.z])
      k.tri(f, e, h, iron, [
        [0, 0],
        [d, 0],
        [d, 0.04],
      ])
      k.tri(f, h, g, iron, [
        [0, 0],
        [d, 0.04],
        [0, 0.04],
      ])
    }
    k.tri(p(a, -1, y), p(a, 1, y), p(b, 1, y), iron)
    k.tri(p(a, -1, y), p(b, 1, y), p(b, -1, y), iron)
  }
  for (let i = 0; i < n; i += every) {
    absolute(k, () => {
      const last = Math.min(n, i + every)
      for (const y of [foot + 0.12, top - 0.15]) rail(spots[i], spots[last], y)
      for (let j = i; j < last + (last === n ? 1 : 0); j++) {
        const { x, z, y, u, v } = spots[j],
          stout = j === i || j === n,
          r = stout ? post / 2 + 0.008 : 0.013,
          head = y + top + (stout ? 0.06 : 0)
        const ring = [0, 1, 2].map((c): Vec2 => {
          const turn = (c * 2 * Math.PI) / 3 + Math.atan2(v, u)
          return [x + r * Math.cos(turn), z + r * Math.sin(turn)]
        })
        ring.forEach((p, c) => {
          const q = ring[(c + 1) % 3]
          const uv: Vec2[] = [
            [0, 0],
            [0.03, 0],
            [0.03, top],
            [0, top],
          ]
          const [a, b] = [q, p]
          k.tri([a[0], y + foot, a[1]], [b[0], y + foot, b[1]], [b[0], head - 0.1, b[1]], iron, [
            uv[0],
            uv[1],
            uv[2],
          ])
          k.tri([a[0], y + foot, a[1]], [b[0], head - 0.1, b[1]], [a[0], head - 0.1, a[1]], iron, [
            uv[0],
            uv[2],
            uv[3],
          ])
        })
        // Flat spear head, seen from both sides
        const w = stout ? 0.042 : 0.03
        const l: P3 = [x - u * w, head - 0.075, z - v * w],
          m: P3 = [x + u * w, head - 0.075, z + v * w],
          tip: P3 = [x, head + 0.03, z],
          low: P3 = [x, head - 0.115, z]
        const uv: Vec2[] = [
          [0, 0],
          [0.06, 0],
          [0.03, 0.1],
        ]
        k.tri(l, m, tip, iron, uv)
        k.tri(m, l, tip, iron, uv)
        k.tri(m, l, low, iron, uv)
        k.tri(l, m, low, iron, uv)
      }
    })
    yield
  }
}

export type GlassHouse = {
  /** Half length along X and half depth along Z. */
  w: number
  d: number
  ridge: number
  /** Ends with a door: -1 for the left and 1 for the right. */
  door?: number
  /** Ends against another roof. */
  joined?: number[]
}
/** Timber glasshouse on a brick base, centred on the local origin, with its ridge along X. */
export function glassHouse(k: Kit, { w, d, ridge, door = 0, joined = [] }: GlassHouse) {
  const base = 0.6,
    eaves = 1.45,
    white = '#e9e8e1',
    glass = 'glass:#8d9f9c',
    brick = 'stock:#b3a68a',
    rise = ridge - eaves,
    slope = Math.hypot(d, rise)
  const n = Math.max(2, Math.round((2 * w) / 0.62))
  for (const s of [-1, 1])
    k.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
      face(k, -w, w, -0.3, base, d, brick)
      face(k, -w, w, base, eaves, d - 0.03, glass)
      k.box(0, base + 0.03, d - 0.02, 2 * w + 0.06, 0.07, 0.16, white)
      k.box(0, eaves, d, 2 * w + 0.1, 0.1, 0.12, white)
      const lean = (t: number, y = 0): [number, number] => [
        eaves + 0.05 + t * rise + (y * d) / slope,
        d * (1 - t) + 0.04 * (1 - t) + (y * rise) / slope,
      ]
      const [low, front] = lean(0),
        [high, back] = lean(1)
      k.tri([-w, low, front], [w, low, front], [w, high, back], glass)
      k.tri([-w, low, front], [w, high, back], [-w, high, back], glass)
      for (let i = 0; i <= n; i++) {
        const x = (i / n - 0.5) * 2 * w * 0.996
        face(k, x - 0.02, x + 0.02, base, eaves, d - 0.012, white)
        const [y, z] = lean(0, 0.025),
          [Y, Z] = lean(1, 0.025)
        k.tri([x - 0.018, y, z], [x + 0.018, y, z], [x + 0.018, Y, Z], white)
        k.tri([x - 0.018, y, z], [x + 0.018, Y, Z], [x - 0.018, Y, Z], white)
      }
    })
  k.box(0, ridge + 0.08, 0, 2 * w + 0.08, 0.1, 0.12, white)
  for (const s of [-1, 1]) {
    if (joined.includes(s)) continue
    k.at(s * w, 0, 0, (s * Math.PI) / 2, () => {
      const open = door === s ? 0.45 : 0
      for (const [a, b] of open
        ? [
            [-d, -open],
            [open, d],
          ]
        : [[-d, d]])
        face(k, a, b, -0.3, base, 0, brick)
      face(k, -d, d, base, eaves, -0.01, glass)
      k.tri([-d, eaves, -0.01], [d, eaves, -0.01], [0, ridge + 0.05, -0.01], glass)
      const m = Math.max(2, Math.round((2 * d) / 0.62))
      for (let i = 0; i <= m; i++) {
        const x = (i / m - 0.5) * 2 * d * 0.98
        face(k, x - 0.02, x + 0.02, base, eaves + rise * (1 - Math.abs(x) / d) + 0.03, 0.006, white)
      }
      if (!open) k.box(0, base + 0.03, 0, 2 * d + 0.06, 0.07, 0.1, white)
      k.box(0, eaves, 0.01, 2 * d, 0.07, 0.05, white)
      for (const t of [-1, 1])
        stroke(
          k,
          [t > 0 ? 0 : -d, t > 0 ? ridge : eaves],
          [t > 0 ? d : 0, t > 0 ? eaves : ridge],
          0.1,
          0.02,
          white
        )
      if (open) {
        k.box(0, 1, 0.02, 0.9, 2.05, 0.05, white)
        k.box(0, 1.4, 0.05, 0.7, 1.05, 0.012, glass)
        k.box(0.33, 0.95, 0.06, 0.04, 0.14, 0.03, iron)
      }
    })
  }
}

/** Level or sloping paving between four points, each with its height. Courses follow the first edge. */
export function sloping(k: Kit, corners: P3[], finish: string) {
  const [a, b] = corners,
    d = Math.hypot(b[0] - a[0], b[2] - a[2]),
    [u, v] = [(b[0] - a[0]) / d, (b[2] - a[2]) / d]
  const uv = corners.map(([x, , z]): Vec2 => [(x - a[0]) * u + (z - a[2]) * v, (x - a[0]) * v - (z - a[2]) * u])
  const up = (b[2] - a[2]) * (corners[2][0] - a[0]) - (b[0] - a[0]) * (corners[2][2] - a[2]) > 0
  terrain(k, () => {
    for (let i = 2; i < corners.length; i++) {
      const order = up ? [0, i - 1, i] : [0, i, i - 1]
      const [p, q, r] = order.map((n) => corners[n])
      k.tri(p, q, r, finish, order.map((n) => uv[n]) as [Vec2, Vec2, Vec2])
    }
  })
}
