import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Montreal Square: the west side and the pair at its south-west corner. The
// Cambridge Housing Society built these pairs in the late 1920s.
//
// Roofs and the low parts behind them are measured on the Environment Agency 1
// m height survey flown on 11 December 2019. The openings follow
// https://www.geograph.org.uk/photo/7620152 of October 2023, when the walls were
// still yellow gault: no bays, two windows close together above each
// ground-floor window, a tall and a small one in the flank, dark eaves and the
// doors at the outer ends. Photographs 5538526 of 2017 and 7938744 and 7938745
// of December 2024 agree. The last two show the pairs being insulated, some
// already in a pale yellow render. The pairs here were in scaffold then, so
// their finish is taken from the others.
//
// Gardens, door colours and rear windows are estimates.
const flank = {
  right: {
    right: {
      upper: [
        [0.54, 0.88, 2],
        [0.83, 0.5, 1],
      ],
    },
  },
  left: {
    left: {
      upper: [
        [0.46, 0.88, 2],
        [0.17, 0.5, 1],
      ],
    },
  },
} satisfies Record<string, { left?: WallPlan; right?: WallPlan }>

export default {
  homes: [
    {
      type: 'councilPlain',
      eaves: 5.4,
      ridge: 8,
      cover: 'concrete:#57483f',
      crest: '#4d423b',
      trim: '#3a3836',
      glazing: 'plain',
      lower: [[0.62, 1.15, 2]],
      upperWindows: [
        [0.47, 0.88, 2],
        [0.76, 0.88, 2],
      ],
      stackWall: 'gault:#a59871',
      pots: 3,
      garden: 'open',
      bins: false,
      paving: 'gravel',
      homes: [
        // West side, from the lane.
        ['w430376222', 'L', { edge: 0, depth: 7.1, paint: '#2a2c2e', drive: 'front', walls: flank.left }],
        [
          'w132851725',
          'R',
          {
            edge: 0,
            depth: 7.1,
            paint: '#7c2528',
            walls: flank.right,
            add: [{ at: [1.4, 5, 7.1, 11], wing: 2.4 }],
          },
        ],
        [
          'w430376600',
          'L',
          {
            edge: 0,
            depth: 7.3,
            paint: '#e8e7e1',
            walls: flank.left,
            add: [{ at: [4.2, 5.5, 7.3, 10.3], wing: 2.1 }],
          },
        ],
        [
          'w132851730',
          'R',
          {
            edge: 0,
            depth: 7.3,
            walls: flank.right,
            add: [
              { at: [0.1, 1.4, 7.3, 10.3], wing: 2.1 },
              { at: [3.9, 5.5, 7.3, 9], wing: 2.8 },
            ],
          },
        ],
        // South-west corner.
        ['w132851726', 'R', { edge: 1, depth: 7.8, walls: flank.right }],
        [
          'w430376246',
          'L',
          { edge: 1, depth: 7.8, walls: flank.left, add: [{ at: [0.9, 5.1, 7.8, 11.8], wing: 2.3 }] },
        ],
      ],
    },
  ],
} satisfies StreetStudy
