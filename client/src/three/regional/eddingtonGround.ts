import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { nearest } from '../streetPlan'
import { raisedFootway } from './footways'
import { along } from './placeParts'
import { roadSection } from './roadSection'
import { beside, strip } from './ruralParts'

// Paving, kerbs, rails and lamps shared by Eddington Avenue and Five Acres.
export const tar = 'asphalt:#a3a29f',
  track = 'asphalt:#8a4c45',
  blocks = 'setts:#aec6de',
  concrete = 'portland:#c9c8c3',
  pale = 'portland:#bdbcb6',
  paint = 'marking:#e4e3da',
  yellow = 'marking:#d8b750',
  gravel = 'aggregate:#baa382',
  meadow = 'grass:#8fa857',
  dark = 'metal:#33383a'
/** The road lies 6 mm above the standard ribbons that end on its axis. */
export const roadLevel = -0.003,
  markLevel = 0.004

export type Section = ReturnType<typeof roadSection>
const axes = new Map<string, Vec2[]>()
export function axis(id: string) {
  let line = axes.get(id)
  if (!line) axes.set(id, (line = region.roads.find((f) => f.id === id)!.points))
  return line
}
/** A point s metres along a mapped way and r to its right. Local +Z then faces right. */
export const on = (id: string, s: number, r = 0) => beside(axis(id), s, r)
export const spot = (id: string, s: number, r = 0): Vec2 => {
  const { x, z } = on(id, s, r)
  return [x, z]
}

type P3 = [number, number, number]
/** A ground triangle that faces up, whichever way round its corners run. */
export function face(k: Kit, a: P3, b: P3, c: P3, finish: string, uv?: Vec2[]) {
  if ((b[2] - a[2]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[2] - a[2])) k.tri(a, b, c, finish, uv)
  else k.tri(a, c, b, finish, uv && [uv[0], uv[2], uv[1]])
}

/** Paint between two distances along a whole way, clipped to one segment. */
export function span(
  k: Kit,
  f: Feature,
  i: number,
  s: Section,
  [from, to]: Vec2,
  [left, right]: Vec2,
  finish: string,
  y: number
) {
  const start = f.points
    .slice(1, i + 1)
    .reduce((sum, p, j) => sum + Math.hypot(p[0] - f.points[j][0], p[1] - f.points[j][1]), 0)
  const a = Math.max(0, from - start) / s.d,
    b = Math.min(s.d, to - start) / s.d
  if (b - a > 1e-4) strip(k, s, left, right, finish, y, a, b)
}

/** Part of a mapped way between two offsets to the right of its axis. No finish leaves a gap. */
export type Course = [id: string, left: number, right: number, finish: string]
type Lane = { ring: Vec2[]; finish: string }
/** The outlines of these courses, one for each segment. */
export const lanes = (courses: Course[]): Lane[] =>
  courses.flatMap(([id, left, right, finish]) => {
    const f = region.roads.find((road) => road.id === id)!
    return f.points.slice(1).map((_, i) => {
      const { point } = roadSection(f, i)
      const ring = [point(0, left, 0), point(1, left, 0), point(1, right, 0), point(0, right, 0)]
      return { ring: ring.map(([x, , z]): Vec2 => [x, z]), finish }
    })
  })

const area = (part: P3[]) =>
  Math.abs(
    part.reduce((sum, p, i) => {
      const q = part[(i + 1) % part.length]
      return sum + p[0] * q[2] - q[0] * p[2]
    }, 0)
  ) / 2
/** Cut a convex face along the outline of a lane, keeping its slope. */
function cut(part: P3[], ring: Vec2[]) {
  const outside: P3[][] = []
  let inside = part
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      left: P3[] = [],
      right: P3[] = []
    const side = (p: P3) => (b[0] - a[0]) * (p[2] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    inside.forEach((p, j) => {
      const q = inside[(j + 1) % inside.length],
        s = side(p),
        t = side(q)
      if (s <= 0) left.push(p)
      if (s >= 0) right.push(p)
      if (s * t >= 0) return
      const u = s / (s - t)
      const m: P3 = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]
      left.push(m)
      right.push(m)
    })
    if (area(left) > 1e-3) outside.push(left)
    inside = right
  })
  return area(inside) > 1e-3 ? { outside, inside } : { outside: [part], inside: [] }
}

/**
 * Kerb and grass verge in the place of a raised footway. They keep the height
 * of the walking surface there. Paths that cross them are cut out and paved at
 * that height. Drops beside `clear` are left to their own paving.
 */
export function grassVerge(
  k: Kit,
  f: Feature,
  i: number,
  side: number,
  s: Section,
  crossing: Lane[] = [],
  clear?: [Vec2, Vec2]
) {
  const dropped = (...points: P3[]) =>
    !!clear && points.every(([x, y, z]) => y < -0.036 && nearest(x, z, ...clear) < 64)
  const lay = (part: P3[], finish: string) => {
    for (let j = 2; j < part.length; j++) {
      const corners: [P3, P3, P3] = [part[0], part[j - 1], part[j]]
      if (area(corners) > 1e-5) face(k, ...corners, finish)
    }
  }
  const spread = (corners: P3[], finish: string) => {
    let parts = [corners]
    for (const lane of crossing) {
      // Paths stop at the kerb. Another carriageway also cuts the kerb away.
      if (lane.finish && finish !== meadow) continue
      parts = parts.flatMap((part) => {
        const { outside, inside } = cut(part, lane.ring)
        if (lane.finish) lay(inside, lane.finish)
        return outside
      })
    }
    for (const part of parts) lay(part, finish)
  }
  raisedFootway(f, i, side, s, {
    tri(a, b, c, finish) {
      if (dropped(a, b, c)) return
      if (!finish.startsWith('pavement')) return spread([a, b, c], concrete)
      // Low grass passes under the dropped pavements of the side roads.
      spread(
        [a, b, c].map(([x, y, z]): P3 => [x, y < -0.036 ? y - 0.004 : y, z]),
        meadow
      )
    },
    groundWall(a, b, c, d, finish) {
      if (dropped(a, d)) return
      if (finish === 'stone:#807a6f') return k.groundWall(a, b, c, d, 'stone:#a5a196')
      // Behind the verge a short bank falls to the field. Its top runs from A to D.
      const x = d[0] - a[0],
        z = d[2] - a[2],
        out = (side * 0.6) / Math.hypot(x, z)
      const toe = ([u, , v]: P3): P3 => [u - z * out, -0.052, v + x * out]
      spread([a, toe(a), toe(d)], meadow)
      spread([a, toe(d), d], meadow)
    },
  })
}

/**
 * Take paths across the raised footway of a road, on ramps at both edges. A
 * path that only joins the footway needs just the ramp behind it.
 */
export function overFootway(k: Kit, id: string, side: number, courses: Course[], joins = false) {
  const f = region.roads.find((road) => road.id === id)!,
    paths = lanes(courses)
  const lay = (...corners: P3[]) => {
    for (const { ring, finish } of paths) {
      const { inside } = cut(corners, ring)
      for (let j = 2; j < inside.length; j++) {
        const part: [P3, P3, P3] = [inside[0], inside[j - 1], inside[j]]
        if (area(part) > 1e-5) face(k, ...part, finish)
      }
    }
  }
  const lift = ([x, y, z]: P3): P3 => [x, y + 0.005, z]
  /** A point further along the line from p to q. */
  const beyond = (p: P3, q: P3, run: number, y: number): P3 => {
    const t = run / Math.hypot(q[0] - p[0], q[2] - p[2])
    return [q[0] + (q[0] - p[0]) * t, y, q[2] + (q[2] - p[2]) * t]
  }
  terrain(k, () =>
    f.points.slice(1).forEach((_, i) =>
      raisedFootway(f, i, side, roadSection(f, i), undefined, (a, b, c, d) => {
        lay(lift(b), beyond(a, b, 0.8, -0.012), beyond(d, c, 0.8, -0.012), lift(c))
        if (joins) return
        lay(lift(a), lift(b), lift(c), lift(d))
        lay(lift(a), lift(d), beyond(c, d, 0.45, 0.002), beyond(b, a, 0.45, 0.002))
      })
    )
  )
}

/** A pale flush edge beside a surface, 10 cm wide. */
export function edging(k: Kit, s: Section, r: number, y = -0.013, t = 0, u = 1) {
  strip(k, s, r - 0.05, r + 0.05, pale, y, t, u)
}

/** Edges of a short path, left out where it runs into other paving. */
export function trimmedEdging(k: Kit, s: Section, half: number, others: [id: string, half: number][]) {
  const n = Math.max(1, Math.round(s.d / 0.5))
  for (const r of [-half, half]) {
    let from = -1
    for (let i = 0; i <= n; i++) {
      const [x, , z] = s.point((i + 0.5) / n, r, 0)
      const open = i < n && clearOf(others, x, z)
      if (open && from < 0) from = i
      if (open || from < 0) continue
      edging(k, s, r, -0.013, from / n, i / n)
      from = -1
    }
  }
}

/** Whether a point is clear of the paving of all these ways, given their half widths. */
export const clearOf = (ways: [id: string, half: number][], x: number, z: number) =>
  ways.every(([id, half]) => {
    const line = axis(id)
    return line.slice(1).every((b, i) => nearest(x, z, line[i], b) > half * half)
  })

/** Position across a leafy branch, from -1 to 1, and up it, from 0 to 1. */
export type Spray = (across: number, up: number) => P3
/** One leafy branch as a flat card. */
export function spray(k: Kit, at: Spray, tint: string) {
  const finish = 'xuLeaves:' + tint
  // The image has empty margins at both sides of its branch.
  const [p, q] = [at(-1, 0), at(1, 1)]
  k.tri(p, at(1, 0), q, finish, [
    [0.13, 0.05],
    [0.875, 0.05],
    [0.875, 0.98],
  ])
  k.tri(p, q, at(-1, 1), finish, [
    [0.13, 0.05],
    [0.875, 0.98],
    [0.13, 0.98],
  ])
}

/**
 * A loose waist-high hedge of plants from about 2016. Upright sprays hide a
 * narrow core. The shared thicket has most of its leaves on one side, but this
 * hedge is seen from both.
 */
export function youngHedge(k: Kit, line: Vec2[], height = 1.15, depth = 0.8) {
  const rand = rng(Math.round(line[0][0] * 53 + line[0][1] * 31 + 900000))
  const tints = ['#c3d0a4', '#a5ba8a', '#b9c88f', '#93ad7f']
  const core = height * 0.66
  const card = (at: Spray) => spray(k, at, tints[Math.floor(rand(4))])
  let count = 0
  along(k, line, 1.6, (size, _, last) => {
    // The core stops short of both ends and gets lower there.
    const ends = [count ? 0 : -1, last ? 1 : 0].filter(Boolean),
      a = count ? 0 : 0.7,
      b = last ? 0.7 : 0,
      top = core - (count++ % 2) * 0.006
    k.box((a - b) / 2, top / 2 - 0.08, 0, size - a - b, top + 0.16, depth * 0.42, 'grass:#5b7639')
    for (const end of ends) {
      k.box(
        end * (size / 2 - 0.5),
        core * 0.32 - 0.04,
        0,
        0.45,
        core * 0.64 + 0.08,
        depth * 0.34,
        'grass:#5b7639'
      )
      for (let i = 0; i < 26; i++) {
        const root = size / 2 - 0.7 + rand(0.45),
          low = rand(0.62) * core * (1 - (root - size / 2 + 0.7) * 0.8),
          reach = height * (0.3 + rand(0.2)),
          turn = (rand() - 0.5) * 2.6,
          z = (rand() - 0.5) * depth * 0.4
        const [u, v] = [Math.cos(turn), Math.sin(turn)]
        card((across, up) => [
          end * (root + u * up * reach * 0.6) - v * across * 0.24 * reach,
          low + up * reach * 0.9,
          z + v * up * reach * 0.6 + end * u * across * 0.24 * reach,
        ])
      }
    }
    for (let n = Math.round(size * 18), i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1,
        u = ((i + rand()) / n - 0.5) * size
      // The rounded ends have their own sprays.
      if (u < a - size / 2 - 0.1 || u > size / 2 - b + 0.1) continue
      const low = i % 5 < 2 ? 0.96 : rand(0.75),
        root = depth * (low > 0.9 ? rand(0.18) : 0.2),
        reach = height * (0.4 + rand(0.2)) * (low > 0.9 ? 0.75 : 1),
        lean = (rand() - 0.5) * 0.7 * reach
      // Lower sprays spread further, so that the hedge narrows towards its top.
      card((across, up) => [
        u + across * side * 0.24 * reach + lean * up,
        low * core + up * reach * 0.95,
        side * (root + up * depth * (0.55 - low * 0.38)),
      ])
    }
  })
}

/** Black estate railing with five flat bars, 1.1 m high. */
export function estateRail(k: Kit, line: Vec2[]) {
  along(k, line, 6, (size, _, last) => {
    for (const y of [0.24, 0.45, 0.66, 0.87]) k.box(0, y, 0, size, 0.03, 0.012, dark)
    k.box(0, 1.09, 0, size, 0.03, 0.03, dark)
    for (let i = 0; i < (last ? 4 : 3); i++) k.box((i / 3 - 0.5) * size, 0.5, 0, 0.045, 1.2, 0.016, dark)
  })
}

/** Slim column with a flat lamp. Local +Z reaches over the road. */
export function streetLamp(k: Kit, x: number, z: number, yaw: number, height: number) {
  const steel = 'metal:#8f9596'
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.75, 0, 0.085, 0.085, 1.7, steel, 10)
      k.cyl(0, height / 2 + 0.75, 0, 0.045, 0.07, height - 1.5, steel, 8)
      k.box(0, height - 0.02, 0.3, 0.05, 0.05, 0.7, steel)
      k.box(0, height + 0.01, 0.85, 0.28, 0.07, 0.6, 'metal:#777d7f')
      k.box(0, height - 0.03, 0.88, 0.2, 0.015, 0.4, '#e8e6da')
    })
  )
}
