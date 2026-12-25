import type { Finish, HomeOptions, Wing, WingRoof } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The south side of Mill Road from Hobart Road past Madras Road to Suez Road, and
// the substation beside the mosque garden. Terraces of about 1890 to 1910.
//
// Eaves, ridges, stacks and every wing behind the houses are measured on the
// Environment Agency 1 m height survey flown on 11 December 2019. Seen in
// photographs:
// - Mill Road from the east: https://www.geograph.org.uk/photo/6923009 (2020)
// - the corner of Hobart Road: https://www.geograph.org.uk/photo/4706507 (2015)
//   and https://www.geograph.org.uk/photo/6923016 (2020)
// - the west gable and garden wall on Madras Road: https://www.geograph.org.uk/photo/6923022 (2020)
// The low brick front shared by the two western houses of the long row is
// half hidden there by a car. Its first door is photographed. Its window and
// the second door are an estimate.
//
// 318 to 334, between Madras Road and Suez Road:
// https://www.geograph.org.uk/photo/6927544 (October 2020, 318 from Suez Road)
// https://www.geograph.org.uk/photo/6923022 (October 2020, 334 from Madras Road)
// https://www.geograph.org.uk/photo/6938867 (August 2021, the row from the east)
// Most of 320 to 332 is an estimate.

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

// Garden wall along a side street, from the house to the back lane. It stands
// behind the drawn footway, which is wider than the real one beside the gables.
// It has a coping of its own brick.
const boundary = (
  left: number,
  front: number,
  back: number,
  eaves: number,
  wall: Finish
): NonNullable<HomeOptions['add']>[number] => ({
  at: [left, left + 0.24, front, back],
  wing: { eaves, wall, walls: { front: {}, left: {}, right: {}, rear: {} } },
})

const dark = 'gault:#7a705c'
const gable = 'gault:#ab9d77'
const cream = '#ddd2b8'
const white = '#ecebe5'
const cleaned = 'gault:#c9bb98'
const stoneBay = (paint: `#${string}`): HomeOptions['bay'] => ({
  shape: 'canted',
  storeys: 1,
  wide: 2.2,
  out: 0.65,
  top: 'parapet',
  lights: 2,
  paint,
  base: `render:${paint}`,
  apron: `render:${paint}`,
})
// One sash over the door and one over the bay.
const two: HomeOptions['upperWindows'] = [
  [0.22, 0.8, 1],
  [0.68, 0.92, 1],
]
// Slates bedded on the gable in dark mortar, with no boards.
const verge = '#4b4844'
// Low walls stand along the pavement and between the forecourts.
const low: HomeOptions = { divider: 'wall', gardenWall: 'gault:#a3956d' }

// Two-storey outriggers in pairs, high at the party wall.
const outrigger: Wing = [5.3, 6.6, 'shed']
// The end walls stand on the pavements of the side streets. The low garden walls
// turn back to the house at the same line.
const kerbWall = 0.62
const behind = (left: number, right: number, wing: Wing = outrigger) => ({
  add: [{ at: [left, right, 8.4, 11.6] as [number, number, number, number], wing }],
})

export default {
  homes: [
    // Nine houses in one outline, from Hobart Road. The roof steps down twice
    // and up again to the painted gable on Madras Road.
    {
      type: 'gaultBay',
      doorLintel: true,
      trim: verge,
      edge: 1,
      eaves: 5.7,
      ridge: 8.2,
      depth: 8.65,
      wall: dark,
      stackWall: 'gault:#6e6450',
      lintel: 'render:#ddd6c4',
      sill: '#ddd6c4',
      upperWindows: two,
      bay: stoneBay(cream),
      paving: 'concrete',
      ...low,
      homes: [
        [
          'w132815660',
          'LRLRLRLLR',
          {
            at: [4.9, 10.1, 15.2, 20.4, 25.7, 30.3, 34.9, 40.8],
            each: {
              0: {
                flank: 'wall',
                sides: gable,
                quoins: gable,
                paint: '#e8e7e1',
                walls: { left: { upper: [[0.13, 0.55, 1]] } },
                add: [wing(0.1, 2.9, 8.65, 13.2, 4.9, 6.2), boundary(1, 13.2, 25.2, 2.1, 'gault:#a08f6d')],
              },
              1: {
                wall: cleaned,
                bay: { paint: white, base: 'render:#ecebe5', apron: 'render:#ecebe5' },
                add: [wing(1.8, 5.2, 8.65, 13.2, 4.6, 6.6)],
              },
              2: {
                stackWall: 'gault:#9c8a66',
                stackBand: 'brick:#93583f',
                pots: 6,
                add: [wing(0, 3.5, 8.65, 13.2, 4.6, 6.6)],
              },
              3: {
                wall: cleaned,
                add: [wing(1.7, 5.2, 8.65, 13.2, 4.8, 5.8), wing(2, 5.2, 13.2, 17.5, 2.9)],
              },
              // Red-brick bay under a small slate roof.
              4: {
                eaves: 5.45,
                ridge: 7.65,
                wall: 'gault:#8f7a60',
                lintel: 'brick:#8d4f3d',
                bay: {
                  top: 'hip',
                  paint: '#8d5443',
                  base: 'brick:#8d5443',
                  apron: 'brick:#8d5443',
                },
                add: [wing(0, 3.3, 8.65, 10.6, 4.7, 5.4), wing(0, 3, 10.6, 12.3, 2.1, 3.2, 'lean')],
              },
              // The slate roof of that bay runs on over this white one.
              5: {
                eaves: 5.45,
                ridge: 7.65,
                bay: { top: 'hip', paint: white, base: 'render:#ecebe5', apron: 'render:#ecebe5' },
                add: [wing(1.5, 4.6, 8.65, 11.2, 4.2, 6.1), wing(0.7, 4.6, 11.2, 14.1, 2.7)],
              },
              6: {
                eaves: 5.45,
                ridge: 7.65,
                bay: { paint: white, base: 'render:#ecebe5', apron: 'render:#ecebe5' },
                add: [wing(0, 3.5, 8.65, 11.2, 4.2, 6.1), wing(0, 4.2, 11.2, 16.7, 2.9)],
              },
              7: {
                eaves: 5,
                ridge: 7.1,
                stack: 'door',
                heads: [2.36, 4.62],
                tall: [1.6, 1.2],
                wall: 'gault:#8f7a60',
                bay: false,
                lower: [],
                doorStyle: 'none',
                garden: 'paved',
                add: [
                  {
                    at: [0.15, 5.9, -1.3, 0],
                    wing: {
                      eaves: 2.45,
                      ridge: 3.25,
                      roof: 'lean',
                      wall: 'brick:#7a5c4d',
                      walls: { front: { door: 0.16 } },
                    },
                  },
                  wing(2.9, 5.9, 8.65, 13, 4.5, 6.6),
                ],
              },
              // White paint over a black foot, behind the rest of the low front.
              8: {
                eaves: 5.6,
                ridge: 8.05,
                wall: 'render:#2b2c2d',
                upper: 'render:#e9e8e2',
                split: 1.7,
                bay: false,
                lower: [],
                pots: 3,
                doorStyle: 'none',
                garden: 'paved',
                walls: { right: { lower: [[0.89, 0.55, 1]], upper: [[0.89, 0.55, 1]] } },
                add: [
                  {
                    at: [0, 5.1, -1.3, 0],
                    wing: {
                      eaves: 2.45,
                      ridge: 3.25,
                      roof: 'lean',
                      wall: 'brick:#7a5c4d',
                      walls: { front: { door: 0.87, lower: [[0.4, 1.5, 2]] } },
                    },
                  },
                  wing(0, 4.6, 8.65, 13.1, 4.9, 6.6),
                  boundary(5.26, 8.65, 25.2, 2, 'gault:#94876a'),
                ],
              },
            },
          },
        ],
      ],
    },
    // Corner house in dark stock, with a round white door surround, and its
    // paler other half.
    {
      type: 'gaultBay',
      doorLintel: true,
      trim: verge,
      edge: 1,
      eaves: 5.3,
      ridge: 8.15,
      depth: 8.2,
      stackWall: 'gault:#7f745c',
      lintel: 'render:#eceae3',
      sill: '#eceae3',
      upperWindows: two,
      bay: stoneBay(white),
      paving: 'concrete',
      garden: 'wall',
      ...low,
      homes: [
        [
          'w132820882',
          'R',
          {
            flank: 'wall',
            wall: 'gault:#6f6450',
            porch: 'round',
            keystone: true,
            paint: '#ecebe5',
            doorStyle: 'fan',
            walls: { right: { lower: [[0.86, 0.45, 1]], upper: [[0.86, 0.45, 1]] } },
            add: [
              wing(2.2, 5.1, 8.2, 11, 4.3, 5.4, 'gable'),
              wing(1.8, 5.1, 11, 15.9, 2.6),
              boundary(4.82, 15.9, 21, 2.4, 'brick:#b3917d'),
              boundary(4.82, 21, 27.2, 2.1, 'gault:#8d8067'),
            ],
          },
        ],
        [
          'w430376479',
          'R',
          {
            depth: 8.1,
            wall: 'gault:#a1956f',
            paint: '#a3252c',
            add: [wing(1.4, 5.1, 8.2, 13.3, 4.7, 6, 'gable'), wing(0.3, 5.1, 13.3, 17, 2.8)],
          },
        ],
      ],
    },
    // Taller pair with the doors together in the middle.
    {
      type: 'gaultBay',
      doorLintel: true,
      trim: verge,
      edge: 1,
      eaves: 5.6,
      ridge: 8.55,
      depth: 7.9,
      wall: 'gault:#9c9170',
      dentil: 'gault:#9c9170',
      stackWall: 'gault:#7f745c',
      lintel: 'render:#eceae3',
      sill: '#e2dcc9',
      upperWindows: two,
      paving: 'concrete',
      ...low,
      // Red at the east corner, black at the west one.
      pipes: 'corner',
      loft: ['light'],
      homes: [
        [
          'w132820875',
          'L',
          {
            bay: { ...stoneBay('#d9d0b9'), roundels: true },
            loft: ['light', 'box'],
            garden: 'wall',
            add: [wing(0, 3.5, 7.9, 13.1, 5.3, 7.2), wing(0.7, 3.5, 13.1, 15.7, 2.3, 3.4, 'lean')],
          },
        ],
        [
          'w430376482',
          'R',
          {
            bay: { ...stoneBay(white), roundels: true },
            pipe: '#7f2f2a',
            garden: 'rail',
            add: [wing(1.9, 4.7, 7.9, 12.9, 5.4, 7.2)],
          },
        ],
      ],
    },
    // 334 to 318 Mill Road, from Madras Road to Suez Road.
    {
      type: 'gaultBay',
      edge: 1,
      eaves: 6,
      ridge: 8.3,
      depth: 8.4,
      lintel: 'render:#e6e2d6',
      porch: 'round',
      bay: { pier: 0.18 },
      divider: 'wall',
      homes: [
        [
          'w132815649',
          'RLRLRLRLR',
          {
            each: {
              0: {
                wall: 'gault:#c8b681',
                gutter: '#e8e7e2',
                walls: { left: {} },
                garden: 'open',
                fences: [
                  ['wall', [0.02, -3.42], [3.64, -3.31], kerbWall],
                  ['wall', [0.13, -3.31], [0.13, -0.02], kerbWall],
                ],
                ...behind(1.7, 5.09),
              },
              1: { wall: 'render:#e4ddc8', ...behind(0, 3.4) },
              2: { wall: 'render:#ddd3b8', ...behind(1.7, 5.09) },
              3: { ...behind(0, 3.4) },
              4: { ...behind(1.7, 5.09) },
              5: { ...behind(0, 3.4) },
              6: { ...behind(1.7, 5.09) },
              7: { ...behind(0, 3.4) },
              8: {
                wall: 'gault:#847458',
                sides: 'gault:#ab9b77',
                paint: '#e9e8e2',
                trim: '#45433f',
                walls: { right: { lower: [[0.86, 0.5, 1]], upper: [[0.86, 0.5, 1]] } },
                garden: 'open',
                fences: [
                  ['wall', [0.05, -2.81], [3.64, -2.8], kerbWall],
                  ['wall', [0.15, -2.68], [0.15, -1.05], kerbWall],
                  ['wall', [4.66, -2.8], [5.07, -2.8], kerbWall],
                  ['wall', [4.96, -2.7], [4.96, -0.02], kerbWall],
                ],
                ...behind(1.6, 5.09, [5.2, 6.1, 'gable']),
              },
            },
          },
        ],
      ],
    },
    // Substation of the mosque, a flat brick box on Mill Road.
    {
      type: 'garage',
      edge: 3,
      eaves: 2.7,
      ridge: 2.7,
      overhang: 0.04,
      wall: 'gault:#cbb78e',
      trim: '#b9a680',
      gutter: '#b9a680',
      paint: '#232628',
      homes: [['w753550217', 'C']],
    },
  ],
} satisfies StreetStudy
