import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Middle of the ramp from the pavement of Grange Road to the gate, and its half width with the walls. */
export const ramp: [Vec2, Vec2] = [
  [-811.6, -41.6],
  [-825.46, -57.26],
]
export const half = 2.2
const [[x, z], [X, Z]] = ramp
const length = Math.hypot(X - x, Z - z)
const side = (p: Vec2, s: number): Vec2 => [
  p[0] - ((Z - z) / length) * half * s,
  p[1] + ((X - x) / length) * half * s,
]

// Trees stand where the lidar survey of December 2019 shows them. Bare crowns
// are thin in it, so most widths are estimated from the college's aerial view.
export default {
  bounds: [-929, -95, -808, -36],
  // The courts lie on a deck above the car park, inside the outline of the
  // building. Their mapped ways would run through the ground below it.
  ways: [
    'w106337100',
    'w143413274',
    'w143413280',
    'w143413282',
    'w143413284',
    'w143413290',
    'w143413298',
    'w143413305',
    'w143413306',
    'w143413326',
  ],
  closed: ['w106337100', 'w143413284'],
  solids: [
    ['ramp', [side(ramp[0], 1), side(ramp[1], 1), side(ramp[1], -1), side(ramp[0], -1)], 2.4],
    [
      'library-bays',
      [
        [-849.4, -46.7],
        [-841.3, -44.8],
        [-841.1, -43.8],
        [-849.2, -45.7],
      ],
      2.4,
    ],
  ],
  trees: [
    [-936.2, -54.2, 14.2, 8],
    [-925.2, -52.2, 16, 8.5],
    [-909.7, -46.7, 14.9, 8],
    [-899.7, -43.2, 17, 9],
    [-888, -40.4, 15.1, 7],
    [-872.8, -36.9, 12.8, 7],
    [-857, -36.3, 13.1, 7],
    [-840.9, -34.8, 10.5, 6.5],
    [-839.8, -39.8, 16.2, 5, 'Metasequoia'],
    [-835.3, -29.9, 11.7, 6.5],
    [-815, -57.4, 8.5, 4.4],
    [-808.7, -68.7, 10.8, 6.5],
    [-809, -84, 14.7, 7],
    [-808.9, -100.8, 18.7, 7.5],
    [-810.6, -114.8, 16.9, 7],
    [-940.3, -65.8, 20.9, 11],
    [-923.3, -65.2, 5.4, 4.5],
    [-941.2, -99, 18.3, 10],
    [-931.6, -94.6, 21.8, 11],
    [-933, -108.3, 11.3, 8],
    [-932.3, -118.3, 20.1, 10],
    [-920.8, -101.3, 9.8, 6],
    [-918.8, -117.3, 14.5, 8],
    [-916.8, -110.8, 13.4, 7],
    [-895.8, -110.3, 14.2, 8],
    [-890.8, -115.3, 19.1, 9],
    [-890.3, -123.3, 17.1, 8],
    [-892.8, -104.3, 5.4, 5],
    [-878.8, -116.8, 16.4, 9],
    [-877.8, -135.8, 13.4, 7.5],
  ],
} satisfies PlacePlan
