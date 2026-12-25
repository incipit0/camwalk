import type { StreetStudy } from '../streetStudies'

// The path from the east end of Marmora Road to Montreal Square, with the homes
// at both ends of it.
//
// Measured: outlines, eaves, ridges, hipped ends, stacks and rear wings come
// from the Environment Agency 1 m height survey of 2022.
//
// Marmora Road. https://www.geograph.org.uk/photo/5927749 of October 2018 looks
// west along the north side. It shows four rendered fronts under one brown
// roof, each with a tall splayed bay and a tint of its own, the gault end wall
// with red corner bricks and the bare gable of the older pair beyond, which has
// a red-tiled hood over bay and door.
//
// Montreal Square. Photos 5538526, 7620152 and 7938744 show the pairs of the
// Cambridge Housing Society: no bays, two windows close together above each
// ground-floor window, a tall and a small one in the flank and the doors at the
// outer ends. In December 2024 the pairs were being insulated and rendered in a
// pale yellow. The pair here still stood in scaffold that day, so its finish
// and its flanks follow the others and are an estimate.
//
// Garden edges, door colours and rear windows are estimates.
export default {
  homes: [
    {
      type: 'renderedRow',
      road: 'w4196801',
      edge: 3,
      depth: 8.05,
      pots: 3,
      drive: 'none',
      homes: [
        [
          'w132815656',
          'L',
          {
            garden: 'hedge',
            add: [
              { at: [3, 5, 8.05, 14.6], wing: 3.1 },
              { at: [0.1, 5, 14.6, 19.6], wing: { eaves: 3.5, wall: 'render:#e4dac0' } },
            ],
          },
        ],
        [
          'w430376484',
          'R',
          { wall: 'render:#b0966a', garden: 'fence', add: [{ at: [0.05, 4.9, 8.05, 14], wing: 2.8 }] },
        ],
        [
          'w430376487',
          'L',
          {
            wall: 'render:#e9ddc0',
            garden: 'fence',
            add: [{ at: [3.4, 5.02, 8.05, 11.6], wing: [2.2, 3.5, 'shed'] }],
          },
        ],
        [
          'w430376496',
          'R',
          {
            garden: 'hedge',
            screen: true,
            walls: { right: {} },
            add: [
              { at: [0, 1.9, 8.05, 12.2], wing: [2.2, 3.5, 'shed'] },
              {
                at: [5.08, 7.5, 1.3, 5.3],
                wing: { eaves: 2, ridge: 2.9, roof: 'lean', wall: 'board:#50443a', cover: 'plain:#5b463b' },
              },
            ],
          },
        ],
      ],
    },
    {
      type: 'gaultHood',
      road: 'w4196801',
      edge: 3,
      eaves: 5.05,
      ridge: 7.75,
      depth: 7.65,
      wall: 'gault:#a08d68',
      sides: 'gault:#b8a475',
      upperWindows: [
        [0.15, 0.85, 1],
        [0.7, 0.9, 1],
      ],
      garden: 'none',
      homes: [
        ['w132815650', 'R', { add: [{ at: [1.7, 5, 7.65, 11.4], wing: [2.5, 4, 'lean'] }] }],
        [
          'w430040819',
          'L',
          { walls: { right: {} }, add: [{ at: [0, 3.3, 7.65, 12], wing: [5.2, 6.1, 'shed'] }] },
        ],
      ],
    },
    {
      type: 'councilPlain',
      road: 'w132851734',
      edge: 1,
      eaves: 5.3,
      ridge: 8,
      depth: 7.8,
      cover: 'concrete:#57483f',
      glazing: 'plain',
      lower: [[0.62, 1.15, 2]],
      upperWindows: [
        [0.47, 0.88, 2],
        [0.76, 0.88, 2],
      ],
      homes: [
        [
          'w132851726',
          'R',
          {
            walls: {
              right: {
                upper: [
                  [0.54, 0.88, 2],
                  [0.83, 0.5, 1],
                ],
              },
            },
          },
        ],
        [
          'w430376246',
          'L',
          {
            walls: {
              left: {
                upper: [
                  [0.46, 0.88, 2],
                  [0.17, 0.5, 1],
                ],
              },
            },
            add: [{ at: [0.9, 5.1, 7.8, 11.8], wing: 2.3 }],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
