import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// King's Court between the shared surface of Burlton Road and Whitehouse
// Lane. The development is dated 2011 by
// https://cambridge2000.com/cambridge2000/html/0004/P4230761.html
// Three floors and rear parking on the town houses as seen at
// https://www.onthemarket.com/details/15162986/ (checked December 2026).
// The contrasting door, brick, glass rail and clay tile scheme follows
// https://www.zoopla.co.uk/to-rent/details/67289922/. The flat blocks are
// also seen in 2013 at https://www.geograph.org.uk/photo/3536028.
// Heights from the EA regional survey, aligned across party walls. Store
// uses, dormer counts, doors and the assignment of finishes are estimates.
const honey = 'brick:#c0a17b'
const chalk = 'render:#e5dfd2'
const clay = 'plain:#865343'
const roof = 'slate:#575956'
const white = '#e5e5df'
const estate = {
  roof: 'gable',
  cover: roof,
  wall: honey,
  frame: white,
  glazing: 'plain',
  rail: 'glass',
  overhang: 0.16,
  balcony: [1.12],
  canopy: 'slab',
  slab: '#686b6b',
  finishes: { c: chalk },
  usual: ['wwn'],
} satisfies BlockOptions

export default {
  homes: [
    // Narrow frontages on the south-west side. No garage in this front
    // wall. The coach houses behind have their own service lane.
    {
      type: 'flushRow',
      edge: 1,
      floors: 3,
      eaves: 7.7,
      ridge: 10.45,
      depth: 9.95,
      crossing: 2,
      wall: honey,
      cover: clay,
      frame: white,
      paint: '#293234',
      porch: 'hood',
      hood: '#616668',
      garden: 'beds',
      paving: 'block',
      lower: [[0.68, 1.33, 2]],
      upperWindows: [
        [0.24, 0.72, 1],
        [0.7, 1.36, 2, 4.98, 2.12],
      ],
      juliet: 'glass',
      homes: [
        ['w155192059', 'L', { walls: { left: { lower: [[0.67, 1.1, 2]], upper: [[0.65, 1.1, 2]] } } }],
        ['w1460179595', 'R', { upper: chalk, paint: '#354347' }],
        ['w1460179594', 'L', { garden: 'open', loft: ['light'] }],
        ['w1460179593', 'R', { garden: 'open', upper: chalk, paint: '#425051' }],
        ['w1460179592', 'L', { walls: { right: { lower: [[0.32, 1.24, 2]], upper: [[0.36, 1.24, 2]] } } }],
      ],
    },
    // The three houses on the cycle path have much shallower plans and
    // wider elevations. Their roof runs parallel to Whitehouse Lane.
    {
      type: 'flushRow',
      road: 'w261882283',
      // Finish at the edge of the separately mapped cycle path.
      crossing: 1.4,
      edge: 2,
      floors: 3,
      eaves: 7.2,
      ridge: 10,
      depth: 5.6,
      wall: honey,
      cover: clay,
      frame: white,
      porch: 'hood',
      hood: '#64615c',
      garden: 'beds',
      paving: 'flags',
      lower: [
        [0.45, 1.05, 1],
        [0.77, 1.5, 2],
      ],
      upperWindows: [
        [0.17, 0.86, 1],
        [0.46, 1.1, 1],
        [0.78, 1.54, 2],
      ],
      homes: [
        ['w1460179569', 'L', { upper: chalk, paint: '#4a4542' }],
        ['w1460179570', 'R', { paint: '#435559' }],
        ['w1460179571', 'L', { upper: chalk, paint: '#364449' }],
      ],
    },
    {
      type: 'flushRow',
      edge: 3,
      road: 'w155192028',
      eaves: 5.3,
      ridge: 7.8,
      depth: 6,
      wall: honey,
      cover: roof,
      frame: white,
      porch: 'hood',
      paint: '#505253',
      lower: [
        [0.29, 2.32, 0],
        [0.555, 2.32, 0],
        [0.82, 2.32, 0],
      ],
      upperWindows: [
        [0.15, 1.2, 2],
        [0.38, 1.1, 2],
        [0.63, 1.1, 2],
        [0.86, 1.2, 2],
      ],
      garden: 'open',
      drive: 'full',
      paving: 'block',
      homes: [
        ['w155192055', 'R', { crossing: 2 }],
        // The drive stops partway across this frontage.
        ['w190746506', 'L', { plot: 3.62 }],
        // Three mapped levels but only 5.4 m to the eaves. Show the
        // uppermost rooms in the slope above the parking.
        [
          'w155192048',
          'L',
          { edge: 0, road: 'w1460179585', plot: 2.55, eaves: 5.4, depth: 5.9, loft: ['lights'] },
        ],
      ],
    },
  ],
  blocks: [
    // The service lane w1460179587 runs from edge 1 to edge 3.
    // Its centre is 5.68 m along the front, between a garage and
    // the store beside the entrance to the upper floor.
    [
      'w190740661',
      'gardenCourt',
      {
        front: 1,
        floors: 2,
        ground: 2.8,
        eaves: 5.2,
        ridge: 7.8,
        roof: 'gable',
        overhang: 0.22,
        wall: honey,
        upper: chalk,
        cover: roof,
        frame: white,
        glazing: 'plain',
        door: '#505253',
        garageDoor: '#696969',
        canopy: 'hood',
        head: 2.17,
        walls: { 1: ['wwww', 'GTLd'], 3: ['wwww', 'w..w'] },
        usual: ['s', '.'],
        widths: { 1: [3.52, 4.31, 1.56, 2.03] },
        sizes: { T: [3.95, 2.55, 0], G: [2.51, 2.11, 0], L: [1.12, 2.08, 0], w: [1.2, 1.24, 2] },
      },
    ],
    [
      'w155192054',
      'gardenCourt',
      {
        ...estate,
        front: 1,
        eaves: 8,
        ridge: 12,
        walls: { 1: ['JwgwJ', 'wwDww'], 2: ['Bwn', 'Fwn'], 3: ['wWwWw'] },
        clad: { 1: ['..c..'] },
        roofLights: 5.3,
      },
    ],
    [
      'w190746512',
      'gardenCourt',
      {
        ...estate,
        front: 0,
        eaves: 8.7,
        ridge: 11.1,
        walls: { 0: ['wgJw', 'wDww'], 3: ['JwwB', 'wwwF'], 6: ['wJwn'] },
        clad: { 0: ['.c..'] },
      },
    ],
    // Huntingdon Road fronts. The return to the cycle path is visible
    // along Whitehouse Lane behind the first block.
    [
      'w155192061',
      'gardenCourt',
      {
        ...estate,
        front: 1,
        eaves: 8.5,
        ridge: 9.9,
        walls: { 1: ['BwwJ', 'Fwww'], 8: ['JgwB', 'wDwF'], 3: ['wnW'] },
        clad: { 8: ['.c..'] },
      },
    ],
    [
      'w155192053',
      'gardenCourt',
      {
        ...estate,
        front: 3,
        eaves: 8.1,
        ridge: 10.2,
        walls: { 3: ['wBJgJBw', 'wFwDwFw'], 1: ['wnWwWnw'], 2: ['wJw', 'www'] },
        clad: { 3: ['..ccc..'] },
        widths: { 3: [1, 1.2, 1, 0.83, 1, 1.2, 1] },
      },
    ],
    // Two small pitched service buildings beside the walk-through.
    [
      'w1460179583',
      'store',
      {
        front: 0,
        eaves: 3.5,
        ridge: 4.9,
        roof: 'gable',
        wall: honey,
        cover: roof,
        walls: { 0: ['LLG'], 3: ['s'] },
        // Turn past the end house into the parking lane w1460179585.
        mitrePaths: true,
        paths: [
          [
            [7.125, -0.02],
            [7.125, -5.47],
            [12.82, -5.47],
          ],
          [
            [8.475, -0.02],
            [8.475, -4.12],
            [12.82, -4.12],
          ],
        ],
        usual: ['.'],
      },
    ],
    [
      'w1460179584',
      'store',
      {
        front: 1,
        eaves: 2.5,
        ridge: 3.7,
        roof: 'gable',
        wall: honey,
        cover: roof,
        walls: { 1: ['LG'] },
        paths: [
          [
            [2.555, -0.02],
            [2.555, -2.79],
          ],
          [
            [3.905, -0.02],
            [3.905, -2.77],
          ],
        ],
        usual: ['.'],
      },
    ],
  ],
} satisfies StreetStudy
