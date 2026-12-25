import type { Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Vinery Road from Romsey Road to Seymour Street and on to 28, with the houses
// round the corner in both streets.
//
// Rooflines, rear wings and box dormers come from the Environment Agency 1 m
// height survey. It shows the pair at 8 Seymour Street and not yet the row at
// 28 to 34, so it dates from 2019 or 2020 here. Fronts follow these photographs.
// https://www.geograph.org.uk/photo/8037795 (5 May 2025, 62 to 68 and 63 to 67)
// https://www.geograph.org.uk/photo/7278213 (9 September 2022, 51 to 65)
// https://www.geograph.org.uk/photo/4828398 (15 February 2016, 70 and 72)
// https://www.geograph.org.uk/photo/6972880 (25 September 2021, 30 to 34)
// https://www.geograph.org.uk/photo/7086714 (3 February 2022, 30 to 34)
// https://www.geograph.org.uk/photo/5914280 (21 September 2018, 8A and 10 to 16 Seymour Street)
// https://capturingcambridge.org/romsey/vinery-road/63-vinery-road/ (undated, 61 to 65)
// No photograph of 39 to 47, of 28, of the Romsey Road houses or of 1A and 1B
// Seymour Street was found. Their doors, bays, colours and gardens are estimates by
// type, as are the materials of the sheds.
const white = 'render:#eceae3',
  cream = 'render:#dfd6c0'
// Old gault brick, darker on the shaded fronts of 55 to 65.
const sooty = 'gault:#8d7f69',
  buff = 'gault:#a89d80',
  soft = 'gault:#a3927a',
  neat = 'gault:#c3b493'
const slates = 'slate:#606267'

// Upper part of a loft room, above the brick wing it stands on.
const loft: Wing = {
  eaves: 7.9,
  wall: 'tile:#5f463b',
  walls: { rear: {}, left: {}, right: {} },
}
export default {
  // Cars stand along the west kerb in most photographs. This one keeps clear of
  // the drives of 67 and 69. Its place is illustrative.
  parking: [[0, 15.2, 1.9, 3]],
  homes: [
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
      bay: { top: 'parapet', lights: 2, base: white, paint: '#eceae3' },
      rear: [5.2, 6.6, 'shed'],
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
            wall: buff,
            dentil: buff,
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
      wall: buff,
      stackWall: buff,
      dentil: buff,
      cover: slates,
      pots: 4,
      bay: { top: 'parapet', lights: 2, base: cream, paint: '#d9ceb6' },
      upperWindows: [
        [0.22, 0.76, 1],
        [0.7, 0.76, 1],
      ],
      loft: ['light', 'box'],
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
            bay: { base: white, paint: '#eceae3' },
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
    // 39 to 47, the older end of the row which runs on to 29.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.5,
      wall: soft,
      dentil: soft,
      lintel: 'render:#e6e2d6',
      bay: { top: 'parapet', lights: 2, base: white, paint: '#e9e6dc' },
      rear: [5.2, 6.3, 'shed'],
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
                  walls: { right: { lower: [[0.2, 0.9, 1]], door: 0.45 } },
                },
              ],
            ],
            walls: { right: { lower: [[0.35, 0.9, 1]], upper: [[0.35, 0.9, 1]] } },
          },
        ],
        ['w1507376488', 'L', { edge: 0, depth: 8 }],
        ['w1507376494', 'R', { edge: 2, loft: ['box'] }],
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
        ['w1507376495', 'R', { edge: 2 }],
      ],
    },
    // 67 and 69. Low roof and pinkish brick over a painted ground floor. The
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
    // 70 and 72 with 1A Seymour Street, which continued the pair to the corner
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
    // 30 to 34, finished in 2021 after the survey. Heights are read from the
    // photographs against the older houses beside them.
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 5.4,
      ridge: 9.2,
      wall: neat,
      sides: neat,
      stackWall: neat,
      cover: 'slate:#666a71',
      crest: '#a24f3c',
      frame: '#8c8e8a',
      paint: '#868985',
      sill: '#cdbf9f',
      lintel: 'render:#cdbf9f',
      gutter: '#2c2d2e',
      pots: 2,
      door: 1.95,
      lower: [[0.12, 0.45, 1]],
      upperWindows: [
        [0.2, 0.8, 1],
        [0.72, 1.7, 2],
      ],
      bay: {
        top: 'parapet',
        wide: 2.7,
        out: 0.75,
        lights: 2,
        base: neat,
        paint: '#cbbb96',
      },
      garden: 'rail',
      drive: 'none',
      paving: 'flags',
      homes: [
        ['w968252347', 'L'],
        ['w968252345', 'R'],
        ['w968252346', 'L'],
      ],
    },
    // 28, the end of the plainer row in the court behind.
    {
      type: 'gaultBay',
      road: 'w1512541785',
      edge: 2,
      eaves: 5.2,
      ridge: 8.4,
      wall: 'gault:#b5a27e',
      cover: 'slate:#5d6269',
      frame: '#a3a49d',
      paint: '#92958f',
      trim: '#2b2d2f',
      sill: '#d8cbb0',
      lintel: 'render:#d8cbb0',
      bay: false,
      stack: 'none',
      lower: [[0.68, 1.7, 2]],
      garden: 'open',
      paving: 'block',
      homes: [['w968252341', 'L']],
    },
  ],
} satisfies StreetStudy
