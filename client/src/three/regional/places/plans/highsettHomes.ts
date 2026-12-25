import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'
import { block, frame } from './hillsRoadEast'

/** Fronts of the terraces, left to right as seen from outside, then out from the wall. */
export const fronts = {
  /** Numbers 55 to 59, 63 to 67 and 68 to 70, with walls between open forecourts. */
  north: frame([1008.8, 863.8], [1014.5, 840]),
  south: frame([996, 920.9], [1001.6, 896.7]),
  east: frame([1023.4, 885.2], [1020.2, 898.2]),
  /** Numbers 60 to 62, behind one yard wall. */
  middle: frame([993.1, 882.6], [1008.7, 886.2]),
  /** Numbers 71 to 76, with drives and beds. */
  long: frame([1010.4, 915.9], [1038.7, 923]),
  /** The two-storey houses 82 to 85 and 77 to 81, behind walls with an opening to each door. */
  upper: frame([1058.5, 895.6], [1054.3, 914.6]),
  lower: frame([1058.7, 917.3], [1052.8, 943]),
  /** The boarded houses of Phase II. */
  west: frame([966.7, 799.4], [981.8, 828.5]),
  path: frame([999.8, 812.7], [1044.6, 816.2]),
}
/** The end of the road past the garages, east, then to its south side. */
export const close = frame([986.5, 920.9], [1043.8, 934.7])
export const garages = { from: 1.5, to: 48.3, front: 7.4, back: 12.6 }

type Wall = NonNullable<PlacePlan['walls']>[number]
type Front = ReturnType<typeof frame>
const fins = (name: string, at: Front, w: number, n: number, out: number): Wall[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const s = Math.min(w - 0.15, Math.max(0.15, (w * i) / n))
    return [name + i, [at(s, 0.1), at(s, out)], 0.3, 1.75]
  })
/** A wall along the front with a gap from s to S for each door, and a return at both ends. */
const yard = (name: string, at: Front, w: number, out: number, gaps: Vec2[]): Wall[] => {
  const stops = [0, ...gaps.flat(), w]
  const runs = Array.from({ length: stops.length / 2 }, (_, i): Vec2 => [stops[2 * i], stops[2 * i + 1]])
  return [
    ...runs.map(([s, S], i): Wall => [name + i, [at(s, out), at(S, out)], 0.25, 1.75]),
    [name + 'left', [at(0.12, 0.1), at(0.12, out)], 0.25, 1.75],
    [name + 'right', [at(w - 0.12, 0.1), at(w - 0.12, out)], 0.25, 1.75],
  ]
}
/** Openings before the doors. The recess lies on the right of a home, or on its left where `flip` says so. */
const gaps = (w: number, homes: string[]) =>
  homes.map((order, i): Vec2 => {
    const m = w / homes.length,
      s = (i + (order === 'BR' ? 0.82 : 0.18)) * m
    return [s - 0.6, s + 0.8]
  })
export const orders = {
  north: ['RB', 'RB', 'BR', 'RB', 'BR'],
  south: ['RB', 'BR', 'RB', 'RB', 'RB'],
  east: ['BR', 'RB', 'BR'],
  middle: ['BR', 'BR', 'RB'],
  long: ['BR', 'BR', 'BR', 'BR', 'RB', 'BR'],
  upper: ['BR', 'BR', 'BR', 'BR'],
  lower: ['BR', 'BR', 'RB', 'BR', 'BR'],
}
export const brickWalls: Wall[] = [
  ...fins('north', fronts.north, 24.5, 5, 5.2),
  ...fins('south', fronts.south, 24.8, 5, 2.1),
  ...fins('east', fronts.east, 13.4, 3, 4.6),
  ...yard('middle', fronts.middle, 16, 2.2, [[0.5, 1.5]]),
  ...yard('upper', fronts.upper, 19.5, 3.3, gaps(19.5, orders.upper)),
  ...yard('lower', fronts.lower, 26.4, 3.3, gaps(26.4, orders.lower)),
]
export const hedges: Wall[] = [
  // Copper beech at the north end of 59 and along the path to Tenison Avenue.
  ['beech', [fronts.north(25.6, -2), fronts.north(25.6, 5)], 0.9, 1.5],
  ['path', [fronts.path(3.5, 4.3), fronts.path(43, 4.6)], 0.8, 1.2],
  // Behind the gardens of 55 to 59, towards the communal lawn.
  [
    'lawn',
    [
      [999.6, 840],
      [994.6, 853.4],
      [996, 865],
    ],
    0.9,
    1.6,
  ],
]
export const cars: [at: Vec2, yaw: number, paint: number][] = [
  [fronts.long(6.3, 3.4), -0.24, 1],
  [fronts.long(21, 3.4), 2.9, 5],
]
const side = (s: number, o: number) => close(s, o)

export default {
  bounds: [962, 797, 1062, 948],
  homes: [
    'w134796145',
    'w134796143',
    'w134696816',
    'w134696835',
    'w134696821',
    'w134696842',
    'w134696826',
    'w134696844',
    'w134696832',
  ],
  // The roadway runs straight up to the forecourts and the garages.
  ways: ['w4235431'],
  unraised: ['w4235431'],
  trees: [
    // Round the great lawn: copper beech, conifers and limes.
    [975.5, 848.5, 14, 10, 'Fagus'],
    [986, 843.5, 12, 8, 'Fagus'],
    [989.5, 861, 13, 7, 'Pinus'],
    [986.5, 872, 14, 7, 'Pinus'],
    [964.5, 893, 13, 9, 'Tilia'],
    [974, 907.5, 12, 9, 'Acer'],
    [961.5, 852.5, 12, 9, 'Tilia'],
    // Phase II
    [961.8, 817, 11, 8, 'Tilia'],
    [971, 842.5, 10, 7, 'Acer'],
    [1003.8, 829.6, 11, 9, 'Carpinus'],
    // Along the road and in the forecourts
    [1018.3, 846.5, 8.5, 6.5, 'Catalpa'],
    [1000.6, 911, 9, 7, 'Catalpa'],
    [1033.4, 877.6, 12, 8, 'Tilia'],
    [1015, 902.3, 8, 5, 'Betula'],
    [1030.8, 927.2, 7, 4.5, 'Acer'],
    // The small lawn before 82 to 85
    [1043.9, 905.6, 5.5, 5.5, 'Malus'],
    [1036.6, 899.6, 12, 7, 'Acer'],
  ],
  walls: [...brickWalls, ...hedges],
  solids: [
    block(side, 'garages', [garages.from, garages.to], [garages.front, garages.back], 2.6),
    ...cars.map(([[x, z], yaw], i): NonNullable<PlacePlan['solids']>[number] => {
      const at = (u: number, v: number): Vec2 => [
        x + u * Math.cos(yaw) + v * Math.sin(yaw),
        z - u * Math.sin(yaw) + v * Math.cos(yaw),
      ]
      return ['car-' + i, [at(-0.9, -2.1), at(0.9, -2.1), at(0.9, 2.1), at(-0.9, 2.1)], 1.45]
    }),
  ],
} satisfies PlacePlan
