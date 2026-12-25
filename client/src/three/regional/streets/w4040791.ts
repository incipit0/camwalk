import type { StreetStudy } from '../streetStudies'

// The yards north of Pemberton Terrace, reached by St Eligius Place and
// Pemberton Place. They cannot be seen from the streets.
//
// Measured: eaves, ridges and the direction of each roof from the Environment
// Agency 1 m height survey flown on 11 December 2019.
// Stated: Nos 26 to 29 were built behind Brookside by Cound Page in 1992, of
// yellow brick and reconstituted stone on three floors. New Town and Glisson
// Road Conservation Area Appraisal, 2012:
// https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
// Estimates: every door and window here. No dated photograph shows them.
const slate = 'slate:#65686e'

export default {
  homes: [
    {
      type: 'townHouse',
      eaves: 5.8,
      ridge: 7.3,
      wall: 'gault:#ad9a74',
      cover: slate,
      loft: [],
      lower: [
        [0.2, 1.05, 2],
        [0.8, 1.05, 2],
      ],
      upperWindows: [
        [0.2, 0.95, 2],
        [0.5, 0.95, 2],
        [0.8, 0.95, 2],
      ],
      porch: 'hood',
      paint: '#33453f',
      stack: 'far',
      garden: 'none',
      homes: [['w159708246', 'C', { edge: 1 }]],
    },
    {
      // Low cottages, once stables and workshops.
      type: 'flatFront',
      eaves: 4.9,
      ridge: 6.3,
      wall: 'gault:#a4966f',
      cover: slate,
      heads: [2.25, 4.45],
      tall: [1.35, 1.15],
      lower: [
        [0.2, 1.05, 2],
        [0.8, 1.05, 2],
      ],
      upperWindows: [
        [0.2, 0.9, 2],
        [0.8, 0.9, 2],
      ],
      stack: 'none',
      homes: [
        ['w159708247', 'C', { edge: 0, depth: 6, rear: [4.6, 6, 'gable'], paint: '#35506a' }],
        ['w172029708', 'C', { edge: 0, eaves: 5, paint: '#6d3a2c', fill: true }],
      ],
    },
    {
      type: 'garage',
      eaves: 2.6,
      ridge: 3.3,
      wall: 'gault:#a4966f',
      cover: slate,
      ridges: 'along',
      paint: '#4a5450',
      doorStyle: 'none',
      lower: [
        [0.18, 2.3],
        [0.5, 2.3],
        [0.82, 2.3],
      ],
      homes: [['w172029693', 'L', { edge: 1 }]],
    },
    {
      // Four town houses, the middle two under a higher ridge.
      type: 'townHouse',
      road: 'w108498337',
      floors: 3,
      eaves: 8.5,
      ridge: 11.4,
      wall: 'gault:#c3a874',
      cover: 'slate:#5d5f64',
      band: 'render:#d9d2bf',
      bandAt: [2.75],
      bandHigh: 0.2,
      quoins: undefined,
      loft: [],
      paint: '#2f4a58',
      porch: 'recess',
      garden: 'none',
      homes: [
        [
          'w159705529',
          'RLRL',
          { edge: 3, each: { 0: { eaves: 7.9, ridge: 9.7 }, 3: { eaves: 7.9, ridge: 9.7 } } },
        ],
      ],
    },
  ],
} satisfies StreetStudy
