import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const box = ([x, z]: Vec2, w: number, d = w, yaw = 0): [Vec2, Vec2, Vec2, Vec2] => {
  const at = (u: number, v: number): Vec2 => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  return [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)]
}
/** Turns that point local +Z south along the street, and across it to either side. */
export const down = 0.513,
  toWest = down - Math.PI / 2,
  toEast = down + Math.PI / 2

/** Lamps on the west side, then the east side. */
export const lamps: Vec2[][] = [
  [
    [459.6, 149],
    [473.4, 175.8],
    [483.5, 193.2],
    [497.7, 215.8],
    [506.9, 233.2],
  ],
  [
    [480.6, 164.2],
    [494.9, 186.4],
    [513.2, 223],
  ],
]
/** Two lower ones on Park Terrace, before the south block of Young's Court. */
export const terrace: Vec2[] = [
  [546.6, 161.8],
  [562.4, 149.8],
]
export const islands: Vec2[] = [
  [483.2, 177.6],
  [488.7, 187.6],
]
/** Those that face north, then those that face south. */
export const signals: Vec2[][] = [
  [
    [521.3, 238.1],
    [524.4, 244.4],
  ],
  [
    [515.9, 243.9],
    [518, 247.9],
  ],
]
/** No entry on the east side, then the bus gate on the west. */
export const posts: Vec2[] = [
  [489.3, 177.7],
  [483.7, 190.5],
]
export const phone: Vec2 = [493.8, 184.2]
export const bins: Vec2[] = [
  [489.6, 200.3],
  [478.7, 161.4],
]
/** Middle of each group of cycle hoops, and how many. */
export const racks: [Vec2, number][] = [
  [[450.9, 133.7], 6],
  [[490.4, 204.2], 2],
]

// The first word of each name tells ../regentStreet.ts what to draw.
export default {
  bounds: [442, 122, 572, 275],
  ways: ['w3986744', 'w3986745', 'w27421492'],
  unraised: ['w3986744', 'w3986745', 'w27421492'],
  // Young's Court: behind the wall to Park Terrace, and in the middle of the court
  trees: [
    [565.1, 144.1, 6, 4],
    [542.3, 139, 4.6, 3.2],
  ],
  walls: [
    [
      'brick-lane',
      [
        [548, 159.3],
        [540.7, 164.85],
        [538.75, 161.3],
      ],
      0.34,
      1.9,
    ],
    [
      'gate-court',
      [
        [549.1, 158.45],
        [548.1, 159.2],
      ],
      0.1,
      2.4,
    ],
    [
      'tablet',
      [
        [563.4, 147.05],
        [566.5, 144.7],
        [565, 142.8],
      ],
      0.34,
      1.5,
    ],
    // One leaf stands open beside the public path.
    [
      'gate-open',
      [
        [564.6, 142.6],
        [563.2, 140.85],
      ],
      0.1,
      2.4,
    ],
    [
      'gate-fixed',
      [
        [567, 140.5],
        [568.6, 139.3],
      ],
      0.1,
      2.4,
    ],
    [
      'rail',
      [
        [520, 181.75],
        [531.3, 173.1],
        [530.1, 171.5],
      ],
      0.2,
      1.2,
    ],
  ],
  solids: [
    ...[...lamps.flat(), ...terrace].map((p, i) => ['lamp-' + i, box(p, 0.3), 3] as const),
    ...signals.flat().map((p, i) => ['signal-' + i, box(p, 0.3), 3] as const),
    ...islands.map((p, i) => ['island-' + i, box(p, 0.9, 3, down), 1] as const),
    ...bins.map((p, i) => ['bin-' + i, box(p, 0.6, 0.6, down), 1.2] as const),
    ...racks.map(([p, n], i) => ['rack-' + i, box(p, 1.9, n - 0.4, down), 1] as const),
    ...posts.map((p, i) => ['post-' + i, box(p, 0.2), 2.8] as const),
    ['phone', box(phone, 0.95, 0.95, down), 2.3],
    // Columns of the Entopia canopy
    ['canopy-0', box([516.25, 184.3], 1, 0.36, 0.705), 3],
    ['canopy-1', box([518.75, 182.2], 1, 0.36, 0.705), 3],
  ].map((s) => [...s]) as PlacePlan['solids'],
} satisfies PlacePlan
