import type { Vec2 } from '../../geo'
import { wallFooting } from '../foundations'
import { terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { coat, dim, face, panel, sheet, type Coat } from './homeFinish'
import { paintWall, type Hole } from './homeFronts'

// Brickwork, windows and plain blocks of Coleridge Community College.
// The plan runs along the mapped front of the school: `s` in metres from its
// west end, `t` in metres into the site. Heights stand on the foundation,
// 3.7 m above the Cam, which is 9.0 m above the sea in the 2022 survey.
export type Spot = [s: number, t: number]
export const origin: Vec2 = [2324.4, 1269.5]
const far: Vec2 = [2429.8, 1290.9]
const run = Math.hypot(far[0] - origin[0], far[1] - origin[1])
const [dx, dz] = [(far[0] - origin[0]) / run, (far[1] - origin[1]) / run]
export const toMap = ([s, t]: Spot): Vec2 => [origin[0] + s * dx + t * dz, origin[1] + s * dz - t * dx]
export const toPlan = ([x, z]: Vec2): Spot => {
  const [u, v] = [x - origin[0], z - origin[1]]
  return [u * dx + v * dz, u * dz - v * dx]
}
/** Local X follows the front and local Z points at the road. */
export const onPlan = (k: Kit, paint: () => void) => k.at(origin[0], 0, origin[1], yawOf(origin, far), paint)

export const brick = coat('gault:#785543')
export const plinth = coat('gault:#5d4d47')
export const orange = coat('gault:#8c5a45')
export const white = '#ecebe4'
export const pale = '#dddbd0'
export const lead = 'metal:#6d7274'
const both = [-1, 1]

/** Paving or grass beside a wall, in metres over the foundation. */
export const ground = (k: Kit, spot: Spot, level: number) =>
  k.scope === 'building' ? 0 : walkHeight(...toMap(spot)) - level

type WallOptions = {
  /** Foot of the wall. Without one it runs down into the ground. */
  base?: number
  holes?: Hole[]
  paint?: (y: number) => Coat
  /** Called with X from the left end of the wall and Z out of it. */
  draw?: (w: number) => void
}
/** Upright wall from `p` on the left to `q` on the right, seen from outside. */
export function wall(
  k: Kit,
  level: number,
  p: Spot,
  q: Spot,
  top: number,
  { base, holes = [], paint = () => brick, draw }: WallOptions = {}
) {
  const w = Math.hypot(q[0] - p[0], q[1] - p[1])
  if (w < 0.01) return
  const foot = base ?? (k.scope === 'building' ? -0.12 : wallFooting(toMap(p), toMap(q), level, -0.12))
  if (top - foot < 0.01) return
  const straight = Math.abs(q[1] - p[1]) < Math.abs(q[0] - p[0])
  k.at(p[0], 0, -p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), () => {
    paintWall(k, {
      w,
      base: foot,
      tops: [
        [0, top],
        [w, top],
      ],
      holes,
      paint,
      phase: straight ? p[0] : p[1],
    })
    draw?.(w)
  })
}

/** Level roof or slab seen from above. */
export function slab(k: Kit, [a, b, c, d]: readonly [number, number, number, number], y: number, tint: string) {
  k.tri([a, y, -c], [b, y, -c], [b, y, -d], tint)
  k.tri([a, y, -c], [b, y, -d], [a, y, -d], tint)
}

export const opening = (x: number, w: number, low: number, top: number, deep = 0.11): Hole => ({
  kind: 'window',
  x,
  w,
  low,
  top,
  deep,
  lights: 1,
})

// Cream roller blinds are down behind most of the panes in the photographs.
const dark = ['glass:#39454f', 'glass:#2f3b48', 'glass:#46525a']
const blinds = ['glass:#9a9f95', 'glass:#a4a69a', 'glass:#8f958d']
/** White metal light with a taller lower half: columns, then rows over and under the transom. */
export function light(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  z: number,
  cols: number,
  [over, under]: [number, number] = [2, 3],
  seed = 0
) {
  const f = 0.055,
    left = x - w / 2,
    y = low + h / 2
  const pick = Math.abs(Math.round(seed * 5 + x * 3))
  const glass = dark[pick % 3],
    blind = blinds[pick % 3]
  // Fully drawn, half way down or up.
  const drawn = over ? [1, 0.4, 0.4, 1, 0, 0.4, 1][pick % 7] : 0
  const edge = low + h * (1 - drawn)
  if (drawn < 1) sheet(k, left, left + w, low, edge, z, glass)
  if (drawn > 0) sheet(k, left, left + w, edge, low + h, z, blind)
  for (const s of both) {
    k.box(x + s * (w / 2 - f / 2), y, z + 0.035, f, h, 0.07, white)
    k.box(x, y + s * (h / 2 - f / 2), z + 0.035, w - 2 * f, f, 0.07, white)
  }
  const inner = w - 2 * f
  for (let i = 1; i < cols; i++)
    k.box(left + f + (inner * i) / cols, y, z + 0.032, 0.058, h - 2 * f, 0.06, white)
  const row = h / (over + under),
    transom = low + under * row
  if (over) k.box(x, transom, z + 0.034, inner, 0.066, 0.066, white)
  for (let i = 1; i < over + under; i++)
    if (i !== under) k.box(x, low + i * row, z + 0.012, inner, 0.024, 0.024, white)
}

export type Group = {
  /** Middle of the group along the wall. */
  at: number
  /** Width and columns of every light. */
  lights: [w: number, cols: number][]
  low: number
  top: number
  rows?: [number, number]
}
const post = 0.28
export const groupWidth = ({ lights }: Group) =>
  lights.reduce((n, [w]) => n + w, 0) + post * (lights.length - 1)
export const groupHole = (g: Group) => opening(g.at, groupWidth(g), g.low, g.top)

/** Lights between white posts under one long painted lintel. */
export function paintGroup(k: Kit, g: Group, seed = 0) {
  const w = groupWidth(g),
    { at: x, low, top, lights, rows } = g
  const wide = lights.length > 1 ? 0.27 : 0.24
  k.box(x, top + 0.14, -0.05, w + 2 * wide, 0.28, 0.136, white)
  k.box(x, low - 0.052, -0.012, w + 0.2, 0.104, 0.18, white)
  let left = x - w / 2
  lights.forEach(([wide, cols], i) => {
    if (i) k.box(left - post / 2, (low + top) / 2, -0.045, post, top - low, 0.13, white)
    light(k, left + wide / 2, low, wide, top - low, -0.11, cols, rows, seed + i)
    left += wide + post
  })
}

/** Plain window of the yards: flush panes in a white frame. */
export function plainLight(k: Kit, x: number, low: number, w: number, h: number, cols: number, rows: number) {
  const f = 0.06
  k.box(x, low + h / 2, -0.012, w, h, 0.07, white)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const [a, b] = [x - w / 2 + f / 2 + (i * (w - f)) / cols, low + f / 2 + (j * (h - f)) / rows]
      sheet(
        k,
        a + f / 2,
        a + (w - f) / cols - f / 2,
        b + f / 2,
        b + (h - f) / rows - f / 2,
        0.027,
        dark[Math.abs(Math.round(x * 2 + low)) % 3]
      )
    }
}

/** Concrete door jamb: a flat face, then a splay running in to the door. */
export function jamb(
  k: Kit,
  side: number,
  from: number,
  to: number,
  h: number,
  proud: number,
  deep: number,
  tint: string
) {
  const mid = to - 0.46
  k.box((side * (mid + to)) / 2, h / 2, proud / 2 - 0.1, to - mid, h, proud + 0.2, tint)
  const p: [number, number, number] = [side * from, 0, -deep],
    q: [number, number, number] = [side * mid, 0, proud]
  const up = ([x, , z]: typeof p): typeof p => [x, h, z]
  const [a, b] = side > 0 ? [p, q] : [q, p]
  k.tri(a, b, up(b), tint)
  k.tri(a, up(b), up(a), tint)
}

/** Cast rainwater head and pipe. */
export function pipe(k: Kit, x: number, head: number, foot: number, z = 0.09) {
  k.box(x, head, z + 0.03, 0.3, 0.16, 0.22, lead)
  k.box(x, head - 0.15, z + 0.01, 0.19, 0.16, 0.16, lead)
  k.cyl(x, (head - 0.2 + foot) / 2, z, 0.052, 0.052, head - 0.2 - foot, lead, 8)
  for (let y = foot + 1.1; y < head - 0.5; y += 1.85) k.box(x, y, z - 0.03, 0.17, 0.07, 0.1, lead)
}

/** Weathered concrete edge under a grey metal trim. */
export function coping(k: Kit, a: number, b: number, top: number, z = 0) {
  const x = (a + b) / 2,
    w = b - a
  k.box(x, top - 0.235, z - 0.12, w, 0.09, 0.31, 'stone:#b7b4a8')
  k.box(x, top - 0.135, z - 0.105, w, 0.11, 0.35, 'stone:#a5a291')
  k.box(x, top - 0.04, z - 0.095, w, 0.08, 0.39, 'metal:#74787a')
}

type Side = 's' | 'n' | 'e' | 'w'
/** Row of plain windows from one coordinate to another along a side. */
export type Band = {
  from: number
  to: number
  low: number
  top: number
  each?: number
  cols?: number
  rows?: number
}
export type Block = {
  /** West, east, south and north edge. */
  at: [s0: number, s1: number, t0: number, t1: number]
  top: number
  wall?: Coat
  glazed?: Partial<Record<Side, Band[]>>
  /** Sides with their own elevation. */
  own?: Side[]
  trim?: string
  roof?: string
}
export const felt = '#74777a'

/** Highest neighbour over one point of the plan. */
export const topAt = (blocks: Block[], s: number, t: number, except?: Block) =>
  blocks.reduce(
    (top, b) =>
      b !== except && s > b.at[0] && s < b.at[1] && t > b.at[2] && t < b.at[3] ? Math.max(top, b.top) : top,
    -Infinity
  )

// Flat-roofed blocks of different heights. Every wall starts at the roof of
// its neighbour or in the ground, and stops where a taller neighbour begins.
export function massing(k: Kit, level: number, blocks: Block[]) {
  for (const block of blocks) {
    const {
      at: [s0, s1, t0, t1],
      top,
      glazed = {},
      own = [],
      trim = 'metal:#74787a',
    } = block
    slab(k, block.at, top - 0.07, block.roof ?? felt)
    const paint = () => block.wall ?? brick
    const sides: [Side, Spot, Spot][] = [
      ['s', [s0, t0], [s1, t0]],
      ['e', [s1, t0], [s1, t1]],
      ['n', [s1, t1], [s0, t1]],
      ['w', [s0, t1], [s0, t0]],
    ]
    for (const [side, p, q] of sides) {
      if (own.includes(side)) continue
      const flat = side === 's' || side === 'n' ? 0 : 1
      const [from, to] = [p[flat], q[flat]].sort((a, b) => a - b)
      const out = side === 's' || side === 'w' ? -0.05 : 0.05
      const line = p[1 - flat]
      const cuts = [from, to]
      for (const b of blocks)
        for (const v of [b.at[2 * flat], b.at[2 * flat + 1]]) if (v > from + 0.01 && v < to - 0.01) cuts.push(v)
      cuts.sort((a, b) => a - b)
      for (let i = 1; i < cuts.length; i++) {
        const [a, b] = [cuts[i - 1], cuts[i]]
        if (b - a < 0.02) continue
        const mid = (a + b) / 2
        const next = flat ? topAt(blocks, line + out, mid, block) : topAt(blocks, mid, line + out, block)
        if (next > top - 0.02) continue
        const base = next > -Infinity ? next - 0.1 : undefined
        const turned = p[flat] > q[flat]
        const spot = (v: number): Spot => (flat ? [line, v] : [v, line])
        const holes: [number, Band, number][] = []
        for (const band of glazed[side] ?? []) {
          const { each = 1.3 } = band
          const n = Math.max(1, Math.round((band.to - band.from) / each))
          const w = (band.to - band.from) / n
          for (let j = 0; j < n; j++) {
            const at = band.from + (j + 0.5) * w
            if (at - w / 2 > a + 0.1 && at + w / 2 < b - 0.1 && band.low > (base ?? 0))
              holes.push([turned ? b - at : at - a, band, w])
          }
        }
        wall(k, level, spot(turned ? b : a), spot(turned ? a : b), top, {
          base,
          paint,
          draw: (w) => {
            k.box(w / 2, top - 0.07, -0.08, w + 0.06, 0.14, 0.3, trim)
            for (const [x, band, wide] of holes) {
              plainLight(k, x, band.low, wide - 0.05, band.top - band.low, band.cols ?? 2, band.rows ?? 3)
              k.box(x, band.low - 0.05, 0.02, wide, 0.09, 0.14, pale)
            }
          },
        })
      }
    }
  }
}

/** Tarmac or flags beside the building, laid on the slope. */
export function paving(k: Kit, corners: Spot[], tint: string) {
  if (k.scope === 'building') return
  terrain(k, () =>
    k.convexGround(
      corners.map(([s, t]) => [s, -t]),
      -0.028,
      tint
    )
  )
}

export { coat, dim, face, panel, sheet }
