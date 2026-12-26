import type { StreetStudy } from '../streetStudies'

// Rathmore Road. The north side includes a bay-fronted brick and tiled
// semi dated to 1922. South-facing gardens on the opposite terrace back
// onto the garage lane. The sale sheet shows the slate hood over the low
// bays and doors, chequered path, red heads, sash windows and low wall.
// https://www.onthemarket.com/details/19405093/
// https://alto-live.s3.amazonaws.com/y8NNX3Sxxyr-jDfHgAdfX2ng9KQ/IPFz5lqyQdSHuClSFK3aOEcTHio/Brochure/%5B0%5D/p16NFEOFPUW56de7RToVvg.pdf
// Sale sheets checked 26 December 2026. Building outlines and sides from
// the 16 December OSM extract, heights from the EA 1 m regional survey.
// Divisions follow the rear wings. Exact party lines, individual finishes,
// conversions, gardens and lighting are estimates.
const red = 'brick:#97543f'
const green = '#30524a'
const blue = '#2c465c'
const ivory = 'painted:#eae5d9'
export default {
  footway: 1.48,
  // The way runs towards Hills Road. Keep clear of the angled entries
  // to w213140727 and the access between the two pairs at the west end.
  posts: [
    [0, 1, 17, 'lamp'],
    [0, -1, 46.3, 'pole'],
    [0, 1, 64.5, 'lamp'],
    [0, -1, 89, 'lamp'],
    [1, 1, 17.2, 'pole'],
    [2, 1, 17, 'lamp'],
  ],
  homes: [
    // North. The first two outlines have no height fit. Continue the
    // eaves and red band of the next pair over their mirrored return.
    {
      type: 'quoinedSemi',
      edge: 0,
      depth: 9.26,
      eaves: 5.76,
      ridge: 7.45,
      cover: 'plain:#6d534b',
      garden: 'wall',
      divider: 'hedge',
      drive: 'none',
      paving: 'tiles',
      band: red,
      stack: 'far',
      homes: [
        ['w172152128', 'R', { paint: blue, garden: 'privet' }],
        ['w174446716', 'L', { paint: '#6d3935', garden: 'hedge' }],
      ],
    },
    {
      type: 'tiledSemi',
      edge: 0,
      depth: 10.31,
      eaves: 5.76,
      ridge: 7.4,
      doorStyle: 'stained',
      paving: 'gravel',
      homes: [
        // The lane runs directly beside the west wall. Bring the gravel
        // path a little farther into the front garden.
        [
          'w172152137',
          'L',
          { door: 2, upperWindows: [[0.273, 0.95, 1]], garden: 'open', drive: 'none', paint: green },
        ],
        ['w174446712', 'R', { garden: 'open', drive: 'none' }],
      ],
    },
    {
      type: 'tiledSemi',
      edge: 0,
      eaves: 5.8,
      ridge: 7.35,
      depth: 10.6,
      doorStyle: 'half',
      glazing: 'top',
      porch: 'arch',
      homes: [
        ['w172152124', 'L', { garden: 'wall', drive: 'front', rear: [2.56, 3.33, 'lean'], paint: '#6d3933' }],
        ['w174446715', 'R', { garden: 'privet', drive: 'none', paint: blue }],
      ],
    },
    {
      type: 'redBayRow',
      edge: 2,
      eaves: 6.1,
      ridge: 8.3,
      depth: 8.93,
      outrigger: false,
      rear: [5.42, 6.56, 'shed'],
      paving: 'tiles',
      garden: 'wall',
      heads: [2.64, 5.32],
      homes: [['w172152139', 'R', { paint: green }]],
    },
    {
      type: 'verandaVilla',
      edge: 0,
      depth: 9.32,
      eaves: 6.5,
      ridge: 8.75,
      wall: 'gault:#bda984',
      rear: [5.48, 6.91, 'shed'],
      homes: [
        ['w172152130', 'R', { garden: 'privet', paint: blue }],
        ['w174446713', 'L', { paint: '#70312d', piers: 'cap' }],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 0,
      eaves: 6,
      ridge: 8.5,
      depth: 8.58,
      rear: [
        [5.67, [5.24, 6.34, 'shed']],
        [6, 2.74],
      ],
      outrigger: false,
      wall: 'gault:#b5a177',
      band: red,
      bandAt: [3.01],
      garden: 'wall',
      gardenWall: 'gault:#aa946d',
      divider: 'hedge',
      paving: 'tiles',
      heads: [2.59, 5.32],
      bay: { wide: 2.51, top: 'hip', lights: 2 },
      doorStyle: 'fan',
      homes: [
        [
          'w172152143',
          'RLRLRLRLRLRLR',
          {
            at: [4.93, 10.39, 15.79, 21.18, 26.54, 31.56, 36.82, 42.11, 46.97, 52.32, 57.48, 63.12],
            each: {
              0: { garden: 'privet', paint: blue },
              1: { paint: '#7d3e33', loft: ['light'] },
              2: { garden: 'rail' },
              3: { coat: ivory },
              4: { garden: 'privet', paint: green },
              5: { paint: '#424557', bay: { top: 'parapet' } },
              6: { garden: 'hedge', paint: '#814132' },
              7: { loft: ['lights'], paint: blue },
              8: { garden: 'rail' },
              9: { wall: 'gault:#bfaf88', paint: green },
              10: { garden: 'privet' },
              11: { paint: '#65342c' },
              12: { garden: 'hedge' },
            },
          },
        ],
      ],
    },
    // The small house on the return faces the connecting cycle path.
    // Its door is 4.6 m back from the west edge of w4196835. Estimate
    // a narrow walk across the grass where Rathmore Road ends.
    {
      type: 'buffHouse',
      edge: 1,
      road: 'w4196831',
      depth: 7.62,
      eaves: 5.7,
      ridge: 7.6,
      cover: 'concrete:#615649',
      garden: 'open',
      plot: 4.6,
      paving: 'flags',
      drive: 'none',
      side: [5.65, 7.14, 'cross'],
      homes: [
        [
          'w172152129',
          'L',
          {
            paint: '#3e4444',
            lower: [
              [0.39, 1.3, 2],
              [0.78, 1.76, 3],
            ],
            upperWindows: [
              [0.16, 0.88, 1],
              [0.46, 1.26, 2],
              [0.8, 1.73, 3],
            ],
          },
        ],
      ],
    },

    // South. Each of ten paired brick outriggers on the 110 m outline
    // marks the division between doors. Dimension from its east end.
    {
      type: 'roofedBayRow',
      edge: 42,
      depth: 9.34,
      eaves: 5.8,
      ridge: 7.9,
      rear: [
        [4.71, [5.11, 6.43, 'shed']],
        [4, 2.7],
      ],
      outrigger: false,
      lintel: red,
      arch: 'segment',
      band: red,
      bandAt: [3.18],
      heads: [2.47, 5.06],
      wall: 'gault:#b29f78',
      upperWindows: [
        [0.204, 0.83, 1],
        [0.69, 1.55, 2],
      ],
      bay: { wide: 2.48, out: 0.64 },
      doorStyle: 'half',
      gardenWall: 'gault:#ad9570',
      garden: 'wall',
      divider: 'hedge',
      paving: 'tiles',
      homes: [
        [
          'w172152141',
          'RLRLRLRLRLRLRLRLRLRL',
          {
            at: [
              5.78, 11.39, 17.23, 22.62, 27.61, 33.11, 38.89, 44.02, 49.29, 54.77, 60.38, 65.64, 70.66, 76.47,
              82.25, 87.74, 93.03, 98.08, 103.84,
            ],
            each: {
              0: {
                garden: 'open',
                paint: green,
                bay: { at: 0.534, wide: 2.18, out: 0.55 },
                upperWindows: [
                  [0.173, 0.83, 1],
                  [0.534, 1.55, 2],
                ],
              },
              1: { paint: '#7d352f' },
              2: { garden: 'rail' },
              3: { wall: 'gault:#c1ae8c', paint: blue },
              4: { garden: 'hedge', paint: '#714439', loft: ['light'] },
              5: { paint: green },
              6: { coat: ivory, garden: 'privet' },
              7: { paint: '#2c4656' },
              8: { garden: 'rail', paint: '#7c3827' },
              9: { paint: green, loft: ['lights'] },
              10: { paint: '#41484e' },
              11: { garden: 'privet' },
              12: { paint: blue, coat: ivory },
              13: { paint: '#83372c' },
              14: { wall: 'gault:#b49c76', paint: green },
              15: { garden: 'rail', loft: ['light'] },
              16: { paint: '#422f29' },
              17: { paint: blue, garden: 'hedge' },
              18: { garden: 'wall', paint: '#713f32' },
              19: {
                paint: '#354a47',
                bay: { at: 0.611, wide: 2.46 },
                upperWindows: [
                  [0.204, 0.83, 1],
                  [0.611, 1.55, 2],
                ],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: 2,
      depth: 11.97,
      eaves: 5.7,
      ridge: 6.8,
      garden: 'beds',
      drive: 'front',
      homes: [['w174446714', 'R', { paint: '#32565a', porch: 'hood' }]],
    },
    {
      type: 'verandaVilla',
      edge: 4,
      depth: 8.65,
      eaves: 5.9,
      ridge: 8.7,
      rear: [5.1, 6.42, 'shed'],
      garden: 'privet',
      homes: [['w172152140', 'L', { paint: '#713d31' }]],
    },
    {
      type: 'bungalow',
      edge: 2,
      eaves: 2.9,
      ridge: 4.8,
      depth: 6.75,
      roof: 'gable',
      ridges: 'across',
      wall: 'brick:#a57d66',
      garden: 'beds',
      drive: 'none',
      crossing: 4.43,
      homes: [['w172152120', 'C', { paint: '#495647' }]],
    },
    // West side of Rock Road, south of its northern bend. Count along
    // edge 13 from the southern end. Separate from the Rathmore gardens.
    {
      type: 'stoneBayVilla',
      road: 'w3993179',
      edge: 13,
      eaves: 7.1,
      ridge: 9.3,
      depth: 9.6,
      rear: [
        [5.87, [5.48, 6.7, 'shed']],
        [5, 2.6],
      ],
      heads: [2.98, 6.18],
      tall: [1.96, 1.81],
      garden: 'wall',
      piers: 'cap',
      paving: 'tiles',
      homes: [
        [
          'w172167333',
          'LRLRLRL',
          {
            at: [5.62, 11.49, 17.8, 24.5, 30.54, 36.84],
            each: {
              0: { garden: 'privet' },
              1: { paint: blue },
              2: { garden: 'hedge', loft: ['light'] },
              3: { paint: '#6d2f2d' },
              4: { garden: 'rail' },
              5: { paint: green },
              6: { garden: 'privet' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
