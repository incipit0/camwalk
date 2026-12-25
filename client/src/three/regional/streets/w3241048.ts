import type { StreetStudy } from '../streetStudies'

// Lyndewode Road from Glisson Road to Tenison Avenue, numbers 1 to 15 and 2 to 18.
//
// Seen: photographs of April and May 2020 on the house pages of Capturing Cambridge, for numbers 1 to
// 7, 2 to 8 and 10 to 18. They show the gables, bays, round doors, red arches and corners, paint and
// front walls. The house numbers follow the positions given on the same pages.
// Measured: eaves, ridges, gables and lower parts at the back, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Estimates: numbers 9 and 11, whose fronts repeat numbers 10 and 12 with plain gables, and most of
// number 13. The curved Dutch gables of 10 and 12 are drawn straight, and the round heads of the
// small middle windows as flat arches. Backs, garden depths and the colours of doors not named by a
// photograph are estimates too.
const gault = 'gault:#958b72',
  yellow = 'gault:#b0a47f',
  red = 'brick:#94604c'
const ochre = '#d2bd8d',
  cream = '#e9e2cd',
  white = '#eceae3'
const stone = (paint: `#${string}`) =>
  ({ paint, base: `render:${paint}`, apron: `render:${paint}`, roundels: true }) as const
/** End walls in view from Glisson Road, estimated. */
const flank = {
  lower: [
    [0.3, 0.8, 1],
    [0.7, 0.95, 1],
  ],
  upper: [
    [0.3, 0.8, 1],
    [0.7, 0.95, 1],
  ],
} satisfies import('../homeTypes').WallPlan

/** Dark gault pair with a steep gable over each outer half and two round doors in the middle. */
const pair = {
  type: 'stoneBayVilla',
  thrift: true,
  roof: 'hip',
  wall: gault,
  quoins: red,
  lintel: red,
  arch: 'segment',
  band: red,
  bandAt: [3.05],
  dentil: red,
  trim: '#6b4a3c',
  gutter: '#2f3132',
  stackWall: red,
  stackHigh: 1.7,
  outrigger: false,
  garden: 'wall',
  gardenWall: 'gault:#b0a47f',
} satisfies Partial<import('../homeTypes').HomeRow>

export default {
  homes: [
    // Numbers 1 and 3: stone bays through both floors with a pierced parapet, and a round attic window.
    {
      ...pair,
      eaves: 7.1,
      ridge: 9.6,
      heads: [2.75, 5.95],
      tall: [1.95, 1.8],
      bay: { wide: 3, out: 0.85, top: 'parapet', at: 0.655, ...stone(ochre) },
      gables: [{ wide: 5.3, top: 9.5, window: [0.75, 1, 1.05, 0.75] }],
      upperWindows: [[0.13, 0.75, 1]],
      homes: [
        ['w134707045', 'R', { edge: 3, paint: '#3d6d74', walls: { left: flank } }],
        [
          'w430553313',
          'L',
          {
            edge: 3,
            paint: '#26282a',
            add: [
              {
                at: [7.8, 10.9, 2.6, 9.4],
                wing: { eaves: 2.95, roof: 'flat', wall: 'gault:#b0a47f', walls: { front: { door: 0.72 } } },
              },
            ],
          },
        ],
      ],
    },
    // Numbers 5 and 7.
    {
      ...pair,
      eaves: 7.4,
      ridge: 9.6,
      heads: [2.75, 6.05],
      tall: [1.95, 1.8],
      bay: { wide: 2.9, out: 0.8, top: 'parapet', at: 0.63, ...stone(ochre) },
      gables: [{ wide: 4.9, top: 9.5, window: [0.75, 1, 1.05, 0.75] }],
      upperWindows: [[0.13, 0.72, 1]],
      paint: white,
      homes: [
        ['w134707037', 'R', { edge: 3 }],
        [
          'w430553427',
          'L',
          {
            edge: 5,
            main: [-0.2, 8],
            depth: 12.3,
            // On the end wall of the main roof, behind the lower side part.
            stackIn: 3.1,
            bay: stone(white),
            side: {
              eaves: 2.75,
              ridge: 3.1,
              roof: 'lean',
              walls: {
                right: {
                  lower: [
                    [0.28, 1.9, 3, 2.3, 1.35],
                    [0.7, 1.9, 3, 2.3, 1.35],
                  ],
                },
              },
            },
          },
        ],
      ],
    },
    // Numbers 9 and 11: narrow gables beside the party wall and plain hipped ends.
    {
      ...pair,
      wall: yellow,
      eaves: 7,
      ridge: 9.1,
      depth: 9.8,
      heads: [2.75, 5.9],
      tall: [1.9, 1.7],
      rear: 3.4,
      side: 2.7,
      doorStyle: 'none',
      bay: { shape: 'square', wide: 2.7, out: 0.55, at: 0.3, top: 'flat', walls: yellow, lights: 2 },
      gables: [{ wide: 2.9, out: 0.55, low: 7.6, top: 9, window: [0.9, 1, 0.9, 0.25] }],
      upperWindows: [[0.8, 0.95, 1]],
      lower: [[0.8, 0.95, 1]],
      homes: [
        ['w134707039', 'R', { edge: 5, walls: { left: { door: 0.75 } } }],
        ['w430553179', 'L', { edge: 7, walls: { right: { door: 0.25 } } }],
      ],
    },
    // Numbers 13 and 15.
    {
      ...pair,
      eaves: 7,
      ridge: 9.7,
      depth: 11.2,
      heads: [2.75, 5.9],
      tall: [1.95, 1.8],
      rear: 3.3,
      side: 2.7,
      bay: { wide: 2.9, out: 0.8, top: 'parapet', at: 0.64, ...stone(ochre) },
      gables: [{ wide: 4.9, top: 9.4, window: [0.75, 1, 1.05, 0.75] }],
      upperWindows: [[0.13, 0.75, 1]],
      stack: 'door',
      homes: [
        ['w134707038', 'R', { edge: 7, paint: '#5b2a2a' }],
        ['w430553222', 'L', { edge: 6, paint: '#31455c' }],
      ],
    },
    // Numbers 4 and 2, then 8 and 6: low stone bays with pierced parapets, paired sashes above.
    {
      ...pair,
      eaves: 6.8,
      ridge: 9.5,
      heads: [2.7, 5.75],
      tall: [1.9, 1.8],
      bay: { storeys: 1, wide: 2.8, out: 0.85, top: 'parapet', at: 0.63, lights: 1, ...stone(cream) },
      gables: [{ wide: 4.9, top: 9.4, window: [0.7, 1, 1, 0.95] }],
      upperWindows: [
        [0.13, 0.72, 1],
        [0.63, 1.85, 2],
      ],
      homes: [
        ['w430553367', 'R', { edge: 1, paint: '#26282a' }],
        [
          'w134700802',
          'L',
          { edge: 1, paint: '#27406f', bay: stone(white), garden: 'rail', walls: { right: flank } },
        ],
        ['w430553438', 'R', { edge: 1, paint: '#e4e2da', bay: stone(ochre) }],
        ['w134700800', 'L', { edge: 1, paint: '#8e2328' }],
      ],
    },
    // Numbers 12 and 10: tall narrow gables on square brick fronts, and the doors at the sides.
    {
      ...pair,
      wall: yellow,
      eaves: 6.9,
      ridge: 9.3,
      heads: [2.7, 5.8],
      tall: [1.85, 1.65],
      doorStyle: 'none',
      bay: { shape: 'square', wide: 2.8, out: 0.6, at: 0.31, top: 'flat', walls: yellow, lights: 2 },
      gables: [{ wide: 3, out: 0.6, low: 7.9, top: 9.25, window: [1, 1, 1.1, 0.35] }],
      upperWindows: [[0.8, 0.95, 1]],
      lower: [[0.8, 0.95, 1]],
      homes: [
        ['w430553189', 'R', { edge: 1, walls: { left: { door: 0.75 } } }],
        ['w134700803', 'L', { edge: 1, walls: { right: { door: 0.25 } } }],
      ],
    },
    // Number 18, detached: two tall battlemented bays under gables and a timber porch between them.
    {
      ...pair,
      eaves: 7.5,
      ridge: 10.4,
      heads: [2.8, 6.1],
      tall: [1.95, 1.8],
      arch: 'flat',
      lintel: 'render:#ddd0b0',
      bay: {
        shape: 'square',
        wide: 2.5,
        out: 0.75,
        at: 0.23,
        twin: true,
        top: 'battlement',
        walls: gault,
        lights: 2,
        paint: ochre,
      },
      gables: [{ wide: 3.9, top: 10.1, window: [0.8, 1, 1.1, 0.7] }],
      upperWindows: [[0.5, 0.8, 1]],
      porch: 'gable',
      hood: 'slate:#66686c',
      stack: 'both',
      stackHigh: 1.9,
      paint: '#5b2a2a',
      // The front wall stops short of the path to the side door of the house on the left.
      garden: 'open',
      fences: [
        ['wall', [-0.35, -4.6], [4.9, -4.63], 0.62],
        ['wall', [5.96, -4.64], [11, -4.68], 0.62],
      ],
      homes: [['w134700795', 'C', { edge: 1 }]],
    },
    // Number 16a, on the corner of Tenison Avenue. The ridge of the front part runs back from the road, and
    // the part with the door has its own timbered gable to the avenue.
    {
      type: 'stoneBayVilla',
      thrift: true,
      outrigger: false,
      edge: 5,
      eaves: 6.6,
      ridge: 9.2,
      roof: 'gable',
      ridges: 'across',
      depth: 10.2,
      wall: yellow,
      band: yellow,
      dentil: yellow,
      upper: 'tile:#46584c',
      split: 6.5,
      keystone: false,
      trim: '#2f4438',
      heads: [2.7, 5.7],
      tall: [1.9, 1.7],
      bay: {
        shape: 'square',
        storeys: 2,
        wide: 3.2,
        out: 0.7,
        top: 'hood',
        lights: 4,
        pier: 0,
        paint: white,
        base: yellow,
        apron: yellow,
        at: 0.5,
      },
      hood: '#2f4438',
      gableWindows: [[0.5, 0.95, 2, 8.05, 1.1]],
      doorStyle: 'none',
      upperWindows: [],
      stack: 'none',
      garden: 'privet',
      side: {
        eaves: 6.6,
        ridge: 9,
        roof: 'gable',
        timber: '#2f4438',
        paint: '#2b3a4a',
        walls: {
          left: {
            door: 0.42,
            lower: [
              [0.16, 0.7, 1],
              [0.74, 0.8, 1],
            ],
            upper: [
              [0.2, 0.8, 1],
              [0.55, 0.8, 1],
            ],
            gable: [
              [0.4, 0.6, 1],
              [0.6, 0.6, 1],
            ],
          },
          front: { upper: [[0.4, 0.8, 1]], lower: [[0.4, 0.9, 1]] },
        },
      },
      homes: [['w134700792', 'L']],
    },
    // Numbers 16 and 14: one gable over both, a stone bay on each side of the party wall and the doors
    // in the lower outer parts.
    {
      ...pair,
      type: 'stoneBayVilla',
      wall: yellow,
      eaves: 7.2,
      ridge: 10.4,
      roof: 'gable',
      ridges: 'across',
      heads: [2.75, 5.9],
      tall: [1.95, 1.8],
      doorStyle: 'none',
      bay: { wide: 2.1, out: 0.8, top: 'parapet', at: 0.56, ...stone(ochre) },
      gableWindows: [[0.8, 0.75, 1, 8.7, 1.1]],
      upperWindows: [],
      stack: 'none',
      homes: [
        [
          'w430553234',
          'L',
          {
            edge: 1,
            stretch: [-4.1, 0],
            door: -2.8,
            add: [
              {
                at: [-4.1, 0, 0.25, 10],
                wing: {
                  eaves: 7,
                  ridge: 9.1,
                  roof: 'hip',
                  paint: '#26282a',
                  walls: { front: { door: 0.3, upper: [[0.45, 0.95, 1]] } },
                },
              },
            ],
          },
        ],
        [
          'w134700794',
          'R',
          {
            edge: 1,
            stretch: [0, -4.1],
            door: -2.8,
            bay: stone(white),
            add: [
              {
                at: [3.8, 7.9, 0.25, 10],
                wing: {
                  eaves: 7,
                  ridge: 9.1,
                  roof: 'hip',
                  paint: '#5c7a63',
                  walls: { front: { door: 0.7, upper: [[0.55, 0.95, 1]] } },
                },
              },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
