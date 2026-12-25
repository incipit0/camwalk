import type { StreetStudy } from '../streetStudies'

// Coronation Place, a row of early nineteenth-century cottages on a path between
// St Eligius Street and Brookside Lane, with 1 Brookside Lane at its west end.
//
// Measured: eaves and ridges, from the Environment Agency 1 m height survey
// flown on 11 December 2019. Its chimneys give the width of a pair.
// Seen: the wall and the sashes of six over six panes, in a view of about 2018.
// https://capturingcambridge.org/newtown/st-eligius-street/coronation-place-st-eligius-street/
// The gardens lie beyond the path. The New Town and Glisson Road appraisal
// mentions them and the upper bay of 1 Brookside Lane, which is left out here.
// Estimates: number of cottages, doors and backs.
export default {
  homes: [
    {
      type: 'plainRow',
      wall: 'gault:#ab9a76',
      cover: 'slate:#66686c',
      eaves: 5,
      ridge: 6.8,
      panes: [3, 2],
      heads: [2.3, 4.6],
      lower: [[0.72, 0.9, 1]],
      upperWindows: [[0.72, 0.9, 1]],
      depth: 7.6,
      outrigger: false,
      // Paving from the walls to the path
      footway: 0.95,
      rear: [2.3, 2.9, 'lean'],
      homes: [
        [
          'w172029729',
          'RLRLRLRLC',
          {
            edge: 4,
            at: [4.45, 8.9, 13.35, 17.8, 22.25, 26.7, 31.15, 35.6],
            each: {
              0: { paint: '#26282a' },
              1: { paint: '#33493d' },
              2: { paint: '#31455c' },
              3: { paint: '#26282a' },
              4: { paint: '#7b2d28' },
              5: { paint: '#33493d' },
              6: { paint: '#26282a' },
              7: { paint: '#e2ded2' },
              8: {
                ridges: 'each',
                depth: 8.8,
                eaves: 5.3,
                ridge: 7.4,
                doorStyle: 'none',
                rear: [4.2, 5.6, 'gable'],
                lower: [[0.5, 1, 1]],
                upperWindows: [[0.5, 1, 1]],
                walls: {
                  right: {
                    door: 0.24,
                    lower: [
                      [0.55, 1, 1],
                      [0.82, 1, 1],
                    ],
                    upper: [
                      [0.24, 1, 1],
                      [0.68, 1.6, 2],
                    ],
                  },
                },
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
