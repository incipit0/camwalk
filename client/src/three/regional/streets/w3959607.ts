import type { StreetStudy } from '../streetStudies'

// Romsey Road, the south side from 11 to the corner of Vinery Road.
//
// Eaves, ridges and rear wings come from the Environment Agency 1 m height
// survey flown on 11 December 2019. No photograph of these fronts was found.
// Doors, bays, colours and gardens are estimates by type.

export default {
  homes: [
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 8.1,
      wall: 'gault:#a69b80',
      stackWall: 'gault:#a69b80',
      dentil: 'gault:#a69b80',
      bay: { top: 'parapet', lights: 2, base: 'render:#eceae3', paint: '#e9e6dc' },
      divider: 'wall',
      homes: [
        [
          'w134018343',
          'R',
          { edge: 3, depth: 7.8, main: [1.7, 7.1], side: 3, rear: [5.2, 6.4, 'shed'], stack: 'none' },
        ],
        [
          'w430376626',
          'R',
          {
            edge: 1,
            rear: [
              [4.8, [5.6, 7.6, 'shed']],
              [9, 3],
            ],
          },
        ],
        [
          'w134018353',
          'L',
          {
            edge: 3,
            rear: [
              [4.8, [5.6, 7.6, 'shed']],
              [9, 2.6],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      eaves: 5.6,
      ridge: 7.1,
      depth: 9.1,
      homes: [
        ['w430376433', 'L', { edge: 3, side: { eaves: 2.5, garage: true }, rear: 2.5 }],
        // The left wall leans out by a hand's breadth towards the back. `main` keeps
        // that sliver out of the low addition.
        ['w1504752010', 'R', { edge: 7, main: [-0.13, 6.24], side: 2.5, rear: [4.6, 5.7, 'gable'] }],
      ],
    },
    {
      type: 'infill',
      ridges: 'across',
      eaves: 3.8,
      ridge: 6.1,
      wall: 'brick:#a07661',
      lower: [
        [0.2, 1.3, 2],
        [0.8, 1.3, 2],
      ],
      upperWindows: [[0.5, 1.3, 2]],
      homes: [['w134018341', 'C', { edge: 1 }]],
    },
  ],
} satisfies StreetStudy
