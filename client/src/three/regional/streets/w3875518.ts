import type { StreetStudy } from '../streetStudies'

// Detached home opposite the larger Mallards apartment building. Local
// EA 1 m survey (2022 composite) gives a lower two-storey roof here.
// Carry across the pale yellow brick, red sills and artificial slate
// described for the estate in the March 2012 appraisal. Windows, set-back
// and hip estimated. Allow for the narrow private drive without a footway.
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf#page=21
export default {
  homes: [
    {
      type: 'buffHouse',
      edge: 2,
      eaves: 5.81,
      ridge: 8.22,
      roof: 'hip',
      setBack: 1.3,
      depth: 8.18,
      wall: 'gault:#c7b38c',
      cover: 'slate:#63666a',
      sill: '#944f3f',
      frame: '#f0eee5',
      trim: '#51433c',
      gutter: '#423e3c',
      lintel: 'gault:#d1b986',
      band: 'brick:#955440',
      bandAt: [2.98],
      bandHigh: 0.15,
      heads: [2.31, 5.03],
      tall: [1.38, 1.31],
      lower: [
        [0.2, 2, 3],
        [0.8, 1.8, 3],
      ],
      upperWindows: [
        [0.2, 1.78, 2],
        [0.5, 1.09, 2],
        [0.8, 1.75, 2],
      ],
      walls: {
        right: {
          lower: [
            [0.24, 1.28, 2],
            [0.77, 1.27, 2],
          ],
          upper: [
            [0.26, 1.21, 2],
            [0.78, 1.28, 2],
          ],
        },
      },
      porch: 'hood',
      drive: 'none',
      garden: 'paved',
      // The forecourt meets the private carriageway directly. Allow the
      // paved strip's 35 cm skirt to overlap its 3.15 m half width.
      footway: 3.43,
      paving: 'block',
      homes: [['w136009687', 'C', { paint: '#25473f' }]],
    },
  ],
} satisfies StreetStudy
