import type { StreetStudy } from '../streetStudies'

// Willis Road, both sides: 1 to 17 and 19 to 23 on the west, four pairs on the
// east from Collier Road down to Mill Road.
//
// Measured: eaves, ridges, gables, chimneys and rear wings, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Seen: the Mill Road Area Conservation Area Appraisal (Cambridge City Council,
// 2011) describes the three groups. The corner house at Collier Road in a sale
// photograph (onthemarket.com 9964790), the street ends on geograph.org.uk 1936846
// (2010), 6774269 and 7867443.
//
// Estimates: all backs, most door colours, the dormers of the southern pairs.
const gault = 'gault:#b7a37a',
  red = 'brick:#94604c',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0'

export default {
  homes: [
    // 1 to 17: a gable over every tall bay.
    {
      type: 'gabledVilla',
      thrift: true,
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 7.3,
      ridge: 10.5,
      heads: [2.75, 5.85],
      tall: [1.8, 1.65],
      lintel: red,
      arch: 'segment',
      doorLintel: true,
      porch: 'none',
      doorStyle: 'panel',
      band: red,
      bandAt: [3.2, 6.2],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: red,
      finial: undefined,
      bay: { wide: 2.5, out: 0.7, base: gault, apron: gault, paint: '#e4ded0', moulded: false },
      gables: [{ wide: 3.5, top: 10.2, wall: gault, window: [0.85, 1, 1.2] }],
      upperWindows: [[0.2, 0.8, 1]],
      outrigger: { two: 5, one: 2.5, eaves: 5.8, ridge: 7.6 },
      divider: 'wall',
      gardenWall: gault,
      homes: [
        [
          'w134557067',
          'RLRLRLRLR',
          {
            edge: 0,
            each: {
              0: { paint: '#31455c' },
              1: { paint: '#26282a' },
              2: { paint: '#7b2d28' },
              3: { paint: '#33493d' },
              4: { paint: '#26282a' },
              5: { paint: '#31455c' },
              6: { paint: '#33493d' },
              7: { paint: '#7b2d28', gables: [{ wide: 3.2, top: 9.4, wall: gault, window: [0.8, 1, 0.9] }] },
              // The survey shows a lower hip without a gable at the Collier Road end.
              8: {
                paint: '#26282a',
                roof: 'hip',
                ridge: 9.4,
                gables: [],
                dormers: [{ at: 0.6, wide: 1.4, wall: 'render:#e4ded0' }],
                outrigger: { one: 3 },
              },
            },
          },
        ],
      ],
    },
    // 19 to 23: two storeys, stone bays under slate hips.
    {
      type: 'tallBayRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 6.3,
      ridge: 8.9,
      lintel: stone,
      heads: [2.6, 5.35],
      dentil: red,
      cogged: 'eaves',
      band: red,
      bandAt: [3.05],
      bandOn: 'front',
      bay: { wide: 2.6, out: 0.75, top: 'hip', base: gault, apron: gault },
      upperWindows: [
        [0.18, 0.8, 1],
        [0.42, 0.8, 1],
      ],
      outrigger: { two: 4.5, one: 2.5, eaves: 5.4, ridge: 7 },
      gardenWall: gault,
      homes: [
        [
          'w134557068',
          'RRL',
          {
            edge: 0,
            each: {
              0: { ridge: 10, paint: '#33493d' },
              1: { paint: '#26282a' },
              // The road turns away in front of 23, and its wall runs back beside the garden of 1 Collier Road.
              2: {
                paint: '#31455c',
                plot: 7.6,
                garden: 'open',
                fences: [
                  ['wall', [1.6, -7.4], [8.3, -4.9], 0.62],
                  ['wall', [8.3, -4.9], [8.3, -0.1], 0.62],
                ],
              },
            },
          },
        ],
      ],
    },
    // The east side: pairs with a broad gable, a low brick bay and one white porch.
    {
      type: 'gabledVilla',
      thrift: true,
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 7.2,
      ridge: 9.7,
      heads: [2.65, 5.75],
      tall: [1.8, 1.65],
      lintel: red,
      arch: 'gauged',
      porch: 'lean',
      fret: '#f0eee6',
      doorStyle: 'panel',
      band: red,
      bandAt: [3.35, 6.35],
      bandHigh: 0.22,
      dentil: red,
      bay: { storeys: 1, wide: 2.7, out: 0.8, top: 'flat', brick: red, base: gault, moulded: false },
      gables: [{ wide: 4.2, top: 9.6, wall: gault, window: [0.85, 1, 1.2] }],
      dormers: [{ at: 0.24, wide: 1.25, high: 1.2, up: 0.35, wall: 'render:#e4ded0' }],
      upperWindows: [
        [0.2, 0.8, 1],
        [0.62, 0.85, 1],
        [0.8, 0.85, 1],
      ],
      outrigger: { two: 3.6, one: 2.6, eaves: 5.6, ridge: 7.2 },
      gardenWall: gault,
      divider: 'wall',
      homes: [
        // The outline of the corner pair takes in its bays.
        ['w430553238', 'R', { edge: 2, setBack: 1, depth: 8.8, paint: '#31455c' }],
        ['w134558500', 'L', { edge: 2, setBack: 1, depth: 8.8, paint: '#26282a' }],
        ['w430553193', 'L', { edge: 2, ridge: 9.4, paint: '#7b2d28' }],
        ['w134558499', 'R', { edge: 2, ridge: 9.4, paint: '#33493d' }],
        ['w430553442', 'L', { edge: 2, ridge: 9.4, paint: '#26282a' }],
        ['w134558498', 'R', { edge: 2, ridge: 9.4, paint: '#31455c' }],
        ['w430553371', 'R', { edge: 2, ridge: 10.1, paint: '#33493d' }],
        ['w134558493', 'L', { edge: 2, ridge: 10.1, paint: '#7b2d28' }],
      ],
    },
  ],
} satisfies StreetStudy
