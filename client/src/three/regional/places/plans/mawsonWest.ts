import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const near = (n: number) => Number(n.toFixed(2))

/** In front of King's Church: metres south along its front, then out towards Tenison Road. */
export const yard = (u: number, v: number): Vec2 => [
  near(1269.8 - 0.3728 * u - 0.9279 * v),
  near(588.5 + 0.9279 * u - 0.3728 * v),
]
/** On Wilkin Street: metres east from Mawson Road, then south of the middle of the road. */
export const lane = (u: number, v: number): Vec2 => [
  near(1171.9 + 0.9173 * u - 0.3981 * v),
  near(601.7 + 0.3981 * u + 0.9173 * v),
]

/** Front wall of the church between its piers, on both sides of the drive. */
export const front = 10.7
export const drive: Vec2 = [4, 9.4]
export const ends: Vec2 = [-3.1, 14.1]
export const churchWalls: Vec2[][] = [
  [yard(ends[0], front), yard(drive[0], front)],
  [yard(drive[1], front), yard(ends[1], front)],
]
export const north: Vec2[] = [yard(ends[0], front - 0.2), yard(ends[0], 0.4)]
export const south: Vec2[] = [yard(ends[1], front - 0.2), yard(ends[1], 7.7)]

/** Yard wall behind the houses on the north side of Wilkin Street. */
export const yards: Vec2[] = [lane(21.1, -3.15), lane(52.9, -3.25)]
/** Garage and gate between the public house and the corner house. */
export const garage = { from: 24.9, to: 31.9, front: 4.35, back: 9.6 }
export const gate: Vec2[] = [lane(31.9, 4.5), lane(34, 4.5)]
/** Ground in front of the four houses of Tenison Court. */
export const court: Vec2[] = [
  [1265.6, 655.2],
  [1275.7, 659.25],
  [1278, 658.55],
  [1288.2, 662.75],
  [1290.2, 657.6],
  [1279.4, 653.2],
  [1268.2, 652.6],
]
/** Low kitchen at the west end of the Salisbury Arms, outside its mapped outline. */
const kitchen: [Vec2, Vec2, Vec2, Vec2] = [lane(34.1, 4.15), lane(37.4, 4.15), lane(37.4, 10), lane(34.1, 10)]

export default {
  bounds: [1189, 580, 1292, 665],
  walls: [
    ['church-north', churchWalls[0], 0.34, 0.9],
    ['church-south', churchWalls[1], 0.34, 0.9],
    ['side', north, 0.24, 1.5],
    ['fence', south, 0.1, 1.5],
    ['yards', yards, 0.24, 2],
    ['gate', gate, 0.1, 2],
  ],
  solids: [
    [
      'garage',
      [
        lane(garage.from, garage.front),
        lane(garage.to, garage.front),
        lane(garage.to, garage.back),
        lane(garage.from, garage.back),
      ],
      2.7,
    ],
    ['kitchen', kitchen, 3],
  ],
} satisfies PlacePlan
