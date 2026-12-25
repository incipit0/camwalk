import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// The house style of the estate at Bradrushe Fields, about 1990. Colours and
// details follow the photograph on page 7 of the January 2024 conservation
// area appraisal. Opening sizes follow the November 2020 drawings of No. 3.
//
//   plot(k, site, edge, (p) => {
//     range(p, { x: [0, 14], z: [-7, 0], eaves: 5, ridge: 8.2, front: [light(1, 3.5), door(4)] })
//   })
//
// Local X runs along the chosen map edge, left to right seen from outdoors.
// Local Z is outdoors, so the house stands at negative Z. Heights start at
// the building floor.
export const buff = 'stock:#efd3a0',
  brown = 'stock:#dcab8c',
  timber = 'matte:#3b2a20',
  gutter = 'metal:#1f2021',
  verge = 'matte:#cfc3ae',
  lead = 'metal:#a7acb0',
  ridgeTile = 'matte:#ad6540',
  glass = 'glass:#46505a'
// The slate scan is dark. Lift it to fired clay where the tiles are painted.
const pantile = 'slate:#ff9760',
  clay = 2.55

export type Plot = { k: Kit; level: number; base: number }
export type Side = 'front' | 'right' | 'back' | 'left'
type Rect = { x: Vec2; z: Vec2 }
/** A real recess in a wall. X is its left edge. Without `y` it starts at the ground outside. */
export type Opening = {
  x: number
  y?: number
  w: number
  head: number
  depth: number
  sill?: boolean
  back: (k: Kit, w: number, h: number) => void
}
type Openings = Partial<Record<Side, Opening[]>>
type Hole = Omit<Opening, 'y' | 'head'> & { y: number; h: number }

const sides: Side[] = ['front', 'right', 'back', 'left']
const beside = (side: Side, step: number) => sides[(sides.indexOf(side) + step + 4) % 4]
const box = (w: number, h: number): Vec2[] => [
  [0, 0],
  [w, 0],
  [w, h],
  [0, h],
]

/** Work in the frame of one map edge of a home. */
export function plot(k: Kit, site: Feature, edge: number, paint: (p: Plot) => void) {
  const level = foundationLevel(site),
    ring = site.points,
    a = ring[edge],
    b = ring[(edge + 1) % ring.length]
  const base =
    k.scope === 'building'
      ? -0.12
      : Math.min(...ring.map((p, i) => wallProfile(p, ring[(i + 1) % ring.length], level, -0.12).base)) - 0.1
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint({ k, level, base }))
}

/** Work on one side of a rectangle. X starts at the left corner seen from outdoors. */
export function onSide({ k }: Plot, { x: [l, r], z: [n, s] }: Rect, side: Side, paint: (w: number) => void) {
  const ring: Vec2[] = [
    [l, s],
    [r, s],
    [r, n],
    [l, n],
  ]
  const i = sides.indexOf(side),
    a = ring[i],
    b = ring[(i + 1) % 4]
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}

/** A face in the local XY plane with lined holes. */
function pierced(k: Kit, outline: Vec2[], finish: string, holes: Hole[]) {
  const ring = outline.map((p) => new Vector2(...p))
  const cuts = holes.map(({ x, y, w, h }) => box(w, h).map(([u, v]) => new Vector2(x + u, y + v)))
  const all = [ring, ...cuts].flat()
  for (const face of ShapeUtils.triangulateShape(ring, cuts)) {
    const [a, b, c] = face.map((i) => all[i])
    const turn = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
    if (Math.abs(turn) < 1e-6) continue
    const p = turn > 0 ? [a, b, c] : [a, c, b]
    const [q, r, s] = p.map(({ x, y }): P3 => [x, y, 0])
    k.tri(
      q,
      r,
      s,
      finish,
      p.map(({ x, y }): Vec2 => [x, y])
    )
  }
  for (const { x, y, w, h, depth: d, back } of holes) {
    const r = x + w,
      t = y + h
    for (const [a, b, c, e] of [
      [x, y, r, y],
      [r, y, r, t],
      [r, t, x, t],
      [x, t, x, y],
    ])
      sheet(
        k,
        [
          [a, b, 0],
          [c, e, 0],
          [c, e, -d],
          [a, b, -d],
        ],
        finish
      )
    k.at(x, y, -d, 0, () => back(k, w, h))
  }
}
const pane = (k: Kit, w: number, h: number) =>
  sheet(
    k,
    box(w, h).map(([x, y]): P3 => [x, y, 0]),
    glass
  )

/** A dark casement with its lights side by side. `bars` adds small panes at the top. */
function casement(k: Kit, w: number, h: number, lights: number, bars = false, tint = timber) {
  const e = 0.06,
    size = (w - e * (lights + 1)) / lights,
    split = bars ? [0.64, 0.36] : [1]
  const holes: Hole[] = []
  for (let i = 0; i < lights; i++) {
    let y = e
    for (const share of split) {
      const tall = (h - e * 2 - 0.035 * (split.length - 1)) * share
      holes.push({ x: e + i * (size + e), y, w: size, h: tall, depth: 0.035, back: pane })
      y += tall + 0.035
    }
  }
  pierced(k, box(w, h), tint, holes)
}

/** Casement of one, two or three 0.58 m lights. Sill at y. */
export const light = (x: number, y: number, lights = 2, h = 1.12, bars = false): Opening => ({
  x,
  y,
  w: [0.58, 1.16, 1.76][lights - 1],
  head: y + h,
  depth: 0.09,
  sill: true,
  back: (k, w, h) => casement(k, w, h, lights, bars),
})

/** Full-height garden doors. */
export const glazedDoors = (x: number, w: number, lights = 3): Opening => ({
  x,
  w,
  head: 2.2,
  depth: 0.1,
  back: (k, w, h) => casement(k, w, h, lights),
})

/** Front door and side light in a deep recess 1.26 m wide. */
export const door = (x: number, paint = timber, depth = 0.6): Opening => ({
  x,
  w: 1.26,
  head: 2.2,
  depth,
  back: (k, w, h) => {
    const leaf = 0.86,
      e = 0.06
    pierced(k, box(w, h), timber, [
      { x: e, y: 0.1, w: w - leaf - e * 3, h: h - 0.16, depth: 0.03, back: pane },
      {
        x: w - leaf - e,
        y: 0.1,
        w: leaf,
        h: h - 0.16,
        depth: 0.04,
        back: (k, w, h) => {
          const half = (w - 0.33) / 2
          const panels = [0.11, 0.22 + half].flatMap((x): Hole[] => [
            { x, y: 0.95, w: half, h: h - 1.08, depth: 0.015, back: pane },
            {
              x,
              y: 0.16,
              w: half,
              h: 0.62,
              depth: 0.015,
              back: (k, w, h) => pierced(k, box(w, h), paint, []),
            },
          ])
          pierced(k, box(w, h), paint, panels)
          k.box(0.06, 0.95, 0.03, 0.04, 0.14, 0.05, 'metal:#b9b4a6')
        },
      },
    ])
    k.box(w / 2, 0.02, depth / 2, w - 0.01, 0.1, depth + 0.2, 'stone:#a89c8b')
  },
})

/** Wide ribbed garage door. */
export const vehicle = (x: number, w = 4.3, paint = timber): Opening => ({
  x,
  w,
  head: 2.12,
  depth: 0.14,
  back: (k, w, h) => {
    pierced(k, box(w, h), paint, [])
    boards(k, 0, h, 0.12, paint, () => [0, w])
  },
})

/** Overlapped boards on the local XY plane. `span` gives the ends at each height. */
export function boards(
  k: Kit,
  from: number,
  to: number,
  step: number,
  finish: string,
  span: (y: number) => Vec2,
  gap?: { x: number; w: number; y: number; h: number }
) {
  const rows = [from, to]
  for (let y = from + step; y < to - 0.02; y += step) rows.push(y)
  if (gap) rows.push(gap.y, gap.y + gap.h)
  rows.sort((a, b) => a - b)
  rows.slice(1).forEach((t, i) => {
    const y = rows[i]
    if (t - y < 0.005) return
    const [l, r] = span(y),
      [m, q] = span(t),
      mid = (y + t) / 2
    const open = gap && mid > gap.y && mid < gap.y + gap.h
    const runs = open
      ? [
          [l, gap.x, gap.x, m],
          [gap.x + gap.w, r, q, gap.x + gap.w],
        ]
      : [[l, r, q, m]]
    for (const [a, b, c, d] of runs) {
      const p: P3[] = [
        [a, y, 0.028],
        [b, y, 0.028],
        [c, t, 0.006],
        [d, t, 0.006],
      ]
      k.tri(p[0], p[1], p[2], finish, undefined, [1.15, 1.15, 0.55])
      if (c - d > 0.01) k.tri(p[0], p[2], p[3], finish, undefined, [1.15, 0.55, 0.55])
    }
  })
}

/** One brick wall of any outline, with its openings, in the frame of onSide. */
export function elevation({ k, level }: Plot, outline: Vec2[], brick: string, openings: Opening[] = []) {
  const holes = openings.map(({ y, head, ...rest }): Hole => {
    const floor = y ?? (k.scope === 'building' ? 0 : k.ground(rest.x + rest.w / 2, 0.35) - level)
    return { ...rest, y: floor, h: head - floor }
  })
  pierced(k, outline, brick, holes)
  for (const { x, y, w, sill } of holes) if (sill) k.box(x + w / 2, y - 0.05, 0.005, w + 0.06, 0.1, 0.07, brick)
}

/**
 * Pantiles with real rolls. The eaves run along X from 0 to `w` at Z 0, and
 * the slope climbs `run` metres towards -Z. `cut` shortens the ridge at a hip.
 */
export function tiles(k: Kit, w: number, run: number, low: number, high: number, cut: Vec2 = [0, 0]) {
  const rise = high - low,
    pitch = Math.hypot(run, rise),
    n = Math.max(1, Math.round(w / 0.29))
  // Pan and both sides of the roll: start, lift and tone.
  const roll = [
    [0, 0, 0.84],
    [0.44, 0, 1.08],
    [0.74, 0.055, 0.92],
  ]
  const top = (x: number) => Math.min(1, cut[0] ? x / cut[0] : 1, cut[1] ? (w - x) / cut[1] : 1)
  const spot = (x: number, t: number, lift: number): P3 => [
    x,
    low + t * rise + (lift * run) / pitch,
    -t * run + (lift * rise) / pitch,
  ]
  // One slate spans one tile width, and three courses make a tile's length.
  const uv = (x: number, t: number): Vec2 => [0.2 + x * 0.55, 0.03 + t * pitch * 0.33]
  for (let i = 0; i < n; i++) {
    const at = (j: number): [number, number] =>
      j < roll.length ? [((i + roll[j][0]) * w) / n, roll[j][1]] : [((i + 1) * w) / n, 0]
    roll.forEach(([, , tone], j) => {
      const [x, p] = at(j),
        [X, P] = at(j + 1),
        t = Math.max(0, top(x)),
        T = Math.max(0, top(X))
      const v = clay * tone * (1 + (((i * 37) % 11) - 5) * 0.012)
      if (T > 0.004)
        k.tri(spot(x, 0, p), spot(X, 0, P), spot(X, T, P), pantile, [uv(x, 0), uv(X, 0), uv(X, T)], [v, v, v])
      if (t > 0.004)
        k.tri(spot(x, 0, p), spot(X, T, P), spot(x, t, p), pantile, [uv(x, 0), uv(X, T), uv(x, t)], [v, v, v])
    })
    // Close the open end of each roll above the gutter.
    k.tri(spot(at(1)[0], 0, 0), spot(at(3)[0], 0, 0), spot(at(2)[0], 0, 0.055), ridgeTile)
  }
}

const over = 0.2,
  lap = 0.07
/** Tiles, soffit and gutter above the wall in the current onSide frame. */
function eavesSlope(k: Kit, w: number, run: number, eaves: number, top: number, [l, r]: Vec2, ends: Vec2) {
  const slope = (top - eaves) / run,
    low = eaves - slope * over,
    a = -ends[0],
    b = w + ends[1],
    mid = (a + b) / 2
  k.at(a, 0, over, 0, () => tiles(k, b - a, run + over, low, top, [l, r]))
  sheet(
    k,
    [
      [a, eaves - 0.01, 0],
      [b, eaves - 0.01, 0],
      [b, low - 0.01, over],
      [a, low - 0.01, over],
    ],
    timber
  )
  k.box(mid, low - 0.06, over - 0.03, b - a, 0.13, 0.03, timber)
  k.rod(a, low - 0.02, over + 0.05, b, low - 0.02, over + 0.05, 0.055, gutter, 6)
}
const hipLine = (k: Kit, x: number, y: number, z: number, X: number, Y: number, Z: number) =>
  k.rod(x, y + 0.03, z, X, Y + 0.03, Z, 0.085, ridgeTile, 6)

/** A sloping strip on a wall, such as a mortared verge or a lead flashing. */
export function rake(
  k: Kit,
  [x, y]: Vec2,
  [X, Y]: Vec2,
  { z = 0.03, h = 0.075, d = 0.06, finish = verge } = {}
) {
  k.box((x + X) / 2, (y + Y) / 2, z, Math.hypot(X - x, Y - y), h, d, finish, 0, 0, Math.atan2(Y - y, X - x))
}

export type Range = Rect &
  Openings & {
    eaves: number
    ridge: number
    /** Direction of the ridge. */
    along?: 'x' | 'z'
    /** Sides where the roof is hipped. The others end in a brick gable. */
    hips?: Side[]
    /** Sides wholly inside another range. */
    joined?: Side[]
    brick?: string
  }
/** A rectangular block with a pitched roof. Set a lower block 0.3 m back so its eaves die into the taller one. */
export function range(p: Plot, r: Range) {
  const { x, z, eaves, ridge, along = 'x', hips = [], joined = [], brick = buff } = r,
    { k, base } = p
  const deep = along === 'x' ? z[1] - z[0] : x[1] - x[0],
    half = deep / 2,
    low = eaves - ((ridge - eaves) / half) * over
  for (const side of sides) {
    const end = (along === 'x') === (side === 'left' || side === 'right'),
      hip = hips.includes(side)
    onSide(p, r, side, (w) => {
      if (end && !hip) {
        if (joined.includes(side)) return
        const outline: Vec2[] = [
          [0, base],
          [w, base],
          [w, low],
          [w + over, low],
          [half, ridge],
          [-over, low],
          [0, low],
        ]
        elevation(p, outline, brick, r[side])
        for (const s of [-1, 1]) {
          rake(k, [half + s * (half + over), low + 0.02], [half, ridge + 0.02])
          // A corbel closes the end of the eaves.
          k.box(half + s * (half + over / 2), low - 0.14, -0.13, over, 0.28, 0.24, brick)
        }
        return
      }
      if (!joined.includes(side))
        elevation(
          p,
          box(w, 1).map(([u, v]): Vec2 => [u, v ? eaves : base]),
          brick,
          r[side]
        )
      const cut = [-1, 1].map((s) => (hip || hips.includes(beside(side, s)) ? half + over : 0)) as Vec2
      eavesSlope(k, w, half, eaves, ridge, cut, cut.map((c) => (c ? over : lap)) as Vec2)
      if (hip) return
      const [l, q] = cut.map((c) => (c ? half : -lap))
      if (cut[0]) hipLine(k, -over, low, over, half, ridge, -half)
      if (cut[1]) hipLine(k, w + over, low, over, w - half, ridge, -half)
      if (side === (along === 'x' ? 'front' : 'right'))
        k.rod(l, ridge + 0.03, -half, w - q, ridge + 0.03, -half, 0.11, ridgeTile, 8)
    })
  }
}

type End = 'verge' | 'hip' | 'corner' | 'wall'
export type LeanTo = Rect &
  Openings & {
    /** Side with the eaves. The opposite side stands against a taller wall. */
    low: Side
    eaves: number
    top: number
    /**
     * Left and right ends seen from the low side. `corner` meets a second
     * lean-to at a hip, and `wall` stops against another building.
     */
    ends?: [End, End]
    brick?: string
  }
/** A single-pitch room against a wall. */
export function leanTo(p: Plot, r: LeanTo) {
  const { low: side, eaves, top, ends = ['verge', 'verge'], brick = buff } = r,
    { k, base } = p
  const deep = side === 'front' || side === 'back' ? r.z[1] - r.z[0] : r.x[1] - r.x[0],
    foot = eaves - ((top - eaves) / deep) * over
  const cut = ends.map((e) => (e === 'hip' || e === 'corner' ? deep + over : 0)) as Vec2
  onSide(p, r, side, (w) => {
    elevation(
      p,
      box(w, 1).map(([u, v]): Vec2 => [u, v ? eaves : base]),
      brick,
      r[side]
    )
    eavesSlope(
      k,
      w,
      deep,
      eaves,
      top,
      cut,
      ends.map((e, i) => (cut[i] ? over : e === 'wall' ? 0 : lap)) as Vec2
    )
    if (cut[0]) hipLine(k, -over, foot, over, deep, top, -deep)
    if (cut[1]) hipLine(k, w + over, foot, over, w - deep, top, -deep)
    const [a, b] = [cut[0] && deep, w - (cut[1] && deep)]
    k.box((a + b) / 2, top + 0.05, -deep + 0.03, b - a, 0.16, 0.05, lead)
  })
  ends.forEach((end, i) => {
    if (end === 'corner' || end === 'wall') return
    const next = beside(side, i ? 1 : -1)
    // Mirror the outline so that the taller wall lies at the far end.
    const flip = (points: Vec2[]) => (i ? points : points.map(([u, v]): Vec2 => [deep - u, v]).reverse())
    onSide(p, r, next, () => {
      if (end === 'hip') {
        elevation(
          p,
          box(deep, 1).map(([u, v]): Vec2 => [u, v ? eaves : base]),
          brick,
          r[next]
        )
        eavesSlope(
          k,
          deep,
          deep,
          eaves,
          top,
          i ? [deep + over, 0] : [0, deep + over],
          i ? [over, 0] : [0, over]
        )
        return
      }
      const outline: Vec2[] = [
        [0, base],
        [deep, base],
        [deep, top],
        [-over, foot],
        [0, foot],
      ]
      elevation(p, flip(outline), brick, r[next])
      const [a, b] = flip([
        [-over, foot + 0.02],
        [deep, top + 0.02],
      ])
      rake(k, a, b)
      k.box(i ? -over / 2 : deep + over / 2, foot - 0.14, -0.13, over, 0.28, 0.24, brick)
    })
  })
}

/** Stack outside the wall of the current onSide frame, with one pot. */
export function outerStack({ k, base }: Plot, x: number, top: number, brick = buff, w = 0.8, d = 0.6) {
  k.box(x, (top + base) / 2, d / 2 - 0.02, w, top - base, d, brick)
  k.box(x, top - 0.2, d / 2 - 0.02, w + 0.08, 0.16, d + 0.08, brick)
  k.box(x, top + 0.02, d / 2 - 0.02, w - 0.06, 0.06, d - 0.06, 'stone:#b8ad9b')
  k.cyl(x, top + 0.2, d / 2 - 0.02, 0.1, 0.12, 0.34, ridgeTile, 10)
}

/** Downpipe on the wall of the current onSide frame, from its eaves to the ground. */
export function downpipe({ k, base }: Plot, x: number, eaves: number) {
  k.rod(x, base, 0.07, x, eaves - 0.45, 0.07, 0.04, gutter, 6)
  k.rod(x, eaves - 0.45, 0.07, x, eaves - 0.22, over + 0.04, 0.04, gutter, 6)
}

/** Flush roof window on the slope above the current wall. `up` is measured in plan. */
export function rooflight(k: Kit, x: number, up: number, { eaves, slope }: { eaves: number; slope: number }) {
  const tilt = Math.atan(slope)
  k.box(x, eaves + slope * up + 0.07, -up + 0.02, 0.8, 0.12, 1, 'metal:#35373a', tilt)
  k.box(x, eaves + slope * up + 0.09, -up + 0.03, 0.62, 0.12, 0.8, 'glass:#5e6c78', tilt)
}

/** Flat-topped dormer on the slope above the current wall. */
export function dormer(
  k: Kit,
  x: number,
  w: number,
  h: number,
  up: number,
  { eaves, slope }: { eaves: number; slope: number }
) {
  const y = eaves + slope * up + 0.08,
    back = up + (h + 0.08) / slope,
    t = y + h
  k.at(x, y, -up, 0, () => casement(k, w, h, 2))
  k.tri([x, y, -up], [x, t, -up], [x, t, -back], timber)
  k.tri([x + w, y, -up], [x + w, t, -back], [x + w, t, -up], timber)
  k.box(x + w / 2, t + 0.04, -(up + back) / 2 + 0.06, w + 0.2, 0.09, back - up + 0.12, 'metal:#55595c')
  const tilt = Math.atan(slope),
    run = Math.hypot(back - up, h)
  for (const s of [x - 0.09, x + w + 0.09])
    k.box(s, (y + t) / 2 - 0.02, -(up + back) / 2, 0.18, 0.05, run, lead, tilt)
  k.box(x + w / 2, y - 0.09, -up + 0.1, w + 0.36, 0.05, 0.28, lead, tilt)
}

/** Dark climbing trellis against the wall of the current onSide frame. */
export function trellis(k: Kit, x: number, w = 0.45, from = 0.15, to = 2.15) {
  for (const s of [-1, 0, 1])
    k.box(x + s * (w / 2 - 0.02), (from + to) / 2, 0.05, 0.035, to - from, 0.03, timber)
  for (let y = from + 0.05; y < to; y += 0.22) k.box(x, y, 0.07, w, 0.03, 0.02, timber)
}
