import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Front boundary, three metres behind the middle of the shared path. */
const front = (x: number, out = 3): Vec2 => [x, 739.4 - (x - 145) * 0.07897 + out]
export const piers: Vec2[] = [
  front(149),
  front(160),
  front(171),
  front(182),
  front(193),
  front(202.4),
  front(210),
  front(211.8),
]
/** Low brick wall with railings before the car park. */
export const railed: Vec2[] = [front(149.4), front(202)]
/** Low wall with a clipped hedge behind it at the lodge. */
export const lodge: Vec2[] = [front(212.2), front(228.6)]
export const clipped: Vec2[] = [front(212.6, 3.75), front(228.2, 3.75)]
/** High wall of pale brick before North House. */
export const high: Vec2[] = [front(228.8), front(283.5)]
/** Creeper on the pool's gable. */
export const creeper: Vec2[] = [
  [151.9, 747.72],
  [165.8, 748.16],
]
export const behind: Vec2[] = [front(150.5, 4), front(201, 4)]

export default {
  bounds: [146, 730, 285, 755],
  walls: [
    ['railed', railed, 0.35, 1.5],
    ['lodge', lodge, 0.35, 0.9],
    ['clipped', clipped, 0.9, 1.9],
    ['high', high, 0.34, 2.3],
    ['creeper', creeper, 0.35, 3],
    ['behind', behind, 0.8, 1.2],
    ...piers.map(([x, z], i): [string, Vec2[], number, number] => [
      'pier-' + i,
      [
        [x - 0.3, z],
        [x + 0.3, z],
      ],
      0.6,
      1.9,
    ]),
  ],
} satisfies PlacePlan
