import type { StreetStudy } from '../streetStudies'

// North side of Cavendish Avenue, from the garden courts to Baldock Way.
// The 1883 estate and the 1925 account of the later council houses:
// https://capturingcambridge.org/queen-ediths/cavendish-avenue/the-cavendish-estate/
// https://capturingcambridge.org/queen-ediths/cavendish-avenue/cavendish-avenue-history/
// The 1888 villa at no. 13 has a front bay, low wooden fence and a side
// entrance off a gravel drive. The street photographs also show red brick,
// pale stone dressings and wide, planted forecourts.
// https://search.savills.com/com/en/property-detail/gbcarscas240078
// https://www.zoopla.co.uk/house-prices/cambridgeshire/cambridge/cavendish-avenue/cb1-7up/
// Building ranges from the EA survey. The unmeasured corner house shares
// its neighbour’s roof. Plot numbers are uncertain. Window positions,
// villa types, materials, drives and boundary planting are estimates.
const red = 'brick:#a55b46'
const pale = 'gault:#bca47c'
const stone = 'render:#e0d5bc'
export default {
  // Here the edge of the walk follows the northern kerb. Allow a
  // generous footway inside it and keep the promenade free of posts.
  footway: 2.66,
  homes: [
    // Tall villas by the old courts. Two high floors below shallow hips,
    // and brick stacks on both sides of the deeper roofs.
    {
      type: 'stoneBayVilla',
      edge: 0,
      roof: 'hip',
      wall: red,
      stack: 'both',
      stackWall: red,
      band: stone,
      dentil: red,
      bandAt: [3.32, 4.21],
      heads: [2.97, 6.44],
      tall: [2.03, 1.92],
      bay: { twin: true, wide: 3.02, at: 0.807, lights: 3, top: 'hip' },
      upperWindows: [[0.5, 1.69, 2]],
      drive: 'front',
      paving: 'gravel',
      garden: 'privet',
      homes: [
        [
          'w172294697',
          'C',
          { depth: 11.41, eaves: 7.69, ridge: 10.18, paint: '#344f45', sideLight: true, flank: 'wall' },
        ],
        [
          'w172294554',
          'C',
          {
            depth: 11.81,
            eaves: 7.86,
            ridge: 9.93,
            paint: '#5a3127',
            bay: { wide: 3.71, at: 0.814, storeys: 1, top: 'parapet' },
            upperWindows: [
              [0.182, 2.17, 2],
              [0.391, 1.08, 1],
              [0.5, 1.1, 1],
              [0.609, 1.08, 1],
              [0.818, 2.17, 2],
            ],
            garden: 'wall',
            piers: 'cap',
          },
        ],
      ],
    },
    {
      type: 'gaultBay',
      edge: 0,
      depth: 9.74,
      eaves: 5.73,
      ridge: 8.18,
      roof: 'hip',
      wall: pale,
      lintel: red,
      band: red,
      bay: { wide: 2.94, twin: true },
      upperWindows: [
        [0.19, 1.83, 2],
        [0.5, 1.12, 1],
        [0.81, 1.83, 2],
      ],
      drive: 'front',
      paving: 'gravel',
      garden: 'hedge',
      homes: [['w172294721', 'C', { paint: '#375152', loft: ['light'] }]],
    },
    // At the stepped villa the larger western room comes forward
    // and the entrance stays back on its east side.
    {
      type: 'stoneBayVilla',
      edge: [0, 2],
      depth: 10.75,
      eaves: 6.02,
      ridge: 8.67,
      wall: red,
      band: stone,
      stackWall: red,
      stack: 'both',
      dentil: red,
      front: {
        eaves: 5.94,
        ridge: 7.72,
        roof: 'hip',
        walls: {
          front: {
            lower: [
              [0.22, 1.68, 2],
              [0.68, 2.51, 3],
            ],
            upper: [
              [0.24, 1.55, 2],
              [0.69, 1.8, 2],
            ],
          },
        },
      },
      bay: false,
      rear: [4.84, 6.48, 'gable'],
      garden: 'picket',
      drive: 'front',
      paving: 'gravel',
      homes: [['w172294732', 'R', { paint: '#3f4432' }]],
    },
    {
      type: 'gaultTallBay',
      edge: 0,
      depth: 12.64,
      eaves: 6.04,
      ridge: 8.22,
      wall: pale,
      band: red,
      lintel: red,
      side: [2.68, 3.96, 'hip'],
      bay: { wide: 3.28, lights: 3 },
      lower: [[0.406, 1.59, 2]],
      upperWindows: [
        [0.15, 1.13, 1],
        [0.406, 1.6, 2],
      ],
      garden: 'wall',
      piers: 'cap',
      drive: 'front',
      paving: 'gravel',
      homes: [['w172294584', 'R', { paint: '#64372f' }]],
    },
    {
      type: 'stoneBayVilla',
      edge: 0,
      depth: 12.96,
      eaves: 7.12,
      ridge: 9.32,
      roof: 'hip',
      wall: 'brick:#aa6950',
      stack: 'both',
      stackWall: red,
      band: stone,
      dentil: red,
      heads: [2.81, 6.05],
      tall: [1.89, 1.84],
      bay: { wide: 3.46, twin: true, at: 0.81 },
      upperWindows: [
        [0.398, 1.12, 1],
        [0.602, 1.12, 1],
      ],
      garden: 'wall',
      flank: 'hedge',
      piers: 'ball',
      drive: 'front',
      paving: 'gravel',
      rear: [5.44, 6.71, 'hip'],
      homes: [['w172294709', 'C', { paint: '#2e4752', sideLight: true }]],
    },
    // Smaller infill and deep plots either side of the old lodge drive.
    {
      type: 'lowSemi',
      edge: 0,
      eaves: 5.72,
      ridge: 7.31,
      roof: 'hip',
      wall: pale,
      upper: 'render:#dedac8',
      drive: 'front',
      garden: 'privet',
      homes: [
        [
          'w172294711',
          'L',
          {
            depth: 12.24,
            paint: '#3d4c42',
            lower: [
              [0.4, 0.8, 1],
              [0.716, 2.65, 4],
            ],
            upperWindows: [
              [0.225, 1.83, 2],
              [0.69, 2.58, 3],
            ],
          },
        ],
        [
          'w172294586',
          'R',
          {
            depth: 12.9,
            paint: '#5c3f35',
            garden: 'beds',
            lower: [
              [0.373, 2.06, 3],
              [0.758, 2.97, 4],
            ],
            upperWindows: [
              [0.17, 1.42, 2],
              [0.418, 1.54, 2],
              [0.768, 2.72, 4],
            ],
          },
        ],
      ],
    },
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 6.31,
      ridge: 7.82,
      depth: 5.91,
      wall: 'gault:#c09f6c',
      flatBacks: true,
      lintel: red,
      bay: { wide: 3.07, twin: true },
      upperWindows: [
        [0.186, 1.93, 2],
        [0.5, 1.17, 1],
        [0.814, 1.93, 2],
      ],
      rear: [
        [6.04, [5.16, 6.57, 'gable']],
        [5.24, [2.48, 3.56, 'lean']],
      ],
      drive: 'front',
      paving: 'gravel',
      garden: 'rail',
      homes: [['w172294629', 'C', { paint: '#37394a' }]],
    },
    {
      type: 'stoneBayVilla',
      edge: 0,
      wall: pale,
      band: red,
      bay: { wide: 2.98, twin: true, at: 0.812 },
      upperWindows: [[0.5, 1.47, 2]],
      garden: 'privet',
      drive: 'front',
      paving: 'gravel',
      homes: [
        [
          'w172294572',
          'C',
          { depth: 10.8, eaves: 6.1, ridge: 8.12, rear: [5.29, 6.48, 'hip'], paint: '#3b473a' },
        ],
        [
          'w172294588',
          'C',
          {
            depth: 9.92,
            eaves: 6.28,
            ridge: 8.61,
            // Bring the twin bays in from the edge of the drive w952601684.
            bay: { at: 0.762 },
            roof: 'hip',
            stack: 'both',
            rear: [5.36, 6.65, 'gable'],
            garden: 'wall',
            piers: 'cap',
            paint: '#733c2c',
          },
        ],
      ],
    },
    // The two unusually low, long plans beside the service drive.
    {
      type: 'lowBungalow',
      eaves: 3.03,
      ridge: 4.19,
      wall: 'brick:#a77858',
      garden: 'beds',
      drive: 'front',
      homes: [
        [
          'w172294692',
          'C',
          {
            edge: [0, 2],
            depth: 12.15,
            front: { eaves: 2.59, garage: true, paint: '#674d3d' },
            rear: [2.91, 3.74, 'cross'],
            lower: [[0.798, 2.57, 4]],
            paint: '#384b44',
          },
        ],
        [
          'w172294645',
          'R',
          {
            edge: 4,
            depth: 8.51,
            lower: [
              [0.403, 1.55, 2],
              [0.733, 2.58, 4],
            ],
            rear: [
              [3.18, 2.67],
              [8.12, [2.91, 4.12, 'cross']],
            ],
            paint: '#6b493e',
            garden: 'hedge',
            paving: 'gravel',
          },
        ],
      ],
    },
    {
      type: 'gabledDetached',
      edge: 0,
      eaves: 5.03,
      ridge: 7.91,
      depth: 12.57,
      wall: red,
      upper: 'dash:#dfdaca',
      gables: [{ wide: 4.38, top: 7.56, wall: 'tile:#986450' }],
      lower: [[0.408, 2.05, 3]],
      upperWindows: [
        [0.143, 1.52, 2],
        [0.408, 2.05, 3],
      ],
      bay: { wide: 3.48, at: 0.793 },
      rear: [4.62, 5.84, 'hip'],
      drive: 'front',
      flank: 'hedge',
      garden: 'wall',
      homes: [['w172294647', 'R', { paint: '#383b35' }]],
    },
    // Joined pair just beyond the junction, also addressed to the avenue.
    {
      type: 'stoneBayVilla',
      road: 'w23911370',
      // Allow a grass verge behind the flags east of Baldock Way. The
      // walkable area ends at the kerb, so set both boundaries back and
      // carry the gravel drives across the verge to the footway.
      footway: 6.45,
      crossing: 4.68,
      edge: 0,
      eaves: 7.57,
      ridge: 8.92,
      depth: 10.84,
      wall: pale,
      band: red,
      bay: { wide: 3.23, lights: 3 },
      heads: [2.87, 6.22],
      tall: [1.95, 1.84],
      upperWindows: [
        [0.21, 1.35, 2],
        [0.431, 0.923, 1],
      ],
      rear: [5.92, 7.41, 'gable'],
      garden: 'privet',
      drive: 'front',
      paving: 'gravel',
      homes: [
        ['w177338234', 'R', { paint: '#37534a', flank: 'wall' }],
        ['w177338253', 'L', { paint: '#4b3731', garden: 'rail' }],
      ],
    },
    // West side of Baldock Way. The service buildings face one another
    // across the street. Morley Court stands separately north of them.
    {
      type: 'stoneBayVilla',
      road: 'w3292986',
      depth: 8.21,
      eaves: 6.46,
      ridge: 9.26,
      wall: 'gault:#c1aa7f',
      band: red,
      lintel: red,
      bay: { wide: 2.91 },
      rear: [5.42, 6.83, 'gable'],
      garden: 'wall',
      drive: 'front',
      paving: 'gravel',
      homes: [
        ['w177322327', 'R', { edge: 3, paint: '#2c4541' }],
        ['w177322336', 'L', { edge: 1, paint: '#56382d', garden: 'privet' }],
      ],
    },
  ],
  blocks: [
    [
      'w1058191912',
      'store',
      {
        front: 3,
        eaves: 3.54,
        ridge: 3.54,
        wall: 'brick:#91604b',
        parapet: 0.18,
        door: '#455044',
        walls: { 0: ['s.'], 1: ['s..s'], 2: ['.s'], 3: ['LL.LL'] },
      },
    ],
    [
      'w172294693',
      'store',
      {
        front: 1,
        eaves: 5.09,
        ridge: 5.09,
        wall: 'gault:#a59372',
        bands: [[3.61, 0.233, red]],
        door: '#494e49',
        walls: { 0: ['s'], 1: ['LL'], 2: ['s'], 3: ['..'] },
        head: 3.25,
      },
    ],
  ],
} satisfies StreetStudy
