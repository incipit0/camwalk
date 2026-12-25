import type { StreetStudy } from '../streetStudies'

// North side of Marmora Road by the corner of Hobart Road.
//
// Measured: outlines, eaves, ridges, hipped ends, stacks and rear wings come
// from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen in https://www.geograph.org.uk/photo/5927749 of October 2018, looking
// west: four rendered fronts under one brown roof, each with a tall splayed bay
// and a tint of its own, the gault end wall with red corner bricks and the bare
// gable of the older pair beyond, which has a red-tiled hood over bay and door.
//
// Garden edges, door colours and rear windows are estimates.
export default {
  homes: [
    {
      type: 'renderedRow',
      edge: 3,
      depth: 8.05,
      // The bays stand in pairs under the main slope. Heads and sills line up with
      // the small window beside them.
      bay: { top: 'roof' },
      heads: [2.35, 4.35],
      tall: [1.5, 1.25],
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
  ],
} satisfies StreetStudy
