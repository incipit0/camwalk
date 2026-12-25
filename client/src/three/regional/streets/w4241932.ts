import type { StreetStudy } from '../streetStudies'

// Suez Road, the north end behind Mill Road. Eaves, ridges and wings are measured
// on the Environment Agency 1 m height survey flown on 11 December 2019. The
// fronts follow the same row further along:
// https://www.geograph.org.uk/photo/4283976 (2014).
export default {
  homes: [
    // North end of the long terrace in Suez Road: one window on each floor.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      trim: '#4b4844',
      edge: 2,
      eaves: 5.1,
      ridge: 7.9,
      depth: 7.7,
      wall: 'gault:#b5a47c',
      sides: 'gault:#ab9d77',
      stackWall: 'gault:#8f8162',
      dentil: 'gault:#b5a47c',
      lintel: 'render:#dfd9c8',
      sill: '#dfd9c8',
      lower: [[0.67, 0.92, 1]],
      upperWindows: [[0.67, 0.86, 1]],
      homes: [
        [
          'w132814539',
          'R',
          {
            add: [
              { at: [1.9, 4.3, 7.7, 11.3], wing: [4.9, 6.2, 'shed'] },
              { at: [1.9, 4.3, 11.3, 12.8], wing: [2.2, 3.2, 'lean'] },
            ],
          },
        ],
        ['w430040802', 'L', { loft: ['box'], add: [{ at: [0, 3.6, 7.7, 11.5], wing: [5, 6.9, 'shed'] }] }],
      ],
    },
  ],
} satisfies StreetStudy
