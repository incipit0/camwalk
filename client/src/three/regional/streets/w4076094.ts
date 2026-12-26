import { doors } from '../canterburyParts'
import type { StreetStudy } from '../streetStudies'

// Canterbury Close. The Castle and Victoria Road appraisal (June 2012,
// p. 28) distinguishes this later close from the older Canterbury run.
// https://www.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CASTLE%20CAA.pdf
// Two long pitched runs in the EA composite, stepping at the join. Use
// the buff brick and wide lights of the nearby Westland Terrace study.
// The drives, doors, hanging tiles and division into units are estimates.
export default {
  tarmac: true,
  // OSM records lighting. Approximate positions opposite the longer gardens.
  posts: [
    [0, -1, 23.4, 'lamp'],
    [1, -1, 22, 'lamp'],
  ],
  homes: [
    {
      type: 'lowSemi',
      eaves: 5.9,
      ridge: 7.95,
      cover: 'concrete:#655247',
      wall: 'gault:#b09a7a',
      upper: 'tile:#895e4b',
      sides: 'gault:#b09a7a',
      split: 2.8,
      porch: 'canopy',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      flatBacks: true,
      lower: [[0.66, 2.4, 4]],
      gutter: '#454340',
      homes: [
        [
          'w161827804',
          'LRLR',
          {
            edge: 1,
            depth: 8.8,
            each: {
              0: { paint: doors[1], garden: 'wall' },
              1: { paint: doors[3], garden: 'hedge' },
              2: { paint: doors[4], upper: 'board:#e3dcd0' },
              3: { paint: doors[0] },
            },
          },
        ],
        [
          'w161827799',
          'LRLR',
          {
            edge: 2,
            depth: 9.6,
            each: {
              0: { paint: doors[4], garden: 'open', plot: 2.6 },
              1: { paint: doors[3], garden: 'hedge' },
              2: { paint: doors[1] },
              3: { paint: doors[2], garden: 'open' },
            },
          },
        ],
      ],
    },
    // A short pair close to the service entrance on the opposite side.
    {
      type: 'townHouse',
      edge: 3,
      eaves: 6.5,
      ridge: 8.4,
      depth: 7.25,
      wall: 'gault:#c0aa84',
      garden: 'open',
      drive: 'none',
      paving: 'block',
      heads: [2.56, 5.62],
      frame: '#e4e3da',
      flatBacks: true,
      homes: [
        ['w175777710', 'R', { paint: doors[3], loft: [], crossing: 4 }],
        ['w175777709', 'L', { paint: doors[1] }],
      ],
    },
  ],
} satisfies StreetStudy
