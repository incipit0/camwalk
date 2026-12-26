import type { StreetStudy } from '../streetStudies'

// Garlic Row either side of the approach to Grebe Court. The road bends
// away from the western terrace, and the southernmost bay of the other row
// is set back 3.6 m, beside footway w939073435. OpenStreetMap at 60b48e4c,
// EA composite 2022, with the western height borrowed from its neighbour.
// Estimate unit divisions, brick, tiling and garden treatment from the court.
// https://alto3-alto-media.s3.amazonaws.com/Hc9BvD_P1m36BO2-QHtP1xHU5mI/SqgNf124z7v6SQ83kYcFM5BNnPE/Brochure/%5B0%5D/BigYZA4Y60KBcQ6WeeziZQ.pdf#page=1
export default {
  tarmac: true,
  homes: [
    {
      type: 'buffHouse',
      edge: 3,
      eaves: 5.7,
      ridge: 7.5,
      wall: 'gault:#c9a872',
      cover: 'concrete:#574b43',
      frame: '#eee9de',
      trim: '#e1ded7',
      drive: 'none',
      garden: 'open',
      paving: 'flags',
      porch: 'lean',
      homes: [
        [
          'w137334528',
          'RLLR',
          {
            each: {
              // Keep the hedge behind the oblique corner of Oyster Row.
              // The path continues across the verge to the Garlic Row flags.
              0: { paint: '#493a31', garden: 'hedge', plot: 9.1, crossing: 2.56 },
              1: { paint: '#654038', crossing: 4.36 },
              2: { paint: '#42534d', crossing: 4.6 },
              3: { paint: '#343e48' },
            },
          },
        ],
        [
          'w137335457',
          'RLRLL',
          {
            road: 'w598230405',
            edge: [5, 1],
            at: [5.73, 11.47, 17.2, 22.94],
            porch: 'hood',
            each: {
              0: { paint: '#583025' },
              1: { paint: '#395252', garden: 'beds' },
              2: { paint: '#46443b' },
              3: { paint: '#415e6b' },
              4: { paint: '#664534', porch: 'none', crossing: 3.92 },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
