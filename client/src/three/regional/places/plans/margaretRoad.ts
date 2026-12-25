import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Metres along St Margaret's Road from No. 18, then to the right of its mapped axis. */
export const street = (s: number, r: number): Vec2 => [
  -1883.3 + 0.8158 * s - 0.5783 * r,
  -2570.5 + 0.5783 * s + 0.8158 * r,
]
const line = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => street(flat[i * 2], flat[i * 2 + 1]))

/** Telegraph poles on the south verge. */
export const poles: Vec2[] = [
  [-128, 9.6],
  [-92, 32.2],
  [-54, 14.8],
  [-12, 4.1],
  [24.5, 4.3],
  [52.6, 4.5],
  [84.6, 4.5],
].map(([s, r]) => street(s, r))

// The first word of each name tells ../margaretRoad.ts what to draw.
export default {
  bounds: [-2021, -2638, -1733, -2365],
  ways: ['w4076061', 'w4076063', 'w238312625', 'w122941334', 'w238559418', 'w4076062', 'w4076065'],
  // Verge trees stand where the survey shows a crown over the kerb. A trunk
  // that would fall in the road is moved back to the verge.
  trees: [
    [...street(28.4, 4.3), 13.6, 10.6],
    [...street(3.2, 4.2), 9.4, 6.4],
    [...street(97, 4.6), 9.1, 5.2],
    [...street(-20.6, 5.4), 6.3, 5.8],
    // Small verge trees, as in the 2008 photograph. Their places are estimated.
    [...street(14.2, 4.2), 5.2, 3.6, 'Prunus'],
    [...street(62, 4.4), 5.6, 4, 'Prunus'],
    [...street(71.6, 4.4), 4.8, 3.2, 'Malus'],
  ],
  walls: [
    // North-west side of the footpath, from the turning head
    ['brown-34', line(105.65, -12.6, 105.1, -30.6), 0.1, 1.8],
    ['ivy-34', line(104.85, -31.2, 103.95, -52.6), 0.8, 2.5],
    ['grey-86', line(104.25, -53.4, 104.32, -84.3, 104.4, -100.9, 104.2, -106.4), 0.1, 1.75],
    // South-east side
    ['bed-37', line(107.75, -30, 108.3, -12.8), 0.9, 1.1],
    ['laurel-36', line(107.95, -59.4, 107.95, -44.2), 0.7, 2.2],
    ['dark-38', line(107.55, -106.2, 107.75, -60), 0.1, 1.8],
    // Staggered, with a straight gap on the mapped line for walkers
    ['rail-inner', line(103.9, -106.8, 104.74, -106.8), 0.1, 1],
    ['rail-outer', line(105.6, -108.3, 107.3, -108.3), 0.1, 1],
  ],
  solids: poles.map(([x, z], i) => [
    'pole-' + i,
    [
      [x - 0.13, z - 0.13],
      [x + 0.13, z - 0.13],
      [x + 0.13, z + 0.13],
      [x - 0.13, z + 0.13],
    ],
    8,
  ]),
} satisfies PlacePlan
