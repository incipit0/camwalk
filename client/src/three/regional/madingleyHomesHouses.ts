import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { plane } from './conduitShell'
import {
  brown,
  joinery,
  paintOf,
  plate,
  red,
  roughcast,
  stone,
  tiles,
  white,
  type House,
  type Open,
} from './ladyMargaretParts'
import { stack } from './placeParts'

// Houses behind the hedges of Madingley Road and at the bend of Clarkson Road.
// Dates, architects and descriptions of Nos. 15, 19, 19A and 21: Cambridge City
// Council, Suburbs and Approaches: Madingley Road, March 2009. Nos. 15 and 15a:
// photographs in the plans pack for 25/04832/FUL, 29 July 2026.
// Outlines of the roofs, eaves, ridges and stacks: Environment Agency 1 m LiDAR,
// 11 December 2019. Roof colours: aerial photograph.
// Estimated: windows and doors of every wall, and the brick of Nos. 17, 19 and
// 21 and of Clarkson Road, which no public photograph shows.
const hung = 'tile:#8e5b4a',
  slate = 'slate:#62676c',
  pale = 'gault:#c0a57c',
  felt = 'felt:#66686a',
  low = 2.95

/** Hipped roof cut off by a lead flat. The run is the depth of each slope. */
function crown(k: Kit, [l, r, b, f]: number[], eaves: number, top: number, run: number) {
  const o = 0.35,
    drop = eaves - (o * (top - eaves)) / run
  const low: Vec2[] = [
      [l - o, f + o],
      [r + o, f + o],
      [r + o, b - o],
      [l - o, b - o],
    ],
    high: Vec2[] = [
      [l + run, f - run],
      [r - run, f - run],
      [r - run, b + run],
      [l + run, b + run],
    ]
  low.forEach(([x, z], i) => {
    const n = (i + 1) % 4,
      [X, Z] = low[n]
    plane(
      k,
      [
        [x, drop, z],
        [X, drop, Z],
        [high[n][0], top, high[n][1]],
        [high[i][0], top, high[i][1]],
      ],
      paintOf(brown).tint
    )
    k.box((x + X) / 2, drop - 0.05, (z + Z) / 2, Math.abs(X - x) + 0.08, 0.16, Math.abs(Z - z) + 0.08, joinery)
  })
  plane(
    k,
    high.map(([x, z]) => [x, top - 0.02, z]),
    paintOf(felt).tint
  )
}

/** Round-headed stone porch in the frame of its wall. */
function porch(k: Kit, x: number, r: number) {
  const arc = (q: number): Vec2[] => [
    [x - q, 0],
    [x + q, 0],
    ...Array.from({ length: 9 }, (_, i): Vec2 => {
      const t = ((i + 0.5) * Math.PI) / 9
      return [x + q * Math.cos(t), 1.15 + q * Math.sin(t)]
    }),
  ]
  plate(k, arc(r), 0.16, stone)
  k.box(x - r, 0.9, 0.08, 0.1, 1.8, 0.16, stone)
  k.box(x + r, 0.9, 0.08, 0.1, 1.8, 0.16, stone)
  plate(k, arc(r - 0.38), 0.17, '#2a2623')
  k.box(x, 1.05, 0.19, 0.95, 2.1, 0.03, '#4a3426')
}

const villa = {
  wall: red,
  cover: tiles,
  usual: {
    step: 3.1,
    w: 1.6,
    lights: 3,
    rows: [
      [0.85, 1.5],
      [3.75, 1.3],
    ] as Vec2[],
  },
}
const pair = (at: number, y: number, w = 1.6, lights = 3): Open => ['w', at, y, w, 1.3, lights]

export const madingleyHouses: Record<string, House> = {
  // No. 15, 1906, by Gervase-Bailey and A. P. Douglas: tile hanging over brick, and a tall porch tower
  w169842498: {
    ...villa,
    eaves: 5.4,
    upper: hung,
    split: low,
    sides: {
      0: { high: 2.9 },
      1: {
        high: 2.9,
        open: [
          ['w', 0.3, 0.8, 2.4, 1.6, 4],
          ['w', 0.72, 0.8, 1.7, 1.6, 3],
        ],
      },
      2: { high: 7, open: [] },
      3: {
        high: 7,
        open: [
          ['w', 0.5, 3.7, 2.4, 1.1, 4],
          ['w', 0.5, 5.6, 1.7, 0.95, 3],
        ],
        draw: (k) => porch(k, 0, 1.7),
      },
      4: { high: 7, open: [] },
      5: { high: 4.2, open: [['w', 0.45, 0.8, 2.4, 1.6, 4]] },
      6: {
        high: 4.2,
        open: [
          ['w', 0.25, 0.9, 1.6, 1.4, 3],
          ['w', 0.7, 0.9, 1.6, 1.4, 3],
        ],
      },
      7: { high: 2.9 },
    },
    roofs: [
      { at: [-20, -7.3, -8.4, 0], eaves: 5.4, ridge: 9.6, hips: [0, -1] },
      {
        at: [-10.2, 0, -10.3, 0],
        turn: true,
        eaves: [6.9, 2.9],
        ridge: 9.6,
        off: 0.284,
        lights: [
          [pair(0.52, 3.8, 2.2, 4), pair(0.68, 6.3, 1.1, 2)],
          [pair(0.4, 3.8, 2.2, 4), pair(0.3, 6.3, 1.1, 2)],
        ],
      },
      {
        at: [-20, -13.7, -11.7, -4],
        turn: true,
        eaves: [4.2, 7.2],
        ridge: 9.7,
        off: 0.62,
        hips: [0, -1],
        lights: [[pair(0.42, 4.6, 1.7), pair(0.4, 7, 0.9, 2)], []],
      },
      { at: [-13.7, -9.1, -12.8, -4], turn: true, eaves: 7, ridge: 9.1, hips: [2.3, -1] },
    ],
    inner: [
      [[-20, 0], [-10.2, 0], 2.9, 5.4, [pair(0.2, 3.75), pair(0.5, 3.75), pair(0.8, 3.75)]],
      [[-20, -4], [-20, 0], 4.2, 5.4],
    ],
    stacks: [[-9.6, -4, 11, 4]],
    // The outer stacks rise from the low ends of the long slopes.
    extra(k) {
      for (const [u, v, from, top] of [
        [-1.6, -5, 3, 9.2],
        [-19.2, -7.2, 4, 10.8],
      ])
        k.at(u, 0, v, Math.PI / 2, () => stack(k, 0, 0, from, top, paintOf(red).tint, 3))
    },
  },
  // No. 15a, 1995: one low storey beside its larger neighbour
  w169842516: {
    ...villa,
    eaves: 2.8,
    wall: 'brick:#8f6a50',
    cover: 'plain:#5d463b',
    usual: { step: 2.8, w: 1.5, lights: 2, rows: [[0.95, 1.2]] },
    sides: { 3: { open: [['d', 0.5, 0, 0.9, 2.05]] } },
    roofs: [
      { at: [-8.2, 1.5, -0.5, 5.8], eaves: 2.8, ridge: 5.3, hips: [0, 3] },
      { at: [-3.4, -0.1, -1.55, 2], turn: true, eaves: 2.8, ridge: 4.1, hips: [1.7, -1] },
    ],
  },
  // No. 17
  w169842505: {
    ...villa,
    eaves: 6,
    cover: brown,
    band: stone,
    split: 3.1,
    upper: roughcast,
    sides: {
      2: { high: 5.2, open: [] },
      3: {
        high: 5.2,
        open: [
          ['w', 0.5, 0.8, 2.6, 1.6, 4],
          ['w', 0.5, 3.6, 2.2, 1.2, 4],
        ],
      },
      4: { high: 5.2, open: [] },
      5: {
        open: [
          ['d', 0.45, 0, 1.1, 2.2],
          ['w', 0.45, 3.75, 1.2, 1.3, 2],
        ],
      },
    },
    roofs: [
      { at: [-17.75, 0, -11.2, 0], eaves: 6, ridge: 10.6, hips: [4.6, 4.2] },
      { at: [-12.9, -7.3, -13.9, -6], turn: true, eaves: 5.2, ridge: 7.9, hips: [2.4, -1] },
    ],
    stacks: [
      [-14.6, -2.8, 11, 3],
      [-6.9, -7.7, 11.1, 4],
      [-3.4, -4.6, 10.4, 2, true],
    ],
  },
  // Nos. 19 and 19A, 1903, by Arthur Rutter and Sons: neo-Tudor with a brick tower
  w169842509: {
    ...villa,
    eaves: 6.2,
    cover: brown,
    sill: stone,
    sides: {
      0: { high: 3.4, open: [] },
      1: { high: 3.4, open: [['p', 0.5, 0, 2.4, 2.1, 3]] },
      2: { high: 3.4 },
      3: { high: 3.4, open: [] },
      4: {
        high: 3.9,
        open: [
          ['w', 0.3, 0.9, 1.6, 1.3, 3],
          ['w', 0.65, 0.9, 1.6, 1.3, 3],
        ],
      },
      5: { high: 3.9, open: [['w', 0.5, 0.9, 2, 1.4, 3]] },
      6: { high: 3.9, open: [['w', 0.4, 0.9, 1.6, 1.3, 3]] },
      7: {
        open: [
          ['w', 0.25, 0.85, 1.6, 1.5, 3],
          ['w', 0.25, 3.8, 1.6, 1.3, 3],
        ],
      },
    },
    roofs: [
      { at: [-4, 1.6, -13.1, -6], turn: true, eaves: 6.2, ridge: 8.7, hips: [2.6, -1] },
      { at: [1.6, 6.1, -19.9, -6], turn: true, eaves: 3.9, ridge: 5.8, hips: [2.2, -1] },
      { at: [0, 7.5, -7, 3.6], turn: true, eaves: 3.4, ridge: 4.9, hips: [-1, 3.2] },
    ],
    inner: [[[1.6, 0], [1.6, -13.1], 3.4, 6.2, [['w', 0.25, 4.5, 1.5, 1.1, 3]]]],
    stacks: [[-15, -6.5, 11.6, 4, true]],
    // The tower: two tall lights, a string course and a plain parapet
    extra(k) {
      crown(k, [-17.4, 1.6, -10.9, 0], 6.2, 9.5, 3.3)
      const brick = paintOf('brick:#8d5a48').tint
      k.box(-5.6, 5.15, -11.9, 3.7, 10.3, 3.7, brick)
      k.box(-5.6, 9.2, -11.9, 3.86, 0.16, 3.86, stone)
      k.box(-5.6, 10.32, -11.9, 3.9, 0.14, 3.9, stone)
      for (const [y, h] of [
        [1.1, 1.6],
        [4, 1.5],
        [7, 1.4],
      ]) {
        k.box(-5.6, y + h / 2, -13.78, 1.7, h + 0.2, 0.06, stone)
        for (const x of [-0.38, 0.38]) k.box(-5.6 + x, y + h / 2, -13.82, 0.62, h, 0.03, 'glass:#354153')
      }
    },
  },
  // No. 21, 1923, by Coulson and Sons: small neo-Georgian house with white walls
  w169842500: {
    ...villa,
    eaves: 6.3,
    wall: white,
    cover: slate,
    trim: '#f0ede4',
    panes: [2, 3],
    usual: {
      step: 3.4,
      w: 1.15,
      lights: 1,
      rows: [
        [0.9, 1.75],
        [4, 1.5],
      ],
    },
    door: '#26323a',
    sides: {
      0: {
        high: 3.4,
        open: [
          ['p', 0.2, 0, 2.6, 2.3, 3],
          ['p', 0.5, 0, 2.6, 2.3, 3],
          ['p', 0.8, 0, 2.6, 2.3, 3],
        ],
      },
      1: {
        top: [
          [0, 3.4],
          [0.32, 3.4],
          [0.325, 6.3],
          [1, 6.3],
        ],
        open: [
          ['w', 0.6, 0.9, 1.15, 1.75],
          ['w', 0.6, 4, 1.15, 1.5],
        ],
      },
      2: {
        open: [
          ...[0.1, 0.29, 0.71, 0.9].flatMap((at): Open[] => [
            ['w', at, 0.9, 1.15, 1.75],
            ['w', at, 4, 1.15, 1.5],
          ]),
          ['d', 0.5, 0, 1.1, 2.3],
          ['w', 0.5, 4, 1.15, 1.5],
        ],
        draw(k) {
          for (const x of [-0.85, 0.85]) k.box(x, 1.3, 0.12, 0.24, 2.6, 0.24, '#f0ede4')
          k.box(0, 2.72, 0.2, 2.2, 0.26, 0.42, '#f0ede4')
        },
      },
      4: { high: 3.4, open: [] },
      5: { high: 3.4 },
      6: { high: 3.4 },
      7: { high: 3.4 },
    },
    roofs: [
      { at: [2.9, 19.85, -14.1, -4.7], eaves: 6.3, ridge: 9.3, hips: [4.7, 4.7] },
      { at: [8.4, 14.2, -14.15, -9], turn: true, eaves: 6.3, ridge: 8.5, hips: [0, -1] },
    ],
    lids: [
      [3.4, felt, [0, 3.4, 0], [19.9, 3.4, 0], [19.85, 3.4, -4.7], [2.9, 3.4, -4.7]],
      [
        3.4,
        felt,
        [0, 3.4, 0],
        [2.9, 3.4, -4.7],
        [2.9, 3.4, -6.2],
        [-0.2, 3.4, -5.9],
        [-1.5, 3.4, -4.4],
        [-1.6, 3.4, -1.2],
      ],
    ],
    inner: [
      [
        [2.9, -4.7],
        [19.85, -4.7],
        3.4,
        6.3,
        [0.1, 0.3, 0.5, 0.7, 0.9].map((at): Open => ['w', at, 4, 1.15, 1.5]),
      ],
      [[2.9, -6.2], [2.9, -4.7], 3.4, 6.3],
    ],
    stacks: [
      [4.6, -8.4, 10.6, 3, true],
      [18, -8.4, 10.6, 3, true],
    ],
  },
  // No. 6 Clarkson Road: two storeys under a low roof, and flat-roofed rooms around them
  w176200423: {
    eaves: 5.5,
    wall: pale,
    cover: 'concrete:#6a5a50',
    trim: '#3d2f27',
    frame: joinery,
    door: '#33453f',
    usual: {
      step: 3.2,
      w: 2,
      lights: 3,
      rows: [
        [0.8, 1.4],
        [3.5, 1.2],
      ],
    },
    sides: {
      ...Object.fromEntries([3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => [i, { high: 2.9 }])),
      0: { open: [] },
      3: { high: 2.9, open: [['g', 0.5, 0, 4.6, 2.2]] },
      10: {
        high: 2.9,
        open: [
          ['p', 0.25, 0, 2.6, 2.2, 3],
          ['w', 0.7, 0.8, 2.6, 1.4, 4],
        ],
      },
    },
    roofs: [{ at: [-8.9, 2.4, -6.95, 0], eaves: 5.5, ridge: 7, over: 0.5 }],
    lids: [
      [2.9, felt, [-12.6, 2.9, 0], [0, 2.9, 0], [0.1, 2.9, 3.3], [-12.3, 2.9, 3.3]],
      [2.9, felt, [-12.9, 2.9, -7], [-8.9, 2.9, -7], [-8.9, 2.9, 0], [-12.6, 2.9, 0]],
      [2.9, felt, [-14.4, 2.9, -15.1], [-7.9, 2.9, -15.1], [-7.5, 2.9, -9.7], [-14, 2.9, -9.7]],
      [2.9, felt, [-10.6, 2.9, -9.7], [-7.5, 2.9, -9.7], [-7.3, 2.9, -7], [-10.6, 2.9, -7]],
    ],
    inner: [
      [
        [-8.9, 0],
        [0, 0],
        2.9,
        5.5,
        [
          ['w', 0.25, 3.6, 2, 1.1, 3],
          ['w', 0.7, 3.6, 2, 1.1, 3],
        ],
      ],
      [[-8.9, -6.95], [-8.9, 0], 2.9, 5.5],
      [[-7.3, -6.95], [-8.9, -6.95], 2.9, 5.5],
    ],
    stacks: [[-5.4, -4.6, 8, 2]],
  },
  // Its eastern neighbour, of the same kind
  w176200429: {
    eaves: 5.3,
    wall: 'brick:#a07a5c',
    cover: 'concrete:#6a5a50',
    trim: '#e6e2d6',
    frame: joinery,
    door: '#5a3a2c',
    usual: {
      step: 3.3,
      w: 2.1,
      lights: 3,
      rows: [
        [0.8, 1.4],
        [3.4, 1.2],
      ],
    },
    sides: {
      ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i, { high: 2.6, open: [] as Open[] }])),
      1: { high: 2.6, open: [['g', 0.5, 0, 4.8, 2.1]] },
      8: { high: 4.9, open: [['w', 0.5, 2.9, 2.6, 1.3, 4]] },
      9: {
        high: 4.9,
        open: [
          ['g', 0.5, 0, 4.6, 2.1],
          ['w', 0.5, 3, 3.2, 1.2, 4],
        ],
      },
      10: { high: 2.6, open: [['d', 0.75, 0, 1, 2.1]] },
      11: { high: 2.6, open: [] },
    },
    roofs: [{ at: [-16.65, 0, -1.2, 6.5], eaves: 5.3, ridge: 6.5, over: 0.5 }],
    lids: [
      [4.9, felt, 8, 9, 10, [-15.2, 4.9, -7.7]],
      [2.6, felt, [-15.2, 2.6, -7.7], [-12.2, 2.6, -7.7], [-12.2, 2.6, -1.2], [-15.2, 2.6, -1.2]],
      [2.6, felt, [-6.9, 2.6, -4.5], [3, 2.6, -4.5], [3, 2.6, -1.2], [-6.9, 2.6, -1.2]],
      [2.6, felt, 3, 2, [3, 2.6, -4.5], 4],
    ],
    inner: [
      [
        [0, -1.2],
        [-16.65, -1.2],
        2.6,
        5.3,
        [
          ['w', 0.2, 3.4, 2.1, 1.2, 3],
          ['w', 0.45, 3.4, 2.1, 1.2, 3],
        ],
      ],
      [[-15.2, -7.7], [-8.7, -7.7], 2.6, 4.9],
      [[-15.2, -13.4], [-15.2, -7.7], 2.6, 4.9],
    ],
    stacks: [[-8.6, 2.6, 7.5, 2]],
  },
  // Outbuildings in the gardens. The drive of No. 15 ends at the first.
  w175103913: {
    eaves: 2.4,
    wall: red,
    cover: 'plain:#94583e',
    usual: { step: 3.4, w: 1, lights: 2, rows: [[1.1, 0.8]] },
    sides: {
      1: {
        open: [
          ['g', 0.27, 0, 2.3, 2.1],
          ['g', 0.73, 0, 2.3, 2.1],
        ],
      },
      3: { open: [] },
    },
    roofs: [{ at: [0, 9, -5.55, 0], eaves: 2.4, ridge: 4.5 }],
  },
  w206113604: {
    eaves: 2.3,
    wall: 'plank:#5b4b3c',
    cover: felt,
    usual: { step: 3.4, w: 1, lights: 2, rows: [[1, 0.9]] },
    sides: {
      3: {
        open: [
          ['d', 0.3, 0, 0.9, 2],
          ['w', 0.7, 1, 1.6, 0.9, 3],
        ],
      },
      1: { open: [] },
    },
    roofs: [{ at: [-7.5, 0, -5.65, 0], eaves: 2.3, ridge: 3.3 }],
  },
}
