import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Metres north along Conduit Head Road from the main road path, then metres east of its axis. */
export const lane = (s: number, r: number): Vec2 => [
  -1906.6 + 0.42752 * s + 0.904 * r,
  -1030.9 - 0.904 * s + 0.42752 * r,
]
/** No. 20 in its own axes: metres away from the road, then metres north, from the middle of the house. */
export const twenty = (u: number, t: number): Vec2 => [
  -1842.6 + 0.9107 * u + 0.4131 * t,
  -1074.6 + 0.4131 * u - 0.9107 * t,
]
/** The Cavendish yard: metres east of the store's south-east corner, then metres north. */
export const yard = (e: number, n: number): Vec2 => [
  -1867.5 + 0.968 * e + 0.25 * n,
  -957 + 0.25 * e - 0.968 * n,
]
const block = (at: typeof yard, a: number, b: number, c: number, d: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(a, c),
  at(b, c),
  at(b, d),
  at(a, d),
]

/** A car in front of the garage of No. 18. */
export const carOnGravel = { centre: lane(38, 17.9), yaw: -0.42, paint: 1, scale: 0.942, height: 1.05 }

export default {
  bounds: [-1917, -1127, -1822, -940],
  homes: ['w176206724', 'w176206723', 'w176206716', 'w176206692', 'w1307754970'],
  ways: ['w4195876'],
  // Grass verges on both sides, with a path behind the east one, in March 2018.
  unraised: ['w4195876'],
  // Open LiDAR crowns of about December 2019. Trunks stand clear of the
  // kerbs and the path. The appraisal names oak, ash and sycamore here.
  trees: [
    [...lane(11.4, 5.4), 11, 7.6, 'Acer'],
    [...lane(15.4, 6.6), 11, 6.6, 'Fraxinus'],
    [...lane(29.9, 5.1), 11, 6.2, 'Acer'],
    [...lane(35, 7.3), 9, 5, 'Fraxinus'],
    [...lane(43.2, 5.3), 11, 7.6, 'Acer'],
    [...lane(49.6, 6.9), 13, 8, 'Quercus'],
    [...lane(68, 7.2), 10, 4, 'Prunus'],
    [...lane(77.4, 7.2), 11, 8, 'Quercus'],
    [...lane(87.9, 6.6), 12, 10, 'Quercus'],
    [...lane(96.8, 6.8), 11, 6, 'Fraxinus'],
    [...lane(103.6, 5.2), 10, 6, 'Acer'],
    [...lane(3.6, -6.4), 6, 4.6, 'Crataegus'],
    [...lane(11.6, -6.9), 5, 3.4, 'Crataegus'],
    [...lane(31.2, -5.9), 13, 5, 'Salix alba'],
    [...lane(56.8, -5.9), 6, 3.4, 'Prunus'],
    [...lane(48.5, -13.4), 10, 5.6, 'Taxus'],
    [...lane(60.5, -9.5), 9, 4.4, 'Taxus'],
    // Front gardens. The birch and the small tree stand before No. 18.
    [...lane(5.4, 13), 5, 3.4, 'Malus'],
    [...lane(37.4, 22.4), 5.5, 4, 'Prunus'],
    [...lane(37.4, 27.6), 8.5, 4, 'Betula'],
    [...lane(56, 14.6), 5, 3.6, 'Magnolia'],
    [-1855, -1033.5, 10, 6, 'Fraxinus'],
  ],
  walls: [
    ['hedge-corner', [lane(1.7, -11), lane(2.7, -4.95), lane(13.4, -4.95)], 0.9, 1.15],
    ['hedge-west', [lane(20.3, -4.95), lane(62, -4.95)], 0.9, 1.25],
    ['hedge-north', [lane(62, -5.05), lane(90.2, -5.05)], 1.1, 1.7],
    ['hedge-turn', [lane(95.4, -5.05), lane(102.6, -5.05)], 1.1, 1.6],
    ['wild-line', [lane(37, -24), lane(35, -7.2)], 2, 3.4],
    ['wild-garden', [lane(39, -9.6), lane(56, -9.6)], 1.8, 2.8],
    ['fence', [lane(3.4, 10.55), lane(24.1, 10.55)], 0.16, 0.95],
    // Clipped mounds, drawn one by one.
    ['shrubs', [lane(31.5, 11.15), lane(38.9, 11.15)], 1, 1],
    [
      'side-14',
      [
        [-1861.2, -1038.8],
        [-1833, -1025.7],
      ],
      0.9,
      2,
    ],
    [
      'side-16',
      [
        [-1850.6, -1050.6],
        [-1833, -1042.4],
      ],
      1.1,
      2.6,
    ],
    [
      'side-18',
      [
        [-1847.4, -1064.6],
        [-1823.5, -1054.6],
      ],
      1.1,
      2.6,
    ],
    ['screen', [yard(0.2, 7), yard(16, 7)], 0.12, 3],
  ],
  solids: [
    ['car', [lane(35.8, 17), lane(40.2, 17), lane(40.2, 18.8), lane(35.8, 18.8)], 1.4],
    ['garage-20', block(twenty, -17, -12, -8.2, -2.8), 5],
    ['link-20', block(twenty, -12, -6.9, -8, -3.5), 3.1],
    ['yard-cage', block(yard, 3.6, 7.8, 2.8, 6.9), 2.4],
    ['yard-stands', block(yard, 8.7, 15.6, 4, 6.9), 2.6],
  ],
} satisfies PlacePlan
