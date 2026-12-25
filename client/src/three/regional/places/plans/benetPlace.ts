import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** The railings by Lensfield Road stand on this line, north or south of it by `out`. */
export const edge = (x: number, out = 0): Vec2 => [x, 656 - 0.07055 * (x - 346.3) + out]
/** Low wall and railings, open at the gates. */
export const fences: Vec2[][] = [
  [[337.9, 656.65], edge(340.2)],
  [edge(342), edge(356.9)],
  [edge(358.7), edge(390.1)],
  [edge(391.9), edge(406.7)],
  [edge(408.5), edge(411.5)],
]
/** Screen walls that fall from the door blocks of Nos 2 and 3 towards their neighbours. */
export const screens: { line: [Vec2, Vec2]; high: Vec2 }[] = [
  {
    line: [
      [374.25, 646.8],
      [389.9, 645.9],
    ],
    high: [4.4, 2.4],
  },
  {
    line: [
      [348.7, 646.25],
      [346.95, 647.3],
    ],
    high: [3.2, 2.6],
  },
]
export const lamps: Vec2[] = [
  [331, 657.9],
  [369.5, 654.9],
  [405, 652.4],
]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** A flight at a door, by the middle of its foot. The fronts here face almost due south. */
const steps = (x: number, z: number, half: number, out: number): Quad => [
  [x - half, z - out],
  [x + half, z - out],
  [x + half, z],
  [x - half, z],
]

export default {
  bounds: [330, 619, 413, 681],
  homes: ['w134022596', 'w134022560', 'w134022597', 'w134022592', 'w159704084'],
  // The steps from the street have no rise in the surveyed ground, so flags take their place.
  ways: ['w134053913', 'w134053918'],
  trees: [
    [373.6, 652.4, 7, 5, 'Prunus'],
    [381.6, 650.6, 8.4, 7],
    [385.6, 651.4, 8, 5],
  ],
  walls: [
    ...fences.map((line, i): [string, Vec2[], number, number] => ['fence-' + i, line, 0.3, 1.45]),
    ...screens.map(({ line, high }, i): [string, Vec2[], number, number] => [
      'screen-' + i,
      line,
      0.3,
      high[1],
    ]),
  ],
  solids: [
    ['bay-1', steps(344.8, 653, 1.45, 1), 3],
    ['steps-2', steps(352.35, 647.05, 0.9, 1.35), 0.6],
    ['steps-3', steps(373.3, 648.3, 0.75, 1.4), 0.6],
    ...lamps.map(([x, z], i): [string, Quad, number] => ['lamp-' + i, steps(x, z + 0.1, 0.1, 0.2), 5]),
  ],
} satisfies PlacePlan
