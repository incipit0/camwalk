import type { Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Vinery Road from Mill Road to St Philip's Road, west side, with 318 to 334
// Mill Road.
//
// Measured: eaves, ridges, hipped ends, box dormers, chimneys and most rear
// parts, from the Environment Agency 1 m height survey (2022 composite).
//
// Seen in photographs at https://www.geograph.org.uk/photo/<number>:
//   1 to 37     6923023 (October 2020), 4805802 (November 2015)
//   318 to 334  6927544, 6923022 (October 2020), 6938867 (August 2021)
//
// Estimated: doors and brick tones of 29 to 37, most of 320 to 332, and garden
// fronts out of those views.

const red = 'brick:#8f5644'
const white = 'render:#e6e2d6'
const pale = 'gault:#dacaa4'
const brown = 'gault:#8d7a62'
const soot = 'gault:#9c8f74'
// Two-storey outriggers in pairs, high at the party wall.
const outrigger: Wing = [5.3, 6.6, 'shed']
const behind = (left: number, right: number, wing: Wing = outrigger) => ({
  add: [{ at: [left, right, 8.4, 11.6] as [number, number, number, number], wing }],
})

export default {
  homes: [
    // 29 to 37. The row runs on to St Philip's Road under the same roof.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.5,
      wall: 'gault:#a3927a',
      dentil: 'gault:#a3927a',
      stackWall: soot,
      lintel: white,
      rear: outrigger,
      homes: [
        [
          'w1507376493',
          'R',
          {
            edge: 4,
            wall: 'gault:#7b6153',
            dentil: 'gault:#7b6153',
            rear: [
              [4.2, [5, 5.8, 'shed']],
              [16, 2.7],
            ],
          },
        ],
        ['w1507376492', 'R', { edge: 2 }],
        ['w1507376491', 'L', { edge: 0 }],
        ['w1507376496', 'R', { edge: 2, loft: ['box'] }],
        ['w1507376490', 'L', { edge: 0 }],
      ],
    },
    // 15 to 25, from the south.
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 6,
      ridge: 8.3,
      depth: 7.5,
      dentil: brown,
      stackWall: soot,
      lintel: white,
      rear: [5.2, 6.4, 'shed'],
      homes: [
        [
          'w134015951',
          'LRLRLR',
          {
            each: {
              0: { wall: brown, sides: 'gault:#a08a63' },
              1: { wall: brown },
              2: { wall: pale },
              3: { wall: pale },
              4: { wall: 'gault:#b9a67f', loft: ['box'], stackWall: red },
              5: { wall: 'gault:#b9a67f', stackWall: red },
            },
          },
        ],
      ],
    },
    // 9 to 13 and 1 to 7, both from the south.
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 6,
      ridge: 8.3,
      depth: 7.5,
      quoins: red,
      lintel: red,
      dentil: red,
      band: red,
      bandAt: [3.56, 4.86],
      stackWall: soot,
      rear: [5.2, 6.5, 'shed'],
      homes: [
        [
          'w134015972',
          'RLR',
          {
            each: {
              0: { wall: 'gault:#786d5b' },
              1: { wall: 'gault:#867964', rear: [5.7, 6.9, 'shed'] },
              2: { wall: pale, loft: ['box'] },
            },
          },
        ],
        [
          'w134015965',
          'RLRL',
          {
            each: {
              0: { wall: pale, loft: ['box'] },
              1: { wall: 'gault:#81755f', frame: '#9fb0bd', bay: { paint: '#dcdcdc' }, bins: true },
              2: { wall: pale, frame: '#e0d8c6', loft: ['light'], bins: true },
              3: { wall: pale, loft: ['box'], stack: 'none' },
            },
          },
        ],
      ],
    },
    // 334 to 318 Mill Road, from Madras Road to Suez Road.
    {
      type: 'gaultBay',
      road: 'w143755556',
      edge: 1,
      eaves: 6,
      ridge: 8.3,
      depth: 8.4,
      lintel: white,
      porch: 'round',
      homes: [
        [
          'w132815649',
          'RLRLRLRLR',
          {
            each: {
              0: { wall: 'gault:#c8b681', gutter: '#e8e7e2', walls: { left: {} }, ...behind(1.7, 5.09) },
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
                ...behind(1.6, 5.09, [5.2, 6.1, 'gable']),
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
