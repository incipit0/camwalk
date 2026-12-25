import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { plane } from './conduitShell'
import { coat, panel } from './homeFinish'
import { house, inHouse, opening, paintOf, pitch, plate, type House, type Open } from './ladyMargaretParts'
import { walls } from './placeParts'
import { vine } from './storeysWayParts'

// Wolfson Court, Clarkson Road: the courts of 1971 by David Roberts and
// Geoffrey Clarke, the houses and library of 1992 by Bland, Brown and Cole,
// and the day nursery of 2004.
// Layout, storeys and state: site plan and photographs in the plans pack of
// Cambridge City Council for 25/04832/FUL, 29 July 2026, and the Planning and
// Heritage Statement of December 2025. The council approved five new blocks in
// their place that day. No source gives a date for the demolition, so the walk
// keeps the buildings as they were photographed in January 2026
// (Geograph 8243085 and 8243087). Older photographs: cambridge2000.com P7261879
// and P7271895, July 2000.
// Heights and roofs: Environment Agency 1 m LiDAR of 11 December 2019, moved
// 2.4 m west and 0.7 m south to fit the map.
// Estimated: the walls around the inner courts and the number of windows.
// The frame of each part is that of house(): u along its longest wall and v
// away from it.
const buff = 'gault:#b99c6e',
  tiles = 'pantile:#6d4739',
  brown = '#4b3a2d',
  oak = '#8a5232',
  stone = 'stone:#d5cbb9'

const base: House = {
  eaves: 7.7,
  wall: buff,
  cover: tiles,
  trim: brown,
  frame: '#e4e0d6',
  bar: 0.06,
  door: '#2d2a27',
  usual: { step: 3.3, w: 1.9, lights: 2, rows: [1.1, 3.7, 6.3].map((y): Vec2 => [y, 0.8]) },
  roofs: [],
}
const row = (from: number, to: number, n: number, sill: number, w: number, h: number, lights = 1) =>
  Array.from(
    { length: n },
    (_, i): Open => ['w', from + ((to - from) * (n > 1 ? i : 0.5)) / Math.max(1, n - 1), sill, w, h, lights]
  )
const floors = (from: number, to: number, n: number, w: number, h: number, lights = 1) =>
  [1.1, 3.7, 6.3].flatMap((y) => row(from, to, n, y, w, h, lights))

/** A wall in the frame of the house. Dark louvred panels stand beside each window of the residences. */
function upper(k: Kit, a: Vec2, b: Vec2, low: number, high: number, open: Open[], louvre = 0, h = base) {
  const w = length(a, b)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    panel(k, -w / 2, w / 2, low, high, 0, paintOf(h.wall))
    for (const o of open) {
      const x = (o[1] - 0.5) * w
      opening(k, x, o[2], o, h)
      if (louvre)
        for (const s of [-1, 1])
          k.box(x + s * (o[3] / 2 + louvre / 2 + 0.05), o[2] + o[4] / 2, 0.03, louvre, o[4] + 0.14, 0.07, brown)
    }
  })
}

/** Stair tower whose roof climbs outwards from the ridge at u0 to the outer wall at u1. */
function stair(k: Kit, u0: number, u1: number, v0: number, v1: number) {
  const [low, high] = [8.9, 10.2],
    out = Math.sign(u1 - u0),
    d = Math.abs(u1 - u0),
    brick = paintOf(buff)
  k.at(u1, 0, (v0 + v1) / 2, (out * Math.PI) / 2, () => {
    const w = v1 - v0
    panel(k, -w / 2, w / 2, 0, high, 0, brick)
    for (const x of [-0.45, 0.45]) for (const y of [1, 3.6, 6.2]) opening(k, x, y, ['w', 0, y, 0.42, 2.1], base)
  })
  for (const [v, s] of [
    [v0, -1],
    [v1, 1],
  ])
    k.at((u0 + u1) / 2, 0, v, s > 0 ? 0 : Math.PI, () => {
      const right = s * out > 0
      plate(
        k,
        [
          [-d / 2, 0],
          [d / 2, 0],
          [d / 2, right ? high : low],
          [-d / 2, right ? low : high],
        ],
        0,
        buff
      )
    })
  const o = 0.12
  plane(
    k,
    [
      [u0, low + 0.03, v0 - o],
      [u1 + out * o, high + 0.05, v0 - o],
      [u1 + out * o, high + 0.05, v1 + o],
      [u0, low + 0.03, v1 + o],
    ],
    paintOf(tiles).tint
  )
  k.box(u1 + out * 0.1, high - 0.04, (v0 + v1) / 2, 0.05, 0.16, v1 - v0 + 0.24, brown)
}

const low = { eaves: 2.9, over: 0.45 },
  inside: Vec2 = [-1, -1]
const court: House = {
  ...base,
  sides: {
    0: { high: 2.6, open: [] },
    // Kitchens and offices along the car park
    1: { high: 2.9, open: row(0.08, 0.92, 9, 1.45, 1.9, 0.8, 2) },
    2: { high: 3, open: [] },
    3: { high: 3, open: [] },
    4: { high: 3, open: [] },
    5: {
      top: [
        [0, 3],
        [1, 3.8],
      ],
      open: [],
      // The red name board beside the lawn. Its lettering cannot be read in the photographs.
      draw(k) {
        vine(k, [-2.8, 2.7], [0.1, 3.3], { leaves: 15, size: 0.5 })
        k.box(1.7, 1.9, 0.4, 0.9, 0.42, 0.05, '#8e2f2b')
      },
    },
    6: { high: 3.8, open: [] },
    // The way in, then high windows below the eaves
    7: {
      high: 2.8,
      open: [['p', 0.07, 0, 2.6, 2.2, 3], ...row(0.24, 0.68, 6, 1.55, 1.75, 0.75, 2)],
    },
    8: { open: floors(0.06, 0.78, 9, 1.9, 0.8, 2) },
    17: { open: floors(0.3, 0.7, 2, 1.1, 1.15) },
    19: { high: 2.8 },
    20: { high: 2.8, open: [] },
    21: { high: 2.8 },
    22: { open: floors(0.3, 0.7, 2, 1.1, 1.15) },
    27: { open: floors(0.06, 0.5, 3, 0.6, 0.7) },
    31: { open: floors(0.2, 0.8, 3, 0.6, 0.7) },
    33: {
      high: 2.6,
      open: [
        ['n', 0.4, 0, 1, 2.1],
        ['n', 0.75, 0, 1.6, 2.2],
      ],
    },
    34: { high: 2.4, open: [] },
  },
  roofs: [
    // East residences
    { at: [-62, -54.3, 0, 36.6], turn: true, eaves: 7.7, ridge: 9.3, off: 0.35 },
    { at: [-59.6, -53.7, 36.6, 74.9], turn: true, eaves: 7.7, ridge: 9.3, off: 0.27 },
    { at: [-61.9, -53.7, 45.9, 59.2], turn: true, eaves: [7.5, 7.7], ridge: 9.32, off: 0.48 },
    // West residences
    { at: [0.3, 8.6, 2.2, 76], turn: true, eaves: 7.7, ridge: 9.3, off: 0.6 },
    { at: [0.3, 11.1, 45.8, 58.9], turn: true, eaves: [7.7, 7.5], ridge: 9.32, off: 0.46 },
    // Hall and common rooms around the small court
    { at: [-40.4, -14, 4.1, 13.6], ...low, ridge: 5.3, hips: [4.75, 4.75] },
    { at: [-40.4, -14, 24.8, 33.3], ...low, ridge: 5.3, hips: [4.25, 4.25] },
    { at: [-40.4, -30, 4.1, 33.3], turn: true, ...low, ridge: 5.3, hips: [5.2, 5.2] },
    { at: [-22, -14, 4.1, 33.3], turn: true, ...low, ridge: 5.3, hips: [4, 4] },
    { at: [-54.3, -33.3, 0, 11.2], ...low, ridge: 4.8, hips: inside, over: 0.7 },
    { at: [-14.2, 0.3, 4.1, 14.2], ...low, ridge: 4.8, hips: inside, over: 0.7 },
    // Covered ways, the spine with the old dining rooms, and two lanterns
    { at: [-34, 0.3, 30.9, 36.2], ...low, ridge: 3.9, hips: inside },
    { at: [-54.3, -38, 31.7, 37.7], ...low, ridge: 3.9, hips: inside },
    { at: [-38.1, -24.7, 36, 67.6], turn: true, eaves: [2.9, 3.4], ridge: 5.1, off: 0.4, hips: inside },
    { at: [-53.7, -37, 67.7, 72.6], ...low, ridge: 3.7, hips: inside },
    { at: [-28, 0.3, 70.9, 75.8], ...low, ridge: 3.7, hips: inside },
    { at: [-40.6, -33.2, 68, 75.6], ...low, ridge: 5.2, hips: [3.6, 3.6] },
    { at: [-31.2, -23.6, 68, 75.6], ...low, ridge: 5.2, hips: [3.7, 3.7] },
  ],
  lids: [
    [0, tiles, [-33.6, 3.9, -19.3], [-27.2, 2.98, -18.3], [-27.4, 2.98, -12.7], [-33.6, 3.9, -12.7]],
    [0, tiles, [-33.6, 3.9, -12.7], [-29.2, 3, -12.7], [-29.2, 3, 4.6], [-33.6, 3.9, 4.6]],
    // Tiled porch across the south end of the west residences
    [0, tiles, [-0.3, 2.45, -0.6], [9.3, 2.45, -0.6], [9.3, 3.3, 2.3], [-0.3, 3.3, 2.3]],
  ],
  extra(k) {
    upper(
      k,
      [-54.3, -0.03],
      [-61.8, -0.03],
      2.7,
      7.7,
      row(0.3, 0.75, 2, 3.7, 1.2, 1.15).concat(row(0.3, 0.75, 2, 6.2, 1.2, 1.15)),
      0.5
    )
    // Three floors of rooms look into the courts through bands of dark timber.
    const rooms = (n: number) =>
      row(0.03, 0.97, n, 3.6, 1.25, 1.3, 2).concat(row(0.03, 0.97, n, 6.2, 1.25, 1.3, 2))
    upper(k, [-54.3, 74.9], [-54.3, 0], 2.7, 7.7, rooms(23), 0.8)
    upper(k, [0.3, 2.2], [0.3, 75.9], 2.6, 7.7, rooms(23), 0.8)
    upper(
      k,
      [8.6, 2.2],
      [0.3, 2.2],
      2.4,
      7.7,
      row(0.17, 0.62, 2, 3.7, 1.1, 1.3).concat(row(0.17, 0.62, 2, 6.2, 1.1, 1.3)),
      0.55
    )
    upper(
      k,
      [9, 13.7],
      [8.7, 2.2],
      2.6,
      7.7,
      row(0.6, 0.9, 2, 3.8, 0.6, 0.7).concat(row(0.6, 0.9, 2, 6.4, 0.6, 0.7))
    )
    for (const v of [8.2, 31.2, 67.8]) stair(k, 5.6, 9.15, v, v + 6.6)
    for (const [u, v] of [
      [-62.15, 30],
      [-62.15, 67.8],
    ])
      stair(k, -59, u, v, v + 6.6)
    const brick = coat(buff).tint
    for (const [u, v] of [
      [7.4, 15.2],
      [7.4, 38.2],
      [-60.6, 37],
    ]) {
      k.box(u, 10, v, 1.7, 3.4, 0.7, brick)
      k.box(u, 11.72, v, 1.8, 0.08, 0.8, stone)
    }
  },
}

export function wolfsonCourt(k: Kit, site: Feature) {
  house(k, site, court)
  for (const ring of site.holes ?? [])
    walls(
      k,
      site,
      3,
      ({ w }, foot) => {
        panel(k, -w / 2, w / 2, foot, 3, 0, paintOf(buff))
        const n = Math.floor((w - 0.6) / 3)
        for (let i = 0; i < n; i++)
          opening(k, ((i + 0.5) / n - 0.5) * w, 0.9, ['w', 0, 0, 2.3, 1.6, 2], { ...base, frame: brown })
      },
      ring
    )
}

const later: House = {
  ...base,
  frame: oak,
  trim: '#33251d',
  sill: stone,
  usual: { step: 5.8, w: 1.2, lights: 2, rows: [] },
}

/**
 * Three linked houses. Garden rooms with lean-to roofs stand on a brick
 * terrace on the outer side. The court side has box bays between bands of
 * cast stone. In the frame of each row the court lies at the highest v.
 * `west` is the row beside the car park.
 */
export function linkedHouses(k: Kit, site: Feature, west: boolean) {
  const sides: NonNullable<House['sides']> = {},
    garden: Open[] = [
      ['w', 0.18, 1.9, 0.9, 1.7],
      ['w', 0.5, 1.9, 2.4, 1.9, 2],
      ['w', 0.82, 1.9, 0.9, 1.7],
    ]
  inHouse(k, site, (local) => {
    const us = local.map(([u]) => u),
      vs = local.map(([, v]) => v),
      [l, r] = [Math.min(...us), Math.max(...us)],
      [tip, court] = [Math.min(...vs), Math.max(...vs)],
      // The main wall stands behind the garden rooms.
      wall = tip + 2.8
    const near = (v: number, w: number) => Math.abs(v - w) < 0.4,
      bays: Vec2[] = []
    local.forEach((a, i) => {
      const b = local[(i + 1) % local.length],
        w = length(a, b),
        blank = { high: 5.9, open: [] as Open[] }
      sides[i] = blank
      if (w > 30) sides[i] = { high: 8, open: [], draw: (k, wide) => courtFront(k, wide, west) }
      else if (w > 4 && near(a[1], tip) && near(b[1], tip)) {
        bays.push([Math.min(a[0], b[0]), Math.max(a[0], b[0])])
        sides[i] = { high: 3.95, open: garden }
      } else if (near(Math.min(a[1], b[1]), tip) && near(Math.max(a[1], b[1]), wall))
        // Ends of the garden rooms follow the lean-to.
        sides[i] = {
          open: [],
          top:
            a[1] < b[1]
              ? [
                  [0, 3.95],
                  [1, 5.05],
                ]
              : [
                  [0, 5.05],
                  [1, 3.95],
                ],
        }
      else if (w > 4.5 && near(a[1], b[1]))
        sides[i].open = [
          ['w', 0.3, 2.1, 1.2, 1.2, 2],
          ['w', 0.7, 2.1, 1.2, 1.2, 2],
          ...row(0.2, 0.8, 4, 4.4, 0.95, 1.1),
        ]
      else if (w > 7)
        sides[i].open = [
          ['w', 0.5, 1.2, 0.8, 1.2],
          ['w', 0.5, 3.9, 0.8, 1.2],
        ]
    })
    pitch(k, { at: [l, r, wall, court], eaves: [5.9, 8], ridge: 9.2, off: 0.58, over: 0.6 }, later)
    for (const [a, b] of bays) {
      const edge = tip - 0.4
      plane(
        k,
        [
          [a - 0.2, 3.95, edge],
          [b + 0.2, 3.95, edge],
          [b + 0.2, 5.1, wall],
          [a - 0.2, 5.1, wall],
        ],
        paintOf(tiles).tint
      )
      k.box((a + b) / 2, 3.9, edge, b - a + 0.4, 0.14, 0.08, '#33251d')
      // Wall above the lean-to with its band of windows
      upper(k, [b, wall], [a, wall], 3.9, 5.9, row(0.2, 0.8, 4, 5.15, 0.95, 0.65), 0, later)
    }
    const brick = coat(buff).tint
    for (const u of [l + 5, l + 16.5, l + 28]) {
      k.box(u, 9.3, (wall + court) / 2, 1, 1.9, 0.8, brick)
      k.box(u, 10.3, (wall + court) / 2, 1.1, 0.12, 0.9, stone)
    }
  })
  house(k, site, { ...later, eaves: 5.9, sides })
}

/** Three floors facing the lawns, in the frame of the wall. */
function courtFront(k: Kit, w: number, west: boolean) {
  const house3 = w / 3,
    s = west ? 1 : -1
  const brick = paintOf(buff)
  for (let n = 0; n < 3; n++) {
    const x0 = (n - 1) * house3
    for (const t of [-4.5, -2.2, 4.4]) {
      const x = x0 + s * t
      k.box(x, 3.85, 0.17, 2, 7.7, 0.34, brick.tint)
      for (const y of [0.95, 3.55, 6.15]) {
        k.at(x, 0, 0.35, 0, () => opening(k, 0, y, ['w', 0, y, 1.75, 1.2, 2], { ...later, sill: undefined }))
        k.box(x, y - 0.14, 0.2, 2.1, 0.2, 0.44, stone)
      }
    }
    for (const t of [-0.6, 2.7])
      for (const y of [1, 3.6, 6.2]) opening(k, x0 + s * t, y, ['w', 0, y, 0.7, 1.15], later)
    // Balconies behind a trellis, over the garden door
    const x = x0 + s * 1.05
    opening(k, x, 0.05, ['p', 0, 0, 1.6, 2.1, 2], later)
    for (const y of [2.6, 5.2]) {
      opening(k, x, y + 0.12, ['p', 0, 0, 1.6, 2, 2], later)
      k.box(x, y, 0.45, 2.1, 0.2, 0.9, stone)
      k.box(x, y + 1, 0.86, 2, 0.06, 0.05, '#d8d4c9')
      for (let i = 0; i < 6; i++) k.box(x + (i / 5 - 0.5) * 1.9, y + 0.55, 0.86, 0.03, 0.9, 0.03, '#d8d4c9')
    }
    for (const e of [-1.02, 1.02]) {
      k.box(x + e, 4, 0.86, 0.1, 8, 0.1, oak)
      for (let i = 0; i < 9; i++) k.box(x + e, 2.9 + i * 0.55, 0.45, 0.05, 0.07, 0.8, oak)
    }
  }
}

/** The library: a tall middle between two arcades on brick piers, which the map leaves out. */
export function library(k: Kit, site: Feature) {
  const glazed: Open[] = row(0.05, 0.95, 12, 4.2, 2.3, 1, 3)
  house(k, site, {
    ...later,
    eaves: 5.5,
    usual: { step: 3, w: 1.4, lights: 2, rows: [[0.9, 1.5]] },
    sides: {
      0: { open: [...glazed, ...row(0.05, 0.95, 11, 0.9, 1.6, 1.5, 2)] },
      1: {
        open: [
          ['w', 0.5, 0.9, 2.6, 1.6, 3],
          ['w', 0.5, 3.6, 2.6, 1.4, 3],
        ],
      },
      2: { open: [...glazed, ...row(0.05, 0.95, 11, 0.9, 1.6, 1.5, 2)] },
      3: { open: [] },
    },
    roofs: [{ at: [0, 36.9, -7.25, 0], eaves: 5.5, ridge: 7.1, over: 0.55 }],
    extra(k) {
      const brick = coat(buff).tint,
        tile = paintOf(tiles).tint
      for (const [wall, s] of [
        [0, 1],
        [-7.25, -1],
      ]) {
        const edge = wall + s * 4
        plane(
          k,
          [
            [0, 4, wall],
            [35, 4, wall],
            [35, 2.65, edge],
            [0, 2.65, edge],
          ],
          tile
        )
        plane(
          k,
          [
            [0, 3.92, wall],
            [35, 3.92, wall],
            [35, 2.57, edge],
            [0, 2.57, edge],
          ],
          '#6b5a48',
          true
        )
        k.box(17.5, 2.58, edge, 35, 0.16, 0.08, '#33251d')
        for (let i = 0; i < 9; i++) k.box(0.5 + i * 4.25, 1.2, wall + s * 3.6, 0.5, 2.7, 0.5, brick)
      }
      // Lantern lights along the ridge
      for (let i = 0; i < 6; i++) k.box(4 + i * 2.6, 7.05, -3.6, 1.8, 0.3, 1.2, 'glass:#5b6b76')
    },
  })
}

const tile = 'plain:#6a4a3b'
/** The nursery: one great hipped roof with a glazed ridge, open to the garden in the middle. */
export function nursery(k: Kit, site: Feature) {
  const small = row(0.15, 0.85, 4, 1.2, 1, 0.9)
  house(k, site, {
    ...later,
    cover: tile,
    eaves: 3,
    frame: '#3d4a52',
    sill: undefined,
    door: '#3d4a52',
    usual: { step: 3, w: 1.1, lights: 1, rows: [[1.2, 1]] },
    sides: {
      0: { open: small },
      1: { open: [] },
      2: {
        high: 5.25,
        open: [
          ['w', 0.5, 1.2, 1.5, 0.8, 2],
          ['w', 0.5, 4.1, 1.6, 0.7, 2],
        ],
      },
      3: { high: 5.7, open: [] },
      4: {
        high: 5.7,
        open: [
          ['p', 0.5, 0, 4, 2.4, 4],
          ['w', 0.5, 3.1, 4.5, 2.1, 5],
        ],
      },
      5: { high: 5.7, open: [] },
      6: {
        high: 5.25,
        open: [
          ['w', 0.5, 1.2, 1.5, 0.8, 2],
          ['w', 0.5, 4.1, 1.6, 0.7, 2],
        ],
      },
      7: { open: [] },
      8: { open: small },
      10: {
        open: [
          ['p', 0.33, 0, 2.6, 2.3, 3],
          ...row(0.06, 0.24, 3, 1.2, 1.1, 1),
          ...row(0.45, 0.94, 6, 1.2, 1.1, 1),
        ],
      },
    },
    roofs: [
      { at: [-32, -20.55, -0.2, 12.6], eaves: 3, ridge: 8.3, hips: [5.6, 0], over: 0.5 },
      { at: [-11.05, 0, -0.1, 12.6], eaves: 3, ridge: 8.3, hips: [0, 5.6], over: 0.5 },
      { at: [-20.55, -11.05, 2.7, 12.6], eaves: [5.25, 3], ridge: 8.3, off: 0.355, hips: [-1, -1], over: 0.5 },
      { at: [-18.3, -13, -2.1, 5], turn: true, eaves: 5.7, ridge: 7.2, hips: [2.4, -1] },
    ],
    extra(k) {
      k.box(-15.8, 8.5, 6.2, 9.5, 0.75, 1.5, 'glass:#3f535b')
      for (const u of [-28.5, -26, -7, -4.5]) k.box(u, 5.9, 2.9, 0.7, 0.12, 1.1, 'glass:#3f535b', 0.7)
      for (const u of [-28.5, -26, -9.8, -7, -4.5]) k.cyl(u, 7.3, 4.3, 0.28, 0.28, 0.9, '#8c5642', 8)
    },
  })
}
