import type { Kit } from '../kit'
import { archRing } from './storeysWayParts'
import { brown, plate, red, roundBay, tiles, white, type House, type Open } from './ladyMargaretParts'

// Large houses south of Madingley Road and at the north end of Grange Road.
// Outlines from the map. Eaves, ridges and roof shapes: Environment Agency
// 1 m LiDAR of 11 December 2019. Dates and styles: West Cambridge Conservation
// Area Appraisal, 2011, and the Madingley Road study, 2009, both by Cambridge
// City Council. They describe No. 15 (1906) as vernacular, with an entrance
// between two gables and a heavy half-round stone porch.
// Estimated: every opening and finish except at No. 3. No photograph of the other
// walls was found. The hedges hide most of them.
const row: House['usual'] = {
  step: 3.2,
  w: 1.35,
  lights: 2,
  rows: [
    [0.85, 1.75],
    [4, 1.6],
  ],
}
const stone = 'stone:#d5cbb9'

/** The larger of two villas of about 1900 that face the road over their drives. */
export const seven: House = {
  eaves: 6.8,
  wall: red,
  cover: brown,
  band: stone,
  split: 3.5,
  sill: stone,
  door: '#29463b',
  usual: row,
  sides: {
    0: { high: 3.3 },
    1: {
      high: 3.3,
      open: [
        ['w', 0.25, 0.7, 1.8, 1.9, 3],
        ['p', 0.68, 0, 2.2, 2.5, 3],
      ],
    },
    2: { high: 3.3 },
    6: { high: 2.8 },
    7: { high: 2.8, open: [] },
    8: { high: 2.8, open: [] },
    9: { high: 2.8, open: [['d', 0.5, 0, 1.1, 2.2]] },
    10: { high: 2.8 },
  },
  roofs: [{ at: [-11.45, 7.5, -10.55, 0], eaves: 6.8, ridge: 11.1, hips: [4.6, 4.6], over: 0.5 }],
  dormers: [
    { roof: 0, side: -1, at: 6.8, w: 1.5, h: 1.2, hat: [0.6, 0] },
    { roof: 0, side: -1, at: 12.2, w: 1.5, h: 1.2, hat: [0.6, 0] },
    { roof: 0, side: 1, at: 9.5, w: 1.9, h: 1.2, hat: [0.6, 0] },
  ],
  lids: [
    [3.3, 'zinc:#6d7276', 0, 1, 2, 3],
    [2.8, 'zinc:#6d7276', [2.5, 2.8, -10.4], [2.5, 2.8, -13.2], [-3.6, 2.8, -13.2], [-3.5, 2.8, -10.4]],
    [2.8, 'zinc:#6d7276', [0.1, 2.8, -13.1], 8, 9, 10, [-3.6, 2.8, -13.1]],
  ],
  inner: [
    [
      [-0.1, 0.02],
      [6.65, 0.02],
      3.3,
      6.8,
      [
        ['w', 0.28, 4, 1.35, 1.6, 2],
        ['w', 0.74, 4, 1.35, 1.6, 2],
      ],
    ],
    [
      [2.5, -10.55],
      [-3.5, -10.7],
      2.8,
      6.8,
      [
        ['w', 0.3, 4, 1.2, 1.6, 2],
        ['w', 0.7, 4, 1.2, 1.6, 2],
      ],
    ],
  ],
  stacks: [
    [-6.6, -5.3, 13, 4, true],
    [3, -4.2, 13, 4, true],
  ],
}
export const nine: House = {
  eaves: 6.4,
  wall: red,
  upper: 'tile:#8d4f3b',
  split: 3.5,
  cover: brown,
  sill: stone,
  door: '#6a2f2a',
  usual: row,
  sides: {
    ...roundBay([14, 15, 16, 17, 0], [0.85, 1.7], [4, 1.5]),
    4: { high: 4.5 },
    5: {
      top: [
        [0, 4.5],
        [0.836, 4.5],
        [1, 3.1],
      ],
    },
    6: { high: 3.1, open: [['w', 0.5, 1, 1.4, 1.2, 2]] },
    7: {
      top: [
        [0, 3.1],
        [1, 4.5],
      ],
      open: [],
    },
    8: { high: 4.5, open: [] },
    12: {
      open: [
        ['w', 0.22, 0.85, 1.9, 1.75, 3],
        ['d', 0.72, 0, 1.1, 2.2],
        ['w', 0.22, 4, 1.7, 1.5, 3],
        ['w', 0.72, 4, 1.2, 1.5, 2],
      ],
    },
  },
  roofs: [
    { at: [1.6, 13.4, -5.95, 5.7], eaves: 6.4, ridge: 10.4, hips: [5.4, 5.4], over: 0.5 },
    {
      at: [9.4, 13.6, -6.75, 0],
      eaves: 6.4,
      ridge: 8.4,
      turn: true,
      hips: [0, -1],
      timber: '#4a4038',
      gable: white,
    },
    { at: [12, 19.85, -4.6, 4.6], eaves: 4.5, ridge: 7.5, hips: [-1, 2.6], over: 0.4 },
  ],
  caps: [[[4.2, 8.2, 1.2], 6.4, 14, 15, 16, 17, 0, 1, 2]],
  lids: [[0, brown, [20, 3, -6.6], [15.7, 3, -6.5], [15.7, 4.5, -4.6], [20, 4.5, -4.6]]],
  stacks: [
    [7.6, 1, 12.2, 4],
    [14, 0, 9.4, 2, true],
  ],
}

const arch = (k: Kit) => {
  // Half-round porch of heavy stone
  k.box(-1.35, 1.1, 0.35, 0.6, 2.4, 0.7, stone)
  k.box(1.35, 1.1, 0.35, 0.6, 2.4, 0.7, stone)
  archRing(k, { at: 0, w: 2.1, spring: 1.75 }, 0, 0.6, 0.7, stone)
}
export const fifteen: House = {
  eaves: 6.6,
  wall: red,
  upper: white,
  split: 3.2,
  cover: brown,
  trim: '#ddd8cb',
  door: '#4b3a2b',
  panes: [2, 3],
  usual: {
    step: 3.3,
    w: 1.9,
    lights: 3,
    rows: [
      [0.85, 1.5],
      [3.9, 1.3],
    ],
  },
  sides: {
    5: { high: 6 },
    6: { high: 6 },
    7: {
      high: 4.6,
      open: [
        ['w', 0.17, 0.85, 2.4, 1.6, 4],
        ['d', 0.5, 0, 1.3, 2.3],
        ['w', 0.8, 0.85, 1.9, 1.5, 3],
        ['w', 0.8, 3.35, 1.7, 1, 3],
      ],
      draw: arch,
    },
    1: { high: 6.2 },
    8: { high: 4.6 },
    9: { high: 4.6 },
  },
  roofs: [
    { at: [-14.45, 0.1, -5.7, 5.8], eaves: 6.5, ridge: 10.7, hips: [3.6, 3.6], over: 0.45 },
    {
      at: [-9.65, -4.9, 2, 7.8],
      eaves: 6,
      ridge: 8.7,
      turn: true,
      hips: [-1, 0],
      lights: [[], [['w', 0.5, 6.6, 0.9, 0.9, 2]]],
    },
    { at: [-7, 3.95, 0, 7.8], eaves: 4.6, ridge: 8.3, hips: [-1, 2.4], over: 0.45 },
    { at: [-0.6, 3.95, 3, 7.8], eaves: 4.6, ridge: 7, turn: true, hips: [-1, 0] },
  ],
  inner: [
    [[-9.65, 7.83], [-4.9, 7.83], 3.2, 6, [['w', 0.5, 3.9, 2.3, 1.35, 4]]],
    [[-4.9, 7.83], [-4.9, 3.5], 4.2, 6],
  ],
  stacks: [
    [-4, 0.4, 12.6, 4, true],
    [-11.4, 0.4, 12.4, 3, true],
  ],
}

/** Two storeys under one shallow gable, with flat and single-pitch wings of the later 20th century. */
export const shallow: House = {
  eaves: 5.1,
  wall: 'gault:#b9a581',
  upper: 'plank:#8d7a62',
  split: 2.75,
  cover: 'concrete:#5d5048',
  trim: '#e6e3da',
  usual: {
    step: 3.4,
    w: 2.2,
    lights: 3,
    rows: [
      [0.8, 1.45],
      [3.3, 1.3],
    ],
  },
  sides: {
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 18, 19, 0].map((i) => [i, { high: 3.4 }])),
    1: { high: 3.4, open: [['d', 0.5, 0, 1, 2.1]] },
    4: { high: 3.4, open: [['p', 0.5, 0, 3, 2.2, 3]] },
    9: { high: 2.4, open: [['p', 0.5, 0, 2.2, 2.1, 3]] },
    10: { high: 2.4 },
    11: {
      top: [
        [0, 2.4],
        [1, 5],
      ],
      open: [],
    },
    12: { high: 5 },
    13: {
      top: [
        [0, 5],
        [1, 2.45],
      ],
      open: [],
    },
    14: { high: 2.4, open: [['p', 0.5, 0, 3.4, 2.1, 4]] },
    15: { high: 2.4, open: [['p', 0.5, 0, 2.2, 2.1, 3]] },
    17: {
      high: 3.4,
      open: [
        ['g', 0.86, 0, 2.6, 2.1],
        ['w', 0.64, 0.8, 1.6, 1.4, 2],
        ['w', 0.3, 0.8, 2.4, 1.45, 3],
      ],
    },
  },
  roofs: [{ at: [-12.65, -3.4, -8.45, 5.7], eaves: 5.1, ridge: 7.2, turn: true, over: 0.6 }],
  lids: [
    [0, 'felt:#5c5e60', [-21.5, 5.1, -12.6], [-15.4, 2.4, -12.5], [-15.4, 2.4, 5.8], [-21.5, 5.1, 5.8]],
    [2.4, 'felt:#5c5e60', 9, 10, 15, 16],
    [3.4, 'felt:#5c5e60', [-3.5, 3.4, 3.4], [7.1, 3.4, 3.4], [7.1, 3.4, 5.7], [-3.5, 3.4, 5.7]],
    [3.4, 'felt:#5c5e60', 0, [0, 3.4, 3.4], [7.1, 3.4, 3.4], 19],
    [3.4, 'felt:#5c5e60', 3, 4, 5, 6],
  ],
  inner: [
    [
      [-12.65, 5.72],
      [-3.4, 5.72],
      3.4,
      5.1,
      [
        ['w', 0.28, 3.6, 2.2, 1.2, 3],
        ['w', 0.72, 3.6, 2.2, 1.2, 3],
      ],
    ],
    [
      [-3.4, 5.7],
      [-3.4, -8.4],
      3.4,
      5.1,
      [
        ['w', 0.75, 3.7, 1.6, 1.1, 2],
        ['w', 0.3, 3.7, 1.6, 1.1, 2],
      ],
    ],
  ],
  stacks: [[-9.6, 1.4, 8.6, 1, true]],
}

/** Single-storey house round a small court open to the sky. */
export const court: House = {
  eaves: 2.9,
  wall: 'gault:#b9a581',
  cover: 'concrete:#5d5048',
  trim: '#3e3a36',
  frame: '#4a4540',
  usual: { step: 3.6, w: 2.2, lights: 3, rows: [[0.7, 1.6]] },
  sides: {
    6: { high: 2.3 },
    7: { high: 2.3 },
    8: { high: 2.4 },
    9: { high: 2.4 },
    1: {
      open: [
        ['w', 0.12, 0.7, 1.8, 1.6, 2],
        ['d', 0.3, 0, 1, 2.1],
        ['p', 0.55, 0, 3.4, 2.2, 4],
        ['w', 0.85, 0.7, 2.2, 1.6, 3],
      ],
    },
    10: { high: 2.2, open: [['n', 0.5, 0, 1.1, 2]] },
    11: { high: 2.2, open: [] },
  },
  roofs: [
    { at: [-9.5, 4.15, -5.6, 0.4], eaves: 2.9, ridge: 4.4, hips: [-1, 0], over: 0.5 },
    { at: [-9.5, 4.15, -14.05, -8.6], eaves: 2.9, ridge: 4.3, hips: [-1, 0], over: 0.5 },
    { at: [-9.45, -4.05, -18.4, 0.4], eaves: 2.9, ridge: 4.2, turn: true, over: 0.5 },
    { at: [-14.7, -9.4, 0.6, 9.6], eaves: 2.4, ridge: 3.6, turn: true, over: 0.4 },
    { at: [-12, -9.4, -5.2, 0.6], eaves: 2.3, ridge: 3.2, turn: true, over: 0.3, hips: [0, -1] },
  ],
  lids: [
    [2.6, 'felt:#5c5e60', [-4.1, 2.6, -8.6], [4.1, 2.6, -8.6], [4.1, 2.6, -5.6], [-4.1, 2.6, -5.6]],
    // Coping of the court walls
    [0, stone, [-0.36, 2.2, 0.4], [0.06, 2.2, 0.4], [0.06, 2.2, 9.64], [-0.36, 2.2, 9.64]],
    [0, stone, [-9.4, 2.2, 9.44], [-0.36, 2.2, 9.44], [-0.36, 2.2, 9.64], [-9.4, 2.2, 9.64]],
  ],
  inner: [
    [[-0.3, 9.5], [-9.4, 9.5], 0, 2.2],
    [[-0.3, 0.4], [-0.3, 9.5], 0, 2.2],
    [[-9.4, 9.6], [-9.4, 0.6], 0, 2.4, [['p', 0.5, 0.05, 3, 2.1, 4]]],
    [
      [-9.4, 0.42],
      [-0.3, 0.42],
      0,
      2.9,
      [
        ['p', 0.35, 0.05, 3.4, 2.2, 4],
        ['w', 0.8, 0.7, 1.6, 1.5, 2],
      ],
    ],
  ],
  stacks: [[-1.6, -2.6, 5.6, 1, true]],
}

export const square: House = {
  eaves: 6.4,
  wall: red,
  cover: tiles,
  band: red,
  split: 3.3,
  sill: stone,
  door: '#26384a',
  panes: [2, 4],
  usual: {
    step: 3,
    w: 1.2,
    lights: 1,
    rows: [
      [0.85, 1.75],
      [3.95, 1.55],
    ],
  },
  sides: {
    3: { high: 6.3 },
    4: { high: 6.3, open: [] },
    0: {
      open: [
        ['w', 0.5, 3.95, 1.2, 1.55, 1],
        ['w', 0.5, 0.85, 1.2, 1.75, 1],
      ],
    },
    2: {
      open: [
        ['w', 0.12, 0.85, 1.2, 1.75, 1],
        ['w', 0.33, 0.85, 1.2, 1.75, 1],
        ['d', 0.54, 0, 1.1, 2.2],
        ['w', 0.75, 0.85, 1.2, 1.75, 1],
        ['w', 0.92, 0.85, 1.2, 1.75, 1],
        ['w', 0.12, 3.95, 1.2, 1.55, 1],
        ['w', 0.33, 3.95, 1.2, 1.55, 1],
        ['w', 0.54, 3.95, 1.2, 1.55, 1],
        ['w', 0.75, 3.95, 1.2, 1.55, 1],
        ['w', 0.92, 3.95, 1.2, 1.55, 1],
      ],
    },
  },
  roofs: [
    { at: [-2.65, 14, -7.9, 0], eaves: 6.4, ridge: 10, hips: [0, 2.6], over: 0.45 },
    { at: [0, 4.65, -1.5, 5.1], eaves: 6.3, ridge: 8, turn: true, hips: [-1, 2.2], over: 0.3 },
    { at: [4.65, 9.3, -1.5, 5.1], eaves: 6.3, ridge: 8, turn: true, hips: [-1, 2.2], over: 0.3 },
    { at: [9.3, 14, -1.5, 5.1], eaves: 6.3, ridge: 8, turn: true, hips: [-1, 2.2], over: 0.3 },
  ],
  stacks: [
    [1.6, -3.8, 12, 3, true],
    [10.6, -3.2, 12, 3, true],
  ],
}

/** A recent house whose main roof climbs from one storey in the garden to two by the road. */
export const climbing: House = {
  eaves: 5.4,
  wall: 'render:#dedbd2',
  cover: 'slate:#5f6367',
  trim: '#4a4d4f',
  frame: '#43474a',
  door: '#7b5f42',
  usual: {
    step: 3.8,
    w: 1.9,
    lights: 2,
    rows: [
      [0.6, 1.8],
      [3.4, 1.4],
    ],
  },
  sides: {
    0: {
      high: 3.1,
      open: [
        ['p', 0.2, 0, 3.2, 2.3, 3],
        ['p', 0.5, 0, 3.2, 2.3, 3],
        ['w', 0.82, 0.8, 1.6, 1.5, 2],
      ],
    },
    1: {
      high: 3.1,
      open: [
        ['p', 0.27, 0, 3.4, 2.3, 3],
        ['p', 0.74, 0, 3.4, 2.3, 3],
      ],
    },
    2: { high: 3.1 },
    3: { high: 4.2 },
    4: { high: 5.4 },
    5: {
      open: [
        ['w', 0.14, 0.6, 1.9, 1.8, 2],
        ['w', 0.36, 0.6, 1.9, 1.8, 2],
        ['d', 0.55, 0, 1.1, 2.2],
        ['g', 0.82, 0, 2.6, 2.2],
        ['w', 0.14, 3.4, 1.9, 1.4, 2],
        ['w', 0.36, 3.4, 1.9, 1.4, 2],
        ['w', 0.55, 3.4, 0.8, 1.4, 1],
        ['w', 0.82, 3.4, 1.9, 1.4, 2],
      ],
    },
  },
  roofs: [
    { at: [-5.6, 0.05, -15.45, 7.5], eaves: [3.1, 5.4], ridge: 8.1, off: 0.63, over: 0.4 },
    { at: [-11.8, -5.6, -15.5, -4.25], eaves: [3.1, 4.2], ridge: 5.7, off: 0.66, hips: [0, -1], over: 0.4 },
    { at: [0, 10, 0, 7.5], eaves: 5.4, ridge: 6.7, hips: [-1, 0], over: 0.4 },
  ],
}

/** Two storeys under a hip with a flat crown, and lower rooms behind. */
export const crowned: House = {
  eaves: 7.1,
  wall: 'gault:#c3b190',
  cover: 'slate:#737579',
  sill: stone,
  door: '#2f3b46',
  usual: {
    step: 3,
    w: 1.4,
    lights: 2,
    rows: [
      [0.85, 1.7],
      [4, 1.5],
    ],
  },
  sides: {
    0: {
      open: [
        ['w', 0.14, 0.85, 1.5, 1.7, 2],
        ['w', 0.34, 0.85, 1.5, 1.7, 2],
        ['d', 0.55, 0, 1.1, 2.2],
        ['w', 0.8, 0.85, 1.9, 1.7, 3],
        ['w', 0.14, 4, 1.4, 1.5, 2],
        ['w', 0.34, 4, 1.4, 1.5, 2],
        ['w', 0.55, 4, 1.1, 1.5, 1],
        ['w', 0.8, 4, 1.4, 1.5, 2],
      ],
    },
    2: { high: 3.95 },
    3: {
      top: [
        [0, 3.95],
        [1, 3.1],
      ],
    },
    4: { high: 3.2 },
    5: {
      top: [
        [0, 3.1],
        [0.31, 3.95],
        [1, 3.95],
      ],
      open: [
        ['w', 0.1, 0.85, 1.6, 1.4, 2],
        ['w', 0.6, 0.85, 1.6, 1.7, 2],
        ['w', 0.84, 0.85, 1.6, 1.7, 2],
      ],
    },
  },
  roofs: [{ at: [-11.9, 0.05, 0, 10.4], eaves: 7.1, ridge: 9.3, hips: [3, 3], over: 0.45 }],
  lids: [[0, 'felt:#5c5e60', [-15.7, 4, 9.7], [0.1, 4, 9.7], [0.1, 3.1, 15.1], [-15.7, 3.1, 15.1]]],
  inner: [
    [[-11.9, 9.7], [-11.9, 10.4], 3.9, 7.1],
    [
      [0.06, 10.4],
      [0.06, 0],
      3.95,
      7.1,
      [
        ['w', 0.25, 4.3, 1.4, 1.5, 2],
        ['w', 0.75, 4.3, 1.4, 1.5, 2],
      ],
    ],
    [
      [-11.9, 10.4],
      [0.05, 10.4],
      3.4,
      7.1,
      [
        ['w', 0.25, 4.3, 1.3, 1.3, 2],
        ['w', 0.75, 4.3, 1.3, 1.3, 2],
      ],
    ],
  ],
  stacks: [[-2.4, 5.2, 10.6, 3, true]],
}
/** Low ranges on three sides of a yard. */
export const yard: House = {
  eaves: 2.7,
  wall: 'gault:#b9a581',
  cover: 'concrete:#5d5048',
  trim: '#3e3a36',
  frame: '#4a4540',
  usual: { step: 3.4, w: 1.9, lights: 3, rows: [[0.8, 1.4]] },
  sides: {
    1: { open: [['p', 0.5, 0, 3.4, 2.1, 4]] },
    2: {
      open: [
        ['w', 0.2, 0.8, 1.9, 1.4, 3],
        ['d', 0.45, 0, 1, 2.05],
        ['p', 0.74, 0, 3.2, 2.1, 4],
      ],
    },
  },
  roofs: [
    { at: [6.7, 13.1, -6, 13.2], eaves: 2.7, ridge: 3.9, turn: true, over: 0.4 },
    { at: [-6.2, 9, 7.1, 13.2], eaves: 2.7, ridge: 3.7, hips: [0, -1], over: 0.4 },
    { at: [0.05, 9, -6, 0.1], eaves: 2.7, ridge: 3.6, hips: [0, -1], over: 0.4 },
  ],
}

// 3 Madingley Road, by E. Doran Webb, 1896: honey coloured stone with mullions,
// leaded lights and arched doorways. The two sides on the forecourt follow a
// photograph on Wikimedia Commons, "3 Madingley Road, Cambridge.jpg", reference
// only. The garden sides are estimates. The low stone wing at the right of that
// photograph is not on the map, so it is missing. The map calls it a house and
// no recent source for another use was found, so it has no search result.
const honey = 'portland:#ead9b8',
  dressed = 'stone:#efd9b0',
  lead = '#4c4a45'
/** A black door under a four-centred arch. */
const doorway = (k: Kit, x: number, w = 1.2) => {
  const arch = (r: number, top: number, foot: number): [number, number][] => [
    [x - r, foot],
    [x + r, foot],
    [x + r, top - 0.42],
    [x + r * 0.72, top - 0.13],
    [x, top],
    [x - r * 0.72, top - 0.13],
    [x - r, top - 0.42],
  ]
  plate(k, arch(w / 2 + 0.22, 2.72, -0.1), 0.05, dressed)
  plate(k, arch(w / 2, 2.5, -0.1), 0.06, '#23211f')
  k.tri([x - w * 0.36, 0.1, 0.07], [x + w * 0.36, 0.1, 0.07], [x + w * 0.36, 2, 0.07], '#1d2023')
  k.tri([x - w * 0.36, 0.1, 0.07], [x + w * 0.36, 2, 0.07], [x - w * 0.36, 2, 0.07], '#1d2023')
}
const pipe = (k: Kit, x: number) => {
  k.rod(x, 0, 0.09, x, 6.3, 0.09, 0.05, lead, 6)
  k.box(x, 6.3, 0.12, 0.24, 0.26, 0.2, lead)
}
const bay: Open[] = [
  ['w', 0.5, 0.8, 0.9, 1.9, 1],
  ['w', 0.5, 4, 0.9, 1.7, 1],
]
export const third: House = {
  eaves: 6.6,
  wall: honey,
  cover: 'plain:#5b463b',
  trim: '#2f2f2e',
  band: dressed,
  split: 3.5,
  frame: dressed,
  bar: 0.13,
  panes: [2, 5],
  usual: {
    step: 3.2,
    w: 1.2,
    lights: 2,
    rows: [
      [0.85, 1.8],
      [4.05, 1.6],
    ],
  },
  sides: {
    ...Object.fromEntries([1, 2, 3, 5, 6, 7].map((i) => [i, { high: 6.4, open: bay }])),
    0: { high: 6.4, open: [] },
    4: { high: 6.4 },
    8: { high: 6.4, open: [] },
    13: {
      open: [
        ['w', 0.14, 0.9, 1.2, 1.8, 2],
        ['w', 0.55, 0.9, 0.5, 1.7, 1],
        ['w', 0.67, 0.9, 1.1, 1.8, 2],
        ['w', 0.14, 4.1, 1.2, 1.5, 2],
        ['w', 0.485, 4.1, 1.1, 1.5, 2],
        ['w', 0.6, 4.2, 0.5, 1.4, 1],
        ['w', 0.7, 4.1, 1.1, 1.5, 2],
      ],
      draw(k, w) {
        doorway(k, (0.785 - 0.5) * w)
        doorway(k, (0.44 - 0.5) * w)
        k.box((0.29 - 0.5) * w, 3.3, 0.18, 1.5, 6.6, 0.36, honey)
        for (const at of [0.02, 0.63, 0.985]) pipe(k, (at - 0.5) * w)
      },
    },
    14: {
      open: [
        ['w', 0.12, 1, 0.5, 2.1, 1],
        ['w', 0.68, 0.9, 1, 1.9, 2],
        ['w', 0.46, 4.1, 1.2, 1.6, 2],
        ['w', 0.86, 4.1, 1, 1.5, 2],
      ],
      draw(k, w) {
        doorway(k, (0.5 - 0.5) * w, 1.05)
        // Low stone store beside the door
        k.box(-0.24 * w, 0.62, 0.3, 1.5, 1.3, 0.6, honey)
        k.box(-0.24 * w, 1.32, 0.32, 1.66, 0.12, 0.7, dressed)
        for (const s of [-1, 1]) k.box(-0.24 * w + s * 0.34, 0.92, 0.605, 0.42, 0.34, 0.01, '#23211f')
        for (const at of [0.24, 0.6]) pipe(k, (at - 0.5) * w)
      },
    },
  },
  roofs: [{ at: [-11.6, 6.8, -0.1, 9.1], eaves: 6.6, ridge: 9.7, hips: [4, 4], over: 0.4 }],
  dormers: [
    { roof: 0, side: 1, at: 13.6, w: 1.8, h: 1, up: 0.3, wall: 'zinc:#4d5053' },
    { roof: 0, side: 1, at: 6, w: 1.8, h: 1, up: 0.3, wall: 'zinc:#4d5053' },
  ],
  lids: [
    [6.4, 'zinc:#6d7276', 0, 1, 2, 3, 4, [-4.5, 6.4, 0]],
    [6.4, 'zinc:#6d7276', 4, 5, [-6.8, 6.4, 0], [-4.5, 6.4, 0]],
    [6.4, 'zinc:#6d7276', 5, 6, 7, 8, 9, [-6.8, 6.4, 0]],
  ],
  extra(k) {
    // Stone stacks at the south-west corner and over the forecourt wall
    for (const [u, v] of [
      [5.4, 1.4],
      [-2.3, 8.7],
      [-8.6, 4.4],
    ]) {
      k.box(u, 8.6, v, 1.5, 4.6, 0.8, honey)
      k.box(u, 10.9, v, 1.7, 0.2, 1, dressed)
    }
  },
}
