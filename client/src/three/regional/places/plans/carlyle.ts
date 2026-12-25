import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Grounds of Henry Giles House, Carlyle House and Grasmere Gardens.
// U runs along the office front on Chesterton Road from its west corner and V
// into the block, square to it. The mapped walls and the car park follow both.
const [cos, sin] = [0.7256, 0.6881]
export const yaw = Math.atan2(sin, cos)
export const office = (u: number, v: number): Vec2 => [219.7 + u * cos - v * sin, -1040.8 - u * sin - v * cos]

/** Low wall behind the mapped footway, from the entrance to the lane at the east end. */
export const forecourt: Vec2[] = [
  [224.4, -1039.5],
  [250.6, -1050.9],
]
/** Paths from the doors of the four stair towers to the edge of the road, an estimate. */
export const spurs: [door: Vec2, road: Vec2][] = [
  [
    [157.6, -1161.4],
    [154.4, -1172.4],
  ],
  [
    [186.4, -1162.7],
    [187.9, -1167.6],
  ],
  [
    [216.6, -1145.7],
    [219.5, -1148.3],
  ],
  [
    [139.1, -1145.2],
    [133.7, -1148.4],
  ],
]
/** Parked cars as U, V and paint. They stand across the bays. */
export const cars: [u: number, v: number, paint: number][] = [
  [47, 30.3, 2],
  [47, 47.8, 0],
  [57.1, 35.3, 5],
  [61.5, 40.3, 1],
  [70.2, 52.8, 4],
]
const car = (name: string, u: number, v: number): NonNullable<PlacePlan['solids']>[number] => [
  name,
  [office(u - 2.15, v - 0.9), office(u + 2.15, v - 0.9), office(u + 2.15, v + 0.9), office(u - 2.15, v + 0.9)],
  1.45,
]

export default {
  bounds: [132, -1174, 264, -1033],
  homes: ['w136618765', 'w890382554', 'w890382555', 'w890382556', 'w890382557', 'w890382558'],
  // The garden inside the crescent has old trees in a photograph of 2024 or later. The
  // others stand for the bare ones in the view of 2000, among them the silver birch on
  // Carlyle Road which the draft local plan of 2026 wants kept. All positions are estimates.
  trees: [
    [172.5, -1134.5, 14, 8, 'Tilia'],
    [180.5, -1131, 15, 9, 'Tilia'],
    [187.5, -1136, 12, 7, 'Tilia'],
    [205.5, -1043.8, 9, 5, 'Tilia'],
    [193, -1057.4, 10, 5, 'Betula'],
  ],
  walls: [['forecourt', forecourt, 0.25, 0.65]],
  solids: cars.map(([u, v], i) => car('car-' + i, u, v)),
} satisfies PlacePlan
