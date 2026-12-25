import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import { deck, flat, gutter, onSite, pipe, rect, soffit, wall, type Opening } from './hillsVillas'
import { sheet, threshold, walls, type P3 } from './placeParts'

// The later terraces of Highsett, in the finishes of the first court. U runs along a front
// from its left corner as seen from outside, and Z out of it.
export const brick = 'stock:#fbeecb',
  // The yellow brick of Phase III, as light as the scan of old stocks allows.
  yellow = 'stock:#fff1bd'
const paint = '#ecebe4',
  joint = '#cfcec6',
  glass = 'glass:#45525a',
  frosted = 'matte:#a9b6b4',
  felt = 'matte:#8b8983',
  black = 'matte:#24272a'
const doors = [black, '#e8e6df', black, '#3f5d6b', black, '#a43f33']

/** White boards with upright joints. */
function boards(k: Kit, l: number, r: number, b: number, t: number, z = 0.02) {
  flat(k, l, r, b, t, z, paint)
  const n = Math.round((r - l) / 0.32)
  for (let i = 1; i < n; i++) {
    const u = l + ((r - l) * i) / n
    flat(k, u - 0.01, u + 0.01, b, t, z + 0.006, joint)
  }
}
/** Two broad lights with a white post between them, and solid panels below when it reaches the floor. */
function lights(k: Kit, x: number, y: number, w: number, h: number) {
  flat(k, x - 0.11, x + 0.11, y, y + h, -0.05, paint)
  if (h < 1.6) return
  for (const s of [-1, 1])
    flat(k, x + s * w * 0.27 - 0.03, x + s * w * 0.27 + 0.03, y, y + h * 0.42, -0.06, paint)
}
const hole = (x: number, y: number, w: number, h: number, more: Partial<Opening> = {}): Opening => ({
  ring: rect(x, y, w, h),
  frame: paint,
  glass,
  deep: 0.1,
  bar: 0.06,
  rows: h > 1.6 ? [0.42, 0.78] : [],
  ...more,
})

export type Range = {
  /** Corner of the outline from which the front runs, left to right. */
  edge: number
  /** Order of the parts of each home: B stands forward under a low roof, R back under a high one. */
  homes: string[]
  floors: 2 | 3
  /** Tall living-room windows on the first floor, or a band of small ones over the way in. */
  upper: 'tall' | 'band'
  /** How far the R parts stand back in front. */
  step?: number
}
type Strip = { l: number; r: number; tall: boolean; home: number }

/** A terrace of Phase III: brick and white boards, with every roof falling to a gutter along the middle. */
export const townHouses =
  ({ edge, homes, floors, upper, step = 0.9 }: Range) =>
  (k: Kit, site: Feature) => {
    const p = site.points,
      [a, b, c] = [0, 1, 2].map((i) => p[(edge + i) % 4]),
      w = length(a, b),
      d = length(b, c),
      home = w / homes.length,
      wide = home * 0.635
    const extra = (floors - 2) * 2.72
    const low = 5.7 + extra,
      high = 6.2 + extra,
      valley = -d / 2,
      gut = 4.95 + extra,
      foot = -0.45
    const strips = homes.flatMap((order, i): Strip[] => {
      const [l, r] = [i * home, (i + 1) * home]
      const m = order[0] === 'B' ? l + wide : r - wide
      return [
        { l, r: m, tall: order[0] === 'R', home: i },
        { l: m, r, tall: order[0] === 'B', home: i },
      ]
    })
    // The part behind stands forward at the back, as on the plan of a house of 82 to 85.
    const faces = (s: Strip): { front: Vec2; back: Vec2 } => ({
      front: s.tall ? [-step, high] : [0, low],
      back: s.tall ? [-d, low] : [-d + 0.8, high],
    })
    const at = ([z, y]: Vec2, v: number) => y + ((gut - y) * (v - z)) / (valley - z)

    onSite(k, a, b, () => {
      for (const [i, s] of strips.entries()) {
        const { front, back } = faces(s)
        const roof = (z: number, y: number, Z: number, Y: number) =>
          sheet(
            k,
            [
              [s.l, y, z],
              [s.r, y, z],
              [s.r, Y, Z],
              [s.l, Y, Z],
            ],
            felt
          )
        roof(front[0], front[1], valley, gut)
        roof(valley, gut, back[0], back[1])
        // White edge along both sides of the roof.
        k.box((s.l + s.r) / 2, front[1], front[0], s.r - s.l + 0.04, 0.12, 0.14, paint)
        k.box((s.l + s.r) / 2, back[1], back[0], s.r - s.l + 0.04, 0.12, 0.14, paint)
        if (s.tall) k.box((s.l + s.r) / 2, gut + 0.62, valley + 1.3, 1, 0.5, 0.9, 'matte:#b9bcb8')
        k.at(0, 0, front[0], 0, () => street(k, s, front[1], foot, floors, upper, i))
        k.at(s.l + s.r, 0, back[0], Math.PI, () => garden(k, s, back[1], foot, floors))
        // Brick cheeks where the next part stands back or lies lower.
        const next = strips[i + 1]
        if (!next || next.tall === s.tall) continue
        for (const side of ['front', 'back'] as const) {
          const [m, n] = [faces(s)[side], faces(next)[side]]
          const out = side === 'front' ? 1 : -1
          const forward = m[0] * out > n[0] * out ? m : n,
            behind = forward === m ? n : m
          const x = s.r
          const meet = at(forward, behind[0])
          const seen = (corners: P3[], toRight: boolean) => {
            const turn = toRight ? 1 : -1
            k.at(x, 0, 0, (turn * Math.PI) / 2, () => {
              const flatten = corners.map(([, y, z]): P3 => [-turn * z, y, 0])
              const area = flatten.reduce((sum, q, j) => {
                const o = flatten[(j + 1) % flatten.length]
                return sum + q[0] * o[1] - o[0] * q[1]
              }, 0)
              sheet(k, area > 0 ? flatten : flatten.reverse(), yellow)
            })
          }
          // The return of the part in front, then the higher roof over the lower one.
          seen(
            [
              [x, foot, forward[0]],
              [x, foot, behind[0]],
              [x, meet, behind[0]],
              [x, forward[1], forward[0]],
            ],
            forward === m
          )
          seen(
            [
              [x, meet, behind[0]],
              [x, gut, valley],
              [x, behind[1], behind[0]],
            ],
            behind === m
          )
        }
      }
      for (const [x, turn, s] of [
        [0, -1, strips[0]],
        [w, 1, strips[strips.length - 1]],
      ] as const) {
        const { front, back } = faces(s)
        k.at(x, 0, 0, (turn * Math.PI) / 2, () => {
          const ring = [[front[0], foot], front, [valley, gut], back, [back[0], foot]].map(
            ([z, y]): Vec2 => [-turn * z, y]
          )
          wall(k, turn > 0 ? [...ring].reverse() : ring, yellow, [
            hole(turn * 1.9, low - 2.2, 0.6, 1, { rows: [] }),
          ])
          k.at(-turn * valley, 0, 0, 0, () => pipe(k, 0, foot, gut))
          for (const [z, y] of [front, back]) {
            const [u, v] = [-turn * z, -turn * valley],
              run = Math.hypot(u - v, y - gut)
            k.box(
              (u + v) / 2,
              (y + gut) / 2,
              0.02,
              run,
              0.12,
              0.12,
              paint,
              0,
              0,
              Math.atan((y - gut) / (u - v))
            )
          }
        })
      }
    })
  }

/** The front of one part, with its wall at Z = 0. */
function street(
  k: Kit,
  { l, r, tall, home }: Strip,
  top: number,
  foot: number,
  floors: number,
  upper: Range['upper'],
  i: number
) {
  const w = r - l,
    x = (l + r) / 2,
    // Bedroom windows end 1.2 m below the edge of the low roof.
    head = 4.5 + (floors - 2) * 2.72
  if (tall) {
    const slot: Opening[] =
      floors < 3
        ? []
        : upper === 'tall'
          ? [hole(x, 2.95, 0.65, 2.1, { rows: [0.45] })]
          : [hole(x, 3.9, 1, 0.65)]
    wall(k, [l, r, foot, top], yellow, [
      hole(x, head - 0.5, Math.min(1.35, w - 0.3), 0.42, { cols: [0.4] }),
      ...slot,
      hole(x + 0.1, 0.06, 0.95, 2.1, { glass: doors[(home * 2 + i) % 6], rows: [], sill: '' }),
    ])
    boards(k, l + 0.02, r - 0.02, head - 0.02, top - 0.05)
    // White canopy over the way in, level with the part in front.
    k.box(x, 2.36, 0.45, w - 0.06, 0.24, 0.9, paint)
    return
  }
  // The brick lies on the side of the recess, wide enough for a name plate.
  const u = l + w * (i % 2 ? 0.58 : 0.42),
    wide = Math.min(1.9, w - 0.7)
  wall(k, [l, r, foot, top], yellow, [
    hole(u, head - 1.15, wide, 1.13),
    ...(floors < 3
      ? []
      : upper === 'tall'
        ? [hole(u, 2.95, wide, 2.25)]
        : [hole(u, 3.9, wide, 0.7, { cols: [0.62] })]),
    hole(u, 0.12, wide, 2.02, { sill: '' }),
  ])
  boards(k, u - wide / 2, u + wide / 2, head - 0.02, top - 0.05)
  lights(k, u, head - 1.15, wide, 1.13)
  if (floors > 2 && upper === 'tall') lights(k, u, 2.95, wide, 2.25)
  lights(k, u, 0.12, wide, 2.02)
}

/** The back, drawn flat. It faces gardens which nobody enters. */
function garden(k: Kit, { l, r, tall }: Strip, top: number, foot: number, floors: number) {
  const w = r - l,
    x = (l + r) / 2,
    wide = tall ? 0.9 : Math.min(2, w - 0.8),
    head = 4.5 + (floors - 2) * 2.72
  flat(k, l, r, foot, top, 0, yellow)
  const pane = (y: number, h: number, wd = wide) => {
    flat(k, x - wd / 2, x + wd / 2, y, y + h, 0.012, paint)
    const n = wd > 1.3 ? 2 : 1
    for (let i = 0; i < n; i++) {
      const [a, b] = [x - wd / 2 + (wd * i) / n, x - wd / 2 + (wd * (i + 1)) / n]
      flat(k, a + 0.07, b - 0.07, y + 0.07, y + h - 0.07, 0.02, glass)
    }
  }
  pane(head - 1.15, 1.15)
  boards(k, x - wide / 2, x + wide / 2, head, top - 0.05)
  if (floors > 2) pane(tall ? 3.8 : 3, tall ? 0.9 : 2.1)
  pane(tall ? 1 : 0.12, tall ? 1.1 : 2.05)
}

/** A terrace of Phase II: white boards and glass between broad brick piers, under a flat roof. */
export const boardedHouses = (edge: number, count: number) => (k: Kit, site: Feature) => {
  const top = 5.35
  walls(k, site, top, (face, base, i) => {
    const side = (i - edge + 4) % 4,
      { w } = face
    k.box(0, top - 0.17, 0.03, w + 0.12, 0.34, 0.12, paint)
    k.box(0, top + 0.03, 0.05, w + 0.18, 0.06, 0.18, gutter)
    k.at(-w / 2, 0, 0, 0, () => {
      if (side % 2) return flat(k, 0, w, base, top - 0.3, 0, brick)
      const home = (w - 0.75) / count,
        front = side === 0
      for (let j = 0; j <= count; j++) {
        const l = j * home
        k.box(l + 0.375, (base + top - 0.3) / 2, -0.06, 0.75, top - 0.3 - base, 0.2, brick)
        if (j === count) break
        infill(k, l + 0.75, l + home, base, front, j)
        if (front) porch(k, l + home - 0.85, threshold(k, site, face, l + home - 0.85 - w / 2), j)
      }
    })
  })
  deck(k, site.points, top + 0.02, felt)
}
function infill(k: Kit, l: number, r: number, base: number, front: boolean, j: number) {
  const z = -0.1,
    w = r - l
  flat(k, l, r, base, 0.08, z, brick)
  // Glass on both floors in one sheet each, with the frames before it.
  for (const [b, t, rail] of [
    [0.08, 2.35, 0.95],
    [3.72, 5.02, 0],
  ]) {
    flat(k, l, r, b, t, z - 0.05, glass)
    for (const y of [b, t - 0.09, ...(rail ? [rail, t - 0.5] : [])]) flat(k, l, r, y, y + 0.09, z, paint)
    const n = b < 1 ? 3 : 4
    for (let i = 0; i <= n; i++) {
      const u = l + 0.045 + ((w - 0.09) * i) / n
      flat(k, u - 0.045, u + 0.045, b, t, z + 0.006, paint)
    }
    const drawn = (j * 3 + (front ? 0 : 1)) % n
    const u = l + (w * drawn) / n
    flat(k, u + 0.08, u + w / n - 0.08, b + 0.1, t - 0.12, z - 0.03, '#cfc8b8')
  }
  // Level boards between the floors.
  flat(k, l, r, 2.35, 3.72, z + 0.03, paint)
  for (let y = 2.54; y < 3.7; y += 0.196) flat(k, l, r, y, y + 0.018, z + 0.036, joint)
}
/** Glazed porch of frosted panes in a white frame. */
function porch(k: Kit, x: number, step: number, j: number) {
  const [w, d, h] = [1.55, 1.15, 2.3],
    y = Math.max(-0.05, step)
  k.box(x, y + h / 2, d / 2, w, h, d, frosted)
  k.box(x, y + h + 0.04, d / 2, w + 0.1, 0.12, d + 0.1, paint)
  k.box(x, y + 0.05, d / 2, w + 0.04, 0.1, d + 0.04, paint)
  for (const [u, v] of [
    [-w / 2, d],
    [0.12, d],
    [w / 2, d],
    [-w / 2, 0.05],
    [w / 2, 0.05],
  ])
    k.box(x + u, y + h / 2, v, 0.09, h, 0.09, paint)
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, y + 0.95, d / 2, 0.07, 0.08, d, paint)
  flat(k, x + 0.17, x + w / 2 - 0.05, y + 0.1, y + h - 0.02, d + 0.012, doors[(j * 5 + 1) % 6])
  flat(k, x - w / 2, x + 0.12, y + 0.91, y + 0.99, d + 0.012, paint)
}

/** Garages in one row, with their doors towards +Z. */
export function garageRow(k: Kit, w: number, d: number) {
  const n = Math.round(w / 2.6),
    bay = w / n,
    h = 2.45
  k.box(0, h / 2 - 0.15, -d / 2, w, h + 0.3, d, yellow)
  k.box(0, h + 0.02, -d / 2, w + 0.16, 0.24, d + 0.16, paint)
  k.box(0, h + 0.15, -d / 2, w + 0.1, 0.03, d + 0.1, felt)
  soffit(k, -w / 2, w / 2, -d, 0, h - 0.1, paint)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * bay - w / 2
    flat(k, x - 1.16, x + 1.16, -0.15, 2.16, 0.012, paint)
    flat(k, x - 1.08, x + 1.08, -0.15, 2.08, 0.02, i % 5 === 3 ? '#8d9b94' : '#dcdbd3')
    for (let j = 1; j < 5; j++) flat(k, x - 1.05, x + 1.05, j * 0.41, j * 0.41 + 0.03, 0.026, joint)
  }
}
