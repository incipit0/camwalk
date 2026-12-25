import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
type Solid = [name: string, outline: Quad, height: number]

/** Bearing of the entrance front of the Gurdon Institute. */
export const yaw = 2.0025
const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
/** Map point from metres north along the entrance front, then metres out from it. */
export const court = (u: number, v: number): Vec2 => [385.8 + u * c + v * s, 597.2 - u * s + v * c]

const rect = (u: number, U: number, v: number, V: number): Quad => [
  court(u, v),
  court(U, v),
  court(U, V),
  court(u, V),
]
/** Planting either side of the flight: south, north, west and east limits from the front. */
export const beds: [number, number, number, number][] = [
  [0.7, 6.5, 6.6, 9.6],
  [16.2, 21.8, 8.6, 11.4],
]
export const lamps = [court(5.2, 11.2), court(15.4, 11.9)]
export const bollards = [1.6, 5, 8.4, 11.8, 15.2, 18.6].map((u) => court(u, 15.75))
/** Cycle stands along the wing south of the court. */
export const stands = Array.from({ length: 8 }, (_, i) => court(-0.55, 7 + i * 0.95))
/** Stands and rail by the northern forecourt, beside the Sanger Building. */
export const northStands = Array.from({ length: 4 }, (_, i) => court(62.6, -3.6 - i * 0.95))
export const northRail: Vec2[] = [court(62.4, -8.4), court(62.4, -17.6)]

export default {
  bounds: [342, 540, 403, 600],
  ways: ['w134022516', 'w134022521', 'w134022527'],
  trees: [
    [393.9, 582, 6, 3],
    [394.6, 590.4, 6, 3],
    [409, 620.6, 8.9, 5],
    [406, 625.2, 7, 5],
  ],
  walls: [['north-rail', northRail, 0.1, 1.1]],
  solids: [
    ['terrace', rect(0.2, 7, 0, 1.65), 2],
    ['flight', rect(6.8, 14, 0, 3.5), 2],
    ['ramp', rect(13.8, 20.5, 0, 1.65), 2],
    ...beds.map(([u, U, v, V], i): Solid => ['bed-' + i, rect(u, U, v, V), 0.7]),
    ...lamps.map(
      (p, i): Solid => [
        'lamp-' + i,
        [
          [p[0] - 0.1, p[1] - 0.1],
          [p[0] + 0.1, p[1] - 0.1],
          [p[0] + 0.1, p[1] + 0.1],
          [p[0] - 0.1, p[1] + 0.1],
        ],
        5,
      ]
    ),
    ...bollards.map(
      (p, i): Solid => [
        'bollard-' + i,
        [
          [p[0] - 0.09, p[1] - 0.09],
          [p[0] + 0.09, p[1] - 0.09],
          [p[0] + 0.09, p[1] + 0.09],
          [p[0] - 0.09, p[1] + 0.09],
        ],
        1,
      ]
    ),
    ['stands', rect(-0.95, -0.15, 6.8, 13.9), 0.9],
    ['north-stands', rect(62.2, 63, -6.7, -3.3), 0.9],
  ],
} satisfies PlacePlan
