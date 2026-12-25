import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
type Spot = { x: number; z: number; yaw: number }

// Mapped axis of Great Eastern Street, w3959574, from Mill Road northwards.
const axis: Vec2[] = [
  [1677.5, 627.1],
  [1705, 569.7],
  [1712.5, 553],
  [1750.6, 429.7],
]
/**
 * A point s metres along the street and o to the right, which is east. Local +X
 * runs north along the street and local +Z east.
 */
export function beside(s: number, o: number): Spot {
  let i = 1
  const size = (j: number) => Math.hypot(axis[j][0] - axis[j - 1][0], axis[j][1] - axis[j - 1][1])
  const turn = (j: number) => Math.atan2(axis[j - 1][1] - axis[j][1], axis[j][0] - axis[j - 1][0])
  while (i < axis.length - 1 && s > size(i) + 0.005) s -= size(i++)
  // Both sides of a bend meet on its mitre.
  const bend = Math.abs(s - size(i)) < 0.01 && i < axis.length - 1
  const yaw = bend ? (turn(i) + turn(i + 1)) / 2 : turn(i),
    [u, v] = [Math.cos(turn(i)), -Math.sin(turn(i))]
  return {
    x: axis[i - 1][0] + u * s + Math.sin(yaw) * o,
    z: axis[i - 1][1] + v * s + Math.cos(yaw) * o,
    yaw,
  }
}
export const street = (s: number, o: number): Vec2 => {
  const { x, z } = beside(s, o)
  return [x, z]
}
/** Metres along the aisle of the car park from the bend at its entrance, then south of it. */
export const lot = (a: number, p: number): Vec2 => [
  1679.6 - 0.9298 * a + 0.3681 * p,
  599.3 + 0.3681 * a + 0.9298 * p,
]

/** Metres along the south wall of Eagle Yard from its west end, then out from it. */
export const yard = (u: number, out: number): Vec2 => [
  1674.6 + 0.908 * u - 0.4186 * out,
  592.9 + 0.4186 * u + 0.908 * out,
]

/** Middle, heading of the nose and paint of each parked car. */
export const cars: { at: Vec2; yaw: number; paint: number }[] = [
  // Runs of two or three beside the east kerb, with gaps for people to cross.
  ...(
    [
      [26.3, 1.9, 0],
      [31.2, 1.9, 6, 1],
      [37.9, 1.92, 3],
      [42.8, 1.9, 6],
      [47.7, 1.88, 2],
      [54.4, 1.9, 1, 1],
      [59.3, 1.92, 4],
      [64.2, 1.9, 0],
      [75.4, 1.88, 7, 1],
      [91, 1.9, 2, 1],
      [95.9, 1.9, 5],
      // Two on the west. Routes need the longer gap that each has opposite.
      [69.8, -1.93, 6, 1],
      [84.3, -1.93, 3, 1],
    ] as [s: number, o: number, paint: number, north?: 1][]
  ).map(([s, o, paint, north]) => ({
    at: street(s, o),
    yaw: beside(s, o).yaw + (north ? Math.PI / 2 : -Math.PI / 2),
    paint,
  })),
  // The bays of the car park. A positive offset lies south of the aisle.
  ...(
    [
      [6.2, -4.3, 3],
      [13.4, -4.2, 4, 1],
      [15.8, -4.4, 0],
      [4.6, 4.3, 2],
      [9.4, 4.2, 6, 1],
    ] as [a: number, p: number, paint: number, out?: 1][]
  ).map(([a, p, paint, out]) => ({
    at: lot(a, p),
    yaw: Math.atan2(0.3681, 0.9298) + (p > 0 === !out ? 0 : Math.PI),
    paint,
  })),
]
/** Box on the ground, by its middle, its length along `yaw` and its width. */
function slab(name: string, [x, z]: Vec2, yaw: number, long: number, wide: number, height: number): Solid {
  const [s, c] = [Math.sin(yaw), Math.cos(yaw)]
  const p = (u: number, v: number): Vec2 => [
    x + ((c * u) / 2) * long + ((s * v) / 2) * wide,
    z - ((s * u) / 2) * long + ((c * v) / 2) * wide,
  ]
  return [name, [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], height]
}

export const poles: Vec2[] = [
  [1695.4, 597.9],
  [1714, 558],
]
export const lamps: Vec2[] = [[1683.3, 605.5], street(60, -4.1)]
/** Station, offset and number of wheeled bins in a row. */
export const bins: [s: number, o: number, count: number][] = [
  [40.4, -4.4, 2],
  [52.2, -4.45, 2],
  [73.4, -4.3, 2],
]
/** Low wall and railing round the corner with Mill Road, from its south end. */
export const railing: Vec2[] = [
  [1675.2, 620.2],
  [1676, 619.3],
  [1676.9, 617.4],
  [1683.2, 604.2],
]
/** The post and the free end of the height bar. */
export const bar: Vec2[] = [
  [1683.05, 603.75],
  [1681.65, 606.7],
]
/** One-storey rooms behind the rows, by station and offset. The mapped outlines leave them out. */
export const wings: Record<string, [s: Vec2, o: Vec2]> = {
  w842260815: [
    [43.7, 46.1],
    [-11.65, -14.4],
  ],
  w842260813: [
    [52.1, 54.5],
    [-11.69, -14.5],
  ],
  w842260811: [
    [60.5, 62.9],
    [-11.72, -14.5],
  ],
  w842260809: [
    [69.1, 71.5],
    [-11.56, -14.4],
  ],
  w842260805: [
    [89.4, 91.8],
    [-12.65, -15.2],
  ],
  w842260761: [
    [43.9, 46.3],
    [11.62, 14.4],
  ],
  w842260763: [
    [53.2, 55.6],
    [11.68, 14.4],
  ],
  w842260765: [
    [60.3, 62.7],
    [11.71, 14.6],
  ],
  w842260767: [
    [71.7, 74],
    [11.96, 14.8],
  ],
  w842260729: [
    [84.8, 87.2],
    [12.43, 15.2],
  ],
  w842260731: [
    [92.9, 95.3],
    [12.3, 15.1],
  ],
}

// The first word of each name tells ../greatEasternStreet.ts what to draw.
export const walls: NonNullable<PlacePlan['walls']> = [
  ['rail', railing, 0.3, 1.35],
  // Play area, open to the car park at its south-east corner.
  [
    'hoops-east',
    [
      [1653, 592.6],
      [1656.9, 592.3],
      [1657.9, 599.9],
    ],
    0.08,
    1,
  ],
  [
    'hoops-south',
    [
      [1657.25, 602.05],
      [1652.3, 604.15],
    ],
    0.08,
    1,
  ],
  // Front garden of the flats, open at the path.
  ['brick-flats', [lot(5.4, -7.2), lot(10, -7.2)], 0.22, 0.95],
  ['brick-flats-west', [lot(12, -7.2), lot(19.2, -7.2)], 0.22, 0.95],
  ['board-yard', [street(37.7, -17.7), street(41.5, -22.4)], 0.1, 1.8],
  [
    'board-rear',
    [street(41.7, -22.6), street(63.65, -22.6), street(81.96, -22.6), street(91.8, -22.6)],
    0.1,
    1.8,
  ],
  ...[46.1, 54.5, 62.9, 71.5, 87.7].map((s): [string, Vec2[], number, number] => [
    'board-plot-' + s,
    [street(s + 0.06, -14.6), street(s + 0.06, -22.5)],
    0.1,
    1.6,
  ]),
]

export default {
  bounds: [1650, 533, 1724, 627],
  homes: [
    'w842260806',
    'w1191473856',
    'w133964149',
    'w842260815',
    'w842260814',
    'w842260813',
    'w842260812',
    'w842260811',
    'w842260810',
    'w842260809',
    'w842260808',
    'w842260771',
    'w133964152',
    'w842260805',
    'w842260759',
    'w842260760',
    'w842260761',
    'w842260762',
    'w842260763',
    'w842260764',
    'w842260765',
    'w842260766',
    'w842260767',
    'w842260768',
    'w842260769',
    'w842260729',
    'w842260730',
    'w842260731',
    'w842260732',
  ],
  // Surveyed crowns. The two planes hang over the railing and the car park.
  trees: [
    [1675, 616, 16, 12, 'Platanus'],
    [1664, 611.5, 14, 10, 'Platanus'],
    [1655, 591, 15, 4.5, 'Taxus'],
    [1678, 550, 13, 6],
    [1727, 607, 6.5, 4],
    [1734, 582, 7.5, 4],
    [1740, 560, 9, 5.5],
  ],
  walls,
  solids: [
    ...cars.map(({ at, yaw }, i) => slab('car-' + i, at, yaw - Math.PI / 2, 4.2, 1.75, 1.45)),
    ...poles.map((at, i) => slab('pole-' + i, at, 0, 0.26, 0.26, 8)),
    ...lamps.map((at, i) => slab('lamp-' + i, at, 0, 0.18, 0.18, 6)),
    slab('height-bar', bar[0], 0, 0.2, 0.2, 2.1),
    ...bins.map(([s, o, n], i) => slab('bins-' + i, street(s, o), beside(s, o).yaw, n * 0.66, 0.72, 1.1)),
    slab('cycles', street(16.9, 2.25), beside(17, 0).yaw, 2.5, 1.7, 1),
    ...[14.5, 19.3].map((s, i) => slab('bollard-' + i, street(s, 2.25), beside(s, 0).yaw, 0.2, 0.2, 1)),
    ['bed', [yard(5.9, 0.1), yard(12.2, 0.1), yard(12.2, 0.95), yard(5.9, 0.95)], 1],
    slab('pampas', [1674, 594.9], 0, 0.8, 0.8, 2),
    slab('bench', [1653.9, 598.2], 1.2, 1.7, 0.5, 0.8),
    ...Object.entries(wings).map(
      ([id, [[s, S], [o, O]]]): Solid => [
        'wing-' + id,
        [street(s, o), street(S, o), street(S, O), street(s, O)],
        2.6,
      ]
    ),
  ],
} satisfies PlacePlan
