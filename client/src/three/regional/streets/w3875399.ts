import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// St Bartholomew's Court, around the central garden and along its east walk.
// May 2005 report, p.23, and current property description checked Dec 2026:
// a courtyard of houses behind the riverside flats, with some accommodation
// below ground. The EA 2022 composite gives the upper profiles. Three storeys
// above the walk, the numbers per run, finishes, doors and gardens are estimates.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20050512/Agenda/Item%205%20-%20Planning%20Applications.pdf#page=23
// https://www.onthemarket.com/details/17328228/
const garden = {
  floors: 3,
  wall: 'brick:#9f5940',
  upper: 'gault:#c9ac7e',
  split: 3.01,
  cover: 'slate:#52565c',
  gutter: '#34383a',
  frame: '#49443f',
  sill: '#e8dcc8',
  band: 'render:#ded5c3',
  bandAt: [3.01],
  bandHigh: 0.13,
  porch: 'hood',
  hood: '#57524b',
  paint: '#2e423e',
  doorStyle: 'fan',
  upperWindows: [
    [0.24, 0.97, 2],
    [0.68, 1.52, 2],
  ],
  heads: [2.49, 5.37],
  garden: 'beds',
  drive: 'none',
  paving: 'block',
} satisfies HomeChange

export default {
  homes: [
    {
      type: 'flushRow',
      ...garden,
      edge: 1,
      road: 'w120447112',
      footway: 1.08,
      eaves: 9.4,
      ridge: 11.7,
      homes: [
        [
          'w136002380',
          'RLRLRLR',
          {
            dormers: [[0.5, 1.32, 2, 10.91, 1.14]],
            dormerWall: 'zinc:#474f56',
            each: {
              0: { paint: '#3f342d' },
              2: { paint: '#30394c' },
              5: { paint: '#56383b' },
              6: { paint: '#252c31' },
            },
          },
        ],
      ],
    },
    {
      type: 'flushRow',
      ...garden,
      edge: 3,
      road: 'w120447066',
      footway: 1.26,
      // The planted edge is set back from the asphalt. Take just the
      // paths out another 24 cm to meet the walk along the south side.
      crossing: 1.02,
      eaves: 8.9,
      ridge: 11.6,
      homes: [
        [
          'w136002369',
          'LRLRLRL',
          {
            dormers: [[0.33, 1.03, 2, 10.49, 1.18]],
            dormerWall: 'zinc:#51565b',
            each: {
              0: { garden: 'open' },
              1: { paint: '#262d32' },
              3: { paint: '#384757' },
              5: { paint: '#674337' },
            },
          },
        ],
      ],
    },
    // The narrow walk, not the garage drive, reaches these long fronts.
    {
      type: 'flushRow',
      ...garden,
      edge: 2,
      road: 'w120447067',
      footway: 1.06,
      eaves: 8.8,
      ridge: 10.45,
      homes: [
        [
          'w136002383',
          'LRLRLR',
          {
            eaves: 9.4,
            ridge: 11.7,
            roofLights: [0.55],
            each: {
              0: { garden: 'open' },
              2: { paint: '#383d4b' },
              4: { paint: '#523930' },
              5: { garden: 'open' },
            },
          },
        ],
        ['w136002367', 'RLRL', { ridge: 10.5, each: { 1: { paint: '#55423a' }, 2: { paint: '#323842' } } }],
        ['w136002363', 'RLRL', { ridge: 10.4, each: { 1: { paint: '#363c48' }, 3: { paint: '#663f38' } } }],
      ],
    },
  ],
} satisfies StreetStudy
