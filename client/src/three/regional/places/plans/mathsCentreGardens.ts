import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Front gardens on the south side of Madingley Road, from the cycle way to
// No. 31. Sources and estimates are in ../mathsCentreGardens.ts.
/** Hedges behind the footway, open at each drive. */
export const front: Vec2[][] = [
  [
    [-958.6, -811],
    [-966.4, -811.2],
  ],
  [
    [-973.6, -811.3],
    [-986.2, -811.6],
    [-996.4, -812.2],
  ],
  [
    [-1003.6, -812.6],
    [-1016.6, -813.3],
    [-1027.4, -814.3],
  ],
  [
    [-1034.6, -815],
    [-1036.7, -815.2],
    [-1051.9, -818.5],
  ],
  [
    [-1059.1, -820.1],
    [-1063.7, -821.1],
    [-1082.4, -826.2],
  ],
]
/** Between the gardens. */
export const sides: Vec2[][] = [
  [
    [-990.6, -811],
    [-988.8, -786],
  ],
  [
    [-1021.4, -812.8],
    [-1019.8, -786],
  ],
  [
    [-1050, -817.2],
    [-1048.8, -786.4],
  ],
]
export default {
  bounds: [-1084, -828, -957, -776],
  walls: [
    ...front.map((line, i): [string, Vec2[], number, number] => ['front' + i, line, 1, 1.9]),
    ...sides.map((line, i): [string, Vec2[], number, number] => ['side' + i, line, 0.8, 1.7]),
  ],
  // Tops in the survey of December 2019. Their kinds are not known.
  trees: [
    [-1075, -816.6, 8.6, 4.8],
    [-1042.5, -811.4, 9.4, 5],
    [-1049.6, -793.4, 9.4, 4.8],
    [-961.4, -802.4, 8.5, 5],
    [-1003.5, -783.4, 8.2, 4.8],
    [-1009.5, -776.6, 12, 6.5],
    [-1003, -773.4, 9.8, 5.5],
    [-991.5, -770.6, 7.8, 4.6],
    [-1060, -776, 7.9, 4.4],
    [-1060.6, -768.6, 7.8, 4.4],
    [-1080.6, -766.6, 7, 4.4],
  ],
} satisfies PlacePlan
