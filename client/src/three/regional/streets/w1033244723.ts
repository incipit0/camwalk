import type { StreetStudy } from '../streetStudies'

// Romsey Road, the last homes on the north side, with the yard behind them and
// the sheds of the gardens on Vinery Road.
//
// Roofs, stacks and rear wings are measured in the Environment Agency 1 m
// height survey flown on 11 December 2019. Photo
// https://www.geograph.org.uk/photo/8248784
// (2026-02-08) looks along the road from about (2257, 527). It shows the gable
// of w430376542 in full and the fronts of all homes but w134019846 at an angle:
// gault brick, slate, two narrow sashes, white bays with a parapet, round white
// door heads and dark pipes. The doors stand beside the rear wings, as on
// Vinery Road.
//
// Estimated: w134019846, both yard buildings, the garage and the finish of the
// sheds. Nothing is known of their use.
const white = { paint: '#efede7', base: 'render:#efede7', top: 'parapet' } as const

export default {
  homes: [
    {
      type: 'gaultBay',
      road: 'w3959607',
      edge: 3,
      eaves: 6,
      ridge: 7.9,
      depth: 7.6,
      wall: 'gault:#a59773',
      lintel: 'render:#e9e5da',
      dentil: 'gault:#aa9b76',
      trim: '#37352f',
      stackWall: 'gault:#a89a75',
      pots: 4,
      porch: 'round',
      bay: { ...white, wide: 2.3, out: 0.65 },
      upperWindows: [
        [0.27, 0.78, 1],
        [0.72, 0.78, 1],
      ],
      homes: [
        [
          'w430376542',
          'R',
          {
            bay: { top: 'battlement' },
            paint: '#2d3138',
            add: [
              { at: [2, 5.3, 7.6, 11.3], wing: { eaves: 5.5, ridge: 7, roof: 'shed' } },
              { at: [2, 5.3, 11.3, 16.2], wing: 2.5 },
            ],
          },
        ],
        [
          'w134019859',
          'L',
          {
            paint: '#6d2f2a',
            add: [
              { at: [0, 3.3, 7.6, 11.3], wing: { eaves: 5.5, ridge: 7, roof: 'shed' } },
              { at: [0, 3.3, 11.3, 13.3], wing: 2.8 },
            ],
          },
        ],
        // Taller, with a box dormer across the back. The yard beside its rear
        // wing is part of the outline and stays a low room here.
        [
          'w134018356',
          'L',
          {
            eaves: 5.9,
            ridge: 8.6,
            depth: 8,
            dentil: 'brick:#8d5241',
            paint: '#54707b',
            loft: ['box'],
            rear: 2.4,
            add: [
              { at: [0, 3.4, 8, 12.1], wing: { eaves: 5, ridge: 6.2, roof: 'shed' } },
              { at: [0, 3.6, 12.1, 17], wing: { eaves: 2.6, ridge: 3.5, roof: 'gable' } },
            ],
          },
        ],
        [
          'w134019853',
          'L',
          {
            edge: 5,
            eaves: 5.7,
            ridge: 7.7,
            depth: 8.1,
            dentil: 'brick:#8d5241',
            rear: {
              eaves: 5.2,
              ridge: 6,
              roof: 'shed',
              walls: {
                left: {},
                right: {
                  lower: [
                    [0.25, 1.1, 2],
                    [0.7, 1.1, 2],
                  ],
                  upper: [[0.45, 0.8, 1]],
                },
              },
            },
          },
        ],
        // A pair. The west half has a box dormer across the back.
        [
          'w430376283',
          'R',
          {
            eaves: 5.9,
            ridge: 7.8,
            depth: 8.3,
            loft: ['box'],
            walls: { rear: { lower: [[0.8, 0.9, 1]], upper: [[0.8, 0.8, 1]] } },
            add: [
              { at: [2, 5.2, 8.3, 12.6], wing: { eaves: 5.4, ridge: 6.8, roof: 'shed', walls: { front: {} } } },
              { at: [1.4, 5.2, 12.6, 15.4], wing: { eaves: 2.9, walls: { front: {} } } },
            ],
          },
        ],
        [
          'w134019851',
          'L',
          {
            eaves: 5.9,
            ridge: 7.8,
            depth: 8.3,
            add: [
              { at: [0, 3, 8.3, 12.6], wing: { eaves: 5.4, ridge: 6.8, roof: 'shed' } },
              { at: [0, 3.6, 12.6, 15.4], wing: 2.7 },
            ],
          },
        ],
      ],
    },
    // Lower and wider than its neighbours, set back at the mouth of the yard.
    {
      type: 'lowSemi',
      road: 'w3959607',
      edge: 3,
      eaves: 5.3,
      ridge: 7,
      depth: 5.9,
      wall: 'gault:#a99a78',
      cover: 'concrete:#57504b',
      porch: 'hood',
      lower: [
        [0.42, 1.2, 2],
        [0.78, 1.8, 3],
      ],
      upperWindows: [
        [0.14, 0.9, 1],
        [0.46, 1.2, 2],
        [0.8, 1.7, 3],
      ],
      garden: 'wall',
      homes: [['w134019846', 'L']],
    },
    // Two low buildings of one plan in the yard.
    {
      type: 'lowBungalow',
      edge: 5,
      eaves: 2.6,
      ridge: 4.2,
      depth: 8.5,
      rear: [2.5, 3.4, 'gable'],
      wall: 'gault:#ab9b79',
      cover: 'concrete:#5b534d',
      lower: [
        [0.34, 1.2, 2],
        [0.6, 1.8, 3],
        [0.86, 1.2, 2],
      ],
      garden: 'none',
      homes: [
        ['w134019860', 'L'],
        ['w134019852', 'L'],
      ],
    },
    {
      type: 'garage',
      edge: 0,
      eaves: 2.4,
      ridge: 3.1,
      ridges: 'each',
      wall: 'gault:#b1a07c',
      cover: 'felt:#565350',
      homes: [['w1504751981']],
    },
    // Sheds at the ends of the gardens. Their doors look at the houses.
    {
      type: 'shed',
      wall: 'plank:#6d5641',
      edge: 0,
      homes: [
        ['w1504751971', 'L', { eaves: 2, ridge: 2 }],
        ['w1504751972', 'L', { eaves: 2, ridge: 2.6, ridges: 'each' }],
        ['w1504751973', 'L', { eaves: 1.9, ridge: 2.2 }],
        ['w1504751974', 'C', { depth: 2.05, eaves: 2, ridge: 2 }],
        ['w1504751975', 'L', { eaves: 1.8, ridge: 2.4 }],
        ['w1504751976', 'C', { edge: 3, eaves: 1.9, ridge: 2.3, ridges: 'each' }],
        ['w1504751977', 'L', { edge: [0, 2], fill: true, eaves: 1.8, ridge: 2.3 }],
        ['w1504751978', 'L', { eaves: 2.1, ridge: 2.1 }],
        ['w1504751979', 'L', { eaves: 1.8, ridge: 2.4 }],
      ],
    },
  ],
} satisfies StreetStudy
