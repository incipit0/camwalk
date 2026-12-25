import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { absolute, terrain, type Kit } from '../kit'
import { foliage, leafCard } from '../plants'
import { length, yawOf } from '../streetPlan'
import { slope } from './howardParts'
import { sheet, type P3 } from './placeParts'

// Old garden walls, gate piers and gates along Tennis Court Road. Every line keeps the
// face of its wall on the left. The brickwork is shaded corner by corner, because the
// soot, damp and repairs of the college wall run into each other.
const stone = 'stone:#c9bda0',
  worn = 'stone:#a79f8c',
  iron = 'metal:#1d1f20'

/** Smooth noise from 0 to 1 over a plane with a period of one unit. */
function cloud(x: number, y: number) {
  const at = (i: number, j: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453
    return n - Math.floor(n)
  }
  const [i, j] = [Math.floor(x), Math.floor(y)],
    ease = (t: number) => t * t * (3 - 2 * t),
    [u, v] = [ease(x - i), ease(y - j)]
  const row = (j: number) => at(i, j) * (1 - u) + at(i + 1, j) * u
  return row(j) * (1 - v) + row(j + 1) * v
}

export type Gap = { at: number; w: number; h: number }
type Look = {
  depth: number
  /** Top of the coping at a distance along the wall. */
  high: (run: number) => number
  /** Brick at a distance along the wall. It may change at each repair. */
  brick: (run: number) => string
  coping: string
  /** Distances where the brick changes. */
  breaks?: number[]
  doors?: Gap[]
  /** Share of soot, from 0 for clean brick. */
  soot?: number
  seed?: number
}

/** Brick wall with a coping of bricks on edge. Doors are cut through it. */
export function* agedWall(
  k: Kit,
  line: Vec2[],
  { depth, high, brick, coping, breaks = [], doors = [], soot = 1, seed = 0 }: Look
) {
  const lip = 0.21, // Height of the coping
    out = 0.03
  // Distances, points and the direction to the back at every column
  const ends = [0]
  line.slice(1).forEach((p, i) => ends.push(ends[i] + length(line[i], p)))
  const total = ends[ends.length - 1]
  const cuts = [...ends, ...breaks, ...doors.flatMap(({ at, w }) => [at - w / 2, at + w / 2])]
    .filter((d) => d >= 0 && d <= total)
    .sort((a, b) => a - b)
    .filter((d, i, all) => !i || d - all[i - 1] > 0.02)
  const stops = cuts.flatMap((d, i) => {
    if (!i) return [d]
    const from = cuts[i - 1],
      n = Math.max(1, Math.round((d - from) / 1.35))
    return Array.from({ length: n }, (_, j) => from + ((d - from) * (j + 1)) / n)
  })
  const unit = (i: number): Vec2 => {
    const [a, b] = [line[i], line[i + 1]],
      d = length(a, b)
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  }
  const columns = stops.map((run) => {
    const i = Math.min(line.length - 2, Math.max(0, ends.findIndex((d) => d >= run - 1e-6) - 1)),
      [u, v] = unit(i),
      t = run - ends[i]
    let n: Vec2 = [-v, u]
    // Both faces share a mitre at a corner of the line.
    const corner = ends.findIndex((d) => Math.abs(d - run) < 1e-6)
    if (corner > 0 && corner < line.length - 1) {
      const [p, q] = unit(corner),
        x = (-v - q) / 2,
        z = (u + p) / 2,
        fit = 1 / (x * x + z * z)
      n = [x * fit, z * fit]
    }
    const x = line[i][0] + u * t,
      z = line[i][1] + v * t
    return { run, x, z, n, ground: k.ground(x, z), top: high(run) }
  })
  const dark = (run: number, y: number, top: number) => {
    const broad = cloud(run / 6.5 + seed, y / 5 + seed),
      fine = cloud(run / 1.7 + 40 + seed, y / 0.8)
    const streak = 0.9 + 0.2 * cloud(run / 0.9 + 90, 3)
    const shade = 1 + soot * (0.95 * (broad - 0.5) + 0.6 * (fine - 0.5))
    // Damp at the foot, and soot below the coping
    const foot = 1 - 0.32 * Math.max(0, 1 - y / 0.5),
      head = 1 - 0.22 * soot * Math.max(0, 1 - (top - y) / 0.6)
    return Math.max(0.34, Math.min(1.5, shade)) * foot * head * streak
  }
  for (let from = 1; from < columns.length; from += 12) {
    absolute(k, () => {
      for (let i = from; i < Math.min(from + 12, columns.length); i++) {
        const [a, b] = [columns[i - 1], columns[i]],
          mid = (a.run + b.run) / 2,
          door = doors.find(({ at, w }) => Math.abs(mid - at) < w / 2),
          tint = brick(mid)
        const point = (c: typeof a, y: number, z: number): P3 => [
          c.x + c.n[0] * z,
          c.ground + y,
          c.z + c.n[1] * z,
        ]
        // Corners run clockwise as seen from outside.
        const quad = (p: P3[], finish: string, uv: Vec2[], shade?: number[]) => {
          for (const [q, r, s] of [
            [0, 2, 1],
            [0, 3, 2],
          ])
            k.tri(
              p[q],
              p[r],
              p[s],
              finish,
              [uv[q], uv[r], uv[s]],
              shade && ([shade[q], shade[r], shade[s]] as P3)
            )
        }
        const levels = door ? [door.h, 99] : [-0.35, 0.22, 0.75, 1.3, 99]
        levels.slice(1).forEach((_, j) => {
          const [l, L] = [a, b].map((c) => Math.min(levels[j], c.top - lip)),
            [m, M] = [a, b].map((c) => Math.min(levels[j + 1], c.top - lip))
          if (m - l < 0.005) return
          const shade = [
              dark(a.run, l, a.top),
              dark(b.run, L, b.top),
              dark(b.run, M, b.top),
              dark(a.run, m, a.top),
            ],
            uv: Vec2[] = [
              [a.run, l],
              [b.run, L],
              [b.run, M],
              [a.run, m],
            ]
          quad([point(a, l, 0), point(b, L, 0), point(b, M, 0), point(a, m, 0)], tint, uv, shade)
        })
        // The back is seen from the garden path.
        const low = door?.h ?? -0.35
        quad(
          [
            point(b, low, depth),
            point(a, low, depth),
            point(a, a.top - lip, depth),
            point(b, b.top - lip, depth),
          ],
          tint,
          [
            [b.run, low],
            [a.run, low],
            [a.run, a.top],
            [b.run, b.top],
          ],
          [0.75, 0.75, 1.05, 1.05]
        )
        const caps = [dark(a.run + 7, 1, 9), dark(b.run + 7, 1, 9)].map((v) => 0.75 + 0.35 * v)
        // Bricks on edge: the scan turns by a right angle.
        const edge = (y: number, z: number, Y: number, Z: number, v: number, V: number) =>
          quad(
            [point(a, a.top + y, z), point(b, b.top + y, z), point(b, b.top + Y, Z), point(a, a.top + Y, Z)],
            coping,
            [
              [v, a.run],
              [v, b.run],
              [V, b.run],
              [V, a.run],
            ],
            [caps[0], caps[1], caps[1], caps[0]]
          )
        edge(-lip, 0, -lip, -out, 0, out)
        edge(-lip, -out, 0, -out, 0, lip)
        edge(0, -out, 0, depth + out, 0, depth + 2 * out)
        edge(0, depth + out, -lip, depth + out, 0, lip)
        if (door) {
          // Jambs and head of the opening
          const h = door.h,
            sides: P3 = [0.6, 0.6, 0.6]
          for (const [c, s] of [
            [a, 1],
            [b, -1],
          ] as const) {
            const p = [point(c, -0.35, 0), point(c, -0.35, depth), point(c, h, depth), point(c, h, 0)]
            if (s < 0) p.reverse()
            if (Math.abs(c.run - (door.at - (s * door.w) / 2)) > 0.02) continue
            const uv: Vec2[] = p.map((q) => [Math.hypot(q[0] - c.x, q[2] - c.z), q[1] - c.ground])
            quad(p, tint, uv, [0.6, 0.6, 0.6, 0.6])
          }
          k.tri(point(a, h, 0), point(b, h, 0), point(a, h, depth), worn, undefined, sides)
          k.tri(point(b, h, 0), point(b, h, depth), point(a, h, depth), worn, undefined, sides)
        }
      }
      // Both ends are closed.
      for (const [c, s] of [
        [columns[0], 1],
        [columns[columns.length - 1], -1],
      ] as const) {
        if ((s > 0 && from > 1) || (s < 0 && from + 12 < columns.length)) continue
        const p = [
          [c.x, c.ground - 0.35, c.z],
          [c.x, c.ground + c.top, c.z],
          [c.x + c.n[0] * depth, c.ground + c.top, c.z + c.n[1] * depth],
          [c.x + c.n[0] * depth, c.ground - 0.35, c.z + c.n[1] * depth],
        ] as P3[]
        if (s > 0) p.reverse()
        const uv = p.map((q): Vec2 => [Math.hypot(q[0] - c.x, q[2] - c.z), q[1] - c.ground])
        k.tri(p[0], p[1], p[2], brick(c.run), [uv[0], uv[1], uv[2]])
        k.tri(p[0], p[2], p[3], brick(c.run), [uv[0], uv[2], uv[3]])
      }
    })
    yield
  }
}

/** Position on a line at a distance from its start, with the bearing of the wall there. */
export function onWall(line: Vec2[], run: number): { x: number; z: number; yaw: number } {
  let i = 0
  for (let w; i < line.length - 2 && run > (w = length(line[i], line[i + 1])); i++) run -= w
  const [a, b] = [line[i], line[i + 1]],
    t = run / length(a, b)
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: yawOf(b, a) }
}

/** Ivy over the coping. It hangs down the face and hides the edge for the given length. */
export function ivy(k: Kit, line: Vec2[], run: number, wide: number, top: number, drop: number, tint: string) {
  const rand = rng(Math.round(run * 91 + line[0][0] * 7)),
    { tints, light = 1 } = foliage(tint)
  const count = Math.round(wide * (9 + 14 * drop))
  absolute(k, () => {
    for (let i = 0; i < count; i++) {
      const across = (rand() + rand() - 1) * (wide / 2),
        // Fewer leaves reach far down.
        fall = drop * rand() * rand() * (1 - Math.abs(across / wide)),
        at = onWall(line, run + across),
        [s, c] = [Math.sin(at.yaw), Math.cos(at.yaw)],
        y = k.ground(at.x, at.z) + top + 0.06 - fall,
        out = fall < 0.12 ? -0.3 + rand(0.34) : 0.05,
        reach = 0.24 + rand(0.2),
        lean = rand(1.6) - 0.8,
        // Leaves on the coping lie almost flat. Those below it hang.
        up = fall < 0.12 ? 0.22 : -0.8
      leafCard(
        k,
        (u, v) => {
          const side = (0.17 * u + lean * 0.4 * v) * reach,
            fore = out + (0.12 + 0.32 * v) * reach
          return [at.x + c * side + s * fore, y + up * v * reach, at.z - s * side + c * fore]
        },
        tints[i % tints.length],
        [0.6 * light, light]
      )
    }
  })
}

type Pier = { finish: string; cap: 'pyramid' | 'moulded'; quoins?: boolean }
/** Square gate pier with a stone plinth and cap. +Z faces the road. */
export function gatePier(
  k: Kit,
  [[x, z], w, high]: readonly [Vec2, number, number],
  yaw: number,
  { finish, cap, quoins }: Pier
) {
  const body = high - (cap === 'moulded' ? 0.42 : 0.34)
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, body / 2 - 0.15, 0, w, body + 0.3, w, finish)
      if (cap === 'moulded') {
        k.box(0, 0.28, 0, w + 0.1, 0.86, w + 0.1, stone)
        k.box(0, body + 0.05, 0, w + 0.1, 0.1, w + 0.1, stone)
        k.box(0, body + 0.17, 0, w + 0.26, 0.15, w + 0.26, stone)
        k.box(0, body + 0.29, 0, w + 0.14, 0.1, w + 0.14, worn)
        k.cyl(0, body + 0.39, 0, 0.16, (w + 0.1) / Math.SQRT2, 0.1, worn, 4, 0, Math.PI / 4)
      } else {
        k.box(0, body + 0.06, 0, w + 0.14, 0.12, w + 0.14, stone)
        k.cyl(0, body + 0.23, 0, 0.05, (w + 0.14) / Math.SQRT2, 0.22, worn, 4, 0, Math.PI / 4)
      }
      if (quoins)
        for (let i = 0; i < 6; i++)
          for (const s of [-1, 1]) {
            const wide = i % 2 ? 0.2 : 0.32
            k.box((s * (w - wide)) / 2, 0.22 + i * 0.4, 0, wide, 0.27, w + 0.025, stone)
          }
    })
  )
}

/** The college arms on a shaped plate, facing local +Z. */
export function shield(k: Kit, x: number, y: number, z: number, w: number) {
  const plate = (s: number, out: number, tint: string) => {
    const a = (w / 2) * s,
      ring: Vec2[] = [
        [-a, a * 1.1],
        [-a, -a * 0.35],
        [0, -a * 1.35],
        [a, -a * 0.35],
        [a, a * 1.1],
      ]
    for (let i = 2; i < ring.length; i++)
      k.tri(
        [x + ring[0][0], y + ring[0][1], z + out],
        [x + ring[i - 1][0], y + ring[i - 1][1], z + out],
        [x + ring[i][0], y + ring[i][1], z + out],
        tint
      )
  }
  k.box(x, y + w * 0.1, z - 0.02, w * 0.9, w * 0.8, 0.04, '#dfe3e4')
  plate(1.12, 0.004, '#e8eaea')
  plate(0.92, 0.012, '#5f9fc6')
  plate(0.62, 0.02, '#e8eaea')
  for (const [u, v, a, b, turn] of [
    [0, 0.02, 0.3, 0.13, 0.5],
    [0.05, 0.1, 0.13, 0.28, -0.5],
    [-0.08, -0.08, 0.1, 0.2, 0.7],
  ])
    k.box(x + u * w, y + v * w, z + 0.026, a * w, b * w, 0.01, 'metal:#d8a93c', 0, 0, turn)
}

/** Tall iron leaf with a rail at the lock and spear tops, from hinge to latch. */
export function ironLeaf(k: Kit, a: Vec2, b: Vec2, high: number) {
  const w = length(a, b)
  terrain(k, () =>
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (const x of [0, w]) k.box(x, high / 2, 0, 0.055, high, 0.055, iron)
      for (const y of [0.12, 0.28, 1.05, 1.22, high - 0.42]) k.box(w / 2, y, 0, w, 0.04, 0.03, iron)
      const n = Math.round(w / 0.135)
      for (let i = 1; i < n; i++) {
        const x = (i * w) / n,
          // The tops rise towards the latch.
          top = high - 0.18 + 0.2 * (i / n)
        k.box(x, top / 2, 0, 0.018, top, 0.018, iron)
        k.cyl(x, top + 0.05, 0, 0, 0.022, 0.12, iron, 4)
        if (i % 2) k.box(x + w / n / 2, 0.55, 0, 0.014, 0.6, 0.014, iron)
      }
    })
  )
}

/** Close-boarded timber leaf on a steel frame, from hinge to latch. */
export function timberLeaf(k: Kit, a: Vec2, b: Vec2, high: number, tint = 'matte:#8f8a7e') {
  const w = length(a, b),
    n = Math.round(w / 0.17)
  terrain(k, () =>
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (let i = 0; i < n; i++)
        k.box(((i + 0.5) * w) / n, 0.08 + high / 2, (i % 2) * 0.008, w / n - 0.012, high - 0.02, 0.034, tint)
      for (const y of [0.4, high - 0.3]) k.box(w / 2, y, -0.045, w, 0.1, 0.05, 'metal:#6d2f2b')
      k.box(0, high / 2 + 0.06, 0, 0.1, high + 0.16, 0.1, 'metal:#7d2f2b')
    })
  )
}

// Plain solids for the university buildings beside the lane. X runs along a front and
// +Z faces outdoors.
/** West or left, east or right, back and front limits of a level rectangle. */
export type Plan = [l: number, r: number, back: number, front: number]

/** A box between two limits on each axis. */
export const slab = (k: Kit, [l, r]: Vec2, [low, high]: Vec2, [back, front]: Vec2, finish: string) =>
  k.box((l + r) / 2, (low + high) / 2, (back + front) / 2, r - l, high - low, front - back, finish)

/** Level sheet facing up. */
export const level = (k: Kit, [l, r, back, front]: Plan, y: number, finish: string) =>
  sheet(
    k,
    [
      [l, y, front],
      [r, y, front],
      [r, y, back],
      [l, y, back],
    ],
    finish
  )

/** Four roof slopes from one rectangle up to a smaller one. The upper one can be a ridge. */
export function slopes(k: Kit, [l, r, b, f]: Plan, y: number, [L, R, B, F]: Plan, Y: number, finish: string) {
  const outer: P3[] = [
      [l, y, f],
      [r, y, f],
      [r, y, b],
      [l, y, b],
    ],
    inner: P3[] = [
      [L, Y, F],
      [R, Y, F],
      [R, Y, B],
      [L, Y, B],
    ]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    slope(k, [outer[i], outer[j], inner[j], inner[i]], finish)
    if (finish.startsWith('slate')) k.rod(...outer[i], ...inner[i], 0.06, 'metal:#8d9294', 5)
  }
}

/** The four sides of a rectangle, each in the frame of its wall. X starts in the middle. */
export function sides(k: Kit, [l, r, b, f]: Plan, paint: (w: number, i: number) => void) {
  for (const [i, [x, z, w]] of [
    [(l + r) / 2, f, r - l],
    [r, (b + f) / 2, f - b],
    [(l + r) / 2, b, r - l],
    [l, (b + f) / 2, f - b],
  ].entries())
    k.at(x, 0, z, (i * Math.PI) / 2, () => paint(w, i))
}
