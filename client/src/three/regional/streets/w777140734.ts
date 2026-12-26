import type { HomeChange, WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Milne Avenue. Use the address side, including where a short cross street
// is closer. The separate cycleways w501347214 and w906215676 are the limits
// of the front paving. Keep the gaps at Huxley, Florey and Stickfast open.
// https://alisonbrooksarchitects.com/knights-park-reconnaisance-eddington-cambridge/ (25 August 2023)
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2024/03/32341_HLL_KP_Athena_houses_brochure_Lot4_v28_LR.pdf
// Lot 4 plots 21–24 have garages off the rear lane. Earlier homes have two
// full floors and rooms in the roof. EA 2022 composite tops cluster around
// 10.4–11.3 m. Infer the eaves behind the tall dormers from w906215700.
// Ends, door handing, metal tones and the unsurveyed northern row estimated.
const rear: WallPlan = {
  lower: [
    [0.33, 3.34, 3, 2.57, 2.44],
    [0.79, 2.05, 2],
  ],
  upper: [
    [0.24, 2.34, 2],
    [0.726, 2.58, 2],
  ],
}
const flank: WallPlan = {
  lower: [
    [0.2, 1.25, 1],
    [0.8, 2.15, 2],
  ],
  upper: [
    [0.2, 1.25, 1],
    [0.49, 1.1, 1],
    [0.8, 2.15, 2],
  ],
}
const avenue: HomeChange = {
  floors: 2,
  parapet: 0,
  eaves: 6.97,
  ridge: 10.71,
  knee: [2.99, 1.06],
  ridgeAt: 4.72,
  wall: 'brick:#b7a68b',
  upper: 'brick:#ccbea2',
  split: 3.14,
  frame: '#48403a',
  trim: '#73675a',
  cover: 'zinc:#837c71',
  dormerWall: 'zinc:#c9beac',
  dormers: [
    [0.24, 2.55, 2, 9.54, 2.18],
    [0.719, 2.6, 2, 9.54, 2.18],
  ],
  heads: [2.59, 5.93],
  tall: [2.44, 2.19],
  juliet: 'bars',
  lower: [
    [0.216, 2.49, 2],
    [0.78, 2.35, 2],
  ],
  upperWindows: [
    [0.24, 2.68, 2],
    [0.72, 2.8, 2],
  ],
  doorStyle: 'tall',
  paint: '#644e3d',
  patches: [[0.5, 1.79, 0, 3.1, 'zinc:#665548']],
  garden: 'paved',
  paving: 'flags',
  // Measure each apron from its own cycleway. The 35 cm skirt tucks
  // 8 cm under the 2.9 m paving. Allow more at the two bends by Walton.
  footway: 1.72,
  walls: { rear },
  flatBacks: true,
}
const west: HomeChange = { ...avenue, edge: 1, road: 'w906215676' }
const east: HomeChange = {
  ...avenue,
  edge: 3,
  road: 'w501347214',
  wall: 'brick:#8b7966',
  upper: 'brick:#c9b89c',
  dormerWall: 'zinc:#d3c9b4',
}
const garage: WallPlan = {
  lower: [
    [0.284, 3.15, 0],
    [0.764, 2.7, 2, 2.56, 2.36],
  ],
  upper: [[0.69, 3.4, 3]],
}
export default {
  homes: [
    // Lot 4 has a narrower lane at the back and fuller glazing to the avenue.
    {
      type: 'cubeTown',
      ...west,
      depth: 14.48,
      eaves: 6.47,
      ridge: 10.16,
      knee: [2.98, 1.08],
      wall: 'brick:#aa9a84',
      upper: 'brick:#b9ac96',
      dormerWall: 'zinc:#d5c9b2',
      dormers: [
        [0.267, 2.63, 2, 9.08, 2.11],
        [0.72, 2.02, 2, 9.08, 2.11],
      ],
      heads: [2.61, 5.74],
      upperWindows: [
        [0.26, 2.97, 2],
        [0.705, 2.51, 2],
      ],
      walls: { rear: garage },
      homes: [
        ['w1302322195', 'C', { walls: { rear: garage, left: flank } }],
        ['w1302322194', 'C'],
        ['w1302322196', 'C', { paint: '#524a3c' }],
        ['w1302322197', 'C', { walls: { rear: garage, right: flank } }],
      ],
    },
    {
      type: 'cubeTown',
      ...west,
      depth: 12.67,
      eaves: 7.08,
      ridge: 11.08,
      knee: [3.11, 1.16],
      homes: [
        ['w906215701', 'C', { walls: { rear, left: flank } }],
        ['w906215702', 'C', { paint: '#49423b' }],
        ['w906215703', 'C'],
        ['w640386500', 'C', { walls: { rear, right: flank } }],
      ],
    },
    {
      type: 'cubeTown',
      ...west,
      depth: 13.68,
      homes: [
        ['w906215698', 'C', { walls: { rear, left: flank } }],
        ['w906215699', 'C'],
        ['w906215700', 'C'],
        ['w640386502', 'C', { walls: { rear, right: flank } }],
      ],
    },
    {
      // Short pairs either side of the Huxley and Stickfast crossings.
      type: 'cubeTown',
      ...east,
      depth: 10.77,
      homes: [
        ['w1127507071', 'C', { walls: { rear, left: flank } }],
        ['w1127507072', 'C', { walls: { rear, right: flank } }],
      ],
    },
    {
      type: 'cubeTown',
      ...east,
      depth: 11.28,
      eaves: 6.78,
      ridge: 10.39,
      homes: [
        ['w1127507073', 'C', { walls: { rear, left: flank } }],
        ['w1127507074', 'C'],
        ['w1127507075', 'C', { paint: '#4c4742' }],
        ['w993665359', 'C', { walls: { rear, right: flank } }],
      ],
    },
    {
      type: 'cubeTown',
      ...east,
      depth: 11.81,
      eaves: 6.78,
      ridge: 10.39,
      homes: [
        ['w1127507077', 'C', { walls: { rear, left: flank } }],
        ['w860345161', 'C', { walls: { rear, right: flank } }],
      ],
    },
    {
      type: 'cubeTown',
      ...east,
      depth: 13.29,
      homes: [
        ['w640386503', 'C', { footway: 1.69, walls: { rear, left: flank } }],
        ['w906215697', 'C'],
        ['w906215696', 'C'],
        ['w906215695', 'C', { footway: 1.62, walls: { rear, right: flank } }],
      ],
    },
  ],
  blocks: [
    // Small service house beyond the bend. The map gives the NE fall
    // of its single slope and EA the range. Door layout is estimated.
    [
      'w1301991782',
      'store',
      {
        front: 3,
        roof: 'lean',
        eaves: 3.2,
        ridge: 4.7,
        wall: 'brick:#b3a28a',
        cover: 'zinc:#676761',
        walls: { 3: ['LL'], 2: ['.s'], 0: ['s.'] },
        usual: ['.'],
        door: '#55534e',
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
