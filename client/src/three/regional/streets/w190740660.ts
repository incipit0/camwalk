import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Yeoman Drive at the end of Burlton Road. The estate was built around
// 2011–12. Light masonry, rails and paving informed by the adjacent flats
// https://media.onthemarket.com/properties/15944582/1513370284/document-0.pdf
// (November 2024) and https://www.geograph.org.uk/photo/3536019 (2013).
// The EA 1 m ranges step up to three-storey ends. Shared depths and
// heights continue into the next batch north. Coach-house uses, exact
// openings and garden planting are inferred. The L-plan corner has no
// reliable survey range, so its scale is taken from the adjacent rows.
const honey = 'brick:#c0a17b'
const roof = 'slate:#575956'
const white = '#e5e5df'
const town = {
  wall: honey,
  cover: roof,
  frame: white,
  porch: 'hood',
  hood: '#5d6264',
  doorStyle: 'panel',
  paint: '#37434a',
  garden: 'beds',
  paving: 'flags',
  lower: [[0.67, 1.35, 2]],
  upperWindows: [
    [0.23, 0.82, 1],
    [0.7, 1.39, 2, 5, 2.02],
  ],
  juliet: 'glass',
} satisfies HomeChange

export default {
  tarmac: true,
  homes: [
    // The short return to Burlton is a pair with the main eaves on
    // Yeoman Drive, marked by the surveyed edge 1 on both outlines.
    {
      type: 'flushRow',
      ...town,
      edge: 1,
      eaves: 7.75,
      ridge: 10.35,
      depth: 10.15,
      floors: 3,
      homes: [
        [
          'w1460179568',
          'R',
          {
            walls: {
              left: {
                lower: [
                  [0.3, 1.25, 2],
                  [0.72, 1, 1],
                ],
                upper: [
                  [0.3, 1.25, 2],
                  [0.72, 1, 1],
                ],
              },
            },
          },
        ],
        ['w1460179567', 'L', { paint: '#444539' }],
      ],
    },
    {
      type: 'flushRow',
      ...town,
      edge: 1,
      eaves: 6.15,
      ridge: 9.1,
      depth: 6.15,
      garden: 'hedge',
      paving: 'block',
      homes: [
        ['w1460179566', 'L', { paint: '#36444a' }],
        ['w1460179565', 'RL', { each: { 1: { paint: '#5b5146' } }, wall: 'render:#e5dfd3' }],
        ['w1460179534', 'LR', { edge: 3, eaves: 5.8, ridge: 9, depth: 6.95 }],
      ],
    },
    // Across the court, the coach house looks towards the service lane.
    {
      type: 'flushRow',
      road: 'w1460179536',
      crossing: 2,
      edge: 2,
      eaves: 5.25,
      ridge: 7.8,
      depth: 6.25,
      cover: roof,
      wall: honey,
      frame: white,
      porch: 'hood',
      paint: '#465259',
      hood: '#686868',
      drive: 'full',
      paving: 'block',
      garden: 'open',
      lower: [
        [0.29, 2.28, 0],
        [0.555, 2.28, 0],
        [0.82, 2.28, 0],
      ],
      upperWindows: [
        [0.15, 1.2, 2],
        [0.38, 1.05, 2],
        [0.62, 1.05, 2],
        [0.85, 1.2, 2],
      ],
      homes: [['w1460179555', 'R']],
    },
    // Long front gardens on Lawrence Weaver Road. The third house in
    // this row belongs to the adjoining batch beyond the party wall.
    {
      type: 'flushRow',
      ...town,
      road: 'w155192041',
      // Set the two privet fronts back and take the paving over the grass.
      footway: 6.44,
      crossing: 5.83,
      edge: 0,
      eaves: 8,
      ridge: 10.7,
      depth: 6.3,
      floors: 3,
      garden: 'hedge',
      lower: [
        [0.46, 1.3, 2],
        [0.79, 1.5, 2],
      ],
      upperWindows: [
        [0.16, 1.06, 2],
        [0.48, 1.36, 2, 5.08, 2.05],
        [0.8, 1.3, 2],
      ],
      walls: {
        rear: {
          lower: [
            [0.29, 2.36, 0],
            [0.73, 1.44, 2],
          ],
          upper: [
            [0.25, 1.3, 2],
            [0.72, 1.35, 2],
          ],
        },
      },
      homes: [
        ['w1460179557', 'R'],
        ['w1460179558', 'L', { paint: '#4b4b45' }],
      ],
    },
  ],
  blocks: [
    [
      'w1460179542',
      'store',
      {
        front: 3,
        eaves: 3.2,
        ridge: 4.4,
        roof: 'gable',
        wall: honey,
        cover: roof,
        // Footway w1460179540 is 0.92 m inside the right end of
        // the frontage. The path comes out on edge 1 beside the store.
        walls: { 3: ['GT'], 0: ['s'] },
        widths: { 3: [3.12, 1.85] },
        sizes: { T: [1.51, 2.44, 0] },
        // Two 1.35 m strips meet the back of the Yeoman Drive
        // pavement, clear of the parallel walk through the arch.
        paths: [
          [
            [0.885, -0.02],
            [0.885, -5.93],
          ],
          [
            [2.235, -0.02],
            [2.235, -5.91],
          ],
        ],
      },
    ],
    [
      'w261884942',
      'gardenCourt',
      {
        front: 13,
        ground: 2.94,
        eaves: 8.25,
        ridge: 10.7,
        roof: 'gable',
        overhang: 0.2,
        wall: honey,
        cover: roof,
        glazing: 'plain',
        frame: white,
        rail: 'glass',
        canopy: 'slab',
        walls: {
          13: ['Jgw', 'wDw'],
          1: ['wJnB', 'wwnF'],
          2: ['nw'],
          3: ['wWn'],
          // The rear range bridges service way w1460179537.
          // Its mapped ends lie halfway along edges 6 and 8.
          6: ['wnw', 'wTw'],
          8: ['wJw', 'w.w'],
          10: ['Jn', 'wn'],
        },
        widths: { 6: [2.4, 4.35, 2.45] },
        sizes: { T: [3.98, 2.63, 0] },
        usual: ['wn'],
        finishes: { c: 'render:#e5dfd2' },
        clad: { 13: ['.c.'], 1: ['...c'] },
        fences: [
          ['beds', [0, -2.6], [3.2, -2.6], 0.68],
          ['beds', [6.3, -2.6], [9.2, -2.6], 0.68],
        ],
      },
    ],
  ],
} satisfies StreetStudy
