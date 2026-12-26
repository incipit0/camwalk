import type { BlockOptions } from '../homeBlocks'
import type { WallPlan, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Clack Avenue. OSM addresses confirm the houses face the footway
// beside the orbital cycle route. The 21 Dec 2022 BDW4 report, §§13.5–11
// and 18.20, places three-storey houses and roof terraces on this edge.
// December 2025 plan and the footprint steps guide the rear setbacks.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
// https://dgra.cam/blog/2026-02-26-community-forum-report/
// Model the completed street. Estimated parapets, the location of the
// rear decks, colours and end lights. Save the car doors for Balfour Lane.
const pale = 'gault:#d9c8ab',
  red = 'brick:#a9674b',
  dark = '#494d4e'
const rear: Wing = {
  eaves: 5.73,
  cover: 'felt',
  walls: {
    rear: {
      lower: [[0.5, 2.72, 3, 2.26, 2.2]],
      upper: [[0.5, 2.32, 3]],
    },
    left: {},
    right: {},
  },
}
const end: WallPlan = {
  lower: [
    [0.26, 1.42, 2],
    [0.75, 0.79, 1],
  ],
  upper: [
    [0.26, 1.47, 2],
    [0.75, 0.85, 1],
  ],
}
const walkUp: BlockOptions = {
  floors: 3,
  eaves: 9.06,
  parapet: 0.49,
  wall: pale,
  base: 'gault:#baa381',
  head: 2.37,
  frame: dark,
  rail: dark,
  slab: '#696357',
  canopy: 'none',
  panel: 'zinc:#636460',
  bands: [[2.94, 0.11, 'gault:#c9b38e']],
}
export default {
  homes: [
    // The two straight runs are set slightly back from the end gables.
    // Fit the solid aprons of both types to the drawn 1.64 m footway
    // with a small lap under its edge, leaving the cycle route clear.
    {
      type: 'cubeTown',
      edge: 4,
      depth: 8.29,
      eaves: 8.47,
      ridge: 8.47,
      parapet: 0.43,
      wall: red,
      frame: dark,
      trim: '#8b837a',
      doorStyle: 'tall',
      porch: 'recess',
      door: 1.24,
      heads: [2.34, 5.12],
      tall: [1.71, 1.58],
      lintel: pale,
      band: 'brick:#995f47',
      bandAt: [2.79],
      lower: [
        [0.45, 1.23, 2],
        [0.76, 1.95, 3],
      ],
      upperWindows: [
        [0.16, 1.05, 1],
        [0.45, 1.28, 2],
        [0.76, 1.91, 2, 5.12, 2.14],
      ],
      juliet: dark,
      rear,
      drive: 'none',
      garden: 'paved',
      footway: 1.09,
      homes: [
        ['w1568763750', 'L', { walls: { right: end }, paint: '#475151' }],
        ['w1568763751', 'R', { paint: '#59625a' }],
        ['w1568763752', 'R', { paint: '#4d4945' }],
        ['w1568763753', 'L', { paint: '#45505a' }],
        ['w1574982179', 'R', { wall: pale, band: 'gault:#b79d73', paint: '#586362' }],
        ['w1574982183', 'R', { wall: pale, band: 'gault:#b79d73', paint: '#565451' }],
        ['w1574982187', 'L', { wall: pale, band: 'gault:#b79d73', paint: '#515657' }],
      ],
    },
    {
      type: 'flushRow',
      edge: 2,
      depth: 10.79,
      eaves: 8.27,
      ridge: 10.57,
      floors: 3,
      ridges: 'across',
      wall: pale,
      trim: dark,
      cover: 'slate:#5d5f61',
      frame: dark,
      porch: 'recess',
      doorStyle: 'tall',
      door: 1.12,
      heads: [2.34, 5.12],
      tall: [1.8, 1.67],
      lower: [
        [0.46, 1.31, 2],
        [0.78, 1.38, 2],
      ],
      upperWindows: [
        [0.16, 0.93, 1],
        [0.46, 1.31, 2],
        [0.78, 1.38, 2],
      ],
      drive: 'none',
      garden: 'paved',
      footway: 1.09,
      homes: [
        ['w1568763747', 'L', { walls: { left: end, right: {} }, paint: '#4e5c58' }],
        ['w1574982188', 'L', { walls: { left: end, right: {} }, wall: red, paint: '#4d5258' }],
      ],
    },
  ],
  blocks: [
    // At the Perutz Way cut-through the outside bay steps forward.
    [
      'w1575584191',
      'cityFlats',
      {
        ...walkUp,
        front: 6,
        wall: red,
        base: 'brick:#905944',
        bands: [[2.92, 0.13, 'brick:#915941']],
        walls: {
          0: ['Pww', 'wLw'],
          1: ['.'],
          2: ['P', 'w'],
          3: ['.'],
          4: ['F'],
          5: ['.'],
          6: ['Jwn', 'Fwd'],
          7: ['FwJw', 'FwFw'],
        },
      },
    ],
    // West end on the bend. Its address is Balfour Lane, with the
    // main stair at the lane and a recessed entrance in the garden face.
    [
      'w1568747742',
      'cityFlats',
      {
        ...walkUp,
        front: 7,
        // The entry by the bend needs only a short apron. The recessed
        // stair has a separate path to the garden walk w1575585960.
        paths: [
          [
            [1.59, 0],
            [1.59, -0.56],
          ],
          [
            [17.24, 17.88],
            [17.49, 25.44],
          ],
        ],
        balcony: [1.25],
        wall: 'gault:#cfb78e',
        walls: {
          0: ['.'],
          1: ['g', 'D'],
          2: ['.'],
          3: ['FwBRw', 'FwFFw'],
          4: ['RF', 'FF'],
          5: ['FwB', 'FwF'],
          6: ['Jw', 'Fw'],
          7: ['gF', 'DF'],
          8: ['wP', 'wL'],
          9: ['wwPwg', 'wwLww'],
          10: ['PwnwwP', 'PwLwwL'],
          11: ['FwF'],
          12: ['RFwJwRwwF', 'FFwFwFFwF'],
          13: ['Fw', 'Fw'],
          14: ['wRF', 'wFF'],
        },
        finishes: { a: 'brick:#916048' },
        clad: { 1: ['a'], 7: ['a.'] },
        solar: 12,
      },
    ],
    // At the other end the short chamfer addresses the cut-through to
    // Fell Road. The long edge behind abuts w1575804522.
    [
      'w1575804521',
      'cityFlats',
      {
        ...walkUp,
        front: 4,
        base: 'brick:#9a654e',
        walls: {
          0: ['.'],
          1: ['ns', '..'],
          2: ['Pwgw', 'LwDw'],
          3: ['wFF', 'wDF'],
          4: ['RFwgwFR', 'FFwDwFF'],
          5: ['JF', 'FF'],
          6: ['wRFw', 'wFFw'],
        },
        solar: 8,
      },
    ],
    // Sanger Walk. Entry by the footway w1583642698. The south-east
    // wall is hard against the two-storey parking range.
    [
      'w1583642697',
      'cityFlats',
      {
        ...walkUp,
        front: 4,
        wall: 'brick:#af7256',
        base: 'brick:#935e47',
        bands: [[2.9, 0.14, 'brick:#875744']],
        balcony: [1.31],
        walls: {
          0: ['wPFw', '....', '....'],
          1: ['BwwFB', 'FwwFF'],
          2: ['wB', 'wF'],
          3: ['FJw', 'FFw'],
          4: ['FwgwFRw', 'FwDwFFw'],
        },
        solar: 7,
      },
    ],
  ],
} satisfies StreetStudy
