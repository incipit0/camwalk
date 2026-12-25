import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { walkHeight } from '../../walkHeight'
import { face as groundFace } from '../eddingtonGround'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import {
  boardFence,
  cycleStand,
  gardenWall,
  lampColumn,
  pave,
  pitched,
  sheet,
  shrub,
  threshold,
  walls,
  type P3,
} from '../placeParts'
import { thicket } from '../ruralParts'
import {
  beside,
  bins,
  cars,
  gardens,
  hoops,
  inner,
  lamps,
  poles,
  walls as boundaries,
  type Street,
} from './plans/argyleCurve'

// Argyle Street west of the closure, David Street, Swann's Terrace and Fletcher's Terrace.
// Outlines: OpenStreetMap. Eaves, ridges and the pitch of the chimneys: Environment
// Agency 1 m lidar, December 2019.
// Fronts, bays, colours and street furniture: Geograph photographs by N Chadwick,
// 3776320 (2013), 4849967 (17 October 2015), 7639984 (3 March 2023), 7836115 and
// 7836120 (16 July 2023), and by John Sutton, 5653231 (2018), 6536660 and 6536668
// (14 July 2020), 6747117 (5 February 2021), 6991606 (15 October 2021), 8040390
// (7 May 2025), 8213423 and 8213458 (December 2025).
// https://www.geograph.org.uk/photo/6536668
// Estimated: house counts in the long rows, sizes and places of openings, most
// door colours, all rear walls, yard fences, and the position of each car and pole.

const joinery = '#e6e3da',
  black = '#26282a',
  glass = 'glass:#3d4854',
  buff = 'stock:#fff3cf',
  red = 'brick:#cf9c8c'
/** Sooty gault brick, then the same brick cleaned, pale and in the cooperative buildings. */
const sooty = 'stock:#c4c0ab',
  grimy = 'stock:#d3ceb8',
  clean = 'stock:#f7ecd2',
  pale = 'stock:#fffbe4',
  coop = 'stock:#ffe9bd'
const white = 'paintedStock:#efece3',
  cream = 'paintedStock:#ebe2cb',
  blue = 'paintedStock:#b9d0d8'

// Upright and level faces in wall space. +Z faces outdoors.
function poly(k: Kit, points: Vec2[], z: number, finish: string) {
  const [o, ...rest] = points.map(([x, y]): P3 => [x, y, z])
  for (let i = 1; i < rest.length; i++) k.tri(o, rest[i - 1], rest[i], finish)
}
const pane = (k: Kit, x: number, X: number, y: number, Y: number, z: number, finish: string) =>
  poly(
    k,
    [
      [x, y],
      [X, y],
      [X, Y],
      [x, Y],
    ],
    z,
    finish
  )
/** A course of masonry or timber standing out from depth Z to z. The wall hides its back. */
function course(
  k: Kit,
  [x, X]: Vec2,
  [y, Y]: Vec2,
  z: number,
  Z: number,
  finish: string,
  ends = false,
  under = true
) {
  pane(k, x, X, y, Y, z, finish)
  const level = (h: number, a: number, b: number) => {
    k.tri([x, h, a], [x, h, b], [X, h, b], finish)
    k.tri([x, h, a], [X, h, b], [X, h, a], finish)
  }
  level(Y, Z, z)
  if (under) level(y, z, Z)
  if (!ends) return
  for (const [u, turn] of [
    [x, -1],
    [X, 1],
  ])
    k.at(u, 0, (z + Z) / 2, (turn * Math.PI) / 2, () => pane(k, (Z - z) / 2, (z - Z) / 2, y, Y, 0, finish))
}
/** The side of a lean-to or wing at local x, facing left or right. Points give depth, then height. */
const flank = (k: Kit, x: number, turn: 1 | -1, points: Vec2[], finish: string) =>
  k.at(x, 0, 0, (turn * Math.PI) / 2, () =>
    poly(k, turn > 0 ? points.map(([z, y]): Vec2 => [-z, y]).reverse() : points, 0, finish)
  )

/** An opening by its middle, foot and size. `fill` draws the joinery at the back of it. */
type Hole = {
  x: number
  y: number
  w: number
  h: number
  deep?: number
  lining?: string
  fill: (z: number) => void
}
/** A wall with real openings, so that each window and door sits back in its reveal. */
function masonry(k: Kit, [x, X]: Vec2, [y, Y]: Vec2, finish: string, holes: Hole[]) {
  const levels = [...new Set([y, Y, ...holes.flatMap((o) => [o.y, o.y + o.h])].map((v) => +v.toFixed(4)))]
    .filter((v) => v >= y && v <= Y)
    .sort((a, b) => a - b)
  const across = [...holes].sort((a, b) => a.x - b.x)
  levels.slice(1).forEach((top, i) => {
    const foot = levels[i],
      mid = (foot + top) / 2
    let from = x
    for (const { x: u, y: v, w, h } of across) {
      if (mid < v || mid > v + h) continue
      if (u - w / 2 > from) pane(k, from, u - w / 2, foot, top, 0, finish)
      from = u + w / 2
    }
    if (X > from) pane(k, from, X, foot, top, 0, finish)
  })
  for (const { x: u, y: v, w, h, deep = 0.1, lining = joinery, fill } of holes) {
    flank(k, u - w / 2, 1, rect(-deep, 0, v, v + h), lining)
    flank(k, u + w / 2, -1, rect(-deep, 0, v, v + h), lining)
    const [l, r, t] = [u - w / 2, u + w / 2, v + h]
    k.tri([l, t, -deep], [r, t, -deep], [r, t, 0], lining)
    k.tri([l, t, -deep], [r, t, 0], [l, t, 0], lining)
    fill(-deep)
  }
}
const rect = (x: number, X: number, y: number, Y: number): Vec2[] => [
  [x, y],
  [X, y],
  [X, Y],
  [x, Y],
]

type Light = { frame?: string; tint?: string; sill?: string; bars?: number; deep?: number }
/** Sash window. The upper half stands in front of the lower one. */
function sash(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  { frame = joinery, tint = glass, sill = '#dedbd1', bars = 0, deep = 0.1 }: Light = {}
): Hole {
  return {
    x,
    y,
    w,
    h,
    deep,
    lining: frame,
    fill(z) {
      const [l, r, mid] = [x - w / 2 + 0.06, x + w / 2 - 0.06, y + h * 0.5]
      pane(k, x - w / 2, x + w / 2, y, y + h, z, frame)
      pane(k, l, r, y + 0.09, mid - 0.02, z + 0.012, tint)
      pane(k, l, r, mid + 0.02, y + h - 0.06, z + 0.026, glass)
      course(k, [l - 0.02, r + 0.02], [mid - 0.03, mid + 0.03], z + 0.045, z, frame, false, false)
      for (let i = 1; i <= bars; i++) {
        const u = l + ((r - l) * i) / (bars + 1)
        pane(k, u - 0.013, u + 0.013, y + 0.09, y + h - 0.06, z + 0.036, frame)
      }
      if (sill) course(k, [x - w / 2 - 0.07, x + w / 2 + 0.07], [y - 0.1, y], 0.06, z, sill, true)
    },
  }
}
/** Side-hung casements with one light or more. */
const casement = (
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: string,
  lights = 2,
  sill = '#9a7a5a'
): Hole => ({
  x,
  y,
  w,
  h,
  deep: 0.07,
  lining: frame,
  fill(z) {
    pane(k, x - w / 2, x + w / 2, y, y + h, z, frame)
    const size = w / lights
    for (let i = 0; i < lights; i++) {
      const u = x - w / 2 + i * size
      pane(k, u + 0.07, u + size - 0.07, y + 0.08, y + h - 0.08, z + 0.014, glass)
    }
    course(k, [x - w / 2 - 0.04, x + w / 2 + 0.04], [y - 0.07, y], 0.03, z, sill, true)
  },
})
const shade = (tint: string, light: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.min(255, Math.round(parseInt(tint.slice(i, i + 2), 16) * light))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
/** Panelled door under a fanlight, with its step. */
const doorway = (
  k: Kit,
  x: number,
  step: number,
  top: number,
  w: number,
  paint: string,
  deep = 0.12
): Hole => ({
  x,
  y: step,
  w,
  h: top - step,
  deep,
  fill(z) {
    const head = Math.min(top - 0.3, step + 2)
    pane(k, x - w / 2, x + w / 2, step, top, z, joinery)
    pane(k, x - w / 2 + 0.05, x + w / 2 - 0.05, step + 0.02, head, z + 0.014, paint)
    pane(k, x - w / 2 + 0.07, x + w / 2 - 0.07, head + 0.07, top - 0.05, z + 0.014, glass)
    const [dark, light] = [shade(paint, 0.72), shade(paint, 1.12)]
    for (const s of [-1, 1]) {
      const u = x + s * w * 0.2
      pane(k, u - 0.13, u + 0.13, step + 0.22, step + 0.82, z + 0.022, s < 0 ? dark : light)
      pane(k, u - 0.13, u + 0.13, step + 1.06, head - 0.14, z + 0.022, dark)
    }
    pane(k, x - 0.13, x + 0.13, step + 0.91, step + 0.97, z + 0.03, '#c0b796')
    course(k, [x - w / 2 - 0.05, x + w / 2 + 0.05], [step - 0.4, step], 0.2, z, 'stone:#c9c1b1', true, false)
  },
})
/** Flat arch of red and buff bricks over an opening of width w. */
function gauged(k: Kit, x: number, y: number, w: number, h = 0.27) {
  const foot = w / 2 + 0.03,
    head = w / 2 + 0.13
  poly(
    k,
    [
      [x - foot, y],
      [x + foot, y],
      [x + head, y + h],
      [x - head, y + h],
    ],
    0.014,
    red
  )
  const n = w > 0.8 ? 5 : 3
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i + 0.25) / n, (i + 0.75) / n].map((t) => t * 2 - 1)
    poly(
      k,
      [
        [x + a * foot, y],
        [x + b * foot, y],
        [x + b * head, y + h],
        [x + a * head, y + h],
      ],
      0.022,
      buff
    )
  }
}
/** A red band with a dotted course along its middle. */
function band(k: Kit, w: number, y: number, Y: number, finish = red, dots = 0.46) {
  course(k, [-w / 2, w / 2], [y, Y], 0.03, 0, finish)
  if (!dots) return
  const n = Math.round(w / dots),
    mid = (y + Y) / 2
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * w
    pane(k, u - 0.11, u + 0.11, mid - 0.04, mid + 0.04, 0.038, buff)
  }
}
/** Hexagonal clay pot, open below. */
function pot(k: Kit, x: number, y: number, z: number, tint: string, h = 0.45) {
  const ring = (r: number, h: number) =>
    Array.from(
      { length: 6 },
      (_, i): P3 => [x + r * Math.cos((i * Math.PI) / 3), y + h, z - r * Math.sin((i * Math.PI) / 3)]
    )
  const low = ring(0.13, -0.02),
    top = ring(0.105, h)
  low.forEach((p, i) => {
    const j = (i + 1) % 6
    k.tri(p, low[j], top[j], tint)
    k.tri(p, top[j], top[i], tint)
    if (i > 1) k.tri(top[0], top[i - 1], top[i], '#4d3c33')
  })
}
type Pots = { rows: 1 | 2; count: number; tint: string }
/** Chimney stack with a corbelled head. Its length lies along local X. */
function chimney(
  k: Kit,
  x: number,
  z: number,
  [w, d]: Vec2,
  y: number,
  top: number,
  brick: string,
  pots: Pots
) {
  k.box(x, (y + top) / 2, z, w, top - y, d, brick)
  k.box(x, top - 0.27, z, w + 0.1, 0.16, d + 0.1, brick)
  k.box(x, top - 0.1, z, w + 0.2, 0.2, d + 0.2, brick)
  const { rows, count, tint } = pots
  for (let i = 0; i < count; i++)
    for (let j = 0; j < rows; j++)
      pot(
        k,
        x + ((i + 0.5) / count - 0.5) * (w + 0.06),
        top,
        z + (rows - 1 ? (j - 0.5) * d * 0.5 : 0),
        tint,
        0.42 + ((i * 5 + j * 3) % 4) * 0.05
      )
}

type House = {
  brick: string
  door: string
  /** The door stands at the left of the front, as seen from the street. */
  left?: boolean
  head?: 'white' | 'gauged' | 'plain'
  /** Red bands above the ground floor and below the gutter. */
  bands?: 'both' | 'eaves' | 'none'
  /** Painted canted bay, and the finish of the round arch over the door beside it. */
  arch?: string
  bay?: boolean
  bars?: number
  casements?: boolean
  frame?: string
  /** A front of its own in place of the usual one. */
  draw?: (k: Kit, w: number, base: number, step: (x: number) => number, h: number) => void
}
/** Round brick arch. It covers the square corners at the top of the opening below. */
function roundArch(k: Kit, x: number, spring: number, r: number, deep: number, finish: string) {
  const n = 8,
    at = (i: number, r: number): Vec2 => {
      const a = (i / n) * Math.PI
      return [x + r * Math.cos(a), spring + r * Math.sin(a)]
    }
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i, r), at(i, r + 0.25), at(i + 1, r + 0.25), at(i + 1, r)]
    poly(k, [a, b, c, d], 0.03, finish)
    k.tri([a[0], a[1], 0.03], [d[0], d[1], 0.03], [d[0], d[1], -deep], finish)
    k.tri([a[0], a[1], 0.03], [d[0], d[1], -deep], [a[0], a[1], -deep], finish)
  }
}
/** Ground-floor bay with a flat moulded top, 2 m wide and 0.7 m deep. */
function cantedBay(k: Kit, x: number, base: number, frame = '#eceae3') {
  const plan: Vec2[] = [
    [x - 1, 0],
    [x - 0.62, 0.7],
    [x + 0.62, 0.7],
    [x + 1, 0],
  ]
  const wide = (z: number): Vec2[] =>
    plan.map(([u, v], i) => [u + (i < 2 ? -z : z) * (i % 3 ? 0.6 : 1), v ? v + z : 0])
  plan.slice(1).forEach((b, i) => {
    const a = plan[i],
      w = length(a, b),
      middle = i === 1
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      const size = middle ? 0.86 : 0.52
      masonry(k, [-w / 2, w / 2], [base, 2.5], frame, [
        sash(k, 0, 0.78, size, 1.52, { frame: joinery, deep: 0.07, bars: middle ? 1 : 0 }),
      ])
    })
  })
  for (const [z, y, Y] of [
    [0.05, 2.36, 2.46],
    [0.1, 2.46, 2.72],
    [0.18, 2.72, 2.82],
  ]) {
    const ring = wide(z)
    ring.slice(1).forEach((b, i) => {
      const a = ring[i],
        w = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
        pane(k, -w / 2, w / 2, y, Y, 0, frame)
      )
    })
    const lip = (h: number, up: boolean) => {
      const p = ring.map(([u, v]): P3 => [u, h, v])
      for (let i = 2; i < 4; i++) k.tri(p[0], p[up ? i - 1 : i], p[up ? i : i - 1], frame)
    }
    lip(y, false)
    if (Y > 2.8) lip(Y, true)
  }
}

/** The common front of these terraces: one room wide, with a sash on each floor and one over the door. */
function housefront(u: House, k: Kit, w: number, base: number, step: (x: number) => number, h: number) {
  const s = u.left ? -1 : 1,
    dx = s * (w / 2 - 0.74),
    wx = -s * (w / 2 - (w < 4.45 ? 1.3 : 1.48)),
    foot = step(dx) + 0.1,
    nx = dx - s * 0.12
  const light: Light = { bars: u.bars, frame: u.frame }
  const window = (x: number, y: number, w: number, h: number) =>
    u.casements ? casement(k, x, y, w, h, joinery, w > 0.8 ? 2 : 1, '#8b8478') : sash(k, x, y, w, h, light)
  const spring = 2.28
  const holes = [
    u.arch ? doorway(k, dx, foot, spring + 0.46, 0.92, u.door, 0.3) : doorway(k, dx, foot, 2.45, 0.88, u.door),
    window(wx, 3.45, 0.96, 1.45),
    window(nx, 3.45, 0.62, 1.45),
  ]
  if (!u.bay) holes.push(window(wx, 0.82, 1.05, 1.63))
  masonry(k, [-w / 2, w / 2], [base, h], u.brick, holes)
  if (u.arch) roundArch(k, dx, spring, 0.46, 0.3, u.arch)
  if (u.bay) cantedBay(k, wx, base)
  const heads: Vec2[] = [
    [wx, 0.96],
    [nx, 0.62],
  ]
  for (const [x, size] of heads)
    if (u.head === 'white') pane(k, x - size / 2 - 0.12, x + size / 2 + 0.12, 4.9, 5.12, 0.016, joinery)
    else if (u.head === 'gauged') gauged(k, x, 4.9, size, 0.25)
  if (!u.bay)
    for (const [x, size] of [
      [wx, 1.05],
      [dx, 0.88],
    ])
      if (u.head === 'white') pane(k, x - size / 2 - 0.12, x + size / 2 + 0.12, 2.45, 2.69, 0.034, joinery)
      else if (u.head === 'gauged') gauged(k, x, 2.45, size)
  if (!u.bay) course(k, [-w / 2, w / 2], [base, 0.24], 0.03, 0, u.brick, false, false)
  const { bands = 'both' } = u
  if (bands === 'both') band(k, w, 2.72, 2.98)
  if (bands !== 'none') band(k, w, h - 0.42, h - 0.14)
  course(k, [-w / 2, w / 2], [h - 0.14, h + 0.02], 0.08, 0, bands === 'none' ? u.brick : buff)
}

type End = { brick: string; extra?: (k: Kit, w: number, base: number) => void }
type Row = {
  /** Front and rear corners at each bend, from left to right as seen from the street. */
  line: [front: Vec2, rear: Vec2][]
  houses: House[]
  /** Above the floor of the row, or above the sea with `level`. */
  eaves: number
  ridge: Vec2
  level?: number
  slates: string[]
  /** Party walls with a chimney, counted from the left. */
  stacks?: number[]
  /** Size across and along the ridge, height above it, brick and pots. */
  stack?: { size?: Vec2; top?: number; brick: string; pots: Pots }
  /** An open gable at the left or right. */
  left?: End
  right?: End
  rear?: string
  /** Called in the space of each rear wall. */
  behind?: (k: Kit, i: number, w: number, base: number) => void
  /** `behind` draws the rear slope too, and its verge on the left gable. */
  long?: boolean
  sills?: boolean
}
const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const mossy = 'slate:#a9a69c',
  slate = 'slate:#b7b9bf',
  dark = 'slate:#9c9da3',
  gutter = 'metal:#2f3132'

/** A terrace of equal houses under one roof. Each front is flat, so the row turns at its party walls. */
function terrace(k: Kit, site: Feature, row: Row) {
  const { line, houses, stacks = [], stack } = row,
    n = houses.length,
    lift = row.level ? row.level - foundationLevel(site) : 0,
    eaves = row.eaves + lift
  const at = [0]
  for (const [i, [p]] of line.slice(1).entries()) at.push(at[i] + length(line[i][0], p))
  const joints = Array.from({ length: n + 1 }, (_, j) => {
    const s = (at.at(-1)! * j) / n,
      i = Math.max(
        1,
        at.findIndex((v) => v >= s - 1e-6)
      ),
      t = (s - at[i - 1]) / (at[i] - at[i - 1])
    const [front, rear] = [0, 1].map((e) => mix(line[i - 1][e], line[i][e], t))
    return {
      front,
      rear,
      top: mix(front, rear, 0.5),
      ridge: lift + row.ridge[0] + ((row.ridge[1] - row.ridge[0]) * j) / n,
    }
  })
  // Gutters overlap where a long row bends.
  const lap = n > 1 ? 0.015 : 0
  const ring = [...joints.map((j) => j.front), ...joints.map((j) => j.rear).reverse()]
  walls(
    k,
    site,
    eaves,
    (face, base, i) => {
      const { w } = face
      const step = (x: number) => threshold(k, site, face, x)
      if (i < n) {
        const u = houses[i]
        const front = [k, w, base - lift, (x: number) => step(x) - lift, row.eaves] as const
        k.at(0, lift, 0, 0, () => (u.draw ? u.draw(...front) : housefront(u, ...front)))
        course(k, [-w / 2 - lap, w / 2 + lap], [eaves - 0.09, eaves + 0.02], 0.26, 0.14, gutter)
        // One downpipe serves two houses.
        if (i % 2 === 0)
          k.box(-w / 2 + 0.12, (eaves + base) / 2, 0.09, 0.075, eaves - base - 0.1, 0.075, gutter)
        return
      }
      const end = i === n ? row.right : i === 2 * n + 1 ? row.left : undefined
      if (i === n || i === 2 * n + 1) {
        if (!end) return
        const { ridge } = joints[i === n ? n : 0]
        poly(
          k,
          [
            [-w / 2, base],
            [w / 2, base],
            [w / 2, eaves],
            [0, ridge],
            [-w / 2, eaves],
          ],
          0,
          end.brick
        )
        // Mortar along the verge
        for (const s of row.long ? [1] : [-1, 1]) {
          const foot: Vec2 = [(s * w) / 2, eaves],
            low: Vec2 = [foot[0], foot[1] - 0.12]
          const edge: Vec2[] = [low, foot, [0, ridge], [0, ridge - 0.12]]
          poly(k, s > 0 ? edge : edge.reverse(), 0.012, '#8f8b81')
        }
        k.at(0, lift, 0, 0, () => end.extra?.(k, w, base - lift))
        return
      }
      const j = 2 * n - i,
        u = houses[j]
      const finish = row.rear ?? u.brick
      pane(k, -w / 2, w / 2, base, eaves, 0, finish)
      course(k, [-w / 2 - lap, w / 2 + lap], [eaves - 0.09, eaves + 0.02], 0.26, 0.14, gutter)
      k.at(0, lift, 0, 0, () => {
        if (row.behind) return row.behind(k, j, w, base - lift)
        const s = j % 2 ? 1 : -1
        rearLight(k, s * (w / 2 - 1.4), 3.5, 0.9, 1.3, row.sills)
        rearLight(k, -s * (w / 2 - 0.9), 0.9, 0.9, 1.3, row.sills)
      })
    },
    ring
  )
  // Eaves stand 0.2 m out along the slope, and both ends 6 cm past the gable.
  const over = 0.2
  const outer = joints.map((j, i) => {
    const run = length(j.front, j.top),
      near = joints[i ? i - 1 : 1],
      past = i && i < n ? 0 : 0.06 / length(j.front, near.front)
    const out = (from: Vec2, other: Vec2): P3 => {
      const [x, z] = mix(mix(j.top, from, 1 + over / run), other, -past)
      return [x, eaves - ((j.ridge - eaves) * over) / run, z]
    }
    const [x, z] = mix(j.top, near.top, -past)
    return { front: out(j.front, near.front), rear: out(j.rear, near.rear), top: [x, j.ridge, z] as P3 }
  })
  houses.forEach((_, i) => {
    const [a, b] = [outer[i], outer[i + 1]],
      finish = row.slates[i % row.slates.length]
    sheet(k, [a.front, b.front, b.top, a.top], finish)
    if (!row.long) sheet(k, [b.rear, a.rear, a.top, b.top], finish)
    // Ridge tiles
    const cap = ({ front, top }: typeof a, s: number): P3 => {
      const t = (s * 0.15) / Math.hypot(front[0] - top[0], front[2] - top[2])
      return [top[0] + (front[0] - top[0]) * t, top[1] - 0.05, top[2] + (front[2] - top[2]) * t]
    }
    const peak = ({ top: [x, y, z] }: typeof a): P3 => [x, y + 0.07, z]
    sheet(k, [cap(a, 1), cap(b, 1), peak(b), peak(a)], '#55504c')
    sheet(k, [cap(b, -1), cap(a, -1), peak(a), peak(b)], '#55504c')
  })
  if (!stack) return
  const { size = [1.45, 0.62], top = 1.2, brick, pots } = stack
  for (const j of stacks) {
    const { front, rear, top: mid, ridge } = joints[j]
    // At a gable the stack stands just inside the wall.
    const next = joints[j ? j - 1 : 1].top,
      [x, z] = mix(mid, next, j && j < n ? 0 : 0.36 / length(mid, next))
    k.at(x, 0, z, yawOf(rear, front), () => chimney(k, 0, 0, size, ridge - 0.7, ridge + top, brick, pots))
  }
}
/** Plain window on a wall that is seen from a distance. */
function rearLight(k: Kit, x: number, y: number, w: number, h: number, sill = true) {
  pane(k, x - w / 2, x + w / 2, y, y + h, 0.014, joinery)
  for (const [a, b] of [
    [0.07, 0.49],
    [0.53, 0.94],
  ])
    pane(k, x - w / 2 + 0.06, x + w / 2 - 0.06, y + a * h, y + b * h, 0.028, glass)
  if (sill) course(k, [x - w / 2 - 0.06, x + w / 2 + 0.06], [y - 0.09, y], 0.06, 0, '#cfcabd', true)
}

const buffPots = (count: number, rows: 1 | 2 = 2): Pots => ({ rows, count, tint: '#b99a72' }),
  redPots = (count: number, rows: 1 | 2 = 1): Pots => ({ rows, count, tint: '#a5644a' })
const navy = '#22305c',
  teal = '#5f8f8c',
  greyBlue = '#8fa3ad',
  orange = '#8d5a34',
  green = '#2f4a3a',
  ivory = '#e9e6dc'

// The outer row of the curve, from north to south.
const outerRow: Row = {
  line: [
    [
      [1653.3, 705.7],
      [1660.6, 705.6],
    ],
    [
      [1653.2, 716.6],
      [1660.9, 716.2],
    ],
    [
      [1653.6, 726],
      [1661.6, 725.1],
    ],
    [
      [1654.6, 735.7],
      [1662.6, 734.1],
    ],
    [
      [1658.9, 749.7],
      [1666, 747.3],
    ],
    [
      [1662.6, 756],
      [1668.7, 751.6],
    ],
    [
      [1669.1, 764.3],
      [1674.3, 758.2],
    ],
    [
      [1675.2, 770],
      [1680.2, 763.8],
    ],
    [
      [1680.2, 774.3],
      [1685.1, 767.9],
    ],
  ],
  eaves: 5.6,
  ridge: [7.5, 7.5],
  slates: [slate, dark, mossy, dark, slate, mossy, dark],
  stacks: [1, 3, 5, 7, 9, 11, 13],
  stack: { brick: sooty, pots: buffPots(3) },
  houses: [
    navy,
    ivory,
    black,
    greyBlue,
    ivory,
    teal,
    green,
    ivory,
    ivory,
    black,
    orange,
    ivory,
    navy,
    green,
    ivory,
    teal,
  ].map(
    (door, i): House => ({
      brick: i === 4 ? white : i === 11 ? cream : i > 11 ? clean : i % 5 === 2 ? grimy : sooty,
      door,
      left: i % 2 === 0,
      head: i > 11 ? 'gauged' : 'white',
      bands: i === 4 || i === 11 ? 'none' : 'both',
      bars: i % 3 === 1 ? 1 : 0,
    })
  ),
  left: { brick: sooty },
  right: {
    brick: clean,
    extra(k, w, base) {
      band(k, w - 0.02, 2.72, 2.98, red, 0)
      band(k, w - 0.02, 5.18, 5.4, red, 0)
      // The breast rises up the outside of the gable.
      k.box(-0.8, (base + 9.6) / 2, 0.02, 1.35, 9.6 - base, 0.5, clean)
      k.box(-0.8, 2.85, 0.05, 1.37, 0.26, 0.5, red)
      k.box(-0.8, 9.5, 0.02, 1.5, 0.2, 0.64, clean)
      for (const x of [-1.15, -0.45]) pot(k, x, 9.6, 0.02, '#8f7f66', 0.6)
    },
  },
}

// The inner row, from south to north: a bay beside each pair of arched doors.
const innerRow: Row = {
  line: [
    [
      [1648.9, 752.6],
      [1642.1, 755.7],
    ],
    [
      [1647.3, 748.4],
      [1638.8, 747.4],
    ],
    [
      [1644.9, 740],
      [1636.5, 736.7],
    ],
    [
      [1643.3, 730.4],
      [1635.6, 728.1],
    ],
    [
      [1642.2, 719.7],
      [1635.2, 720.2],
    ],
  ],
  eaves: 5.8,
  ridge: [7.7, 7.7],
  slates: [mossy, dark, slate, mossy, mossy, slate, mossy],
  stacks: [0, 2, 4, 6],
  stack: { size: [1.5, 0.75], top: 1.45, brick: grimy, pots: redPots(5) },
  houses: [orange, orange, ivory, black, navy, greyBlue, navy].map(
    (door, i): House => ({
      brick: i === 3 ? cream : i > 4 ? clean : grimy,
      door,
      left: i % 2 === 1,
      head: 'white',
      bands: 'none',
      bay: true,
      arch: i > 2 ? '#e6e3da' : 'brick:#c58d78',
    })
  ),
  left: { brick: clean },
  right: {
    brick: grimy,
    extra(k, w) {
      k.box(-w / 2 + 1.15, 3, 0.02, 1.5, 0.22, 0.03, '#efeee9')
      k.sign(-w / 2 + 1.15, 3, 0.038, 1.46, 0.18, "SWANN'S TERRACE", '#efeee9', '#1f2021', 0, plate)
    },
  },
}
const plate = { font: 'Arial,sans-serif', weight: 700, height: 0.6, border: false }

/** The disused shop at the north end of David Street. Nothing on its fascia is legible. */
const fascia = '#4d6f96',
  tired = '#d9d6c9',
  blind = 'glass:#b9bab0'
function shopfront(k: Kit, w: number, base: number, step: (x: number) => number, h: number) {
  const door = w / 2 - 0.68,
    foot = step(door) + 0.14,
    brown = '#3b2a22'
  masonry(k, [-w / 2, w / 2], [base, h], pale, [
    {
      x: -0.72,
      y: 0.68,
      w: 2.9,
      h: 1.85,
      deep: 0.12,
      lining: tired,
      fill(z) {
        pane(k, -2.17, 0.73, 0.68, 2.53, z, tired)
        for (let i = 0; i < 4; i++) pane(k, -2.11 + i * 0.715, -1.46 + i * 0.715, 0.76, 2.46, z + 0.02, blind)
        course(k, [-2.3, 0.86], [0.58, 0.68], 0.1, z, tired, true)
      },
    },
    {
      ...doorway(k, door, foot, 2.53, 0.86, tired),
      lining: fascia,
      fill(z) {
        pane(k, door - 0.43, door + 0.43, foot, 2.53, z, fascia)
        pane(k, door - 0.37, door + 0.37, foot + 0.02, 2.1, z + 0.016, tired)
        pane(k, door - 0.27, door + 0.27, foot + 0.95, 2, z + 0.03, 'glass:#39424b')
        pane(k, door - 0.27, door + 0.27, foot + 0.2, foot + 0.66, z + 0.03, '#2f2f2e')
        pane(k, door - 0.35, door + 0.35, 2.18, 2.47, z + 0.016, 'glass:#39424b')
        course(k, [door - 0.6, door + 0.6], [foot - 0.4, foot], 0.18, z, 'stone:#c9c1b1', true, false)
      },
    },
    sash(k, 0.45, 3.5, 1.12, 1.45, { frame: brown, bars: 1, tint: 'glass:#a7aaa6', sill: '#cdbd98' }),
    sash(k, -1.5, 3.5, 0.72, 1.45, { frame: brown, bars: 1, tint: 'glass:#a7aaa6', sill: '#cdbd98' }),
  ])
  gauged(k, 0.45, 4.95, 1.12, 0.25)
  gauged(k, -1.5, 4.95, 0.72, 0.25)
  band(k, w, h - 0.42, h - 0.14)
  course(k, [-w / 2, w / 2], [h - 0.14, h + 0.02], 0.08, 0, buff)
  pane(k, 0.76, 0.98, 0.5, 2.6, 0.02, fascia)
  pane(k, -w / 2, -w / 2 + 0.2, 0.5, 2.6, 0.02, fascia)
  course(k, [-w / 2, w / 2 + 0.1], [2.58, 3], 0.1, 0, fascia, true)
  course(k, [-w / 2, w / 2 + 0.2], [3, 3.12], 0.2, 0, shade(fascia, 0.7), true)
}
const davidRow: Row = {
  line: [
    [
      [1644.3, 820.3],
      [1638.2, 813.8],
    ],
    [
      [1663.9, 771.6],
      [1657.8, 766.1],
    ],
  ],
  eaves: 5.7,
  ridge: [7.3, 7.9],
  slates: [slate, mossy, dark, dark, slate, mossy],
  stacks: [1, 3, 5, 7, 9],
  stack: { brick: sooty, pots: buffPots(4) },
  houses: [
    ...[navy, black, ivory, teal, green, ivory, black, orange, ivory, navy].map(
      (door, i): House => ({
        brick: i === 7 ? cream : i % 4 === 1 ? clean : grimy,
        door,
        left: i % 2 === 0,
        head: i === 7 ? 'white' : 'gauged',
        bands: i === 7 ? 'none' : 'both',
        bars: i % 4 === 2 ? 1 : 0,
      })
    ),
    { brick: pale, door: tired, draw: shopfront },
  ],
  left: { brick: grimy },
  right: {
    brick: pale,
    extra(k, w) {
      const l = -w / 2
      pane(k, l + 0.35, l + 1.75, 0.68, 2.53, 0.03, tired)
      for (const i of [0, 1]) pane(k, l + 0.42 + i * 0.66, l + 1.02 + i * 0.66, 0.76, 2.46, 0.045, blind)
      course(k, [l + 0.3, l + 1.8], [0.58, 0.68], 0.1, 0, tired, true)
      course(k, [l - 0.1, l + 2.3], [2.58, 3], 0.1, 0, fascia, true)
      course(k, [l - 0.2, l + 2.4], [3, 3.12], 0.2, 0, shade(fascia, 0.7), true)
      k.box(-0.1, 8.1, -0.3, 1.1, 1.7, 0.55, pale)
      k.box(-0.1, 8.9, -0.3, 1.24, 0.18, 0.68, pale)
      for (const x of [-0.4, 0.2]) pot(k, x, 8.98, -0.3, '#8d8474', 0.55)
    },
  },
}

// Ten houses on the south side of Argyle Street, from west to east. Their
// eaves and ridge run on, so they share one level above the sea.
const south: Record<string, House> = {
  w1447352070: { brick: sooty, door: ivory, head: 'white' },
  w1447352071: { brick: sooty, door: black, head: 'white' },
  w1447352072: { brick: grimy, door: green, head: 'white', bars: 1 },
  w1447352073: { brick: white, door: navy, head: 'plain', bands: 'none' },
  w1447352074: { brick: white, door: teal, head: 'plain', bands: 'none' },
  w1447352075: { brick: sooty, door: navy, casements: true },
  w1447352076: { brick: sooty, door: orange, head: 'white' },
  w1447352077: { brick: sooty, door: navy, casements: true },
  w1447352078: { brick: pale, door: ivory, head: 'white', bands: 'none' },
  w133171371: { brick: grimy, door: black, head: 'white' },
}
/** Single-storey range behind a house, against the party wall that it shares. */
function outshot(k: Kit, x: number, side: 1 | -1, base: number) {
  const [l, r] = [x - 1.15, x + 1.15],
    d = 2.9
  pane(k, l, r, base, 2.4, d, grimy)
  for (const s of [-1, 1] as const)
    flank(
      k,
      s * 1.15 + x,
      s,
      [
        [0, base],
        [d, base],
        [d, 2.4],
        [0, 3.3],
      ],
      grimy
    )
  sheet(
    k,
    [
      [l - 0.05, 2.34, d + 0.15],
      [r + 0.05, 2.34, d + 0.15],
      [r + 0.05, 3.31, 0],
      [l - 0.05, 3.31, 0],
    ],
    dark
  )
  k.at(0, 0, d, 0, () => rearLight(k, x + side * 0.2, 1, 0.8, 1))
}
const southSide = Object.entries(south).map(([id, house], i, all) => {
  const paint = (k: Kit, site: Feature) => {
    const [d, a, b, c] = site.points
    const last = i === all.length - 1
    terrace(k, site, {
      line: [
        [a, d],
        [b, c],
      ],
      houses: [{ ...house, left: i % 2 === 0 }],
      eaves: 5.4,
      ridge: [7.4, 7.4],
      level: 10.87,
      slates: [[slate, dark, mossy][i % 3]],
      stacks: [1, 4, 6].includes(i) ? [0] : last ? [0] : i ? [] : [1],
      stack: {
        size: last ? [1, 0.6] : [1.4, 0.62],
        brick: i > 6 ? pale : sooty,
        pots: buffPots(last ? 1 : 3, last ? 1 : 2),
      },
      ...(!i && { right: { brick: 'matte:#a78f70', extra: davidGable } }),
      ...(last && { left: { brick: blue, extra: blueGable } }),
      long: last,
      behind: (k, _, w, base) => (last ? rearWing(k, w, base) : yard(k, i, w, base)),
    })
  }
  return [id, paint] as const
})
function yard(k: Kit, i: number, w: number, base: number) {
  // From behind the houses run from right to left.
  const s = i % 2 ? 1 : -1
  outshot(k, s * (w / 2 - 1.2), s as 1 | -1, base)
  rearLight(k, -s * (w / 2 - 1.1), 3.45, 0.95, 1.3)
  rearLight(k, s * (w / 2 - 1), 3.7, 0.6, 1)
  rearLight(k, -s * (w / 2 - 1), 0.9, 1, 1.3)
  if (i !== 8) return
  // Stack at the foot of the rear slope, and two rooflights.
  k.box(w / 2 - 0.2, 6.2, -0.1, 0.95, 1.9, 0.6, pale)
  k.box(w / 2 - 0.2, 7.1, -0.1, 1.07, 0.18, 0.72, pale)
  pot(k, w / 2 - 0.2, 7.19, -0.1, '#c9a262')
  for (const x of [-1.2, 0.3]) {
    const at = (u: number, v: number): P3 => [x + u, 5.4 + v * 0.55 + 0.07, -v]
    sheet(k, [at(-0.36, 1.7), at(0.36, 1.7), at(0.36, 2.7), at(-0.36, 2.7)], '#3a3d3f')
    const on = (u: number, v: number): P3 => [x + u, 5.4 + v * 0.55 + 0.09, -v]
    sheet(k, [on(-0.29, 1.78), on(0.29, 1.78), on(0.29, 2.62), on(-0.29, 2.62)], 'glass:#8fa6b8')
  }
}
/** Rendered gable on David Street, white where it has been painted over, with a red brick corner. */
function davidGable(k: Kit, w: number, base: number) {
  pane(k, -w / 2 + 0.34, w / 2, base, 2.1, 0.014, 'matte:#dcd9d0')
  pane(k, -w / 2, -w / 2 + 0.34, base, 5.3, 0.02, red)
  k.box(-w / 2 + 1.5, 3.3, 0.02, 1.36, 0.22, 0.03, '#efeee9')
  k.sign(-w / 2 + 1.5, 3.3, 0.038, 1.32, 0.18, 'DAVID STREET', '#efeee9', '#1f2021', 0, plate)
}
const reach = 2.7,
  tail = 4.8
/** The blue gable runs on across the rear wing at the corner of Charles Street. */
function blueGable(k: Kit, w: number, base: number) {
  poly(
    k,
    [
      [-w / 2 - reach, base],
      [-w / 2, base],
      [-w / 2, 5.4 + 0.52],
      [-w / 2 - reach, tail],
    ],
    0,
    blue
  )
  poly(
    k,
    [
      [-w / 2, 5.4],
      [0, 7.4],
      [-w / 2, 5.4 + 0.52],
    ],
    0,
    blue
  )
  pane(k, -w / 2 - reach, w / 2, base, 0.22, 0.015, grimy)
}
function rearWing(k: Kit, w: number, base: number) {
  const l = w / 2 - 2.6,
    r = w / 2 - 0.05,
    run = 3.65
  // The longer slope over the wing starts at the same ridge.
  const roof = (z: number) => 7.42 - ((7.4 - tail) * (z + run)) / (run + reach)
  // The gable stands slightly out of square with the rear wall.
  const verge = (z: number) => w / 2 + 0.06 - z * 0.0185
  k.at(0, 0, reach, 0, () => {
    masonry(k, [l, r], [base, tail], grimy, [
      sash(k, l + 1.25, 3.2, 0.95, 1.35, { bars: 1 }),
      sash(k, l + 1.25, 0.95, 0.95, 1.2, { bars: 1 }),
    ])
    course(k, [l, r], [tail - 0.1, tail], 0.2, 0.08, gutter, true)
  })
  flank(
    k,
    l,
    -1,
    [
      [0, base],
      [reach, base],
      [reach, tail],
      [0, roof(0) - 0.02],
    ],
    grimy
  )
  flank(
    k,
    l,
    -1,
    [
      [-run, 7.4],
      [0, 5.4],
      [0, roof(0) - 0.02],
    ],
    grimy
  )
  for (const [z, Z] of [
    [reach + 0.15, 0],
    [0, -run],
  ])
    sheet(
      k,
      [
        [l - 0.05, roof(z), z],
        [verge(z), roof(z), z],
        [verge(Z), roof(Z), Z],
        [l - 0.05, roof(Z), Z],
      ],
      dark
    )
  // The rest of the house keeps the short slope.
  sheet(
    k,
    [
      [-w / 2, 5.29, 0.2],
      [l, 5.29, 0.2],
      [l, 7.4, -run],
      [-w / 2, 7.4, -run],
    ],
    dark
  )
  rearLight(k, -w / 2 + 1, 3.7, 0.7, 1)
  rearLight(k, -w / 2 + 1, 0.9, 0.9, 1.3)
}

// Painted houses on the east side, from north to south.
const slim = { bands: 'none', head: 'plain' } as const
const creamPair: Row = {
  line: [
    [
      [1662.1, 681.5],
      [1669.9, 684.9],
    ],
    [
      [1656, 695.5],
      [1663.8, 698.8],
    ],
  ],
  eaves: 5.6,
  ridge: [8, 8],
  slates: [dark, mossy, dark],
  stacks: [1, 2],
  stack: { size: [1.6, 0.7], top: 1.25, brick: grimy, pots: buffPots(4) },
  houses: [
    { ...slim, brick: cream, door: greyBlue, arch: joinery },
    { ...slim, brick: 'paintedStock:#dfe6e8', door: teal, arch: joinery, left: true },
    { ...slim, brick: white, door: navy, arch: joinery },
  ],
  left: { brick: cream },
  right: { brick: 'matte:#d9d0b9' },
}
const infill: Row = {
  line: [
    [
      [1664.5, 675.1],
      [1671.4, 677.9],
    ],
    [
      [1662.7, 679.8],
      [1669.5, 682.5],
    ],
  ],
  eaves: 5.5,
  ridge: [7.1, 7.1],
  slates: [slate],
  houses: [{ ...slim, brick: cream, door: ivory, left: true, casements: true }],
  left: { brick: cream },
  right: { brick: cream },
}

type Block = {
  eaves: number
  ridge: number
  /** An edge below the eaves. The ridge runs along it. */
  along: number
  /** Openings of each wall, by edge. A shared wall has none. */
  sides: Record<number, (k: Kit, w: number, step: (x: number) => number) => Hole[]>
  extra?: Record<number, (k: Kit, w: number) => void>
  /** Solar panels on the slope over this edge, and how many in each of two rows. */
  solar?: [edge: number, count: number]
}
const roofTile = 'slate:#93857c'
/** One of the plain brick buildings of the housing cooperative. */
function cooperative(k: Kit, site: Feature, { eaves, ridge, along: edge, sides, extra, solar }: Block) {
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face
    masonry(k, [-w / 2, w / 2], [base, eaves], coop, sides[i]?.(k, w, (x) => threshold(k, site, face, x)) ?? [])
    extra?.[i]?.(k, w)
  })
  const p = site.points,
    [a, b, c] = [0, 1, 2].map((i) => p[(edge + i) % 4])
  const centre = mix(mix(p[0], p[2], 0.5), mix(p[1], p[3], 0.5), 0.5),
    [w, d] = [length(a, b) / 2, length(b, c) / 2]
  k.at(...([centre[0], 0, centre[1]] as P3), yawOf(a, b), () => {
    pitched(k, { w, d, eaves, ridge, finish: roofTile, wall: coop, trim: '#3b3633', over: 0.25, verge: 0.12 })
    if (!solar) return
    k.at(0, 0, 0, solar[0] === edge ? 0 : Math.PI, () => {
      const slope = Math.hypot(d, ridge - eaves),
        n = solar[1]
      const at = (x: number, t: number, up: number): P3 => [
        x,
        ridge - (t / slope) * (ridge - eaves) + up,
        (t / slope) * d,
      ]
      const size = Math.min(1.65, (slope - 0.7) / 2)
      for (const row of [0, 1])
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 1.03,
            t = 0.4 + row * (size + 0.05)
          const cell = (g: number, up: number) => [
            at(x - 0.5 + g, t + size - g, up),
            at(x + 0.5 - g, t + size - g, up),
            at(x + 0.5 - g, t + g, up),
            at(x - 0.5 + g, t + g, up),
          ]
          sheet(k, cell(0, 0.09), '#8e979d')
          sheet(k, cell(0.035, 0.105), 'glass:#22365e')
        }
    })
  })
}
const casements = (k: Kit, frame: string, w: number, h: number, places: Vec2[], lights = 2) =>
  places.map(([x, y]) => casement(k, x, y, w, h, frame, lights))
const deepBlue = '#2c3f66',
  scarlet = '#9e2f2b',
  leafGreen = '#3f7a5e'
/** Entrance set back under the upper floor. */
const recess = (k: Kit, x: number, step: number, paint: string): Hole => ({
  x,
  y: step + 0.02,
  w: 1.5,
  h: 2.35,
  deep: 1.2,
  lining: coop,
  fill(z) {
    pane(k, x - 0.75, x + 0.75, step, step + 2.4, z, coop)
    pane(k, x - 0.5, x + 0.5, step + 0.02, step + 2.12, z + 0.02, '#26345a')
    pane(k, x - 0.43, x + 0.43, step + 0.05, step + 2.05, z + 0.04, paint)
    pane(k, x - 0.1, x + 0.3, step + 1.2, step + 1.8, z + 0.055, glass)
    k.tri(
      [x - 0.75, step + 0.02, z],
      [x - 0.75, step + 0.02, 0.1],
      [x + 0.75, step + 0.02, 0.1],
      'flags:#b9b2a4'
    )
    k.tri([x - 0.75, step + 0.02, z], [x + 0.75, step + 0.02, 0.1], [x + 0.75, step + 0.02, z], 'flags:#b9b2a4')
  },
})
const blueHouses: Block = {
  eaves: 5.7,
  ridge: 6.7,
  along: 1,
  sides: {
    0: (k) => casements(k, deepBlue, 0.9, 1.1, [[-1.6, 3.5]]),
    1: (k, _, step) => [
      recess(k, -5, step(-5), '#34589a'),
      recess(k, 1.2, step(1.2), '#34589a'),
      ...casements(k, deepBlue, 1.2, 1.2, [
        [-3, 1],
        [-0.7, 1],
        [3.3, 1],
        [5.3, 1],
        [-4.8, 3.6],
        [-1.7, 3.6],
        [1.6, 3.6],
        [4.7, 3.6],
      ]),
    ],
    2: (k) => casements(k, deepBlue, 0.9, 1.1, [[1.6, 3.5]]),
    3: (k) =>
      casements(k, deepBlue, 1.4, 1.15, [
        [-4.6, 1],
        [-1.6, 1],
        [1.6, 1],
        [4.6, 1],
        [-4.6, 3.6],
        [-1.6, 3.6],
        [1.6, 3.6],
        [4.6, 3.6],
      ]),
  },
  extra: {
    1: (k) => {
      k.box(-5, 2.72, 0.03, 0.9, 0.24, 0.04, '#e6e0cf')
      k.box(-3.9, 2.8, 0.06, 0.08, 5.6, 0.08, gutter)
    },
  },
}
const redHouse: Block = {
  eaves: 8.1,
  ridge: 9.4,
  along: 3,
  sides: {
    0: (k) => [
      ...casements(
        k,
        scarlet,
        0.72,
        1.2,
        [1, 3.6, 6.2].flatMap((y): Vec2[] => [
          [1, y],
          [2.15, y],
        ]),
        1
      ),
      ...casements(k, scarlet, 0.9, 1.2, [
        [-1.9, 1],
        [-1.9, 3.6],
        [-1.9, 6.2],
      ]),
    ],
    1: (k, _, step) => [
      doorway(k, -3.4, step(-3.4) + 0.05, 2.3, 0.95, '#a5423c'),
      ...casements(k, scarlet, 1.2, 1.15, [
        [0, 1],
        [3.4, 1],
        [-3.4, 3.6],
        [0, 3.6],
        [3.4, 3.6],
        [-3.4, 6.2],
        [0, 6.2],
        [3.4, 6.2],
      ]),
    ],
    2: (k) =>
      casements(k, scarlet, 1.1, 1.15, [
        [0, 1],
        [0, 3.6],
        [0, 6.2],
      ]),
    // The lower house covers most of this side.
    3: (k) =>
      casements(k, scarlet, 1.1, 1, [
        [-3.9, 1.1],
        [-3.9, 3.6],
        [-3.9, 6.6],
      ]),
  },
  solar: [3, 9],
}
const redCottage: Block = {
  eaves: 5.5,
  ridge: 6.9,
  along: 0,
  sides: {
    0: (k, _, step) => [
      doorway(k, 2.1, step(2.1) + 0.05, 2.3, 0.95, '#a5423c'),
      ...casements(k, scarlet, 1.2, 1.15, [
        [-0.9, 1],
        [-1.4, 3.5],
        [1.4, 3.5],
      ]),
    ],
    2: (k) =>
      casements(k, scarlet, 1.2, 1.15, [
        [-1.4, 1],
        [1.4, 3.5],
      ]),
    3: (k) =>
      casements(k, scarlet, 1.1, 1.15, [
        [-1.8, 1],
        [1.8, 3.5],
      ]),
  },
  solar: [0, 5],
}
const redHeads = (k: Kit, places: Vec2[], w: number) => {
  for (const [x, y] of places) pane(k, x - w / 2 - 0.1, x + w / 2 + 0.1, y, y + 0.22, 0.014, red)
}
const greenSouth: Vec2[] = [
    [-1.6, 1],
    [2.6, 1],
    [-1.6, 3.6],
    [2.6, 3.6],
  ],
  greenEast: Vec2[] = [
    [-1.6, 1],
    [1.5, 1],
    [-1.6, 3.6],
    [1.5, 3.6],
  ]
const creeper = ['#7b8240', '#98964a', '#626f3c']
const greenHouse: Block = {
  eaves: 5.5,
  ridge: 6.9,
  along: 0,
  sides: {
    0: (k) => casements(k, leafGreen, 1.1, 1.2, greenEast),
    2: (k) => casements(k, leafGreen, 1.1, 1.2, greenEast),
    3: (k) => casements(k, leafGreen, 1, 1.2, greenSouth),
  },
  extra: {
    0(k, w) {
      redHeads(
        k,
        greenEast.map(([x, y]) => [x, y + 1.2]),
        1.1
      )
      // Dish on its bracket beside the corner
      k.at(-w / 2 + 0.5, 4.3, 0.4, 0.5, () => k.cyl(0, 0, 0, 0.36, 0.3, 0.07, '#6d7276', 12, 1.35))
      k.box(-w / 2 + 0.5, 4.2, 0.18, 0.05, 0.05, 0.36, gutter)
    },
    3(k, w) {
      // Creeper on wires between the last window and the street corner
      const x = w / 2 - 0.7
      for (const [foot, head, top] of [
        [0, -0.16, 5.1],
        [0.05, 0.3, 4.3],
        [-0.04, -0.42, 3.1],
      ])
        k.rod(x + foot, 0, 0.03, x + head, top, 0.03, 0.013, '#6f5a3e', 4)
      for (let i = 0; i < 96; i++) {
        const y = 0.4 + ((i * 0.618) % 1) * 4.5,
          u = x + Math.sin(i * i * 1.7) * (0.2 + 0.07 * y),
          r = 0.04 + ((i * 7) % 5) * 0.012,
          turn = i * 1.9,
          z = 0.045 + (i % 4) * 0.012
        const tip = (t: number, r: number): P3 => [u + Math.cos(turn + t) * r, y + Math.sin(turn + t) * r, z]
        sheet(k, [tip(0, r * 1.4), tip(1.6, r * 0.8), tip(3.1, r), tip(4.7, r * 0.8)], creeper[i % 3])
      }
    },
  },
}

// Ground. A street without raised pavements lies just below the feet.
const tar = 'asphalt:#bdb8ae',
  walk = 'asphalt:#cbc5b8',
  kerb = 'stone:#b2ada3',
  yellow = 'marking:#d7b653',
  chalk = 'marking:#dcdad0'
const path = -0.002,
  low = -0.021
/** Offset a line to its right, sharing the mitre at each bend. */
function shifted(line: Vec2[], r: number): Vec2[] {
  const side = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  return line.map((p, i) => {
    const m = side(line[i && i - 1], line[i || 1]),
      n = side(line[i < line.length - 1 ? i : i - 1], line[i + 1] ?? p),
      fit = r / Math.max(0.5, 1 + m[0] * n[0] + m[1] * n[1])
    return [p[0] + (m[0] + n[0]) * fit, p[1] + (m[1] + n[1]) * fit]
  })
}
type Level = number | ((x: number, z: number) => number)
/** A surface between two lines with the same number of points. Runs inside terrain(). */
function between(k: Kit, a: Vec2[], b: Vec2[], y: Level, Y: Level, finish: string) {
  const at = ([x, z]: Vec2, y: Level): P3 => [x, typeof y === 'number' ? y : y(x, z), z]
  for (let i = 1; i < a.length; i++) {
    const [p, q, r, s] = [at(a[i - 1], y), at(a[i], y), at(b[i], Y), at(b[i - 1], Y)]
    if (length(a[i - 1], a[i]) > 1e-3) groundFace(k, p, q, r, finish)
    if (length(b[i - 1], b[i]) > 1e-3) groundFace(k, p, r, s, finish)
  }
}
const stripe = (k: Kit, line: Vec2[], r: number, R: number, y: Level, finish: string) =>
  between(k, shifted(line, r), shifted(line, R), y, y, finish)
/** Kerb with the road on the left of the line. */
function kerbstones(k: Kit, line: Vec2[]) {
  stripe(k, line, 0, 0.14, path + 0.008, kerb)
  line.slice(1).forEach((b, i) => {
    const a = line[i]
    k.groundWall(
      [a[0], low - 0.01, a[1]],
      [a[0], path + 0.008, a[1]],
      [b[0], path + 0.008, b[1]],
      [b[0], low - 0.01, b[1]],
      'stone:#8d877c'
    )
  })
}
const doubleYellow = (k: Kit, line: Vec2[], y: Level, side: 1 | -1 = -1) => {
  for (const r of [0.24, 0.4]) stripe(k, line, side * r, side * (r + 0.06), y, yellow)
}
/** Rounded corner between two points, drawn towards a third. */
const turn = (p: Vec2, corner: Vec2, q: Vec2, n = 6): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => mix(mix(p, corner, i / n), mix(corner, q, i / n), i / n))
/** Points along a street at a constant offset. */
const run = (street: Street, stations: number[], r: number): Vec2[] =>
  stations.map((s) => {
    const { x, z } = beside(street, s, r)
    return [x, z]
  })
const steps = (from: number, to: number, size: number) => {
  const n = Math.max(1, Math.round((to - from) / size))
  return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n)
}
/** Paint in the frame of a street. +X runs along it and +Z to its right. */
const mark = (k: Kit, street: Street, s: number, r: number, paint: () => void) => {
  const { x, z, yaw } = beside(street, s, r)
  k.at(x, 0, z, yaw, paint)
}
function dash(k: Kit, x: number, z: number, w: number, d: number, y: number, finish = chalk) {
  k.convexGround(
    [
      [x - w / 2, z - d / 2],
      [x - w / 2, z + d / 2],
      [x + w / 2, z + d / 2],
      [x + w / 2, z - d / 2],
    ],
    y,
    finish
  )
}
/** Cycle symbol and an arrow pointing back along local X. */
function cycleMark(k: Kit, y: number) {
  const line = (x: number, z: number, X: number, Z: number) =>
    k.at((x + X) / 2, 0, (z + Z) / 2, Math.atan2(z - Z, X - x), () =>
      dash(k, 0, 0, Math.hypot(X - x, Z - z) + 0.04, 0.05, y)
    )
  for (const z of [-0.36, 0.36])
    for (let i = 0; i < 8; i++) {
      const [a, b] = [i, i + 1].map((j) => (j * Math.PI) / 4)
      line(0.27 * Math.cos(a), z + 0.27 * Math.sin(a), 0.27 * Math.cos(b), z + 0.27 * Math.sin(b))
    }
  for (const [x, z, X, Z] of [
    [0, -0.36, 0, 0],
    [0, 0, -0.42, 0.26],
    [-0.42, 0.26, -0.42, -0.2],
    [-0.42, -0.2, 0, -0.36],
    [0, 0, -0.55, -0.22],
    [-0.6, 0.18, 0, 0.36],
  ])
    line(x, z, X, Z)
  dash(k, -1.35, 0, 0.75, 0.13, y)
  k.convexGround(
    [
      [-2.25, 0],
      [-1.7, 0.3],
      [-1.7, -0.3],
    ],
    y,
    chalk
  )
}

/** David Street: the kerbs lie west of the mapped axis, which runs too close to the houses. */
const crossDavid = 154.7,
  crossSwann = 96.2
function* davidStreet(k: Kit) {
  const S = [6.57, 9, 14, 19, 24, 29, 34, 39, 44, 49, 55.4]
  const west = 1.45,
    east = -3.95
  // The mouth lies above the flush pavement of Argyle Street that crosses it.
  const slope = (x: number, z: number) => {
    const s = (1669.2 - x) * 0.45 + (z - 770.7) * 0.89
    return s < 5 ? -0.013 : Math.max(low, -0.013 - (s - 5) * 0.012)
  }
  const a = run('argyle', [crossDavid - 4.7], 2.95)[0],
    b = run('argyle', [crossDavid + 5], 2.95)[0]
  const shop = [
    a,
    ...turn(run('argyle', [crossDavid - 3.4], 2.95)[0], [1665.35, 772.45], run('david', [6.57], west)[0]),
    ...run('david', S.slice(1), west),
  ]
  const far = [
    ...run('david', [...S.slice(1)].reverse(), east),
    ...turn(run('david', [7.6], east)[0], [1669.9, 776.1], b),
  ]
  terrain(k, () => {
    const mouth = turn(
        run('argyle', [crossDavid - 3.4], 2.95)[0],
        [1665.35, 772.45],
        run('david', [6.57], west)[0]
      ),
      other = turn(run('david', [7.6], east)[0], [1669.9, 776.1], b).reverse()
    const axis = run('david', [2.6, 3.2, 3.9, 4.6, 5.4, 6, 7], -0.6)
    between(k, mouth, axis, slope, slope, tar)
    between(k, axis, other, slope, slope, tar)
    const rest = S.slice(1),
      crown = run('david', [7, ...rest], -0.6)
    between(k, run('david', [6.57, ...rest], west), crown, slope, slope, tar)
    between(k, crown, run('david', [7.6, ...rest], east), slope, slope, tar)
  })
  yield
  terrain(k, () => {
    kerbstones(k, shop)
    kerbstones(k, far)
    doubleYellow(k, far, (x, z) => slope(x, z) + 0.007)
    doubleYellow(k, shop.slice(0, 9), (x, z) => slope(x, z) + 0.008)
  })
  yield
  // Pavements up to the houses and the yard wall
  pave(k, [...shop.slice(0, 9), ...run('david', [9, 6.57], 3.45), [1663.8, 771.5], [1657.9, 766.2]], path, walk)
  pave(k, [...far.slice(-8), [1671.5, 780], [1670.4, 779.6], ...run('david', [9], -5.55)], path, walk)
  terrain(k, () => {
    const s = S.slice(1)
    between(k, shifted(run('david', s, west), 0.13), run('david', s, 3.45), path, path, walk)
    between(k, run('david', s, east - 0.13), run('david', s, -5.95), path, path, walk)
  })
  yield
  terrain(k, () => {
    // Slabs outside the old shop
    for (let i = 0; i < 4; i++)
      mark(k, 'david', 7.4 + i * 1.1, 2.6, () =>
        k.convexGround(
          rect(-0.52, 0.52, -0.5, 0.5).map(([x, z]): Vec2 => [x, -z]),
          path + 0.006,
          i % 2 ? 'flags:#c9c2b3' : 'flags:#b8b1a2'
        )
      )
    // Two rows of broken white lines give way to Argyle Street.
    for (const s of [3.5, 4])
      for (let r = -3.6; r < 1.5; r += 0.95) mark(k, 'david', s, r, () => dash(k, 0, 0, 0.3, 0.6, -0.005))
    // Parking bays on the west side
    for (let s = 9.6; s < 47; s += 1.6) mark(k, 'david', s, -0.52, () => dash(k, 0, 0, 0.7, 0.07, low + 0.007))
    for (const s of [8.8, 47.6]) mark(k, 'david', s, 0.4, () => dash(k, 0, 0, 0.07, 1.8, low + 0.007))
    for (const [s, r, w, d] of [
      [15, -2.4, 3.2, 1.1],
      [27, -1.6, 1.6, 1.4],
      [38, -2.7, 4.2, 0.9],
    ])
      mark(k, 'david', s, r, () => dash(k, 0, 0, w, d, low + 0.004, 'asphalt:#97918a'))
  })
  // The end of the street, where a path leaves for William Smith Close
  pave(
    k,
    [
      ...run('david', [55.35], 3.3),
      ...run('david', [55.35], -5.9),
      ...run('david', [57.6], -5.6),
      ...run('david', [57.6], 2.2),
    ],
    path - 0.004,
    walk
  )
  yield
}
function* swannsTerrace(k: Kit) {
  const S = [5.4, 8, 12, 16, 20, 24, 28.6]
  const north = (s: number) => 2.7 + 1.9 * Math.min(1, Math.max(0, (s - 6) / 6))
  const outer = S.map((s) => run('swann', [s], north(s))[0]),
    innerKerb = run('swann', S, -0.25)
  const n = turn(run('argyle', [crossSwann - 4], 2.95)[0], [1645.3, 715.4], outer[0]),
    s = turn(run('argyle', [crossSwann + 3], 2.95)[0], [1645.3, 718.35], innerKerb[0])
  const slope = (x: number) => (x > 1643.4 ? -0.013 : Math.max(low, -0.013 - (1643.4 - x) * 0.012))
  terrain(k, () => {
    between(k, n, s, slope, slope, tar)
    between(k, outer, innerKerb, slope, slope, tar)
    const northKerb = [run('argyle', [crossSwann - 4.7], 2.95)[0], ...n, ...outer.slice(1)],
      southKerb = [run('argyle', [crossSwann + 4.7], 2.95)[0], ...s, ...innerKerb.slice(1)]
    kerbstones(k, northKerb)
    kerbstones(k, southKerb.slice().reverse())
    doubleYellow(k, northKerb.slice(1, 10), (x) => slope(x) + 0.007)
    doubleYellow(k, southKerb.slice(1).reverse(), (x) => slope(x) + 0.007)
    between(
      k,
      shifted(outer, 0.13),
      S.map((s) => run('swann', [s], 5.3)[0]),
      path,
      path,
      walk
    )
    between(k, shifted(innerKerb, -0.13), run('swann', S, -1.6), path, path, walk)
  })
  yield
  const back: Vec2[] = [...run('swann', [5.4], 5.3), ...run('argyle', [crossSwann - 4.7], 4.5)]
  pave(k, [run('argyle', [crossSwann - 4.7], 2.97)[0], ...n, ...back], path, walk)
  pave(
    k,
    [
      run('argyle', [crossSwann + 4.7], 2.97)[0],
      ...s,
      ...run('swann', [5.4], -1.65),
      [1643.9, 719.6],
      [1644.3, 722.7],
    ],
    path,
    walk
  )
  pave(
    k,
    [
      ...run('swann', [28.6], 5.3),
      ...run('swann', [28.6], -1.6),
      ...run('swann', [29.7], -1.6),
      ...run('swann', [29.7], 5.3),
    ],
    path,
    walk
  )
  terrain(k, () => {
    for (const s of [3.4, 3.8])
      for (let r = 0; r < 2.6; r += 0.9) mark(k, 'swann', s, r, () => dash(k, 0, 0, 0.2, 0.6, -0.006))
  })
  yield
}
/** Pavement from the raised footway of Argyle Street to the walls behind it. */
function apron(k: Kit, from: number, to: number, side: 1 | -1, wall: number) {
  const S = steps(from, to, 2),
    lift = (x: number, z: number) => walkHeight(x, z) - terrainHeight(x, z)
  const heights = S.map((s) => Math.max(-0.02, lift(...run('argyle', [s], side * 4.36)[0])))
  terrain(k, () => {
    for (let i = 1; i < S.length; i++) {
      const pair = [S[i - 1], S[i]],
        [a, b, c] = [4.41, 4.86, wall].map((r) => run('argyle', pair, side * r))
      const at = ([x, z]: Vec2, y: number): P3 => [x, y, z]
      const h = [heights[i - 1] - 0.003, heights[i] - 0.003]
      groundFace(k, at(a[0], h[0]), at(a[1], h[1]), at(b[1], path), walk)
      groundFace(k, at(a[0], h[0]), at(b[1], path), at(b[0], path), walk)
      if (wall > 4.9) between(k, b, c, path, path, walk)
    }
  })
}
function* argyleStreet(k: Kit) {
  terrain(k, () => {
    // Red lane for cycles against the one-way traffic, at the Mill Road end
    stripe(k, run('argyle', [4.9, 10.2], 0), 0.95, 2.42, -0.003, 'asphalt:#a8463e')
    stripe(k, run('argyle', [4.9, 20.5], 0), 0.85, 0.95, -0.002, chalk)
    for (const s of [5, 5.6]) mark(k, 'argyle', s, 1.68, () => dash(k, 0, 0, 0.2, 1.4, 0.003))
    mark(k, 'argyle', 8.9, 1.68, () => cycleMark(k, 0.003))
    mark(k, 'argyle', 92, 0.2, () => cycleMark(k, -0.002))
    // Hatching ahead of the cycle stand
    for (let i = 0; i < 4; i++)
      mark(k, 'argyle', 10.6 + i * 0.85, -2.1, () => k.at(0, 0, 0, 0.7, () => dash(k, 0, 0, 0.12, 1.5, -0.002)))
    for (const [s, S, r] of [
      [5, 21, -2.95],
      [5, 20.5, 2.95],
      [28.6, 33, 2.95],
      [59.5, 62.6, 2.95],
      [71.8, 76, 2.95],
      [92.5, 101.5, -2.95],
      [144.5, 151.4, 2.95],
      [147, 164.5, -2.95],
      [159.7, 164.5, 2.95],
    ])
      doubleYellow(k, run('argyle', steps(s, S, 2.5), r), -0.002, r > 0 ? -1 : 1)
  })
  yield
  terrain(k, () => {
    // Bay lines beside the parked cars
    for (const [s, S, r] of [
      [24.6, 62, -1],
      [77, 90.5, -1],
      [104, 144.5, -1],
      [166, 178.5, -1],
      [36, 41.4, 1],
      [102, 120.6, 1],
      [131, 139, 1],
      [178.4, 189, 1],
    ]) {
      for (let at = s + 0.4; at < S; at += 1.7) mark(k, 'argyle', at, r, () => dash(k, 0, 0, 0.7, 0.07, -0.002))
      for (const at of [s, S]) mark(k, 'argyle', at, r * 1.9, () => dash(k, 0, 0, 0.07, 1.8, -0.002))
    }
  })
  yield
  terrain(k, () => {
    for (const [s, r, w, d, tint] of [
      [44, 0.6, 7, 2.2, '#b09890'],
      [70, -0.7, 5, 3.2, '#a99b92'],
      [98.4, 0.2, 4.4, 3.6, '#ab948b'],
      [139.5, 0.7, 4, 1.8, '#97918a'],
      [156, 0.4, 3.4, 2.4, '#a99b92'],
      [165, 0.2, 5, 1.7, '#8f8a84'],
      [178.5, 0, 4, 1.6, '#b09890'],
    ] as const)
      mark(k, 'argyle', s, r, () =>
        k.convexGround(
          [
            [-w / 2, -d * 0.32],
            [-w * 0.42, d / 2],
            [w * 0.36, d * 0.44],
            [w / 2, -d * 0.2],
            [w * 0.12, -d / 2],
          ],
          -0.005,
          'asphalt:' + tint
        )
      )
  })
  for (const [s, S, side, wall] of [
    [47, 85, -1, 5.6],
    [85, 168.4, -1, 5.3],
    [130.2, 149.8, 1, 5.5],
    [160, 189.8, 1, 6.2],
  ] as const) {
    apron(k, s, S, side, wall)
    yield
  }
}

/** Steel fence of pointed pales. */
function palisade(k: Kit, line: Vec2[], height: number) {
  const steel = 'metal:#7d8788'
  terrain(k, () => {
    const [a, b] = line,
      d = length(a, b),
      n = Math.round(d / 0.24)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * d, height / 2, 0.03, 0.07, height, 0.02, steel)
      for (const y of [0.35, height - 0.4]) k.box(0, y, 0, d, 0.06, 0.05, steel)
      for (const x of [-0.5, -0.02, 0.02, 0.5]) k.box(x * d, height / 2, -0.03, 0.1, height + 0.1, 0.1, steel)
    })
  })
}
function boundary(k: Kit, [name, line, depth, height]: (typeof boundaries)[number]) {
  const kind = name.split('-')[0]
  if (kind === 'board') return boardFence(k, line, height - 0.1, '#8c8474')
  if (kind === 'garden') return gardenWall(k, line, height - 0.08, clean, 'brick:#c58d78', depth)
  if (kind === 'brick') return gardenWall(k, line, height - 0.08, grimy, 'brick:#b8a48c', depth)
  if (kind === 'render') return gardenWall(k, line, height - 0.08, 'matte:#aa9d89', 'stone:#b5ad9f', depth)
  if (kind === 'palisade') return palisade(k, line, height)
  if (kind === 'hedge') return thicket(k, line, depth, height, { rough: 0.12, size: 0.7, sprays: 7 })
  // Timber doors into a yard
  const paint = kind === 'green' ? '#2f7a4a' : '#2a2c2e'
  terrain(k, () =>
    k.at((line[0][0] + line[1][0]) / 2, 0, (line[0][1] + line[1][1]) / 2, yawOf(line[0], line[1]), () => {
      const w = length(line[0], line[1])
      k.box(0, height / 2, 0, w - 0.12, height - 0.04, 0.05, paint)
      for (const s of [-1, 1])
        k.box(
          (s * (w - 0.1)) / 2,
          height / 2,
          0,
          0.12,
          height + 0.06,
          0.14,
          kind === 'green' ? '#d8d5ca' : '#3d5570'
        )
      for (let i = 1; i < Math.round(w / 0.2); i++)
        for (const s of [-1, 1])
          k.box(
            (i / Math.round(w / 0.2) - 0.5) * w,
            height / 2,
            s * 0.028,
            0.012,
            height - 0.1,
            0.008,
            shade(paint, 0.7)
          )
    })
  )
}
function wheeledBin(k: Kit, tint: string) {
  k.box(0, 0.5, 0, 0.5, 0.86, 0.58, tint)
  k.box(0, 0.98, 0.02, 0.56, 0.1, 0.68, shade(tint, 0.85))
  k.box(0, 0.12, -0.28, 0.54, 0.2, 0.12, '#1d1f20')
}
/** Timber pole with its wires. Each wire ends below the gutter of a house. */
function telegraphPole(k: Kit, [x, z]: Vec2, wires: Vec2[]) {
  const ground = terrainHeight(x, z),
    top = 8.3
  rigid(k, ground, () => {
    k.cyl(x, 4.2, z, 0.11, 0.15, 8.6, '#5d4a3b', 8)
    k.cyl(x, top - 0.1, z, 0.16, 0.16, 0.3, '#2f3133', 8)
    k.box(x, 2.6, z, 0.1, 0.16, 0.34, '#c9c6ba')
    for (let i = 0; i < 7; i++)
      k.box(x, 3.4 + i * 0.6, z, i % 2 ? 0.44 : 0.05, 0.03, i % 2 ? 0.05 : 0.44, '#6e7173')
    for (const [X, Z] of wires) k.rod(x, top, z, X, terrainHeight(X, Z) - ground + 5.4, Z, 0.006, '#2b2c2d', 3)
  })
}
const wires: Vec2[][] = [
  [
    [1667, 669.6],
    [1665.4, 672.8],
    [1663.6, 677.4],
    [1660.7, 684.6],
    [1658.6, 689.4],
  ],
  [
    [1642.3, 720.6],
    [1643, 727.4],
    [1644, 734.6],
    [1653.3, 708.2],
    [1653.2, 715],
    [1653.6, 724.6],
    [1654.8, 736],
    [1657.6, 745.4],
  ],
  [
    [1658.9, 749.7],
    [1662.6, 756],
    [1667.2, 762],
    [1673, 767.9],
    [1677.6, 772],
    [1648.9, 752.4],
    [1671.6, 779.7],
    [1677, 783],
    [1664, 771.4],
  ],
  [
    [1660.3, 780.5],
    [1656.8, 789.4],
    [1653.2, 798.2],
    [1649.6, 807.2],
    [1671.4, 788.2],
    [1663.6, 800.5],
  ],
]
const shrubs: [x: number, z: number, size: number, tint?: string][] = [
  // At the foot of the green-framed house
  [1639, 677.4, 2.3, '#46623a'],
  [1650.6, 684.2, 1, '#6c8a4c'],
  [1651.6, 681.4, 1.2],
  [1652.7, 678.6, 0.9, '#6c8a4c'],
  // Corner of Fletcher's Terrace
  [1641.4, 688.6, 1.5],
  [1645.6, 692.6, 1.3, '#6c8a4c'],
  [1639.4, 692.4, 1.1],
  // Between the red-framed houses and Swann's Terrace
  [1643.3, 710.6, 1.1],
  [1640.6, 712.1, 1.2, '#6c8a4c'],
  [1637.6, 711.6, 1.4],
  [1631, 711.8, 1.6, '#557546'],
  [1624.6, 712.2, 1.5],
  // Behind the walls
  [1656.3, 700.6, 1.3],
  [1669.4, 788.4, 2.3, '#4f7040'],
  [1667.4, 792.4, 2.5, '#4f7040'],
  [1706.2, 811.6, 1.5, '#7c8f55'],
]

const place: Place = {
  *paint(k) {
    yield* argyleStreet(k)
    yield* davidStreet(k)
    yield* swannsTerrace(k)
    // Fletcher's Terrace keeps its mapped surface.
    terrain(k, () => {
      doubleYellow(k, run('fletcher', steps(3.4, 30, 4), 2.95), -0.002)
      for (let s = 10.4; s < 22; s += 1.7) mark(k, 'fletcher', s, -1, () => dash(k, 0, 0, 0.7, 0.07, -0.002))
    })
    yield
    // Front gardens of the inner row
    const S = [0, 4.45, 13.15, 22.9, 33.6]
    terrain(k, () =>
      between(
        k,
        S.map((s) => inner(s, -0.1)),
        S.map((s) => inner(s, 1.12)),
        path - 0.006,
        path - 0.006,
        'flags:#b3ac9c'
      )
    )
    gardens.forEach(([s, S], i) => {
      const [x, z] = inner(i === 1 ? s + 0.45 : S - 0.4, 0.62)
      shrub(k, x, z, 0.75 + (i % 2) * 0.2, i % 2 ? '#6c8a4c' : '#4f7040')
    })
    yield
    for (const wall of boundaries) {
      boundary(k, wall)
      yield
    }
    for (const [street, s, r, paint] of cars) {
      const { x, z, yaw } = beside(street, s, r)
      // Traffic runs south on Argyle Street. The cars on David Street face either way.
      const back = street === 'david' && s > 25 ? Math.PI : 0
      parkedCar(k, {
        way: 'w4196772',
        segment: 0,
        centre: [x, z],
        yaw: yaw + Math.PI / 2 + back,
        paint,
        scale: 1 - ((paint + Math.round(s)) % 3) * 0.05,
        height: paint % 2 ? 1.05 : 0.99,
      })
      yield
    }
    for (const s of hoops) {
      const { x, z, yaw } = beside('argyle', s, -2.2)
      terrain(k, () => k.at(x, 0, z, yaw, () => cycleStand(k, 0, 0, 'metal:#2b2d2f')))
    }
    mark(k, 'argyle', hoops[2] + 0.3, -2.2, () => rigid(k, k.ground(0, 0), () => bicycle(k, '#3d5a46', false)))
    yield
    for (const [street, s, r, n] of bins)
      for (let i = 0; i < n; i++)
        terrain(k, () =>
          mark(k, street, s + (i - (n - 1) / 2) * 0.64, r, () =>
            k.at(0, 0, 0, r < 0 ? 0 : Math.PI, () =>
              wheeledBin(k, ['#1f3f78', '#26282a', '#2f6a3c'][(i + Math.round(s)) % 3])
            )
          )
        )
    for (const [street, s, r] of lamps) {
      const { x, z, yaw } = beside(street, s, r)
      lampColumn(k, x, z, yaw + (r > 0 ? Math.PI : 0))
    }
    yield
    poles.forEach((at, i) => telegraphPole(k, at, wires[i]))
    // Permit sign at the start of the bays
    const { x, z, yaw } = beside('argyle', 25, -4.25)
    terrain(k, () =>
      k.at(x, 0, z, yaw - Math.PI / 2, () => {
        k.cyl(0, 1.25, 0, 0.03, 0.03, 2.6, 'metal:#8d9292', 8)
        k.box(0, 2.3, 0.035, 0.36, 0.5, 0.02, '#e9e9e4')
        k.sign(0, 2.38, 0.047, 0.3, 0.3, 'P', '#1c4f9c', '#ffffff', 0, {
          font: 'Arial,sans-serif',
          height: 0.8,
          border: false,
        })
      })
    )
    yield
    for (const spec of shrubs) {
      shrub(k, ...spec)
      yield
    }
  },
  homes: {
    w133171374: (k, site) => cooperative(k, site, blueHouses),
    w133171366: (k, site) => cooperative(k, site, redHouse),
    w775148870: (k, site) => cooperative(k, site, redCottage),
    w133172081: (k, site) => cooperative(k, site, greenHouse),
    w133169122: (k, site) => terrace(k, site, infill),
    w133169129: (k, site) => terrace(k, site, creamPair),
    w133169130: (k, site) => terrace(k, site, outerRow),
    w133172084: (k, site) => terrace(k, site, innerRow),
    w133171369: (k, site) => terrace(k, site, davidRow),
    ...Object.fromEntries(southSide),
  },
}
export default place
