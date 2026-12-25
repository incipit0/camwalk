import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Vinery Road from Romsey Road to Mill Road, with the courts and garages behind it.
//
// Eaves, ridges, hipped ends, rear wings, box dormers and stacks come from the
// Environment Agency 1 m height survey (2022 composite). Its flight here dates
// from 2019 or 2020. The new houses at 18 to 34 and the court behind them are
// missing, so their heights are read from photographs, to about half a metre.
//
// Seen in photographs at https://www.geograph.org.uk/photo/<number>:
//   62 to 69    8037795 (May 2025)
//   51 to 65    7278213 (September 2022)
//   70 and 72   4828398 (February 2016)
//   1 to 37     6923023 (October 2020), 4805802 (November 2015)
//   2 and 4     6944679 (August 2021)
//   14 and 16   6972880 (September 2021), 6559907 (August 2020)
//   18 to 34    6793201, 6972880 (2021), 7086714 (February 2022)
// and 61 to 65 at https://capturingcambridge.org/romsey/vinery-road/63-vinery-road/
// (undated).
//
// Estimated: 28, the doors and brick tones of 29 to 47, everything but the
// massing of 6 to 12, the garage beside 12, 1A Seymour Street, the sides of the
// court houses away from the road, the sheds, and gardens out of those views.

const plaster = 'render:#eceae3',
  cream = 'render:#dfd6c0',
  white = 'render:#e6e2d6'
const red = 'brick:#8f5644'
// Old gault brick, darker on the shaded fronts of 55 to 65.
const sooty = 'gault:#8d7f69',
  stock = 'gault:#a89d80',
  soft = 'gault:#a3927a',
  soot = 'gault:#9c8f74',
  brown = 'gault:#8d7a62',
  pale = 'gault:#dacaa4'
const slates = 'slate:#606267'
// One scheme built in 2021: 18 to 34 and the plainer houses in the court behind.
const buff = 'gault:#b5a27e'
const grey = '#a3a49d'
const scheme = {
  edge: 2,
  overhang: 0.02,
  cover: 'slate:#5d6269',
  wall: buff,
  stackWall: buff,
  pots: 1,
  frame: grey,
  paint: '#92958f',
  trim: '#2b2d2f',
  sill: '#d8cbb0',
  lintel: 'render:#d8cbb0',
} satisfies HomeChange
const terrace = {
  ...scheme,
  crest: '#a4523c',
  garden: 'rail',
  divider: 'rail',
  paving: 'flags',
} satisfies HomeChange
const court = {
  ...scheme,
  eaves: 5.2,
  ridge: 8.4,
  bay: false,
  lower: [[0.68, 1.7, 2]],
  garden: 'open',
  paving: 'block',
} satisfies HomeChange

// Two-storey outriggers in pairs, high at the party wall.
const outrigger: Wing = [5.3, 6.6, 'shed']
// Upper part of a loft room, above the brick wing it stands on.
const loft: Wing = {
  eaves: 7.9,
  wall: 'tile:#5f463b',
  walls: { rear: {}, left: {}, right: {} },
}
// No windows of its own.
const blank = { front: {}, left: {}, right: {}, rear: {} }
const cladding: Wing = { eaves: 8.7, wall: 'board:#5a5e62', walls: blank }
// Fence panel of dark grey boards.
const panel = (tone: `#${string}`): Wing => ({
  eaves: 1.9,
  wall: `board:${tone}`,
  cover: 'felt:#4a4c51',
  walls: { front: {}, rear: {} },
})

export default {
  // Cars fill most of the west kerb in photograph 6923023 and stand here and
  // there on the east side. Their places are illustrative, clear of the drives
  // and of the double yellow lines towards Mill Road.
  parking: [
    [0, 193.4, 1.92, 0],
    [0, 187.5, 1.9, 6],
    [0, 181.7, 1.91, 5],
    [0, 175.9, 1.9, 4],
    [0, 168, -1.91, 3],
    [0, 155.8, 1.91, 2],
    [0, 149.9, 1.9, 1],
    [0, 143.7, 1.92, 7],
    [0, 132.6, -1.9, 0],
    [0, 123.2, 1.91, 6],
    [0, 117.4, 1.9, 4],
    [0, 109, -1.92, 4],
    [0, 101, 1.9, 2],
    [0, 95, 1.91, 3],
    [0, 88.6, 1.9, 5],
  ],
  homes: [
    // West side from the north. 67 and 69. Low roof and pinkish brick over a painted ground floor. The
    // photograph shows the door of 67 at its south end.
    {
      type: 'lowSemi',
      eaves: 5.4,
      ridge: 7.1,
      depth: 9,
      wall: 'render:#e6e3bd',
      upper: 'gault:#a99585',
      sides: 'gault:#a99585',
      split: 2.5,
      cover: 'concrete:#4f4641',
      overhang: 0.4,
      rear: 2.7,
      garden: 'wall',
      drive: 'front',
      homes: [
        [
          'w134016450',
          'L',
          { edge: 2, paint: '#e4e1bb', side: { eaves: 2.5, walls: { front: { door: 0.5 } } } },
        ],
        ['w430376565', 'R', { edge: 0 }],
      ],
    },
    // 55 to 65. Doors in pairs, a stack over each party wall between the bays.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.45,
      wall: sooty,
      stackWall: sooty,
      dentil: sooty,
      cover: slates,
      pots: 4,
      bay: { top: 'parapet', lights: 2, base: plaster, paint: '#eceae3' },
      rear: [5.2, 6.6, 'shed'],
      divider: 'wall',
      homes: [
        [
          'w1504752004',
          'L',
          { edge: 0, paint: '#4f8296', loft: ['light', 'box'], bins: true, walls: { right: {} } },
        ],
        ['w1504752005', 'R', { edge: 2, paint: '#26384d', loft: ['light'], bins: true }],
        [
          'w1504752006',
          'L',
          {
            edge: 0,
            loft: ['light'],
            bay: { base: cream, paint: '#dfd6c0' },
            lintel: cream,
            sill: '#dfd6c0',
          },
        ],
        ['w1504752007', 'R', { edge: 2 }],
        ['w1504752008', 'L', { edge: 0, bay: { base: cream, paint: '#dfd6c0' }, lintel: cream }],
        [
          'w1504752009',
          'R',
          {
            edge: 4,
            wall: stock,
            dentil: stock,
            rear: [
              [1.9, [5.2, 6.6, 'shed']],
              [9, 3.4],
            ],
          },
        ],
      ],
    },
    // 51 and 53. Two single sashes upstairs. Both lofts run on over the rear
    // wings in a hung box at the level of the ridge.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.6,
      wall: stock,
      stackWall: stock,
      dentil: stock,
      cover: slates,
      pots: 4,
      bay: { top: 'parapet', lights: 2, base: cream, paint: '#d9ceb6' },
      upperWindows: [
        [0.22, 0.76, 1],
        [0.7, 0.76, 1],
      ],
      loft: ['light', 'box'],
      divider: 'wall',
      homes: [
        [
          'w1507376474',
          'L',
          {
            edge: 0,
            rear: 2.9,
            add: [
              {
                at: [0, 2.7, 7.6, 11.3],
                wing: { eaves: 5.3, walls: { rear: { lower: [[0.5, 1.5, 2]], upper: [[0.5, 1.1, 2]] } } },
              },
              { at: [0.08, 2.6, 7.6, 11.2], wing: loft },
            ],
            bay: { base: plaster, paint: '#eceae3' },
          },
        ],
        [
          'w134016449',
          'R',
          {
            edge: 2,
            rear: [
              [3.7, 5.3],
              [9, 2.7],
            ],
            add: [{ at: [1.1, 5.34, 7.6, 11.2], wing: loft }],
            walls: { left: {} },
          },
        ],
      ],
    },
    // Garages south of 51 behind a tall grey fence, which the map lacks.
    {
      type: 'garage',
      edge: 0,
      cover: 'concrete:#45413f',
      homes: [
        [
          'w1504731644',
          'C',
          {
            eaves: 2.9,
            ridge: 3.9,
            trim: '#4a4c51',
            gutter: '#4a4c51',
            add: [
              { at: [-8.5, -6.67, -5.21, -5.13], wing: panel('#5c6067') },
              { at: [-6.67, -4.84, -5.25, -5.17], wing: panel('#575b61') },
              { at: [-4.84, -3.01, -5.21, -5.13], wing: panel('#60646b') },
              { at: [-3.01, -1.18, -5.25, -5.17], wing: panel('#60646b') },
              { at: [-1.18, 0.65, -5.21, -5.13], wing: panel('#595d64') },
              { at: [0.65, 2.48, -5.25, -5.17], wing: panel('#5c6067') },
              { at: [2.48, 4.31, -5.21, -5.13], wing: panel('#5c6067') },
              { at: [4.31, 6.14, -5.25, -5.17], wing: panel('#575b61') },
              { at: [6.14, 7.97, -5.21, -5.13], wing: panel('#60646b') },
              { at: [7.97, 8.95, -5.25, -5.17], wing: panel('#60646b') },
            ],
          },
        ],
        ['w1504731645', 'C', { eaves: 4.5, ridge: 6, floors: 2, upperWindows: [[0.5, 1.1, 2]] }],
      ],
    },
    // 47 to 29, one row of ten under one roof. The photographs from Mill Road
    // show hipped slate bays and pale heads down to 29. They are too small to
    // tell the homes apart further north, which follow the same pattern.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.5,
      wall: soft,
      dentil: soft,
      stackWall: soot,
      lintel: white,
      bay: { pier: 0.18 },
      rear: outrigger,
      divider: 'wall',
      homes: [
        [
          'w926189508',
          'R',
          {
            edge: 2,
            depth: 8,
            rear: [
              [
                5.4,
                {
                  eaves: 5,
                  ridge: 6.1,
                  roof: 'gable',
                  walls: {
                    left: { upper: [[0.5, 0.9, 1]] },
                    right: {
                      lower: [[0.5, 0.9, 1]],
                      upper: [
                        [0.3, 0.9, 1],
                        [0.75, 0.9, 1],
                      ],
                    },
                  },
                },
              ],
              [
                12,
                {
                  eaves: 2.6,
                  ridge: 3.5,
                  roof: 'gable',
                  walls: { left: {}, right: { lower: [[0.2, 0.9, 1]], door: 0.45 } },
                },
              ],
            ],
            walls: { right: { lower: [[0.35, 0.9, 1]], upper: [[0.35, 0.9, 1]] } },
          },
        ],
        ['w1507376488', 'L', { edge: 0, depth: 8, rear: [5.2, 6.3, 'shed'] }],
        ['w1507376494', 'R', { edge: 2, loft: ['box'], rear: [5.2, 6.3, 'shed'] }],
        [
          'w1507376489',
          'L',
          {
            edge: 0,
            loft: ['box'],
            rear: [
              [4.6, [5.2, 6.3, 'shed']],
              [9, 2.9],
            ],
          },
        ],
        ['w1507376495', 'R', { edge: 2, rear: [5.2, 6.3, 'shed'] }],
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
      bay: { pier: 0.18 },
      rear: [5.2, 6.4, 'shed'],
      divider: 'wall',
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
    // 9 to 13 and 1 to 7, both from the south. Each has two single sashes upstairs.
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 6,
      ridge: 8.3,
      depth: 7.5,
      quoins: red,
      lintel: red,
      jambs: red,
      dentil: red,
      band: red,
      bandAt: [3.56, 4.86],
      stackWall: soot,
      upperWindows: [
        [0.22, 0.76, 1],
        [0.7, 0.76, 1],
      ],
      bay: { pier: 0.18 },
      rear: [5.2, 6.5, 'shed'],
      divider: 'wall',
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
    // East side from the north. 70 and 72 with 1A Seymour Street, which continued the pair to the corner
    // after 2016. 72 is longer by one room to the north. Its bows are in the outline.
    {
      type: 'quoinedSemi',
      eaves: 5.8,
      ridge: 8.3,
      depth: 7.6,
      cover: 'plain:#66503f',
      crest: '#a9553d',
      wall: 'gault:#b6a985',
      stackWall: 'gault:#b6a985',
      bay: { shape: 'square', wide: 2.4, out: 0.5 },
      hood: '#55585a',
      gutter: '#3a3431',
      garden: 'hedge',
      drive: 'front',
      homes: [
        [
          'w430376578',
          'C',
          {
            // The front runs through the bows. Name the part which gives its line.
            edge: [8, 11],
            main: [-0.3, 10.25],
            door: 5,
            roof: 'gable',
            bay: false,
            loft: ['light', 'box'],
            // The north room is an addition with plain corners.
            quoins: 'gault:#b6a985',
            front: { eaves: 2.5, glazed: true },
            rear: [4.9, 6.2, 'hip'],
            stack: 'none',
            upperWindows: [
              [0.25, 1.9, 3],
              [0.71, 1.2, 2],
              [1.17, 1.9, 3],
            ],
          },
        ],
        ['w133618251', 'R', { edge: 4, frame: '#5b4636', rear: [4.9, 6.9, 'shed'] }],
        // No photograph shows it. The main door goes in the end wall by the address
        // and the west door is an assumption. `R` puts the high side of the rear
        // wing at the party wall.
        [
          'w484549828',
          'R',
          {
            edge: 2,
            doorStyle: 'half',
            porch: 'none',
            stack: 'none',
            drive: 'none',
            bay: false,
            rear: [4.9, 6.9, 'shed'],
            lower: [[0.62, 1.5, 3]],
            upperWindows: [[0.5, 1.8, 3]],
            walls: {
              right: {
                door: 0.52,
                lower: [
                  [0.22, 1.5, 3],
                  [0.8, 1.2, 2],
                ],
                upper: [
                  [0.22, 1.5, 3],
                  [0.52, 0.6, 1],
                  [0.8, 1.2, 2],
                ],
              },
            },
          },
        ],
      ],
    },
    // 62 to 68. Canted bays in pairs under dark tiled roofs, plain gables.
    {
      type: 'infill',
      eaves: 5.6,
      ridge: 8.4,
      wall: 'gault:#cabe9e',
      cover: 'concrete:#46464a',
      hood: 'concrete:#414247',
      gutter: '#3b3936',
      bay: { shape: 'canted', storeys: 1, wide: 2.4, out: 0.6, top: 'hip', lights: 2 },
      sill: '#6d5a48',
      upperWindows: [
        [0.2, 0.7, 1],
        [0.7, 1.35, 2],
      ],
      garden: 'picket',
      drive: 'none',
      homes: [
        [
          'w134016447',
          'RLRL',
          {
            edge: 2,
            walls: { left: { lower: [[0.75, 1.05, 1]], upper: [[0.75, 1.05, 1]] } },
          },
        ],
      ],
    },
    // 34 to 30. The survey is older. Heights are read from the photographs
    // against the older houses beside them.
    {
      type: 'gaultBay',
      ...terrace,
      eaves: 5.4,
      ridge: 9.2,
      door: 1.95,
      lower: [[0.12, 0.45, 1]],
      upperWindows: [
        [0.2, 0.8, 1],
        [0.72, 1.7, 2],
      ],
      bay: { top: 'parapet', wide: 2.7, out: 0.75, pier: 0.2, base: buff, paint: '#cdbd9c' },
      homes: [
        ['w968252347', 'L'],
        ['w968252345', 'R'],
        ['w968252346', 'L'],
      ],
    },
    // 20 and 18, taller than 30 to 34.
    {
      type: 'gaultBay',
      ...terrace,
      eaves: 5.6,
      ridge: 9.6,
      depth: 8,
      door: 2.25,
      lower: [[0.12, 0.42, 1]],
      upperWindows: [
        [0.35, 0.85, 1],
        [0.76, 1.95, 2],
      ],
      bay: { wide: 2.7, out: 0.7, top: 'parapet', pier: 0.2, base: buff, paint: '#cdbd9c' },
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
              {
                at: [8.92, 9.14, -6.9, 0.88],
                wing: {
                  eaves: 1.1,
                  wall: 'gault:#8d7d66',
                  cover: 'felt:#8f8675',
                  trim: '#8f8675',
                  walls: blank,
                },
              },
            ],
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
      cover: 'pantile:#85583f',
      crest: '#80452f',
      quoins: 'brick:#94674f',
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
            add: [
              {
                at: [-2.8, 0, 0.5, 6],
                wing: { eaves: 2.6, garage: true, wall: 'brick:#93543f', paint: '#7d553b' },
              },
            ],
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
            add: [{ at: [-2.3, 0, 0.7, 5.1], wing: { eaves: 2.4, garage: true, paint: '#d9d7cf' } }],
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
    // The court behind 18 to 34, with 28 at the end of its row.
    {
      type: 'gaultBay',
      road: 'w1512541786',
      ...court,
      homes: [
        ['w968252341', 'L', { road: 'w1512541785', stack: 'none' }],
        ['w968252342', 'L'],
        ['w968252344', 'L'],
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
    // Garden sheds behind Romsey Road and Vinery Road.
    {
      type: 'shed',
      edge: 1,
      ridges: 'across',
      homes: [
        ['w1504752013', 'C', { eaves: 1.75, ridge: 1.95 }],
        ['w1504752014', 'C', { eaves: 2.2, ridge: 3.1 }],
        ['w1504752015', 'C', { eaves: 2, ridge: 2.2, depth: 2.05 }],
        ['w1504752016', 'C', { eaves: 1.9, ridge: 2.1, depth: 2.05 }],
        ['w1504752017', 'C', { eaves: 1.9, ridge: 2.1, depth: 2.05 }],
        ['w1504752018', 'C', { eaves: 1.75, ridge: 1.95 }],
        ['w1504752019', 'C', { eaves: 2.1, ridge: 2.1, depth: 2.05 }],
      ],
    },
    {
      type: 'shed',
      edge: 0,
      homes: [
        ['w1504752020', 'C', { eaves: 2.3, ridge: 2.3 }],
        ['w1504752034', 'C', { eaves: 1.9, ridge: 2.7 }],
        ['w1504752035', 'C', { eaves: 2.8, ridge: 3.9, ridges: 'across' }],
        ['w1507376487', 'C', { eaves: 2.2, ridge: 2.5 }],
      ],
    },
  ],
} satisfies StreetStudy
