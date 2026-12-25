import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Grounds of Wolfson Court and the houses beside it in Clarkson Road.
// Sources and estimates are in ../madingleyHomesCourt.ts.
type Line = Vec2[]
/** Hedges with their height and depth. */
export const hedges: [Line, number, number][] = [
  // Before the car park, open at the drive
  [
    [
      [-922.6, -565.9],
      [-926, -567.2],
      [-949, -575.5],
    ],
    1.8,
    1.4,
  ],
  // Between the drive and the shared path
  [
    [
      [-964.4, -581],
      [-962.6, -590.6],
    ],
    2.6,
    1.6,
  ],
  [
    [
      [-961.8, -611],
      [-956, -640],
      [-948.9, -674],
    ],
    2,
    1.2,
  ],
  // Gardens in Clarkson Road
  [
    [
      [-830.4, -549.9],
      [-844.4, -550.8],
    ],
    1.7,
    0.9,
  ],
  [
    [
      [-849.6, -551.2],
      [-872.6, -553.3],
    ],
    1.7,
    0.9,
  ],
  [
    [
      [-812, -548.8],
      [-822.4, -549.4],
    ],
    1.7,
    0.9,
  ],
]
/** Low timber rail around the front lawn. */
export const rail: Line = [
  [-907.6, -561.6],
  [-902.7, -558.6],
  [-893.6, -556.2],
  [-890.8, -574.2],
]
export const wall: Line = [
  [-875.2, -554],
  [-873.8, -573],
  [-869.9, -602],
  [-867.9, -618],
  [-863.6, -646],
  [-861, -652],
]
export const fence: Line = [
  [-861, -652],
  [-855.5, -684],
  [-850.8, -690],
  [-844.8, -701],
  [-841.6, -716],
]
/** Brick store, which the map leaves out. */
export const store: [Vec2, Vec2, Vec2, Vec2] = [
  [-884.4, -555.9],
  [-888.3, -556.6],
  [-885.4, -573.6],
  [-881.5, -572.9],
]
/** Brick piers of the arcades on both sides of the library, outside its mapped outline. */
const piers = [
  [-891.97, -660.96],
  [-906.19, -663.5],
].flatMap(([x, z]) => Array.from({ length: 9 }, (_, i): Vec2 => [x + i * 0.749, z - i * 4.184]))
export default {
  bounds: [-967, -718, -810, -547],
  homes: ['w176200423', 'w176200429'],
  walls: [
    ...hedges.map(([line, height, depth], i): [string, Vec2[], number, number] => [
      'hedge' + i,
      line,
      depth,
      height,
    ]),
    ['rail', rail, 0.12, 0.45],
    ['wall', wall, 0.24, 2.2],
    ['fence', fence, 0.12, 1.8],
  ],
  solids: [
    ['store', store, 3.4],
    ...piers.map(([x, z], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'pier' + i,
      [
        [x - 0.25, z - 0.25],
        [x + 0.25, z - 0.25],
        [x + 0.25, z + 0.25],
        [x - 0.25, z + 0.25],
      ],
      2.5,
    ]),
  ],
  // The birches stand in photographs. Their exact places are estimates.
  trees: [
    [-877.4, -585, 10, 4, 'Betula'],
    [-875.4, -596, 11, 4.4, 'Betula'],
    [-873.4, -607, 10, 4, 'Betula'],
    [-871.8, -617, 11, 4.4, 'Betula'],
    [-869.6, -629, 10, 4, 'Betula'],
    [-867.6, -640, 10, 4, 'Betula'],
    [-945.6, -576.8, 10, 4.6, 'Betula'],
    [-928.8, -570.8, 8, 4.4, 'Prunus'],
    [-838, -555.6, 9, 5.5],
    [-863, -558.6, 11, 6, 'Acer'],
    [-816.6, -553.6, 9, 5],
  ],
} satisfies PlacePlan
