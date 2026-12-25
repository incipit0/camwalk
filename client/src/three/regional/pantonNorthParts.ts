import type { Feature, Vec2 } from '../../geo'
import { panel, type Opening } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import { edge, fill } from './downingWest'
import { coat } from './homeFinish'
import { pitched } from './placeParts'
import {
  arc,
  band,
  black,
  face,
  flush,
  head,
  lead,
  leaf,
  sash,
  strip,
  wall,
  white,
} from './trumpingtonRowParts'

// Shared by the painted fronts of Lensfield Road, Saxon Street and Panton Street.
// Everything is in metres in the frame of one wall: +X runs from its left end as
// seen from outdoors, +Z faces outdoors and Y starts at the ground of the building.
/** A finish of the house kit for these painters, so that both draw the same brick. */
export const like = (finish: string) => coat(finish).tint
export const brown = like('gault:#93866f'),
  yellow = like('gault:#b29c6c'),
  buff = like('gault:#ad9a74'),
  gauged = like('gault:#a4977c'),
  render = '#e9e4d6',
  slates = like('slate:#65686e'),
  ledge = '#e4dfd2',
  foot = -0.35

type Look = NonNullable<Parameters<typeof sash>[2]> & {
  /** Flat brick or stone head over each opening, and its height. */
  arch?: string
  high?: number
}
/** Openings in a grid: middles along the wall, one width, then sill and head of every storey. */
export const grid = (xs: number[], w: number, rows: Vec2[], depth = 0.12): Opening[] =>
  xs.flatMap((x) => rows.map(([low, top]) => ({ x, w, sill: low, head: top, depth })))

/** Even middles for n bays between two margins of a wall. */
export const bays = (w: number, n: number, margin = w / n / 2) =>
  Array.from({ length: n }, (_, i) => margin + (n > 1 ? (i * (w - 2 * margin)) / (n - 1) : 0))

/** One wall between two local points with sashes in its openings. `paint` adds to it in its own frame. */
export function side(
  k: Kit,
  p: Vec2,
  q: Vec2,
  [low, high]: Vec2,
  finish: string,
  openings: (w: number) => Opening[] = () => [],
  look: Look = {},
  paint?: (w: number) => void
) {
  face(k, p, q, (w) => {
    const holes = openings(w)
    wall(k, [0, w], [low, high], finish, holes, '#b8ab93')
    for (const [i, o] of holes.entries()) {
      sash(k, o, { blind: i % 5 === 2 ? 0.4 : 0, ...look })
      if (look.arch) head(k, o, look.high ?? 0.28, look.arch)
    }
    paint?.(w)
  })
}

/** Plain rear wall with windows drawn flat. */
export function rear(k: Kit, p: Vec2, q: Vec2, heights: Vec2, finish: string, n: number, floors: Vec2[]) {
  face(k, p, q, (w) => {
    wall(k, [0, w], heights, finish)
    for (const [i, x] of bays(w, n).entries())
      for (const [y, h] of floors) flush(k, x, y + (i % 3 === 1 ? 0.25 : 0), 0.95, h - (i % 3 === 1 ? 0.25 : 0))
  })
}

/** Pitched roof over a rectangle in the present frame. `across` turns the ridge to run away from the front. */
export function roof(
  k: Kit,
  [l, r, back, front]: [number, number, number, number],
  [eaves, ridge]: Vec2,
  options: { finish?: string; wall?: string; hips?: Vec2; over?: number; trim?: string; across?: boolean } = {}
) {
  const { across, finish = slates, wall: gable = brown, hips, over = 0.35, trim = '#dcd7ca' } = options,
    [w, d] = [(r - l) / 2, (front - back) / 2]
  k.at((l + r) / 2, 0, (back + front) / 2, across ? Math.PI / 2 : 0, () =>
    pitched(k, {
      w: across ? d : w,
      d: across ? w : d,
      eaves,
      ridge,
      finish,
      wall: gable,
      hips,
      over,
      trim,
    })
  )
}

type Bay = {
  /** Middle of the arch, and what stands in it. */
  x: number
  kind: 'window' | 'doors'
  shutters?: string
  paint?: string
}
const half = 1.4,
  spring = 4.98,
  recess = 0.11,
  /** Front doors stand on a basement. */
  step = 1.12

/**
 * The blank arcade of Downing Terrace. Every arch is a shallow recess from the plinth up, over a sash
 * and a small one above it, or over a pair of front doors and two quarter-round windows.
 */
export function arcade(k: Kit, [l, r]: Vec2, top: number, finish: string, ring: string, row: Bay[]) {
  const holes = row.flatMap(({ x, kind }): Opening[] =>
    kind === 'window'
      ? [
          { x, w: 0.98, sill: 1.95, head: 3.85, depth: 0.1 },
          { x, w: 1.05, sill: 4.92, head: 6.02, depth: 0.1 },
          { x, w: 0.95, sill: 0.08, head: 0.72, depth: 0.1 },
        ]
      : [{ x, w: 2.42, sill: step, head: 3.52, depth: 0.16 }]
  )
  k.at(0, 0, -recess, 0, () => {
    wall(k, [l, r], [foot, top], finish, holes, '#cfc8b8')
    for (const o of holes) {
      if (o.w > 2) continue
      sash(k, o, { up: o.sill < 1 ? 1 : 2, sill: ledge, blind: o.sill > 4 && o.x % 3 > 1.6 ? 0.45 : 0 })
      if (o.sill > 1) head(k, o, 0.24, ring, { rise: o.sill > 4 ? 0.1 : 0 })
    }
    for (const bay of row) bay.kind === 'doors' ? doors(k, bay) : shutters(k, bay)
  })
  // Piers between the arches, with the wall above them
  const ends = [l, ...row.flatMap(({ x }) => [x - half, x + half]), r]
  for (let i = 0; i < ends.length; i += 2) {
    const [a, b] = [ends[i], ends[i + 1]]
    k.box((a + b) / 2, (foot + top) / 2, -recess / 2, b - a, top - foot, recess, finish)
    k.box((a + b) / 2, 0.42, -recess / 2, b - a + 0.03, 0.9 + 0.7, recess + 0.05, render)
    k.box((a + b) / 2, spring - 0.02, -recess / 2, b - a + 0.04, 0.09, recess + 0.06, ring)
  }
  for (const { x } of row) {
    const curve = arc(x, spring, half, half * 0.99, 0, 12)
    strip(
      k,
      curve,
      curve.map(([u]) => [u, top]),
      0,
      finish
    )
    strip(k, curve, arc(x, spring, half, half * 0.99, 0.23, 12), 0.012, ring)
    curve.slice(1).forEach(([u, v], i) => {
      const [s, t] = curve[i]
      k.tri([s, t, -recess], [u, v, -recess], [u, v, 0], finish)
      k.tri([s, t, -recess], [u, v, 0], [s, t, 0], finish)
    })
    panel(k, x, 0.42, -recess + 0.012, 2 * half, 1.6, render)
  }
}

function shutters(k: Kit, { x, shutters: tint }: Bay) {
  if (!tint) return
  for (const s of [-1, 1]) {
    k.box(x + s * 0.8, 2.9, 0.035, 0.52, 1.9, 0.05, tint)
    for (const y of [2.42, 3.38]) k.box(x + s * 0.8, y, 0.065, 0.36, 0.78, 0.015, tint)
  }
}

/** Two front doors in one white frame below a lead hood, and the half-round window over them. */
function doors(k: Kit, { x, paint = black }: Bay) {
  k.box(x, 3.42, -0.05, 2.42, 0.2, 0.2, white)
  for (const at of [-1.13, 0, 1.13]) k.box(x + at, (step + 3.42) / 2, -0.05, at ? 0.16 : 0.3, 2.3, 0.2, white)
  for (const s of [-1, 1]) leaf(k, x + s * 0.6, step, -0.1, 0.88, 2.2, paint, [0.34, 0.44, 0.22])
  k.box(x, 3.64, 0.24, 2.9, 0.1, 0.62, lead)
  k.box(x, step - 0.08, 0.02, 2.5, 0.16, 0.34, 'stone:#cfc6b3')
  const flat = arc(x, 4.86, 1.18, 1.14, 0, 12)
  strip(
    k,
    flat.map(([u]) => [u, 4.86]),
    flat,
    0.012,
    white
  )
  const glass = arc(x, 4.93, 1.08, 1.0, 0, 12)
  strip(
    k,
    glass.map(([u]) => [u, 4.93]),
    glass,
    0.022,
    'glass:#3a4654'
  )
  k.box(x, 5.42, 0.02, 0.24, 1.14, 0.05, white)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.44, 5.36, 0.028, 0.025, 0.98, 0.012, white)
    k.box(x + s * 0.74, 5.28, 0.028, 0.025, 0.78, 0.012, white)
  }
  k.box(x, 5.36, 0.028, 1.98, 0.03, 0.012, white)
  k.box(x, 4.8, 0.05, 2.5, 0.1, 0.12, ledge)
}

/** Stone steps up to a raised door, with a plain rail down each side. */
export function stairs(k: Kit, x: number, wide: number, high: number, ground: number, rail: string) {
  const n = Math.max(1, Math.round((high - ground) / 0.18)),
    rise = (high - ground) / n
  for (let i = 0; i < n; i++)
    k.box(
      x,
      (ground - 0.3 + high - i * rise) / 2,
      0.17 + 0.29 * i,
      wide,
      high - i * rise - ground + 0.3,
      0.3,
      'stone:#cdc4b1'
    )
  const out = 0.29 * n
  for (const s of [-1, 1]) {
    const u = x + s * (wide / 2 - 0.06)
    k.rod(u, high + 0.92, 0.1, u, ground + 0.95, out, 0.022, rail, 6)
    k.rod(u, high, 0.1, u, high + 0.92, 0.1, 0.018, rail, 6)
    k.rod(u, ground, out, u, ground + 0.95, out, 0.018, rail, 6)
  }
}

/** Outline of a gable with straight sides, hollow shoulders and a round head, anticlockwise from its left foot. */
function curved(x: number, half: number, low: number, top: number): Vec2[] {
  const r = half * 0.58,
    centre = top - r,
    shoulder = centre - (half - r) * 0.95
  const right: Vec2[] = [[half, low]]
  for (let i = 0; i <= 5; i++) {
    const t = (i / 5) * (Math.PI / 2)
    right.push([half - (half - r) * Math.sin(t), centre - (centre - shoulder) * Math.cos(t)])
  }
  for (let i = 1; i <= 5; i++) {
    const t = (i / 6) * (Math.PI / 2)
    right.push([r * Math.cos(t), centre + r * Math.sin(t)])
  }
  return [
    ...right.map(([u, y]): Vec2 => [x + u, y]),
    [x, top],
    ...right.reverse().map(([u, y]): Vec2 => [x - u, y]),
  ]
}

/** Shaped brick gable in front of the plain one of the house, with a coping and an attic window. */
export function dutchGable(
  k: Kit,
  site: { x: number; half: number; low: number; top: number },
  {
    brick,
    coping,
    window: [w, h, y],
    round,
  }: { brick: string; coping: string; window: [number, number, number]; round?: string }
) {
  const { x, half, low, top } = site,
    [back, front] = [-0.2, 0.27]
  const outline = curved(x, half, low, top)
  fill(k, outline, front, brick)
  k.at(x, 0, back, Math.PI, () => fill(k, outline.map(([u, v]): Vec2 => [x - u, v]).reverse(), 0, brick))
  edge(k, outline, back, front, brick)
  // Coping along the curve, from one foot to the other
  outline.slice(1).forEach(([u, v], i) => {
    const [s, t] = outline[i],
      run = Math.hypot(u - s, v - t)
    if (run > 0.02 && i < outline.length - 1)
      k.box(
        (s + u) / 2,
        (t + v) / 2,
        (back + front) / 2,
        run + 0.05,
        0.09,
        front - back + 0.12,
        coping,
        0,
        0,
        Math.atan2(v - t, u - s)
      )
  })
  const z = front
  k.box(x, y + h / 2, z, w + 0.18, h + 0.16, 0.07, white)
  panel(k, x, y + h / 2, z + 0.045, w - 0.04, h - 0.04, 'glass:#3a4654')
  k.box(x, y + h / 2, z + 0.05, w, 0.06, 0.03, white)
  if (w > 1.1) k.box(x, y + h / 2, z + 0.05, 0.1, h, 0.03, white)
  k.box(x, y - 0.1, z + 0.05, w + 0.34, 0.12, 0.18, ledge)
  if (round) {
    const curve = arc(x, y + h + 0.1, w / 2 + 0.08, w / 2 + 0.02, 0, 8)
    strip(
      k,
      curve.map(([u]) => [u, y + h + 0.1]),
      curve,
      z + 0.02,
      brick
    )
    strip(k, curve, arc(x, y + h + 0.1, w / 2 + 0.08, w / 2 + 0.02, 0.16, 8), z + 0.03, round)
  } else band(k, [x - w / 2 - 0.2, x + w / 2 + 0.2], [y + h + 0.1, y + h + 0.32], z + 0.03, ledge)
}

/** Ground beside a wall in the frame of `fronted`, or 0 in a single export. */
export type Grade = (x: number, z?: number) => number
export type Painter = (k: Kit, site: Feature) => void
