import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { nearest } from '../streetPlan'
import { along, alongParts } from './placeParts'
import type { roadSection } from './roadSection'
import { beside, leafCard, strip } from './ruralParts'

// Paving, kerbs, rails and lamps shared by Eddington Avenue and Five Acres.
// Conduit Head Road and Bradrushe Fields use the same verge.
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
type Ends = number | Vec2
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

/**
 * How far a point is from the nearest of these ways, less the half width given
 * for each. The ends are square, so a side road does not reach across the avenue.
 */
export function gapTo(ways: [id: string, half: number][], x: number, z: number) {
  let best = Infinity
  for (const [id, half] of ways) {
    const line = axis(id)
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i],
        b = line[i + 1],
        near = nearest(x, z, a, b)
      // Kerbs ask this every 30 cm. A square end is never closer than a round one.
      if (near >= Math.max(0, best + half) ** 2) continue
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        s = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / d,
        past = Math.max(i ? 0 : -s, i < line.length - 2 ? 0 : s - d),
        gap = Math.sqrt(near) - half
      best = Math.min(best, past > 0 ? Math.max(past, gap) : gap)
    }
  }
  return best
}

/**
 * A 3 cm kerb with grass behind it. `rise` gives the height of the kerb at a
 * point, u metres along the segment. It is 1 or more for a whole kerb, 0 where
 * a path or drive crosses, and less where another road takes the verge. The
 * grass keeps within 2 cm of the ground, and dips 2 mm more below a mapped path.
 */
export function grassVerge(
  k: Kit,
  s: Section,
  side: number,
  rise: (x: number, z: number, u: number) => number,
  edge = concrete,
  grass = meadow
) {
  const n = Math.max(1, Math.ceil(s.d / 0.3))
  const lay = (r: number, paint: (t: number, u: number, a: number, b: number) => void) => {
    const heights = Array.from({ length: n + 1 }, (_, j) => {
      const [x, , z] = s.point(j / n, side * (s.half + r), 0)
      return Math.min(1, rise(x, z, (j / n) * s.d))
    })
    for (let j = 0, i = 1; j < n; j = i, i++) {
      while (i < n && heights[j] === 1 && heights[i] === 1 && heights[i + 1] === 1) i++
      if (heights[j] >= 0 && heights[i] >= 0) paint(j / n, i / n, heights[j], heights[i])
    }
  }
  const row = (r: number, R: number, finish: string, y: [Ends, Ends], t: number, u: number) =>
    strip(k, s, side * (s.half + r), side * (s.half + R), finish, y, t, u)
  const low = (rise: number) => -0.022 + 0.0025 * rise
  lay(0.1, (t, u, a, b) => {
    const top: Vec2 = [0.001 + 0.029 * a, 0.001 + 0.029 * b]
    row(0, 0.17, edge, [top, [0.024 * a - 0.004, 0.024 * b - 0.004]], t, u)
    row(
      0.17,
      0.5,
      grass,
      [
        [0.042 * a - 0.022, 0.042 * b - 0.022],
        [low(a), low(b)],
      ],
      t,
      u
    )
    // The face shows from the road, so it runs the other way on the right.
    const [v, w, h, H] = side > 0 ? [u, t, top[1], top[0]] : [t, u, top[0], top[1]]
    const at = (t: number, y: number) => s.point(t, side * s.half, y)
    k.groundWall(at(v, -0.02), at(v, h), at(w, H), at(w, -0.02), 'stone:#a5a196')
  })
  lay(1, (t, u, a, b) => {
    const top: Vec2 = [low(a), low(b)]
    row(0.5, 1.5, grass, [top, top], t, u)
    // A short bank falls to the field.
    row(1.5, 2.1, grass, [top, -0.052], t, u)
  })
}

/** Rise of a kerb between two distances, flush across these openings. */
export const kerbRun = (u: number, [from, to]: Vec2, openings: Vec2[]) => {
  const run = Math.min(u - from, to - u)
  return run < 0
    ? run
    : Math.min(1, ...[[-9, from], ...openings, [to, 999]].map(([a, b]) => Math.max(0, a - u, u - b)))
}

/** A pale flush edge beside a surface, 10 cm wide. */
export function edging(k: Kit, s: Section, r: number, t = 0, u = 1) {
  strip(k, s, r - 0.05, r + 0.05, pale, -0.0105, t, u)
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
      edging(k, s, r, from / n, i / n)
      from = -1
    }
  }
}

/** Whether a point is clear of the paving of all these ways, given their half widths. */
export const clearOf = (ways: [id: string, half: number][], x: number, z: number) => gapTo(ways, x, z) > 0

/**
 * A loose waist-high hedge of plants from about 2016. Upright sprays hide a
 * narrow core. The shared thicket has most of its leaves on one side, but this
 * hedge is seen from both.
 */
export function* youngHedge(k: Kit, line: Vec2[], height = 1.15, depth = 0.8) {
  const rand = rng(Math.round(line[0][0] * 53 + line[0][1] * 31 + 900000))
  const tints = ['#c3d0a4', '#a5ba8a', '#b9c88f', '#93ad7f']
  const core = height * 0.66
  const card = (at: (across: number, up: number) => P3) => leafCard(k, at, tints[Math.floor(rand(4))])
  let count = 0
  yield* alongParts(k, line, 1.6, (size, _, last) => {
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
