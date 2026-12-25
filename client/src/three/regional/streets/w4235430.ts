import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The west end of Tenison Avenue, where it meets Highsett, and the west end of Eccleston Place.
//
// Measured: eaves and ridges, from the Environment Agency 1 m height survey flown on
// 11 December 2019. The plots, the party walls and the numbers follow the plan in the sale
// particulars of 13 Tenison Avenue (Rightmove 159832202, 2025).
//
// Seen: the front of number 21 from beside number 19, with its pale brick, red corners, white bay
// through both floors, slates and gabled white dormer (Rightmove 133591343). The New Town and
// Glisson Road appraisal of 2012 describes the street: gault brick, canted and square bays, some
// under gables, limestone dressings, the ends of the north side of about 1910.
//
// Eccleston Place: seven houses of 2015 by Hill. A photograph of their east pair shows yellow
// brick, grey metal frames and copings, orange boards between the first-floor windows, posts below
// the overhang and a third floor set back (OnTheMarket 16987993, 2024). The three houses here
// repeat it. Their openings are estimates.
//
// Other estimates: the fronts of 26 to 32 and of 27 to 31, all backs, colours and gardens.
const gault = 'gault:#b7a37a',
  red = 'brick:#94604c',
  avenue = 'w3244961'
const yellow = 'gault:#c7a56b',
  steel = '#565c60',
  oak = 'board:#b9813f'
const modern = {
  floors: 2,
  eaves: 5.95,
  ridge: 5.95,
  parapet: 0.25,
  wall: yellow,
  base: yellow,
  upper: yellow,
  trim: '#6d7275',
  frame: steel,
  sill: steel,
  door: '#8b6237',
  slab: '#6d7275',
  canopy: 'slab',
  usual: ['w.w', '.w.'],
  sizes: { W: [2.3, 1.25, 2], w: [1.1, 1.25, 1], F: [2.4, 2.1, 3], n: [0.6, 1.25, 1] },
  finishes: { a: oak },
} satisfies BlockOptions

export default {
  homes: [
    // Numbers 32 to 26, the west end of the northern row. Number 24 closes it.
    {
      type: 'redDressedTerrace',
      road: avenue,
      eaves: 6,
      ridge: 9.1,
      depth: 9.8,
      wall: gault,
      bay: { wide: 2.5, out: 0.7, top: 'gable', walls: 'gault:#c4b48e', gable: 'render:#e8e3d4' },
      crested: false,
      finial: undefined,
      stack: 'far',
      garden: 'privet',
      homes: [
        ['w430553332', 'L', { edge: 3, paint: '#2f4a3c' }],
        ['w430553320', 'R', { edge: 3, paint: '#5b2a2a' }],
        ['w430553307', 'L', { edge: 3, paint: '#31455c' }],
        ['w430553298', 'R', { edge: 3, paint: '#26282a' }],
      ],
    },
    // Numbers 31 and 29, a broad pair with a gable over each bay.
    {
      type: 'gabledVilla',
      road: avenue,
      eaves: 6.6,
      ridge: 9.8,
      depth: 10.2,
      wall: gault,
      gables: [{ wide: 4.1, wall: 'render:#e8e3d4', window: [1.1, 2] }],
      bay: { wide: 3, lights: 2 },
      upperWindows: [
        [0.14, 0.75, 1],
        [0.38, 0.75, 1],
      ],
      sideLight: true,
      crested: false,
      finial: undefined,
      garden: 'privet',
      homes: [
        ['w134692229', 'L', { edge: 1, paint: '#31455c' }],
        // The avenue bends in front of this one.
        ['w430553325', 'R', { edge: 1, footway: 5.7, paint: '#2f4a3c' }],
      ],
    },
    // Number 27, narrow and deep.
    {
      type: 'stoneBayVilla',
      road: avenue,
      eaves: 6.2,
      ridge: 8.6,
      depth: 9.2,
      rear: [5.6, 7.2, 'gable'],
      wall: gault,
      garden: 'hedge',
      homes: [['w134692230', 'L', { edge: 1, paint: '#5b2a2a' }]],
    },
    // Numbers 25 to 21: white bays and a small gabled dormer each.
    {
      type: 'stoneBayVilla',
      road: avenue,
      eaves: 6.2,
      ridge: 8.8,
      depth: 9.2,
      rear: [5.5, 7, 'gable'],
      wall: gault,
      quoins: red,
      bay: { shape: 'square', wide: 2.9, lights: 3, paint: '#eceae2', apron: gault, base: gault },
      dormers: [{ at: 0.66, wide: 1.3, wall: 'board:#ebe8df' }],
      garden: 'privet',
      homes: [
        [
          'w134692244',
          'RLR',
          { edge: 1, each: { 0: { paint: '#26282a' }, 1: { paint: '#31455c' }, 2: { paint: '#5b2a2a' } } },
        ],
      ],
    },
  ],
  blocks: [
    // The detached house, with its front to the end of the lane.
    [
      'w486180369',
      'boxFlats',
      {
        ...modern,
        front: 0,
        walls: {
          0: ['Wn.nW', 'F.D.W'],
          1: ['.W.', 'W..'],
          2: ['W.w.W', 'F.w.F'],
          3: ['.w.', 'F..'],
        },
        clad: { 0: ['.a.a.', '.....'] },
        top: { back: 1.8, high: 2.5, wall: yellow, usual: ['w'], keep: [3] },
        stacks: [[0.88, 0.5, 2]],
      },
    ],
    // Two halves of a pair. The first one faces the lane, the second the end of the drive.
    [
      'w486180363',
      'boxFlats',
      {
        ...modern,
        front: 1,
        walls: { 0: ['.W.', 'W..'], 1: ['Wn.nW', 'F.D.W'], 2: ['.w.', 'w..'] },
        clad: { 1: ['.a.a.', '.....'] },
        top: { back: 1.8, high: 2.5, wall: yellow, usual: ['w'], keep: [3] },
      },
    ],
    [
      'w486180368',
      'boxFlats',
      {
        ...modern,
        front: 2,
        walls: { 0: ['.W.', 'F..'], 2: ['W.n', 'D.W'], 3: ['W.n.W', 'F.w.F'] },
        clad: { 2: ['.a.', '...'] },
        top: { back: 1.8, high: 2.5, wall: yellow, usual: ['w'], keep: [1] },
      },
    ],
  ],
} satisfies StreetStudy
