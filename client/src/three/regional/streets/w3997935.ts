import type { StreetStudy } from '../streetStudies'

// Clarkson Close, a cul-de-sac of detached houses without footways, and three more houses in the
// gardens round the Old Field. The place `clarkson` draws the hedges, the drives, the trees and the
// flat-roofed house of 1958 at the corner of the close.
//
// Measured: eaves, ridges and the shape of every roof, from the Environment Agency 1 m height survey
// flown on 11 December 2019. It lies about 2.5 m east of the map here.
//
// Seen: the house north of Adams Road beside the track, in the brochure of a letting (Gray and
// Toynbee, map data of 2024). Buff bricks with red heads, red tiles, white sashes, French doors and a
// canted bay to the garden, a porch to the gravel court and a garage at its east end.
//
//   The house at the end of the close was rebuilt in 2023, so that the survey and the map show the one
//   before. Red stock bricks, slates, white windows, a gabled wing beside the door and a double garage:
//   https://www.rebutler.com/clarkson-close. Its front stands farther south and its ridge is 8.9 m high:
//   report of 2 December 2020, https://democracy.cambridge.gov.uk/documents/s53860/2001925FUL%20-%20Report.pdf
//
// Estimates: age, walls, windows and doors of all the others, for which no photograph was found. The
// roofs suggest houses of about 1950 to 1965 in the close, a large villa of about 1900 at the corner of
// Clarkson Road, which the school uses, and one between the wars at the south end of the track.
const buff = 'gault:#c2a87f',
  red = 'brick:#9a6852',
  white = 'render:#e6e1d4',
  brown = 'concrete:#5d4a40',
  tiles = 'plain:#7a4a3a',
  cream = '#eceae2',
  black = '#33373a'

export default {
  tarmac: true,
  homes: [
    {
      type: 'detached',
      roof: 'gable',
      bay: false,
      porch: 'canopy',
      doorStyle: 'half',
      glazing: 'plain',
      frame: cream,
      trim: cream,
      gutter: black,
      cover: brown,
      crest: '#54433a',
      stackWall: red,
      stack: 'none',
      flatBacks: true,
      garden: 'none',
      drive: 'none',
      lower: [
        [0.2, 1.8, 3],
        [0.8, 1.8, 3],
      ],
      upperWindows: [
        [0.18, 1.5, 2],
        [0.5, 0.9, 1],
        [0.82, 1.5, 2],
      ],
      homes: [
        // Gable to the close, with a low part along its south side
        [
          'w176200426',
          'R',
          {
            edge: 0,
            ridges: 'across',
            main: [2.6, 10.25],
            side: [3.2, 4.2, 'lean'],
            eaves: 5.2,
            ridge: 7.6,
            wall: buff,
            stack: 'middle',
            lower: [[0.55, 2.4, 4]],
            upperWindows: [
              [0.25, 1.2, 2],
              [0.57, 2, 3],
            ],
          },
        ],
        [
          'w176200435',
          'C',
          {
            edge: 2,
            roof: 'hip',
            eaves: 5.9,
            ridge: 8.9,
            depth: 11.3,
            wall: red,
            cover: tiles,
            crest: '#6f4334',
            rear: [5.9, 7.2, 'gable'],
            porch: 'gable',
            glazing: 'bars',
            stack: 'far',
          },
        ],
        // Steep roof down to low eaves, with a gable across it on both sides
        [
          'w176200433',
          'C',
          {
            edge: 1,
            ridges: 'across',
            eaves: 4.1,
            ridge: 8.6,
            wall: white,
            cover: tiles,
            crest: '#6f4334',
            upperWindows: [],
            gableWindows: [[0.5, 1.8, 3]],
            add: [
              { at: [-0.5, 5, 10, 13.4], wing: { eaves: 5.6, ridge: 7.4, roof: 'cross' } },
              { at: [7, 12.5, 7, 10.6], wing: { eaves: 5.6, ridge: 7.4, roof: 'cross' } },
            ],
          },
        ],
        [
          'w176200424',
          'C',
          { edge: 5, eaves: 5.9, ridge: 7.7, depth: 6.9, wall: buff, stack: 'both', rear: 2.6 },
        ],
        // The north wing runs on past the mapped wall
        [
          'w176200415',
          'R',
          {
            edge: 3,
            floors: 1,
            ridges: 'across',
            eaves: 3.4,
            ridge: 6.2,
            wall: white,
            upperWindows: [],
            lower: [[0.65, 1.5, 2]],
            front: [3.4, 5.6, 'gable'],
            add: [{ at: [-4.13, 0, -9, -4.04], wing: [3.4, 5.6, 'gable'] }],
          },
        ],
      ],
    },
    // Rebuilt in 2023 behind the front of the house on the map, with a wing and a garage before it
    {
      type: 'detached',
      edge: 7,
      setBack: 9.2,
      stretch: [6, 0],
      depth: 12.2,
      eaves: 5.7,
      ridge: 8.9,
      roof: ['gable', 'hip'],
      wall: 'brick:#a5674f',
      cover: 'slate:#5f6368',
      crest: '#5f6368',
      lintel: 'brick:#a5513a',
      bay: false,
      porch: 'hood',
      hood: '#6d7276',
      doorStyle: 'panel',
      paint: '#2f4437',
      glazing: 'sash',
      frame: '#f0eee6',
      trim: '#f0eee6',
      gutter: black,
      stack: 'both',
      stackWall: 'brick:#a5674f',
      flatBacks: true,
      door: 8.4,
      side: false,
      lower: [[0.8, 1.4, 2]],
      upperWindows: [
        [0.5, 1.1, 1],
        [0.8, 1.4, 2],
      ],
      add: [
        {
          at: [0, 6, -5.8, 0],
          wing: {
            eaves: 5.7,
            ridge: 8.5,
            roof: 'gable',
            walls: { front: { lower: [[0.5, 2, 3]], upper: [[0.5, 1.7, 2]] } },
          },
        },
        {
          at: [10.6, 18.1, -14, -6.6],
          wing: { eaves: 2.5, ridge: 5.2, roof: 'cross', walls: { left: { lower: [[0.5, 4.8]] } } },
        },
      ],
      garden: 'none',
      drive: 'none',
      homes: [['w176200434', 'C']],
    },
    // Villa at the corner of Clarkson Road and Grange Road, in the grounds of the school
    {
      type: 'detached',
      road: 'w3997905',
      edge: 0,
      depth: 9.3,
      eaves: 7.1,
      ridge: 9.9,
      roof: 'hip',
      wall: red,
      cover: tiles,
      crest: '#6f4334',
      bay: { shape: 'canted', storeys: 1, wide: 3, out: 0.8, top: 'flat', lights: 3, at: 0.18, twin: true },
      porch: 'hood',
      glazing: 'sash',
      frame: cream,
      trim: cream,
      gutter: black,
      stack: 'both',
      stackWall: red,
      flatBacks: true,
      tall: [1.9, 1.7],
      heads: [2.75, 6.1],
      split: 3.5,
      lower: [
        [0.36, 1.1, 1],
        [0.64, 1.1, 1],
      ],
      upperWindows: [
        [0.1, 1.1, 1],
        [0.28, 1.1, 1],
        [0.5, 1.1, 1],
        [0.72, 1.1, 1],
        [0.9, 1.1, 1],
      ],
      rear: [6.6, 8.6, 'hip'],
      garden: 'none',
      drive: 'none',
      homes: [['w176200425', 'C']],
    },
    // Buff brick and red tiles, entered from the gravel court on the south
    {
      type: 'detached',
      road: 'w176200437',
      edge: 7,
      main: [0, 15.4],
      depth: 10.4,
      eaves: 5.9,
      ridge: 9.4,
      roof: 'hip',
      wall: 'gault:#bb9a74',
      lintel: 'brick:#a5513a',
      cover: tiles,
      crest: '#6f4334',
      bay: false,
      porch: 'none',
      doorStyle: 'panel',
      paint: '#aeb6b8',
      glazing: 'sash',
      panes: [3, 2],
      frame: cream,
      trim: cream,
      gutter: black,
      stack: 'both',
      stackWall: 'gault:#bb9a74',
      flatBacks: true,
      tall: [1.7, 1.6],
      lower: [
        [0.12, 1, 1],
        [0.36, 0.6, 1],
        [0.64, 0.6, 1],
        [0.86, 1.1, 1],
      ],
      upperWindows: [
        [0.12, 1, 1],
        [0.34, 0.8, 1],
        [0.5, 0.8, 1],
        [0.66, 0.8, 1],
        [0.87, 1.1, 1],
      ],
      dormers: [
        { at: 0.3, wide: 1.4, lights: 2, high: 1.1, roof: 'hip' },
        { at: 0.62, wide: 1.4, lights: 2, high: 1.1, roof: 'hip' },
      ],
      side: {
        eaves: 2.9,
        ridge: 5.2,
        roof: 'cross',
        walls: { right: { lower: [[0.5, 3]] }, front: { lower: [[0.45, 1.8, 3]] } },
      },
      rear: [5.9, 8.6, 'hip'],
      walls: {
        left: {
          lower: [
            [0.12, 1.3, 2],
            [0.34, 0.9, 1],
            [0.9, 1.1, 2],
          ],
          upper: [
            [0.14, 1.1, 1],
            [0.55, 1.1, 1],
            [0.88, 1, 1],
          ],
          bay: { shape: 'canted', storeys: 1, wide: 2.8, out: 0.9, top: 'flat', lights: 3, at: 0.62 },
        },
      },
      garden: 'none',
      drive: 'none',
      homes: [['w176200432', 'C']],
    },
    // Broad gable to the garden on the south, low rooms at the back
    {
      type: 'detached',
      road: 'w176200437',
      edge: 5,
      depth: 8.2,
      eaves: 6.2,
      ridge: 9.9,
      roof: 'hip',
      wall: white,
      cover: tiles,
      crest: '#6f4334',
      bay: false,
      porch: 'hood',
      glazing: 'plain',
      frame: cream,
      trim: cream,
      gutter: black,
      stack: 'both',
      stackWall: red,
      flatBacks: true,
      gables: [{ wide: 5.4, at: 0.2, top: 8.7 }],
      lower: [
        [0.2, 2.2, 4],
        [0.8, 2.2, 4],
      ],
      upperWindows: [
        [0.2, 1.8, 3],
        [0.5, 0.9, 1],
        [0.8, 1.8, 3],
      ],
      rear: [3.3, 4.2, 'lean'],
      garden: 'none',
      drive: 'none',
      homes: [['w153052575', 'C']],
    },
  ],
} satisfies StreetStudy
