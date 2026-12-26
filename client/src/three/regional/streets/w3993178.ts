import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Hartington Grove, west of Rock Road. Rock Freehold Land Society plots,
// piecemeal development from the 1880s and mixed terrace lengths:
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2019/07/19_know_your_place_quiz.pdf
// The 2019 brochure for No. 42 shows the south-side tall white bays, red
// dressings, slate, arched stained doors, tiled paths and planted gardens.
// https://assets.savills.com/properties/GBCARSCAS190180/CAS190180_CAS19003402.PDF
// December 2026 OSM fixes fronts and rear wings. EA 1 m regional roof ranges
// are reconciled across pairs. Party lines within long outlines, individual
// colours, conversions, stacks, lamps and planting are estimates.
const south = {
  wall: 'gault:#b5a277',
  band: 'brick:#95523f',
  bandAt: [3.16],
  lintel: 'brick:#984d38',
  garden: 'wall',
  gardenWall: 'gault:#ac916e',
  divider: 'hedge',
  paving: 'tiles',
  porch: 'round',
  doorStyle: 'stained',
  bay: { wide: 2.37, out: 0.73, paint: '#e8e5d9' },
  rear: [
    [3.9, [5.14, 6.35, 'shed']],
    [16, 2.65],
  ],
  outrigger: false,
} satisfies HomeChange
const blue = '#254663'
const green = '#294b42'

export default {
  footway: 1.48,
  posts: [
    [0, 1, 44, 'lamp'],
    [0, -1, 62, 'pole'],
    [2, 1, 29, 'lamp'],
    [2, -1, 59, 'pole'],
    [2, 1, 80.6, 'lamp'],
    [2, -1, 112.6, 'lamp'],
  ],
  homes: [
    // North side. The first pair sits on the bend. The ridge heights agree
    // even though the two outline estimates differ at eaves level.
    {
      type: 'gabledVilla',
      edge: 0,
      eaves: 6.35,
      ridge: 9,
      depth: 9.45,
      footway: 4.68,
      crossing: 4.19,
      rear: [5.33, 6.76, 'shed'],
      garden: 'privet',
      homes: [
        ['w172167190', 'R', { paint: blue, piers: 'cap' }],
        // On the bend the back of the footway runs obliquely to the gate.
        ['w176957761', 'L', { paint: '#76342e', loft: ['light'], crossing: 3.87 }],
      ],
    },
    {
      type: 'stoneBayVilla',
      edge: 0,
      depth: 8.57,
      eaves: 5.9,
      ridge: 9,
      rear: [
        [5.4, [5.2, 6.5, 'shed']],
        [7, 2.77],
      ],
      homes: [
        [
          'w172167292',
          'RLRLR',
          {
            at: [5.96, 11.6, 17.23, 23.33],
            each: {
              0: { garden: 'privet', paint: green },
              1: { garden: 'rail', loft: ['light'] },
              2: { bay: { top: 'hip' }, paint: '#56363c' },
              3: { wall: 'gault:#c7b58f', piers: 'cap' },
              4: { paint: blue, garden: 'hedge', loft: ['lights'] },
            },
          },
        ],
      ],
    },
    {
      type: 'verandaVilla',
      edge: 0,
      depth: 9,
      eaves: 6.5,
      ridge: 8.4,
      rear: [5.61, 6.65, 'shed'],
      homes: [
        ['w176957759', 'R', { garden: 'rail', paint: '#5b4437' }],
        ['w176957757', 'L', { garden: 'privet', paint: green }],
      ],
    },
    {
      type: 'stoneBayVilla',
      edge: 0,
      eaves: 6.2,
      ridge: 8.4,
      depth: 9.38,
      piers: 'cap',
      rear: [
        [6.7, [5.45, 6.59, 'shed']],
        [6, 2.63],
      ],
      homes: [['w172167175', 'R', { garden: 'privet', paint: '#45556b' }]],
    },
    {
      type: 'battlementVilla',
      edge: 0,
      eaves: 6.6,
      ridge: 8.4,
      depth: 9.1,
      garden: 'hedge',
      stack: 'both',
      bay: { twin: true, at: 0.772, wide: 3.03 },
      upperWindows: [
        [0.22, 1.89, 2],
        [0.5, 1.01, 1],
        [0.78, 1.89, 2],
      ],
      rear: [
        [7.55, [5.82, 6.97, 'gable']],
        [6, 2.82],
      ],
      homes: [['w172167215', 'C', { paint: green }]],
    },
    {
      type: 'gabledDetached',
      edge: 0,
      eaves: 5,
      ridge: 7.6,
      depth: 9.23,
      // The fitted eaves are at the two ends, edges 1 and 3.
      ridges: 'across',
      roof: 'gable',
      gables: [],
      gableWindows: [[0.5, 1.05, 2]],
      homes: [['w172167177', 'L', { garden: 'beds', drive: 'side', paint: '#6f352a' }]],
    },
    {
      type: 'gabledVilla',
      edge: 0,
      eaves: 7,
      ridge: 9.5,
      depth: 10.85,
      stack: 'both',
      bay: { twin: true, at: 0.796, wide: 3.45 },
      upperWindows: [[0.5, 1.58, 2]],
      lower: [
        [0.369, 1.01, 1],
        [0.631, 1.01, 1],
      ],
      garden: 'privet',
      piers: 'ball',
      rear: [5.87, 7.64, 'hip'],
      homes: [['w172167298', 'C', { paint: '#334a42' }]],
    },
    {
      type: 'gabledVilla',
      eaves: 7,
      ridge: 9.7,
      depth: 10.57,
      rear: [
        [7.67, [5.85, 7.09, 'shed']],
        [11, 2.81],
      ],
      homes: [
        ['w176957752', 'R', { edge: 4, paint: '#2d393e', bay: { at: 0.61, wide: 2.62 } }],
        ['w176957754', 'L', { edge: 0, paint: '#264b53', garden: 'privet' }],
      ],
    },

    // South side, from Hills Road towards the track. Here the vertices
    // and all the lists of homes run from east to west.
    {
      ...south,
      type: 'redBayRow',
      edge: 16,
      eaves: 6.1,
      ridge: 8.4,
      depth: 8.4,
      heads: [2.56, 5.36],
      bay: { top: 'hip', wide: 2.52 },
      homes: [
        [
          'w172167196',
          'RLRLRLR',
          {
            at: [4.83, 9.97, 15.05, 20.26, 25.54, 30.69],
            each: {
              0: { garden: 'privet', paint: blue },
              1: { garden: 'rail' },
              2: { paint: '#933e34', loft: ['light'] },
              3: { bay: { paint: '#ccc6b6' } },
              4: { garden: 'hedge', paint: '#43534f' },
              5: { wall: 'gault:#c1ae88' },
              6: { paint: green, loft: ['lights'] },
            },
          },
        ],
      ],
    },
    {
      ...south,
      type: 'tallBayRow',
      edge: 4,
      eaves: 6.3,
      ridge: 8.55,
      depth: 8.65,
      heads: [2.72, 5.51],
      homes: [
        ['w176956021', 'R', { paint: blue }],
        ['w176956034', 'L', { garden: 'rail', paint: green }],
      ],
    },
    {
      ...south,
      type: 'tallBayRow',
      eaves: 6.35,
      ridge: 8.3,
      depth: 8.33,
      heads: [2.72, 5.55],
      homes: [
        ['w176956036', 'R', { edge: 5, garden: 'privet' }],
        ['w176956050', 'L', { edge: 4, paint: '#4c6052' }],
      ],
    },
    {
      ...south,
      type: 'tallBayRow',
      eaves: 6.45,
      ridge: 8.5,
      depth: 9.18,
      heads: [2.78, 5.65],
      homes: [
        ['w176956023', 'R', { edge: 4, paint: '#832f28' }],
        ['w176956048', 'L', { edge: 2, garden: 'privet', paint: blue }],
      ],
    },
    {
      ...south,
      type: 'tallBayRow',
      edge: 8,
      eaves: 6.1,
      ridge: 8.1,
      depth: 8.46,
      heads: [2.59, 5.36],
      homes: [
        ['w172167299', 'RLR', { each: { 0: { garden: 'rail' }, 1: { paint: green }, 2: { garden: 'hedge' } } }],
      ],
    },
    {
      ...south,
      type: 'tallBayRow',
      edge: 8,
      eaves: 6,
      ridge: 8.4,
      depth: 9.27,
      heads: [2.55, 5.33],
      homes: [
        [
          'w172167308',
          'LRL',
          { each: { 0: { loft: ['light'] }, 1: { paint: blue }, 2: { garden: 'privet', paint: green } } },
        ],
      ],
    },
    {
      ...south,
      type: 'tallBayRow',
      edge: 12,
      eaves: 5.9,
      ridge: 7.8,
      depth: 8.55,
      heads: [2.53, 5.23],
      homes: [
        [
          'w172167267',
          'RLRLR',
          {
            at: [4.45, 8.87, 13.12, 17.89],
            each: {
              0: { garden: 'privet', paint: blue },
              1: { paint: '#344967' },
              2: { garden: 'hedge', loft: ['light'] },
              3: { paint: green },
              4: { garden: 'rail' },
            },
          },
        ],
      ],
    },
    {
      ...south,
      type: 'stoneBayRow',
      edge: 10,
      eaves: 5.8,
      ridge: 8.2,
      depth: 8.47,
      heads: [2.55, 5.13],
      homes: [
        [
          'w172167209',
          'LRLR',
          { each: { 0: { paint: '#373a36' }, 2: { garden: 'privet', paint: '#742f32' }, 3: { paint: green } } },
        ],
      ],
    },
    {
      ...south,
      type: 'tallBayRow',
      edge: 4,
      eaves: 6.2,
      ridge: 8.05,
      depth: 9.15,
      heads: [2.65, 5.45],
      homes: [
        ['w176956032', 'R', { paint: blue }],
        ['w176956039', 'L', { garden: 'privet', paint: '#6c3c31' }],
      ],
    },
    {
      type: 'verandaVilla',
      edge: 4,
      eaves: 6.4,
      ridge: 8.1,
      depth: 9.91,
      garden: 'privet',
      rear: [5.32, 6.46, 'gable'],
      homes: [['w172167342', 'L', { paint: '#283f39', bay: { wide: 3.18 }, lower: [[0.43, 0.91, 1]] }]],
    },
  ],
  blocks: [
    // Hartington Court, two low floors and a return by the garage drive.
    [
      'w172167296',
      'councilFlats',
      {
        front: 0,
        floors: 2,
        eaves: 6,
        ridge: 7.7,
        wall: 'gault:#b09670',
        walls: { 0: ['WwnWwW', 'WwDWwW'], 3: ['s'], 4: ['Ww'] },
        canopy: 'slab',
        bands: [[3, 0.16, 'brick:#904e3c']],
        door: '#364748',
      },
    ],
  ],
} satisfies StreetStudy
