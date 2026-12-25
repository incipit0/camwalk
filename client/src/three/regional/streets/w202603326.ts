import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Norwich Street between Panton Street and the homes east of Francis Passage.
//
// Measured: eaves, ridges and the taller ends, from the Environment Agency 1 m
// height survey flown on 11 December 2019. The party walls follow the paired
// rear wings of the mapped outlines.
//
// Seen: gault fronts on the pavement, stone lintels, paired round-headed doors
// and the two shops at the corners of Francis Passage, in views of the 1960s and
// a night view of number 70 of December 2021.
// https://capturingcambridge.org/projects/newtown/norwich-street/
// The New Town and Glisson Road appraisal names the ornaments in the lintels,
// the fanlights and the boot scrapers.
//
// Estimates: door colours, which houses share a pair of doors away from the
// corners, everything at the back, and the modern houses beside Panton Street,
// of which no photograph was found.
const doors = ['#26282a', '#33493d', '#7b2d28', '#e2ded2', '#31455c', '#8ea39a'] as const
const painted = (
  first: number,
  count: number,
  more: Record<number, HomeChange> = {}
): Record<number, HomeChange> =>
  Object.fromEntries(
    Array.from({ length: count }, (_, i) => [
      i,
      { paint: doors[(first + i * 5 + (i >> 2)) % doors.length], ...more[i] },
    ])
  )

export default {
  homes: [
    {
      type: 'lintelRow',
      porch: 'round',
      motif: true,
      scraper: true,
      eaves: 5.4,
      ridge: 7.7,
      depth: 8.2,
      lower: [[0.7, 0.95, 1]],
      rear: [4.5, 5.6, 'shed'],
      homes: [
        // South side, seen from the street with Francis Passage at the left. The
        // old cycle shop at the corner stands a little higher than the row.
        [
          'w172026857',
          'RRRRLRLRLRLRLRL',
          {
            edge: 38,
            at: [5.5, 10.2, 15, 19.7, 24.9, 30, 34.5, 39, 44, 49, 54, 58.9, 64, 69],
            each: painted(0, 15, {
              0: {
                eaves: 6.1,
                ridge: 8.6,
                shop: { paint: '#e0dcd0', door: 'none', stall: 0.8 },
                lower: [],
                upperWindows: [
                  [0.25, 0.95, 1],
                  [0.72, 0.95, 1],
                ],
              },
            }),
          },
        ],
        [
          'w172026922',
          'LRLRLRLRLRLRLRLRLR',
          {
            edge: 34,
            at: [4.85, 9.7, 15, 20.2, 25.2, 30.2, 35.1, 40, 44.8, 49.6, 54.3, 59.1, 64.1, 69.2, 74.1, 79, 83.4],
            each: painted(3, 18),
          },
        ],
        // North side from Francis Passage. Number 70 was a grocer's.
        [
          'w172026881',
          'RRLRLRLRLRLRL',
          {
            edge: 0,
            at: [5.2, 9.6, 14.3, 19, 23.77, 27.63, 32.87, 37.2, 42.1, 47, 51.68, 55.5],
            each: painted(1, 13, {
              0: {
                paint: '#4f8a4a',
                lower: [],
                shop: { paint: '#dedbd2', door: 'none', round: 2.2, stall: 0.6 },
              },
            }),
          },
        ],
        // West of the passage the two houses at the corner are higher.
        [
          'w172026941',
          'LRL',
          {
            edge: 0,
            at: [5.6, 10.9],
            rear: [4.4, 5.4, 'shed'],
            each: painted(4, 3, {
              1: { eaves: 6.1, ridge: 8.6 },
              2: { eaves: 6.1, ridge: 8.6 },
            }),
          },
        ],
        // The row again after three modern houses, the first with its gable to
        // the street.
        [
          'w172026929',
          'CLRRLRLRLRL',
          {
            edge: 0,
            at: [5.6, 10.4, 15.2, 19.9, 24.6, 29.2, 33.5, 37.7, 43.2, 48.6],
            each: painted(2, 11, {
              0: {
                eaves: 6.6,
                ridge: 9.6,
                ridges: 'each',
                // Nothing behind it: the yard house stands there
                outrigger: false,
                rear: false,
                stack: 'none',
                porch: 'none',
                motif: false,
                scraper: false,
                lower: [
                  [0.2, 1.1, 2],
                  [0.8, 1.1, 2],
                ],
                upperWindows: [
                  [0.24, 1.1, 2],
                  [0.76, 1.1, 2],
                ],
                gableWindows: [[0.5, 1, 2]],
              },
              1: { eaves: 5.8, ridge: 8.3, stack: 'none', motif: false, scraper: false },
              2: { eaves: 5.8, ridge: 8.3, stack: 'none', motif: false, scraper: false },
            }),
          },
        ],
      ],
    },
    // Two short modern rows round the yard behind them. Estimated.
    {
      type: 'infill',
      wall: 'gault:#ab9a76',
      cover: 'slate:#66686c',
      glazing: 'bars',
      garden: 'none',
      lower: [[0.68, 1.3, 2]],
      upperWindows: [
        [0.26, 0.9, 2],
        [0.74, 0.9, 2],
      ],
      homes: [
        // The other row stands against the first six metres of this front. How that end is entered is not known.
        [
          'w172026904',
          'LRL',
          {
            edge: 5,
            depth: 7,
            eaves: 5.6,
            ridge: 7.6,
            rear: [3.2, 4.4, 'lean'],
            each: { 0: { doorStyle: 'none', lower: [], upperWindows: [] } },
          },
        ],
        ['w172026861', 'LR', { edge: 0, eaves: 5.2, ridge: 6.8 }],
      ],
    },
  ],
} satisfies StreetStudy
