import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  brown,
  house,
  paintOf,
  plate,
  red,
  stone,
  tiles,
  white,
  type House,
  type Open,
} from './ladyMargaretParts'
import type { P3 } from './placeParts'

// St John's College School, Grange Road, with Saxmeadham and the boarding house.
// Senior House from the road: Wikimedia Commons, St John's College School, 25
// August 2025. Saxmeadham: Commons, 16 October 2021, and list entry 1422623
// (1911, A. B. Mitchell). Boarding house: report on
// 07/0973/FUL, 25 October 2007, which calls it three storeys behind trees.
// Outlines of the roofs, eaves, ridges and flat parts: Environment Agency 1 m
// LiDAR, 11 December 2019. It also shows buildings that the map has missed.
// Estimated: all walls that cannot be seen from Grange Road.
const range = 'brick:#9a6450',
  orange = 'plain:#94583e',
  felt = 'felt:#66686a',
  glass = 'glass:#8fa3aa'
const casements = (step = 3.2): House['usual'] => ({
  step,
  w: 1.7,
  lights: 3,
  rows: [
    [0.9, 1.6],
    [3.9, 1.4],
  ],
})

const senior: House = {
  eaves: 6.6,
  wall: red,
  cover: brown,
  frame: '#e6dfcc',
  trim: '#3a322c',
  sill: stone,
  door: '#8a6238',
  panes: [2, 3],
  usual: casements(),
  sides: {
    0: { high: 7, open: [], wall: range },
    // The hall: tall windows to the playground
    1: {
      high: 7,
      wall: range,
      open: [0.1, 0.26, 0.42, 0.58, 0.74, 0.9].map((at): Open => ['w', at, 1.4, 2.2, 3.6, 4]),
    },
    2: { high: 5.6, open: [], wall: range },
    3: { high: 6.2, wall: range },
    4: { high: 3 },
    5: { high: 3.4 },
    6: { high: 3.4 },
    7: { high: 3.4 },
    8: { high: 2.6, open: [] },
    9: { high: 2.6, open: [['w', 0.5, 0.9, 3, 1.2, 5]] },
    10: { high: 2.6, open: [] },
    11: {
      high: 7.2,
      open: [
        ['w', 0.5, 0.9, 2.7, 1.8, 4],
        ['w', 0.5, 4.2, 2.7, 1.7, 4],
      ],
      draw: parapet,
    },
    12: { high: 7.2, open: [['w', 0.5, 4.2, 0.8, 1.7, 1]] },
    13: {
      open: [
        ['w', 0.13, 4.2, 1.3, 1.6, 3],
        ['w', 0.4, 0.9, 2.4, 2, 4],
        ['w', 0.4, 4, 2.6, 1.7, 4],
        ['w', 0.68, 4.3, 1.9, 1.4, 3],
        ['w', 0.92, 4.3, 2, 1.4, 4],
        ['w', 0.8, 0.9, 2.4, 1.7, 4],
      ],
      draw: entrance,
    },
    14: { high: 3.2, open: [] },
    15: { high: 3.2 },
    16: { high: 6.2, wall: range },
    17: { high: 0.01, open: [] },
    18: { high: 0.01, open: [] },
    19: { high: 0.01, open: [] },
    20: { high: 0.01, open: [] },
    21: { high: 0.01, open: [] },
    22: { high: 0.01, open: [] },
    23: { high: 6.2, wall: range, open: [] },
    24: { high: 6.2, wall: range },
    25: { high: 5.6, wall: range, open: [] },
    26: {
      high: 5.6,
      wall: range,
      open: [0.1, 0.3, 0.5, 0.7, 0.9].map((at): Open => ['w', at, 1.2, 2.2, 2.6, 4]),
    },
    27: { high: 5.6, wall: range, open: [] },
    28: { high: 3.7, wall: range },
    29: { high: 3.7, wall: range },
    30: { high: 3.7, wall: range },
  },
  roofs: [
    { at: [-46.5, -36.2, -25.5, -8], turn: true, eaves: 6.6, ridge: 10.9, hips: [2.5, 3.5] },
    {
      at: [-52.4, -42, -21.7, -15.9],
      eaves: 6.6,
      ridge: 9.7,
      hips: [0, -1],
      gable: red,
      lights: [[['w', 0.5, 7.7, 0.3, 0.8]], []],
    },
    {
      at: [-51.8, -41, -13.7, -7.5],
      eaves: 6.6,
      ridge: 9.9,
      hips: [0, -1],
      gable: red,
      lights: [[['w', 0.5, 7.7, 0.3, 0.8]], []],
    },
    { at: [-51.8, -44.4, -10, 2.5], turn: true, eaves: 6.6, ridge: 9.4, hips: [-1, 3.6] },
    { at: [-44.6, -36.2, -10, 9], turn: true, eaves: 6.6, ridge: 8.6, hips: [-1, -1] },
    { at: [-60.5, -32, 7.1, 14.9], eaves: 6.2, ridge: 8.6, hips: [0, -1], gable: range },
    { at: [-32, 0, -1.5, 15.7], eaves: [7, 5.6], ridge: 10.9, off: 0.587, gable: range, cover: orange },
  ],
  lids: [
    [3, felt, [-36.2, 3, -16.2], [-34.2, 3, -16.2], [-34.4, 3, 7.1], [-36.2, 3, 7.1]],
    [3.4, felt, [-46.5, 3.4, -26.6], [-28.2, 3.4, -26.6], [-28.1, 3.4, -16.3], [-46.5, 3.4, -16.3]],
    [2.6, felt, [-57.4, 2.6, -26.5], [-46.5, 2.6, -26.6], [-46.5, 2.6, -19.7], [-57.3, 2.6, -19.6]],
    [7.02, 'zinc:#6d7276', [-53.2, 7.02, -19.7], [-51.8, 7.02, -19.7], [-51.8, 7.02, -16], [-53.2, 7.02, -16]],
    [3.2, felt, [-49.7, 3.2, 2.5], [-44.6, 3.2, 2.5], [-44.6, 3.2, 7.1], [-49.7, 3.2, 7.1]],
    [3.7, felt, 0, 28, 29, 30],
    [
      2.4,
      felt,
      [-71.8, 2.4, 6],
      [-60.4, 2.4, 5.7],
      [-60.7, 2.4, 10.9],
      [-63.2, 2.4, 10.9],
      [-63.2, 2.4, 12.9],
      [-71.6, 2.4, 13],
    ],
  ],
  inner: [
    [
      [-36.2, 7.1],
      [-36.2, -25.5],
      3,
      6.6,
      [0.15, 0.35, 0.55, 0.75, 0.92].map((at): Open => ['w', at, 4, 1.7, 1.4, 3]),
    ],
    [
      [-36.2, -25.5],
      [-46.5, -25.5],
      3.4,
      6.6,
      [
        ['w', 0.3, 4, 2, 1.4, 4],
        ['w', 0.72, 4, 2, 1.4, 4],
      ],
    ],
    [[-46.5, -25.5], [-46.5, -21.7], 2.6, 6.6],
    [[-46.5, -21.7], [-52.4, -21.7], 2.6, 6.6, [['w', 0.5, 4, 1.7, 1.4, 3]]],
    [[-52.4, -21.7], [-52.4, -15.9], 2.6, 6.6],
    [[-51.8, -19.7], [-53.2, -19.7], 2.6, 7.2],
    [[-49.7, 2.5], [-44.6, 2.5], 3.2, 6.6],
    [[-44.6, 2.5], [-44.6, 7.1], 3.2, 6.6],
    [[-60.3, 7.1], [-60.5, 10.8], 0, 6.2, [], range],
  ],
  stacks: [
    [-46.8, -14.6, 12.6, 3],
    [-44.4, -6.2, 12.6, 3, true],
    [-47.9, 1.6, 11.6, 2],
    [-37.6, -15, 12.4, 3, true],
  ],
  extra(k) {
    // Open shelter towards the road
    for (const u of [-71.3, -67.5, -63.7])
      for (const v of [6.5, 12.4]) k.box(u, 1.2, v, 0.12, 2.4, 0.12, '#4c4a46')
    k.box(-66, 2.32, 6.1, 11.4, 0.2, 0.08, '#4c4a46')
    k.box(-71.75, 2.32, 9.5, 0.08, 0.2, 6.9, '#4c4a46')
    k.box(-67.4, 2.32, 12.95, 8.4, 0.2, 0.08, '#4c4a46')
  },
}

/** Battlements of the two-storey bay. */
function parapet(k: Kit, w: number) {
  k.box(0, 3.5, 0.03, w + 0.06, 0.24, 0.1, stone)
  k.box(0, 6.6, 0.03, w + 0.06, 0.16, 0.1, stone)
  for (let i = 0; i < 4; i++) k.box((i / 3 - 0.5) * (w - 0.5), 7.42, -0.1, 0.55, 0.44, 0.22, stone)
}

/** Stone doorway with a carved panel above it, and the coping of the gable beside it. */
function entrance(k: Kit, w: number) {
  const x = (0.13 - 0.5) * w
  k.box(x, 1.6, 0.05, 2.1, 3.2, 0.12, stone)
  k.box(x, 3.25, 0.1, 2.3, 0.16, 0.22, stone)
  plate(
    k,
    [
      [x - 0.72, 0.05],
      [x + 0.72, 0.05],
      [x + 0.72, 1.75],
      [x + 0.4, 2.2],
      [x, 2.4],
      [x - 0.4, 2.2],
      [x - 0.72, 1.75],
    ],
    0.13,
    'plank:#8a6238'
  )
  k.box(x, 2.8, 0.13, 0.6, 0.6, 0.06, '#c9b98e')
}

export const seniorHouse = (k: Kit, site: Feature) => house(k, site, senior)

/** Saxmeadham: five bays of dark brick with brighter strips and rubble panels at the windows. */
export function saxmeadham(k: Kit, site: Feature) {
  const bays = [0.1, 0.3, 0.5, 0.7, 0.9],
    dark = 'brick:#6d4a3f',
    bright = paintOf('brick:#a4604a').tint
  const front: Open[] = bays.flatMap((at): Open[] => [
    ...(at === 0.5 ? [] : [['w', at, 0.9, 1.25, 1.75, 2] as Open]),
    ['w', at, 4.5, 1.25, 1.35, 2],
  ])
  const strips = (at: number[]) => (k: Kit, w: number) => {
    for (const t of at) {
      const x = (t - 0.5) * w
      for (const s of [-0.82, 0.82]) k.box(x + s, 3.2, 0.02, 0.34, 6.3, 0.05, bright)
      k.box(x, 3.55, 0.02, 1.3, 1.5, 0.05, 'rubble:#d2c7b2')
    }
  }
  house(k, site, {
    eaves: 6.5,
    wall: dark,
    cover: tiles,
    trim: white,
    panes: [2, 3],
    door: '#38536b',
    usual: {
      step: 4,
      w: 1.25,
      lights: 2,
      rows: [
        [0.9, 1.75],
        [4.5, 1.35],
      ],
    },
    sides: {
      0: {
        open: front,
        draw(k, w) {
          strips(bays)(k, w)
          k.box(0, 1.45, 0.06, 1.9, 2.9, 0.12, stone)
          k.box(0, 2.95, 0.2, 2.3, 0.18, 0.4, stone)
          k.box(0, 1.15, 0.14, 1.05, 2.1, 0.06, '#38536b')
          for (const y of [0.55, 1.2, 1.8])
            for (const x of [-0.24, 0.24]) k.box(x, y, 0.175, 0.34, 0.44, 0.02, '#2f475d')
        },
      },
      1: { open: [['w', 0.5, 4.5, 1.25, 1.35, 2]] },
      2: { high: 2.6, open: [] },
      3: { high: 2.6, open: [['d', 0.5, 0, 0.9, 2.05]] },
      4: { high: 2.6 },
      5: { open: [] },
      6: { open: front.concat([['p', 0.5, 0, 1.5, 2.3, 2]]), draw: strips([0.1, 0.3, 0.7, 0.9]) },
    },
    roofs: [
      { at: [0, 18, -9.75, 0], eaves: 6.5, ridge: 9.3, hips: [4.4, 4.4], over: 0.55 },
      { at: [17.95, 22.6, -7.6, -4.2], eaves: 2.6, ridge: 4, hips: [-1, 0] },
    ],
    inner: [[[17.95, -4.2], [17.95, -7.6], 2.6, 6.5]],
    stacks: [
      [4.2, -4.8, 11.4, 5, true],
      [13.8, -4.8, 11.4, 5, true],
    ],
  })
}

/** The boarding house at 69 Grange Road: three storeys around a flat crown. */
export function boarding(k: Kit, site: Feature) {
  house(k, site, {
    eaves: 7.6,
    wall: red,
    cover: brown,
    sill: stone,
    usual: {
      step: 3,
      w: 1.3,
      lights: 2,
      rows: [
        [0.8, 1.6],
        [3.4, 1.4],
        [5.9, 1.2],
      ],
    },
    sides: {
      5: {
        open: [0.1, 0.3, 0.7, 0.9]
          .flatMap((at): Open[] => [
            ['w', at, 0.8, 1.3, 1.6, 2],
            ['w', at, 3.4, 1.3, 1.4, 2],
            ['w', at, 5.9, 1.3, 1.2, 2],
          ])
          .concat([['w', 0.5, 5.9, 1.3, 1.2, 2]]),
      },
      6: {
        open: [
          ['d', 0.5, 0, 1.2, 2.2],
          ['w', 0.2, 0.8, 1.3, 1.6, 2],
          ['w', 0.8, 0.8, 1.3, 1.6, 2],
          ...[0.2, 0.5, 0.8].flatMap((at): Open[] => [
            ['w', at, 3.4, 1.3, 1.4, 2],
            ['w', at, 5.9, 1.3, 1.2, 2],
          ]),
        ],
      },
    },
    roofs: [
      { at: [-11.8, 0, -9, -1], eaves: 7.6, ridge: 10.6, hips: [3.6, 0] },
      { at: [-13.3, 2, 4.9, 11], eaves: 7.6, ridge: 9.9, hips: [2.6, 2.6] },
      { at: [-11.8, -3.5, -5, 8], turn: true, eaves: [7.6, 9.5], ridge: 9.55, off: 0.44, hips: [-1, -1] },
      { at: [-4.4, 2, 0, 8], turn: true, eaves: [9.5, 7.6], ridge: 9.55, off: 0.5, hips: [0, -1] },
    ],
    stacks: [
      [-1.4, 5.2, 12, 3, true],
      [-6.4, -7.4, 11.8, 3],
    ],
  })
}

/** Another outline in the frame of the school: u west and v north of its south-west corner. */
function at(site: Feature, u0: number, u1: number, v0: number, v1: number): Feature {
  const [c, s] = [Math.cos(3.0761), Math.sin(3.0761)]
  const map = (u: number, v: number): Vec2 => [-839.3 + u * c + v * s, -645.7 - u * s + v * c]
  // The first side is made the longest, because house() measures from it.
  const wide = u1 - u0 > v1 - v0,
    gap = 0.01
  return {
    ...site,
    points: wide
      ? [map(u0, v1), map(u1, v1), map(u1 - gap, v0), map(u0, v0)]
      : [map(u1, v1), map(u1, v0), map(u0, v0 + gap), map(u0, v1)],
  }
}

/**
 * Classrooms behind Senior House. The map has one outline here. The survey
 * shows a two-storey block in an L and a low pavilion around a court, and the
 * rest of the outline is garden.
 */
export function classrooms(k: Kit, site: Feature) {
  const high: House = {
    eaves: 6.1,
    wall: range,
    cover: tiles,
    frame: '#e9e7e0',
    usual: {
      step: 2.9,
      w: 2.1,
      lights: 3,
      rows: [
        [0.9, 1.5],
        [3.9, 1.4],
      ],
    },
    roofs: [],
  }
  house(k, at(site, 2, 18, -27.2, -19), { ...high, lids: [[6.1, felt, 0, 1, 2, 3]] })
  house(k, at(site, 13.6, 20, -19, -4), { ...high, eaves: 5.9, lids: [[5.9, felt, 0, 1, 2, 3]] })
  const single: House = { ...high, eaves: 2.7, usual: { step: 2.9, w: 2, lights: 3, rows: [[0.8, 1.4]] } }
  const over = 0.45
  house(k, at(site, 0, 26, -51.5, -45), {
    ...single,
    roofs: [{ at: [0, 26, -6.5, 0], eaves: 2.7, ridge: 3.7, hips: [3, 3], over }],
  })
  house(k, at(site, 2.5, 26, -42.2, -37), {
    ...single,
    roofs: [{ at: [0, 23.5, -5.2, 0], eaves: 2.7, ridge: 3.5, hips: [2.4, 2.4], over }],
  })
  house(k, at(site, 16.5, 26, -45, -42.2), {
    ...single,
    roofs: [{ at: [0, 9.5, -5, 2.2], eaves: 2.7, ridge: 4.3, hips: [3.4, 3.4], over }],
  })
}

/** Low flat building around a glazed court, which is all that the map shows of it. */
export function court(k: Kit, site: Feature) {
  const n: P3[] = [
    [0, 3.5, 0],
    [18, 3.5, 0],
    [18, 3.5, -12],
    [0, 3.5, -12],
  ]
  house(k, at(site, 1.2, 19.2, 6, 18), {
    eaves: 3.5,
    wall: range,
    cover: felt,
    usual: { step: 3, w: 2, lights: 3, rows: [[0.9, 1.6]] },
    roofs: [],
    lids: [[3.5, felt, ...n]],
    extra(k) {
      k.box(9.2, 3.65, -6, 10.6, 0.3, 4.2, '#e4e2da')
      k.box(9.2, 3.85, -6, 10.3, 0.12, 3.9, glass)
    },
  })
}

/** Studio with three glazed hips. */
export function studio(k: Kit, site: Feature) {
  house(k, site, {
    eaves: 3.1,
    wall: range,
    cover: glass,
    trim: '#e4e2da',
    frame: '#e4e2da',
    usual: { step: 3.6, w: 2.4, lights: 3, rows: [[0.8, 1.7]] },
    sides: {
      3: {
        open: [
          ['p', 0.5, 0, 2.8, 2.3, 4],
          ['w', 0.2, 0.8, 2.6, 1.7, 3],
          ['w', 0.8, 0.8, 2.6, 1.7, 3],
        ],
      },
    },
    roofs: [0, 1, 2].map((i) => ({
      at: [i * 7.33 + 0.1, i * 7.33 + 7.23, 0, 9.4] as [number, number, number, number],
      turn: true,
      eaves: 3.1,
      ridge: 4.8,
      hips: [3.2, 3.2] as Vec2,
      over: 0.05,
    })),
  })
}
