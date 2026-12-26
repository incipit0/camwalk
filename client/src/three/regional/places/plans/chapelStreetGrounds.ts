import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Chapel Street. Stations of the two arms of w4008114 about the head of
// w302513143. A positive offset is towards the chapel and tower gardens.
function fromLane(dx: number, dz: number) {
  const length = Math.hypot(dx, dz)
  return (s: number, offset: number): Vec2 => [
    1553.4 + (s * dx - offset * dz) / length,
    -1479.3 + (s * dz + offset * dx) / length,
  ]
}
export const south = fromLane(20, 30.5)
export const north = fromLane(31, 39.3)
export const drive = fromLane(-68, 64.9)

// The short timber gateway stands south of the drive. Heights, wall line,
// the two picnic circles and the shrub beds are estimates. The south end
// picks up the Glebe wall in chestertonChurchyard at the same height.
export const tables: Vec2[] = [
  [1535.36, -1434.37],
  [1547.67, -1443.17],
]
const seats: NonNullable<PlacePlan['solids']> = tables.map(([x, z], i) => [
  'table' + i,
  [
    [x - 1.031, z - 1.031],
    [x + 1.031, z - 1.031],
    [x + 1.031, z + 1.031],
    [x - 1.031, z + 1.031],
  ],
  0.786,
])
export default {
  bounds: [1480, -1496, 1569, -1414],
  walls: [
    ['drive-end', [south(6.568, 3.42), south(8.206, 3.42)], 0.39, 1.594],
    ['timber-left', [south(8.206, 3.42), south(8.206, 4.474)], 0.158, 1.804],
    ['timber-right', [south(10.586, 3.42), south(10.586, 4.474)], 0.158, 1.804],
    ['glebe', [south(10.586, 3.42), south(30.998, 3.42), [1567.43, -1446.52]], 0.351, 1.747],
    ['drive-bed', [drive(11.53, -3.158), drive(14.324, -3.291)], 0.782, 0.722],
    ['turret-bed', [south(11.549, 21.603), south(10.383, 21.761), south(9.912, 23.444)], 0.864, 0.726],
    ['tree-bed', [south(24.551, 5.13), south(28.483, 5.16)], 1.126, 1.036],
    [
      'northern-bed',
      [
        [1554.051, -1443.786],
        [1558.602, -1442.543],
      ],
      1.231,
      1.047,
    ],
    [
      'west-bed',
      [
        [1531.974, -1437.911],
        [1531.222, -1434.734],
      ],
      0.972,
      0.874,
    ],
    [
      'south-bed',
      [
        [1541.913, -1438.957],
        [1544.889, -1437.981],
      ],
      0.92,
      0.78,
    ],
  ],
  solids: seats,
} satisfies PlacePlan
