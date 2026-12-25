import type { Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Vinery Road from Mill Road to St Philip's Road, with 318 to 334 Mill Road
// and the court of new houses north of the mosque garden.
//
// Measured: eaves, ridges, hipped ends, box dormers, chimneys and most rear
// parts, from the Environment Agency 1 m height survey (2022 composite). That
// flight is older than 18, 20 and the court. Their heights are read from
// photographs, to about half a metre.
//
// Seen in photographs at https://www.geograph.org.uk/photo/<number>:
//   1 to 37     6923023 (October 2020), 4805802 (November 2015)
//   318 to 334  6927544, 6923022 (October 2020), 6938867 (August 2021)
//   2 and 4     6944679 (August 2021)
//   14 and 16   6972880 (September 2021), 6559907 (August 2020)
//   18, 20      6793201, 6972880 (2021), 7086714 (February 2022)
//
// Estimated: doors and brick tones of 29 to 37, everything but the massing of
// 6 to 12, most of 320 to 332, the garage beside 12, the sides of the court
// houses away from the road, and garden fronts out of those views.

const red = 'brick:#8f5644'
const white = 'render:#e6e2d6'
const pale = 'gault:#dacaa4'
const brown = 'gault:#8d7a62'
const buff = 'gault:#b5a27e'
const soot = 'gault:#9c8f74'
const grey = '#a3a49d'
// Two-storey outriggers in pairs, high at the party wall.
const outrigger: Wing = [5.3, 6.6, 'shed']
const behind = (left: number, right: number, wing: Wing = outrigger) => ({
  add: [{ at: [left, right, 8.4, 11.6] as [number, number, number, number], wing }],
})
// No windows of its own.
const blank = { front: {}, left: {}, right: {}, rear: {} }
const cladding = {
  eaves: 8.7,
  wall: 'board:#5a5e62',
  walls: blank,
} as const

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
    // 16 to 6, pair by pair.
    {
      type: 'quoinedSemi',
      edge: 4,
      eaves: 5.6,
      ridge: 8.3,
      depth: 7.6,
      cover: 'pantile:#a5573e',
      crest: '#93452f',
      gutter: '#242628',
      trim: '#2b2c2d',
      bay: { base: 'brick:#8d5546' },
      upperWindows: [
        [0.18, 1, 2],
        [0.64, 1.85, 3],
      ],
      homes: [
        [
          'w430553237',
          'L',
          {
            porch: 'none',
            stack: 'none',
            paint: '#7b3a2c',
            garden: 'open',
            drive: 'front',
            paving: 'block',
            bins: true,
            add: [{ at: [-2.8, 0, 0.5, 6], wing: { eaves: 2.6, garage: true, wall: 'brick:#93543f' } }],
          },
        ],
        ['w134015969', 'R', { porch: 'none', stack: 'none', garden: 'fence', drive: 'none' }],
        [
          'w430553192',
          'L',
          {
            paint: '#dcdad2',
            garden: 'hedge',
            drive: 'side',
            rear: [2.7, 3.5],
            upperWindows: [
              [0.12, 1, 2],
              [0.4, 1.2, 2],
              [0.78, 1.85, 3],
            ],
            add: [{ at: [-2.3, 0, 0.7, 5.1], wing: { eaves: 2.4, garage: true } }],
          },
        ],
        ['w134015956', 'R', { garden: 'hedge', drive: 'front' }],
        [
          'w430553441',
          'L',
          {
            edge: 6,
            ridge: 8.5,
            garden: 'wall',
            drive: 'side',
            main: [-0.2, 7],
            rear: [2.8, 3.5],
            loft: ['box'],
            side: {
              eaves: 5.2,
              ridge: 6.6,
              roof: 'hip',
              walls: { front: { lower: [[0.5, 1.95, 0]], upper: [[0.5, 1, 2]] } },
            },
          },
        ],
        [
          'w134015963',
          'R',
          {
            edge: 2,
            ridge: 8.5,
            roof: 'gable',
            garden: 'hedge',
            drive: 'front',
            loft: ['box'],
            add: [
              {
                at: [6.28, 8.7, 3, 7.9],
                wing: {
                  eaves: 5.2,
                  ridge: 6.6,
                  roof: 'hip',
                  walls: { front: { lower: [[0.5, 1.2, 2]], upper: [[0.5, 1, 2]] } },
                },
              },
            ],
          },
        ],
      ],
    },
    // 4 and 2, on the edge of the pavement.
    {
      type: 'cottage',
      eaves: 6.1,
      ridge: 8,
      depth: 7.3,
      wall: 'gault:#8f765c',
      sides: 'gault:#a68b61',
      quoins: red,
      lintel: red,
      glazing: 'sash',
      garden: 'none',
      stackWall: 'gault:#a68b61',
      pots: 4,
      homes: [
        ['w430553370', 'R', { edge: 2, add: [{ at: [1.7, 5.12, 7.3, 10.9], wing: [5.2, 6.3, 'shed'] }] }],
        ['w134016455', 'L', { edge: 3, pots: 3, add: [{ at: [0, 3.4, 7.3, 10.9], wing: [5.2, 6.3, 'shed'] }] }],
      ],
    },
    // 20 and 18, built in 2021.
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 5.6,
      ridge: 9.6,
      depth: 8,
      overhang: 0.02,
      cover: 'slate:#5d6269',
      crest: '#a4523c',
      wall: buff,
      stackWall: buff,
      pots: 1,
      frame: grey,
      paint: '#92958f',
      trim: '#2b2d2f',
      sill: '#d8cbb0',
      lintel: 'render:#d8cbb0',
      door: 2.25,
      lower: [[0.12, 0.42, 1]],
      upperWindows: [
        [0.35, 0.85, 1],
        [0.76, 1.95, 2],
      ],
      bay: { wide: 2.7, out: 0.7, top: 'parapet', paint: '#cdbd9c', base: buff },
      garden: 'rail',
      paving: 'flags',
      bins: false,
      homes: [
        ['w968252349', 'R', { add: [{ at: [1.6, 5.1, 4.6, 7.5], wing: cladding }] }],
        [
          'w968252348',
          'L',
          {
            walls: { right: {} },
            drive: 'side',
            add: [
              { at: [1.6, 5.1, 4.6, 7.5], wing: cladding },
              // Old garden wall towards 16.
              { at: [8.92, 9.14, -6.9, 0.88], wing: { eaves: 1.1, wall: 'gault:#8d7d66', walls: blank } },
            ],
          },
        ],
      ],
    },
    // The court behind them.
    {
      type: 'gaultBay',
      road: 'w1512541786',
      bay: false,
      eaves: 5.2,
      ridge: 8.4,
      cover: 'slate:#5d6269',
      wall: buff,
      stackWall: buff,
      pots: 1,
      frame: grey,
      paint: '#92958f',
      trim: '#2b2d2f',
      sill: '#d8cbb0',
      lintel: 'render:#d8cbb0',
      lower: [[0.68, 1.7, 2]],
      garden: 'open',
      paving: 'block',
      homes: [
        ['w968252342', 'L', { edge: 2 }],
        ['w968252344', 'L', { edge: 2 }],
        ['w988132340', 'R', { edge: 3, stack: 'none' }],
      ],
    },
    {
      type: 'garage',
      road: 'w1512541786',
      edge: 2,
      eaves: 2.5,
      ridge: 4,
      cover: 'slate:#5d6269',
      wall: buff,
      trim: '#2b2d2f',
      gutter: '#2b2d2f',
      paint: grey,
      homes: [
        ['w988410330', 'C'],
        // The strip against 24 is a part of its own under the same roof.
        ['w988132339', 'C', { main: [0, 2.6], side: [2.5, 4, 'gable'] }],
      ],
    },
    // Substation of the mosque, a flat brick box on Mill Road.
    {
      type: 'garage',
      road: 'w143755556',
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
