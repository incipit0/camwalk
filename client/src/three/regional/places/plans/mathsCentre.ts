import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Low brick walls at the east end of the two lawns, open where the middle path runs through. */
export const lawnWalls: Vec2[][] = [
  [
    [-1008.4, -653.2],
    [-1004.9, -658.2],
    [-1002.9, -662.9],
  ],
  [
    [-1000.6, -668.2],
    [-1000.1, -671.6],
    [-999.8, -680.2],
  ],
]
/** Curved benches on the cobbles beside the common room, then the way they open. */
export const benches: [x: number, z: number, turn: number][] = [
  [-1042.6, -688.7, 1.7],
  [-1048.7, -667.6, 0.9],
]
/** Handrail above the sunk garden beside Pavilion E. */
export const pitRail: Vec2[] = [
  [-1000.6, -687.2],
  [-1000.9, -711],
]
/** Steel fence from the library to the gatehouse. */
export const palisade: Vec2[] = [
  [-967.4, -676.6],
  [-971.6, -664.4],
]
/** Shrubs between Clarkson Road and the walk behind them. */
export const belt: Vec2[] = [
  [-1134, -650.4],
  [-1112, -641.6],
  [-1075, -627.4],
  [-1038, -613.2],
  [-1019, -605.6],
]
/** Stainless triangle on a plinth in front of the Newton Institute. */
export const sculpture: Vec2 = [-1000.5, -602.6]
/**
 * Outside stairs to the terraces of Pavilions E and F, from the foot to the top, then
 * the edge of the terrace. They stand clear of the walk in front of each hall.
 */
export const stairs: { line: Vec2[]; edge: Vec2 }[] = [
  {
    line: [
      [-1021.8, -683.7],
      [-1025.1, -684.1],
      [-1028.2, -685.3],
    ],
    edge: [-1027.65, -687.45],
  },
  {
    line: [
      [-1029.2, -660.3],
      [-1032.1, -661.9],
      [-1035.4, -662.7],
    ],
    edge: [-1036.2, -660.6],
  },
]
/** Concrete drums at both sides of the doors of the common room. */
const drums: Vec2[] = [
  [-1047.8, -686.8],
  [-1051.85, -673.2],
]
const box = ([x, z]: Vec2, r: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

// Trees stand where the Environment Agency 1 m survey of December 2019 shows
// their tops. Their kinds are not known, and crowns are estimated.
export default {
  bounds: [-1136, -745, -965, -600],
  homes: ['w135773999', 'w135774098', 'w157567650'],
  ways: ['w135774062', 'w135774064', 'w135774026', 'w135774030'],
  closed: ['w135774026', 'w135774030'],
  walls: [
    ...lawnWalls.map((line, i): [string, Vec2[], number, number] => ['lawn-' + i, line, 0.36, 0.5]),
    ['pit-rail', pitRail, 0.1, 1.1],
    ['palisade', palisade, 0.12, 2],
    ['belt', belt, 2.6, 1.6],
  ],
  solids: [
    ...benches.map(([x, z], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'bench-' + i,
      box([x, z], 1.7),
      0.5,
    ]),
    ['sculpture', box(sculpture, 0.9), 2],
    ...drums.map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => ['drum-' + i, box(p, 2.1), 3]),
    [
      'stair-e',
      [
        [-1021.7, -684.4],
        [-1021.5, -683.1],
        [-1029, -684.4],
        [-1028.5, -686.05],
      ],
      3,
    ],
    [
      'stair-f',
      [
        [-1029.4, -659.7],
        [-1035.5, -661.95],
        [-1035.6, -663.4],
        [-1028.6, -661.1],
      ],
      3,
    ],
  ],
  trees: [
    // Belt along Clarkson Road
    [-1144, -660.5, 8.9, 5],
    [-1147.5, -655.5, 13.5, 7],
    [-1124, -643.5, 9.2, 4.6],
    [-1107, -640.4, 8.2, 4.4],
    [-1096, -636.4, 8.8, 4.6],
    [-1086.5, -633.6, 7.6, 4.2],
    [-1076, -629, 7.7, 4.4],
    [-1065, -624.8, 8, 4.4],
    [-1056.5, -621.6, 7.2, 4],
    [-1047, -617.6, 7.8, 4.2],
    [-1036, -613.4, 8.5, 4.4],
    [-1027, -609.6, 7.7, 4],
    [-1018, -606.2, 8.7, 4.4],
    [-998, -599.4, 9.6, 5],
    [-989, -598.6, 10.4, 5],
    [-981.4, -594.6, 9.4, 4.6],
    // Between the pavilions and the belt
    [-1119, -664.5, 8, 4.4],
    [-1091, -649.2, 5.7, 3.6],
    [-1068.6, -638.6, 5.9, 3.6],
    [-1057.6, -633.6, 5.9, 3.4],
    [-1031, -623.6, 6.3, 3.8],
    [-1012.4, -638, 5.4, 3.4],
    // Beside the cycle way
    [-952.4, -686, 8.6, 4.4],
    [-956, -676, 7.4, 4.2],
    [-950, -666, 9.4, 4.6],
    [-952, -650, 8.7, 4.6],
    [-967.6, -628.6, 5.4, 3.2],
    // Library and the northern lane
    [-973, -717, 7.6, 4.6],
    [-961, -712.4, 6.8, 4.2],
    [-984, -720.6, 6.8, 4.2],
    [-1031.4, -720.6, 8.7, 4.4],
    [-988, -742, 17.5, 9],
    [-977.6, -741.4, 18.5, 9.5],
    [-962.6, -738.4, 11.6, 6],
    [-1005.6, -746.6, 10.1, 5.4],
    [-1029, -752, 9.1, 5],
    [-1060, -756.4, 7.2, 4.4],
    // Gardens across the road
    [-1063.6, -603.6, 15, 6.5],
    [-1148, -631.4, 12, 7],
    [-1163, -613, 14, 8],
  ],
} satisfies PlacePlan
