import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { beam, studs } from './conduitShell'
import {
  black,
  brown,
  canted,
  opening,
  plate,
  red,
  roughcast,
  roundBay,
  tiles,
  white,
  type House,
} from './ladyMargaretParts'
import { coat } from './homeFinish'

// Large houses north of Madingley Road, from The End House to Larmor Drive.
// Outlines from the map. Eaves, ridges and roof shapes: Environment Agency
// 1 m LiDAR of 11 December 2019. List entries: Elterholm (W. C. Marshall,
// 1888), Marshall House (J. J. Stevenson, about 1885) and The End House
// (M. H. Baillie Scott, 1911), all Grade II. No. 16 is by H. C. Hughes, 1929.
//   https://britishlistedbuildings.co.uk/101422165-elterholm-12-and-12a-madingley-road-cambridge-castle-ward
// Photographs: Commons, "Elterholm (12 Madingley Road, Cambridge)" and
// "Bene't House.jpg". Reference only.
// Estimated: every opening except on the south front of Elterholm and the
// east front of Benet House, and all finishes of the houses without a name.

/** Black posts, rails and one row of windows on a white upper wall. */
const timbered = (k: Kit, w: number, low: number, high: number, gap = 0.5) => {
  const ring: Vec2[] = [
    [-w / 2, low],
    [w / 2, low],
    [w / 2, high],
    [-w / 2, high],
  ]
  studs(k, ring, black, gap)
  for (const y of [low + 0.05, low + (high - low) * 0.42, high - 0.06]) k.box(0, y, 0.035, w, 0.14, 0.06, black)
}
/** White crosses on black, as on the two jettied bays of Elterholm. */
const crosses = (k: Kit, [l, r]: Vec2, [low, high]: Vec2, hole: [Vec2, Vec2]) => {
  const across = Math.round((r - l) / 0.52),
    up = Math.round((high - low) / 0.52)
  plate(
    k,
    [
      [l, low],
      [r, low],
      [r, high],
      [l, high],
    ],
    0.05,
    'board:' + black
  )
  for (let i = 0; i < across; i++)
    for (let j = 0; j < up; j++) {
      const x = l + ((i + 0.5) * (r - l)) / across,
        y = low + ((j + 0.5) * (high - low)) / up
      if (x > hole[0][0] && x < hole[0][1] && y > hole[1][0] && y < hole[1][1]) continue
      const a = 0.21,
        t = 0.075
      // Two crossed bars, wound to face outdoors
      for (const s of [-1, 1]) {
        const [n, m] = [s * t, s * a]
        const ring: [number, number, number][] = [
          [x - a - n, y - m + t, 0.056],
          [x - a + n, y - m - t, 0.056],
          [x + a + n, y + m - t, 0.056],
          [x + a - n, y + m + t, 0.056],
        ]
        for (const i of [1, 2]) k.tri(ring[0], ring[i], ring[i + 1], '#e9e5da')
      }
    }
}
/** Chevrons of black timber in a gable of half width r. */
const chevrons = (k: Kit, r: number, low: number, ridge: number) => {
  const rise = (ridge - low) / r
  k.box(0, (low + ridge) / 2, 0.04, 0.16, ridge - low - 0.2, 0.06, black)
  for (let x = 0.45; x < r - 0.4; x += 0.45)
    for (const s of [-1, 1])
      beam(k, [s * (r - x), low + 0.1, 0.035], [0, low + (r - x) * rise, 0.035], 0.13, 0.05, black)
}
/** A jettied bay with its gable: middle and front of the bay in the frame of the house. */
const jetty = (k: Kit, u: number, v: number, w: number, h: House, ridge: number, lights: number) =>
  k.at(u, 0, v, Math.PI, () => {
    const r = w / 2,
      from = 3.05,
      to = 5.05
    k.box(0, (from + to) / 2, -0.3, w, to - from, 0.6, coat(white).tint)
    k.box(0, from, 0.02, w + 0.1, 0.2, 0.2, black)
    k.box(0, to, 0.04, w + 0.1, 0.2, 0.18, black)
    const wide = 0.55 * lights
    crosses(
      k,
      [-r, r],
      [from + 0.12, to - 0.12],
      [
        [-wide / 2 - 0.2, wide / 2 + 0.2],
        [3.5, 5],
      ]
    )
    k.at(0, 0, 0.05, 0, () => opening(k, 0, 3.72, ['w', 0, 0, wide, 1.15, lights], h))
    k.at(0, 0, 0.12, 0, () => {
      chevrons(k, r, to + 0.1, ridge)
      opening(k, 0, ridge - 1.75, ['w', 0, 0, 0.6, 0.75, 1], h)
    })
    k.rod(0, ridge - 0.3, 0.3, 0, ridge + 0.55, 0.3, 0.06, black, 6)
  })

export const elterholm: House = {
  eaves: 4.9,
  wall: red,
  upper: white,
  split: 3,
  cover: brown,
  trim: black,
  frame: black,
  panes: [2, 4],
  door: '#3a3733',
  usual: { step: 3, w: 1.5, lights: 3, rows: [[0.8, 1.5]] },
  sides: {
    0: { open: [] },
    1: { open: [], draw: (k) => canted(k, 0, elterholm, { w: 3.6, out: 0.42, foot: -0.2, top: 2.85 }) },
    2: { open: [] },
    3: {
      wall: white,
      open: [
        ['w', 0.28, 0.75, 1.5, 1.5, 3],
        ['d', 0.8, 0, 0.9, 2.1],
        ['w', 0.3, 3.6, 1.1, 1.2, 2],
        ['p', 0.8, 3.1, 0.8, 1.8],
      ],
      draw: (k) => {
        // First-floor balcony over the entrance, between the small gable and the east bay
        k.box(0.95, 3.02, 0.75, 1.5, 0.2, 1.5, black)
        k.box(0.95, 3.95, 1.46, 1.5, 0.09, 0.09, black)
        for (let i = 0; i < 8; i++) k.box(0.25 + i * 0.2, 3.5, 1.46, 0.05, 0.85, 0.05, black)
        for (const [x, w] of [
          [-1.68, 0.14],
          [-0.02, 0.14],
        ])
          k.box(x, 4, 0.05, w, 1.9, 0.08, black)
        for (const y of [3.02, 4.9]) k.box(-0.85, y, 0.05, 1.8, 0.16, 0.08, black)
      },
    },
    4: { open: [] },
    5: { open: [['w', 0.5, 0.8, 2.6, 1.6, 4]] },
    6: { open: [] },
    7: {
      high: 3.1,
      wall: white,
      open: [
        ['n', 0.3, 0, 1.4, 2.2],
        ['n', 0.72, 0, 1.4, 2.2],
      ],
    },
    8: { high: 2.6, wall: white, open: [] },
    9: { high: 2.6, wall: white, open: [['n', 0.5, 0, 2, 2.2]] },
    10: { high: 2.6, wall: white },
    11: { high: 2.6, wall: white, open: [] },
    12: { high: 3.1 },
    13: { high: 3.1 },
    14: { high: 2.3 },
    15: { high: 2.3, open: [] },
    16: { high: 2.4 },
    17: { high: 2.4 },
    18: { high: 2.4 },
    19: { high: 2.4 },
    20: { high: 2.4 },
    21: { high: 5.6 },
    22: {
      top: [
        [0, 5.6],
        [0.6, 4.4],
        [1, 3.5],
      ],
    },
    23: { high: 3.6 },
    24: {
      top: [
        [0, 3.45],
        [0.1, 4.45],
        [1, 4.5],
      ],
      open: [
        ['w', 0.3, 0.8, 1.5, 1.5, 3],
        ['w', 0.75, 0.8, 2.2, 1.5, 4],
      ],
      draw: (k, w) => timbered(k, w, 3, 4.4),
    },
    25: { open: [['w', 0.5, 0.8, 2.8, 1.6, 5]], draw: (k, w) => timbered(k, w, 3, 4.9) },
  },
  roofs: [
    { at: [-18.6, 7.3, -0.25, 8.15], eaves: [4.9, 4.5], ridge: 8.5, off: 0.48, hips: [3.6, 0], timber: black },
    { at: [-6.1, 0.15, -1.45, 3.7], eaves: 5, ridge: 8.35, turn: true, hips: [0, -1] },
    { at: [-8.1, -6, -0.35, 2], eaves: 4.9, ridge: 6.4, turn: true, hips: [0, -1], timber: black },
    { at: [-15.35, -9.25, -2.65, 3.7], eaves: 5, ridge: 8.2, turn: true, hips: [0, -1] },
    { at: [-14.5, -8.1, 4, 8.2], eaves: 4.9, ridge: 8.2, turn: true, hips: [-1, 0], timber: black },
    { at: [-23.9, -20.4, -0.5, 5.55], eaves: 2.6, ridge: 3.7, turn: true, hips: [1.6, 1.6], over: 0.2 },
    { at: [-10.3, 7.2, 11.25, 20.4], eaves: 2.4, ridge: 3.9 },
  ],
  lids: [
    // The hip at the east end runs on over the ground floor, and the main slope over the north-west part.
    [0, brown, [-20.8, 2.9, -0.5], [-18.6, 4.65, -0.6], [-18.6, 4.65, 8.5], [-20.8, 2.9, 8.5]],
    [0, brown, [-0.8, 4.3, 8.35], [7.5, 4.3, 8.35], [7.5, 3.4, 9.6], [-0.8, 3.4, 9.6]],
    [2.4, 'felt:#5c5e60', [-8, 2.4, 8.2], [-4.6, 2.4, 8.2], [-4.6, 2.4, 11.2], [-8, 2.4, 11.2]],
  ],
  inner: [
    [[-15.2, -0.24], [-18.6, -0.24], 3.05, 4.9],
    [[-18.6, 8.18], [-8, 8.18], 3.05, 4.6],
    [[-8, 8.2], [-4.6, 8.2], 2.4, 4.6],
    [[-4.6, 8.2], [-4.6, 6.6], 2.4, 4.9],
  ],
  stacks: [
    [-0.7, 4.6, 11, 3],
    [-8.4, 4.2, 10.8, 3],
    [-15.9, 4, 10.6, 3, true],
    [4.6, 6.2, 10.4, 2],
  ],
  extra: (k) => {
    // Upper walls under the falling hip at the east end
    for (const [v, s] of [
      [-0.24, -1],
      [8.18, 1],
    ])
      k.at(-18.6, 0, v, s > 0 ? 0 : Math.PI, () =>
        plate(
          k,
          s > 0
            ? [
                [-1.85, 3.05],
                [0, 3.05],
                [0, 4.8],
              ]
            : [
                [0, 3.05],
                [1.85, 3.05],
                [0, 4.8],
              ],
          0,
          white
        )
      )
    jetty(k, -2.98, -1.45, 6.15, elterholm, 8.35, 4)
    jetty(k, -12.3, -2.65, 6.1, elterholm, 8.2, 3)
  },
}

const casement: House['usual'] = {
  step: 3.1,
  w: 1.9,
  lights: 4,
  rows: [
    [0.95, 1.2],
    [3.1, 1.05],
  ],
}
export const endHouse: House = {
  eaves: 4.5,
  wall: red,
  cover: tiles,
  frame: '#8b8275',
  trim: '#7a7166',
  panes: [1, 3],
  sill: red,
  door: '#5b4632',
  usual: casement,
  sides: {
    0: {
      open: [
        ['w', 0.5, 0.95, 2.4, 1.3, 5],
        ['w', 0.5, 3.1, 1.9, 1.1, 4],
      ],
    },

    5: {
      top: [
        [0, 4.25],
        [1, 3.15],
      ],
      open: [['w', 0.5, 0.9, 2.2, 1.3, 4]],
    },
    6: { high: 3.15, open: [['p', 0.5, 0, 1.6, 2.1, 2]] },
    7: {
      top: [
        [0, 3.1],
        [1, 4.25],
      ],
    },
    3: {
      open: [
        ['d', 0.25, 0, 1, 2.05],
        ['w', 0.7, 0.95, 1.9, 1.2, 4],
        ['w', 0.3, 3.1, 1.4, 1.05, 3],
        ['w', 0.75, 3.1, 1.4, 1.05, 3],
      ],
    },
    10: { high: 4.4, open: [] },
    11: { high: 4.4, open: [] },
    12: { high: 4.4, open: [] },
  },
  roofs: [
    {
      at: [-11.6, -4.4, -17.8, 0],
      eaves: 4.5,
      ridge: 7.9,
      turn: true,
      lights: [[['w', 0.5, 5.2, 1.4, 1, 3]], [['w', 0.5, 5.2, 1.4, 1, 3]]],
    },
    {
      at: [-8, 0.1, -5.1, 0],
      eaves: 4.7,
      ridge: 7.6,
      hips: [-1, 0],
      lights: [[], [['w', 0.5, 5.2, 1.3, 0.95, 3]]],
    },
    { at: [-8, 4.95, -17.75, -11.8], eaves: 4.5, ridge: 7.1, hips: [-1, 0] },
  ],
  lids: [
    [0, tiles, [-1.3, 4.3, -17.7], [5.3, 4.3, -17.7], [5.6, 3.2, -21], [-0.9, 3.2, -21.7]],
    [0, tiles, [-11.6, 5, -11.2], [-11.6, 5, -7.1], [-12.9, 4.3, -7.1], [-12.9, 4.3, -11.2]],
  ],
  stacks: [
    [-12.1, -9.2, 9.8, 3, true],
    [-1.9, -2.5, 9.6, 3],
    [1.6, -14.7, 9.2, 2],
  ],
}

export const marshall: House = {
  eaves: 6.5,
  wall: red,
  cover: tiles,
  panes: [2, 4],
  band: red,
  split: 3.3,
  sill: 'stone:#d5cbb9',
  door: '#31473d',
  usual: {
    step: 2.7,
    w: 1.1,
    lights: 1,
    rows: [
      [0.85, 1.75],
      [3.95, 1.65],
    ],
  },
  sides: {
    0: { high: 3.6 },
    1: {
      high: 3.6,
      open: [
        ['w', 0.25, 0.7, 1.4, 1.9, 2],
        ['p', 0.72, 0, 1.6, 2.5, 2],
      ],
    },
    2: { high: 3.6 },
    5: { high: 8, open: [] },
    6: { high: 8, open: [] },
    7: { high: 8, open: [] },
    9: { open: [['d', 0.5, 0, 1, 2.15]] },
    10: { high: 3.8 },
    11: { high: 3.8 },
    12: { high: 3.8 },
  },
  roofs: [
    {
      at: [-7.4, 0, -7.2, 2.4],
      eaves: 6.5,
      ridge: 10.1,
      turn: true,
      lights: [
        [
          ['w', 0.28, 7.1, 1, 1.3, 1],
          ['w', 0.72, 7.1, 1, 1.3, 1],
        ],
        [['w', 0.5, 7.2, 1.2, 1.3, 2]],
      ],
    },
    { at: [-11.5, -6, -3.6, 2.4], eaves: 3.8, ridge: 6.3, hips: [1.4, -1] },
  ],
  dormers: [
    { roof: 0, side: 1, at: 3, w: 1.4, h: 1.2, hat: [0.6, 0] },
    { roof: 0, side: 1, at: 6.6, w: 1.4, h: 1.2, hat: [0.6, 0] },
    { roof: 0, side: -1, at: 6.6, w: 1.4, h: 1.2, hat: [0.6, 0] },
  ],
  lids: [
    [3.6, 'zinc:#6d7276', 0, 1, 2, 3],
    [8, red, 5, 6, 7, 8],
  ],
  inner: [
    [
      [-7.4, 2.42],
      [0.1, 2.42],
      3.8,
      6.5,
      [
        ['w', 0.25, 3.95, 1.1, 1.65, 1],
        ['w', 0.75, 3.95, 1.1, 1.65, 1],
      ],
    ],
    [[-7.4, -3.6], [-7.4, 2.4], 3.8, 6.5],
    [
      [0.02, 0],
      [0.02, -5.1],
      3.6,
      6.5,
      [
        ['w', 0.27, 4, 1.1, 1.65, 1],
        ['w', 0.73, 4, 1.1, 1.65, 1],
      ],
    ],
  ],
  stacks: [
    [-2.75, -7.6, 12.2, 3],
    [-3.7, 1.6, 12, 4, true],
  ],
}

export const benet: House = {
  eaves: 5.7,
  wall: red,
  upper: roughcast,
  split: 3.1,
  cover: 'plain:#9a5a3c',
  trim: '#dcd8cd',
  door: '#46505a',
  panes: [1, 2],
  usual: {
    step: 3.3,
    w: 1.6,
    lights: 2,
    rows: [
      [0.95, 1.4],
      [3.75, 1.35],
    ],
  },
  sides: {
    6: { high: 3.5, open: [] },
    7: { high: 3.5, open: [['w', 0.5, 0.9, 2.6, 1.6, 4]] },
    8: { high: 3.5, open: [] },
    10: {
      open: [
        ['w', 0.2, 0.95, 1.7, 1.5, 3],
        ['w', 0.42, 0.95, 1.7, 1.5, 3],
        ['p', 0.71, 0, 1.15, 2.2, 2],
        ['w', 0.86, 1.4, 0.55, 0.95, 1],
        ['w', 0.2, 3.75, 1.5, 1.35, 2],
        ['w', 0.42, 3.75, 1.5, 1.35, 2],
        ['w', 0.64, 3.75, 0.6, 1.3, 1],
        ['w', 0.86, 3.75, 1.4, 1.35, 2],
      ],
      draw: (k, w) => {
        // White surround of the entrance with its flat hood
        const x = 0.21 * w
        for (const s of [-1, 1]) k.box(x + s * 0.95, 1.4, 0.1, 0.5, 2.9, 0.2, '#e4e0d6')
        k.box(x, 2.62, 0.08, 1.5, 0.5, 0.16, '#e4e0d6')
        k.box(x, 2.94, 0.5, 2.7, 0.14, 1, '#5a5d5f')
      },
    },
    11: { open: [] },
    12: {
      high: 3.4,
      open: [['w', 0.47, 1.1, 1.5, 0.9, 3]],
      draw: (k, w) => k.box(0, 3.42, 0, w + 0.2, 0.12, 0.36, coat(red).tint),
    },
    13: { high: 3.4, open: [], draw: (k, w) => k.box(0, 3.42, 0, w + 0.2, 0.12, 0.36, coat(red).tint) },
    14: { open: [['w', 0.5, 3.75, 0.8, 1.35, 1]] },
    16: {
      open: [
        ['w', 0.5, 0.95, 1.6, 1.4, 2],
        ['w', 0.5, 3.75, 1.7, 1.35, 3],
      ],
    },
  },
  roofs: [
    { at: [-12.35, 1.1, 0.4, 12.4], eaves: 5.7, ridge: 11.1, hips: [5.7, 5.9], over: 0.5 },
    { at: [0, 10.7, -6.1, 4.9], eaves: 5.7, ridge: 9.2, hips: [3.6, 4.6], over: 0.5 },
    { at: [1, 6.45, 0, 7.3], eaves: 5.7, ridge: 8.4, turn: true, hips: [-1, 3], over: 0.5 },
  ],
  dormers: [
    { roof: 0, side: 1, at: 4.4, w: 2.1, h: 1.2, wall: 'zinc:#5c6166' },
    { roof: 0, side: 1, at: 8.8, w: 2.1, h: 1.2, wall: 'zinc:#5c6166' },
    { roof: 1, side: 1, at: 7.2, w: 1.5, h: 1, wall: 'zinc:#5c6166' },
  ],
  lids: [
    [3.3, 'felt:#5c5e60', [1.1, 3.3, 7.3], [5, 3.3, 7.3], [5, 3.3, 10.5], [1.1, 3.3, 10.5]],
    [3.5, 'felt:#5c5e60', 6, 7, 8, 9],
  ],
  inner: [
    [[-12.35, 6.9], [-12.35, 11.5], 3.5, 5.7, [['w', 0.5, 3.95, 1.5, 1.3, 2]]],
    [[1.1, 10.5], [1.1, 7.3], 3.3, 5.7],
    [[1.1, 7.32], [5, 7.32], 3.3, 5.7, [['w', 0.55, 3.9, 1.6, 1.25, 2]]],
  ],
  stacks: [
    [1.6, 4.8, 13.2, 4],
    [-9.6, 3.6, 12.4, 3, true],
    [8.4, -1, 11, 2],
  ],
}

const villa: House['usual'] = {
  step: 3.4,
  w: 1.5,
  lights: 2,
  rows: [
    [0.85, 1.5],
    [3.6, 1.35],
  ],
}
/** House east of Elterholm, with a long south range and a wing towards the drive. */
export const eight: House = {
  eaves: 5.4,
  wall: red,
  cover: brown,
  sill: 'stone:#d5cbb9',
  usual: villa,
  sides: {
    1: { high: 3.6 },
    2: { high: 3.6, open: [['p', 0.5, 0, 3.6, 2.3, 4]] },
    3: { high: 3.6 },
    4: {
      high: 3.6,
      open: [
        ['p', 0.3, 0, 2.4, 2.3, 3],
        ['w', 0.75, 0.9, 1.4, 1.3, 2],
      ],
    },
    5: { high: 3.9 },
    6: { high: 3.9 },
    7: { high: 3 },
    11: {
      open: [
        ['w', 0.1, 0.85, 1.5, 1.5, 2],
        ['w', 0.27, 0.85, 1.5, 1.5, 2],
        ['d', 0.43, 0, 1, 2.1],
        ['w', 0.6, 0.85, 1.9, 1.5, 3],
        ['w', 0.8, 0.85, 1.9, 1.5, 3],
        ['w', 0.1, 3.6, 1.5, 1.35, 2],
        ['w', 0.27, 3.6, 1.5, 1.35, 2],
        ['w', 0.43, 3.6, 0.9, 1.35, 1],
        ['w', 0.6, 3.6, 1.5, 1.35, 2],
        ['w', 0.8, 3.6, 1.5, 1.35, 2],
      ],
    },
  },
  roofs: [
    { at: [-22.6, 0, -0.3, 6.6], eaves: 5.4, ridge: 8.4, lights: [[], [['w', 0.5, 6, 1, 1, 2]]] },
    { at: [-7.7, -2.45, -5.4, 2], eaves: 5.2, ridge: 7.8, turn: true, hips: [0, -1] },
    { at: [-7.7, -2.7, -11.1, -5.4], eaves: 3.9, ridge: 6.2, turn: true, hips: [0, 0] },
    { at: [-16.9, -12.3, -5.35, 2], eaves: 5.4, ridge: 7.3, turn: true, hips: [0, -1] },
  ],
  lids: [
    [3.6, 'felt:#5c5e60', 2, 3, 4, 5],
    [0, brown, [-12.3, 2.9, -5.5], [-7.6, 2.9, -5.5], [-7.6, 4.9, -0.3], [-12.3, 4.9, -0.3]],
  ],
  inner: [
    [[-12.3, -5.33], [-16.9, -5.33], 3, 5.4, [['w', 0.5, 3.7, 1.5, 1.3, 2]]],
    [[-2.45, 0], [-2.45, -5.4], 3.6, 5.2, [['w', 0.5, 3.75, 1.4, 1.2, 2]]],
    [[-12.3, -0.3], [-12.3, -5.3], 3, 5.4],
  ],
  stacks: [
    [-9, 3.2, 10.2, 3, true],
    [-19.6, 3.2, 10, 2, true],
  ],
}

/** No. 16, white under a low tiled roof with projecting dormers. */
export const sixteen: House = {
  eaves: 5.2,
  wall: white,
  cover: 'plain:#7c4b3a',
  trim: '#e2ded2',
  usual: {
    step: 3.6,
    w: 1.9,
    lights: 3,
    rows: [
      [0.85, 1.4],
      [3.55, 1.2],
    ],
  },
  sides: {
    3: { open: [] },
    8: { high: 3.7 },
    9: { high: 2.6, open: [['g', 0.5, 0, 2.6, 2.1]] },
    10: { high: 2.6 },
    11: { high: 2.6 },
    12: { high: 2.6 },
  },
  roofs: [
    { at: [-14.6, 0.1, -7, 5], eaves: 5.2, ridge: 9.7, hips: [3.6, 3.2], over: 0.55 },
    { at: [-3, 2.7, -7.5, 0], eaves: 5.2, ridge: 8.2, hips: [-1, 3], over: 0.4 },
    { at: [-10.2, 1.8, -17.9, 0], eaves: 5.2, ridge: 9.4, turn: true, hips: [2.6, -1], over: 0.55 },
    { at: [-20, -13, -6.8, -4.5], eaves: 3.8, ridge: 5.5, hips: [0, -1] },
    { at: [-25, -18.7, -13.4, -4.5], eaves: 2.6, ridge: 4.7, turn: true, hips: [1.8, 1.8] },
  ],
  dormers: [
    { roof: 2, side: 1, at: 5, w: 1.9, h: 1, hat: [0.7, 0.9] },
    { roof: 2, side: 1, at: 9, w: 1.9, h: 1, hat: [0.7, 0.9] },
    { roof: 2, side: -1, at: 6, w: 1.9, h: 1, hat: [0.7, 0.9] },
    { roof: 0, side: 1, at: 5.4, w: 1.9, h: 1, hat: [0.7, 0.9] },
    { roof: 0, side: 1, at: 11, w: 1.9, h: 1, hat: [0.7, 0.9] },
  ],
  inner: [[[-18.7, -4.48], [-14.6, -4.48], 2.6, 3.8]],
  stacks: [
    [-4, -4.6, 11.3, 4],
    [-12.4, -1, 10.6, 2, true],
  ],
}

/** Willow House, a late house in the manner of the 1930s with two round bays. */
export const willow: House = {
  eaves: 6.1,
  wall: red,
  upper: white,
  split: 3,
  cover: tiles,
  usual: {
    step: 3.5,
    w: 1.9,
    lights: 3,
    rows: [
      [0.85, 1.4],
      [3.8, 1.3],
    ],
  },
  sides: {
    ...roundBay([0, 1, 2, 3, 4, 8, 9, 10, 11, 12, 13], [0.85, 1.5], [3.8, 1.35]),
    14: {
      open: [
        ['w', 0.2, 0.85, 1.9, 1.4, 3],
        ['d', 0.52, 0, 1, 2.1],
        ['w', 0.8, 0.85, 1.9, 1.4, 3],
        ['w', 0.2, 3.8, 1.9, 1.3, 3],
        ['w', 0.52, 3.8, 1, 1.3, 1],
        ['w', 0.8, 3.8, 1.9, 1.3, 3],
      ],
    },
    15: { high: 2.6 },
    16: { high: 2.6, open: [['g', 0.5, 0, 4.4, 2.1]] },
    17: {
      high: 2.6,
      open: [
        ['w', 0.12, 0.85, 1.9, 1.3, 3],
        ['w', 0.4, 0.85, 1.9, 1.3, 3],
        ['p', 0.62, 0, 2.6, 2.2, 4],
        ['w', 0.86, 0.85, 1.9, 1.3, 3],
      ],
    },
    18: {
      top: [
        [0, 2.6],
        [0.27, 4.1],
        [1, 4.1],
      ],
    },
  },
  roofs: [
    { at: [-10.9, -0.2, -5.2, 7.4], eaves: 6.1, ridge: 8.9, turn: true, hips: [3, 3.6], over: 0.5 },
    { at: [-10.9, -3, -11.9, 0], eaves: 6.1, ridge: 8.7, turn: true, hips: [2.6, -1], over: 0.5 },
    { at: [-25.4, -10.8, 4.3, 10.1], eaves: 2.6, ridge: 4.2, hips: [1.8, -1] },
  ],
  caps: [
    [[-10.4, 7.6, -11.3], 6.1, 8, 9, 10, 11, 12, 13, 14],
    [[0.2, 7.6, -2.6], 6.1, 0, 1, 2, 3, 4, 5],
  ],
  lids: [[0, tiles, [-11, 2.48, 10.45], [0.6, 2.48, 10.45], [0.3, 4.2, 7.4], [-11, 4.2, 7.4]]],
  inner: [
    [[-10.85, 3.8], [-10.85, 7.4], 2.6, 6.1],
    [[0.2, 7.4], [0, 0], 4.1, 6.1, [['w', 0.5, 4.3, 1.9, 1.2, 3]]],
    [
      [-10.9, 7.4],
      [-0.2, 7.4],
      3,
      6.1,
      [
        ['w', 0.3, 4.4, 1.6, 1.1, 3],
        ['w', 0.7, 4.4, 1.6, 1.1, 3],
      ],
    ],
  ],
  stacks: [[-8.8, 1, 10.6, 3, true]],
}

/** Long house of the 1990s behind Larmor Drive. */
export const larmor: House = {
  eaves: 6.5,
  wall: 'brick:#9a6a54',
  cover: brown,
  sill: red,
  usual: {
    step: 3.7,
    w: 1.5,
    lights: 2,
    rows: [
      [0.85, 1.4],
      [4, 1.25],
    ],
  },
  sides: {
    0: { high: 5.7 },
    1: {
      open: [
        ['w', 0.1, 0.85, 1.9, 1.4, 3],
        ['w', 0.28, 0.85, 1.9, 1.4, 3],
        ['d', 0.44, 0, 1, 2.1],
        ['p', 0.62, 0, 2.6, 2.2, 4],
        ['w', 0.86, 0.85, 1.9, 1.4, 3],
        ['w', 0.1, 4, 1.5, 1.25, 2],
        ['w', 0.28, 4, 1.5, 1.25, 2],
        ['w', 0.44, 4, 0.8, 1.25, 1],
        ['w', 0.62, 4, 1.5, 1.25, 2],
        ['w', 0.86, 4, 1.5, 1.25, 2],
      ],
    },
    4: { high: 5.4 },
    5: { high: 5.4 },
    6: { high: 5.4 },
    7: {
      top: [
        [0, 5.7],
        [1, 3.4],
      ],
    },
    8: { high: 3.4 },
    9: {
      top: [
        [0, 3.4],
        [0.82, 5.75],
        [1, 5.75],
      ],
    },
  },
  roofs: [
    { at: [-0.6, 24.1, -9.9, -2.1], eaves: 6.5, ridge: 9.1 },
    { at: [-0.6, 7.3, -11.65, -6], eaves: 5.4, ridge: 8, turn: true, hips: [0, -1] },
  ],
  lids: [[0, brown, [-3.7, 3.2, -7.5], [-0.6, 5.8, -7.5], [-0.6, 5.8, 0.2], [-3.7, 3.2, 0.2]]],
  inner: [[[-0.6, -9.9], [-0.6, -2.1], 3.4, 6.5]],
  stacks: [[12, -6, 10.8, 2, true]],
}
/** Garden building beside Fuller Way under one slope. */
export const studio: House = {
  eaves: 3.8,
  wall: 'plank:#6d5b47',
  cover: 'zinc:#5f666b',
  frame: '#33363a',
  usual: { step: 3, w: 1.6, lights: 2, rows: [[0.8, 1.6]] },
  sides: {
    0: { high: 6.4 },
    1: { high: 6.5 },
    2: {
      top: [
        [0, 6.5],
        [1, 3.7],
      ],
      open: [
        ['p', 0.4, 0, 3.6, 2.2, 4],
        ['w', 0.8, 0.8, 1.4, 1.5, 2],
      ],
    },
    3: { high: 3.65 },
    4: {
      top: [
        [0, 3.6],
        [1, 3.05],
      ],
    },
    5: { high: 3 },
    6: {
      top: [
        [0, 2.9],
        [1, 3.4],
      ],
    },
    7: { high: 3.4 },
    8: {
      top: [
        [0, 3.4],
        [1, 5.95],
      ],
      open: [],
    },
    9: {
      top: [
        [0, 5.95],
        [1, 6.4],
      ],
      open: [['p', 0.5, 0, 2.6, 2.2, 3]],
    },
  },
  roofs: [],
  lids: [
    [
      0,
      'zinc:#5f666b',
      [-0.9, 6.75, 5.2],
      [-0.8, 6.72, 1.7],
      [1.1, 6.13, -4.2],
      [10, 3.38, -1.6],
      [11.6, 2.88, 0.9],
      [11, 3.07, 4],
      [8.9, 3.72, 5.2],
    ],
  ],
}
