import type { StreetStudy } from '../streetStudies'

// Blinco Grove beyond Morley School, round the bend towards Cherry Hinton.
// The 2021 local trail describes the Edwardian villas, frontage brickwork
// and the survival of an older farmhouse towards this end of the street.
// Keep the wide, low pair on the turn distinct, without assigning a number.
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf#page=5
// https://capturingcambridge.org/projects/queen-ediths/blinco-grove/
// Roofs follow local EA ranges, sharing heights where joined. Unsampled
// outlines take their neighbours' heights. Bay designs, stacks, door sides,
// colour changes and the split into high and low rear rooms are estimates.
const buff = 'gault:#bfaf8d'
const dress = 'brick:#a35d49'
export default {
  posts: [
    [0, 1, 31, 'lamp'],
    [0, -1, 64, 'lamp'],
    [0, 1, 78.4, 'pole'],
    [4, -1, 4.6, 'lamp'],
    [5, 1, 25.8, 'lamp'],
  ],
  homes: [
    // Across from the school grounds and into the inside of the bend.
    {
      type: 'stoneBayVilla',
      edge: 0,
      wall: buff,
      lintel: dress,
      depth: 9.68,
      eaves: 5.84,
      ridge: 8.5,
      garden: 'rail',
      bay: { wide: 2.71 },
      homes: [
        ['w176966082', 'R', { rear: [5.16, 6.35, 'gable'], paint: '#334a52', paving: 'tiles' }],
        [
          'w176966054',
          'L',
          {
            rear: [
              [5.68, [5.16, 6.35, 'gable']],
              [3.45, 2.65],
            ],
            paint: '#493a2d',
            garden: 'privet',
          },
        ],
      ],
    },
    {
      type: 'gabledVilla',
      edge: 0,
      depth: 8.74,
      eaves: 6.32,
      ridge: 9.55,
      wall: 'gault:#bea982',
      lintel: dress,
      band: dress,
      bay: { wide: 2.51 },
      garden: 'wall',
      rear: [5.24, 6.45, 'gable'],
      homes: [
        ['w176966080', 'R', { paint: '#324537', piers: 'cap' }],
        ['w176966070', 'L', { paint: '#893a2c', garden: 'rail', paving: 'tiles' }],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 2,
      depth: 8.38,
      eaves: 6.18,
      ridge: 8.19,
      wall: buff,
      lintel: dress,
      heads: [2.52, 5.33],
      garden: 'privet',
      homes: [
        ['w176966077', 'R', { rear: [5.15, 6.08, 'gable'], paint: '#203345' }],
        // A long skewed range runs back into the wedge-shaped plot.
        [
          'w176966052',
          'L',
          {
            bay: { wide: 2.86 },
            upperWindows: [
              [0.18, 1.06, 1],
              [0.48, 1.14, 1],
              [0.78, 1.6, 2],
            ],
            rear: [
              [5.42, [5.1, 6.1, 'gable']],
              [4.61, [2.52, 3.78, 'gable']],
              [9.89, 2.49],
            ],
            paint: '#60342c',
            garden: 'wall',
            drive: 'front',
            // The far corner of the drive needs another 83 cm at the bend.
            crossing: 3.77,
            paving: 'gravel',
          },
        ],
      ],
    },
    {
      type: 'redBayRow',
      wall: buff,
      depth: 7.59,
      eaves: 5.91,
      ridge: 7.58,
      band: dress,
      lintel: dress,
      bay: { wide: 2.38 },
      garden: 'rail',
      rear: [
        [4.39, [5.11, 6, 'gable']],
        [3.4, 2.63],
      ],
      homes: [
        ['w176966056', 'R', { edge: 2, paint: '#5b3b32' }],
        ['w176966044', 'L', { edge: 0, paint: '#334d4c', garden: 'privet', loft: ['light'], crossing: 4.51 }],
      ],
    },
    {
      type: 'gaultBay',
      depth: 7.45,
      eaves: 5.74,
      ridge: 7.7,
      wall: 'gault:#b69f79',
      lintel: dress,
      garden: 'wall',
      rear: [5, 6.16, 'gable'],
      homes: [
        ['w176966065', 'R', { edge: 2, paint: '#7a3930', piers: 'cap' }],
        [
          'w176966068',
          'L',
          {
            edge: 0,
            paint: '#2b4259',
            rear: [
              [3.98, [5, 6.16, 'gable']],
              [3.37, 2.64],
            ],
            garden: 'privet',
          },
        ],
      ],
    },
    {
      type: 'redArchRow',
      edge: 0,
      depth: 7.5,
      eaves: 5.79,
      ridge: 7.69,
      wall: buff,
      band: dress,
      garden: 'wall',
      rear: [5.08, 6.24, 'gable'],
      homes: [
        ['w176966078', 'R', { paint: '#304038', garden: 'rail' }],
        ['w176966075', 'L', { paint: '#424952', paving: 'tiles', loft: ['lights'] }],
      ],
    },
    {
      type: 'stoneBayRow',
      depth: 7.32,
      eaves: 6.28,
      ridge: 8,
      heads: [2.63, 5.44],
      wall: buff,
      band: dress,
      lintel: dress,
      garden: 'rail',
      rear: [5.22, 6.11, 'gable'],
      homes: [
        ['w176966049', 'R', { edge: 2, paint: '#814439', drive: 'front', garden: 'wall' }],
        [
          'w176966067',
          'L',
          {
            edge: 0,
            rear: [
              [4.19, [5.22, 6.11, 'gable']],
              [4.5, 2.75],
            ],
            garden: 'privet',
            paint: '#28494c',
          },
        ],
      ],
    },
    {
      type: 'redBayRow',
      edge: 0,
      depth: 7.61,
      eaves: 6.71,
      ridge: 8.15,
      heads: [2.76, 5.77],
      wall: buff,
      band: dress,
      rear: [5.49, 6.46, 'gable'],
      homes: [['w176966081', 'L', { paint: '#643931', garden: 'wall', piers: 'cap' }]],
    },
    // Outside of the bend. These houses face back westwards along the
    // street as they approach Magnolia Close.
    {
      type: 'redArchRow',
      depth: 7.39,
      eaves: 5.77,
      ridge: 7.56,
      wall: buff,
      garden: 'wall',
      rear: [5.04, 6.02, 'gable'],
      homes: [
        ['w172265135', 'L', { edge: 4, paint: '#27433d' }],
        ['w176973570', 'R', { edge: 2, garden: 'rail', paint: '#6d3832', loft: ['light'] }],
      ],
    },
    {
      type: 'gaultBay',
      edge: 2,
      depth: 8.09,
      eaves: 5.92,
      ridge: 7.91,
      wall: 'gault:#c7b791',
      lintel: dress,
      bay: { twin: true, wide: 2.41 },
      upperWindows: [
        [0.2, 1.43, 2],
        [0.5, 1.08, 1],
        [0.8, 1.43, 2],
      ],
      homes: [['w172265150', 'C', { garden: 'privet', paint: '#313e52', drive: 'front', paving: 'gravel' }]],
    },
    {
      type: 'bandedRow',
      edge: 2,
      depth: 8.33,
      eaves: 6.59,
      ridge: 8,
      heads: [2.69, 5.62],
      wall: buff,
      band: dress,
      lintel: dress,
      garden: 'wall',
      homes: [
        ['w176973586', 'R', { paint: '#614137', garden: 'rail' }],
        ['w172265181', 'L', { rear: [5.26, 6.46, 'gable'], paint: '#26483d', piers: 'cap' }],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 4,
      eaves: 6.71,
      ridge: 8.34,
      heads: [2.74, 5.73],
      wall: buff,
      band: dress,
      lintel: dress,
      garden: 'wall',
      homes: [
        [
          'w176973575',
          'R',
          {
            depth: 9.62,
            paint: '#772f26',
            rear: [
              [5.01, [5.39, 6.7, 'gable']],
              [7.6, 2.64],
            ],
            bay: { wide: 2.95 },
            garden: 'open',
          },
        ],
        [
          'w176973579',
          'L',
          {
            depth: 8.36,
            eaves: 6.94,
            paint: '#454a50',
            rear: [5.29, 6.39, 'gable'],
            garden: 'rail',
            loft: ['light'],
          },
        ],
        [
          'w176973569',
          'R',
          {
            depth: 9.15,
            paint: '#284656',
            rear: [
              [4.96, [5.17, 6.37, 'gable']],
              [6.03, [2.46, 3.47, 'shed']],
            ],
            drive: 'front',
            paving: 'gravel',
          },
        ],
      ],
    },
    // The fronts of w176973573 and w172265165 are on Blinco Grove.
    // Their southern flank or rear is much closer to the Magnolia spur.
    {
      type: 'flatFront',
      depth: 5.03,
      eaves: 5.45,
      ridge: 7.73,
      wall: 'gault:#b7a17b',
      lintel: dress,
      garden: 'privet',
      lower: [
        [0.2, 1.52, 2],
        [0.8, 1.52, 2],
      ],
      upperWindows: [
        [0.2, 1.49, 2],
        [0.5, 1.1, 1],
        [0.8, 1.49, 2],
      ],
      homes: [
        [
          'w176973573',
          'C',
          {
            edge: 6,

            paint: '#2e4139',
            rear: [
              [4.05, [5.16, 6.73, 'gable']],
              [8.47, [2.5, 3.72, 'gable']],
            ],
            drive: 'front',
            paving: 'gravel',
          },
        ],
        [
          'w176973589',
          'C',
          {
            edge: 2,
            paint: '#323c51',
            garden: 'wall',
            rear: [
              [8.04, [5.16, 6.73, 'gable']],
              [4.5, 2.62],
            ],
          },
        ],
      ],
    },
    {
      type: 'gaultTallBay',
      wall: buff,
      depth: 6.32,
      eaves: 6.82,
      ridge: 8.83,
      heads: [2.76, 5.86],
      band: dress,
      lintel: dress,
      bay: { wide: 2.9, twin: true },
      upperWindows: [
        [0.2, 1.85, 2],
        [0.5, 1.2, 1],
        [0.8, 1.85, 2],
      ],
      garden: 'wall',
      drive: 'front',
      homes: [
        ['w176967983', 'C', { edge: 6, paint: '#683b2c', rear: [5.47, 6.87, 'gable'], side: 2.94 }],
        [
          'w172265165',
          'C',
          {
            edge: 8,
            paint: '#27444b',
            garden: 'privet',
            rear: [5.58, 6.81, 'gable'],
            side: 3.08,
            flank: 'wall',
            paving: 'gravel',
          },
        ],
      ],
    },
    // Matched recesses at the common wall. Keep both main roofs on
    // the inner wall line and cap the projecting ends separately.
    {
      type: 'postWarSemi',
      depth: 8.31,
      eaves: 5.72,
      ridge: 7.61,
      front: [5.71, 6.89, 'gable'],
      wall: 'brick:#b68a66',
      garden: 'privet',
      drive: 'front',
      homes: [
        ['w176967989', 'R', { edge: [4, 0], paint: '#2f4548' }],
        ['w176967991', 'L', { edge: [2, 4], paint: '#524034', garden: 'open' }],
      ],
    },
    {
      type: 'hoodedRow',
      depth: 8.73,
      roof: 'gable',
      eaves: 5.52,
      ridge: 7.53,
      wall: 'brick:#a57453',
      upper: 'render:#e3dac2',
      rear: [2.64, 3.45, 'lean'],
      garden: 'privet',
      drive: 'front',
      homes: [
        // Keep the privet back on the turn. The first drive crosses a
        // two-metre verge, the second only needs a little at the corner.
        ['w176967987', 'R', { edge: 4, paint: '#4b5551', plot: 9.28, side: 2.61, crossing: 2.53 }],
        ['w176967982', 'L', { edge: 2, paint: '#334452', garden: 'open', loft: ['lights'], crossing: 4.39 }],
      ],
    },
    {
      type: 'lowSemi',
      depth: 8.33,
      eaves: 5.71,
      ridge: 7.61,
      wall: 'gault:#b59b6d',
      upper: 'render:#dcd6bd',
      garden: 'wall',
      drive: 'front',
      homes: [
        ['w176967984', 'L', { edge: 6, paint: '#613933', side: 2.58, rear: 2.74 }],
        ['w176967988', 'R', { edge: 2, paint: '#374d46', garden: 'privet', rear: [2.52, 3.14, 'lean'] }],
      ],
    },
    {
      type: 'plainRow',
      edge: 4,
      wall: buff,
      band: dress,
      depth: 8.12,
      eaves: 5.58,
      ridge: 7.43,
      garden: 'wall',
      rear: [2.45, 3.31, 'lean'],
      homes: [
        ['w176967981', 'R', { paint: '#39465a' }],
        ['w176967986', 'L', { garden: 'rail', paint: '#4b3831' }],
      ],
    },
    {
      type: 'redArchRow',
      edge: 2,
      depth: 8.08,
      eaves: 5.71,
      ridge: 7.51,
      wall: buff,
      band: dress,
      garden: 'rail',
      rear: [
        [4.27, [4.89, 6.08, 'gable']],
        [3.51, 2.64],
      ],
      homes: [['w176967980', 'L', { paint: '#2a4239' }]],
    },
  ],
} satisfies StreetStudy
