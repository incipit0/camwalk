import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// West of Stevenson Court, including the detached return to River Lane.
// CHS estate plan (2018 OS base). The 4 December 2002 planning report
// places the homes behind The Mallards. EPC age bands include 1991–95
// and 1996–2002, with both houses and flats (read 26 December 2026).
// https://www.chsgroup.org.uk/wp-content/uploads/84.-River-Lane.pdf
// https://democracy.cambridge.gov.uk/Data/Planning/20021204/Agenda/C021088%20Tesco%2C%20Cheddars%20Lane.pdf
// https://www.streetlist.co.uk/cv/cb5/cb5-8/stevenson-court
// EA 1 m regional survey (2022 composite) by group. Allocation of doors,
// finishes, divisions between flats, planting and parking are estimates.

const court = {
  edge: 0,
  wall: 'gault:#bfa37c',
  cover: 'concrete:#745144',
  hood: 'concrete:#745144',
  band: 'brick:#96543e',
  bandAt: [2.62],
  bandHigh: 0.15,
  lintel: 'brick:#96543e',
  frame: '#ebe9df',
  trim: '#59483d',
  sill: '#9a5841',
  garden: 'beds',
  drive: 'none',
  paving: 'block',
  bins: false,
  heads: [2.19, 4.52],
  tall: [1.18, 1.12],
  lower: [[0.68, 1.58, 2]],
  upperWindows: [
    [0.23, 0.88, 1],
    [0.69, 1.4, 2],
  ],
} satisfies HomeChange

export default {
  posts: [
    [0, -1, 7.65, 'lamp'],
    [1, -1, 31.8, 'lamp'],
    [1, 1, 58.7, 'lamp'],
  ],
  parking: [
    [1, 17.8, 1.94, 2],
    [1, 24.1, 1.94, 5],
    [1, 38.7, -1.94, 4],
  ],
  homes: [
    {
      type: 'buffHouse',
      ...court,
      edge: 4,
      road: 'w1570733956',
      eaves: 5.61,
      ridge: 6.79,
      depth: 8.4,
      roof: 'hip',
      heads: [2.21, 4.87],
      tall: [1.24, 1.21],
      garden: 'open',
      lower: [
        [0.22, 1.81, 3],
        [0.79, 1.61, 2],
      ],
      upperWindows: [
        [0.23, 1.55, 2],
        [0.52, 0.93, 1],
        [0.81, 1.49, 2],
      ],
      homes: [['w48205340', 'C', { paint: '#344c51' }]],
    },
    {
      type: 'leanPorch',
      ...court,
      eaves: 5.07,
      ridge: 6.91,
      depth: 10.54,
      roof: 'gable',
      // The first doorway lies opposite the end of the mapped segment.
      // Continue the paving as far as the footway beside the paired door.
      garden: 'open',
      homes: [['w118943796', 'RL', { each: [{ paint: '#704438', plot: 8.31 }, { paint: '#304a50' }] }]],
    },
    {
      type: 'leanPorch',
      ...court,
      road: 'w118943790',
      eaves: 5.11,
      ridge: 6.8,
      depth: 9.22,
      homes: [
        [
          'w48205334',
          'LRL',
          {
            each: [
              { paint: '#334151' },
              // The middle walk reaches the side pavement at the turn.
              // The end walk joins it sideways in prioryApproaches.
              { paint: '#614234', garden: 'open', plot: 7.23 },
              {
                paint: '#36534a',
                plot: 2.7,
                garden: 'open',
                walls: { right: { upper: [[0.31, 0.94, 1]], lower: [[0.74, 1.16, 2]] } },
              },
            ],
          },
        ],
      ],
    },
  ],
  // The irregular outline across the court has a pair of substantial
  // projections. The shared entrances sit in the recessed portions.
  blocks: [
    [
      'w48205342',
      'courtFlats',
      {
        front: 8,
        // Return the third path to the pavement before the turning head.
        mitrePaths: true,
        paths: [
          [
            [-6.92, 0.24],
            [-6.92, -6.82],
          ],
          [
            [1.18, 0],
            [1.18, -6.94],
          ],
          [
            [9.1, 0.4],
            [9.1, -4.4],
            [3.4, -4.4],
            [3.4, -6.96],
          ],
        ],
        floors: 2,
        eaves: 5.32,
        ridge: 6.84,
        roof: 'gable',
        wall: 'gault:#c1a580',
        cover: 'concrete:#715346',
        frame: '#e8e6dc',
        trim: '#574539',
        bands: [[2.62, 0.15, 'brick:#995c44']],
        canopy: 'hood',
        glazing: 'top',
        head: 2.1,
        walls: {
          0: ['.'],
          1: ['.'],
          2: ['WwwWww', 'WwwWww'],
          3: ['.wn', 'w..'],
          4: ['n', 'D'],
          5: ['.'],
          6: ['WW', 'WW'],
          7: ['.'],
          8: ['nw', 'Dw'],
          9: ['.'],
          10: ['W', 'W'],
          11: ['.'],
          12: ['n', 'D'],
          13: ['n.w', 'w..'],
        },
      },
    ],
  ],
} satisfies StreetStudy
