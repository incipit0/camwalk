import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Florey Terrace west, the two-storey rows with roofs occupied on both
// sides of the footway. EA 2022 gives 6.6–6.7 to 9.5–9.6 m to the north
// and 9.4–10.5 m across the swale, where the heads are almost full width.
// Hill’s June 2023 street plan, and the walks photographed in 2023.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2023/06/32501_HILL_Knights_Park_host_brochure_Update_v9_LR.pdf#page=6
// https://alisonbrooksarchitects.com/knights-park-reconnaisance-eddington-cambridge/
// The zinc dormers simplify the folds. Handing, colours, lengths of paved
// approaches and placement of paired footbridges are estimated.
const back: WallPlan = {
  lower: [[0.5, 4.42, 3, 2.56, 2.4]],
  upper: [
    [0.28, 2.18, 2],
    [0.75, 1.95, 2],
  ],
}
const flank: WallPlan = {
  lower: [
    [0.25, 0.93, 1],
    [0.74, 1.33, 1],
  ],
  upper: [
    [0.27, 1.31, 1],
    [0.64, 0.97, 1],
  ],
}

export default {
  homes: [
    {
      type: 'cubeTown',
      edge: 0,
      depth: 14.48,
      floors: 2,
      eaves: 6.68,
      ridge: 9.58,
      parapet: 0,
      knee: [2.36, 0.92],
      ridgeAt: 4.4,
      wall: 'brick:#8b7967',
      upper: 'brick:#cbbba1',
      split: 3.08,
      cover: 'zinc:#777066',
      trim: '#776355',
      frame: '#493f39',
      paint: '#504237',
      dormerWall: 'zinc:#d1c7b4',
      dormers: [
        [0.265, 2.05, 2, 8.81, 1.76],
        [0.72, 2.26, 2, 8.81, 1.76],
      ],
      heads: [2.56, 5.74],
      tall: [2.42, 2.12],
      door: 1.16,
      doorStyle: 'tall',
      lower: [[0.657, 3.46, 3]],
      upperWindows: [
        [0.247, 1.89, 2],
        [0.727, 2.44, 2],
      ],
      juliet: 'bars',
      flatBacks: true,
      walls: { rear: back },
      garden: 'paved',
      // A 35 cm skirt takes the paving just under the 1.64 m walk.
      // The last apron follows its turn along the path to Ash.
      footway: 1.1,
      homes: [
        ['w640386489', 'R', { road: 'w938363223', walls: { rear: back, left: flank } }],
        ['w906215694', 'R'],
        ['w906215693', 'R', { wall: 'brick:#867564' }],
        ['w906215692', 'R'],
        ['w906215691', 'R'],
        ['w906215690', 'R', { walls: { rear: back, right: flank } }],
      ],
    },
    {
      // Pair the doors over the three crossings of the planted strip.
      type: 'cubeTown',
      edge: 2,
      depth: 11.46,
      floors: 2,
      eaves: 6.73,
      ridge: 10.39,
      parapet: 0,
      knee: [3.01, 1.11],
      ridgeAt: 4.32,
      wall: 'brick:#bfae90',
      upper: 'brick:#cfc2a6',
      split: 3.11,
      cover: 'zinc:#887e70',
      paint: '#4f4236',
      trim: '#78624d',
      frame: '#514534',
      dormerWall: 'zinc:#aca497',
      dormers: [[0.517, 4.25, 3, 9.49, 2.23]],
      heads: [2.65, 5.97],
      tall: [2.47, 2.24],
      door: 1.17,
      doorStyle: 'tall',
      lower: [[0.666, 3.17, 3]],
      upperWindows: [
        [0.208, 1.31, 1],
        [0.694, 2.66, 2],
      ],
      patches: [[0.19, 1.77, 0, 2.97, 'zinc:#71604f']],
      juliet: 'bars',
      walls: { rear: back },
      flatBacks: true,
      footway: 6.12,
      garden: 'paved',
      homes: [
        ['w906215709', 'R', { walls: { rear: back, left: flank } }],
        ['w906215710', 'L'],
        ['w906215711', 'R'],
        ['w906215712', 'L', { paint: '#604f43' }],
        ['w640386498', 'R', { walls: { rear: back, right: flank } }],
      ],
    },
  ],
} satisfies StreetStudy
