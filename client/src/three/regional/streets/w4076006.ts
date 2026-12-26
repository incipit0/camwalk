import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Akeman Street west of Darwin Drive. See fig 31, c.1930 council pairs in
// pale gault, white frames, dark tiles and brick stacks, in the study of
// Cambridge brickwork (2014) at https://capturingcambridge.org/wp-content/uploads/2021/06/1315CCR100AMC217AnneCooper7.pdf#page=12
// Two floors and occasional attic conversions in the 2019 council report
// https://democracy.cambridge.gov.uk/documents/s46525/190261FUL%20-%20Report.pdf §8.8.
// OSM outlines, including the alternating back wings on the south side,
// and the EA 1 m regional composite at 60b48e4c. Height pairs are fitted
// across each party wall. On the north side often only the east half has
// a return. Exact door positions, repairs, paint, planting and lamps estimated.

const buff = 'gault:#bdac89'
const ochre = 'gault:#b4a078'
const cream = 'render:#e6e2d8'
const tiles = 'plain:#58493f'
const blue = '#324b5d'
const green = '#40584c'
// The mapped walks w1443061539 and w1443062666 leave a 28 cm strip
// beyond the garden aprons. Carry the paving 35 cm across it.
const common: HomeChange = {
  crossing: 4.33,
  wall: buff,
  stackWall: ochre,
  stackBand: buff,
  pots: 4,
  cover: tiles,
  crest: '#614337',
  gutter: '#373331',
  trim: '#e9e6da',
  porch: 'hood',
  hood: '#686663',
  doorStyle: 'half',
  glazing: 'top',
  paving: 'flags',
  garden: 'hedge',
  drive: 'none',
  screen: 'some',
}
const south: HomeChange = {
  ...common,
  edge: 3,
  rear: [2.55, 3.35, 'lean'],
  lower: [[0.66, 1.9, 3]],
  upperWindows: [
    [0.21, 0.92, 2],
    [0.69, 1.5, 2],
  ],
}
const north: HomeChange = {
  ...common,
  edge: 3,
  roof: 'gable',
  garden: 'fence',
  paving: 'concrete',
  lower: [[0.64, 2.05, 3]],
  upperWindows: [
    [0.2, 0.85, 1],
    [0.67, 1.72, 3],
  ],
}

export default {
  // The northern walk follows w1443061536 from Histon Road and
  // w1443061539 beyond the bend. The south walk w1443062666
  // continues to the new centre at the east end.
  tarmac: true,
  // Western approach from Histon Road. Parked cars in the April 2026
  // view and three short rises on the south edge in the 2019 survey
  // cited in places/plans/akemanWest. Illustrative positions and paint.
  // Leave the gap beside Akeman House and both drives clear.
  parking: [
    [0, 50.5, 1.85, 4],
    [0, 61.45, 1.84, 3],
    [0, 67.2, 1.86, 0],
  ],
  posts: [
    [8, -1, 33, 'lamp'],
    [8, 1, 78.5, 'lamp'],
    [8, -1, 120.4, 'lamp'],
    [8, 1, 167.6, 'lamp'],
  ],
  homes: [
    // North pavement, west to east. Outer doors and shared stacks.
    {
      type: 'councilPlain',
      ...north,
      eaves: 6.25,
      ridge: 7.95,
      depth: 7.95,
      homes: [
        ['w136861158', 'L', { garden: 'hedge', paint: green }],
        ['w430114072', 'R', { drive: 'front', paint: '#e0dfd9', paving: 'block' }],
        ['w136861151', 'L', { paint: blue, wall: ochre }],
        ['w430114085', 'R', { porch: 'glazed', garden: 'picket', paint: green }],
        ['w136861159', 'L', { wall: cream, garden: 'hedge', paint: '#8a4338' }],
        ['w430114090', 'R', { garden: 'open', drive: 'full', paint: '#2a3035' }],
      ],
    },
    {
      type: 'councilPlain',
      ...north,
      eaves: 5.9,
      ridge: 7.55,
      depth: 7.55,
      homes: [
        ['w136861154', 'L', { garden: 'picket', paint: green }],
        ['w430114097', 'R', { paint: '#ecece8', porch: 'lean' }],
        ['w136861152', 'L', { depth: 8.1, drive: 'front', garden: 'wall', paint: '#41454b' }],
        ['w430114107', 'R', { depth: 8.1, wall: cream, paint: blue }],
        ['w136861153', 'L', { garden: 'hedge', paint: '#743637' }],
        ['w430114111', 'R', { drive: 'front', paving: 'gravel', paint: '#e2e1d8' }],
      ],
    },
    {
      type: 'councilPlain',
      ...north,
      eaves: 6.15,
      ridge: 7.85,
      depth: 7.7,
      homes: [
        ['w136865434', 'L', { paint: blue, porch: 'recess', garden: 'picket' }],
        ['w430114116', 'R', { drive: 'front', wall: ochre, paint: '#e3e4df' }],
        ['w136865428', 'L', { garden: 'privet', paint: '#325046' }],
        ['w430114120', 'R', { wall: cream, drive: 'full', garden: 'open', paint: '#5f3939' }],
      ],
    },
    // The two outer roofs here are tagged. w136865433 has a gable
    // and w430114133 a hip. Change the end treatment at the gap.
    {
      type: 'councilPlain',
      ...north,
      eaves: 6.45,
      ridge: 8.15,
      depth: 7.8,
      homes: [
        ['w136865433', 'L', { garden: 'hedge', wall: ochre, paint: green, loft: ['light'] }],
        ['w430114124', 'R', { wall: ochre, paint: '#313538', loft: ['light'] }],
        ['w136865447', 'L', { porch: 'lean', drive: 'front', paving: 'block', paint: blue }],
        ['w430114130', 'R', { garden: 'wall', paint: '#f2efe4' }],
        ['w136865432', 'L', { roof: 'hip', garden: 'hedge', paint: '#803b34' }],
        ['w430114133', 'R', { roof: 'hip', garden: 'hedge', paint: '#384452' }],
      ],
    },
    // The two paths face the chamfer at Darwin Drive. The shared fence
    // line sits 5.25 m out, with another 4.6 m of paving to the walks.
    {
      type: 'councilPlain',
      ...common,
      edge: 0,
      eaves: 5.9,
      ridge: 7.9,
      depth: 7.8,
      plot: 5.25,
      crossing: 0.08,
      homes: [['w136865439', 'LR', { each: { 0: { paint: blue }, 1: { paint: '#6c3330', garden: 'fence' } } }]],
    },
    // South pavement, west to east. From this side the western half
    // of a pair lies on the viewer's right. w136860263 is in w3n13.
    {
      type: 'councilPlain',
      ...south,
      eaves: 5.5,
      ridge: 7.5,
      depth: 7.65,
      homes: [['w430114066', 'L', { edge: 5, paint: green, garden: 'picket' }]],
    },
    {
      type: 'councilPlain',
      ...south,
      eaves: 5.65,
      ridge: 7.65,
      depth: 7.3,
      homes: [
        ['w136860261', 'R', { garden: 'wall', drive: 'front', paint: blue }],
        ['w430114076', 'L', { porch: 'lean', garden: 'hedge', paint: '#e8e4db' }],
        ['w136860269', 'R', { drive: 'full', garden: 'open', paving: 'block', paint: green }],
        ['w430114087', 'L', { wall: cream, paint: '#893a33' }],
        ['w136860278', 'R', { garden: 'fence', paint: '#eff0ec' }],
        ['w430114093', 'L', { drive: 'front', paving: 'gravel', paint: blue }],
      ],
    },
    {
      type: 'councilPlain',
      ...south,
      eaves: 5.4,
      ridge: 7.25,
      depth: 7.2,
      homes: [
        ['w136860288', 'R', { garden: 'picket', paint: green }],
        ['w430114105', 'L', { wall: ochre, porch: 'glazed', paint: '#ece8dd' }],
        ['w136860286', 'R', { depth: 7.75, drive: 'front', paint: '#252d39' }],
        ['w430114109', 'L', { depth: 7.75, garden: 'fence', paint: '#385662' }],
        ['w136860291', 'R', { depth: 6.8, wall: cream, porch: 'lean', paint: green }],
        [
          'w430114113',
          'L',
          { depth: 6.8, paving: 'concrete', drive: 'full', garden: 'open', paint: '#e7e5da' },
        ],
      ],
    },
    // Two smaller detached plots opposite the middle of the block.
    {
      type: 'infill',
      edge: 3,
      crossing: 4.33,
      cover: 'concrete:#594b42',
      porch: 'hood',
      homes: [
        [
          'w136860272',
          'R',
          { eaves: 5.4, ridge: 7.9, depth: 6.25, rear: [2.6, 3.4, 'lean'], garden: 'wall', paint: '#304c56' },
        ],
        [
          'w430114118',
          'L',
          {
            edge: 1,
            eaves: 5.4,
            ridge: 7.4,
            depth: 8.1,
            wall: 'brick:#a4745a',
            garden: 'hedge',
            paving: 'gravel',
            paint: '#772e29',
          },
        ],
      ],
    },
    {
      type: 'councilPlain',
      ...south,
      depth: 7.9,
      eaves: 5.6,
      ridge: 7.4,
      homes: [
        ['w136860296', 'R', { garden: 'fence', paint: '#282e3a' }],
        ['w430114123', 'L', { paint: '#a2bbb2', garden: 'wall' }],
      ],
    },
    // Much deeper infill behind the high pair. Keep the extra seven
    // metres of roof lower than the shared ridge at the front.
    {
      type: 'councilRow',
      ...south,
      depth: 7.7,
      eaves: 6,
      ridge: 8.1,
      roof: 'gable',
      lower: [],
      homes: [
        ['w136860267', 'R', { paint: green, garden: 'privet' }],
        [
          'w430114129',
          'L',
          {
            edge: 1,
            wall: cream,
            paint: blue,
            loft: ['light'],
            rear: [
              [4.6, [4.75, 5.9, 'lean']],
              [6, 2.75],
            ],
            garden: 'open',
            drive: 'full',
            paving: 'block',
          },
        ],
        ['w136860277', 'R', { ridge: 7.85, paint: '#6a383a', garden: 'fence' }],
        ['w430114132', 'L', { ridge: 7.85, paint: '#e7e8e6', garden: 'picket' }],
        ['w136860265', 'R', { eaves: 5.9, ridge: 7.85, paint: blue, drive: 'front' }],
        ['w430114135', 'L', { eaves: 5.9, ridge: 7.85, paint: '#e8e7d9', wall: ochre }],
      ],
    },
    {
      type: 'councilPlain',
      ...south,
      eaves: 5.4,
      ridge: 7.3,
      depth: 7.7,
      homes: [
        ['w136860281', 'R', { garden: 'fence', paint: green }],
        ['w430114141', 'L', { garden: 'hedge', paint: '#777f82' }],
      ],
    },
    // Single-storey outbuildings in the long gardens backing on the mill.
    // Only building=yes on the long flat-roofed one. Its short end abuts
    // the back of w430114123, so estimate a store door on the open side.
    {
      type: 'shed',
      edge: 0,
      eaves: 2.9,
      ridge: 2.9,
      wall: buff,
      paint: '#485752',
      lower: [[0.32, 1.24, 2, 2.1, 0.72]],
      homes: [['w1573844811', 'R']],
    },
    {
      type: 'shed',
      edge: 1,
      homes: [
        ['w1573844807', 'C', { wall: 'board:#745f48' }],
        ['w1573844808', 'C', { paint: '#485749' }],

        ['w1573844812', 'C', { edge: 0 }],
        ['w1573844813', 'C', { edge: 2 }],
        [
          'w1573844814',
          'C',
          {
            wall: 'plank:#82725b',
            eaves: 2.35,
            ridge: 3.35,
            lower: [
              [0.22, 1.4, 2],
              [0.78, 1.4, 2],
            ],
          },
        ],
        ['w1573844815', 'C', { edge: 2 }],
        ['w1573844816', 'C', { wall: 'board:#6d6f58' }],
      ],
    },
  ],
  blocks: [
    // Too narrow for a normal house door. Boarded stores with louvres.
    [
      'w1573844809',
      'store',
      { front: 3, eaves: 1.95, wall: 'board:#795d46', door: '#684f3e', cover: 'felt:#484546' },
    ],
    [
      'w1573844810',
      'store',
      { front: 2, eaves: 2.08, wall: 'board:#52644e', door: '#44513e', cover: 'felt:#464643' },
    ],
  ],
} satisfies StreetStudy
