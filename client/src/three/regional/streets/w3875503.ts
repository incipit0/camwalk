import type { StreetStudy } from '../streetStudies'

// The return at the entrance to Rowlinson Way. A stepped frontage on
// River Lane, with a windowed end to Rowlinson. CHS estate grounds plan
// (2018 OS base), housing types and age band (read 26 December 2026).
// https://www.chsgroup.org.uk/wp-content/uploads/84.-River-Lane.pdf
// https://www.streetlist.co.uk/cb/cb5/cb5-8/rowlinson-way
// Heights from EA 1 m regional survey (2022 composite). Four homes,
// direction of entrances, materials and forecourts estimated.
export default {
  homes: [
    {
      type: 'buffHouse',
      edge: [5, 1],
      road: 'w37849665',
      eaves: 5.49,
      ridge: 6.85,
      depth: 8.75,
      rear: [2.65, 3.5, 'lean'],
      wall: 'gault:#c3a984',
      cover: 'concrete:#765145',
      frame: '#ebe7dc',
      trim: '#524137',
      sill: '#96573e',
      lintel: 'brick:#985d45',
      band: 'brick:#985d45',
      bandAt: [2.72],
      bandHigh: 0.15,
      heads: [2.23, 4.83],
      tall: [1.23, 1.19],
      garden: 'beds',
      drive: 'none',
      paving: 'block',
      bins: false,
      at: [5.04, 10.15, 15.54],
      homes: [
        [
          'w48205343',
          'RLRL',
          {
            each: [
              {
                paint: '#394857',
                walls: {
                  left: {
                    lower: [[0.25, 1.21, 2]],
                    upper: [
                      [0.23, 1.26, 2],
                      [0.74, 0.9, 1],
                    ],
                  },
                },
              },
              { paint: '#5d423c' },
              { paint: '#415954' },
              {
                paint: '#2f4853',
                walls: {
                  right: {
                    lower: [[0.7, 1.25, 2]],
                    upper: [
                      [0.27, 0.87, 1],
                      [0.71, 1.29, 2],
                    ],
                  },
                },
              },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
