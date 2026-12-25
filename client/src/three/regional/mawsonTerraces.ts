import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { elevation, mix, type Point } from '../blocks/botolphMasonry'
import { terrain, type Kit } from '../kit'
import { nearest, roadWidth, yawOf } from '../streetPlan'
import { gableWall, iron, slate, wall, type Part } from './mawsonJoinery'

// Small ranges behind the fronts of Mawson Road and Felton Street. Every
// footprint is split into four-sided blocks with their own closed roof.
// The survey gives eaves and ridges. Rear wings are lower estimates.
export const soot = 'stock:#c6c0a4',
  gault = 'stock:#e0d3bb',
  clean = 'stock:#f6e8c8',
  red = 'brick:#a98a80',
  clay = 'brick:#a06f5f'

type Level = (x: number) => number
/** Receives the width, footing, eaves and pavement height along the wall. */
export type Paint = (w: number, base: number, h: number, grade: Level) => void

type Range = {
  /** Front left, front right, back right and back left, seen from the front. */
  plan: [Vec2, Vec2, Vec2, Vec2]
  eaves: number
  rise: number
  /** Along or across the front, hipped, falling to the front, or level. */
  ridge?: 'along' | 'across' | 'hip' | 'lean' | 'flat'
  wall: string
  roof?: string
  ridgeTile?: string
  verge?: string
  over?: number
  /** Roof carries on over the party wall at the left or right end. */
  join?: 'left' | 'right' | 'both'
  front?: Paint | false
  right?: Paint | false
  back?: Paint | false
  left?: Paint | false
  /** The painter of this gable cuts its own openings above the eaves. */
  attic?: 'front' | 'right' | 'back' | 'left'
}

const lift = ([x, z]: Vec2, y: number): Point => [x, y, z]
const off = ([x, z]: Vec2, [u, v]: Vec2, d: number): Vec2 => [x + u * d, z + v * d]
const unit = (a: Vec2, b: Vec2): Vec2 => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
}

/** Point measured in metres along the front and back from it. */
export function plot(a: Vec2, b: Vec2) {
  const [x, z] = unit(a, b)
  return (u: number, v: number): Vec2 => [a[0] + u * x + v * z, a[1] + u * z - v * x]
}

function pitched(k: Kit, r: Range, [a, b, c, d]: Range['plan'], hip: boolean) {
  const { eaves: h, rise, over = 0.16 } = r,
    tiles = r.roof ?? slate
  const depth = (Math.hypot(d[0] - a[0], d[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const drop = (over * rise) / (depth / 2)
  const verge = hip ? over : 0.07
  const along = unit(a, b),
    back = unit(b, c)
  // Carry the slates past the wall. The gutter closes the underside.
  const open = (s: number) => r.join !== 'both' && r.join !== (s < 0 ? 'left' : 'right')
  const end = (s: number) => (open(s) ? verge : 0)
  const eave = (p: Vec2, s: number, t: number) => lift(off(off(p, along, s * end(s)), back, t * over), h - drop)
  const A = eave(a, -1, -1),
    B = eave(b, 1, -1),
    C = eave(c, 1, 1),
    D = eave(d, -1, 1)
  const inset = (s: number) => (hip && open(s) ? -depth / 2 : end(s))
  const L = lift(off(mix(a, d, 0.5), along, -inset(-1)), h + rise)
  const R = lift(off(mix(b, c, 0.5), along, inset(1)), h + rise)
  const run = Math.hypot(depth / 2 + over, rise + drop)
  const slope = (p: Point, q: Point, s: Point, t: Point, near: number, far: number) => {
    k.tri(p, q, s, tiles, [
      [0, 0],
      [w, 0],
      [w - far, run],
    ])
    k.tri(p, s, t, tiles, [
      [0, 0],
      [w - far, run],
      [near, run],
    ])
  }
  const cut = (s: number) => (hip && open(s) ? depth / 2 : 0)
  slope(A, B, R, L, cut(-1), cut(1))
  slope(C, D, L, R, cut(1), cut(-1))
  const uv: Vec2[] = [
    [0, 0],
    [depth, 0],
    [depth / 2, run],
  ]
  for (const [s, p, q, top] of [
    [1, B, C, R],
    [-1, D, A, L],
  ] as const) {
    if (!open(s)) continue
    if (hip) k.tri(p, q, top, tiles, uv)
    for (const corner of [p, q])
      k.rod(...corner, ...top, hip ? 0.07 : 0.045, hip ? (r.ridgeTile ?? '#5d5b5c') : (r.verge ?? '#55524f'), 6)
  }
  k.rod(...L, ...R, 0.085, r.ridgeTile ?? clay, 6)
}

// Boarded soffit and cast-iron gutter, hiding the open edge of the slates.
export function gutter(k: Kit, w: number, h: number, over = 0.16) {
  k.box(0, h - 0.07, over / 2 - 0.02, w, 0.06, over + 0.04, '#4a4641')
  k.box(0, h - 0.1, over + 0.03, w + 0.1, 0.1, 0.1, iron)
}

export function range(k: Kit, site: Feature, r: Range) {
  const { plan, eaves: h, rise, ridge = 'along' } = r
  const [a, b, c, d] = plan
  const gable = ridge === 'along' ? 1 : ridge === 'across' ? 0 : -1
  const sides: [Vec2, Vec2, Paint | false | undefined][] = [
    [a, b, r.front],
    [b, c, r.right],
    [c, d, r.back],
    [d, a, r.left],
  ]
  const attic = ['front', 'right', 'back', 'left'].indexOf(r.attic ?? '')
  for (const [i, [p, q, paint]] of sides.entries()) {
    if (paint === false) continue
    elevation(k, site, p, q, (w, base, grade) => {
      if (paint) paint(w, base, h, grade)
      else wall(k, w, base, h, r.wall)
      if (gable >= 0 && i % 2 === gable && i !== attic)
        k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + rise, 0], r.wall)
      else if (ridge === 'lean' && i) {
        const l = i === 1 ? 0 : rise,
          s = i === 3 ? 0 : rise
        if (s) k.tri([-w / 2, h, 0], [w / 2, h, 0], [w / 2, h + s, 0], r.wall)
        if (l) k.tri([-w / 2, h, 0], i === 2 ? [w / 2, h + s, 0] : [w / 2, h, 0], [-w / 2, h + l, 0], r.wall)
      }
      if (rise && (gable < 0 ? ridge === 'hip' || i === 0 : i % 2 !== gable)) gutter(k, w, h, r.over)
    })
  }
  if (ridge === 'along' || ridge === 'hip') pitched(k, r, plan, ridge === 'hip')
  else if (ridge === 'across') pitched(k, r, [b, c, d, a], false)
  else {
    const tiles = r.roof ?? (ridge === 'flat' ? '#6d6c69' : slate)
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
      run = Math.hypot(d[0] - a[0], d[1] - a[1], rise)
    const out = unit(b, c),
      over = rise ? 0.14 : 0
    const y = h - (over * rise) / run
    const A = lift(off(a, out, -over), y),
      B = lift(off(b, out, -over), y)
    const C = lift(c, h + rise),
      D = lift(d, h + rise)
    k.tri(A, B, C, tiles, [
      [0, 0],
      [w, 0],
      [w, run],
    ])
    k.tri(A, C, D, tiles, [
      [0, 0],
      [w, run],
      [0, run],
    ])
    // A plain coping seals the head of the slope or the edge of the flat.
    for (const [p, q] of rise
      ? [
          [B, C],
          [D, A],
        ]
      : [
          [A, B],
          [B, C],
          [C, D],
          [D, A],
        ])
      k.rod(...p, ...q, 0.055, '#6a6661', 6)
  }
}

/** One storey-high wall painter with its openings listed left to right. */
export const plain =
  (
    k: Kit,
    tint: string,
    parts: (grade: Level, base: number, w: number) => Part[] = () => [],
    lining?: string
  ): Paint =>
  (w, base, h, grade) =>
    wall(k, w, base, h, tint, parts(grade, base, w), lining)

/** The same for a gable, with some of the openings above the eaves. */
export const gabled =
  (
    k: Kit,
    tint: string,
    rise: number,
    parts: (grade: Level, base: number, w: number) => Part[],
    lining?: string
  ): Paint =>
  (w, base, h, grade) =>
    gableWall(k, w, base, h, rise, tint, parts(grade, base, w), lining)

// Corbelled stack on a party line, in the frame of the front wall.
export function stack(
  k: Kit,
  x: number,
  z: number,
  foot: number,
  top: number,
  tint: string,
  pots: number,
  {
    w = 0.62,
    d = 0.3 + 0.27 * pots,
    pot = '#c9ad84',
    row = 1,
  }: { w?: number; d?: number; pot?: string; row?: number } = {}
) {
  k.box(x, (foot + top) / 2, z, w, top - foot, d, tint)
  k.box(x, top - 0.23, z, w + 0.1, 0.11, d + 0.1, tint)
  k.box(x, top - 0.1, z, w + 0.18, 0.15, d + 0.18, tint)
  k.box(x, top + 0.005, z, w + 0.05, 0.07, d + 0.05, 'stone:#77706a')
  for (let j = 0; j < row; j++)
    for (let i = 0; i < pots; i++) {
      const u = x + (j - (row - 1) / 2) * 0.3,
        v = z + (i - (pots - 1) / 2) * 0.27
      k.cyl(u, top + 0.24, v, 0.092, 0.118, 0.44, pot, 9)
      k.cyl(u, top + 0.45, v, 0.12, 0.12, 0.07, pot, 9)
      k.cyl(u, top + 0.487, v, 0.082, 0.082, 0.012, '#2f2a27', 9)
    }
}

export function pipe(k: Kit, x: number, base: number, h: number) {
  k.cyl(x, (h + base) / 2 - 0.06, 0.075, 0.042, 0.042, h - base - 0.12, iron, 7)
  k.box(x, h - 0.16, 0.1, 0.14, 0.12, 0.13, iron)
}

export function rooflight(k: Kit, x: number, y: number, z: number, pitch: number, w = 0.75, h = 1.1) {
  k.box(x, y, z, w, 0.09, h, '#4b4f53', pitch)
  k.box(
    x,
    y + 0.025 * Math.cos(pitch),
    z + 0.025 * Math.sin(pitch),
    w - 0.13,
    0.09,
    h - 0.13,
    'glass:#7f94a6',
    pitch
  )
}

// Distance from the house wall to the back of the public footway. The
// strip between them is the garden, never the pavement itself.
export function gardenDepth(way: string, a: Vec2, b: Vec2) {
  const road = region.roads.find((f) => f.id === way)!
  const edge = roadWidth(road) / 2 + 1.48
  const [x, z] = mix(a, b, 0.5),
    yaw = yawOf(a, b)
  return (u: number) => {
    const p = x + u * Math.cos(yaw),
      q = z - u * Math.sin(yaw)
    for (let d = 0; d < 6; d += 0.05) {
      const s = p + d * Math.sin(yaw),
        t = q + d * Math.cos(yaw)
      if (road.points.slice(1).some((e, i) => nearest(s, t, road.points[i], e) < edge * edge)) return d
    }
    return 0
  }
}

type Boundary = {
  /** Gap left for the path, measured along the wall. */
  gate: [number, number]
  wall?: string
  coping?: string
  height?: number
  hedge?: number
  rail?: boolean
}

// Dwarf wall, piers and hedge along the edge of a front garden. All of
// it stays behind the footway. The path runs through to the threshold.
export function garden(
  k: Kit,
  left: number,
  right: number,
  depth: Level,
  { gate: [from, to], wall: tint = 'stock:#c9bda6', coping = tint, height = 0.62, hedge = 0, rail }: Boundary
) {
  if (k.scope === 'building') return
  terrain(k, () => {
    const lay = (l: number, r: number, over: number, finish: string) => {
      const y = -0.041,
        d = depth(l) + over,
        e = depth(r) + over
      k.tri([l, y, 0], [l, y, d], [r, y, e], finish)
      k.tri([l, y, 0], [r, y, e], [r, y, 0], finish)
    }
    lay(from, to, 0.12, 'flags:#c9bba6')
    for (const [l, r] of [
      [left, from],
      [to, right],
    ]) {
      if (r - l < 0.12) continue
      lay(l, r, 0.12, 'flags:#a39d92')
      const z = (depth(l) + depth(r)) / 2 - 0.16,
        x = (l + r) / 2,
        w = r - l,
        turn = -Math.atan2(depth(r) - depth(l), w)
      if (z < 0.2) continue
      k.at(x, 0, z, turn, () => {
        const h = rail ? 0.3 : height
        k.box(0, h / 2 - 0.08, 0, w, h + 0.16, 0.215, tint)
        k.box(0, h + 0.02, 0, w + 0.02, 0.07, 0.25, coping)
        const s = l === left ? 1 : -1
        k.box(s * (w / 2 - 0.12), height / 2, 0, 0.24, height + 0.3, 0.25, tint)
        k.box(s * (w / 2 - 0.12), height + 0.17, 0, 0.29, 0.08, 0.3, coping)
        if (rail) {
          k.box(0, 0.92, 0, w - 0.2, 0.035, 0.035, iron)
          for (let i = 0; i < Math.round(w / 0.13); i++)
            k.box(((i + 0.5) / Math.round(w / 0.13) - 0.5) * (w - 0.2), 0.65, 0, 0.018, 0.62, 0.018, iron)
        }
        if (hedge && w > 1) {
          const y = (hedge + 0.2) / 2
          k.box(0, y, -0.27, w - 0.3, hedge - 0.2, 0.34, 'grass:#76905a')
          const n = Math.max(3, Math.round(w / 0.62))
          for (let i = 0; i < n; i++)
            k.ball(
              (w - 0.4) * ((i + 0.5) / n - 0.5),
              hedge - 0.18 + 0.06 * Math.sin(i * 2.3 + left),
              -0.26,
              0.4,
              0.24,
              0.27,
              i % 2 ? 'grass:#7f9b62' : 'grass:#6f8a54'
            )
        }
      })
    }
  })
}
