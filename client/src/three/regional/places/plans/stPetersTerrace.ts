import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
type Solid = [name: string, outline: Quad, height: number]

/** Bearing of the terrace, for local +X north along it and +Z out to the street. */
export const yaw = 2.0532
const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
/** Map point from metres north along the front of the terrace, then metres out from it. */
export const front = (u: number, v: number): Vec2 => [262.1 + u * c + v * s, 592.7 - u * s + v * c]

/** Low wall with railings along Trumpington Street, then round the corner to the north gate. */
export const rails: Vec2[][] = [
  [front(-5.55, 18.66), front(-0.11, 20.26), front(7.15, 21.02)],
  [
    front(8.15, 21.12),
    front(14.13, 21.74),
    front(35.92, 23.67),
    front(40.7, 24.02),
    front(62.3, 24.18),
    front(63.75, 22.7),
    front(63.95, 8.9),
  ],
]
/** Evergreens behind the railings, from south to north. Gaps lie under the larger crowns. */
export const hedges: Vec2[][] = [
  [front(9, 20.1), front(14, 20.65), front(28.5, 21.95)],
  [front(31.5, 22.2), front(35.9, 22.6), front(40.7, 22.95), front(47.5, 23)],
  [front(50.5, 23.05), front(60.8, 23.1)],
]
/** Area railings between the flights and the porches, returned to the wall beside each. */
const run = (u: number, U: number): Vec2[] => [front(u, 0.15), front(u, 1.42), front(U, 1.42), front(U, 0.15)]
export const areas: Vec2[][] = [
  run(0.05, 5.75),
  run(9.55, 15.72),
  run(17.92, 24.9),
  run(27.1, 29.85),
  run(34.35, 37.12),
  run(39.33, 46.3),
  run(48.5, 54.7),
  [front(58.55, 0.15), front(58.55, 1.42), front(61.3, 1.42)],
]
/** Taller railing round the corner window, beside the gate. */
export const tallRail: Vec2[] = [
  front(61.3, 1.42),
  front(62.9, 1.46),
  front(63.6, 1.3),
  front(64.05, 0.85),
  front(64.12, 0.1),
]
export const bollards = Array.from({ length: 21 }, (_, i) => front(1.6 + i * 3, 3.6))
export const stands = Array.from({ length: 6 }, (_, i) => front(8.7 + i * 0.95, 9.15))
/** Middle, bearing and paint of the cars south of the lawn. */
export const cars: [Vec2, number, number][] = [
  [front(0.6, 15.3), yaw, 0],
  [front(3.3, 15.2), yaw, 5],
  [front(-3.4, 9.2), yaw - Math.PI / 2, 3],
]
export const cabinet = front(21, 22.92)
/** Old lantern column on the edge of the lawn. */
export const lantern = front(52, 8.75)
/** Gate posts of the drive, with the free end of each open leaf. */
export const gate: [post: Vec2, end: Vec2][] = [
  [front(64.05, 4.25), front(61.95, 4.12)],
  [front(64.05, 8.6), front(61.95, 8.62)],
]

/** Old garden wall on the engineers' lane. The path to the lawn passes between its parts. */
export const gardenWalls: Vec2[][] = [
  [
    [274.4, 596.9],
    [264.2, 598.9],
    [251.2, 601.7],
    [238.1, 604.8],
  ],
  [
    [236.1, 605.3],
    [226.4, 607.6],
  ],
]
/** Shrubs under the trees along the north side of the lane. */
export const belt: Vec2[] = [
  [118, 635.6],
  [134, 631.6],
  [157, 626.1],
  [160, 623.4],
  [180, 618.4],
]
/** Yard gates by the tower: hinge and free end of each leaf, open against the walls. */
export const yardGates: [Vec2, Vec2][] = [
  [
    [180.72, 562.28],
    [179.15, 563.2],
  ],
  [
    [179.95, 558.6],
    [179.25, 556.75],
  ],
]
export const yardPiers: Vec2[] = [
  [180.92, 562.02],
  [179.85, 558.9],
]
export const bins: Vec2[] = [
  [178.55, 565.1],
  [178.55, 566.5],
]

const box = ([x, z]: Vec2, w: number, d: number, turn: number): Quad => {
  const at = (a: number, b: number): Vec2 => [
    x + a * Math.cos(turn) + b * Math.sin(turn),
    z - a * Math.sin(turn) + b * Math.cos(turn),
  ]
  return [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)]
}

const steps = [
  'w157556200',
  'w157556203',
  'w157556204',
  'w157556206',
  'w157556208',
  'w157556221',
  'w157556223',
  'w157556231',
  'w157556240',
]
export default {
  bounds: [114, 523, 286, 640],
  homes: [
    'w136336452',
    'w136336454',
    'w157556175',
    'w157556176',
    'w157556177',
    'w157556178',
    'w157556179',
    'w157556180',
  ],
  ways: ['w4275819', 'w157556188', 'w157556245', ...steps],
  unraised: ['w4275819'],
  closed: steps,
  trees: [
    [277.2, 581.2, 17, 9, 'Aesculus'],
    [269.4, 595, 11.5, 8],
    [272.4, 586.6, 8, 5],
    [260.4, 541.4, 18, 9],
    [266.4, 556.5, 13, 5, 'Taxus'],
    [270.8, 566.4, 9, 6, 'Taxus'],
    [259.6, 551, 5, 5],
    [193, 582, 16.6, 7],
    [199.5, 580, 16, 9],
    [201, 586.4, 16.7, 7],
    [182.5, 585, 5.4, 3, 'Betula'],
    [207, 594, 12.8, 5],
    [204, 596.5, 12.5, 4],
    [210.5, 598.5, 11.4, 4],
    [144, 591, 16.9, 6],
    [157, 607, 13.8, 4],
    [169, 606.5, 12.3, 6],
    [172, 616, 5.5, 5],
    [134, 624.5, 13.9, 7],
    [133, 617, 5.6, 5],
    [122, 615, 9.6, 5],
    [166, 612.4, 5, 6],
    [152, 611, 5.7, 5],
    [144, 555, 8.9, 5],
    [218.4, 562.3, 8.6, 5],
    [229.3, 584.1, 6.2, 6],
    [218.6, 574.8, 6, 4],
  ],
  walls: [
    // Everything against the front of the terrace: areas, flights and porches
    ['front', [front(0, 0.74), front(64.2, 0.74)], 1.5, 1.3],
    ...rails.map((line, i): [string, Vec2[], number, number] => ['street-' + i, line, 0.36, 2.1]),
    ['wicket', [front(7.15, 21.02), front(8.15, 21.12)], 0.12, 2],
    ...hedges.map((line, i): [string, Vec2[], number, number] => ['hedge-' + i, line, 1.3, 2]),
    ...gardenWalls.map((line, i): [string, Vec2[], number, number] => ['garden-' + i, line, 0.34, 2.4]),
    ...gate.map(([a, b], i): [string, Vec2[], number, number] => ['leaf-' + i, [a, b], 0.14, 2.3]),
    ...yardGates.map(([a, b], i): [string, Vec2[], number, number] => ['yard-' + i, [a, b], 0.1, 2.3]),
    ['belt', belt, 1.7, 2],
  ],
  solids: [
    ...gate.map(([p], i): Solid => ['post-' + i, box(p, 0.42, 0.42, yaw), 2.7]),
    ...bollards.map((p, i): Solid => ['bollard-' + i, box(p, 0.24, 0.24, yaw), 0.8]),
    ...cars.map(([p, turn], i): Solid => ['car-' + i, box(p, 1.8, 4.3, turn), 1.4]),
    ['stands', box(front(11.1, 9.15), 5.6, 1.7, yaw), 1],
    ['cabinet', box(cabinet, 1, 0.5, yaw), 1.2],
    ['lantern', box(lantern, 0.24, 0.24, yaw), 3],
    ...yardPiers.map((p, i): Solid => ['pier-' + i, box(p, 0.46, 0.46, 0), 2.4]),
    ...bins.map((p, i): Solid => ['bin-' + i, box(p, 1.1, 1.2, 0), 1.3]),
    ['back-steps', box(front(33.8, -13), 1.5, 1.2, yaw), 0.5],
    [
      'tower-steps',
      [
        [164.5, 566.95],
        [169.15, 566.95],
        [169.15, 567.95],
        [164.5, 567.95],
      ],
      0.8,
    ],
    [
      'tower-door',
      [
        [164.45, 567.9],
        [166.45, 567.9],
        [166.45, 572.25],
        [164.45, 572.25],
      ],
      1.2,
    ],
  ],
} satisfies PlacePlan
