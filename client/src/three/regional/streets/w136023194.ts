import type { StreetStudy } from '../streetStudies'

// Victoria Road, the short row beside the offices at the junction with Histon Road.
//
// The views of the rebuilt office next door, Allies and Morrison and the brochure
// of September 2026, show the end of the row: pale brick, a brown tiled roof with
// a stack at the ridge and white windows of small panes.
// https://www.alliesandmorrison.com/projects/babbage-house-cambridge
// https://journeyre.io/wp-content/uploads/2026/09/journey_No1-Journey-Campus-brochure2-SEP26.pdf
// Measured: eaves and ridge, Environment Agency 1 m height survey of 11 December
// 2019. The number of houses, their doors and all backs are estimates.
export default {
  homes: [
    {
      type: 'flatFront',
      thrift: true,
      edge: 2,
      eaves: 6.4,
      ridge: 9.1,
      depth: 7.7,
      wall: 'gault:#b5a077',
      stackWall: 'gault:#b5a077',
      gardenWall: 'gault:#b5a077',
      cover: 'plain:#5b4a3f',
      crest: '#6a5245',
      glazing: 'sash',
      panes: [3, 2],
      frame: '#eeece4',
      arch: 'gauged',
      lintel: 'gault:#c0ac80',
      stack: 'far',
      pots: 4,
      outrigger: { one: 2.6 },
      footway: 7.6,
      garden: 'wall',
      divider: 'wall',
      homes: [
        [
          'w136632861',
          'RLRLRL',
          {
            each: {
              0: { paint: '#33413c' },
              1: { paint: '#7a2f2b' },
              2: { paint: '#2b3d57' },
              3: { paint: '#26282a' },
              4: { paint: '#7a2f2b' },
              5: { paint: '#33413c' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
