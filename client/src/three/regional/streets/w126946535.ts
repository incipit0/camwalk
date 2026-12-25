import type { StreetStudy } from '../streetStudies'
import { doors, gault, pale, red, white } from '../victoriaParkParts'

// Kidman's Yard with its sheds, and behind it the west side of Green's Road:
// Salmon Terrace and the pair at the north end.
//
// Read: the conservation area appraisal of June 2012 dates Salmon Terrace to 1896
// and calls it pleasant. It has disused buildings of Kidman's builders' yard in
// Primrose Street and derelict workshops with pantiles beside Green's Road.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Seen: the slate roof and three broad stacks with red pots of Salmon Terrace from
// the south-west, on 15 March 2015: https://www.geograph.org.uk/photo/4475288
//
// Measured: eaves, ridges, the stacks of Salmon Terrace about 7.8 m apart, each
// over two joined rear wings, which gives eighteen houses about 3.9 m wide, and
// the low roofs of both sheds with the slope of the long one, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: the fronts of Salmon Terrace, which follow those across the road, its
// corner house, the whole front of the pair, and the walls and doors of the sheds.
// Whether the builders still use the yard is not known, so it has no name.
const green = 'w3994587'
export default {
  tarmac: true,
  homes: [
    // From the footpath at the south end.
    {
      type: 'redArchRow',
      road: green,
      edge: 4,
      eaves: 5.1,
      ridge: 6.7,
      depth: 7.4,
      wall: gault,
      lintel: red,
      band: red,
      bandAt: [2.5, 3.4],
      bandHigh: 0.14,
      dentil: red,
      cogged: 'none',
      heads: [2.35, 4.75],
      tall: [1.55, 1.4],
      panes: [2, 1],
      upperWindows: [[0.68, 0.98, 1]],
      garden: 'wall',
      divider: 'wall',
      gardenWall: pale,
      rear: [4.6, 5.3, 'lean'],
      outrigger: false,
      homes: [
        [
          'w162211002',
          'RLRLRLRLRLRLRLRLRL',
          {
            at: [
              7.8, 11.7, 16.2, 20.7, 24.2, 27.7, 31.5, 35.3, 39.3, 43.4, 47.1, 50.8, 54.7, 58.4, 62.4, 66.4,
              70.2,
            ],
            each: {
              0: {
                paint: doors[3],
                main: [4.2, 7.8],
                // The chimney stands on the main roof, not at the end of the low side.
                stackIn: 4.55,
                side: [4.4, 5, 'lean'],
                lower: [[0.34, 0.98, 1]],
                upperWindows: [[0.34, 0.98, 1]],
              },
              1: { paint: doors[1] },
              2: { paint: doors[0] },
              3: { paint: doors[2], lintel: white },
              4: { paint: doors[4] },
              5: { paint: doors[3], lintel: white },
              6: { paint: doors[1] },
              7: { paint: doors[0] },
              8: { paint: doors[2], lintel: white, loft: ['light'] },
              9: { paint: doors[1] },
              10: { paint: doors[5] },
              11: { paint: doors[3] },
              12: { paint: doors[0], lintel: white },
              13: { paint: doors[2] },
              14: { paint: doors[1], loft: ['light'] },
              15: { paint: doors[4], lintel: white },
              16: { paint: doors[3] },
              17: { paint: doors[0] },
            },
          },
        ],
      ],
    },
    // Joined pair across the lane at the end, facing south.
    {
      type: 'postWarSemi',
      road: green,
      edge: 5,
      plot: 4,
      eaves: 5.4,
      ridge: 7.3,
      depth: 8,
      wall: pale,
      cover: 'slate:#66686c',
      stackWall: pale,
      flatBacks: true,
      garden: 'hedge',
      drive: 'none',
      rear: [4.6, 5.3, 'lean'],
      homes: [
        ['w176493205', 'R', { paint: doors[0] }],
        ['w176493204', 'L', { paint: doors[3] }],
      ],
    },
  ],
  blocks: [
    // Broad shed of the builders under a very low roof.
    [
      'w162211010',
      'store',
      {
        front: 3,
        eaves: 2.4,
        ridge: 3.1,
        roof: 'gable',
        ridges: 'along',
        wall: gault,
        cover: 'zinc:#7d8487',
        walls: { 3: ['w.L..L.w'], 2: ['.L.'], 0: ['.w.'] },
        sizes: { w: [1.4, 0.8, 2] },
        door: '#4d6a5c',
      },
    ],
    // Long open shed with its back to the footpath.
    [
      'w162210992',
      'store',
      {
        front: 7,
        eaves: 2,
        ridge: 2.9,
        roof: 'mono',
        storey: 2,
        bars: [
          { edge: 7, deep: 4.6, more: [5, 6.4] },
          { edge: 2, deep: 3.2, more: [1.5, 0] },
        ],
        wall: gault,
        cover: 'pantile:#8f5a42',
        walls: { 7: ['L.L.L'], 1: ['.L.'], 2: ['.L.w.'] },
        door: '#5b5348',
      },
    ],
  ],
} satisfies StreetStudy
