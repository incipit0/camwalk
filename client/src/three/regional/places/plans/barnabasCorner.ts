import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres along Mill Road from its bend at the churchyard, then south of its axis. */
export const mill = (s: number, n: number): Vec2 => [
  1384.3 + 0.8457 * s - 0.5336 * n,
  463.6 + 0.5336 * s + 0.8457 * n,
]
type Wall = NonNullable<PlacePlan['walls']>[number]
type Solid = NonNullable<PlacePlan['solids']>[number]
/** A solid with its long side parallel to a direction in the map. */
const block = (
  name: string,
  [x, z]: Vec2,
  wide: number,
  deep: number,
  height: number,
  [u, v]: Vec2 = [0.8457, 0.5336]
): Solid => {
  const at = (a: number, b: number): Vec2 => [
    x + (u * a * wide - v * b * deep) / 2,
    z + (v * a * wide + u * b * deep) / 2,
  ]
  return [name, [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], height]
}

export const churchWalls: Vec2[][] = [
  [
    [1371, 461.3],
    [1377, 465.1],
  ],
  [
    [1382.4, 468.5],
    [1408.5, 485],
    [1412, 489.5],
    [1413.5, 493.3],
  ],
]
export const cornerHedge: Vec2[] = [
  [1403.6, 483.2],
  [1407.7, 485.8],
  [1411, 490],
  [1412.4, 493],
]
export const ditchburnRails: Vec2[][] = [
  [
    [1348.2, 432.1],
    [1352.6, 434.9],
    [1355.6, 437],
  ],
  [
    [1357.1, 438.1],
    [1374.5, 450.4],
    [1376.7, 451.8],
  ],
]
export const yardWalls: Vec2[][] = [
  [
    [1406.7, 515.4],
    [1405.2, 519.2],
  ],
  [
    [1403.8, 522.8],
    [1399.5, 533.6],
  ],
]
/** Green rails round the small playground, with the gate in the longest side. */
export const playRails: Vec2[][] = [
  [
    [1441, 464.3],
    [1438.5, 463.7],
    [1439.6, 459.6],
  ],
  [
    [1440, 458.1],
    [1441.6, 452.2],
    [1455.8, 456],
    [1452.7, 468.3],
    [1447.3, 466.9],
  ],
]
export const planters: Vec2[] = [mill(65.6, -6.5), mill(76.1, -6.45)]
/** Cycle stands along the east side of the path from the car park. */
export const stands = Array.from({ length: 6 }, (_, i): Vec2 => [1455.8 - i * 0.45, 486.2 + i])
/** Shrubs in the churchyard: position, then size. Each spreads 0.6 of its size and stays off the path. */
export const shrubs: [Vec2, number][] = [
  [mill(4.6, 6.3), 1.4],
  [mill(8.2, 6.5), 1.7],
  [mill(12.2, 6.5), 1.6],
  [mill(15.8, 7), 1.9],
  [mill(19, 7.4), 1.5],
  [[1396.6, 488.2], 0.9],
  [[1399.3, 489.9], 0.8],
  [[1370.2, 463.6], 1.4],
  [[1360.6, 490.5], 1.5],
  [[1357, 495.6], 1.2],
]
/** Cars nose to the walls: position, heading, paint. */
export const cars: [Vec2, number, number][] = [
  [[1452.7, 474.6], -1.843, 6],
  [[1452, 477.1], -1.843, 4],
  [[1462.2, 475.2], 1.289, 1],
  [[1460.7, 480.4], 1.289, 2],
]
/** Post box pier, telephone panel and cabinets beside the Bath House. */
export const street = {
  post: [1433.1, 485.2] as Vec2,
  phone: [1434.2, 487.9] as Vec2,
  cabinet: [1431.95, 484.25] as Vec2,
  power: [1413.6, 489.3] as Vec2,
}
const hedgeBack = (line: Vec2[]): Vec2[] => line.map(([x, z]) => [x + 0.3, z - 0.45])
export const ditchburnHedges = ditchburnRails.map(hedgeBack)

export default {
  bounds: [1346, 398, 1481, 536],
  homes: ['w905423660', 'w134751135', 'w134949674', 'w134949676', 'w134415809', 'w134415811', 'w134565683'],
  trees: [
    [1442.5, 491.5, 13, 7, 'Tilia'],
    [1355, 503, 11, 9],
    [1363, 513, 9, 7],
    [1367.4, 467.6, 7, 2.4, 'Cupressus'],
    [1370.2, 465.8, 7.4, 2.4, 'Cupressus'],
    [1373.6, 464.9, 9, 5.5],
    [1350, 409, 12, 9],
    [1366, 439, 12, 6, 'Carpinus'],
  ],
  walls: [
    ...churchWalls.map((line, i): Wall => ['church-' + i, line, 0.3, 0.8]),
    ['hedge', cornerHedge, 0.9, 1.3],
    ...ditchburnRails.map((line, i): Wall => ['rail-' + i, line, 0.1, 1.2]),
    ...ditchburnHedges.map((line, i): Wall => ['privet-' + i, line, 0.6, 1.3]),
    ...yardWalls.map((line, i): Wall => ['yard-' + i, line, 0.25, 1.1]),
    ...playRails.map((line, i): Wall => ['play-' + i, line, 0.08, 1.2]),
  ],
  solids: [
    ...planters.map((at, i) => block('planter-' + i, at, 4, 1.2, 0.55)),
    ...shrubs.map(([at, size], i) => block('shrub-' + i, at, size * 0.8, size * 0.8, size)),
    ...cars.map(([at], i) => block('car-' + i, at, 4.3, 1.8, 1.45, [0.963, 0.269])),
    block('post', street.post, 0.8, 0.7, 1.7),
    block('phone', street.phone, 0.95, 0.95, 2.4),
    block('cabinet', street.cabinet, 0.4, 1, 1.2, [0.963, 0.269]),
    block('power', street.power, 0.4, 0.9, 1.3, [0.92, 0.39]),
    block('frame', [1449.6, 460.2], 3.6, 1.6, 2.4, [0.967, 0.255]),
    block('bicycles', [1454.7, 488.7], 6.4, 1.6, 1, [-0.411, 0.912]),
    block('seat', mill(63.4, -8.9), 1.8, 0.6, 0.9),
    // Buttresses that stand out from the mapped walls beside the churchyard path.
    ...[4.68, 8.83].map((u) => {
      const s = 40.7 - u
      return block(
        'buttress-' + u,
        [1364 + 0.8429 * s + 0.5381 * 7, 477 + 0.5381 * s - 0.8429 * 7],
        0.75,
        0.9,
        5,
        [0.8429, 0.5381]
      )
    }),
  ],
} satisfies PlacePlan
