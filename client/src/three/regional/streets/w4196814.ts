import type { HomeOptions, Wing, WingRoof } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Madras Road, Romsey Town. Small terraces and pairs of 1888 to 1912 straight
// off the pavement, with later houses in the gaps.
//
// Eaves, ridges, stacks, box dormers and every wing behind the houses are
// measured on the Environment Agency 1 m height survey flown on 11 December
// 2019. Seen in photographs:
// - Nos 2 to 8 and the edge of 10: https://www.geograph.org.uk/photo/5503574 (2017)
// - both ends from Mill Road: https://www.geograph.org.uk/photo/6923022 (2020)
// - Nos 16, 18, 30 and 32, and drawings of 1 to 8, 14 to 19, 21 to 29, 31, 33
//   and 35: John McGill, Madras Road, Mill Road History Society, 2020,
//   https://capturingcambridge.org/wp-content/uploads/2020/09/Madras-Road_1st_edition.pdf
// The same history describes the bands, quoins, dormers and later houses. The one
// end wall in the 2020 photograph has no bands, and the others follow it. It groups
// 24, 26 and 28 by their quoin stones. Its figure 41 shows those between 28 and 30.
// Estimates: the stones between 22 and 24, the finishes of 7, 9, 13, 22, 27 and
// 34 to 40, the doors of 5, 7, 10, 12, 22, 27, 34, 36, 38 and 40, and most door
// colours.
const wing = (
  left: number,
  right: number,
  front: number,
  back: number,
  eaves: number,
  ridge = eaves,
  roof: WingRoof = 'shed'
): NonNullable<HomeOptions['add']>[number] => ({
  at: [left, right, front, back],
  wing: (ridge > eaves ? [eaves, ridge, roof] : eaves) satisfies Wing,
})

const band = 'brick:#97573f'
const redHead = 'brick:#a05a40'
const stone = 'render:#eceae3'
const yellow = 'gault:#c4b082'
const grey = 'gault:#a59b80'
const white = 'render:#e9e8e3'
// Single windows over the bay or window and over the door.
const two: HomeOptions['upperWindows'] = [
  [0.22, 0.78, 1],
  [0.69, 0.86, 1],
]
// Wide sash pair with a stone post between.
const pair: HomeOptions['lower'] = [[0.67, 1.35, 2]]
// Slates bedded on the gable in dark mortar, with no boards.
const verge = '#4b4844'

export default {
  homes: [
    // The two houses at the Mill Road end of the west side stand alone.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      edge: 0,
      band,
      bandAt: [2.41, 2.65],
      lintel: stone,
      sill: '#eceae3',
      lower: pair,
      upperWindows: two,
      homes: [
        [
          'w132818243',
          'R',
          {
            eaves: 5.3,
            ridge: 8,
            depth: 8,
            wall: 'render:#e3e2dc',
            sides: white,
            band: 'render:#d8d6cf',
            bandAt: [2.71],
            dentil: 'render:#e3e2dc',
            stackWall: 'gault:#8e7a5e',
            pots: 2,
            walls: { right: { upper: [[0.55, 0.95, 2]] } },
            add: [wing(2.3, 5.4, 8, 12, 3.9, 5.2, 'gable'), wing(2.2, 5.4, 12, 15.5, 2.6)],
          },
        ],
        [
          'w132818246',
          'L',
          {
            eaves: 5.2,
            ridge: 7.5,
            depth: 8.2,
            wall: yellow,
            dentil: yellow,
            stackWall: yellow,
            paint: '#2f5a45',
            pots: 3,
            add: [wing(0.6, 3.5, 8.2, 10.9, 4, 5.2, 'gable'), wing(0.6, 3.5, 10.9, 12.1, 2.1, 2.8, 'lean')],
          },
        ],
      ],
    },
    // Six houses in one outline, from the south. The third and fourth are
    // copies of the 1990s without a stack of their own.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      edge: 0,
      eaves: 5.7,
      ridge: 7.6,
      depth: 7.6,
      band,
      bandAt: [2.41, 2.65, 5.28],
      lintel: stone,
      sill: '#eceae3',
      lower: pair,
      upperWindows: two,
      homes: [
        [
          'w132818241',
          'RLLRRL',
          {
            each: {
              0: {
                wall: 'gault:#b3a684',
                bandAt: [2.71, 3.02, 5.28],
                lintel: redHead,
                sill: '#6b7672',
                stackWall: 'gault:#a3967a',
                pots: 4,
                paint: '#26282a',
                add: [wing(1.4, 4.87, 7.6, 14.6, 4.9, 6)],
              },
              // The way in is at the side.
              1: {
                doorStyle: 'none',
                wall: 'gault:#ae9f7c',
                bandAt: [],
                glazing: 'plain',
                lower: [[0.52, 1.5, 2]],
                upperWindows: [[0.52, 1.5, 2]],
                stack: 'door',
                pots: 4,
                add: [wing(0, 3.7, 7.6, 14.2, 4.9, 5.5)],
              },
              2: {
                wall: yellow,
                stack: 'none',
                add: [wing(1.3, 4.2, 7.6, 11.9, 2.4, 3.4, 'gable')],
              },
              3: {
                wall: yellow,
                stack: 'none',
                add: [wing(0.6, 4.6, 7.6, 13.9, 2.4, 3.4, 'gable')],
              },
              4: {
                wall: grey,
                stackWall: grey,
                paint: '#1f2022',
                pots: 3,
                add: [wing(1.9, 4.87, 7.6, 10.4, 5.2, 6.9), wing(1.2, 4.4, 10.4, 14.1, 2.8)],
              },
              5: {
                wall: grey,
                stackWall: grey,
                paint: '#2a4f9b',
                pots: 3,
                add: [wing(0, 3.8, 7.6, 10.4, 5.3, 6.9), wing(0, 3.6, 10.4, 12, 2.1, 3.2, 'lean')],
              },
            },
          },
        ],
      ],
    },
    // Flats of 1982 over an open parking bay, with their doors off the bay.
    {
      type: 'infill',
      homes: [
        [
          'w132818245',
          'L',
          {
            edge: 0,
            eaves: 5.8,
            ridge: 8,
            ridgeAt: 3.6,
            rearEaves: 7.2,
            depth: 6.7,
            wall: 'brick:#a98a7c',
            cover: 'pantile:#4a4748',
            crest: '#4a4748',
            gutter: '#232425',
            trim: '#e6e5df',
            glazing: 'plain',
            doorStyle: 'none',
            passage: [0.78, 3.5],
            lower: [[0.27, 1.9, 2]],
            upperWindows: [
              [0.27, 1.9, 2],
              [0.75, 2.1, 2],
            ],
            loft: ['light'],
            garden: 'paved',
            add: [wing(0, 4.75, 6.7, 9.4, 3)],
          },
        ],
      ],
    },
    // Seven narrow houses in one outline, from the south, with one window on
    // each floor. The first is painted, the next two are photographed and the
    // three after those have attic dormers.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      edge: 0,
      eaves: 5.6,
      ridge: 7.8,
      depth: 8.4,
      wall: 'gault:#b8a47e',
      stackWall: 'gault:#ab9a76',
      band,
      bandAt: [2.66, 2.85, 5.18],
      lintel: redHead,
      lower: [[0.6, 1.06, 1]],
      upperWindows: [[0.5, 1, 1]],
      pots: 4,
      homes: [
        [
          'w132818249',
          'LRLRRLR',
          {
            each: {
              0: {
                wall: white,
                bandAt: [],
                lintel: white,
                sides: 'gault:#b8a47e',
                cover: 'concrete:#7d756b',
                add: [wing(0.1, 2.6, 8.4, 10.9, 4.7, 5.8)],
              },
              1: {
                camber: true,
                paint: '#9aa899',
                sill: '#a3aaa2',
                loft: ['light', 'box'],
                add: [wing(1, 3.73, 8.4, 10.7, 4.6, 6.3), wing(1, 3.73, 10.7, 14.1, 2.9)],
              },
              2: {
                camber: true,
                paint: '#ab1830',
                loft: ['light'],
                add: [wing(0, 2.7, 8.4, 11.2, 4.7, 6.3), wing(0, 3.1, 11.2, 14.5, 2.7)],
              },
              3: {
                loft: ['dormer'],
                stack: 'far',
                quoins: 'render:#b39f84',
                quoinsAt: 'left',
                add: [wing(0.5, 3.6, 8.4, 10.4, 4.7, 5.6), wing(1.2, 3.6, 10.4, 14, 2.6)],
              },
              4: { loft: ['dormer'], add: [wing(1.4, 3.73, 8.4, 14, 2.7)] },
              5: {
                loft: ['dormer'],
                quoins: 'render:#b39f84',
                quoinsAt: 'right',
                add: [wing(0, 1.8, 8.4, 14, 2.6)],
              },
              6: { bandAt: [], add: [wing(0, 2, 8.4, 11, 4.5, 5.5)] },
            },
          },
        ],
      ],
    },
    // Low rendered cottage, end-on behind a front roof 6 m deep.
    {
      type: 'cottage',
      homes: [
        [
          'w132818248',
          'R',
          {
            edge: 0,
            eaves: 4.8,
            ridge: 6.9,
            depth: 5.8,
            rear: [4.2, 6, 'gable'],
            lower: [[0.62, 1.15, 2]],
            upperWindows: [[0.55, 1, 2]],
            garden: 'paved',
            stackWall: 'gault:#ab9a76',
          },
        ],
      ],
    },
    // Late 1990s pair after the old houses: bays, sashes and front dormers.
    {
      type: 'infill',
      edge: 0,
      eaves: 5.6,
      ridge: 8.2,
      depth: 9.5,
      wall: 'gault:#c2aa7c',
      cover: 'slate:#66686c',
      glazing: 'sash',
      tall: [1.5, 1.35],
      sill: '#dcd6c4',
      lintel: 'brick:#97573f',
      bay: { shape: 'canted', storeys: 1, wide: 2.1, out: 0.6, top: 'hip', lights: 2 },
      upperWindows: two,
      doorStyle: 'panel',
      loft: ['dormer'],
      garden: 'fence',
      drive: 'none',
      footway: 4.75,
      homes: [
        ['w430040860', 'R'],
        ['w132818244', 'L'],
      ],
    },

    // East side, from Mill Road. Pair of 1893.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      edge: 2,
      eaves: 5.2,
      ridge: 8,
      depth: 7.4,
      wall: 'gault:#9c8e6b',
      sides: 'gault:#ab9b73',
      stackWall: 'gault:#8d8062',
      band,
      bandAt: [2.71, 3.0, 4.78],
      lintel: stone,
      sill: '#eceae3',
      pipe: '#7f2f2a',
      lower: [[0.67, 1.25, 2]],
      upperWindows: two,
      homes: [
        [
          'w132817707',
          'R',
          {
            walls: { left: { upper: [[0.12, 0.85, 2]] } },
            add: [wing(1.2, 4.3, 7.4, 11.6, 4.3, 5.2), wing(1, 4.3, 11.6, 14.4, 3)],
          },
        ],
        ['w430376432', 'L', { loft: ['box'], add: [wing(0, 3.2, 7.4, 12.9, 4.4, 5.2)] }],
      ],
    },
    // House of 1902 on its own in red-brown brick, with paired windows above too.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      homes: [
        [
          'w132817712',
          'L',
          {
            edge: 2,
            eaves: 5.2,
            ridge: 7.5,
            depth: 7.6,
            wall: 'brick:#84705f',
            sides: 'gault:#8d7f62',
            dentil: 'brick:#84705f',
            band,
            bandAt: [2.71, 3.0, 4.86],
            lintel: stone,
            sill: '#eceae3',
            lower: [[0.64, 1.55, 2]],
            upperWindows: [[0.56, 1.45, 2]],
            stackWall: 'gault:#9c8e6b',
            add: [wing(0.6, 3.7, 7.8, 11.9, 4.4, 5.5, 'gable')],
          },
        ],
      ],
    },
    // Two houses of about 1972. The one on the right kept its garage and has a
    // glazed porch with a dark roof and a brown door.
    {
      type: 'lowSemi',
      homes: [
        [
          'w132817708',
          'LR',
          {
            edge: 2,
            eaves: 5.4,
            ridge: 7.3,
            depth: 9.4,
            wall: 'gault:#b7a07c',
            cover: 'concrete:#5f5752',
            gutter: '#3a3b3b',
            trim: verge,
            garden: 'paved',
            porch: 'none',
            each: {
              0: { lower: [[0.62, 2.2, 3]], add: [wing(0, 2.4, 9.4, 13, 2.8)] },
              1: {
                paint: '#5a3427',
                porch: 'glazed',
                lower: [[0.64, 2.25]],
                add: [wing(1.3, 4.6, 9.4, 13.1, 2.7)],
              },
            },
          },
        ],
      ],
    },
    // Six houses in one outline, from the north. The first is painted white,
    // gable and all. Drawings of 1898 to 1904 show the wide windows, and a door
    // to a passage beside the fourth house.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      edge: 2,
      eaves: 5.5,
      ridge: 7.8,
      depth: 7.7,
      wall: 'gault:#ab9d7a',
      stackWall: 'gault:#968a6b',
      lintel: 'gault:#cdb98c',
      lower: [[0.6, 1.75, 3]],
      upperWindows: two,
      homes: [
        [
          'w132817704',
          'RLRLRL',
          {
            each: {
              0: {
                wall: white,
                sides: white,
                dentil: white,
                lintel: white,
                sill: '#e9e8e3',
                lower: [[0.67, 0.95, 1]],
                stack: 'none',
                add: [wing(1.9, 5, 7.7, 16, 4.7, 5.3)],
              },
              1: {
                lintel: stone,
                lower: [[0.67, 0.95, 1]],
                add: [wing(0, 2.8, 7.7, 11, 4.6, 5.6), wing(0, 2.7, 11, 14.1, 3)],
              },
              2: { add: [wing(1.8, 5.28, 7.7, 12.1, 4.7, 6.1)] },
              3: {
                lower: [
                  [0.51, 1.75, 3],
                  [0.9, 0.86],
                ],
                add: [wing(0, 2.9, 7.7, 12, 4.8, 6.1)],
              },
              4: { add: [wing(1.9, 5.28, 7.7, 12.2, 4.6, 6.1)] },
              5: {
                eaves: 5.6,
                ridge: 8.05,
                band,
                bandAt: [2.71, 5.18],
                lintel: redHead,
                lower: pair,
                add: [wing(0, 2.9, 7.7, 11.2, 4.9, 6.1), wing(0, 2.8, 11.2, 12.3, 2.4, 3.2, 'lean')],
              },
            },
          },
        ],
      ],
    },
    // Pair of 1901, then a low house of about 1969 in the same outline. That one
    // really stands 0.7 m back below a slight boarded overhang.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      homes: [
        [
          'w132817705',
          'RLR',
          {
            edge: 2,
            at: [4.5, 9],
            eaves: 5.5,
            ridge: 7.8,
            depth: 7.8,
            wall: 'gault:#ab9d7a',
            stackWall: 'gault:#968a6b',
            band,
            bandAt: [2.71, 5.08],
            lintel: stone,
            lower: pair,
            upperWindows: [[0.64, 0.9, 1]],
            each: {
              0: { loft: ['box'], add: [wing(1.4, 4.5, 7.8, 12, 4.5, 6.6)] },
              1: { loft: ['box'], add: [wing(0, 2.5, 7.8, 11.9, 4.7, 6.6)] },
              2: {
                eaves: 4.9,
                ridge: 6.6,
                wall: 'gault:#bba47e',
                upper: 'board:#76604b',
                split: 2.55,
                sides: 'gault:#bba47e',
                bandAt: [],
                lintel: 'gault:#bba47e',
                sill: '#efeee9',
                frame: '#f0efea',
                glazing: 'plain',
                cover: 'concrete:#5f5752',
                doorStyle: 'half',
                stack: 'none',
                heads: [2.16, 4.55],
                tall: [1.3, 1.25],
                lower: [[0.62, 1.9, 3]],
                upperWindows: [[0.5, 3.6, 4]],
                add: [wing(0.3, 4.9, 7.8, 14, 2.8)],
              },
            },
          },
        ],
      ],
    },
    // Pair of 1907 with slated bays and the doors together. The low wall in front
    // is left out, because the drawn footway already reaches the houses.
    {
      type: 'gaultBay',
      doorLintel: true,
      trim: verge,
      edge: 2,
      eaves: 5.2,
      ridge: 7.7,
      depth: 8.3,
      wall: 'gault:#b3a47d',
      lintel: stone,
      sill: '#eceae3',
      bay: { wide: 2.1, out: 0.5, lights: 2 },
      upperWindows: [
        [0.25, 0.74, 1],
        [0.7, 0.86, 1],
      ],
      garden: 'paved',
      homes: [
        ['w132817709', 'R', { add: [wing(1.1, 4, 8.3, 12.2, 5, 6.1), wing(0.8, 4, 12.2, 14.3, 2.5)] }],
        ['w430376450', 'L', { add: [wing(0, 2, 8.3, 12, 4.6, 6), wing(0, 2, 12, 16, 2.6)] }],
      ],
    },
    // Houses of 1896 and 1911 back to back at one stack.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      bandOn: 'front',
      trim: verge,
      edge: 2,
      eaves: 5.2,
      ridge: 8.1,
      depth: 7.4,
      wall: 'gault:#ab9d7a',
      stackWall: 'gault:#968a6b',
      pots: 6,
      lower: pair,
      upperWindows: two,
      loft: ['box'],
      homes: [
        [
          'w132817711',
          'L',
          {
            band: 'brick:#80503f',
            bandAt: [2.71],
            lintel: 'brick:#80503f',
            add: [wing(0, 2.9, 7.4, 11.1, 4.2, 5.4)],
          },
        ],
        [
          'w430376476',
          'R',
          {
            lintel: 'gault:#cdb98c',
            camber: true,
            add: [wing(2.2, 5.2, 7.4, 11, 4.3, 5.5), wing(2.1, 5.1, 11, 14, 2.5)],
          },
        ],
      ],
    },
  ],
  // Photographs show cars along both sides. None are placed here: the drawn
  // carriageway is wider than the real one, so the houses on the east side
  // already stand in the drawn footway and parked cars would close it.
} satisfies StreetStudy
