import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Mariner's Way, the three pairs above the bend and the returns towards
// Capstan Close. OSM (16 Dec 2026) confirms that even the long corner
// house w131419448 belongs to Mariner's Way. EA metre fits give the steep
// ridges parallel to the road on the north side and the more level terrace
// opposite. Account of a three-floor house with a garden bay and garage
// https://media.onthemarket.com/properties/4282657/492765962/document-0.pdf
// Roof windows and parking at the front in the street
// https://www.zoopla.co.uk/to-rent/details/74752370/ (both consulted 26 Dec 2026).
// Materials, roof conversions, drives, planting and lamps are estimates.
// The detached house wings use the steps in the mapped front walls.

const buff = 'gault:#c1a77a'
const red = 'brick:#985a42'
const tiles = 'concrete:#615248'
const pairs = {
  edge: 0,
  wall: buff,
  cover: tiles,
  trim: '#ece8db',
  frame: '#f0eee4',
  doorStyle: 'panel',
  porch: 'gable',
  glazing: 'top',
  lower: [[0.68, 1.96, 3]],
  upperWindows: [
    [0.23, 1.05, 2],
    [0.68, 1.88, 3],
  ],
  band: red,
  bandAt: [2.77],
  lintel: red,
  sill: '#e2d9c7',
  garden: 'beds',
  drive: 'front',
  paving: 'block',
  flatBacks: true,
} satisfies HomeChange

const wingHouses = {
  edge: [2, 4],
  wall: buff,
  cover: tiles,
  porch: 'gable',
  glazing: 'top',
  doorStyle: 'panel',
  door: 4.83,
  lower: [[0.17, 2.32, 3]],
  upperWindows: [
    [0.16, 1.76, 3],
    [0.33, 1.02, 2],
  ],
  trim: '#e9e4d7',
  frame: '#efece5',
  drive: 'full',
  paving: 'block',
  garden: 'open',
  flatBacks: true,
} satisfies HomeChange

export default {
  tarmac: true,
  footway: 1.85,
  // The pair of cycle links arrive on the outer side of the bend.
  posts: [
    [1, 1, 10.7, 'lamp'],
    [3, 1, 26.8, 'lamp'],
    [7, -1, 20.6, 'lamp'],
  ],
  verges: [
    [1, 1, 13.5, 18.6, 6.4],
    [7, -1, 6.5, 13.6, 7.4],
    [7, 1, 14.5, 24.5, 8.2],
  ],
  homes: [
    {
      type: 'townHouse',
      ...pairs,
      eaves: 6.48,
      ridge: 9.1,
      depth: 8.54,
      wall: 'gault:#caae80',
      heads: [2.35, 5.12],
      loft: ['light'],
      homes: [
        ['w430319423', 'R', { paint: '#3b5048' }],
        ['w131419801', 'L', { paint: '#392f2f', paving: 'gravel' }],
      ],
    },
    {
      type: 'infill',
      ...pairs,
      eaves: 5.35,
      ridge: 9.4,
      depth: 8.91,
      loft: ['lights'],
      homes: [
        ['w430319432', 'R', { paint: '#6d3327', garden: 'hedge' }],
        ['w131419807', 'L', { paint: '#35475b', garden: 'open', crossing: 4.9 }],
      ],
    },
    {
      type: 'infill',
      ...pairs,
      eaves: 5.26,
      ridge: 9.35,
      depth: 9.4,
      loft: ['lights'],
      wall: 'brick:#ab7459',
      band: buff,
      lintel: buff,
      homes: [
        ['w430319442', 'R', { paint: '#213c52', garden: 'beds' }],
        ['w131419808', 'L', { paint: '#45553e' }],
      ],
    },
    // Inside the bend, the survey misses the western end w430319410.
    // Carry the ridge of the other three across it.
    {
      type: 'townHouse',
      edge: 2,
      eaves: 6.38,
      ridge: 8.85,
      depth: 8.4,
      wall: buff,
      cover: 'concrete:#655851',
      glazing: 'top',
      porch: 'hood',
      lintel: red,
      band: red,
      bandAt: [2.87],
      lower: [[0.67, 1.7, 2]],
      upperWindows: [
        [0.22, 1.03, 2],
        [0.68, 1.63, 2],
      ],
      garden: 'beds',
      drive: 'none',
      paving: 'block',
      loft: ['light'],
      flatBacks: true,
      homes: [
        ['w131419456', 'L', { paint: '#2d3c4a', garden: 'hedge' }],
        ['w430319398', 'R', { paint: '#734135' }],
        ['w430319405', 'L', { paint: '#305049', garden: 'open' }],
        ['w430319410', 'R', { paint: '#30363a', loft: [], garden: 'open', crossing: 4.67 }],
      ],
    },
    // The two deep projections share the same width, but the western one
    // stops almost two metres further back. The entrance stays in the angle.
    {
      type: 'infill',
      ...wingHouses,
      ridge: 8.6,
      roof: 'hip',
      homes: [
        [
          'w131419450',
          'L',
          {
            depth: 6.05,
            eaves: 5.09,
            paint: '#34433d',
            front: {
              eaves: 5.05,
              ridge: 7.75,
              roof: 'hip',
              walls: {
                front: {
                  lower: [
                    [0.23, 2.3, 0],
                    [0.68, 2.0, 3],
                  ],
                  upper: [
                    [0.24, 1.65, 2],
                    [0.7, 1.9, 3],
                  ],
                },
              },
            },
          },
        ],
        [
          'w131419445',
          'L',
          {
            depth: 7.74,
            eaves: 5.4,
            paint: '#734133',
            wall: 'gault:#c6ad84',
            front: {
              eaves: 5.37,
              ridge: 7.92,
              roof: 'gable',
              walls: {
                front: {
                  lower: [
                    [0.25, 2.35, 0],
                    [0.7, 2.03, 3],
                  ],
                  upper: [
                    [0.25, 1.63, 2],
                    [0.7, 1.83, 3],
                  ],
                },
              },
            },
          },
        ],
      ],
    },
    {
      type: 'infill',
      edge: 2,
      depth: 7.54,
      eaves: 5.1,
      ridge: 7.7,
      roof: 'hip',
      wall: 'brick:#a16c51',
      cover: tiles,
      glazing: 'top',
      porch: 'gable',
      doorStyle: 'panel',
      door: 7.18,
      lower: [
        [0.14, 2.5, 0],
        [0.32, 1.32, 2],
        [0.67, 1.85, 3],
        [0.87, 1.92, 3],
      ],
      upperWindows: [
        [0.14, 1.67, 3],
        [0.34, 1.07, 2],
        [0.5, 0.89, 2],
        [0.69, 1.72, 3],
        [0.88, 1.89, 3],
      ],
      heads: [2.19, 4.73],
      flatBacks: true,
      garden: 'hedge',
      drive: 'front',
      paving: 'block',
      homes: [['w131419448', 'L', { paint: '#36434c' }]],
    },
  ],
  // The L-shaped private pavilion is beside the Chesterton Bowling Club
  // green w131419449. This is separate from the indoor hall to the south.
  // City inventory of open space, 15 Jul 2004, Appendix B, Logan's Way
  // https://democracy.cambridge.gov.uk/Data/Community%20Development%20and%20Leisure%20Scrutiny%20Committee/20040715/Agenda/Item%208%20-%20OPEN%20SPACE%20AND%20RECREATION%20STRATEGYappb.pdf
  // Hips, deep fascia and the glazed faces towards the green are estimates.
  blocks: [
    [
      'w131419454',
      'store',
      {
        front: 0,
        floors: 1,
        eaves: 4.1,
        ridge: 6.2,
        roof: 'hip',
        cover: 'concrete:#63554c',
        bars: [
          { edge: 0, deep: 13.38, ridge: 6.2 },
          { edge: 5, deep: 5.07, ridge: 5.15, eaves: 3.42 },
        ],
        wall: 'brick:#a47d60',
        trim: '#e4dfcd',
        gutter: '#294438',
        bands: [
          [0.23, 0.28, 'brick:#815542'],
          [3.22, 0.2, 'board:#465749'],
        ],
        overhang: 0.43,
        sizes: { W: [2.47, 1.67, 3], s: [1.05, 0.72, 2], D: [1.64, 2.24, 2] },
        walls: {
          0: ['swWDWws'],
          1: ['WWDWW'],
          2: ['WWWW'],
          3: ['wWw'],
          4: ['Ls'],
          5: ['s.sLssw'],
        },
        frame: '#eae9de',
        head: 2.54,
        door: '#365345',
        canopy: 'slab',
        slab: '#dfdfd0',
        mitrePaths: true,
        paths: [
          [
            [9.18, -0.05],
            [9.18, -4.84],
          ],
          [
            [18.39, 6.65],
            [20.2, 6.65],
            // Take the path around the corner, then square the last
            // flags to the north edge of the skew lane w118943791.
            [20.2, -1.48],
            [17.59, -4.22],
            [17.36, -5.76],
          ],
        ],
        fences: [
          ['beds', [0.9, -1.1], [6.46, -1.1], 0.65],
          ['beds', [11.9, -1.1], [16.98, -1.1], 0.65],
        ],
      },
    ],
  ],
} satisfies StreetStudy
