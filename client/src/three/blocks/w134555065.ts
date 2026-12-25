import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { cutFace } from '../regional/stEdmundsChapelStone'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Petersfield Mansions, flats by Rowland Carmichael Architects, about 1995.
// Architect, date, south-west tower and both fronts beside it, 5 April 2000:
//   http://www.cambridge2000.com/cambridge2000/html/0004/P4050449.html
// Park front from the play area, 25 August 2020: https://www.geograph.org.uk/photo/8159992
// Stair bay, bows and boundary at close range, 27 April 2020: https://www.geograph.org.uk/photo/6456033
// "Four storey blocks of flats in an Art Deco style", Kite appraisal, 2014:
//   https://www.greatercambridgeplanning.org/media/zjzh4vxb/the-kite-conservation-area-appraisal.pdf
// Outline: OpenStreetMap. Heights and the order of the parts: Environment Agency 1 m lidar.
// The bows south of the tall centre, the north wing, the court side and the closed
// archway are estimated from the parts that the photographs show.
// The smooth buff brick is paler and more even than old Cambridge stock.
const brick = 'paintedStock:#b2a281',
  dark = 'paintedStock:#776a57',
  stone = 'portland:#fdf8ee',
  cream = 'matte:#d2caae',
  slate = 'slate:#8a8e92',
  white = '#eeece4',
  glass = 'glass:#46525a',
  frosted = 'glass:#a9c4c1',
  lead = 'metal:#7b7f81',
  iron = 'metal:#23262a'

const north: Vec2 = [1063.9, 121.7],
  south: Vec2 = [1016.9, 214.3],
  northEnd: Vec2 = [1094.9, 137.5],
  southEnd: Vec2 = [1049, 232.7]
/** Below the lowest ground along the walls. */
const foot = -0.7

type Light = { x: number; y: number; w: number; h: number; cols?: number; rows?: number; tint?: string }
const flat = (k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) => {
  const [l, r, b, t] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2]
  k.tri([l, b, z], [r, b, z], [r, t, z], tint)
  k.tri([l, b, z], [r, t, z], [l, t, z], tint)
}
const corners = ({ x, y, w, h }: Light): Vec2[] => [
  [x - w / 2, y],
  [x + w / 2, y],
  [x + w / 2, y + h],
  [x - w / 2, y + h],
]

/** White window set back in its opening. */
function light(k: Kit, o: Light, deep: number, finish: string, sill: boolean) {
  const { x, y, w, h, cols = 1, rows = 1, tint = glass } = o
  const [l, r, t] = [x - w / 2, x + w / 2, y + h],
    mid = y + h / 2,
    front = 0.028 - deep
  flat(k, x, mid, -deep, w, h, tint)
  for (const s of [-1, 1]) {
    flat(k, x + s * (w / 2 - 0.03), mid, front, 0.06, h, white)
    flat(k, x, mid + s * (h / 2 - 0.03), front, w - 0.12, 0.06, white)
  }
  for (let i = 1; i < cols; i++) flat(k, l + (i * w) / cols, mid, front, 0.055, h - 0.12, white)
  for (let i = 1; i < rows; i++) flat(k, x, y + (i * h) / rows, front + 0.012, w - 0.12, 0.05, white)
  if (deep > 0.07) {
    const jamb = (a: P3, b: P3, c: P3, d: P3) => sheet(k, [a, b, c, d], finish)
    jamb([l, y, 0], [l, y, -deep], [l, t, -deep], [l, t, 0])
    jamb([r, y, -deep], [r, y, 0], [r, t, 0], [r, t, -deep])
    jamb([l, t, -deep], [r, t, -deep], [r, t, 0], [l, t, 0])
  }
  if (!sill) return
  // The back and ends of a sill never show.
  const [u, v, z] = [l - 0.05, r + 0.05, 0.07]
  flat(k, x, y - 0.035, z, w + 0.1, 0.07, stone)
  const shelf = (h: number, p: number, q: number) =>
    sheet(
      k,
      [
        [u, h, p],
        [v, h, p],
        [v, h, q],
        [u, h, q],
      ],
      stone
    )
  shelf(y, z, -deep)
  shelf(y - 0.07, 0, z)
}

type Face = { tint?: string; from?: number; deep?: number; sill?: boolean; grooves?: boolean }
/** Wall on the local line z = 0. Dark courses run round the ground storey up to a string. */
function wall(k: Kit, a: number, b: number, top: number, lights: Light[], options: Face = {}) {
  const { tint = brick, from = foot, deep = 0.11, sill = true, grooves = from < 0 } = options
  cutFace(
    k,
    [
      [a, from],
      [b, from],
      [b, top],
      [a, top],
    ],
    lights.map(corners),
    tint
  )
  for (const o of lights) light(k, o, deep, tint, sill)
  if (!grooves) return
  k.box((a + b) / 2, 2.52, 0.024, b - a, 0.13, 0.05, dark)
  for (const y of [0.52, 0.89, 1.26, 1.63, 2]) {
    let x = a
    const cuts = lights.filter((o) => y > o.y - 0.12 && y < o.y + o.h + 0.05).sort((p, q) => p.x - q.x)
    for (const o of [...cuts, { x: b, w: 0 }]) {
      const end = o.x - o.w / 2 - (o.w && 0.02)
      if (end - x > 0.03) flat(k, (x + end) / 2, y, 0.011, end - x, 0.075, dark)
      x = o.x + o.w / 2 + 0.02
    }
  }
}
/** Pale coping over a parapet, with its top at y. */
const cope = (k: Kit, a: number, b: number, y: number, z = 0) =>
  k.box((a + b) / 2, y - 0.05, z - 0.1, b - a, 0.1, 0.32, stone)
const deck = (k: Kit, a: number, b: number, front: number, back: number, y: number, tint = lead) =>
  sheet(
    k,
    [
      [a, y, front],
      [b, y, front],
      [b, y, back],
      [a, y, back],
    ],
    tint
  )

// Window rows, from the ground storey up.
const rows: Vec2[] = [
  [0.8, 1.4],
  [3.3, 1.7],
  [5.9, 1.7],
  [8.9, 1.7],
]
const small = (x: number, n: number): Light[] =>
  rows.slice(0, n).map(([y, h]) => ({ x, y: y + h - 1, w: 0.68, h: 1, rows: 2 }))
const wide = (x: number, n: number, w = 1.7): Light[] =>
  rows.slice(0, n).map(([y, h]) => ({ x, y: y + h - 1.15, w, h: 1.15, cols: 2, rows: 2 }))

/** Canted bay of three lights in every storey, 2.7 m wide and 0.45 m deep. */
function bow(k: Kit, x: number, top: number, n: number) {
  const plan: Vec2[] = [
    [-1.35, 0],
    [-0.875, 0.45],
    [0.875, 0.45],
    [1.35, 0],
  ]
  plan.slice(1).forEach((q, i) => {
    const p = plan[i],
      w = length(p, q)
    k.at(x + (p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => {
      wall(
        k,
        -w / 2,
        w / 2,
        top,
        rows
          .slice(0, n)
          .map(([y, h]) => ({ x: 0, y, w: w - (i === 1 ? 0.06 : 0.1), h, cols: i === 1 ? 2 : 1, rows: 3 })),
        { deep: 0.05 }
      )
      cope(k, -w / 2 - 0.03, w / 2 + 0.03, top)
    })
  })
  sheet(
    k,
    plan.map(([u, z]): P3 => [x + u, top - 0.02, z]),
    lead
  )
}

/** White downpipe with a hopper head. */
function pipe(k: Kit, x: number, top: number, z = 0) {
  k.box(x, top / 2 - 0.15, z + 0.06, 0.09, top + 0.1, 0.09, white)
  k.box(x, top - 0.1, z + 0.09, 0.26, 0.24, 0.17, white)
}

/** Projecting stair with its doorway. `porch` is the reach of the canopy in front of it. */
function stairBay(k: Kit, a: number, b: number, out: number, top: number, porch: number, back = -0.85) {
  const x = (a + b) / 2,
    floor = 0.22
  for (const s of [-1, 1])
    k.at(s < 0 ? a : b, 0, 0, (s * Math.PI) / 2, () => {
      const span = s < 0 ? [back, out] : [-out, -back]
      wall(k, span[0], span[1], top, [])
      cope(k, span[0], span[1] + (s < 0 ? 0.02 : 0), top)
    })
  k.at(0, 0, out, 0, () => {
    const door: Light = { x, y: floor, w: 1.5, h: 2.2, cols: 2 },
      stair: Light = { x, y: 3.3, w: 1.7, h: 1.6, cols: 3 },
      slot: Light = { x, y: 7.45, w: 0.56, h: 1.05 }
    wall(k, a, b, top, [door, stair, slot], { sill: false })
    cope(k, a - 0.06, b + 0.06, top)
    // Stone surrounds of the stair light and of the slim panel above it
    for (const s of [-1, 1]) {
      k.box(x + s * 0.97, 4.05, 0.035, 0.24, 2.1, 0.07, stone)
      k.box(x + s * 0.34, 7.6, 0.03, 0.12, 2.1, 0.06, stone)
      k.box(x + s * 0.83, 1.3, 0.02, 0.16, 2.3, 0.04, white)
    }
    k.box(x, 5, 0.045, 2.18, 0.2, 0.09, stone)
    k.box(x, 3.15, 0.045, 2.18, 0.3, 0.09, stone)
    k.box(x, 8.58, 0.03, 0.56, 0.14, 0.06, stone)
    k.box(x, 6.98, 0.03, 0.56, 0.86, 0.06, stone)
    if (top > 9.9) k.cyl(x, 9.55, 0.02, 0.17, 0.17, 0.06, stone, 12, Math.PI / 2)
    // Canopy on two slim columns over the steps
    k.box(x, 2.82, porch / 2 + 0.05, 2.36, 0.15, porch + 0.1, stone)
    for (const s of [-1, 1]) k.cyl(x + s * 0.98, 1.15, porch - 0.06, 0.085, 0.085, 3.25, white, 10)
    const tread = Math.min(0.32, (porch - 0.2) / 2)
    for (let i = 0; i < 3; i++) {
      const reach = porch - i * tread
      k.box(x, floor - 0.13 * (2 - i) - 0.3, reach / 2, i ? 1.78 : 1.86, 0.6, reach, 'stone:#c9c2b2')
    }
    for (const s of [-1, 1]) k.box(x + s * 0.1, floor + 1.05, -0.06, 0.04, 0.5, 0.06, iron)
  })
  // The bay has a flat roof behind its coping.
  deck(k, a, b, out - 0.1, back, top - 0.12)
  for (const s of [-1, 1]) pipe(k, s < 0 ? a - 0.12 : b + 0.12, Math.min(top, 8.6))
}

type Section = {
  kind: 'terrace' | 'brick' | 'centre' | 'stair' | 'low'
  a: number
  b: number
  bows?: number[]
  lights?: Light[]
  /** Projection, height and porch of a stair. */
  bay?: [out: number, top: number, porch: number]
  /** Side of a terrace that touches the tower. */
  tower?: -1 | 1
}
/** Parapet, floor behind it, set-back and eaves of each kind. */
const form = {
  terrace: { top: 6.5, set: 1.2, eaves: 10.45, storeys: 2 },
  brick: { top: 8.7, set: 0.8, eaves: 11.2, storeys: 3 },
  stair: { top: 8.7, set: 0.8, eaves: 11.2, storeys: 3 },
  centre: { top: 11.4, set: 0.6, eaves: 13.4, storeys: 4 },
  low: { top: 8.6, set: 0, eaves: 8.5, storeys: 3 },
}

function section(k: Kit, { kind, a, b, bows = [], lights = [], bay, tower }: Section) {
  const { top, set, eaves, storeys } = form[kind]
  if (bay) stairBay(k, a, b, bay[0], bay[1], bay[2], kind === 'low' ? -0.6 : -0.85)
  else {
    let x = a
    for (const at of [...bows, Infinity]) {
      const end = Math.min(b, at - 1.35)
      if (end - x > 0.05) {
        wall(
          k,
          x,
          end,
          top,
          lights.filter((o) => o.x > x && o.x < end)
        )
        cope(k, x, end, top)
      }
      x = at + 1.35
    }
    for (const at of bows) bow(k, at, top, storeys)
  }
  if (!set) return
  if (!bay) deck(k, a, b, -0.1, -set, top - 0.25)
  const w = b - a,
    mid = (a + b) / 2
  k.at(0, 0, -set, 0, () => {
    const from = bay ? bay[1] - 0.15 : top - 0.27
    if (kind === 'terrace') {
      // French window beside the tower, a wide light and two small dormers at the eaves
      const s = tower ?? -1,
        door = s < 0 ? a + 0.95 : b - 0.95,
        n = w > 7 ? 3 : 2
      wall(
        k,
        a,
        b,
        eaves,
        [
          { x: door, y: from + 0.05, w: 1, h: 2.1, cols: 2 },
          { x: door - s * 2.7, y: 7.05, w: 1.5, h: 1.1, cols: 2 },
          ...(w > 7 ? [{ x: door - s * 5.8, y: 7.05, w: 1.5, h: 1.1, cols: 2 }] : []),
        ],
        { tint: cream, from, deep: 0.08, sill: false }
      )
      for (let i = 0; i < n; i++) {
        const x = a + (w * (i + 0.6)) / n + (s < 0 ? 0 : -0.2 * w) / n
        wallBox(k, x, 9.02, 0.92, 1.72, 0.3)
        k.at(x, 0, 0.3, 0, () => light(k, { x: 0, y: 9.35, w: 0.72, h: 1.15, rows: 2 }, -0.012, cream, false))
        k.box(x, 10.8, -0.3, 1.06, 0.1, 1.4, lead)
      }
      const rail = door
      for (const y of [6.62, 7.35]) k.box(rail, y, set - 0.05, 1.7, 0.05, 0.05, white)
      for (let i = 0; i < 9; i++) k.box(rail - 0.8 + i * 0.2, 6.98, set - 0.05, 0.03, 0.72, 0.03, white)
    } else {
      const y = kind === 'centre' ? 12.05 : 9.45,
        n = bay ? 0 : Math.max(1, Math.round(w / 3))
      wall(
        k,
        a,
        b,
        eaves,
        Array.from({ length: n }, (_, i) => ({
          x: a + (w * (i + 0.5)) / n,
          y,
          w: i % 2 ? 0.8 : 1.5,
          h: 0.95,
          cols: i % 2 ? 1 : 2,
        })),
        { tint: cream, from, deep: 0.08, sill: false }
      )
    }
    k.box(mid, eaves + 0.02, 0.17, w, 0.15, 0.36, white)
  })
}
/** Front and cheeks of a small dormer standing out by d. */
function wallBox(k: Kit, x: number, y: number, w: number, h: number, d: number) {
  k.box(x, y + h / 2, d / 2 - 0.2, w, h, d + 0.4, cream)
}

/**
 * Square corner tower. It stands on the local lines x = 0 and z = 0, 4.7 m each
 * way behind them. `turn` leads from the first face to the second.
 */
const wideTower = 4.7
function tower(k: Kit, second: -1 | 1) {
  const t = wideTower,
    half = t / 2,
    inset = 0.12
  const face = (outer: boolean) => {
    const windows = (from: number, to: number): Light[] =>
      outer
        ? [
            { x: 0, y: 0.8, w: 2, h: 1.4, rows: 3 },
            { x: 0, y: 3.3, w: 2, h: 1.7, rows: 3 },
            { x: 0, y: 6, w: 2, h: 1.7, rows: 3 },
            { x: 0, y: 8.16, w: 2, h: 0.84, tint: frosted },
            { x: 0, y: 9.04, w: 2, h: 0.72, rows: 2 },
            { x: 0, y: 10.12, w: 2, h: 1.6, rows: 3 },
          ].filter((o) => o.y > from && o.y < to)
        : []
    if (outer) wall(k, -half, half, 7.9, windows(0, 7.9))
    k.at(0, 0, -inset, 0, () => {
      wall(k, inset - half, half - inset, 12.4, windows(7.9, 12), {
        tint: stone,
        from: outer ? 7.8 : 6.2,
        sill: false,
      })
    })
  }
  // The outer faces meet at the origin. The other two look over the roofs.
  k.at(-second * half, 0, 0, 0, () => face(true))
  k.at(0, 0, -half, (second * Math.PI) / 2, () => face(true))
  k.at(-second * half, 0, -t, Math.PI, () => face(false))
  k.at(-second * t, 0, -half, (-second * Math.PI) / 2, () => face(false))
  k.at(-second * half, 0, -half, 0, () => {
    k.box(0, 7.93, 0, t + 0.14, 0.14, t + 0.14, stone)
    for (const y of [9.86, 11.95]) k.box(0, y, 0, t - 0.1, 0.13, t - 0.1, stone)
    k.box(0, 12.47, 0, t + 0.2, 0.2, t + 0.2, stone)
    k.box(0, 12.72, 0, t + 0.75, 0.3, t + 0.75, stone)
    k.box(0, 12.88, 0, t + 0.55, 0.03, t + 0.55, lead)
  })
}

// Park front, in metres from the north corner
const terraceLights = (a: number, b: number, s: -1 | 1): Light[] => {
  const x = s < 0 ? a : b
  return [...small(x - s * 0.75, 2), ...small(x - s * 1.95, 2), ...wide(x - s * 4, 2)]
}
const park: Section[] = [
  { kind: 'terrace', a: 4.7, b: 10.5, lights: terraceLights(4.7, 10.5, -1), tower: -1 },
  { kind: 'brick', a: 10.5, b: 16.5, bows: [12.9], lights: small(15.5, 3) },
  { kind: 'stair', a: 16.5, b: 21, bay: [1.2, 10.6, 0.9] },
  { kind: 'brick', a: 21, b: 31.5, bows: [24.4, 28.2], lights: [...small(22, 3), ...small(30.6, 3)] },
  { kind: 'stair', a: 31.5, b: 37, bay: [1.4, 10.8, 0.9] },
  { kind: 'terrace', a: 37, b: 43.5, lights: terraceLights(37.2, 43.5, -1) },
  { kind: 'centre', a: 43.5, b: 49.5, bows: [46.9], lights: [...small(44.6, 4), ...small(48.8, 4)] },
  { kind: 'centre', a: 49.5, b: 54.5, bay: [1.4, 12.2, 0.8] },
  { kind: 'centre', a: 54.5, b: 57, lights: small(55.7, 4) },
  { kind: 'brick', a: 57, b: 61.5, lights: [...small(58, 3), ...wide(60, 3, 1.4)] },
  { kind: 'brick', a: 61.5, b: 67, bows: [64], lights: small(66.2, 3) },
  { kind: 'stair', a: 67, b: 72, bay: [1.2, 10.8, 0.75] },
  { kind: 'terrace', a: 72, b: 77, lights: terraceLights(72.2, 77, -1) },
  { kind: 'brick', a: 77, b: 83, bows: [79.6], lights: small(82.1, 3) },
  { kind: 'stair', a: 83, b: 88, bay: [1, 10.7, 0.55] },
  { kind: 'brick', a: 88, b: 94, bows: [91.4], lights: small(89, 3) },
  { kind: 'terrace', a: 94, b: 99.1, lights: terraceLights(94, 99.1, 1), tower: 1 },
]
// Mill Road front, in metres from the south-west corner
const road: Section[] = [
  {
    kind: 'terrace',
    a: 4.7,
    b: 14,
    lights: [...terraceLights(4.7, 14, -1), ...small(10.6, 2), ...wide(12.5, 2, 1.5)],
    tower: -1,
  },
  { kind: 'low', a: 14, b: 18.5, bay: [1, 8.8, 0.7] },
  { kind: 'low', a: 18.5, b: 23, bows: [20.2], lights: wide(22.3, 3, 0.95) },
  { kind: 'low', a: 30.5, b: 37, bows: [33.6], lights: [...small(31.4, 3), ...small(36, 3)] },
]
const long = 34.8
/** North front, in metres from the east end. */
const lane: Section[] = [
  { kind: 'low', a: 0, b: long - 26, lights: [...wide(2, 3), ...small(4.4, 3), ...wide(6.8, 3)] },
  { kind: 'low', a: long - 21, b: long - 14, lights: [...small(14.7, 3), ...wide(16.1, 3, 1.4)] },
  {
    kind: 'terrace',
    a: long - 9,
    b: long - 4.7,
    lights: [...small(long - 5.45, 2), ...wide(long - 7.6, 2)],
    tower: 1,
  },
]
/** Depth of the park range from its front to the court, from both ends of the link. */
const courtDepth = (t: number) => (t < 53.6 ? 6.14 - (t - 9.9) * 0.0055 : 6.39 + (t - 55.9) * 0.0663)
const ridge = 3.6

/** Brick return at x that faces the side `s`, from points [depth behind the front, height]. */
const cheek = (k: Kit, x: number, s: -1 | 1, points: Vec2[]) =>
  k.at(x, 0, 0, (s * Math.PI) / 2, () => {
    const ring = points.map(([d, y]): Vec2 => [s * d, y])
    cutFace(k, ring, [], brick)
  })

/** Side of a taller part above its lower neighbour. `s` is the side that it faces. */
function step(k: Kit, x: number, s: -1 | 1, from: number, tall: Section['kind']) {
  const { top, set, eaves } = form[tall],
    peak = tall === 'centre' ? 15 : 12.9
  k.at(x, 0, 0, (s * Math.PI) / 2, () => {
    // Local X runs towards the front on a side that faces -X.
    const at = (depth: number, y: number): Vec2 => [s < 0 ? -depth : depth, y]
    const outline = (...p: Vec2[]) => p.map(([d, y]) => at(d, y))
    cutFace(k, outline([0, from], [0, top], [1.25, top], [1.25, from]), [], brick)
    cutFace(
      k,
      outline(
        [set, top - 0.3],
        [set, eaves],
        [set - 0.36, eaves + 0.08],
        [ridge, peak],
        ...(tall === 'centre' ? ([[5.92, 13]] as Vec2[]) : []),
        [tall === 'centre' ? 5.92 : ridge, 10.4],
        [1.25, 10.4],
        [1.25, top - 0.3]
      ),
      [],
      cream
    )
  })
}

function parkRange(k: Kit) {
  for (const part of park) section(k, part)
  step(k, 10.5, -1, 6.2, 'brick')
  step(k, 37, 1, 6.2, 'brick')
  step(k, 43.5, -1, 6.2, 'centre')
  step(k, 57, 1, 8.4, 'centre')
  step(k, 72, 1, 6.2, 'brick')
  step(k, 77, -1, 6.2, 'brick')
  step(k, 94, 1, 6.2, 'brick')
  // Front slopes. Parts with the same eaves share one sheet.
  const slope = (a: number, b: number, kind: Section['kind'], peak = 12.9) => {
    const { set, eaves } = form[kind]
    sheet(
      k,
      [
        [a, eaves + 0.1, 0.36 - set],
        [b, eaves + 0.1, 0.36 - set],
        [b, peak, -ridge],
        [a, peak, -ridge],
      ],
      slate
    )
  }
  slope(4.7, 10.5, 'terrace')
  slope(10.5, 37, 'brick')
  slope(37, 43.5, 'terrace')
  slope(43.5, 57, 'centre', 15)
  slope(57, 72, 'brick')
  slope(72, 77, 'terrace')
  slope(77, 94, 'brick')
  slope(94, 99.1, 'terrace')
  // Court slopes, with a hip behind each tower
  const back = (a: number, b: number, peak: number, eaves: number, depth = courtDepth) =>
    sheet(
      k,
      [
        [b, eaves, -depth(b) - 0.25],
        [a, eaves, -depth(a) - 0.25],
        [a, peak, -ridge],
        [b, peak, -ridge],
      ],
      slate
    )
  const hip = (end: number, inner: number, depth: number) => {
    const top: P3 = [inner, 12.9 - (1.1 * 2.3) / (depth + 0.25 - ridge), -wideTower],
      a: P3 = [end, 10.6, -wideTower],
      b: P3 = [end, 10.6, -depth - 0.25]
    sheet(k, end < inner ? [b, a, top] : [a, b, top], slate)
    const c: P3 = [inner, 12.9, -ridge]
    sheet(k, end < inner ? [b, top, c] : [top, b, c], slate)
    return b
  }
  hip(0.95, 4.7, 6.14)
  hip(wideTower * -1 + 103.8 + 3.75, 99.1, 9.2)
  back(4.7, 43.5, 12.9, 10.6)
  back(43.5, 57, 15, 12.8, () => 5.92)
  back(57, 99.1, 12.9, 10.6)
  for (const [x, X, y] of [
    [4.7, 43.5, 12.9],
    [43.5, 57, 15],
    [57, 99.1, 12.9],
  ])
    k.rod(x, y + 0.02, -ridge, X, y + 0.02, -ridge, 0.09, slate, 6)
  // The tall centre rises above the court eaves.
  k.at(0, 0, -5.92, Math.PI, () => {
    wall(k, -57, -43.5, 12.98, [], { from: 10.4 })
    k.box(-50.25, 12.8, 0.1, 13.5, 0.13, 0.2, white)
  })
}

/** Pitched roof of a wing, with its front along local Z = 0. */
function wingRoof(k: Kit, a: number, b: number, eaves: number, peak: number, d: number, back: [Vec2, Vec2]) {
  sheet(
    k,
    [
      [a, eaves, -0.2],
      [b, eaves, -0.2],
      [b, peak, -d],
      [a, peak, -d],
    ],
    slate
  )
  const [[p, u], [q, v]] = back
  sheet(
    k,
    [
      [q, eaves, -v - 0.22],
      [p, eaves, -u - 0.22],
      [a, peak, -d],
      [b, peak, -d],
    ],
    slate
  )
  k.rod(a, peak + 0.02, -d, b, peak + 0.02, -d, 0.09, slate, 6)
}

function millRoadWing(k: Kit) {
  for (const part of road) section(k, part)
  // The front turns 3 degrees from the tower and stands proud of its far side.
  cheek(k, 4.69, -1, [
    [0, foot],
    [0.4, foot],
    [0.4, 6.5],
    [0, 6.5],
  ])
  cheek(k, 14, -1, [
    [0.4, 6.2],
    [1.25, 6.2],
    [1.25, 9.16],
    [0.4, 8.8],
  ])
  // Balconies set back above the ground storey, with the archway at their east end
  const gate = { x: 28.6, w: 3.4, h: 3.02 }
  cutFace(
    k,
    [
      [23, foot],
      [gate.x - gate.w / 2, foot],
      [gate.x - gate.w / 2, gate.h],
      [gate.x + gate.w / 2, gate.h],
      [gate.x + gate.w / 2, foot],
      [30.5, foot],
      [30.5, 3.45],
      [23, 3.45],
    ],
    [corners({ x: 25, y: 0.95, w: 2.2, h: 1.25 })],
    brick
  )
  light(k, { x: 25, y: 0.95, w: 2.2, h: 1.25, cols: 3, rows: 2 }, 0.11, brick, true)
  k.box((23 + gate.x - gate.w / 2) / 2, 2.52, 0.024, gate.x - gate.w / 2 - 23, 0.13, 0.05, dark)
  k.box(gate.x, gate.h + 0.12, 0.03, gate.w + 0.5, 0.24, 0.08, stone)
  for (const s of [-1, 1])
    k.at(gate.x + (s * gate.w) / 2, 0, -0.8, (-s * Math.PI) / 2, () => {
      flat(k, 0, (gate.h + foot) / 2, 0, 1.6, gate.h - foot, brick)
    })
  sheet(
    k,
    [
      [gate.x - gate.w / 2, gate.h, -1.6],
      [gate.x + gate.w / 2, gate.h, -1.6],
      [gate.x + gate.w / 2, gate.h, 0],
      [gate.x - gate.w / 2, gate.h, 0],
    ],
    'brick:#8a6f55'
  )
  flat(k, gate.x, (gate.h + foot) / 2, -1.6, gate.w, gate.h - foot, '#2b2a28')
  for (const s of [-1, 1]) {
    const x = gate.x + (s * gate.w) / 4
    for (const y of [0.45, 1.4, 2.4]) k.box(x, y, -1.5, gate.w / 2 - 0.06, 0.06, 0.05, iron)
    for (let i = 0; i < 9; i++) k.box(x + (i - 4) * 0.19, 1.42, -1.5, 0.03, 2, 0.03, iron)
  }
  deck(k, 23, 30.5, 0, -0.8, 3.45, 'stone:#b9b1a0')
  k.at(0, 0, -0.8, 0, () => {
    const doors = [24.9, 28.6].flatMap((x) => [
      { x, y: 3.5, w: 2.4, h: 2.15, cols: 3 },
      { x, y: 6.15, w: 2.4, h: 2, cols: 3 },
    ])
    wall(k, 23, 30.5, 8.6, doors, { from: 3.4, sill: false })
    k.box(26.75, 6, 0.38, 7.5, 0.16, 0.86, stone)
  })
  for (const y of [3.45, 6.1]) {
    for (const h of [0.08, 1]) k.box(26.75, y + h, -0.03, 7.5, 0.05, 0.05, white)
    for (let i = 0; i <= 24; i++) k.box(23.05 + i * 0.309, y + 0.54, -0.03, 0.028, 0.9, 0.028, white)
  }
  // White eaves over the balconies
  k.box(26.75, 8.6, -0.36, 7.5, 0.16, 0.92, white)
  for (const [x, s] of [
    [23, 1],
    [30.5, -1],
  ])
    k.at(x, 0, -0.4, (s * Math.PI) / 2, () => flat(k, 0, 6, 0, 0.8, 5.3, brick))
  // The set-back storey next to the tower has its own low slope.
  sheet(
    k,
    [
      [4.7, 10.55, -0.84],
      [14, 10.55, -0.84],
      [14, 11.9, -5.2],
      [4.7, 11.9, -5.2],
    ],
    slate
  )
  sheet(
    k,
    [
      [14, 8.7, -10.4],
      [4.75, 8.7, -10.1],
      [4.75, 11.9, -5.2],
      [14, 11.9, -5.2],
    ],
    slate
  )
  k.at(14, 0, 0, Math.PI / 2, () =>
    cutFace(
      k,
      [
        [0, 6.2],
        [1.2, 6.2],
        [1.2, 8.2],
        [10.1, 8.2],
        [10.1, 8.86],
        [5.2, 11.9],
        [0.84, 10.54],
        [1.2, 10.5],
        [1.2, 6.5],
        [0, 6.5],
      ],
      [],
      cream
    )
  )
  wingRoof(k, 14, 37.15, 8.55, 10.9, 5.4, [
    [14, 10.15],
    [37.15, 11.26],
  ])
}

function northWing(k: Kit) {
  for (const part of lane) section(k, part)
  cheek(k, long - 9, 1, [
    [0.2, 6.2],
    [1.25, 6.2],
    [1.25, 9.4],
    [0.2, 8.93],
  ])
  // Brick bay with bows, a recessed door and a second bay
  const bays: [a: number, b: number, out: number][] = [
    [long - 14, long - 9, 1.3],
    [long - 26, long - 21, 1.5],
  ]
  for (const [a, b, out] of bays) {
    for (const s of [-1, 1])
      k.at(s < 0 ? a : b, 0, 0, (s * Math.PI) / 2, () => {
        const span = s < 0 ? [-0.3, out] : [-out, 0.3]
        wall(k, span[0], span[1], 8.3, [])
      })
    k.at(0, 0, out, 0, () => {
      const x = (a + b) / 2
      wall(k, a, x - 1.35, 8.3, small((a + x - 1.35) / 2, 3))
      wall(k, x + 1.35, b, 8.3, small((x + 1.35 + b) / 2, 3))
      bow(k, x, 8.3, 3)
      for (const [u, v] of [
        [a - 0.05, x - 1.35],
        [x + 1.35, b + 0.05],
      ])
        cope(k, u, v, 8.3)
    })
    deck(k, a, b, out - 0.1, -0.3, 8.2)
  }
  // Behind the parapets, up to the slates
  flat(k, (long - 9) / 2, 8.43, -0.2, long - 9, 0.64, brick)
  const door = long - 16.7
  k.box(door, 1.35, 0.03, 1.5, 2.5, 0.08, stone)
  k.box(door, 1.25, 0.075, 1.04, 2.14, 0.03, white)
  for (const s of [-1, 1]) k.box(door + s * 0.25, 1.35, 0.095, 0.38, 1.75, 0.012, glass)
  k.box(door, 2.75, 0.4, 2, 0.14, 0.8, stone)
  sheet(
    k,
    [
      [long - 9, 10.55, -0.84],
      [long - 4.7, 10.55, -0.84],
      [long - 4.7, 11.6, -4.9],
      [long - 9, 11.6, -4.9],
    ],
    slate
  )
  sheet(
    k,
    [
      [long - 4.75, 8.9, -10.05],
      [long - 9, 8.9, -10.05],
      [long - 9, 11.6, -4.9],
      [long - 4.75, 11.6, -4.9],
    ],
    slate
  )
  k.at(long - 9, 0, 0, -Math.PI / 2, () =>
    cutFace(
      k,
      [
        [-9.8, 8.5],
        [-1.2, 8.5],
        [-1.2, 6.2],
        [0, 6.2],
        [0, 6.5],
        [-1.1, 6.5],
        [-1.2, 10.5],
        [-0.84, 10.54],
        [-4.9, 11.6],
        [-9.8, 9],
      ],
      [],
      cream
    )
  )
  wingRoof(k, -0.15, long - 9, 8.75, 11, 4.9, [
    [-0.15, 9.82],
    [long - 9, 9.85],
  ])
}

/** Plain court wall between two map points, with a row of windows in each storey. */
function plainWall(k: Kit, a: Vec2, b: Vec2, top: number, doors: number[] = [], storeys = 3) {
  const w = length(a, b),
    n = Math.round(w / 3.4)
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    const lights: Light[] = []
    for (let i = 0; i < n; i++)
      for (let j = 0; j < storeys; j++) {
        const x = (w * (i + 0.5)) / n
        if (!j && doors.includes(i)) lights.push({ x, y: 0.14, w: 1.1, h: 2.2, tint: '#48565a' })
        else lights.push({ x, y: 1 + j * 2.7, w: 1.2, h: 1.2, cols: 2 })
      }
    cutFace(
      k,
      [
        [0, foot],
        [w, foot],
        [w, top],
        [0, top],
      ],
      lights.map(corners),
      brick
    )
    for (const o of lights) {
      light(k, o, 0.07, brick, false)
      if (o.w > 1.1) flat(k, o.x, o.y - 0.04, 0.012, 1.34, 0.08, stone)
    }
    k.box(w / 2, top - 0.02, 0.08, w, 0.13, 0.16, white)
  })
}

const model: BuildingDetail = {
  id: 'w134555065',
  name: 'Petersfield Mansions, Mill Road',
  aliases: ['Petersfield Mansions flats'],
  view: [1022, 158, 1041.6, 165.6, 6],
  wall: brick,
  roof: slate,
  eaves: 11.2,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 23) return false
    k.at(north[0], 0, north[1], yawOf(north, south), () => {
      tower(k, -1)
      k.at(length(north, south), 0, 0, 0, () => tower(k, 1))
      parkRange(k)
    })
    k.at(south[0], 0, south[1], yawOf(south, southEnd), () => millRoadWing(k))
    k.at(northEnd[0], 0, northEnd[1], yawOf(northEnd, north), () => northWing(k))
    plainWall(k, p[2], p[3], 8.6, [])
    plainWall(k, p[3], p[4], 8.6, [2])
    plainWall(k, p[4], p[5], 10.65, [3, 8])
    plainWall(k, p[12], p[13], 10.65, [2, 7])
    plainWall(k, p[13], p[14], 8.8, [3])
    // Gable ends of both wings
    for (const [i, eaves, peak, at] of [
      [1, 8.6, 10.9, 5.4],
      [14, 8.8, 11, 4.9],
    ]) {
      const [a, b] = [p[i], p[i + 1]],
        w = length(a, b)
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        const lights = [1, 3.7, 6.4].flatMap((y) =>
          [0.3, 0.7].map((t): Light => ({ x: w * t, y, w: 1.2, h: 1.2, cols: 2 }))
        )
        cutFace(
          k,
          [
            [0, foot],
            [w, foot],
            [w, eaves],
            [i === 1 ? at : w - at, peak],
            [0, eaves],
          ],
          lights.map(corners),
          brick
        )
        for (const o of lights) light(k, o, 0.11, brick, true)
      })
    }
    // Link and square block on the court side
    const rear = 11.5
    for (const i of [5, 6, 10, 11]) plainWall(k, p[i], p[i + 1], 10.6, [])
    for (const i of [7, 8, 9]) plainWall(k, p[i], p[i + 1], rear, i === 8 ? [1] : [])
    const roof = (ids: number[], y: number, tint: string) =>
      sheet(
        k,
        ids.map((i): P3 => [p[i][0], y, p[i][1]]),
        tint
      )
    roof([12, 5, 6, 11], 10.62, lead)
    const middle: Vec2 = [(p[7][0] + p[9][0]) / 2 - 0.4, (p[7][1] + p[9][1]) / 2 - 0.2]
    const eave: Vec2[] = [p[7], p[8], p[9], p[10]]
    eave.forEach((a, i) => {
      const b = eave[(i + 1) % 4]
      sheet(
        k,
        [
          [a[0], rear, a[1]],
          [b[0], rear, b[1]],
          [middle[0], rear + 1.1, middle[1]],
        ],
        slate
      )
    })
    return true
  },
}
export default model
