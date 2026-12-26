import type { StreetStudy } from '../streetStudies'

// Whytford Close. Five narrow, two-storey homes turn away from the
// bend. The apartment block across the green has an L-shaped rear wing.
// Footprints and levels are from OSM. The EA 2022 regional composite
// gives the long ridge and the higher block, except for the west end
// house which takes the height of its neighbour. Finishes and railings
// are estimates based on the adjacent Longworth development (2002–03).
// https://media.onthemarket.com/properties/4113392/457300183/document-0.pdf
// Exact planting, door colours and the extent of the green are uncertain.
const buff = 'gault:#caae80',
  course = 'brick:#815945'
export default {
  homes: [
    {
      type: 'infill',
      edge: 2,
      eaves: 6.56,
      ridge: 8.17,
      depth: 11.9,
      wall: buff,
      band: course,
      bandAt: [3.02],
      bandHigh: 0.15,
      cover: 'slate:#5d646e',
      trim: '#e5e2d8',
      gutter: '#3c4040',
      frame: '#f2f1ea',
      glazing: 'plain',
      heads: [2.4, 5.45],
      tall: [1.43, 1.48],
      lower: [[0.678, 1.57, 2]],
      upperWindows: [
        [0.227, 0.7, 1],
        [0.69, 1.38, 2],
      ],
      porch: 'hood',
      paint: '#3d5459',
      hood: '#d7d4cb',
      doorStyle: 'half',
      garden: 'beds',
      drive: 'none',
      plot: 3.06,
      paving: 'flags',
      pipes: 'stack',
      homes: [
        ['w131415828', 'R'],
        ['w803111656', 'L', { paint: '#3c4454' }],
        ['w803111655', 'R', { paint: '#62625a' }],
        ['w803111654', 'L'],
        // Put the last entrance at the inside of the return so the path
        // can finish at the row without running into the next garden.
        ['w803111653', 'L', { paint: '#374654', plot: 2.36 }],
      ],
    },
  ],
  blocks: [
    [
      'w131415826',
      'gardenCourt',
      {
        front: 4,
        eaves: 9.4,
        ridge: 10.8,
        wall: buff,
        roof: 'gable',
        overhang: 0.2,
        bands: [
          [3, 0.15, course],
          [6.19, 0.15, course],
        ],
        walls: { 4: ['JwwgwWJ', 'WwwDwwW'], 0: ['WwJ'], 1: ['ww'], 2: ['JwW'], 3: ['WJwwW'] },
        sizes: { W: [1.86, 1.41, 3], J: [1.79, 2.17, 2] },
        gablets: [[4, 0.5, 4.46, 1.24]],
        canopy: 'slab',
        glazing: 'plain',
        rail: 'bars',
      },
    ],
  ],
} satisfies StreetStudy
