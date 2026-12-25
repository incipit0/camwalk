import type { StreetStudy } from '../streetStudies'

// Benson Street, the terrace between Westfield Lane and Canterbury Street on the
// south-east side, the row opposite and the pair at the corner of Canterbury
// Street. Benson Street was the first of these streets to be built, before the
// map of 1886. Grey gault brick, slate and some red dressings hold it together:
// Castle and Victoria Road Conservation Area Appraisal, June 2012, page 29.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Measured: eaves and ridges, Environment Agency 1 m height survey flown on 11
// December 2019. The survey reads 7.3 m for the eaves of w1355669921. A loft
// room at its back would explain that, and its front keeps the line of the row.
//
// No photograph of these fronts was found. Doors, coats, windows and dressings
// follow the neighbouring streets in the photographs of the appraisal: painted
// lintels, two sashes above and one below, some fronts painted white.
const cream = 'painted:#e4ded0',
  white = 'painted:#eceae4',
  red = 'brick:#94604c',
  grey = 'gault:#a59572'

export default {
  homes: [
    {
      type: 'lintelRow',
      eaves: 6,
      ridge: 8.1,
      depth: 8.1,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      outrigger: false,
      homes: [
        [
          'w1355669921',
          'R',
          {
            edge: 2,
            ridge: 8.7,
            eaves: 6.3,
            depth: 8.4,
            rear: [
              [3.7, [5.4, 6.8, 'shed']],
              [5, 2.7],
            ],
            paint: '#33413c',
          },
        ],
        [
          'w1355669920',
          'L',
          {
            edge: 4,
            eaves: 6.1,
            ridge: 8.4,
            rear: [
              [3.9, [5, 6.4, 'shed']],
              [5, 2.6],
            ],
            coat: cream,
            paint: '#7a2f2b',
          },
        ],
        ['w1355669919', 'R', { edge: 2, rear: 2.8, paint: '#2b3d57', loft: ['light'] }],
        ['w1355669918', 'L', { edge: 2, rear: [4.9, 6.3, 'shed'], paint: '#33413c' }],
        ['w1355669917', 'R', { edge: 2, rear: 2.8, coat: white, paint: '#4d6b73' }],
        ['w1355669916', 'L', { edge: 2, rear: [4.9, 6.3, 'shed'], paint: '#26282a', loft: ['light'] }],
        ['w1355669915', 'R', { edge: 2, rear: 2.8, paint: '#7a2f2b' }],
        [
          'w161827801',
          'L',
          {
            edge: 6,
            eaves: 5.7,
            ridge: 7.9,
            rear: [
              [3.7, [4.7, 6.2, 'shed']],
              [6, 2.6],
            ],
            coat: cream,
            paint: '#2b3d57',
          },
        ],
        // House of double width at the corner. Its long side stands along Westfield Lane.
        [
          'w1355669914',
          'C',
          {
            edge: 2,
            eaves: 5.7,
            ridge: 8.4,
            depth: 8.4,
            lower: [
              [0.2, 1.02, 1],
              [0.8, 1.02, 1],
            ],
            upperWindows: [
              [0.2, 0.98, 1],
              [0.5, 0.78, 1],
              [0.8, 0.98, 1],
            ],
            stack: 'both',
            pots: 4,
            rear: [4.9, 6.8, 'gable'],
            walls: { right: { upper: [[0.3, 0.9, 1]], lower: [[0.68, 0.9, 1]] } },
            paint: '#33413c',
          },
        ],
      ],
    },
    // Four houses in one outline, with red courses.
    {
      type: 'bandedRow',
      edge: 0,
      eaves: 5.4,
      ridge: 7.6,
      depth: 8.2,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      outrigger: false,
      homes: [
        [
          'w161768100',
          'RLRL',
          {
            rear: [
              [2.8, [4.6, 6, 'shed']],
              [4, 2.6],
            ],
            each: {
              0: { paint: '#26282a' },
              1: { coat: white, paint: '#4d6b73' },
              2: { paint: '#7a2f2b' },
              3: { paint: '#33413c', loft: ['light'] },
            },
          },
        ],
      ],
    },
    // Three floors behind small front gardens, taller than the rest of the street.
    {
      type: 'tallTownRow',
      edge: 0,
      eaves: 8.2,
      ridge: 11.3,
      depth: 9.8,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      lintel: red,
      arch: 'segment',
      raise: 0,
      cellar: [],
      heads: [2.55, 5.2],
      tall: [1.65, 1.45],
      outrigger: false,
      garden: 'wall',
      homes: [['w161768101', 'RL', { each: { 0: { paint: '#2b3d57' }, 1: { paint: '#33413c' } } }]],
    },
    // The pair at the corner. Its side stands on the footway of Canterbury Street.
    {
      type: 'lintelRow',
      edge: 0,
      eaves: 5.7,
      ridge: 7.9,
      depth: 8.6,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      outrigger: false,
      garden: 'wall',
      homes: [
        [
          'w161768102',
          'RL',
          {
            rear: [4.8, 6.4, 'gable'],
            each: { 0: { paint: '#7a2f2b' }, 1: { paint: '#26282a' } },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Chamberlin Court. The appraisal of 2012 calls it three storeys of stock brick
    // with front gabled projections. Bays, windows and doors are estimates.
    [
      'w161768117',
      'courtFlats',
      {
        front: 1,
        eaves: 7.6,
        ridge: 10.2,
        wall: 'gault:#b79a68',
        cover: 'slate:#66686c',
        bands: [[2.6, 0.15, 'brick:#97543f']],
        gablePosts: false,
        bars: [
          { edge: 1, deep: 12.1 },
          { edge: 6, deep: 12.9 },
          // The roof turns with the cut corner. This depth lets its hips meet both ridges.
          { edge: 0, deep: 8.6 },
        ],
        walls: {
          1: ['wWwwWwwWw', 'wWwwWwwWw', 'wWDwWwDWw'],
          6: ['wWwwWw', 'wWwwWw', 'wWDwWw'],
          0: ['wWw', 'wWw', 'wWw'],
        },
        gablets: [
          [1, 0.17, 4],
          [1, 0.5, 4],
          [1, 0.83, 4],
          [6, 0.25, 4],
          [6, 0.75, 4],
        ],
        sizes: { W: [1.8, 1.2, 3], w: [0.95, 1.2, 1] },
        frame: '#e9e7df',
      },
    ],
  ],
} satisfies StreetStudy
