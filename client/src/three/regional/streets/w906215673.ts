import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Huxley Row, the car-free way between Milne Avenue and Gildenhowe.
// Hill's June 2023 plan and the three-floor form completed in 2024.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2023/06/32501_HILL_Knights_Park_host_brochure_Update_v9_LR.pdf#page=6
// https://homes.bidwells.co.uk/properties/huxley-row-cambridge-cambridgeshire/rps_bid-CAM250300/
// No usable EA section. Estimate the lower garden rooms on the deeper
// plots, top slopes, colours, door sides and garden planting.
// Keep planting 2.17 m off the axis on both sides. The flags alone cross
// the grass to the 1.64 m footway, overlapping its edge by 6–8 cm.
const approach = { footway: 2.17, crossing: 1.01 }
const garden: WallPlan = {
  lower: [[0.5, 4.59, 3, 2.55, 2.41]],
  upper: [
    [0.26, 1.97, 2],
    [0.73, 2.28, 2],
  ],
}
const end: WallPlan = {
  lower: [
    [0.22, 0.84, 1],
    [0.68, 1.81, 2],
  ],
  upper: [
    [0.17, 1.38, 1],
    [0.61, 1.04, 1],
  ],
}
export default {
  homes: [
    {
      // Five deep sites. Shorten the upper volume towards the gardens.
      type: 'cubeTown',
      edge: 0,
      depth: 10.83,
      ridgeAt: 5.41,
      ...approach,
      eaves: 9.45,
      ridge: 9.45,
      parapet: 0.43,
      wall: 'brick:#b19f83',
      upper: 'brick:#d1c2a6',
      split: 3.1,
      paint: '#645242',
      trim: '#7b6e62',
      frame: '#4c433d',
      doorStyle: 'tall',
      door: 1.23,
      heads: [2.59, 5.73],
      tall: [2.43, 2.07],
      lower: [[0.656, 3.22, 3]],
      upperWindows: [
        [0.224, 1.68, 2],
        [0.705, 2.4, 2],
      ],
      juliet: 'bars',
      patches: [
        [0.189, 1.93, 0, 2.91, 'zinc:#756354'],
        [0.705, 2.62, 5.83, 6.27, 'zinc:#918268'],
      ],
      garden: 'beds',
      paving: 'flags',
      flatBacks: true,
      loft: ['solar'],
      walls: { rear: garden },
      rear: {
        eaves: 3.05,
        wall: 'brick:#b5a58b',
        cover: 'felt:#7b796f',
        walls: { rear: { lower: garden.lower } },
      },
      homes: [
        ['w1251814390', 'L', { walls: { rear: garden, left: end } }],
        ['w1251814391', 'R'],
        ['w1313872697', 'L'],
        ['w1313872698', 'R', { paint: '#5b5146' }],
        [
          'w1313872699',
          'L',
          {
            lower: [[0.655, 3.64, 3]],
            upperWindows: [
              [0.22, 2.02, 2],
              [0.713, 2.89, 2],
            ],
          },
        ],
      ],
    },
    {
      type: 'cubeTown',
      edge: 2,
      depth: 10.85,
      ...approach,
      eaves: 9.28,
      ridge: 10.15,
      mono: 'rear',
      parapet: 0,
      wall: 'brick:#c5b69e',
      upper: 'brick:#d0c2ac',
      split: 3.13,
      cover: 'zinc:#797469',
      frame: '#49433b',
      trim: '#7f6f5f',
      paint: '#4d4238',
      heads: [2.57, 5.81],
      tall: [2.42, 2.23],
      door: 1.17,
      doorStyle: 'tall',
      juliet: 'bars',
      lower: [[0.664, 3.16, 3]],
      upperWindows: [
        [0.21, 1.22, 1],
        [0.705, 2.58, 2],
      ],
      patches: [
        [0.215, 1.97, 0, 3.04, 'zinc:#634e40'],
        [0.704, 2.92, 6.24, 9.09, 'board:#a29788'],
      ],
      garden: 'beds',
      paving: 'flags',
      flatBacks: true,
      walls: { rear: garden },
      homes: [
        [
          'w1127507066',
          'R',
          {
            edge: 4,
            depth: 10.84,
            lower: [[0.642, 3.97, 3]],
            upperWindows: [
              [0.217, 2.12, 2],
              [0.682, 3.11, 3],
            ],
          },
        ],
        ['w1127507070', 'L'],
        ['w1127507069', 'R'],
        ['w1127507068', 'L', { paint: '#635141' }],
        ['w1127507067', 'R', { walls: { rear: garden, right: end } }],
      ],
    },
  ],
} satisfies StreetStudy
