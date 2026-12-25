import type { StreetStudy } from '../streetStudies'

// Belvoir Terrace, Trumpington Road, Nos 1 to 5, about 1825, Grade II.
// Grey gault brick, sashes of six over six panes, a white round-headed door case
// and white shutters: photograph by Jo Edkins, 2019. The 1 m survey flown by the
// Environment Agency on 11 December 2019 gives the eaves, the ridge, the lower
// house at the south end, and a front about 3 m behind the mapped outline. It is
// drawn on the outline, which is what stops a walker.
// The party lines, door colours and rear windows are estimates.
const gault = 'gault:#aa9d80',
  slate = 'slate:#66686c'

export default {
  homes: [
    {
      type: 'tallTownRow',
      wall: gault,
      cover: slate,
      eaves: 10.3,
      ridge: 13.1,
      raise: 0.3,
      rails: false,
      cellar: [],
      heads: [3.1, 6.6],
      tall: [1.9, 1.85],
      panes: [3, 2],
      arch: 'gauged',
      lintel: 'gault:#c9b993',
      porch: 'round',
      lower: [
        [0.5, 1.15, 1],
        [0.82, 1.15, 1],
      ],
      upperWindows: [
        [0.17, 1.1, 1],
        [0.5, 1.1, 1],
        [0.83, 1.1, 1],
      ],
      depth: 11,
      rear: 6.4,
      outrigger: false,
      garden: 'hedge',
      homes: [
        [
          'w33167277',
          'LLLLL',
          {
            edge: 15,
            at: [10.6, 21.6, 32.6, 43.6],
            each: {
              0: { eaves: 8.8, ridge: 9.9, heads: [2.6, 5.4], tall: [1.6, 1.4], paint: '#2c463c' },
              1: { paint: '#26282a' },
              2: { paint: '#24467a' },
              3: { paint: '#6b2a2c' },
              4: { paint: '#26282a' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
