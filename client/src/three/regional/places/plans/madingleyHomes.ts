import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// South side of Madingley Road from No. 15 to No. 21, and the path to Clarkson
// Road. Sources and estimates are in ../madingleyHomes.ts.
export const hedges: Vec2[][] = [
  [
    [-821.6, -807.9],
    [-831.6, -809.3],
    [-853.1, -811.1],
    [-869.6, -811.3],
  ],
  [
    [-874.4, -811.3],
    [-883.6, -811.4],
  ],
  [
    [-888.4, -811.4],
    [-906.6, -811.4],
  ],
  [
    [-911.4, -811.4],
    [-919.6, -811.4],
  ],
  [
    [-926.4, -811.3],
    [-942.6, -811],
  ],
  [
    [-947.4, -810.9],
    [-958.4, -811],
  ],
]
/** Middle of each gateway. Those with leaves are shut. */
export const gates: [at: Vec2, leaves: boolean][] = [
  [[-872, -811.3], true],
  [[-886, -811.4], false],
  [[-909, -811.4], true],
  [[-945, -810.95], true],
]
export const fences: Vec2[][] = [
  [
    [-920.4, -809.6],
    [-937, -727.6],
  ],
  [
    [-925.4, -809.6],
    [-940.2, -735.4],
  ],
]
export default {
  bounds: [-960, -813, -817, -726],
  homes: ['w169842498', 'w169842516', 'w169842505', 'w169842509', 'w169842500', 'w206113604', 'w175103913'],
  walls: [
    ...hedges.map((line, i): [string, Vec2[], number, number] => ['hedge' + i, line, 1, 2.2]),
    ...gates
      .filter(([, leaves]) => leaves)
      .map(([[x, z]], i): [string, Vec2[], number, number] => [
        'gate' + i,
        [
          [x - 1.9, z],
          [x + 1.9, z],
        ],
        0.12,
        1.8,
      ]),
    ...fences.map((line, i): [string, Vec2[], number, number] => ['fence' + i, line, 0.15, 1.8]),
  ],
  // Positions and kinds are estimates. From the air a belt of trees hides each house.
  trees: [
    [-828, -803.6, 10, 6, 'Fagus'],
    [-836.5, -804.8, 13, 7, 'Tilia'],
    [-845.5, -805.6, 9, 5.5],
    [-855.6, -806.2, 13, 7, 'Tilia'],
    [-865, -806.4, 8, 5, 'Prunus'],
    [-880, -806.4, 13, 6.5, 'Acer'],
    [-894, -806.6, 9, 5],
    [-902.4, -806.4, 13, 7, 'Aesculus'],
    [-915.6, -805.6, 12, 6, 'Fagus'],
    [-931.6, -804.4, 13, 7, 'Tilia'],
    [-939, -805.6, 9, 5],
    [-952.6, -804.8, 13, 7, 'Acer'],
    [-917.6, -783, 11, 5.5],
    [-921.4, -765, 12, 6, 'Acer'],
    [-925, -748, 11, 5.5],
    [-936, -762.4, 12, 6],
    [-939.4, -747, 10, 5.5, 'Betula'],
  ],
} satisfies PlacePlan
