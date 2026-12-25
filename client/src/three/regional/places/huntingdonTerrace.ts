import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { chimney, hipped, on, pane, pierced, sash, white, type Hole, type Rect } from '../groveParts'
import type { Place } from '../placePainters'
import { along, gardenWall, pave, sheet, shrub, type P3 } from '../placeParts'
import plan, { fences, front, walls, wings } from './plans/huntingdonTerrace'

// 10 to 24 Huntingdon Road, eight houses in three builds. Eaves, ridges, depths
// and rear wings: Environment Agency 1 m lidar.
// Nos 10 and 12 of 1842 to 1843, painted brick, bracketed eaves, basements and
// flights of steps, No. 14 with a bay each side of its door, then a lower group
// with painted fronts and bay windows: "Cambridge Suburbs and Approaches:
// Huntingdon Road", March 2009, and the Castle and Victoria Road Conservation
// Area Appraisal, June 2012.
// https://greatercambridgeplanning.org/media/td5ddzww
// No photograph of these fronts was found. Estimated for each house: colours,
// places and sizes of windows and doors, steps, front walls and all rear openings.

const stock = 'stock:#f1e6c9',
  buff = 'stock:#ecdcb8',
  red = 'brick:#efdccb',
  slate = 'slate:#8d949c',
  stone = 'stone:#efe8da',
  lead = 'metal:#8b9196',
  gutter = 'metal:#3f4243'
const foot = -0.6

type House = {
  /** Ends along the front, eaves and ground floor above the floor level of the outline. */
  at: Vec2
  eaves: number
  floor: number
  wall: string
  door: number
  paint: string
  arched?: boolean
  /** Middles of the sashes on each storey. */
  low: number[]
  high: number[]
  bay?: number[]
  /** Finish of lintels and sills on bare brick. */
  dress?: string
  old?: boolean
}
const houses: House[] = [
  // No. 24
  {
    at: [0, 8.1],
    eaves: 7.41,
    floor: 0.52,
    wall: buff,
    door: 1.5,
    paint: '#2c4a3e',
    low: [4.1, 6.7],
    high: [1.6, 4.1, 6.7],
    dress: red,
  },
  // No. 22
  {
    at: [8.1, 12.7],
    eaves: 6.88,
    floor: 0.5,
    wall: 'paintedStock:#ece0c4',
    door: 9,
    paint: '#7a2f2b',
    low: [11.25],
    high: [9.2, 11.4],
  },
  // No. 20
  {
    at: [12.7, 17.3],
    eaves: 6.83,
    floor: 0.48,
    wall: stock,
    door: 13.6,
    paint: '#2b3d57',
    low: [],
    high: [13.8, 15.9],
    bay: [15.9],
    dress: stone,
  },
  // No. 18
  {
    at: [17.3, 21.9],
    eaves: 6.83,
    floor: 0.45,
    wall: 'paintedStock:#efede6',
    door: 21,
    paint: '#30363a',
    low: [],
    high: [18.75, 20.8],
    bay: [18.75],
  },
  // No. 16
  {
    at: [21.9, 26.5],
    eaves: 6.83,
    floor: 0.4,
    wall: 'stock:#e6dcc4',
    door: 22.8,
    paint: '#8a3b2e',
    low: [25],
    high: [23, 25],
    dress: stone,
  },
  // No. 14
  {
    at: [26.5, 33.9],
    eaves: 7.71,
    floor: 1.1,
    wall: 'paintedStock:#d3d6d4',
    door: 30.2,
    paint: '#23303c',
    low: [],
    high: [28.1, 30.2, 32.3],
    bay: [28.1, 32.3],
    old: true,
  },
  // No. 12
  {
    at: [33.9, 40.7],
    eaves: 7.71,
    floor: 1.05,
    wall: 'paintedStock:#f0eee8',
    door: 39.2,
    paint: '#1f2326',
    arched: true,
    low: [36],
    high: [36, 39],
    old: true,
  },
  // No. 10
  {
    at: [40.7, 47.48],
    eaves: 7.71,
    floor: 1,
    wall: 'paintedStock:#ecdfc2',
    door: 42.2,
    paint: '#34513f',
    arched: true,
    low: [45.3],
    high: [42.4, 45.4],
    old: true,
  },
]

function door(k: Kit, { door: x, floor, paint, arched }: House) {
  const z = -0.14
  pane(k, x - 0.5, x + 0.5, floor, floor + 2.1, z, white)
  pane(k, x - 0.43, x + 0.43, floor, floor + 2.02, z + 0.02, paint)
  for (const s of [-1, 1])
    for (const [y, h] of [
      [0.2, 0.62],
      [0.98, 0.86],
    ]) {
      const glazed = !arched && y > 0.9
      pane(
        k,
        x + s * 0.21 - 0.15,
        x + s * 0.21 + 0.15,
        floor + y,
        floor + y + h,
        z + 0.03,
        glazed ? 'glass:#55626a' : shade(paint)
      )
    }
  k.box(x + 0.34, floor + 1, z + 0.05, 0.05, 0.12, 0.05, 'metal:#c4ae74')
  pane(k, x - 0.43, x + 0.43, floor + 2.14, floor + (arched ? 2.55 : 2.42), z + 0.01, 'glass:#55626a')
  k.box(x, floor - 0.09, 0.02, 1.2, 0.18, 0.4, stone)
}
/** Slightly lighter paint for the sunk panels. */
const shade = (paint: string) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.min(255, parseInt(paint.slice(i, i + 2), 16) + 14)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')

/** Canted bay window, 72 cm deep, under a lead roof. */
function canted(k: Kit, x: number, { floor, wall, old }: House) {
  const top = floor + 2.85,
    ring: Vec2[] = [
      [x - 1.15, 0],
      [x - 0.68, 0.7],
      [x + 0.68, 0.7],
      [x + 1.15, 0],
    ]
  ring.slice(1).forEach((b, i) =>
    on(k, ring[i], b, (w) => {
      const wide = i === 1 ? 1.06 : 0.56,
        y = floor + 0.72
      pierced(k, [0, w], [foot, top], wall, [{ x: w / 2, w: wide, y, h: 1.85, deep: 0.07 }])
      sash(k, w / 2, y, wide, 1.85, -0.07, { cols: i === 1 ? 2 : 1, rows: old ? 4 : 2, frame: 0.055 })
      k.box(w / 2, y - 0.05, 0.03, w + 0.04, 0.1, 0.12, stone)
      k.box(w / 2, top, 0.05, w + 0.1, 0.16, 0.16, white)
    })
  )
  const rim = ring.map(([u, v], i): P3 => [u + (i < 2 ? -0.08 : 0.08), top + 0.08, v ? v + 0.12 : 0])
  const [a, b]: P3[] = [
    [x - 0.75, top + 0.42, 0],
    [x + 0.75, top + 0.42, 0],
  ]
  sheet(k, [rim[0], rim[1], a], lead)
  sheet(k, [rim[1], rim[2], b, a], lead)
  sheet(k, [rim[2], rim[3], b], lead)
}

/** Five treads straight out to the footway, with iron handrails. */
function steps(k: Kit, x: number, floor: number) {
  for (let i = 0; i < 5; i++) {
    const y = floor - 0.02 - i * 0.18
    k.box(x, (y + foot) / 2, 0.12 + i * 0.24, 1.2, y - foot, 0.25, stone)
  }
  for (const s of [-0.62, 0.62]) {
    k.box(x + s, floor + 0.42, 0.6, 0.035, 0.05, 1.5, gutter, 0.62)
    k.box(x + s, floor + 0.36, 0.06, 0.035, 0.95, 0.035, gutter)
    k.box(x + s, floor - 0.35, 1.16, 0.035, 0.9, 0.035, gutter)
  }
}

function drawFront(k: Kit, house: House) {
  const { at, eaves, floor, wall, low, high, bay = [], dress, old, arched } = house
  const w = old ? 1.05 : 0.95,
    h = old ? 1.9 : 1.6,
    lift = old ? 3.2 : 2.95
  const lights = [
    ...low.map((x) => ({ x, y: floor + 0.75, w: w + 0.15, h: old ? 2 : 1.75 })),
    ...high.map((x) => ({ x, y: floor + lift + 0.65, w, h: Math.min(h, eaves - floor - lift - 0.95) })),
  ]
  const cellar = (old ? low : []).map((x) => ({ x, y: 0.12, w: 0.9, h: 0.55 }))
  const holes: Hole[] = [
    ...lights.map((l) => ({ ...l, deep: 0.1 })),
    ...cellar.map((l) => ({ ...l, deep: 0.12 })),
    { x: house.door, w: 1, y: floor, h: arched ? 2.1 : 2.45, deep: 0.14, ...(arched && { rise: 0.5 }) },
  ]
  pierced(k, at, [foot, eaves], wall, holes)
  for (const l of lights) {
    sash(k, l.x, l.y, l.w, l.h, -0.1, { cols: old ? 3 : 2, rows: old ? 4 : 2, frame: 0.06 })
    k.box(l.x, l.y - 0.05, 0.03, l.w + 0.16, 0.1, 0.14, dress === red || !dress ? stone : dress)
    if (dress) pane(k, l.x - l.w / 2 - 0.12, l.x + l.w / 2 + 0.12, l.y + l.h, l.y + l.h + 0.22, 0.008, dress)
  }
  for (const l of cellar) sash(k, l.x, l.y, l.w, l.h, -0.12, { cols: 3, rows: 1, rail: false, frame: 0.05 })
  door(k, house)
  for (const x of bay) canted(k, x, house)
  if (!old) return
  steps(k, house.door, floor)
  // Paired brackets under the eaves, and a plain band at the first floor.
  for (let x = at[0] + 0.45; x < at[1]; x += 0.9) k.box(x, eaves - 0.13, 0.12, 0.09, 0.22, 0.24, white)
  k.box((at[0] + at[1]) / 2, floor + lift + 0.1, 0.015, at[1] - at[0], 0.14, 0.05, wall)
}

type Row = { at: Vec2; front: number; ridge: number; rear: number }
const depth = 8.3,
  mid = depth / 2
const rows: Row[] = [
  { at: [0, 8.1], front: 7.41, ridge: 10.4, rear: 7.6 },
  { at: [8.1, 26.5], front: 6.85, ridge: 8.2, rear: 6.65 },
  { at: [26.5, 47.48], front: 7.71, ridge: 9.5, rear: 8.2 },
]
function roof(k: Kit, { at: [l, r], front, ridge, rear }: Row) {
  const o = 0.28
  const fall = front - 0.02,
    A: P3[] = [
      [l, fall, o],
      [r, fall, o],
      [r, ridge, -mid],
      [l, ridge, -mid],
    ],
    B: P3[] = [
      [r, rear, -depth - o],
      [l, rear, -depth - o],
      [l, ridge, -mid],
      [r, ridge, -mid],
    ]
  sheet(k, A, slate)
  sheet(k, B, slate)
  const m = (l + r) / 2
  k.box(m, front - 0.03, o / 2, r - l, 0.05, o, white)
  k.box(m, front - 0.02, o + 0.05, r - l, 0.12, 0.11, gutter)
  k.box(m, rear - 0.03, -depth - o - 0.04, r - l, 0.12, 0.11, gutter)
  k.box(m, ridge + 0.02, -mid, r - l, 0.08, 0.22, '#7d7f80')
}
/** End wall of a row above a given height. It faces along the front. */
function gable(k: Kit, u: number, { front, ridge, rear }: Row, from: number, side: 1 | -1, finish: string) {
  const [a, b]: Vec2[] = [
    [u, 0],
    [u, -depth],
  ]
  on(k, side > 0 ? a : b, side > 0 ? b : a, (w) => {
    const [y, Y] = side > 0 ? [front, rear] : [rear, front]
    sheet(
      k,
      [
        [0, from, 0],
        [w, from, 0],
        [w, Y, 0],
        [w / 2, ridge, 0],
        [0, y, 0],
      ],
      finish
    )
  })
}

const plain = (x: number, y: number, w = 0.9, h = 1.4): Hole => ({ x, y, w, h, deep: 0.08 })
/** Rear wall or side of a wing with ordinary sashes. */
function back(k: Kit, a: Vec2, b: Vec2, top: number, finish: string, list: Hole[] = [], from = foot) {
  on(k, a, b, (w) => {
    pierced(k, [0, w], [from, top], finish, list)
    for (const { x, y, w, h } of list) sash(k, x, y, w, h, -0.08, { cols: 2, rows: 2, frame: 0.06 })
  })
}
/** Three sides of a wing whose roof falls away from the main wall. */
function leanTo(k: Kit, [l, b, r, f]: Rect, low: number, high: number, finish: string, list: Hole[]) {
  back(k, [r, b], [l, b], low, finish, list)
  for (const [u, side] of [
    [r, 1],
    [l, -1],
  ])
    on(k, side > 0 ? [u, f] : [u, b], side > 0 ? [u, b] : [u, f], (w) =>
      sheet(
        k,
        side > 0
          ? [
              [0, foot, 0],
              [w, foot, 0],
              [w, low, 0],
              [0, high, 0],
            ]
          : [
              [0, foot, 0],
              [w, foot, 0],
              [w, high, 0],
              [0, low, 0],
            ],
        finish
      )
    )
  sheet(
    k,
    [
      [r + 0.1, low - 0.05, b - 0.2],
      [l - 0.1, low - 0.05, b - 0.2],
      [l - 0.1, high, f],
      [r + 0.1, high, f],
    ],
    slate
  )
  k.box((l + r) / 2, low - 0.06, b - 0.24, r - l + 0.2, 0.11, 0.1, gutter)
}

function rears(k: Kit) {
  const brick = 'stock:#e9dcbe'
  back(k, [47.48, -depth], [26.5, -depth], 8.2, brick, [
    plain(10.2, 5.4),
    plain(12.6, 5.4),
    plain(16, 5.4),
    plain(19, 5.4),
    plain(10.4, 1.7, 1, 1.6),
    plain(16.4, 1.7, 1.4, 1.6),
  ])
  back(k, [26.5, -depth], [8.1, -depth], 6.65, brick, [
    plain(7.2, 4.6),
    plain(7.2, 1.4),
    plain(12.4, 5, 0.8, 1),
  ])
  back(k, [8.1, -depth], [0, -depth], 7.6, brick, [], 3)
  // Wing of Nos 10 and 12, inside the mapped outline.
  const [l, r, b] = [39.3, 47.9, -11.9]
  back(k, [r, -depth], [r, b], 6.5, brick, [plain(1.8, 4.4)])
  back(k, [r, b], [l, b], 6.5, brick, [
    plain(1.7, 4.3),
    plain(4.3, 4.3),
    plain(6.9, 4.3),
    plain(1.9, 1, 1.2),
    plain(6.6, 1, 1.2),
  ])
  back(k, [l, b], [l, -depth], 6.5, brick)
  hipped(k, [l, b, r, -depth + 1], [6.5, 8.1], slate, { over: 0.25, gutter })
  // Wing of No. 24 with a flat room behind it.
  leanTo(k, [0, -13.4, 6.5, -depth], 5.8, 7.5, buff, [plain(1.8, 3.9), plain(4.7, 3.9)])
  const flat: Vec2[] = [
    [8.89, -8.4],
    [8.89, -15.37],
    [-0.1, -14.75],
    [0, -13.4],
  ]
  flat
    .slice(1)
    .forEach((b, i) => back(k, flat[i], b, 3.3, buff, i === 1 ? [plain(2, 1, 1.3), plain(6, 1, 1.3)] : []))
  sheet(
    k,
    [
      [8.95, 3.32, -8.3],
      [8.95, 3.32, -15.4],
      [-0.1, 3.32, -14.8],
      [-0.1, 3.32, -8.3],
    ].reverse() as P3[],
    'matte:#77766f'
  )
  const [mid, small] = wings
  leanTo(k, [mid[0], mid[2], mid[1], mid[3]], mid[4], 5.7, brick, [plain(2, 1.2), plain(6.6, 1.2)])
  leanTo(k, [small[0], small[2], small[1], small[3]], small[4], 5.2, brick, [
    plain(1.6, 1, 1.2),
    plain(4.4, 1, 0.8),
  ])
}

function terrace(k: Kit, site: Feature) {
  if (site.points.length !== 8) return
  k.at(-564.1, 0, -1210.7, -0.68395, () => {
    for (const house of houses) drawFront(k, house)
    for (const row of rows) roof(k, row)
    const [north, , south] = rows
    gable(k, 47.48, south, foot, 1, houses[7].wall)
    gable(k, 26.5, south, 6.5, -1, stock)
    gable(k, 8.1, north, 6.5, 1, buff)
    gable(k, 0, north, 6.5, -1, buff)
    rears(k)
    // No. 24 has one dormer with a slated top.
    k.at(4.1, 0, -0.85, 0, () => {
      pane(k, -0.75, 0.75, 7.7, 9.25, 0, white)
      sash(k, 0, 7.95, 1.2, 1.15, 0.01, { cols: 3, rows: 2 })
      for (const s of [-1, 1])
        k.tri([s * 0.75, 8, 0], [s * 0.75, 9.25, 0], [s * 0.75, 9.25, -1.7], 'slate:#7d848b')
      k.box(0, 9.3, -0.8, 1.75, 0.1, 1.95, lead)
    })
    // Party stacks astride the ridge, with their pots across it.
    for (const [u, top, pots] of [
      [0.35, 11.7, 4],
      [7.7, 11.7, 4],
      [12.7, 9.6, 4],
      [17.3, 9.6, 4],
      [21.9, 9.6, 4],
      [26.2, 10.9, 3],
      [33.9, 10.9, 5],
      [40.7, 10.9, 5],
      [47.1, 10.9, 3],
    ])
      k.at(u, 0, -mid, Math.PI / 2, () =>
        chimney(
          k,
          0,
          0,
          [top - 3, top],
          [0.3 + pots * 0.28, 0.6],
          u < 9 ? buff : 'stock:#ddcfae',
          pots,
          '#b67a58'
        )
      )
    for (const u of [8.1, 17.3, 26.4, 33.9]) k.box(u, 3.4, 0.05, 0.08, 6.6, 0.08, gutter)
  })
}

const place: Place = {
  *paint(k) {
    // The mapped footway leaves a wider gap towards No. 10. The pavement fills it.
    const at = (...flat: number[]) =>
      Array.from({ length: flat.length / 2 }, (_, i) => front(flat[2 * i], flat[2 * i + 1]))
    pave(k, at(-0.1, 1.05, 30.7, 1.3, 47.6, 1.36, 47.6, 3.4, 30.7, 1.65, -0.1, 1.45), -0.03, 'asphalt:#a9a49b')
    yield
    for (const [l, r, finish] of [
      [0, 8.1, 'pavers:#a98f7d'],
      [8.1, 12.7, 'flags:#cfc8b9'],
      [12.7, 17.3, 'aggregate:#bcae93'],
      [17.3, 21.9, 'flags:#c9c6be'],
      [21.9, 26.5, 'pavers:#9c948a'],
      [26.5, 33.9, 'flags:#d2cbbb'],
      [33.9, 40.7, 'flags:#c7c1b3'],
      [40.7, 47.5, 'aggregate:#c3b393'],
    ] as [number, number, string][])
      pave(k, at(l, 0, r, 0, r, 1.05 + 0.0068 * r, l, 1.05 + 0.0068 * l), -0.026, finish)
    yield
    const brick = [
      buff,
      red,
      'stock:#e4d6b4',
      'paintedStock:#e6e2d8',
      stock,
      'paintedStock:#d3d6d4',
      'paintedStock:#e9e6dd',
      stock,
    ]
    for (const [i, wall] of walls.entries()) {
      gardenWall(k, wall, 0.64, brick[i % brick.length], stone)
      yield
    }
    for (const line of fences) {
      along(k, line, 1.9, (w, i) => {
        k.box(0, 0.98, 0, w, 1.6, 0.03, ['matte:#a08a6c', 'matte:#97826a', 'matte:#a69377'][i % 3])
        k.box(0, 0.08, 0, w, 0.22, 0.05, 'matte:#8b8780')
        k.box(-w / 2, 0.95, 0, 0.1, 1.95, 0.1, 'matte:#867358')
      })
      yield
    }
    // Bins, pots and small shrubs in the shallow areas.
    for (const [u, v, paint] of [
      [3, 0.45, '#2f3335'],
      [3.65, 0.45, '#2c4f7a'],
      [10.4, 0.5, '#2f3335'],
      [19.95, 0.8, '#3c5a3d'],
      [24, 0.5, '#2f3335'],
      [37.6, 0.5, '#2f3335'],
      [46.5, 0.6, '#2c4f7a'],
    ] as [number, number, string][]) {
      const [x, z] = front(u, v)
      terrain(k, () =>
        k.at(x, 0, z, -0.684, () => {
          k.box(0, 0.5, 0, 0.5, 0.92, 0.55, paint)
          k.box(0, 1, 0.01, 0.55, 0.09, 0.62, paint)
        })
      )
    }
    yield
    for (const [u, v, size, tint] of [
      [5.4, 0.55, 0.7, '#5f7f45'],
      [7.2, 0.6, 0.55, '#7f8f4a'],
      [12.2, 0.6, 0.6, '#5d7f45'],
      [17.2, 0.8, 0.5, '#6f8a4b'],
      [25.6, 0.6, 0.7, '#567a42'],
      [35, 0.65, 0.8, '#5d7f45'],
      [36.4, 0.65, 0.65, '#8a8f55'],
      [44.2, 0.7, 0.75, '#5f7f45'],
      [45.4, 0.65, 0.6, '#7b8d4c'],
    ] as [number, number, number, string][])
      shrub(k, ...front(u, v), size, tint)
    yield
    for (const [u, v] of [
      [2.3, 0.35],
      [9.75, 0.3],
      [14.4, 0.35],
      [20.3, 0.3],
      [31.1, 0.35],
      [43.2, 0.35],
    ]) {
      const [x, z] = front(u, v)
      rigid(k, k.ground(x, z), () => k.cyl(x, 0.15, z, 0.17, 0.12, 0.34, '#a9674b', 8))
      shrub(k, x, z, 0.5, '#6c8c4c')
    }
  },
  homes: Object.fromEntries(plan.homes.map((id) => [id, terrace])),
}
export default place
