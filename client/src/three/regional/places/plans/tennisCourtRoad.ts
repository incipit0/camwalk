import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
type Solid = [name: string, outline: Quad, height: number]

// The mapped line of the road, with the distance from Lensfield Road at each point
const axis: [Vec2, number][] = [
  [[431.2, 656.2], 0],
  [[417.6, 624.2], 34.77],
  [[335.5, 439.1], 237.26],
  [[297, 361.6], 323.8],
]
/** Map point at a distance from Lensfield Road and an offset to the east of the mapped line. */
export function lane(s: number, u: number): Vec2 {
  const i = Math.min(
    axis.length - 2,
    axis.slice(1).findIndex(([, end], j) => s <= end || j === axis.length - 2)
  )
  const [[a, from], [b, to]] = [axis[i], axis[i + 1]],
    t = (s - from) / (to - from)
  const east = (j: number): Vec2 => {
    const [[p, l], [q, r]] = [axis[j], axis[j + 1]]
    return [(p[1] - q[1]) / (r - l), (q[0] - p[0]) / (r - l)]
  }
  let [x, z] = east(i)
  // Turn slowly through each bend, so that offset lines have no step there.
  for (const [j, bend] of [
    [i - 1, from],
    [i + 1, to],
  ]) {
    const near = 0.5 - Math.abs(s - bend) / 5.2
    if (j < 0 || j > axis.length - 2 || near <= 0) continue
    const [X, Z] = east(j)
    x += (X - x) * near
    z += (Z - z) * near
  }
  return [a[0] + (b[0] - a[0]) * t + x * u, a[1] + (b[1] - a[1]) * t + z * u]
}

/** Distance, then offsets of the back of the west footway, both kerbs and the college wall. */
const section = [
  [8, -5.8, -3.9, 1.6, 1.95],
  [18, -5.8, -3.7, 1.55, 1.9],
  [28, -5.4, -3, 1.6, 2],
  [34, -4.9, -2.3, 2.4, 2.9],
  [42, -3.9, -1.2, 3.7, 4.2],
  [50, -3, -0.35, 4.6, 5.1],
  [56, -2.05, -0.15, 4.75, 5.2],
  [232, -2.05, -0.15, 4.75, 5.2],
  [240, -1.75, -0.05, 4.75, 5.2],
  [256, -1.75, -0.05, 3.8, 4.2],
  [272.5, -1.95, -0.1, 2.9, 3.24],
  [305, -2.3, -0.5, 2.9, 3.24],
  [315, -2.55, -0.9, 2.9, 3.24],
  [323.8, -2.75, -1.1, 2.9, 3.24],
]
export const line = { back: 1, west: 2, east: 3, wall: 4 }
export type Line = keyof typeof line
export const rows = section.map(([s]) => s)
export function offset(name: Line, s: number) {
  const i = Math.max(1, Math.min(section.length - 1, section.findIndex(([at]) => at >= s) >>> 0)),
    [a, b] = [section[i - 1], section[i]],
    t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))),
    n = line[name]
  return a[n] + (b[n] - a[n]) * t
}
const along = (points: (number | Vec2)[]) =>
  points.map((p) => (typeof p === 'number' ? lane(p, offset('wall', p)) : lane(...p)))

/**
 * Faces of the college wall towards the road, from south to north. It curves in to
 * the gate of the kitchen yard, and Downing's own ground continues it at the north end.
 */
export const collegeSouth = along([
    39.1,
    42,
    50,
    56,
    150,
    203,
    [204.4, 5.22],
    [205.6, 5.32],
    [206.8, 5.52],
    [207.9, 5.8],
    [208.9, 6.12],
    [209.6, 6.36],
  ]),
  collegeNorth = along([
    [214.8, 6.24],
    [215.15, 6.15],
    [216.6, 5.8],
    [217.8, 5.5],
    [219, 5.3],
    [220.3, 5.22],
    222,
    232,
    240,
    256,
    267.5,
    [273.6, 3.265],
  ])
/** The garden wall across the road, from north to south so that its face is on the left. */
export const westWall = [49.6, 42, 34, 28, 18, 10].map((s) => lane(s, offset('back', s) + 0.05))
export const depth = 0.35
/** Shift a line to its right. */
export const shift = (points: Vec2[], by: number) =>
  points.map((p, i): Vec2 => {
    const sides = [
      [points[i - 1], p],
      [p, points[i + 1]],
    ].flatMap(([a, b]) => {
      const d = a && b && Math.hypot(b[0] - a[0], b[1] - a[1])
      return d ? [[(a[1] - b[1]) / d, (b[0] - a[0]) / d]] : []
    })
    const x = sides.reduce((sum, n) => sum + n[0], 0) / sides.length,
      z = sides.reduce((sum, n) => sum + n[1], 0) / sides.length,
      fit = by / (x * x + z * z)
    return [p[0] + x * fit, p[1] + z * fit]
  })

/** Middle of each gate pier with its width and height. */
export const piers: Record<'south' | 'yardSouth' | 'yardNorth', [Vec2, number, number]> = {
  south: [lane(38.75, 3.78), 0.7, 2.7],
  yardSouth: [lane(209.92, 6.36), 0.75, 3.2],
  yardNorth: [lane(214.52, 6.24), 0.75, 3.2],
}
/** Open gate leaves, from the hinge. */
export const leaves: [a: Vec2, b: Vec2, height: number][] = [
  [lane(32.95, 4.35), lane(32.75, 6.7), 2],
  [lane(38.55, 4.2), lane(38.75, 6.55), 2],
  [lane(210.2, 6.8), lane(210.05, 8.7), 3.3],
  [lane(214.24, 6.68), lane(214.4, 8.58), 3.3],
]

/** Rounded evergreens behind the wall: distance, offset and size. */
export const shrubs: [s: number, u: number, size: number][] = [
  [43, 6, 2.7],
  [47.5, 6.9, 3.2],
  [59, 6.9, 2.9],
  [63.4, 7.2, 3.4],
  [68, 6.8, 2.6],
  [82, 6.9, 3],
  [95.5, 7.1, 3.4],
  [99.6, 6.8, 2.8],
  [109, 6.9, 2.9],
  [121.8, 7.1, 3.5],
  [126, 6.8, 2.9],
  [138, 6.9, 3],
  [142.4, 7.2, 3.5],
  [155.5, 6.9, 2.8],
  [159.8, 7.1, 3.3],
  [171, 6.9, 3.1],
  [182.6, 6.8, 2.6],
  [198, 6.7, 2.5],
  [225, 6.8, 2.8],
  [229.4, 7, 3.2],
  [236, 6.9, 2.9],
  [249, 6.4, 3],
  [253.4, 6.1, 2.6],
  [262.5, 5.4, 2.7],
]

/** Lamp columns on the west footway. */
export const lamps: Vec2[] = [
  [417.6, 638.1],
  [405.8, 601.8],
  [391.2, 567.8],
  [378.2, 539.7],
  [364.5, 508.6],
  [349.5, 474.8],
  [336.2, 444.6],
  [319.9, 410.3],
  [307, 385.5],
]
/** Kerbed island with its keep-left bollard. */
export const island: [s: number, u: number] = [24, -0.45]
/** Black posts with a yellow band at both ends of the paved build-out. */
export const buildOut = { from: 214.2, to: 232.8, back: -2.5 },
  posts = [lane(215.6, -1.35), lane(229.4, -1.35)]

/** Middles of the sign posts and of the grit bin by the kitchen gate. */
export const signPosts: [s: number, u: number][] = [
  [45, offset('back', 45) + 0.35],
  [57, offset('back', 57) + 0.45],
  [243.4, offset('back', 243) + 0.36],
  [217.6, -0.95],
]
export const grit: Vec2 = [348.11, 454.85]
export const gritTurn = -0.988
/** White cones and bins drawn with the Castle and with the yard behind it. */
const cones: Vec2[] = [
    [339.09, 466.61],
    [337.69, 463.84],
    [336.42, 461.35],
    [334.38, 457.33],
    [332.7, 454.03],
    [331.57, 451.81],
    [316.4, 447.2],
    [318.6, 451.2],
  ],
  castleBins: Quad = [
    [326.62, 450.14],
    [326.26, 449.47],
    [327.64, 448.76],
    [327.98, 449.43],
  ],
  castleStair: Vec2[] = [
    [317.27, 453.94],
    [320.97, 452.06],
  ]

// Pharmacology forecourt. Each flight runs from its north-west end, with the foot of the
// steps on the left. The points are the ends of the mapped step ways.
export const flights: { foot: Vec2[]; head: Vec2[] }[] = [
  {
    foot: [
      [356.75, 522.55],
      [357.7, 522.3],
      [360.4, 523.6],
      [361.3, 524.4],
      [362.3, 525.4],
      [363.3, 525.8],
      [364.7, 525.7],
      [365.6, 525.3],
    ],
    head: [
      [357.35, 523.95],
      [358.2, 523.85],
      [359.2, 524.7],
      [360, 525.9],
      [361.5, 526.8],
      [363.2, 527.2],
      [364.9, 526.9],
      [366.3, 526.4],
    ],
  },
  {
    foot: [
      [353.3, 525.8],
      [354, 527.1],
      [354.9, 528],
      [355.7, 528.9],
      [356.7, 529.6],
      [358, 529.9],
    ],
    head: [
      [351.75, 526.5],
      [352.6, 527.8],
      [353.7, 529],
      [354.8, 530.1],
      [356.3, 530.8],
      [357.6, 530.85],
    ],
  },
]
/** The mapped ramp beside Kellet Lodge. */
export const ramp: Vec2[] = [
  [373.6, 524.7],
  [359.5, 531.4],
  [358.1, 532.6],
  [357.8, 533.8],
  [360.8, 540.1],
]
/** Distance along the straight part of the ramp, then towards the steps. */
export const beside = (t: number, n: number): Vec2 => [
  ramp[0][0] - 0.9032 * t - 0.4292 * n,
  ramp[0][1] + 0.4292 * t - 0.9032 * n,
]
// Private ways get no narrow path in the route search. It needs 0.75 m on both sides of
// its grid points here, so the wall stops short of the upper steps.
export const rail: Vec2[] = [beside(2.9, -1.2), beside(14.3, -1.2)],
  lowWall: Vec2[] = [beside(7.3, 1.72), beside(14.5, 1.72)]
/** Brick planters: one at the foot of the ramp and one near its head. */
export const planters: [outline: Quad, height: number][] = [
  [[beside(7.2, 1.7), beside(7.2, 2.7), beside(5.2, 2.7), beside(5.2, 1.7)], 0.6],
  [
    [
      [354.5, 537.1],
      [353.7, 535.3],
      [355.4, 534.5],
      [356.2, 536.3],
    ],
    0.95,
  ],
]
export const bollards = [0.7, 2.8, 4.9, 7, 9.05].map((t): Vec2 => [366.8 + 0.4045 * t, 515.6 + 0.9145 * t])
export const signBoard: Vec2 = [366.05, 514.6]
/** Eight cycle stands beside the south wing. */
export const stands = Array.from({ length: 8 }, (_, i): Vec2 => [349.5 - i * 0.813, 528.9 + i * 0.386])

// Kellet Lodge. Distances run from the south end of its front.
export const lodge = (u: number, out: number): Vec2 => [
  375.8 - 0.4205 * u + 0.9073 * out,
  535.3 - 0.9073 * u - 0.4205 * out,
]
/** Low front walls either side of the door, with planting behind them. */
export const lodgeBeds: Vec2[] = [
  [0, 4.15],
  [5.45, 8.9],
]

/** Railing on a plinth before the yard south of the lodge, and the stone pier at its open end. */
export const yardFence: Vec2[] = [lane(116, -2.22), lane(130.55, -2.22)],
  yardPier: Vec2 = lane(130.95, -2.24),
  yardStands = Array.from({ length: 10 }, (_, i) => lane(119.9 + i, -3.6)),
  yardBins: Vec2[] = [lane(116.7, -5.3), lane(116.68, -6.1)]

const square = ([x, z]: Vec2, w: number, yaw = 0.42): Quad => {
  const at = (a: number, b: number): Vec2 => [
    x + ((a * Math.cos(yaw) + b * Math.sin(yaw)) * w) / 2,
    z + ((b * Math.cos(yaw) - a * Math.sin(yaw)) * w) / 2,
  ]
  return [at(-1, 1), at(-1, -1), at(1, -1), at(1, 1)]
}
const [s, u] = island

export default {
  bounds: [293.5, 358, 446, 654],
  homes: ['w13221192'],
  ways: [
    'w3993096',
    'w134022517',
    'w134022553',
    'w134053923',
    'w134022520',
    'w134022522',
    'w134022523',
    'w134022525',
    'w134022528',
    'w134022529',
    'w134022530',
    'w134022531',
    'w134022532',
    'w134022534',
    'w134022536',
    'w134022537',
  ],
  unraised: ['w3993096'],
  closed: [
    'w134022520',
    'w134022522',
    'w134022523',
    'w134022525',
    'w134022528',
    'w134022529',
    'w134022530',
    'w134022531',
    'w134022532',
    'w134022534',
    'w134022536',
    'w134022537',
  ],
  trees: [
    [415.4, 603, 9.3, 8],
    [412.9, 577.9, 17.7, 13],
    [407.5, 568.3, 16.5, 10],
    [414.1, 558.8, 17.1, 11],
    [398.8, 561.2, 6.7, 4, 'Taxus'],
    [396.3, 551.3, 12.1, 5],
    [390, 542.1, 19.5, 10.5, 'Pinus'],
    [393.3, 536.3, 16.9, 6],
    [387.2, 533.5, 8.3, 5, 'Taxus'],
    [392.6, 522.4, 19.1, 7.5, 'Pinus'],
    [384.1, 515.2, 7, 6],
    [376.8, 509.7, 19.3, 13, 'Pinus'],
    [379.8, 500.7, 9.5, 5],
    [368.4, 497, 9.6, 5, 'Taxus'],
    [372.6, 486.4, 18, 15, 'Tilia'],
    [375.7, 478.9, 14.3, 7],
    [358.3, 470.8, 9, 6],
    [346.3, 446.6, 12, 8, 'Tilia'],
    [343.2, 440.4, 15.3, 11, 'Tilia'],
    [338, 429.2, 15.2, 10, 'Tilia'],
    [330.8, 414.9, 17.1, 8.5, 'Tilia'],
    [328, 407.4, 16.1, 13, 'Tilia'],
    // Upright trees against the end wall of Pharmacology
    [361.3, 516.8, 9, 2.4, 'Carpinus'],
    [364.4, 515.5, 8.6, 2.2, 'Carpinus'],
  ],
  walls: [
    ['college-south', shift(collegeSouth, depth / 2), depth, 2.3],
    ['college-north', shift(collegeNorth, depth / 2), depth, 2.35],
    ['west', shift(westWall, depth / 2), depth, 1.75],
    ...leaves.map(([a, b, high], i): [string, Vec2[], number, number] => ['leaf-' + i, [a, b], 0.12, high]),
    ['rail', rail, 0.08, 1],
    ['low-wall', lowWall, 0.25, 0.5],
    ['yard-fence', yardFence, 0.36, 1.8],
    ['yard-stands', [yardStands[0], yardStands[9]], 0.75, 0.8],
    ['stands', [stands[0], stands[7]], 0.75, 0.8],
    // Low wall below the south end of the Sainsbury Centre
    [
      'yard',
      [
        [324.19, 441.85],
        [332.73, 437.25],
      ],
      0.22,
      1,
    ],
  ],
  solids: [
    ...Object.entries(piers).map(([name, [p, w, high]]): Solid => ['pier-' + name, square(p, w + 0.1), high]),
    ...lamps.map((p, i): Solid => ['lamp-' + i, square(p, 0.18), 6]),
    ...posts.map((p, i): Solid => ['post-' + i, square(p, 0.26), 1]),
    ...bollards.map((p, i): Solid => ['bollard-' + i, square(p, 0.18), 0.9]),
    ...signPosts.map((p, i): Solid => ['sign-' + i, square(lane(...p), 0.12), 2.6]),
    ['grit', square(grit, 0.56, gritTurn), 0.85],
    ['yard-pier', square(yardPier, 0.9), 2.1],
    ...yardBins.map((p, i): Solid => ['yard-bin-' + i, square(p, 0.7), 1.1]),
    ...cones.map((p, i): Solid => ['cone-' + i, square(p, 0.4), 0.8]),
    ['castle-bins', castleBins, 1.1],
    ...castleStair.map((p, i): Solid => ['castle-stair-' + i, square(p, 0.14), 3]),
    ...planters.map(([outline, high], i): Solid => ['planter-' + i, outline, high]),
    ...shrubs.map(([s, u, size], i): Solid => ['shrub-' + i, square(lane(s, u), 0.7 * size), 0.8 * size]),
    [
      'island',
      [lane(s - 1.3, u - 0.45), lane(s + 1.3, u - 0.45), lane(s + 1.3, u + 0.45), lane(s - 1.3, u + 0.45)],
      1,
    ],
    // Two pieces close each flight and leave the ramp clear.
    [
      'lower-0',
      [
        [358.5, 524.2],
        [356.9, 522.4],
        [362.3, 525.2],
        [361.5, 526.8],
      ],
      0.7,
    ],
    [
      'lower-1',
      [
        [361.5, 526.8],
        [362.3, 525.2],
        [365.7, 525.1],
        [366.4, 526.5],
      ],
      0.7,
    ],
    [
      'upper-0',
      [
        [354.7, 530],
        [351.8, 526.6],
        [353.4, 525.9],
        [355.7, 528.9],
      ],
      0.7,
    ],
    [
      'upper-1',
      [
        [354.7, 530],
        [355.7, 528.9],
        [358.2, 529.8],
        [357.55, 530.8],
      ],
      0.7,
    ],
    ...lodgeBeds.map(
      ([from, to], i): Solid => [
        'lodge-' + i,
        [lodge(from, 0.85), lodge(from, 0), lodge(to, 0), lodge(to, 0.85)],
        0.9,
      ]
    ),
    [
      'board',
      [
        [366.2, 515.3],
        [365.85, 513.95],
        [365.95, 513.9],
        [366.3, 515.25],
      ],
      1.6,
    ],
  ],
} satisfies PlacePlan
