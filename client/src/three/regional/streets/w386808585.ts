import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Victoria Road between St Luke's Street and Histon Road: numbers 145 to 235 and 158
// to 220, the shops at the end of Searle Street and the flats behind the corner of
// Histon Road. The pub and the restaurant have their signs in blocks/w136651678.ts and
// blocks/w136023188.ts.
//
// Seen: agents' photographs of 145, 147, 155, 161, 165, 171, 173, 181, 183, 185, 189, 191,
//   197, 199, 207, 213, 217, 223, 227, 233 and 235, and of 172, 176, 178, 188, 190, 198, 200,
//   202, 206, 208a and 220, on the sold prices pages of rightmove.co.uk, looked up in December
//   2026. The pages do not date them, so paint may have changed. Doors, bays, heads,
//   courses and paint follow them.
//   Conservation area appraisal of June 2012: gault terraces of about 1880 on both sides, a
//   twentieth-century row up to the Carpenters Arms.
//   https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//   188 to 194: list of buildings of local interest, "hipped slate roof", sashes with
//   glazing bars, round heads at 190 and 192.
//   Numbers: https://capturingcambridge.org/ on Victoria Road.
// Measured: eaves, ridges, depths, rear wings and loft boxes, Environment Agency 1 m
//   height survey flown on 11 December 2019.
//
// The map names 145 as the tattoo studio, which trades from 143 next door. It is a house
// here, as in its photograph.
//
// Estimates: 149, 151, 157, 201, 211, 219 to 221, 229, 231, 158 to 170, 174 and 196 where the
// photographs show only part or none, the party lines from 189 to 201, all backs and garden
// fences, the shop windows of 175 to 179, the flats behind 220 apart from their heights and brick.
const grey = 'gault:#9f9070',
  dark = 'gault:#8f8268',
  pale = 'gault:#c4b48a',
  yellow = 'gault:#c9ad6b',
  buff = 'gault:#bfa57a',
  white = 'painted:#ece9e0',
  cream = 'painted:#e8dcb6',
  stone = 'render:#e6e1d4',
  red = 'brick:#94604c'
const ink = '#26282a',
  navy = '#2b3f63',
  green = '#2f4b3a',
  scarlet = '#a3302c',
  brown = '#57352b',
  mint = '#8fb5ae'
const box: HomeChange = { loft: ['box'] }
/** One window above the other. */
const single: HomeChange = { upperWindows: [[0.7, 0.98, 1]] }

/** Flats of the 1980s behind the corner of Histon Road. */
const flats: BlockOptions = {
  floors: 2,
  wall: buff,
  cover: 'concrete:#565a60',
  bands: [],
  lintel: 'brick:#94604c',
  gablePosts: false,
  canopy: 'slab',
  trim: '#47506a',
  gutter: '#26282a',
  street: ['Ww', 'WD'],
  usual: ['W', 'w'],
  sizes: { W: [1.7, 1.25, 2], w: [1.05, 1.2, 1] },
}

export default {
  homes: [
    // South side from the east. 145 and 147 are a pair, 149 to 165 stand a little taller and
    // 167 and 169 have a storey in the roof.
    {
      type: 'stoneBayRow',
      edge: 1,
      eaves: 5.9,
      ridge: 7.8,
      depth: 7.8,
      wall: dark,
      stackWall: dark,
      porch: 'none',
      keystone: false,
      bay: { top: 'hip' },
      outrigger: { two: 3.4, one: 2, eaves: 4.9, ridge: 5.9 },
      yard: { deep: 16, kind: 'fence', gate: 'left' },
      homes: [['w136626213', 'R', { paint: green }]],
    },
    {
      type: 'stoneBayRow',
      edge: [6, 7],
      eaves: 6.1,
      ridge: 7.9,
      depth: 7.8,
      wall: grey,
      stackWall: grey,
      porch: 'none',
      keystone: false,
      gardenWall: grey,
      bay: { roundels: true },
      outrigger: { two: 4, one: 2, eaves: 4.9, ridge: 5.9 },
      yard: { deep: 16, kind: 'fence', gate: 'left' },
      homes: [
        [
          'w136625341',
          'RRRRRRRLRRRRRR',
          {
            // The front bends beside 161. Up to half a metre is taken off the bend, so that the
            // roof runs through. Every house names a `setBack`, or the mapped outline would stay
            // solid in front of the doors at the bend.
            at: [5.47, 10.93, 16.4, 21.86, 27.33, 32.8, 38.26, 43.55, 48.84, 54.13, 59.42, 64.72, 70.01],
            each: {
              0: {
                setBack: 0.01,
                wall: dark,
                eaves: 5.9,
                ridge: 7.8,
                paint: '#6a5f9c',
                bay: { top: 'hip', roundels: false },
              },
              1: { setBack: 0.09, depth: 7.63, paint: ink, bay: { paint: '#cbb891' } },
              2: { setBack: 0.18, paint: green, bay: { paint: '#cbb891' } },
              3: { setBack: 0.27, wall: yellow, lintel: 'render:#79b2c6', paint: '#2a5a9c' },
              4: {
                setBack: 0.36,
                coat: cream,
                paint: ink,
                bay: { top: 'hip', paint: '#4b5056' },
                loft: ['light'],
              },
              5: { setBack: 0.45, coat: white, paint: navy },
              6: {
                setBack: 0.58,
                coat: white,
                paint: scarlet,
                porch: 'gable',
                bay: false,
                lower: [[0.62, 1.5, 2]],
                upperWindows: [
                  [0.2, 0.7, 1],
                  [0.7, 1.2, 2],
                ],
              },
              7: { setBack: 0.58, paint: scarlet },
              8: { setBack: 0.45, paint: brown, bay: { top: 'hip', roundels: false } },
              9: {
                setBack: 0.36,
                wall: yellow,
                paint: '#2a5a9c',
                bay: { top: 'hip', roundels: false, paint: '#cbb891' },
              },
              10: {
                setBack: 0.27,
                eaves: 6.7,
                ridge: 9.4,
                paint: brown,
                dormers: [
                  [0.25, 0.8, 1],
                  [0.72, 1.1, 2],
                ],
                bay: { shape: 'square', wide: 2.7, out: 0.5, top: 'flat', lights: 4 },
              },
              11: {
                setBack: 0.18,
                eaves: 6.7,
                ridge: 9.4,
                paint: brown,
                dormers: [
                  [0.25, 0.8, 1],
                  [0.72, 1.1, 2],
                ],
                bay: { shape: 'square', wide: 2.7, out: 0.5, top: 'flat', lights: 4 },
              },
              12: { setBack: 0.09, paint: navy, porch: 'round', bay: { wide: 2.7, lights: 2 } },
              13: {
                setBack: 0.01,
                paint: scarlet,
                outrigger: false,
                add: [{ at: [0.9, 4.05, 7.8, 12], wing: 2.7 }],
              },
            },
          },
        ],
      ],
    },
    // The takeaway at 175 and the shop at 177 to 179, which is cut to a point by Searle Street.
    {
      type: 'shopRow',
      edge: 2,
      eaves: 5.5,
      ridge: 6.8,
      depth: 6,
      wall: buff,
      stack: 'none',
      frame: '#6a2f26',
      doorStyle: 'none',
      doorLintel: false,
      shop: { paint: scarlet, fascia: '#e0b92c', door: 'right', stall: 0.55 },
      upperWindows: [
        [0.28, 1.2, 2],
        [0.75, 1.2, 2],
      ],
      rear: 5.4,
      outrigger: false,
      homes: [['w136625338', 'R']],
    },
    {
      type: 'shopRow',
      edge: 2,
      eaves: 5.5,
      ridge: 6.9,
      depth: 6.4,
      wall: grey,
      stackWall: grey,
      doorStyle: 'none',
      doorLintel: false,
      shop: { paint: '#4b5056', door: 'middle' },
      upperWindows: [
        [0.18, 0.98, 1],
        [0.5, 0.98, 1],
        [0.82, 0.98, 1],
      ],
      stack: 'far',
      rear: 3,
      outrigger: false,
      homes: [['w136625345', 'L']],
    },
    // 181 to 187 and 189 to 201, on the pavement. Their doors stand in pairs under round heads.
    {
      type: 'roundDoorRow',
      edge: 2,
      eaves: 5.8,
      ridge: 7.2,
      depth: 6.6,
      wall: dark,
      stackWall: dark,
      arch: 'flat',
      lintel: stone,
      panes: [2, 1],
      garden: 'paved',
      upperWindows: [
        [0.2, 0.85, 1],
        [0.7, 0.98, 1],
      ],
      outrigger: false,
      yard: { deep: 8, kind: 'fence', gate: 'none' },
      homes: [
        [
          'w136632854',
          'LRLR',
          {
            each: {
              0: { coat: cream, paint: green },
              1: { paint: brown },
              2: { paint: navy },
              3: { paint: green },
            },
          },
        ],
      ],
    },
    {
      type: 'roundDoorRow',
      edge: [3, 4],
      eaves: 5.8,
      ridge: 7.2,
      depth: 6.6,
      wall: dark,
      stackWall: dark,
      arch: 'flat',
      lintel: stone,
      keys: true,
      panes: [2, 1],
      garden: 'paved',
      outrigger: false,
      yard: { deep: 11, kind: 'fence', gate: 'none' },
      homes: [
        [
          'w136632867',
          'RRLRLRL',
          {
            at: [4.7, 7.95, 11.24, 17.45, 23.65, 29.85],
            each: {
              0: {
                wall: yellow,
                keys: false,
                arch: 'gauged',
                lintel: yellow,
                paint: '#eeece4',
                lower: [[0.62, 1.4, 2]],
                upperWindows: [[0.5, 2.2, 3]],
              },
              1: { setBack: 0.1, coat: cream, keys: false, paint: '#4b5056', upperWindows: [[0.7, 1.1, 1]] },
              2: { setBack: 0.1, arch: 'segment', lintel: red, keys: false, paint: ink },
              3: { paint: brown, panes: [3, 2], lower: [[0.6, 1.4, 1]], upperWindows: [[0.6, 1.4, 1]] },
              4: { paint: '#2f869a' },
              5: { ...box, paint: navy },
              6: { paint: scarlet },
            },
          },
        ],
      ],
    },
    // 207 and 209 under one long lean-to roof, 211 and 213 with stone bays.
    {
      type: 'roofedBayRow',
      edge: 2,
      eaves: 6.2,
      ridge: 8.2,
      depth: 7.8,
      wall: pale,
      stackWall: pale,
      band: red,
      bandAt: [3.9],
      bandHigh: 0.24,
      dentil: red,
      cogged: 'both',
      bay: { brick: 'painted:#8c8c93', base: 'painted:#8c8c93', paint: '#e6e2d6' },
      upperWindows: [
        [0.18, 0.78, 1],
        [0.68, 1.6, 2],
      ],
      outrigger: false,
      homes: [
        [
          'w136632870',
          'RL',
          {
            each: {
              0: { ...box, paint: '#2a5a9c' },
              1: { paint: scarlet, bay: { brick: cream, base: cream } },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 2,
      eaves: 5.8,
      ridge: 7.9,
      depth: 7.7,
      wall: dark,
      stackWall: dark,
      dentil: stone,
      upperWindows: [
        [0.18, 0.78, 1],
        [0.68, 1.6, 2],
      ],
      outrigger: false,
      homes: [['w136632869', 'RL', { each: { 0: { paint: navy }, 1: { coat: white, paint: '#6a5f9c' } } }]],
    },
    // 215 to 235: a long row on the pavement with a white course and a round door to each house.
    // 225 carries a name stone, too far off in the photographs to read.
    {
      type: 'roundDoorRow',
      edge: [5, 7],
      eaves: 5.9,
      ridge: 7.4,
      // The mapped rear wall runs askew. Cut square, it meets the pipes and the eaves.
      setBack: 0.01,
      depth: 6.2,
      wall: dark,
      stackWall: dark,
      arch: 'flat',
      lintel: stone,
      band: stone,
      bandAt: [3.35],
      bandHigh: 0.17,
      bandOn: 'front',
      panes: [2, 1],
      garden: 'paved',
      ...single,
      outrigger: false,
      yard: { deep: 9, kind: 'fence', gate: 'none' },
      homes: [
        [
          'w136632863',
          'LLLLLLLLLLR',
          {
            at: [5.55, 11.1, 16.65, 22.2, 27.75, 33.3, 37.8, 42.3, 46.55, 50.8],
            each: {
              0: { paint: navy },
              1: { paint: mint },
              2: { paint: ink },
              3: { paint: scarlet },
              4: { paint: navy },
              5: { setBack: 0.05, wall: pale, paint: navy, plaque: [0.3, 4.5, 0.62, 0.3] },
              6: {
                setBack: 0.05,
                paint: '#7d8286',
                upperWindows: [
                  [0.16, 0.8, 1],
                  [0.7, 0.98, 1],
                ],
              },
              7: { setBack: 0.03, paint: navy },
              8: { setBack: 0.11, paint: green },
              9: {
                setBack: 0.06,
                paint: navy,
                porch: 'none',
                upperWindows: [
                  [0.16, 0.98, 1],
                  [0.7, 0.98, 1],
                ],
              },
              // Its side wall already stands along the pavement of the corner.
              10: {
                yard: false,
                coat: cream,
                paint: '#7d8286',
                porch: 'none',
                band: cream,
                doorLintel: false,
                arch: 'gauged',
                lintel: cream,
                upperWindows: [
                  [0.24, 0.92, 1],
                  [0.76, 0.98, 1],
                ],
                lower: [[0.76, 0.98, 1]],
              },
            },
          },
        ],
      ],
    },

    // North side. 158, then four pairs of about 1930 with square bays and one round arch over
    // both doors.
    {
      type: 'lintelRow',
      edge: 5,
      eaves: 5.7,
      ridge: 7.7,
      depth: 8,
      wall: grey,
      stackWall: grey,
      garden: 'wall',
      gardenWall: grey,
      rear: [5, 6, 'lean'],
      outrigger: false,
      homes: [['w136651675', 'L', { paint: green }]],
    },
    {
      type: 'tallBaySemi',
      edge: 0,
      thrift: true,
      eaves: 5.9,
      ridge: 8,
      depth: 9,
      roof: 'gable',
      wall: pale,
      upper: pale,
      sides: pale,
      quoins: false,
      stackWall: grey,
      cover: 'slate:#66686c',
      crest: '#5e5f62',
      gutter: '#eeece4',
      porch: 'arch',
      lintel: stone,
      bay: {
        shape: 'square',
        storeys: 2,
        wide: 2.6,
        out: 0.65,
        top: 'flat',
        lights: 3,
        apron: stone,
        base: stone,
      },
      upperWindows: [],
      stack: 'far',
      pots: 4,
      rear: [5.4, 7, 'gable'],
      outrigger: false,
      garden: 'wall',
      drive: 'none',
      yard: { deep: 12, kind: 'fence', gate: 'none' },
      homes: [
        ['w168151387', 'RL', { each: { 0: { paint: brown }, 1: { paint: navy } } }],
        ['w168151374', 'RL', { each: { 0: { paint: green }, 1: { paint: ink } } }],
        ['w168151379', 'RL', { each: { 0: { paint: navy }, 1: { paint: scarlet } } }],
        ['w168151380', 'RL', { each: { 0: { paint: ink }, 1: { paint: brown } } }],
      ],
    },
    // 176 to 180, gault cottages with white fanlights beside the Carpenters Arms.
    {
      type: 'roundDoorRow',
      eaves: 5.4,
      ridge: 6.8,
      depth: 6,
      wall: buff,
      stackWall: buff,
      lintel: buff,
      panes: [2, 1],
      gardenWall: red,
      upperWindows: [
        [0.18, 0.85, 1],
        [0.7, 0.95, 1],
      ],
      outrigger: false,
      homes: [
        ['w1448317185', 'L', { edge: 5, paint: '#eeece4', wall: grey, arch: 'flat', lintel: stone, rear: 2.6 }],
        ['w176179115', 'L', { edge: 0, paint: green, rear: [4.6, 5.6, 'lean'] }],
        [
          'w1448317186',
          'L',
          {
            edge: 5,
            coat: white,
            lintel: white,
            frame: '#2f869a',
            paint: '#2f869a',
            rear: [4.4, 5.4, 'lean'],
          },
        ],
      ],
    },
    // 188 to 194: two pairs under hipped slates. Their doors are at the ends.
    {
      type: 'roundDoorRow',
      edge: 0,
      eaves: 5.6,
      ridge: 7.2,
      depth: 6.6,
      roof: 'hip',
      wall: grey,
      stackWall: grey,
      lintel: pale,
      panes: [3, 2],
      doorStyle: 'none',
      porch: 'none',
      doorLintel: false,
      lower: [[0.5, 1.05, 1]],
      upperWindows: [[0.5, 1.05, 1]],
      stack: 'far',
      garden: 'wall',
      gardenWall: grey,
      outrigger: false,
      yard: { deep: 7, kind: 'fence', gate: 'none' },
      homes: [
        ['w430553266', 'L', { paint: green, walls: { left: { door: 0.7, upper: [[0.5, 0.95, 1]] } } }],
        ['w136647987', 'R', { paint: navy, walls: { right: { door: 0.3, upper: [[0.5, 0.95, 1]] } } }],
        [
          'w430553265',
          'L',
          {
            paint: navy,
            add: [
              {
                at: [-2.2, 0, 1, 3.6],
                wing: { eaves: 2.5, ridge: 3, roof: 'lean', walls: { front: { door: 0.5 }, left: {} } },
              },
            ],
          },
        ],
        ['w136647989', 'R', { frame: ink }],
      ],
    },
    // 196 to 210 from the west: two new brick houses, 206 and 204 white, 202, 200, 198 and 196.
    {
      type: 'lintelRow',
      edge: 0,
      eaves: 5.4,
      ridge: 6.7,
      depth: 5.2,
      wall: grey,
      stackWall: grey,
      garden: 'wall',
      outrigger: { two: 5, eaves: 5, ridge: 5.9 },
      yard: { deep: 9, kind: 'fence', gate: 'none' },
      ...single,
      homes: [
        [
          'w136647979',
          'RLLLLLRL',
          {
            each: {
              0: {
                wall: buff,
                lintel: buff,
                arch: 'gauged',
                garden: 'paved',
                porch: 'recess',
                paint: '#7d8286',
                stack: 'none',
                lower: [[0.66, 1.05, 1]],
                upperWindows: [
                  [0.24, 0.6, 1],
                  [0.7, 1.1, 1],
                ],
              },
              1: {
                wall: buff,
                lintel: buff,
                arch: 'gauged',
                garden: 'paved',
                porch: 'recess',
                paint: '#7d8286',
                stack: 'none',
                lower: [[0.66, 1.05, 1]],
                upperWindows: [
                  [0.24, 0.6, 1],
                  [0.7, 1.1, 1],
                ],
              },
              2: {
                coat: white,
                lintel: white,
                garden: 'paved',
                paint: '#2f869a',
                upperWindows: [
                  [0.2, 0.92, 1],
                  [0.72, 0.92, 1],
                ],
              },
              3: { coat: white, lintel: white, paint: '#2a5a9c', frame: '#2a5a9c' },
              4: {
                paint: '#eeece4',
                porch: 'hood',
                lower: [[0.62, 1.2, 1]],
                upperWindows: [[0.5, 1.9, 3]],
              },
              5: {
                coat: white,
                porch: 'gable',
                paint: mint,
                upperWindows: [[0.6, 1.4, 2]],
              },
              6: { wall: yellow, paint: scarlet },
              7: { coat: cream, paint: '#2f869a' },
            },
          },
        ],
      ],
    },
    // 208 and 208a on the corner of the lane, with the lower house on their west side.
    {
      type: 'stoneBayRow',
      edge: 2,
      eaves: 6.2,
      ridge: 8.3,
      depth: 7,
      wall: grey,
      stackWall: grey,
      porch: 'none',
      keystone: false,
      gardenWall: pale,
      outrigger: false,
      rear: [5, 6, 'lean'],
      side: [5.4, 6.8, 'gable'],
      homes: [
        [
          'w136647982',
          'RL',
          {
            each: {
              0: { paint: ink, lintel: stone, bay: { top: 'battlement', paint: '#cbb891' } },
              1: { wall: pale, paint: navy, bay: false, lower: [[0.68, 1.75, 2]], loft: ['light'] },
            },
          },
        ],
      ],
    },
    // 220, double-fronted, with red window frames.
    {
      type: 'roundDoorRow',
      edge: 0,
      eaves: 5.3,
      ridge: 6.5,
      depth: 7.2,
      wall: dark,
      stackWall: dark,
      lintel: dark,
      frame: '#a9566a',
      sill: '#a9566a',
      panes: [1, 1],
      garden: 'paved',
      lower: [
        [0.2, 1.1, 1],
        [0.82, 1, 1],
      ],
      upperWindows: [
        [0.2, 1.1, 1],
        [0.53, 1, 1],
        [0.82, 1, 1],
      ],
      stack: 'both',
      stackRows: 1,
      pots: 4,
      outrigger: false,
      homes: [['w136647983', 'C', { paint: '#eeece4' }]],
    },
  ],
  blocks: [
    // Flats at 188 with a steep slate storey. The outline runs to a point in the east.
    [
      'w136647988',
      'mansardFlats',
      {
        front: 0,
        eaves: 5.3,
        ridge: 8,
        roof: 'mansard',
        knee: [2.1, 0.7],
        wall: buff,
        frame: '#4b5056',
        dormerWall: 'zinc:#4b5056',
        canopy: 'slab',
        slab: '#4b5056',
        door: '#4b5056',
        walls: { 0: ['wwww', 'wdwd'] },
      },
    ],
    // Flats on the corner and the long wing behind them, one roof running through both.
    [
      'w136647984',
      'courtFlats',
      {
        ...flats,
        front: 0,
        eaves: 5.9,
        ridge: 7.3,
        bars: [
          { at: [0, 26.3, 0, 8.3] },
          { at: [24.6, 34, -1.9, 8.3], ridges: 'across', eaves: 5.9, ridge: 8.4 },
        ],
        walls: { 0: ['wWwWwwWw', 'wWwDwwWw'], 2: ['W', 'W'], 4: ['w', 'D'], 5: ['ww', 'ww'] },
      },
    ],
    [
      'w301629107',
      'courtFlats',
      {
        ...flats,
        front: 1,
        eaves: 5.9,
        ridge: 8.3,
        walls: { 1: ['wWwwWwwWw', 'wWDwWwDWw'], 3: ['WwWwWwW', 'WwWwWwW'] },
      },
    ],
    // Three floors with a stair under a gable of its own.
    [
      'w136647973',
      'courtFlats',
      {
        ...flats,
        floors: 3,
        front: 0,
        eaves: 8.3,
        ridge: 10.1,
        walls: { 0: ['WwW...WwW', 'WwW...WwW', 'WwW...WwW'], 2: ['WwWwWwW'] },
        add: [
          {
            type: 'courtFlats',
            at: [10.2, 14.6, -3.9, 0],
            floors: 3,
            wall: buff,
            cover: 'concrete:#565a60',
            bands: [],
            eaves: 7.9,
            ridge: 9.3,
            ridges: 'across',
            gablePosts: false,
            walls: { 0: ['g', 'g', 'D'], 1: ['.'], 3: ['.'] },
          },
        ],
      },
    ],
    ['w136647986', 'courtFlats', { ...flats, front: 3, eaves: 5.4, ridge: 6.9 }],
    ['w136647974', 'courtFlats', { ...flats, front: 3, eaves: 5.3, ridge: 7 }],
    // One roof along the street and three gables behind it.
    [
      'w136647980',
      'courtFlats',
      {
        ...flats,
        front: 0,
        eaves: 5.6,
        ridge: 6.8,
        bars: [
          { at: [0, 14.4, 0, 4] },
          { at: [0, 4.8, 2, 10.5], ridges: 'across' },
          { at: [4.8, 9.6, 2, 10.5], ridges: 'across' },
          { at: [9.6, 14.4, 2, 10.5], ridges: 'across' },
        ],
      },
    ],
    ['w136647985', 'courtFlats', { ...flats, front: 0, eaves: 5.3, ridge: 7 }],
    // Carpenters Arms. A gabled house at the corner, a lower range along the road and flat
    // roofs over the rooms behind.
    [
      'w136651678',
      'councilFlats',
      {
        front: 0,
        floors: 2,
        storey: 2.75,
        eaves: 5.5,
        ridge: 8,
        wall: yellow,
        cover: 'slate:#66686c',
        trim: '#1f5a46',
        gutter: ink,
        lintel: stone,
        sill: '#1f5a46',
        frame: '#eeece4',
        glazing: 'top',
        door: '#54202a',
        canopy: 'none',
        stacks: [[5, 3.6, 2]],
        stackWall: yellow,
        bars: [
          { at: [-1.2, 5.4, 0, 8.6], ridges: 'along' },
          { at: [5.3, 15, 2.2, 9], ridges: 'along', ridge: 6.5 },
          { at: [1.2, 6.5, 8.4, 14.8], ridges: 'across', eaves: 4.7, ridge: 5.4 },
          { at: [6.4, 19, 8.8, 15], roof: 'flat', eaves: 2.9, ridge: 2.9 },
          { at: [1.2, 19, 14.6, 21.5], roof: 'flat', eaves: 2.9, ridge: 2.9 },
        ],
        walls: {
          0: ['w', 'W'],
          1: ['.', '.'],
          2: ['ww', '.W'],
          3: ['w.', 'dW'],
          13: ['w..w', 'w.dw'],
          14: ['.w.', '.w.'],
          15: ['w', 'w'],
        },
        sizes: { w: [0.95, 1.7, 1], W: [1.95, 1.55, 3] },
        add: [
          {
            type: 'store',
            at: [5.5, 6.85, 1.1, 2.9],
            eaves: 2.45,
            ridge: 2.45,
            wall: yellow,
            trim: '#1f5a46',
            door: '#54202a',
            walls: { 0: ['d'], 1: ['.'], 2: ['.'], 3: ['.'] },
          },
        ],
      },
    ],
    // Restaurant at 205, a former pub. Two floors to the street, one behind.
    [
      'w136023188',
      'councilFlats',
      {
        front: 9,
        floors: 2,
        storey: 2.7,
        eaves: 5.5,
        ridge: 6.7,
        wall: 'painted:#e5a72c',
        cover: 'slate:#66686c',
        lintel: 'painted:#e5a72c',
        sill: '#6a2f26',
        frame: '#6a2f26',
        trim: ink,
        gutter: ink,
        glazing: 'top',
        door: '#5f1f1f',
        canopy: 'none',
        stacks: [[6.2, 3.6, 0]],
        stackWall: yellow,
        bars: [
          { at: [-4.2, 7, 0, 7.4], ridges: 'along' },
          { at: [-4.2, 7, 7.2, 16.2], roof: 'flat', eaves: 5.2, ridge: 5.2, parapet: 0.12 },
          { at: [-4.6, 7, 16, 25.4], roof: 'flat', eaves: 2.8, ridge: 2.8 },
        ],
        walls: { 9: ['w.w', 'wDw'], 8: ['..w..w.w..', '.w..w..d..'] },
        sizes: { w: [1.15, 1.25, 1] },
      },
    ],
  ],
} satisfies StreetStudy
