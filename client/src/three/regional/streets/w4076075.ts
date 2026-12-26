import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Sherlock Road. The bend is a change in building line as well as
// direction. Detached houses on the inside, matching pairs on the
// Woodlark side and a three-storey block at the Huntingdon Road end.
// 1930s semi, bay windows and room for cars in front
// https://www.onthemarket.com/details/14262052/
// Sherlock Court, pitched roof with a dark vertical section of glazing
// and boarding interrupting the long rows of windows
// https://www.rightmove.co.uk/house-prices/cb3/sherlock-road.html
// https://media.onthemarket.com/properties/5346021/641696377/document-0.pdf
// Listings undated, consulted 26 December 2026. For the grass verges
// see the West Central Area Committee programme, 2022
// https://democracy.cambridge.gov.uk/documents/s61170/Environmental%20Improvement%20Programme%20-%20WCAC%202022%20v2.pdf
// Footprints and street addresses from OSM. Heights use the EA 2022
// regional composite where available, paired at party walls. Wing roofs,
// door hands, brick colours, planting and street furniture are estimates.
const brick = 'brick:#995e49'
const cream = 'render:#e5dfce'
const white = 'render:#eeece1'
const tile = 'tile:#834535'
const detached = {
  type: 'detached',
  cover: 'plain:#604a3d',
  stackWall: brick,
  gardenWall: brick,
  gutter: '#373534',
  doorStyle: 'stained',
  wall: brick,
  flatBacks: true,
} as const
const pair = {
  ...detached,
  type: 'tallBaySemi',
  edge: 3,
  quoins: false,
  cover: 'plain:#57463f',
  bay: { top: 'roof', wide: 2.8, out: 0.68 },
  door: 3.3,
  lower: [[0.15, 1.35, 2]],
  upperWindows: [
    [0.15, 1.35, 2],
    [0.415, 1.05, 2],
  ],
} satisfies HomeChange & { type: 'tallBaySemi' }

export default {
  footway: 2.15,
  tarmac: true,
  verges: [
    [0, -1, 15.6, 23.4, 8.1],
    [0, -1, 29.3, 38.6],
    [0, -1, 45, 52, 9.1],
    [0, -1, 62, 66.3],
    [0, 1, 19.2, 26.2, 7.7],
    [0, 1, 39.8, 45.9],
    [0, 1, 58.3, 68.5, 8.2],
    [1, -1, 14.4, 20.8],
    [1, -1, 24.5, 29.9, 8.3],
    [1, 1, 11, 32, 10.1],
    [1, 1, 35, 42],
    [2, -1, 19.7, 27.4, 7.1],
    [2, 1, 19.4, 24.9],
    [3, -1, 8, 13.5],
    [3, -1, 23.7, 28.6, 7.8],
    [3, -1, 42.4, 47.2],
    [3, -1, 62.2, 65.8, 8.2, 64.8],
    [3, 1, 22.4, 25.4],
    [3, 1, 42.7, 46],
    [3, 1, 62.1, 65.8, 8.1],
  ],
  posts: [
    [0, 1, 20.2, 'lamp'],
    [1, 1, 25.7, 'lamp'],
    [2, 1, 22.5, 'lamp'],
    [3, 1, 44.6, 'lamp'],
    [3, -1, 63.1, 'pole'],
  ],
  blocks: [
    [
      'w158293891',
      'councilFlats',
      {
        front: 2,
        roof: 'gable',
        eaves: 8,
        ridge: 10,
        ridges: 'along',
        wall: 'brick:#b18361',
        cover: 'concrete:#5a5046',
        frame: '#f1f0e8',
        gutter: '#342e2b',
        finishes: { a: 'board:#553b2a' },
        clad: { 2: ['....a....'] },
        walls: { 2: ['WwwWgWwwW', 'WwwWDWwwW'], 0: ['wWwwWwWwwWw', 'wFwwWwWwwFw'], 1: ['.s.'], 3: ['.s.'] },
        door: '#442f23',
        canopy: 'slab',
        sizes: { W: [2.45, 1.55, 4], w: [1.75, 1.5, 2], g: [1.72, 1.9, 2], D: [1.9, 2.2, 2] },
        paths: [
          [
            [16.05, -0.1],
            [16.05, -6.65],
          ],
        ],
        fences: [
          ['wall', [0, -5.6], [14.7, -5.6], 0.68],
          ['wall', [17.4, -5.6], [32.1, -5.6], 0.68],
          ['beds', [2, -1.1], [13.8, -1.1], 0.65],
          ['beds', [18.6, -1.1], [30.2, -1.1], 0.7],
        ],
      },
    ],
  ],
  homes: [
    // On the left from Huntingdon Road. Keep the side wings behind
    // the entrance fronts, including the low house at the narrowing.
    {
      ...detached,
      type: 'bungalow',
      edge: 2,
      eaves: 3.2,
      ridge: 4.7,
      depth: 10,
      side: [2.9, 4.35, 'hip'],
      rear: 2.7,
      homes: [
        [
          'w162026754',
          'C',
          { garden: 'privet', drive: 'side', paving: 'gravel', porch: 'recess', paint: '#623829' },
        ],
      ],
    },
    {
      ...detached,
      edge: 2,
      eaves: 5.65,
      ridge: 7.85,
      depth: 9.4,
      side: { eaves: 2.65, garage: true },
      rear: [2.5, 3.4, 'lean'],
      homes: [
        [
          'w162026757',
          'L',
          { garden: 'wall', drive: 'side', upper: cream, bay: { wide: 2.75, top: 'hip' }, porch: 'arch' },
        ],
      ],
    },
    // Wide face onto the second arm of the bend. The short west
    // return is very close to the footway so the garden ends here.
    {
      ...detached,
      edge: 5,
      eaves: 6.2,
      ridge: 8.4,
      depth: 9.85,
      crown: 3.7,
      rear: [5.3, 7.1, 'hip'],
      stack: 'both',
      homes: [
        [
          'w162026751',
          'C',
          {
            garden: 'hedge',
            drive: 'front',
            paving: 'block',
            upper: cream,
            porch: 'arch',
            paint: '#1c3938',
            bay: { wide: 3.1, top: 'hip', twin: true, at: 0.865 },
            lower: [
              [0.325, 1.95, 3],
              [0.675, 1.95, 3],
            ],
            upperWindows: [
              [0.135, 2.1, 3],
              [0.325, 1.95, 3],
              [0.5, 1.3, 2],
              [0.675, 1.95, 3],
              [0.865, 2.1, 3],
            ],
            walls: {
              left: {
                lower: [
                  [0.25, 1.45, 2],
                  [0.7, 1.6, 2],
                ],
                upper: [
                  [0.31, 1.75, 2],
                  [0.7, 1.6, 2],
                ],
              },
            },
          },
        ],
      ],
    },
    {
      ...detached,
      edge: 3,
      eaves: 5.9,
      ridge: 8.2,
      depth: 6.65,
      rear: [5.35, 6.9, 'hip'],
      homes: [
        [
          'w162026752',
          'C',
          {
            wall: cream,
            garden: 'privet',
            drive: 'front',
            paving: 'gravel',
            paint: '#594439',
            bay: { wide: 2.8, twin: true, at: 0.79, shape: 'square', top: 'hip' },
            upperWindows: [
              [0.21, 2.25, 3],
              [0.5, 1.25, 2],
              [0.79, 2.25, 3],
            ],
          },
        ],
      ],
    },
    // Widely spaced detached group opposite the three pairs.
    {
      ...detached,
      edge: 1,
      homes: [
        [
          'w162026750',
          'C',
          {
            eaves: 5.9,
            ridge: 8.3,
            garden: 'hedge',
            drive: 'front',
            upper: white,
            bay: { twin: true, at: 0.8 },
            upperWindows: [
              [0.2, 1.8, 3],
              [0.5, 0.9, 1],
              [0.8, 1.8, 3],
            ],
            paint: '#304744',
          },
        ],
        [
          'w162026761',
          'R',
          {
            eaves: 5.9,
            ridge: 7.5,
            side: { eaves: 5.6, ridge: 7.2, roof: 'hip', garage: true },
            garden: 'open',
            drive: 'side',
            paving: 'block',
            porch: 'hood',
            bay: { shape: 'square', wide: 2.5, top: 'hip' },
            paint: '#634338',
          },
        ],
        [
          'w162026756',
          'R',
          {
            eaves: 6.1,
            ridge: 8,
            side: { eaves: 2.75, garage: true },
            garden: 'wall',
            drive: 'side',
            upper: cream,
            door: 2.95,
            lower: [[0.145, 1.35, 2]],
            upperWindows: [
              [0.145, 1.35, 2],
              [0.36, 1.1, 2],
              [0.755, 2.2, 3],
            ],
            bay: { wide: 2.8, at: 0.755, top: 'hip' },
            paint: '#2d4055',
          },
        ],
        [
          'w162026749',
          'L',
          {
            edge: 3,
            eaves: 5.9,
            ridge: 7.85,
            side: { eaves: 5.55, ridge: 7.45, roof: 'hip', wall: cream },
            garden: 'hedge',
            drive: 'front',
            porch: 'arch',
            bay: { wide: 2.65, storeys: 2, apron: tile, top: 'roof' },
            upperWindows: [[0.19, 0.95, 1]],
            paint: '#36403b',
          },
        ],
      ],
    },
    // The first plot is on the continuation past the corner. Its postal
    // street is Sherlock Road but the access faces Sherlock Close.
    {
      ...detached,
      edge: 5,
      eaves: 6.5,
      ridge: 8.3,
      depth: 7.8,
      rear: 2.9,
      road: 'w9039411',
      homes: [
        [
          'w162141754',
          'C',
          {
            garden: 'privet',
            drive: 'front',
            paving: 'block',
            plot: 5.3,
            // Continue across the wedge of grass between the hedge
            // and the turn from Sherlock Road into Sherlock Close.
            crossing: 3.04,
            bay: { twin: true, at: 0.805, wide: 2.65, top: 'hip' },
            upperWindows: [
              [0.195, 2.25, 3],
              [0.5, 1.4, 2],
              [0.805, 2.25, 3],
            ],
            paint: '#25394b',
          },
        ],
      ],
    },
    {
      ...detached,
      edge: 3,
      eaves: 6,
      ridge: 8.2,
      homes: [
        [
          'w162141750',
          'C',
          {
            garden: 'hedge',
            drive: 'front',
            paving: 'gravel',
            wall: cream,
            porch: 'gable',
            bay: { wide: 2.85, twin: true, at: 0.79 },
            upperWindows: [
              [0.21, 2, 3],
              [0.5, 1.55, 2],
              [0.79, 2, 3],
            ],
            paint: '#584137',
          },
        ],
        [
          'w162141768',
          'L',
          {
            edge: 1,
            eaves: 6,
            ridge: 7.6,
            depth: 9.3,
            side: { eaves: 5.45, ridge: 7.15, roof: 'hip', garage: true },
            rear: 2.8,
            garden: 'hedge',
            drive: 'side',
            flank: 'hedge',
            porch: 'recess',
            upper: white,
            bay: { wide: 2.25, top: 'hip' },
          },
        ],
        [
          'w162038014',
          'R',
          {
            edge: 5,
            eaves: 5.8,
            ridge: 7.75,
            depth: 9,
            rear: [
              [2.3, 3],
              [5.5, 2.65],
            ],
            garden: 'privet',
            drive: 'front',
            flank: 'hedge',
            bay: { wide: 2.6, storeys: 2, apron: tile, top: 'roof' },
            upperWindows: [[0.19, 0.9, 1]],
            porch: 'arch',
          },
        ],
      ],
    },
    {
      ...pair,
      eaves: 5.85,
      ridge: 7.8,
      depth: 8.6,
      homes: [
        [
          'w162038023',
          'L',
          { garden: 'wall', drive: 'side', paving: 'gravel', bay: { apron: tile }, paint: '#6c3e33' },
        ],
        ['w169627172', 'R', { garden: 'hedge', drive: 'front', upper: white, paint: '#32464e' }],
      ],
    },
    {
      ...pair,
      eaves: 5.9,
      ridge: 8,
      depth: 8.25,
      upper: cream,
      homes: [
        ['w169627173', 'L', { garden: 'privet', drive: 'front', paint: '#4a352c' }],
        [
          'w162038029',
          'R',
          { garden: 'wall', drive: 'side', porch: 'glazed', bay: { apron: tile }, paint: '#e5e3dc' },
        ],
      ],
    },
    {
      ...pair,
      eaves: 5.25,
      ridge: 7.4,
      depth: 8.6,
      cover: 'plain:#604939',
      homes: [
        [
          'w169627171',
          'L',
          { garden: 'open', drive: 'side', paving: 'block', rear: 2.8, bay: { top: 'flat', apron: cream } },
        ],
        [
          'w162038019',
          'R',
          { garden: 'hedge', drive: 'front', rear: [2.6, 3.4, 'lean'], porch: 'recess', paint: '#355654' },
        ],
      ],
    },
    {
      ...detached,
      edge: 3,
      eaves: 5.4,
      ridge: 7.5,
      depth: 9.3,
      rear: [2.6, 3.4, 'hip'],
      homes: [
        [
          'w162038012',
          'R',
          {
            garden: 'wall',
            drive: 'front',
            paving: 'gravel',
            upper: cream,
            porch: 'arch',
            bay: { wide: 2.8, top: 'hip' },
            paint: '#4a3931',
          },
        ],
      ],
    },
    {
      ...detached,
      type: 'tallBaySemi',
      edge: 5,
      eaves: 5.7,
      ridge: 7.1,
      depth: 9.1,
      rear: 2.8,
      side: [5.2, 6.4, 'hip'],
      quoins: false,
      homes: [
        [
          'w162038016',
          'L',
          { garden: 'hedge', drive: 'none', flank: 'hedge', bay: { wide: 2.15 }, paint: '#2d4548' },
        ],
      ],
    },
  ],
} satisfies StreetStudy
