import { terrainHeight } from '@camwalk/shared'
import { Color } from 'three'
import type { Feature, Vec2 } from '../../../geo'
import { plainSash } from '../../blocks/sashWindow'
import { foundationLevel, wallProfile } from '../../foundations'
import { bicycle } from '../../furniture'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { panel } from '../../wallPanel'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { alongParts, boardFence, gardenWall, lampColumn, pave, sheet, shrub, type P3 } from '../placeParts'
import { cutFace } from '../stEdmundsChapelStone'
import {
  bar as heightBar,
  beside,
  bins,
  cars,
  lamps,
  lot,
  poles,
  railing,
  street,
  walls as boundaries,
  wings,
  yard,
} from './plans/greatEasternStreet'

// Great Eastern Street from Mill Road to the bend, Eagle Yard and the car park
// north of the railway bridge.
// Outlines: OpenStreetMap. Eaves, ridges, chimneys and trees: Environment Agency
// 1 m lidar, December 2019.
// Fronts, colours and street furniture: Geograph photographs by John Sutton,
// 5708635 (16 March 2018), 6767029 (1 March 2021), 7020168 (16 November 2021),
// 7428490 (10 March 2023) and 8075899 (18 June 2025), and by N Chadwick, 7639979
// (3 March 2023), 7836111 (16 July 2023) and 7872630 (28 July 2023). Rears:
// 4706479, JThomas, 15 October 2015. https://www.geograph.org.uk/photo/7020168
// Eagle Yard and the flats behind: Cambridge City Council planning reports
// 16/0990/FUL and 14/0607/FUL.
// Estimated: fronts north of the first ten houses, door colours, all rear walls and
// yards, the parts of Eagle Yard behind its gable, the bays, play area and planting
// of the car park, and the position of each car, bin, sign and wire.

const joinery = '#e6e3da',
  black = '#25282a',
  gutter = 'metal:#2b2d2f',
  glass = 'glass:#3f4a56',
  curtain = 'glass:#8f9190'
const brown = 'stock:#cac8b6',
  sooty = 'stock:#bfbdab',
  yellow = 'stock:#fbf3c6',
  grime = 'stock:#b8b5a4',
  reclaimed = 'stock:#f4f3dc'
const white = 'paintedStock:#e6e5df',
  cream = 'paintedStock:#eaddb8',
  peach = 'paintedStock:#e6cdb9'
const slates = ['slate:#a5a4a3', 'slate:#9b9a9b', 'slate:#aeaca6', 'slate:#a09c99']

/** Even-looking noise from 0 to 1. A tile looks the same each time it loads. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 3.7) * 43758.5453
  return v - Math.floor(v)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const midway = (a: Vec2, b: Vec2, t = 0.5): Vec2 => [mix(a[0], b[0], t), mix(a[1], b[1], t)]

const dim = (paint: string) => '#' + new Color(paint).multiplyScalar(0.45).getHexString()

/** Paint a wall from its left end as seen from outdoors. +Z faces the viewer. */
function wall(k: Kit, site: Feature, a: Vec2, b: Vec2, paint: (w: number, base: number) => void) {
  const { base } = wallProfile(a, b, foundationLevel(site), -0.12)
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b), base))
}

type Opening = {
  kind: 'sash' | 'door' | 'wide'
  /** Middle, then the sill or step. */
  x: number
  y: number
  w: number
  h: number
  paint?: string
  /** Block over the opening: its width and height. */
  head?: Vec2
  cols?: number
  pane?: string
  sill?: string
  frame?: string
}
const leafHigh = 2

/** Face of a wall with its openings set back. */
function elevation(k: Kit, outline: Vec2[], finish: string, openings: Opening[], trim = joinery) {
  cutFace(
    k,
    outline,
    openings.map(({ x, y, w, h }): Vec2[] => [
      [x - w / 2, y],
      [x + w / 2, y],
      [x + w / 2, y + h],
      [x - w / 2, y + h],
    ]),
    finish
  )
  for (const o of openings) {
    const { x, y, w, h, kind, frame = joinery, pane = glass, cols = 1 } = o
    const [l, r, t] = [x - w / 2, x + w / 2, y + h],
      d = kind === 'door' ? 0.16 : 0.1
    const jamb = (...p: [P3, P3, P3, P3]) => sheet(k, p, trim)
    jamb([l, y, 0], [l, y, -d], [l, t, -d], [l, t, 0])
    jamb([r, y, -d], [r, y, 0], [r, t, 0], [r, t, -d])
    jamb([l, t, -d], [r, t, -d], [r, t, 0], [l, t, 0])
    if (o.head) panel(k, x, t + o.head[1] / 2, 0.012, ...o.head, trim)
    if (kind === 'door') {
      const leaf = w - 0.1
      panel(k, x, y + h / 2, -d + 0.01, w, h, frame)
      panel(k, x, y + leafHigh / 2, -d + 0.025, leaf, leafHigh, o.paint!)
      if (h > leafHigh + 0.2) panel(k, x, (y + leafHigh + t) / 2, -d + 0.025, leaf, h - leafHigh - 0.12, glass)
      for (const s of [-1, 1])
        for (const [v, high] of [
          [0.5, 0.62],
          [1.42, 0.86],
        ]) {
          panel(k, x + s * leaf * 0.23, y + v, -d + 0.034, leaf * 0.34, high, dim(o.paint!))
          panel(k, x + s * leaf * 0.23, y + v, -d + 0.044, leaf * 0.34 - 0.03, high - 0.03, o.paint!)
        }
      panel(k, x, y + 0.92, -d + 0.05, 0.22, 0.05, 'metal:#b9a06a')
      k.box(x, y - 0.06, -0.02, w + 0.06, 0.12, 0.3, 'stone:#b3ab9b')
      continue
    }
    const inner = w - 0.12
    panel(k, x, y + h * 0.27, -d + 0.012, inner, h * 0.5, o.pane ?? glass)
    panel(k, x, y + h * 0.74, -d + 0.034, inner, h * 0.5, pane)
    for (const s of [-1, 1]) {
      const [a, b] = [x + (s * inner) / 2, x + (s * w) / 2]
      panel(k, (a + b) / 2, y + h / 2, -d + 0.055, w / 2 - inner / 2, h, frame)
      const side: [P3, P3, P3, P3] = [
        [a, y, -d],
        [a, y, -d + 0.055],
        [a, t, -d + 0.055],
        [a, t, -d],
      ]
      sheet(k, s > 0 ? side : side.reverse(), frame)
    }
    for (const [v, high] of [[0.045, 0.09], [h - 0.035, 0.07], ...(kind === 'sash' ? [[h / 2, 0.055]] : [])])
      panel(k, x, y + v, -d + 0.05, inner, high, frame)
    for (let i = 1; i < cols; i++)
      panel(k, x + (i / cols - 0.5) * inner, y + h / 2, -d + 0.046, 0.026, h - 0.1, frame)
    k.box(x, y - 0.045, 0.02, w + 0.14, 0.09, 0.18, o.sill ?? trim)
  }
}

/** Oversailing course, dentils and gutter under a slate edge that can rise along its length. */
function eaves(k: Kit, w: number, [l, r]: Vec2, finish: string, dentils = true) {
  const tilt = Math.atan2(r - l, w),
    y = (l + r) / 2
  k.box(w / 2, y - 0.05, 0.05, w, 0.1, 0.1, finish, 0, 0, tilt)
  k.box(w / 2, y - 0.11, 0.155, w + 0.01, 0.1, 0.11, gutter, 0, 0, tilt)
  if (!dentils) return
  const n = Math.round(w / 0.235)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    k.box(t * w, mix(l, r, t) - 0.14, 0.03, 0.112, 0.08, 0.06, finish)
  }
}

// Corners from the front left, then round the front, as seen from the street.
type Plot = [Vec2, Vec2, Vec2, Vec2]
type Levels = { eaves: Vec2; ridge: Vec2 }
/** Outer edge of a slope, one step in front of the wall and below its top. */
function lip(p: Vec2, yaw: number, y: number, ridge: number, run: number, out = 0.17, side = 0): P3 {
  return [
    p[0] + Math.sin(yaw) * out + Math.cos(yaw) * side,
    y - ((ridge - y) / run) * out,
    p[1] + Math.cos(yaw) * out - Math.sin(yaw) * side,
  ]
}
/** Two slopes and a ridge over a plot. A verge runs out past a gable. */
function slopes(k: Kit, [a, b, c, d]: Plot, { eaves: e, ridge }: Levels, finish: string, verge: Vec2 = [0, 0]) {
  const front = yawOf(a, b),
    back = yawOf(c, d)
  const [dx, dz] = [Math.cos(front), -Math.sin(front)]
  const top = (p: Vec2, y: number, by: number): P3 => [p[0] + dx * by, y, p[1] + dz * by]
  const l = top(midway(a, d), ridge[0], -verge[0]),
    r = top(midway(b, c), ridge[1], verge[1])
  const run = [length(a, d) / 2, length(b, c) / 2]
  sheet(
    k,
    [
      lip(a, front, e[0], ridge[0], run[0], 0.17, -verge[0]),
      lip(b, front, e[1], ridge[1], run[1], 0.17, verge[1]),
      r,
      l,
    ],
    finish
  )
  sheet(
    k,
    [
      lip(c, back, e[1], ridge[1], run[1], 0.17, -verge[1]),
      lip(d, back, e[0], ridge[0], run[0], 0.17, verge[0]),
      l,
      r,
    ],
    finish
  )
  k.rod(l[0], l[1] + 0.02, l[2], r[0], r[1] + 0.02, r[2], 0.085, finish, 6)
}

/** End wall from its left corner to its right, with boards under the slates. */
function gable(k: Kit, site: Feature, a: Vec2, b: Vec2, e: number, ridge: number, finish: string, verge = '') {
  wall(k, site, a, b, (w, base) => {
    cutFace(
      k,
      [
        [0, base],
        [w, base],
        [w, e],
        [w / 2, ridge],
        [0, e],
      ],
      [],
      finish
    )
    if (!verge) return
    const run = Math.hypot(w / 2 + 0.17, ridge - e + 0.1),
      pitch = Math.atan2(ridge - e, w / 2)
    for (const s of [-1, 1])
      k.box(
        w / 2 + (s * (w / 2 + 0.17)) / 2,
        (ridge + e) / 2 - 0.13,
        0.06,
        run,
        0.17,
        0.12,
        verge,
        0,
        0,
        -s * pitch
      )
  })
}

const pots = ['#c9a36a', '#a5644a', '#c49a66', '#b9805a', '#cbb07c', '#a9684d']
/** Broad stack across the ridge with two rows of pots. */
function chimney(k: Kit, [x, z]: Vec2, yaw: number, ridge: number, seed: number, finish = sooty) {
  const top = ridge + 1.42 + noise(seed) * 0.16
  k.at(x, 0, z, yaw, () => {
    k.box(0, (ridge - 0.55 + top) / 2, 0, 1.42, top - ridge + 0.55, 0.72, finish)
    for (const [y, high, out] of [
      [top - 0.5, 0.08, 0.07],
      [top - 0.2, 0.09, 0.09],
      [top - 0.11, 0.09, 0.17],
      [top - 0.02, 0.09, 0.1],
    ])
      k.box(0, y, 0, 1.42 + out, high, 0.72 + out, finish)
    for (let i = 0; i < 6; i++) {
      const n = noise(seed + i * 1.3)
      if (n > 0.93) continue
      const h = 0.4 + n * 0.16
      k.cyl(((i % 3) - 1) * 0.43, top + h / 2, i < 3 ? 0.18 : -0.18, 0.095, 0.12, h, pots[Math.floor(n * 6)], 8)
    }
  })
  return top
}
/** Mast and comb of a television aerial. */
function aerial(k: Kit, [x, z]: Vec2, y: number, turn: number) {
  const grey = 'metal:#8e9294'
  k.at(x, y, z, turn, () => {
    k.rod(0, -0.6, 0, 0, 1.25, 0, 0.02, grey, 5)
    k.rod(-0.55, 1.2, 0, 0.6, 1.2, 0, 0.012, grey, 4)
    for (let i = 0; i < 6; i++) k.rod(i * 0.2 - 0.5, 1.2, -0.17, i * 0.2 - 0.5, 1.2, 0.17, 0.008, grey, 3)
  })
}

type Side = 'l' | 'r'
type House = {
  wall: string
  /** Side of the door as seen from the street. The stack stands at the other. */
  door: Side
  paint: string
  sashes?: 2
  /** Door of the shared passage, between the two front doors. */
  passage?: string
  stack?: true
  /** End walls that show, with their finish and verge. */
  ends?: [side: Side, finish: string, verge?: string][]
  plinth?: string
  pipe?: string
  aerial?: true
  dish?: true
  roof?: number
  rooflight?: true
  dormer?: string
  rear?: string
}
const west = { eaves: [5.5, 5.5], ridge: [7.6, 7.6] } satisfies Levels,
  north = { eaves: [5.5, 5.5], ridge: [7.8, 7.8] } satisfies Levels,
  east = { eaves: [5.2, 5.2], ridge: [7.4, 7.4] } satisfies Levels

/** Heights over the floor of one house. Its neighbours share them at each party wall. */
function levelled(site: Feature, [a, b, c, d]: Plot, { eaves: e, ridge }: Levels): Levels {
  const floor = foundationLevel(site)
  const ground = (p: Vec2, q: Vec2) => (terrainHeight(...p) + terrainHeight(...q)) / 2 - floor
  const [l, r] = [ground(a, d), ground(b, c)]
  return { eaves: [e[0] + l, e[1] + r], ridge: [ridge[0] + l, ridge[1] + r] }
}

/** Door, sash and passage of one front, with the blocks over them. */
function openings(k: Kit, site: Feature, w: number, house: House, seed: number): Opening[] {
  const place = (x: number) => (house.door === 'l' ? x : w - x)
  const door = house.passage ? 1.42 : 0.57,
    sash = door + (w - door) * 0.55
  const step = k.ground(place(door), 0.25) - foundationLevel(site) + 0.13
  const pane = (i: number) => (noise(seed + i) > 0.62 ? curtain : glass)
  return [
    { kind: 'door', x: place(door), y: step, w: 0.84, h: 2.45, paint: house.paint, head: [1.02, 0.45] },
    { kind: 'sash', x: place(sash), y: 0.8, w: 0.78, h: 1.47, head: [1.04, 0.45], pane: pane(1) },
    { kind: 'sash', x: place(sash), y: 3.3, w: 0.78, h: 1.45, head: [1.02, 0.17], pane: pane(2) },
    ...(house.passage
      ? ([
          { kind: 'door', x: place(0.47), y: step, w: 0.72, h: 2.02, paint: house.passage, head: [0.86, 0.42] },
        ] satisfies Opening[])
      : []),
    ...(house.sashes
      ? ([
          { kind: 'sash', x: place(0.82), y: 3.3, w: 0.78, h: 1.45, head: [1.02, 0.17], pane: pane(3) },
        ] satisfies Opening[])
      : []),
  ]
}

function front(k: Kit, site: Feature, [a, b]: [Vec2, Vec2], e: Vec2, house: House, seed: number) {
  wall(k, site, a, b, (w, base) => {
    elevation(
      k,
      [
        [0, base],
        [w, base],
        [w, e[1]],
        [0, e[0]],
      ],
      house.wall,
      openings(k, site, w, house, seed)
    )
    eaves(k, w, e, house.wall)
    if (house.plinth) k.box(w / 2, (base + 0.34) / 2, 0.006, w, 0.34 - base, 0.024, house.plinth)
    if (house.pipe) {
      const x = house.door === 'l' ? w - 0.12 : 0.12,
        foot = k.ground(x, 0.2) - foundationLevel(site)
      k.cyl(x, (e[0] - 0.2 + foot) / 2, 0.07, 0.038, 0.038, e[0] - 0.2 - foot, house.pipe, 6)
    }
    if (house.dish) {
      const x = house.door === 'l' ? w - 0.5 : 0.5
      k.rod(x, 4.55, 0, x, 4.7, 0.32, 0.018, 'metal:#6d7072', 5)
      k.cyl(x, 4.74, 0.38, 0.3, 0.26, 0.05, '#5d6062', 12, 1.35, 0.4)
    }
  })
}

function rear(k: Kit, site: Feature, [a, b]: [Vec2, Vec2], e: Vec2, house: House, seed: number) {
  const finish = house.rear ?? (seed % 4 < 1 ? white : grime)
  wall(k, site, a, b, (w, base) => {
    sheet(
      k,
      [
        [0, base, 0],
        [w, base, 0],
        [w, e[1], 0],
        [0, e[0], 0],
      ],
      finish
    )
    eaves(k, w, e, finish, false)
    for (const [x, y, wide, high] of [
      [w * 0.27, 4.05, 0.85, 1.3],
      [w * 0.72, 4.05, 0.85, 1.3],
      [w * 0.7, 1.5, 0.95, 1.4],
      [w * 0.24, 1.05, 0.85, 2.1],
    ]) {
      plainSash(k, x, y, 0, wide, high)
      panel(k, x, y + high / 2 + 0.1, 0.01, wide + 0.2, 0.2, 'stone:#cbc4b4')
    }
  })
}

/** One house of either row under its length of the shared roof. */
function terrace(k: Kit, site: Feature, plot: Plot, levels: Levels, house: House) {
  const seed = Number(site.id.slice(1)) % 1000
  const [a, b, c, d] = plot,
    at = levelled(site, plot, levels),
    { eaves: e, ridge } = at
  const slate = slates[house.roof ?? seed % slates.length]
  front(k, site, [a, b], e, house, seed)
  rear(k, site, [c, d], [e[1], e[0]], house, seed)
  const past = (side: Side) => (house.ends?.some(([s]) => s === side) ? 0.13 : 0)
  slopes(k, plot, at, slate, [past('l'), past('r')])
  for (const [side, finish, verge] of house.ends ?? [])
    if (side === 'l') gable(k, site, d, a, e[0], ridge[0], finish, verge)
    else gable(k, site, b, c, e[1], ridge[1], finish, verge)
  if (house.stack) {
    const [p, q, y] = house.door === 'l' ? [b, c, ridge[1]] : [d, a, ridge[0]],
      spot = midway(p, q),
      top = chimney(k, spot, yawOf(p, q), y, seed)
    if (house.aerial) aerial(k, midway(p, q, 0.41), top - 0.2, seed)
  }
  const yaw = yawOf(a, b),
    pitch = Math.atan2(ridge[0] - e[0], length(a, d) / 2)
  if (house.rooflight) {
    const [x, z] = midway(midway(a, b, 0.45), midway(d, c, 0.45), 0.27)
    k.at(x, mix(e[0], ridge[0], 0.54), z, yaw, () => {
      k.box(0, 0.05, 0, 0.72, 0.09, 1, gutter, pitch)
      k.box(0, 0.075, 0, 0.6, 0.06, 0.88, 'glass:#5b6976', pitch)
    })
  }
  if (house.dormer)
    k.at(...rearSpot(plot, 0.2), yaw + Math.PI, () => {
      const [low, high] = [e[0] + 0.45, ridge[0] - 0.18]
      k.box(0, (low + high) / 2, -1.35, 3.3, high - low, 2.7, house.dormer!)
      k.box(0, high + 0.04, -1.3, 3.45, 0.08, 2.9, 'matte:#5a5b5c')
      for (const s of [-1, 1]) plainSash(k, s * 0.8, (low + high) / 2 + 0.06, 0, 1.05, 0.95)
    })
}
const rearSpot = ([a, b, c, d]: Plot, t: number): [number, number, number] => {
  const [x, z] = midway(midway(c, d), midway(a, b), t)
  return [x, 0, z]
}

/** Room under one slope, from its high left corner round the back as seen from its low side. */
function lean(
  k: Kit,
  site: Feature,
  [hl, hr, lr, ll]: Plot,
  [high, low]: Vec2,
  finish: string,
  slate: string,
  detail: { front?: (w: number) => void; left?: (w: number, base: number) => void } = {}
) {
  const side = (left: number, right: number) => (w: number, base: number) =>
    sheet(
      k,
      [
        [0, base, 0],
        [w, base, 0],
        [w, right, 0],
        [0, left, 0],
      ],
      finish
    )
  wall(k, site, ll, lr, (w, base) => {
    side(low, low)(w, base)
    detail.front?.(w)
    k.box(w / 2, low - 0.07, 0.09, w + 0.1, 0.14, 0.05, gutter)
  })
  wall(k, site, lr, hr, side(low, high))
  wall(k, site, hl, ll, (w, base) => {
    side(high, low)(w, base)
    detail.left?.(w, base)
  })
  const yaw = yawOf(ll, lr),
    run = length(hl, ll)
  const top = (p: Vec2, by: number): P3 => [p[0] + Math.cos(yaw) * by, high + 0.03, p[1] - Math.sin(yaw) * by]
  sheet(
    k,
    [
      lip(ll, yaw, low + 0.03, high, run, 0.14, -0.06),
      lip(lr, yaw, low + 0.03, high, run, 0.14, 0.06),
      top(hr, 0.06),
      top(hl, -0.06),
    ],
    slate
  )
}

const homes: Record<string, [row: 'west' | 'north' | 'east', house: House]> = {
  w133964149: [
    'west',
    { wall: white, door: 'l', paint: '#e2e0d8', stack: true, ends: [['l', brown]], pipe: gutter, aerial: true },
  ],
  w842260815: ['west', { wall: brown, door: 'r', paint: black, sashes: 2, passage: '#5a3c2a' }],
  w842260814: ['west', { wall: white, door: 'l', paint: '#e6e4dc', stack: true, dish: true, pipe: '#d9d8d2' }],
  w842260813: ['west', { wall: yellow, door: 'r', paint: '#22305c', sashes: 2 }],
  w842260812: ['west', { wall: cream, door: 'l', paint: '#5f8f8c', stack: true, dormer: 'slate:#75797f' }],
  w842260811: ['west', { wall: brown, door: 'r', paint: '#e2e0d8', sashes: 2, dish: true, pipe: gutter }],
  w842260810: ['west', { wall: white, door: 'l', paint: '#8fa3ad', stack: true, aerial: true }],
  w842260809: ['west', { wall: sooty, door: 'r', paint: '#5a3c2a', sashes: 2, passage: '#a9ab8e' }],
  w842260808: ['west', { wall: yellow, door: 'l', paint: '#9c2f2c', stack: true, pipe: gutter }],
  w133964152: [
    'north',
    {
      wall: white,
      door: 'l',
      paint: '#22305c',
      stack: true,
      ends: [['l', brown, 'metal:#77797a']],
      pipe: gutter,
    },
  ],
  w842260805: ['north', { wall: brown, door: 'r', paint: '#e2e0d8', sashes: 2, ends: [['r', brown]] }],
  w842260760: [
    'east',
    {
      wall: brown,
      door: 'r',
      paint: '#9c2f2c',
      stack: true,
      ends: [['r', yellow, joinery]],
      roof: 1,
      aerial: true,
    },
  ],
  w842260761: ['east', { wall: cream, door: 'l', paint: '#e6dfcc', passage: '#d9d2bd' }],
  w842260762: ['east', { wall: cream, door: 'r', paint: '#8fa3ad', stack: true, pipe: 'metal:#77746c' }],
  w842260763: ['east', { wall: yellow, door: 'l', paint: '#e6e4dc', dish: true, roof: 1 }],
  w842260764: ['east', { wall: brown, door: 'r', paint: '#e6e4dc', stack: true, rooflight: true, roof: 1 }],
  w842260765: [
    'east',
    { wall: brown, door: 'l', paint: '#5f8f8c', passage: '#e2e0d8', sashes: 2, pipe: gutter },
  ],
  w842260766: ['east', { wall: brown, door: 'r', paint: '#e2e0d8', sashes: 2, stack: true, aerial: true }],
  w842260767: ['east', { wall: white, door: 'l', paint: '#a9ab8e', rooflight: true, roof: 0 }],
  w842260768: ['east', { wall: white, door: 'r', paint: '#4c5a68', stack: true, pipe: gutter, roof: 0 }],
  w842260769: ['east', { wall: brown, door: 'l', paint: '#e2e0d8', dormer: 'slate:#6b7078' }],
  w842260729: ['east', { wall: white, door: 'r', paint: '#e6e4dc', stack: true, plinth: '#3a3b3c' }],
  w842260730: ['east', { wall: brown, door: 'l', paint: '#9c2f2c', sashes: 2, pipe: gutter }],
  w842260731: ['east', { wall: peach, door: 'r', paint: '#5a3c2a', stack: true, aerial: true }],
  w842260732: ['east', { wall: brown, door: 'l', paint: '#22305c', ends: [['l', brown]] }],
}

function house(k: Kit, site: Feature) {
  const [row, spec] = homes[site.id]
  const p = site.points as Plot
  terrace(k, site, row === 'east' ? [p[2], p[3], p[0], p[1]] : p, { west, north, east }[row], spec)
  const wing = wings[site.id]
  if (!wing) return
  const [[s, S], [o, O]] = wing
  const [l, r] = row === 'east' ? [s, S] : [S, s]
  lean(
    k,
    site,
    [street(l, o), street(r, o), street(r, O), street(l, O)],
    [3.5, 2.5],
    row === 'east' && spec.wall === cream ? cream : grime,
    slates[2],
    { front: (w) => plainSash(k, w / 2, 1.45, 0, 1, 1.05) }
  )
}

/** No name is on the map. Its front steps back where the row turns north. */
function bend(k: Kit, site: Feature) {
  const p = site.points,
    plot: Plot = [p[0], p[3], p[4], p[5]]
  const at = levelled(site, plot, { eaves: west.eaves, ridge: [west.ridge[0], north.ridge[0]] }),
    { eaves: e, ridge } = at
  const [x, X] = [midway(p[0], p[5]), midway([1700.9, 547.7], [1708.5, 550])],
    span = length(x, X)
  const share = ((p[1][0] - x[0]) * (X[0] - x[0]) + (p[1][1] - x[1]) * (X[1] - x[1])) / span ** 2,
    joint = midway(x, X, share),
    [mid, top] = [mix(e[0], e[1], share), mix(ridge[0], ridge[1], share)]
  const spec: House = { wall: brown, door: 'r', paint: '#e2e0d8' }
  front(k, site, [p[0], p[1]], [e[0], mid], spec, 71)
  wall(k, site, p[1], p[2], (w, base) =>
    sheet(
      k,
      [
        [0, base, 0],
        [w, base, 0],
        [w, mid, 0],
        [0, mid, 0],
      ],
      brown
    )
  )
  wall(k, site, p[2], p[3], (w, base) => {
    const sash = (y: number, head: Vec2): Opening => ({ kind: 'sash', x: w / 2, y, w: 0.78, h: 1.46, head })
    elevation(
      k,
      [
        [0, base],
        [w, base],
        [w, e[1]],
        [0, mid],
      ],
      brown,
      [sash(0.8, [1.04, 0.45]), sash(3.3, [1.02, 0.17])]
    )
    eaves(k, w, [mid, e[1]], brown)
  })
  rear(k, site, [p[4], p[5]], [e[1], e[0]], spec, 72)
  const up = ([u, v]: Vec2, y: number): P3 => [u, y, v]
  const [a, b, c] = [yawOf(p[0], p[1]), yawOf(p[2], p[3]), yawOf(p[4], p[5])]
  const near = lip(p[1], a, mid, top, 3.4, 0.17, 0.06),
    far = lip(p[2], b, mid, top, 3)
  const slate = slates[2]
  sheet(k, [lip(p[0], a, e[0], ridge[0], 3.4), near, up(joint, top), up(x, ridge[0])], slate)
  sheet(k, [near, far, up(joint, top)], slate)
  sheet(k, [far, lip(p[3], b, e[1], ridge[1], 3), up(X, ridge[1]), up(joint, top)], slate)
  sheet(
    k,
    [lip(p[4], c, e[1], ridge[1], 3), lip(p[5], c, e[0], ridge[0], 3.4), up(x, ridge[0]), up(X, ridge[1])],
    slate
  )
  k.rod(...up(x, ridge[0] + 0.02), ...up(X, ridge[1] + 0.02), 0.085, slate, 6)
}

/** Grey headers scattered over a new wall of reclaimed brick, clear of its openings. */
function flecks(k: Kit, w: number, high: (x: number) => number, holes: Opening[], count: number, seed: number) {
  for (let i = 0; i < count; i++) {
    const long = noise(seed + i * 3) > 0.6 ? 0.44 : 0.22,
      x = mix(0.2, w - 0.2, noise(seed + i * 3 + 1)),
      y = 0.1 + Math.floor(noise(seed + i * 3 + 2) * (high(x) / 0.075 - 2)) * 0.075
    if (holes.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.45 && y > o.y - 0.2 && y < o.y + o.h + 0.5)) continue
    panel(k, x, y, 0.007, long, 0.062, i % 3 ? 'stock:#9c9b98' : 'stock:#c1b596')
  }
}

// Eagle Yard, seen from the car park. X runs east along its south wall and +Z
// south, so its depth is negative. Photographs show its street door at the north
// end. The climber between its gable windows was gone by November 2021.
const inwards = 3.16,
  yardLevels = { west: 5.66, ridge: 9.16, east: 12.66, back: -8.05, eaves: 5.3, top: 7.35 }
function eagleYard(k: Kit, site: Feature) {
  const [a, b, c, d] = site.points
  const { west, ridge, east, back, eaves: e, top } = yardLevels
  const slate = 'slate:#8b9097',
    stone = 'stone:#d6c8a2'
  // Street front
  wall(k, site, a, b, (w, base) => {
    const step = k.ground(6.9, 0.25) - foundationLevel(site) + 0.12
    const sash = (x: number, y: number, head?: Vec2): Opening => ({
      kind: 'sash',
      x,
      y,
      w: 0.74,
      h: 1.6,
      head,
      sill: stone,
    })
    const holes: Opening[] = [
      sash(1.27, 0.8, [0.98, 0.45]),
      sash(5.05, 0.8, [0.98, 0.45]),
      sash(1.27, 3.35),
      sash(5.05, 3.35),
      sash(6.95, 3.35),
      { kind: 'door', x: 6.95, y: step, w: 0.9, h: 2.4, paint: '#6f4a2e', head: [1.02, 0.3], frame: '#6f4a2e' },
    ]
    elevation(
      k,
      [
        [0, base],
        [w, base],
        [w, e],
        [0, e],
      ],
      reclaimed,
      holes,
      '#e4dcc4'
    )
    flecks(k, w, () => e - 0.2, holes, 150, 11)
    eaves(k, w, [e, e], reclaimed)
    for (const [i, x] of [0.13, 0.13, 0.13].entries())
      k.box(x, 4.86 + i * 0.1, 0.03 + i * 0.03, 0.26, 0.1, 0.06 + i * 0.06, reclaimed)
    k.cyl(2.35, (e - 0.1) / 2, 0.08, 0.042, 0.042, e - 0.2, gutter, 8)
  })
  k.at(d[0], 0, d[1], yawOf(d, a), () => {
    const face = (finish: string, ...p: P3[]) => sheet(k, p, finish)
    const base = wallProfile(d, a, foundationLevel(site), -0.12).base
    // South gable
    const sash = (x: number, y: number): Opening => ({
      kind: 'sash',
      x,
      y,
      w: 1,
      h: 1.6,
      cols: 2,
      sill: stone,
    })
    const holes = [sash(7.66, 0.9), sash(10.66, 0.9), sash(7.66, 3.7), sash(10.66, 3.7)]
    const stack: Vec2 = [ridge - 0.75, ridge + 0.75]
    elevation(
      k,
      [
        [west, base],
        [east, base],
        [east, e],
        [ridge, top],
        [west, e],
      ],
      reclaimed,
      holes,
      joinery
    )
    for (const { x, y, w, h } of holes) panel(k, x, y + h + 0.15, 0.008, w + 0.3, 0.3, 'stock:#fff0c2')
    k.at(west, 0, 0, 0, () =>
      flecks(
        k,
        east - west,
        (x) => e - 0.1 + (top - e) * (1 - Math.abs(x - 3.5) / 3.5),
        holes.map((o) => ({ ...o, x: o.x - west })),
        230,
        500
      )
    )
    // The stack stands flush with the gable, over its middle.
    const high = top + 1.5
    k.box(ridge, (6.7 + high) / 2, -0.36, stack[1] - stack[0], high - 6.7, 0.74, reclaimed)
    k.box(ridge, high - 0.06, -0.36, 1.62, 0.12, 0.86, reclaimed)
    k.box(ridge, high - 0.2, -0.36, 1.56, 0.08, 0.8, reclaimed)
    for (const s of [-1, 0, 1]) k.cyl(ridge + s * 0.42, high + 0.22, -0.36, 0.11, 0.13, 0.46, '#cf9b74', 10)
    // Dish and aerial
    k.rod(ridge + 0.1, 6.35, 0, ridge + 0.1, 6.45, 0.28, 0.02, 'metal:#6d7072', 6)
    k.cyl(ridge + 0.1, 6.5, 0.34, 0.37, 0.33, 0.05, '#6a6d6f', 16, 1.3, 0.35)
    k.rod(ridge + 0.05, 5.8, 0.05, ridge + 0.05, 8.3, 0.05, 0.022, '#d9d9d6', 6)
    k.rod(ridge + 0.05, 8.28, 0.05, ridge - 1.15, 8.34, 0.05, 0.014, '#d9d9d6', 5)
    // Front range
    const v = 0.07,
      drop = e - 0.17 * ((top - e) / 3.5)
    face(slate, [east + 0.17, drop, v], [east + 0.17, drop, back], [ridge, top, back], [ridge, top, v])
    face(slate, [west - 0.17, drop, back], [west - 0.17, drop, v], [ridge, top, v], [ridge, top, back])
    for (const s of [-1, 1])
      k.box(ridge + s * 1.84, (top + drop) / 2 - 0.06, 0.035, 4.1, 0.06, 0.07, '#4b4f55', 0, 0, -s * 0.529)
    k.rod(ridge, top + 0.02, v - 0.8, ridge, top + 0.02, back, 0.08, slate, 6)
    k.box(west - 0.2, drop - 0.02, back / 2, 0.1, 0.1, -back, gutter)
    // Its west wall, over the terrace and the rear rooms
    k.at(west, 0, back, -Math.PI / 2, () =>
      elevation(
        k,
        [
          [0, 2.9],
          [-back, 2.9],
          [-back, e],
          [0, e],
        ],
        reclaimed,
        [{ kind: 'wide', x: 5.9, y: 3.1, w: 1, h: 2, cols: 1 }]
      )
    )
    // Rear room and terrace on the south side
    const inner = inwards,
      deep = -4
    const wing = (x: number) => mix(2.6, 4.2, x / inner)
    elevation(
      k,
      [
        [0, base],
        [west, base],
        [west, 3],
        [inner, 3],
        [inner, wing(inner)],
        [0, wing(0)],
      ],
      reclaimed,
      [{ kind: 'wide', x: 4.5, y: 1.2, w: 0.55, h: 0.7 }]
    )
    k.box((inner + west) / 2, 3.03, -0.06, west - inner, 0.07, 0.3, '#4b4f55')
    for (let i = 0; i < 5; i++)
      k.box((inner + west) / 2, 3.16 + i * 0.13, -0.05, west - inner, 0.09, 0.03, 'matte:#8a7558')
    for (const x of [inner + 0.05, (inner + west) / 2, west - 0.05])
      k.box(x, 3.36, -0.09, 0.07, 0.7, 0.05, 'matte:#75634c')
    face('flags:#b5b0a6', [inner, 2.95, 0], [west, 2.95, 0], [west, 2.95, deep], [inner, 2.95, deep])
    k.at(inner, 0, 0, Math.PI / 2, () =>
      face(reclaimed, [0, 2.9, 0], [-deep, 2.9, 0], [-deep, 4.2, 0], [0, 4.2, 0])
    )
    face(slate, [-0.14, 2.54, back], [-0.14, 2.54, 0.06], [inner, 4.23, 0.06], [inner, 4.23, back])
    k.box(-0.18, 2.5, back / 2, 0.1, 0.1, -back, gutter)
    // Two storeys on the north side
    k.at(0, 0, deep, 0, () =>
      elevation(
        k,
        [
          [inner, 2.9],
          [west, 2.9],
          [west, 5],
          [inner, 5],
        ],
        reclaimed,
        [{ kind: 'wide', x: 4.9, y: 3.75, w: 0.5, h: 0.85 }]
      )
    )
    face(
      slate,
      [inner - 0.1, 4.95, deep + 0.15],
      [west, 4.95, deep + 0.15],
      [west, 6.3, back],
      [inner - 0.1, 6.3, back]
    )
    k.box((inner + west) / 2, 4.9, deep + 0.18, west - inner + 0.1, 0.1, 0.1, gutter)
    k.at(inner, 0, back, -Math.PI / 2, () =>
      face(reclaimed, [0, 4, 0], [deep - back, 4, 0], [deep - back, 5, 0], [0, 6.27, 0])
    )
  })
  // The yard behind sees plain walls.
  wall(k, site, c, d, (w, base) => {
    sheet(
      k,
      [
        [0, base, 0],
        [w, base, 0],
        [w, 2.6, 0],
        [0, 2.6, 0],
      ],
      reclaimed
    )
    plainSash(k, 2.2, 1.5, 0, 1.2, 1.1)
    plainSash(k, 5.4, 1.1, 0, 0.9, 2.1)
  })
  wall(k, site, b, c, (w, base) =>
    cutFace(
      k,
      [
        [6, base],
        [w, base],
        [w, 2.6],
        [w - inwards, 4.2],
        [w - inwards, 6.3],
        [6, 6.3],
      ],
      [],
      reclaimed
    )
  )
}

/** Four flats under one shallow slope. The frame is that of Eagle Yard. */
function flats(k: Kit, site: Feature) {
  const [a, b, c, d] = site.points
  const brick = 'stock:#f3e6c6',
    render = 'matte:#e4e1d8',
    slate = 'slate:#92969b',
    trim = '#6d7072'
  const w = length(d, a),
    back = -length(c, d)
  const roof = (z: number) => mix(6, 5.2, z / back)
  const base = wallProfile(d, a, foundationLevel(site), -0.12).base
  k.at(d[0], 0, d[1], yawOf(d, a), () => {
    // Each part: left and right, then its south wall.
    const parts: [Vec2, number][] = [
      [[0, 5.9], -4.5],
      [[5.9, 8.3], -2.6],
      [[8.3, w], 0],
    ]
    for (const [[l, r], z] of parts) {
      const mid = (l + r) / 2,
        wide = r - l
      const lights: Opening[] =
        wide > 6
          ? [1.8, 5.2].flatMap((x) =>
              [0.95, 3.6].map((y): Opening => ({ kind: 'wide', x: l + x, y, w: 1.6, h: 1.3, cols: 3 }))
            )
          : wide > 3
            ? [1.6, 4.3].map((x): Opening => ({ kind: 'wide', x: l + x, y: 3.7, w: 1.3, h: 1.2, cols: 2 }))
            : [
                { kind: 'door', x: mid, y: 0.05, w: 1, h: 2.3, paint: '#4c5a68' },
                { kind: 'wide', x: mid, y: 3.7, w: 0.9, h: 1.2 },
              ]
      k.at(0, 0, z, 0, () => {
        const low = wide > 3 && wide < 6 ? 2.9 : base
        elevation(
          k,
          [
            [l, low],
            [r, low],
            [r, roof(z)],
            [l, roof(z)],
          ],
          render,
          lights
        )
        // Brick frames each panel of render.
        for (const x of [l + 0.22, r - 0.22])
          k.box(x, (low + roof(z)) / 2, 0.02, 0.44, roof(z) - low, 0.05, brick)
        k.box(mid, roof(z) - 0.28, 0.02, wide - 0.88, 0.5, 0.05, brick)
        k.box(mid, roof(z) - 0.02, 0.2, wide + 0.2, 0.16, 0.05, trim)
      })
      const y = roof(z) + 0.03
      sheet(
        k,
        [
          [l - 0.12, y - 0.0762 * 0.2, z + 0.22],
          [r + 0.12, y - 0.0762 * 0.2, z + 0.22],
          [r + 0.12, roof(back) + 0.03, back - 0.15],
          [l - 0.12, roof(back) + 0.03, back - 0.15],
        ],
        slate
      )
    }
    // Returns where the wall steps back, all facing west.
    for (const [x, near, far] of [
      [8.3, 0, -2.6],
      [5.9, -2.6, -4.5],
    ])
      k.at(x, 0, far, -Math.PI / 2, () =>
        sheet(
          k,
          [
            [0, base, 0],
            [near - far, base, 0],
            [near - far, roof(near), 0],
            [0, roof(far), 0],
          ],
          brick
        )
      )
    // One-storey room in the south-west corner
    elevation(
      k,
      [
        [0, base],
        [5.9, base],
        [5.9, 3],
        [0, 3],
      ],
      render,
      [
        { kind: 'wide', x: 2.2, y: 0.9, w: 2.2, h: 1.35, cols: 3 },
        { kind: 'door', x: 5.1, y: 0.05, w: 1, h: 2.3, paint: '#4c5a68' },
      ]
    )
    k.box(2.95, 2.95, 0.03, 6.05, 0.2, 0.14, trim)
    sheet(
      k,
      [
        [0, 3, 0],
        [5.9, 3, 0],
        [5.9, 3, -4.5],
        [0, 3, -4.5],
      ],
      'matte:#7a7b7a'
    )
    k.at(5.9, 0, 0, Math.PI / 2, () =>
      sheet(
        k,
        [
          [0, base, 0],
          [2.6, base, 0],
          [2.6, 3, 0],
          [0, 3, 0],
        ],
        brick
      )
    )
  })
  wall(k, site, a, b, (wide, foot) => {
    sheet(
      k,
      [
        [0, foot, 0],
        [wide, foot, 0],
        [wide, 5.2, 0],
        [0, 6, 0],
      ],
      brick
    )
    for (const y of [1.5, 4.2]) plainSash(k, 3.2, y, 0, 0.9, 1.2)
  })
  wall(k, site, b, c, (wide, foot) => {
    sheet(
      k,
      [
        [0, foot, 0],
        [wide, foot, 0],
        [wide, 5.2, 0],
        [0, 5.2, 0],
      ],
      brick
    )
    k.box(wide / 2, 5.14, 0.16, wide + 0.2, 0.12, 0.1, gutter)
  })
  wall(k, site, c, d, (wide, foot) =>
    cutFace(
      k,
      [
        [0, foot],
        [wide, foot],
        [wide, 3],
        [wide - 4.5, 3],
        [wide - 4.5, roof(-4.5)],
        [0, 5.2],
      ],
      [],
      brick
    )
  )
}

/** White slate-roofed room against the first gable of the east row. */
function yardRoom(k: Kit, site: Feature) {
  const [se, ne, nw, sw] = site.points
  lean(k, site, [nw, ne, se, sw], [4.4, 2.8], white, 'slate:#8d9094', {
    left(w, base) {
      k.box(w / 2, (base + 0.36) / 2, 0.008, w, 0.36 - base, 0.03, black)
    },
    front(w) {
      panel(k, w / 2, 1.02, 0.008, 2.5, 2.04, black)
      for (let i = 0; i < 12; i++) panel(k, w / 2 + (i - 5.5) * 0.2, 1.02, 0.02, 0.185, 2, '#4b5257')
      k.box(w / 2, 2.2, 0.02, 2.9, 0.3, 0.06, joinery)
    },
  })
  // Lead over the top of the slates
  const [x, z] = midway(nw, ne)
  k.at(x, 4.46, z, yawOf(nw, ne), () => k.box(0, 0, 0.06, length(nw, ne), 0.2, 0.05, 'metal:#8b8f92'))
}

// Ground. The mapped surface of the street stays, with worn repairs 6 mm over it
// and paint 6 mm over those.
const worn = -0.003,
  marked = 0.003,
  footway = 0.062
/** Level strip of the street between two stations and two offsets. */
function strip(k: Kit, [s, S]: Vec2, [o, O]: Vec2, y: number, finish: string, Y = y) {
  const at = (s: number, o: number, y: number): P3 => {
    const [x, z] = street(s, o)
    return [x, y, z]
  }
  const [a, b, c, d] = [at(s, o, y), at(s, O, y), at(S, O, Y), at(S, o, Y)]
  k.tri(a, b, c, finish)
  k.tri(a, c, d, finish)
}
/** The bends of the street, so that a long strip follows them. */
const knots = (from: number, to: number) => {
  const all = [from, ...[63.65, 81.96].filter((s) => s > from && s < to), to]
  return all.slice(1).map((s, i): Vec2 => [all[i], s])
}
const long = (k: Kit, from: number, to: number, o: Vec2, y: number, finish: string) => {
  for (const part of knots(from, to)) strip(k, part, o, y, finish)
}
const line = 'marking:#d6d3c8',
  amber = 'marking:#c6aa55'

function* carriageway(k: Kit) {
  // Red-brown asphalt in lengths, patched in grey across half or all of the road.
  const tones = ['#bcaaa0', '#b3a298', '#c4b2a6', '#a59d96', '#908d89']
  const stops = [6.2, 11.5, 19, 24.6, 31, 39.5, 44, 52.3, 58, 63.65, 70.2, 77, 81.96, 88.5, 93, 100]
  for (let i = 1; i < stops.length; i++) {
    const [s, S] = [stops[i - 1], stops[i]],
      split = mix(-0.7, 0.9, noise(i)),
      cut = mix(s, S, 0.35 + noise(i + 40) * 0.3)
    const tone = (n: number) => 'asphalt:' + tones[Math.floor(noise(i * 5 + n) ** 1.5 * tones.length)]
    terrain(k, () => {
      strip(k, [s, S], [-2.72, split], worn, tone(1))
      strip(k, [s, cut], [split, 2.93], worn, tone(2))
      strip(k, [cut, S], [split, 2.93], worn, tone(3))
    })
    yield
  }
  terrain(k, () => {
    long(k, 6.2, 100, [-2.93, -2.72], worn, 'setts:#a79d90')
    for (const o of [-2.62, -2.48]) long(k, 5.4, 100, [o - 0.03, o + 0.03], marked, amber)
    for (const o of [2.52, 2.66]) long(k, 5.4, 23.4, [o - 0.03, o + 0.03], marked, amber)
    for (let s = 8.4; s < 44; s += 4.2) strip(k, [s, s + 2], [-0.05, 0.05], marked, line)
    for (const s of [4.5, 5])
      for (let o = 0.15; o < 2.7; o += 0.9) strip(k, [s, s + 0.2], [o, o + 0.6], marked, line)
  })
  yield
  // The pavements stop short of the walls. Flags carry on to their feet.
  const flags = 'pavement:#b9b3a7'
  terrain(k, () => {
    strip(k, [6.1, 22.5], [-4.62, -4.42], footway, flags)
    strip(k, [29.2, 30.7], [-5, -4.42], -0.033, flags, footway)
    long(k, 30.7, 79.88, [-5.02, -4.42], footway, flags)
    long(k, 79.88, 83.6, [-5.7, -4.42], footway, flags)
    long(k, 83.6, 100, [-4.8, -4.42], footway, flags)
    long(k, 60, 100, [4.42, 5.1], footway, flags)
    strip(k, [21.9, 28], [4.42, 4.72], footway, flags)
  })
  yield
}

function* carPark(k: Kit) {
  const asphalt = 'asphalt:#cbc6bd',
    level = -0.014
  // Entrance and aisle, then both groups of bays
  pave(
    k,
    [
      street(24.1, -2.97),
      street(29.1, -2.97),
      street(29.2, -4.45),
      yard(12.5, 1.02),
      yard(9, 1.3),
      lot(1.2, -2),
      lot(5, -1.8),
      lot(5, -6.6),
      lot(19.6, -6.6),
      // Square past the path to the steps, which leaves the aisle here
      lot(22.6, -5.2),
      lot(22.6, 1.8),
      lot(10.6, 1.8),
      lot(10.6, 6.6),
      lot(1, 6.6),
      street(22.6, -5),
      street(22.6, -4.45),
      street(24.1, -4.45),
    ],
    level,
    asphalt
  )
  yield
  terrain(k, () => {
    strip(k, [24.1, 29.1], [-2.99, -2.83], -0.004, 'stone:#b2ada3')
    const stroke = ([a, A]: Vec2, [p, P]: Vec2, y: number, finish: string) => {
      const q = (a: number, p: number): P3 => {
        const [x, z] = lot(a, p)
        return [x, y, z]
      }
      // Along the aisle and north of it make a right-handed pair.
      k.tri(q(a, p), q(A, p), q(A, P), finish)
      k.tri(q(a, p), q(A, P), q(a, P), finish)
    }
    for (const [a, A, p, P] of [
      [2.5, 5.5, -1.2, 0.6],
      [9.4, 13.8, -0.4, 1.5],
      [16.2, 18.8, -1.6, 0.2],
      [7.6, 9.6, -5.4, -3.6],
    ])
      stroke([a, A], [p, P], level + 0.005, 'asphalt:#a8a49e')
    for (let i = 0; i <= 6; i++) stroke([4.96 + i * 2.4, 5.04 + i * 2.4], [-6.5, -1.9], level + 0.01, line)
    for (let i = 0; i <= 4; i++) stroke([0.96 + i * 2.4, 1.04 + i * 2.4], [1.9, 6.5], level + 0.01, line)
  })
  yield
  // Path to the flats, their front garden, the bed at Eagle Yard and the play area
  const soil = 'aggregate:#84705a'
  pave(
    k,
    [
      [1667.35, 594.3],
      [1666.05, 594.9],
      [1661.05, 584.95],
      [1662.4, 585.6],
    ],
    -0.016,
    'flags:#c6c0b4'
  )
  pave(k, [lot(10.2, -6.55), lot(11.8, -6.55), lot(11.7, -9.6), lot(10.2, -9.6)], -0.018, 'flags:#c6c0b4')
  pave(k, [yard(5.7, 0), yard(12.4, 0), yard(12.4, 1), yard(5.7, 1)], -0.03, soil)
  pave(k, [lot(5.2, -7.3), lot(9.9, -7.3), lot(9.9, -8.4), lot(5.2, -8.4)], -0.03, soil)
  pave(k, [lot(12.1, -7.3), lot(19.2, -7.3), lot(19.2, -8.4), lot(12.1, -8.4)], -0.03, soil)
  pave(k, [street(8, -4.75), street(22.6, -4.9), street(22, -6.3), street(8.4, -6.2)], -0.03, soil)
  pave(
    k,
    [
      [1653.4, 593],
      [1656.6, 592.7],
      [1657.5, 599.9],
      [1657, 601.7],
      [1652.6, 603.6],
    ],
    -0.03,
    'aggregate:#93785a'
  )
  yield
}

function* corner(k: Kit) {
  gardenWall(k, railing, 0.45, 'plaster:#a3a197', 'plaster:#b0aea3', 0.3)
  yield
  // Pale tubes beside Mill Road for the first five metres, then old flat bars.
  const [a, b, c, d] = railing,
    turn = midway(c, d, 1.75 / length(c, d))
  const pale = 'metal:#a9adab'
  for (const _ of alongParts(k, [a, b, c, turn], 0.14, () => k.box(0, 0.92, 0, 0.035, 0.82, 0.035, pale)))
    continue
  yield
  const rust = ['#6b4230', '#82563c', '#5a3c30', '#7c6455', '#9a8472', '#744a35']
  yield* alongParts(k, [turn, d], 0.105, (size, i) => {
    k.box(0, 0.94, 0.01 * (i % 2), size * 0.52, 0.78, 0.018, rust[Math.floor(noise(i) * rust.length)])
  })
  const rails = (line: Vec2[], finish: string) => {
    for (const _ of alongParts(k, line, 2, (size) => {
      for (const y of [0.56, 1.33]) k.box(0, y, 0, size + 0.02, 0.05, 0.06, finish)
      k.box(-size / 2, 0.88, -0.03, 0.06, 0.92, 0.06, finish)
    }))
      continue
  }
  rails([a, b, c, turn], pale)
  rails([turn, d], '#70452f')
  yield
  // Street plate, red notice and the bar over the way in
  const face = yawOf(c, d)
  terrain(k, () => {
    const [x, z] = midway(c, d, 0.052)
    k.at(x, 0, z, face, () => {
      k.box(0, 0.98, 0.05, 0.96, 0.42, 0.02, '#e2dcc6')
      const style = { font: 'Arial,sans-serif', weight: 700, border: false, height: 0.8 }
      k.sign(0, 1.07, 0.063, 0.9, 0.17, 'GREAT EASTERN', '#e2dcc6', '#23262a', 0, style)
      k.sign(0, 0.89, 0.063, 0.5, 0.17, 'STREET', '#e2dcc6', '#23262a', 0, style)
    })
    const [u, v] = midway(c, d, 0.965)
    k.at(u, 0, v, face, () => k.box(0, 0.98, 0.05, 0.42, 0.56, 0.015, '#a3322d'))
    const post = (at: Vec2, from: number, to: number) => {
      const n = Math.max(1, Math.round((to - from) / 0.3))
      for (let i = 0; i < n; i++)
        k.box(
          at[0],
          mix(from, to, (i + 0.5) / n),
          at[1],
          0.13,
          (to - from) / n,
          0.13,
          i % 2 ? '#dfae22' : black
        )
    }
    const [p, q] = heightBar
    post(p, -0.1, 2.2)
    post(q, 1.35, 2.05)
    for (let i = 0; i < 6; i++) {
      const [x, z] = midway(p, q, (i + 0.5) / 6)
      k.box(x, 2.12, z, length(p, q) / 6, 0.12, 0.1, i % 2 ? black : '#dfae22', 0, yawOf(p, q))
    }
  })
  yield
  // Leaning post with the sign for a road without a way through, and a litter bin
  terrain(k, () => {
    k.at(1676.1, 0, 620.3, 0.12, () => {
      k.rod(0, -0.1, 0, 0.14, 3, -0.03, 0.038, 'metal:#8d9292', 8)
      k.box(0.13, 2.66, 0.02, 0.62, 0.62, 0.02, '#1f4f9c', 0, 0, -0.05)
      k.box(0.13, 2.58, 0.034, 0.1, 0.38, 0.01, '#f1f1ec', 0, 0, -0.05)
      k.box(0.135, 2.8, 0.036, 0.36, 0.1, 0.012, '#b3302c', 0, 0, -0.05)
    })
    k.at(1676.7, 0, 619, 0.45, () => {
      k.box(0, 0.55, 0, 0.46, 1, 0.46, black)
      k.box(0, 1.09, 0, 0.52, 0.1, 0.52, '#1b1d1f')
      for (const s of [-1, 1]) panel(k, 0, 0.55 + s * 0.24, 0.236, 0.34, 0.36, '#34383b')
      panel(k, 0, 0.98, 0.236, 0.32, 0.1, '#0f1011')
    })
  })
  yield
}

/** Low fence of hoops over a rail. */
function* hoops(k: Kit, path: Vec2[]) {
  const paint = 'metal:#3e5a48'
  yield* alongParts(k, path, 0.32, (size) => {
    const [l, r] = [-size * 0.3, size * 0.3]
    for (const x of [l, r]) k.box(x, 0.44, 0, 0.024, 0.9, 0.024, paint)
    k.rod(l, 0.88, 0, l / 2, 0.98, 0, 0.012, paint, 4)
    k.rod(l / 2, 0.98, 0, r / 2, 0.98, 0, 0.012, paint, 4)
    k.rod(r / 2, 0.98, 0, r, 0.88, 0, 0.012, paint, 4)
    k.box(0, 0.16, 0, size + 0.01, 0.04, 0.03, paint)
    k.box(0, 0.78, 0, size + 0.01, 0.04, 0.03, paint)
  })
}

const wires: [from: number, s: number, o: number][] = [
  [0, 39.6, -4.86],
  [0, 46.1, -4.9],
  [0, 54.5, -4.94],
  [0, 62.9, -4.98],
  [0, 41.6, 4.1],
  [0, 51, 4.2],
  [0, 60.4, 4.25],
  [1, 67.3, -4.9],
  [1, 75.7, -4.75],
  [1, 87.7, -4.72],
  [1, 95.9, -4.72],
  [1, 65, 4.3],
  [1, 87, 5],
  [1, 95, 5],
]
function telegraph(k: Kit) {
  const head = poles.map(([x, z]) => terrainHeight(x, z) + 8.6),
    cable = '#3c3f41'
  terrain(k, () => {
    for (const [x, z] of poles) {
      k.cyl(x, 4.4, z, 0.105, 0.145, 9.2, 'matte:#5b4030', 9)
      k.box(x, 8.55, z, 0.34, 0.12, 0.34, '#3a3c3e')
      k.cyl(x, 8.2, z, 0.16, 0.16, 0.3, '#54585b', 8)
      k.box(x - 0.14, 1.4, z, 0.05, 2.8, 0.09, 'metal:#7f8486')
      for (let i = 0; i < 6; i++)
        k.rod(x, 3 + i * 0.8, z, x + (i % 2 ? 0.26 : -0.26), 3 + i * 0.8, z, 0.014, gutter, 4)
    }
  })
  absolute(k, () => {
    for (const [i, s, o] of wires) {
      const [x, z] = street(s, o)
      k.rod(
        poles[i][0],
        head[i],
        poles[i][1],
        x,
        terrainHeight(x, z) + (o < 0 ? 5.35 : 5.05),
        z,
        0.013,
        cable,
        3
      )
    }
    k.rod(poles[0][0], head[0], poles[0][1], poles[1][0], head[1], poles[1][1], 0.014, cable, 3)
  })
}

function wheeledBin(k: Kit, body: string) {
  k.box(0, 0.55, 0, 0.5, 0.82, 0.56, body)
  k.box(0, 1, 0.01, 0.57, 0.08, 0.68, body)
  k.box(0, 0.12, -0.24, 0.52, 0.2, 0.18, '#1e2022')
}

const greens = ['#5d7f45', '#6c8a4c', '#4f7040', '#768a4a']
const shrubs: [at: Vec2, size: number][] = [
  [yard(6.5, 0.55), 0.85],
  [yard(7.5, 0.6), 1],
  [yard(8.7, 0.5), 0.75],
  [yard(9.8, 0.6), 0.95],
  [yard(11.6, 0.55), 0.7],
  [lot(6.2, -7.9), 0.9],
  [lot(8.6, -7.8), 1.2],
  [lot(13.2, -7.9), 1.1],
  [lot(15.6, -7.8), 0.85],
  [lot(18.2, -7.9), 1.3],
  [street(10.4, -5.5), 1.1],
  [street(13.2, -5.4), 1.3],
  [street(17.8, -5.5), 1.2],
  [street(20.6, -5.4), 1],
]

const place: Place = {
  *paint(k) {
    yield* carriageway(k)
    yield* carPark(k)
    yield* corner(k)
    for (const [name, path, , height] of boundaries) {
      const kind = name.split('-')[0]
      if (kind === 'board') boardFence(k, path, height)
      else if (kind === 'brick') gardenWall(k, path, height - 0.06, 'stock:#f0dfba')
      else if (kind === 'hoops') yield* hoops(k, path)
      yield
    }
    for (const [i, { at, yaw, paint }] of cars.entries()) {
      parkedCar(k, {
        way: 'w3959574',
        segment: 0,
        centre: at,
        yaw,
        paint,
        scale: 1 - noise(i + 7) * 0.08,
        height: 1 + noise(i + 90) * 0.07,
      })
      yield
    }
    for (const [x, z] of lamps) lampColumn(k, x, z, beside(20, 0).yaw)
    telegraph(k)
    yield
    // Cycle hoops and bollards that take the place of the first car
    terrain(k, () => {
      for (const s of [16.1, 17.7])
        k.at(...spot(s, 2.25), () => {
          for (const z of [-0.37, 0.37]) k.box(0, 0.36, z, 0.055, 0.86, 0.055, black)
          k.box(0, 0.79, 0, 0.055, 0.055, 0.79, black)
        })
      for (const s of [14.5, 19.3])
        k.at(...spot(s, 2.25), () => {
          k.cyl(0, 0.45, 0, 0.065, 0.075, 1, black, 10)
          k.ball(0, 0.99, 0, 0.085, 0.085, 0.085, black)
          for (const y of [0.55, 0.76]) k.cyl(0, y, 0, 0.074, 0.074, 0.09, '#e4e4de', 10)
        })
    })
    for (const [s, paint, turn] of [
      [16.35, '#2f6fa8', 0.08],
      [17.45, '#6f7476', Math.PI - 0.06],
    ] as const) {
      const [x, , z, yaw] = spot(s, 2.25)
      rigid(k, terrainHeight(x, z), () => k.at(x, 0, z, yaw + turn, () => bicycle(k, paint, false)))
      yield
    }
    for (const [s, o, n] of bins)
      for (let i = 0; i < n; i++)
        terrain(k, () =>
          k.at(...spot(s + (i - (n - 1) / 2) * 0.64, o), () =>
            wheeledBin(k, ['#3f6c9c', '#3c5a37', '#26282a'][(i + Math.round(s)) % 3])
          )
        )
    // Bench in the play area
    terrain(k, () =>
      k.at(1653.9, 0, 598.2, 1.2, () => {
        for (const [y, z] of [
          [0.45, 0.12],
          [0.45, -0.04],
          [0.68, -0.19],
          [0.84, -0.22],
        ])
          k.box(0, y, z, 1.7, z > -0.1 ? 0.04 : 0.11, z > -0.1 ? 0.13 : 0.035, 'matte:#86694a')
        for (const s of [-0.65, 0.65]) k.box(s, 0.3, -0.03, 0.06, 0.66, 0.36, black)
      })
    )
    yield
    // Pampas grass, green below and pale at its plumes
    const [x, z] = [1674, 594.9]
    rigid(k, k.ground(x, z), () => {
      clump(k, [x, 0, z], 1.3, 1.5, '#a9ad72', { cards: 16, seed: 1 })
      clump(k, [x, 0, z], 2.3, 1.1, '#e6d9b4', { cards: 12, seed: 3, spikes: true, light: 1.2 })
    })
    for (const [i, [[x, z], size]] of shrubs.entries()) {
      shrub(k, x, z, size, greens[i % greens.length])
      yield
    }
  },
  homes: {
    ...Object.fromEntries(Object.keys(homes).map((id) => [id, house])),
    w842260771: bend,
    w842260806: eagleYard,
    w1191473856: flats,
    w842260759: yardRoom,
  },
}
/** Frame on the street for k.at. */
function spot(s: number, o: number): [number, number, number, number] {
  const { x, z, yaw } = beside(s, o)
  return [x, 0, z, yaw]
}
export default place
