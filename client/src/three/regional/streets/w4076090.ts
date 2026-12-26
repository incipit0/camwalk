import { buff, doors, red, stone, yellow } from '../canterburyParts'
import type { StreetStudy } from '../streetStudies'

// Canterbury Street west of the double bend. The 2012 Castle and Victoria
// Road appraisal, p. 28, describes wider plots, mixed dates and shrub gardens
// towards Halifax. The street still reads as grey gault with slate roofs and
// occasional red details. Compare the narrower continuation in w44221475.
// https://www.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CASTLE%20CAA.pdf
// Door patterns, extension heights, drives, planting and the court's window
// spacing are estimates. OSM gives the two courts' different setbacks and
// the stepped backland plan. The EA composite gives their shallow roof rises.

export default {
  tarmac: true,
  // OSM records lighting. Approximate positions at breaks in the frontages.
  posts: [
    [0, -1, 28, 'lamp'],
    [1, -1, 31.7, 'lamp'],
    [1, -1, 70, 'lamp'],
  ],
  homes: [
    // The short garden before the corner house runs into the pavement. The
    // listed flats and the smaller blocks behind them share the court palette.
    {
      type: 'infill',
      wall: 'gault:#bdad8d',
      cover: 'slate:#686a70',
      flatBacks: true,
      homes: [
        [
          'w161764278',
          'L',
          {
            edge: 3,
            depth: 5.75,
            eaves: 5.5,
            ridge: 7.55,
            garden: 'paved',
            rear: [3, 3.75, 'lean'],
            lower: [[0.62, 2.15, 3]],
            paint: doors[3],
            upperWindows: [
              [0.14, 0.9, 1],
              [0.44, 1.22, 2],
              [0.76, 1.62, 2],
            ],
          },
        ],
        [
          'w161764255',
          'R',
          {
            edge: 1,
            eaves: 6,
            ridge: 7.5,
            garden: 'hedge',
            drive: 'side',
            paving: 'gravel',
            porch: 'hood',
            paint: doors[0],
            wall: 'gault:#b2a381',
            lintel: stone,
          },
        ],
        [
          'w161764268',
          'RL',
          {
            edge: 1,
            eaves: 5.8,
            ridge: 7.5,
            wall: buff,
            garden: 'beds',
            drive: 'none',
            porch: 'hood',
            band: red,
            bandAt: [2.95],
            each: { 0: { paint: doors[1], loft: ['light'] }, 1: { paint: doors[4], garden: 'wall' } },
          },
        ],
      ],
    },
    // North side towards Halifax. Keep the open drives behind the kerb
    // and a strip of planting beside the shorter paths.
    {
      type: 'postWarSemi',
      edge: 3,
      eaves: 5.65,
      ridge: 7.4,
      cover: 'concrete:#59524f',
      gutter: '#464748',
      wall: 'brick:#a67659',
      garden: 'hedge',
      drive: 'side',
      paving: 'block',
      stackWall: 'brick:#91624e',
      flatBacks: true,
      homes: [
        [
          'w161765505',
          'LR',
          {
            eaves: 5.6,
            each: {
              0: { paint: doors[3], garden: 'wall' },
              1: { paint: doors[4], garden: 'privet' },
            },
          },
        ],
        [
          'w161765510',
          'LR',
          {
            eaves: 5.7,
            each: {
              0: { paint: doors[1], upper: 'render:#e1ded1', split: 2.85 },
              1: { paint: doors[3], garden: 'beds' },
            },
          },
        ],
      ],
    },
    {
      type: 'bandedRow',
      edge: 5,
      eaves: 5.85,
      ridge: 7.8,
      depth: 8.3,
      outrigger: false,
      wall: yellow,
      garden: 'privet',
      gardenWall: yellow,
      paving: 'tiles',
      homes: [
        // Slim front beside a wider range at the back. The diagonal outline
        // represents the alignment of the older plot across this bend.
        [
          'w161765506',
          'L',
          { paint: doors[2], depth: 10.8, rear: [5.4, 7, 'cross'], side: [5.4, 7, 'cross'], loft: ['light'] },
        ],
        [
          'w161765508',
          'C',
          {
            eaves: 5.9,
            ridge: 7.9,
            paint: doors[1],
            garden: 'open',
            // The side drive meets the pavement farther out than the door path.
            plot: 7.2,
            bins: false,
            drive: 'side',
            paving: 'gravel',
            bay: {
              shape: 'canted',
              storeys: 1,
              twin: true,
              top: 'hip',
              at: 0.77,
              wide: 2.65,
              out: 0.68,
              lights: 2,
            },
            lower: [],
            upperWindows: [
              [0.23, 1.36, 2],
              [0.5, 1.02, 1],
              [0.77, 1.36, 2],
            ],
            stack: 'both',
            rear: [4.9, 5.85, 'gable'],
          },
        ],
      ],
    },
    {
      type: 'steppedRow',
      edge: 3,
      wall: buff,
      eaves: 5.7,
      ridge: 5.7,
      cover: 'felt',
      parapet: 0.18,
      garden: 'beds',
      drive: 'front',
      panels: 'board:#e3dfd4',
      flatBacks: true,
      homes: [
        [
          'w161765504',
          'LR',
          {
            each: {
              0: { paint: doors[0], loft: ['solar'] },
              1: { paint: doors[3], garden: 'wall' },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w161764285',
      'councilFlats',
      {
        front: 5,
        floors: 2,
        eaves: 5.5,
        ridge: 6.8,
        wall: 'gault:#b8a47f',
        cover: 'concrete:#665d55',
        trim: '#ddd9c9',
        paths: [
          [
            [7.32, 0],
            [7.32, -1.5],
          ],
        ],
        walls: { 5: ['WwnWnww', 'WwDWsww'], 0: ['Wwnw'], 1: ['wsw'], 2: ['wWw'], 9: ['Ws'] },
        widths: { 5: [1.4, 1, 0.93, 1.4, 0.94, 1, 1.1] },
        canopy: 'slab',
        door: '#374d50',
        gutter: '#424343',
        frame: '#e3e0d9',
      },
    ],
    [
      'w161764270',
      'councilFlats',
      {
        front: 7,
        floors: 2,
        eaves: 5,
        ridge: 6.8,
        wall: 'gault:#ae9c7b',
        cover: 'concrete:#665d55',
        gutter: '#424343',
        mitrePaths: true,
        paths: [
          [
            [4.8, 0],
            [4.8, -3.2],
            // Estimated shared access between the long wing of w372029038
            // and the rear return of w161764278, then out to Canterbury Street.
            [15, -3.2],
            [15, -6.75],
            [23.4, -6.75],
            [23.4, -18.2],
          ],
        ],
        walls: { 7: ['Wnw', 'WDw'], 5: ['WwWw'], 4: ['sW'], 0: ['wW'], 8: ['WwW'] },
        usual: ['ws'],
        canopy: 'slab',
        door: '#304951',
        sizes: { W: [1.95, 1.16, 3] },
      },
    ],
  ],
} satisfies StreetStudy
