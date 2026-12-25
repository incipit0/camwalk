import type { StreetStudy } from '../streetStudies'

// West side of Montreal Square, listed under the lane beside it. Pairs built by
// the Cambridge Housing Society in the late 1920s.
//
// Roofs and the low parts behind them are measured on the Environment Agency
// 1 m height survey of 2022. The openings follow
// https://www.geograph.org.uk/photo/7620152 of October 2023, when these walls
// were still yellow gault. Photographs 7938744 and 7938745 of December 2024 show
// the pairs being insulated, some already in this cream render and with plain
// new windows. The pairs here were in scaffold then, so the finish is taken from
// the others.
const road = 'w132851734'

export default {
  homes: [
    {
      type: 'councilPlain',
      road,
      edge: 0,
      eaves: 5.4,
      ridge: 7.9,
      depth: 7.1,
      cover: 'concrete:#574a42',
      crest: '#4d423b',
      glazing: 'plain',
      lower: [[0.62, 1.2, 2]],
      upperWindows: [
        [0.25, 0.95, 2],
        [0.7, 0.95, 2],
      ],
      stackWall: 'gault:#a59871',
      pots: 3,
      garden: 'open',
      paving: 'gravel',
      homes: [
        ['w430376222', 'L', { paint: '#2a2c2e', drive: 'front' }],
        ['w132851725', 'R', { paint: '#7c2528', add: [{ at: [1.4, 5, 7.1, 11], wing: 2.4 }] }],
      ],
    },
    {
      type: 'councilPlain',
      road,
      edge: 0,
      eaves: 5.4,
      ridge: 7.8,
      depth: 7.3,
      cover: 'concrete:#574a42',
      crest: '#4d423b',
      glazing: 'plain',
      lower: [[0.62, 1.2, 2]],
      upperWindows: [
        [0.25, 0.95, 2],
        [0.7, 0.95, 2],
      ],
      stackWall: 'gault:#a59871',
      pots: 3,
      garden: 'open',
      paving: 'gravel',
      homes: [['w430376600', 'L', { paint: '#e8e7e1', add: [{ at: [4.2, 5.5, 7.3, 10.3], wing: 2.1 }] }]],
    },
  ],
} satisfies StreetStudy
