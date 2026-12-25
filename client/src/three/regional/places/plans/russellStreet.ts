import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
type Frame = (u: number, v: number) => Vec2

/** Metres along a front from its left corner, seen from the street, then out from it. */
const frame =
  ([x, z]: Vec2, [a, b]: Vec2): Frame =>
  (u, v) => [x + a * u - b * v, z + b * u + a * v]
const quad = (at: Frame, name: string, [u, U]: Vec2, [v, V]: Vec2, height: number): Solid => [
  name,
  [at(u, v), at(U, v), at(U, V), at(u, V)],
  height,
]

/** Cintra House, 12 to 18 Hills Road. The map leaves it out while it is being altered. */
export const cintra = frame([760, 703.5], [-0.4667, -0.8842])
export const cintraWide = 28.5
export const cintraDeep = 15.3
/** Railings at the back of the footway, which runs at a slight angle to the front. */
export const edge = (u: number) => cintra(u, 4.75 - u * 0.0255)
export const gate = { middle: 14.53, half: 2.9 }
const { middle, half } = gate
export const rails: Vec2[][] = [
  [edge(-1.7), edge(middle - half - 0.6)],
  [edge(middle + half + 0.6), edge(cintraWide - 0.1)],
]
export const piers = [-1.9, middle - half - 0.35, middle + half + 0.35].map((u) => edge(u))

/** Front of St George's Court on Russell Street, with its car park. */
export const george = frame([707.3, 830.4], [0.945, -0.3266])
/** First line of the car park, clear of the way from the street to the door. */
export const bays = { from: 15.2, wide: 2.75 }
const bay = (i: number, v: number) => george(bays.from + (i + 0.5) * bays.wide, v)
export const parked: [at: Vec2, paint: number][] = [
  [bay(0, 5.4), 0],
  [bay(1, 5.3), 3],
  [bay(4, 5.4), 5],
]

/** Low walls behind the footway, with the way in between them. */
export const lowWalls: Vec2[][] = [
  [
    [705.9, 842.9],
    [716.6, 838.97],
  ],
  [
    [722, 836.99],
    [739.7, 830.5],
  ],
]
/** Parking place in the yard beside the homes across the road. */
export const yardCar = { at: [743.7, 842.6] as Vec2, yaw: 0.31, paint: 2 }

/** Front of the college hostel on Russell Street. */
const hostel = frame([745.9, 826.9], [0.951, -0.309])

export default {
  bounds: [704, 675, 782, 855],
  trees: [
    // Behind the railings of the hostel, where photographs show rowans.
    [...hostel(4.4, 1.25), 7.5, 3.2, 'Sorbus'],
    [...hostel(11.6, 1.25), 8, 3.4, 'Sorbus'],
    [...hostel(20.8, 1.25), 6.5, 3, 'Sorbus'],
    [...hostel(33.4, 1.25), 7, 3.2, 'Sorbus'],
    // George IV Street and the lawn before Hanover Court. Heights from the survey.
    [708.2, 726.6, 7, 3.8],
    [704.2, 730.4, 6.8, 3.8],
    [713.3, 737.2, 5.2, 4],
    [707.1, 736.1, 4.8, 3],
    [720.4, 749, 8.8, 4],
    [724.4, 757.6, 7.4, 3.8],
    [716.4, 746, 7.6, 3.6],
    // Behind Cintra House
    [728.4, 696.4, 5.5, 5],
    [734, 711.8, 6.9, 3.8],
  ],
  walls: [
    ...rails.map((line, i): [string, Vec2[], number, number] => ['rails' + i, line, 0.2, 1.25]),
    ...lowWalls.map((line, i): [string, Vec2[], number, number] => ['low' + i, line, 0.3, 0.66]),
    ['rails-end', [cintra(cintraWide - 0.1, 0.2), edge(cintraWide - 0.1)], 0.15, 1.2],
  ],
  solids: [
    quad(cintra, 'cintra', [0, cintraWide], [-cintraDeep, 0], 19),
    quad(cintra, 'steps', [middle - half, middle + half], [0, 2.75], 1.5),
    ...piers.map((at, i) =>
      quad((u, v) => [at[0] + u, at[1] + v], 'pier' + i, [-0.35, 0.35], [-0.35, 0.35], 2.4)
    ),
    ...parked.map(([at], i) => quad((u, v) => [at[0] + u, at[1] + v], 'car' + i, [-1, 1], [-2.15, 2.15], 1.45)),
    quad((u, v) => [yardCar.at[0] + u, yardCar.at[1] + v], 'yard-car', [-1.1, 1.1], [-2.2, 2.2], 1.45),
  ],
} satisfies PlacePlan
