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
// Fence panel of dark grey boards.
const panel = (tone: `#${string}`): Wing => ({
  eaves: 1.9,
  wall: `board:${tone}`,
  cover: 'felt:#4a4c51',
  walls: { front: {}, rear: {} },
})

// Board fence round the rest of a plot.
const boards: Wing = {
  eaves: 1.85,
  wall: 'board:#84735c',
  cover: 'felt:#5d5a4c',
  walls: { front: {}, rear: {}, left: {}, right: {} },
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

    // Romsey Road, south side.
    {
      type: 'gaultBay',
      road: 'w3959607',
      eaves: 6,
      ridge: 8.2,
      depth: 8.1,
      wall: 'gault:#a69b80',
      stackWall: 'gault:#a69b80',
      dentil: 'gault:#a69b80',
      bay: { top: 'parapet', lights: 2, base: white, paint: '#e9e6dc' },
      homes: [
        [
          'w134018343',
          'R',
          { edge: 3, depth: 7.8, main: [1.7, 7.1], side: 3, rear: [5.2, 6.4, 'shed'], stack: 'none' },
        ],
        [
          'w430376626',
          'R',
          {
            edge: 1,
            rear: [
              [4.8, [5.6, 7.6, 'shed']],
              [9, 3],
            ],
          },
        ],
        [
          'w134018353',
          'L',
          {
            edge: 3,
            rear: [
              [4.8, [5.6, 7.6, 'shed']],
              [9, 2.6],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      road: 'w3959607',
      eaves: 5.6,
      ridge: 7.1,
      depth: 9.1,
      homes: [
        ['w430376433', 'L', { edge: 3, side: { eaves: 2.5, garage: true }, rear: 2.5 }],
        ['w1504752010', 'R', { edge: 7, side: 2.5, rear: [4.6, 5.7, 'gable'] }],
      ],
    },
    {
      type: 'infill',
      road: 'w3959607',
      ridges: 'across',
      eaves: 3.8,
      ridge: 6.1,
      wall: 'brick:#a07661',
      lower: [
        [0.2, 1.3, 2],
        [0.8, 1.3, 2],
      ],
      upperWindows: [[0.5, 1.3, 2]],
      homes: [['w134018341', 'C', { edge: 1 }]],
    },

    // Seymour Street, north side.
    {
      type: 'lowBungalow',
      road: 'w3959621',
      ridges: 'across',
      eaves: 2.4,
      ridge: 4.6,
      heads: [2.12, 2.12],
      garden: 'hedge',
      homes: [
        [
          'w484549826',
          'C',
          {
            edge: 3,
            porch: 'none',
            lower: [
              [0.2, 1.4, 2],
              [0.8, 1.4, 2],
            ],
          },
        ],
      ],
    },
    // South side. The outline of 8 is still that of the shop which stood here
    // until 2018. The survey shows the new pair 2 m wider to the east and 4.7 m
    // shorter, so its eastern half is an added part and a board fence closes the
    // rest of the old plot. The report on 18/1552/S73 (6 November 2019) describes
    // buff brick and a bay through both floors at each end.
    // https://democracy.cambridge.gov.uk/documents/s48053/181552S73%20-%20Report.pdf
    {
      type: 'infill',
      road: 'w3959621',
      drive: 'front',
      homes: [
        [
          'w133625076',
          'L',
          {
            edge: 3,
            eaves: 5.9,
            ridge: 8.5,
            depth: 10.7,
            wall: 'gault:#c4b592',
            trim: '#544740',
            bay: { shape: 'square', storeys: 2, wide: 2, out: 0.5, top: 'flat', lights: 3 },
            upperWindows: [],
            add: [
              {
                at: [-4.5, 0, 0, 10.7],
                wing: {
                  eaves: 5.9,
                  ridge: 8.5,
                  roof: 'gable',
                  walls: {
                    front: { door: 0.8 },
                    left: { lower: [[0.3, 0.6, 1]] },
                    rear: { lower: [[0.5, 2.1, 3]], upper: [[0.5, 1.5, 2]] },
                  },
                },
              },
              {
                at: [-4.3, -2.3, -0.5, 0],
                wing: {
                  eaves: 5.8,
                  walls: { front: { lower: [[0.5, 1.7, 3]], upper: [[0.5, 1.7, 3]] }, left: {}, right: {} },
                },
              },
            ],
            side: boards,
            rear: boards,
          },
        ],
        // Yellow brick with red courses. A tiled canopy runs over the door and
        // the window beside it, here with the shallow bay the canopy needs.
        [
          'w133625077',
          'L',
          {
            edge: 1,
            eaves: 5.8,
            ridge: 8.1,
            wall: 'gault:#b89662',
            cover: 'concrete:#54483f',
            band: 'brick:#96594a',
            bandAt: [3.85],
            lintel: 'brick:#96594a',
            porch: 'lean',
            bay: { shape: 'square', storeys: 1, wide: 2.1, out: 0.3, top: 'flat', lights: 3, at: 0.4 },
            lower: [[0.8, 1.5, 3]],
            upperWindows: [
              [0.17, 1.2, 2],
              [0.47, 0.7, 1],
              [0.8, 1.5, 3],
            ],
          },
        ],
        // Flats in brown brick with brown windows under the same canopies.
        [
          'w133625083',
          'RL',
          {
            edge: 1,
            eaves: 5.6,
            ridge: 8,
            wall: 'gault:#8f785d',
            cover: 'concrete:#54483f',
            frame: '#4c3a2f',
            trim: '#43362d',
            paint: '#4c3a2f',
            garden: 'wall',
            porch: 'lean',
            bay: { shape: 'square', storeys: 1, wide: 2.1, out: 0.3, top: 'flat', lights: 3, at: 0.62 },
            lower: [],
            upperWindows: [[0.6, 2.1, 3]],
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
    // Garden sheds behind Romsey Road and Vinery Road. Two more, w1504752016 and
    // w1504752017, are under 2.4 m wide, which the kit does not take.
    {
      type: 'shed',
      edge: 1,
      ridges: 'across',
      homes: [
        ['w1504752013', 'C', { eaves: 1.75, ridge: 1.95 }],
        ['w1504752014', 'C', { eaves: 2.2, ridge: 3.1 }],
        ['w1504752015', 'C', { eaves: 2, ridge: 2.2, depth: 2.05 }],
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
