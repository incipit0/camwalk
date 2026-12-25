import type { HomeRow } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Lyndewode Road from Mawson Road to Tenison Road: 17 to 31 and 20 to 44, the house on the corner of
// Mawson Road, and 110 and 112 Mawson Road. 124 Tenison Road shares its roof with number 44.
//
// Seen: photographs of 3 and 11 May 2020 on the house pages of Capturing Cambridge, for every pair
// but number 44 and the corner house. They show the bays, gables, dormers, arches, paint and front
// walls. The house numbers follow the positions given on the same pages.
// Measured: eaves, ridges, gables, side parts and rear wings, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Estimates: the front of number 44, of which only the curved gables show (they are drawn straight),
// the corner house and its annexe apart from their roofs, all backs, and door colours which no
// photograph shows.
const gault = 'gault:#a08f6b',
  yellow = 'gault:#b8a273',
  red = 'brick:#94503c',
  stacks = 'brick:#7f4837',
  dark = 'gault:#93835f'
const ochre = '#d2bd8d',
  cream = '#e9e2cd',
  white = '#eceae3',
  black = '#26282a'
const stone = (paint: `#${string}`) =>
  ({ paint, base: `render:${paint}`, apron: `render:${paint}`, roundels: false }) as const
/** Half of the wing which two homes share behind their party wall. The left home has its door at the right. */
const wing = (
  door: 'L' | 'R',
  wide: number,
  half: number,
  from: number,
  to: number,
  eaves: number,
  ridge: number
) => {
  const at: [number, number, number, number] =
    door === 'R' ? [wide - half, wide, from, to] : [0, half, from, to]
  const under: [number, number] = door === 'R' ? [wide - half, wide + half] : [-half, half]
  return { at, under, wing: { eaves, ridge, roof: 'gable' as const } }
}

/** Tile hanging between the windows of a brick bay. */
const tiles = { eaves: 4.55, roof: 'flat', open: 2.9, wall: 'tile:#85483a' } as const

/** Dark gault pair with stone bays and two round doors in the middle. */
const pair = {
  type: 'stoneBayVilla',
  thrift: true,
  road: 'w3241048',
  wall: gault,
  quoins: red,
  lintel: red,
  arch: 'segment',
  bandAt: [],
  dentil: red,
  trim: '#3a3b3a',
  gutter: '#2f3132',
  stackWall: stacks,
  stackHigh: 1.5,
  outrigger: false,
  garden: 'wall',
  gardenWall: 'gault:#a8976f',
} satisfies Partial<HomeRow>
/** Broad hipped pair with the bays beside the party wall and the doors at the outer ends. */
const outer = {
  ...pair,
  roof: 'hip',
  quoins: false,
  lintel: 'render:#d2bd8d',
  arch: 'flat',
  dentil: undefined,
  crested: true,
  stackWall: dark,
} satisfies Partial<HomeRow>

export default {
  homes: [
    // Numbers 17 and 19: tile-hung gables on white brackets over bays with a tiled panel. The doors
    // stand back between the two fronts.
    {
      ...pair,
      quoins: false,
      dentil: undefined,
      keystone: false,
      porch: 'lean',
      hood: 'slate:#5f5a58',
      doorStyle: 'half',
      roof: 'gable',
      eaves: 7.2,
      ridge: 10.4,
      ridgeAt: 7,
      depth: 14,
      rearEaves: 7,
      bay: false,
      upperWindows: [],
      glazing: 'top',
      stack: 'far',
      stackWall: dark,
      paint: black,
      homes: [
        [
          'w134707027',
          'R',
          {
            edge: [1, 3],
            door: 0.76,
            gables: [{ at: 0.61, wide: 4.9, out: 3.1, low: 7.2, top: 9.3, wall: 'tile:#85483a' }],
            front: { eaves: 7.2, roof: 'flat', walls: { front: {}, right: {} } },
            side: { eaves: 5.4, ridge: 7.2, roof: 'lean' },
            rear: 3.3,
            add: [
              {
                at: [0.9, 3.9, -3.05, -2.4],
                wing: {
                  eaves: 6.95,
                  roof: 'flat',
                  wall: gault,
                  walls: { front: { lower: [[0.5, 2.5, 4, 2.75, 2]], upper: [[0.5, 2.5, 4, 6.2, 1.6]] } },
                },
              },
              { at: [0.9, 3.9, -3.11, -3.05], wing: tiles },
            ],
          },
        ],
        [
          'w1505611858',
          'L',
          {
            edge: [9, 1],
            // The map leaves too little room for a door here, so it is in the side of the recess.
            doorStyle: 'none',
            gables: [{ at: 0.58, wide: 5.2, out: 3.1, low: 7.2, top: 9.3, wall: 'tile:#85483a' }],
            front: { eaves: 7.2, roof: 'flat', walls: { front: {}, left: { door: 0.55 } } },
            side: { eaves: 5.6, ridge: 7.2, roof: 'lean' },
            add: [
              {
                at: [2, 5, -3.05, -2.5],
                wing: {
                  eaves: 6.95,
                  roof: 'flat',
                  wall: gault,
                  walls: { front: { lower: [[0.5, 2.5, 4, 2.75, 2]], upper: [[0.5, 2.5, 4, 6.2, 1.6]] } },
                },
              },
              { at: [2, 5, -3.11, -3.05], wing: tiles },
              { at: [6.2, 8.6, 0.2, 4.1], wing: { eaves: 2.8, garage: true, paint: '#6e2630' } },
            ],
          },
        ],
      ],
    },
    // Number 19a on the corner. Its door is under a red arch in the end wall to Mawson Road.
    {
      ...pair,
      roof: 'gable',
      cover: 'plain:#7d4b3a',
      eaves: 7.6,
      ridge: 11,
      ridgeAt: 5,
      depth: 10.4,
      rear: [
        [2, 7.4],
        [9, 3.8],
      ],
      doorStyle: 'none',
      heads: [2.75, 6.05],
      tall: [2, 1.8],
      bay: { wide: 2.7, out: 0.85, top: 'parapet', at: 0.21, twin: true, ...stone(ochre) },
      dormers: [
        { at: 0.21, wide: 1.7, lights: 1, high: 1.4, up: 0.35, wall: gault },
        { at: 0.79, wide: 1.7, lights: 1, high: 1.4, up: 0.35, wall: gault },
      ],
      dentil: undefined,
      upperWindows: [],
      stack: 'both',
      pots: 2,
      garden: 'privet',
      gardenWall: red,
      paint: '#e4e2da',
      homes: [
        [
          'w134707029',
          'C',
          {
            door: 9.85,
            edge: 6,
            walls: {
              right: {
                door: 0.52,
                lower: [[0.73, 0.75, 1]],
                upper: [
                  [0.52, 0.6, 1],
                  [0.8, 0.85, 1],
                ],
                gable: [[0.6, 0.7, 1]],
              },
              left: {},
            },
          },
        ],
      ],
    },
    // The house on the other corner of Mawson Road, with one broad gable to Lyndewode Road.
    {
      ...pair,
      roof: 'gable',
      eaves: 7.3,
      ridge: 10.1,
      ridgeAt: 6.3,
      depth: 11.4,
      heads: [2.75, 5.95],
      tall: [1.95, 1.8],
      finial: '#8f4c3a',
      bay: false,
      doorStyle: 'half',
      porch: 'round',
      stack: 'both',
      upperWindows: [[0.12, 0.8, 1]],
      garden: 'wall',
      flank: 'wall',
      homes: [
        [
          'w134707042',
          'L',
          {
            edge: [7, 1],
            paint: '#33493d',
            front: { eaves: 7.3, roof: 'flat', walls: { front: {} } },
            gables: [{ at: 0.6, wide: 6.1, out: 1.9, low: 7.3, top: 9.9, window: [0.85, 1, 1.2, 0.8] }],
            add: [
              {
                at: [4.4, 7.4, -2.6, -1.85],
                wing: {
                  eaves: 6.9,
                  roof: 'flat',
                  wall: `render:${white}`,
                  walls: { front: { lower: [[0.5, 2.3, 3, 2.75, 1.95]], upper: [[0.5, 2.3, 3, 5.95, 1.8]] } },
                },
              },
            ],
          },
        ],
      ],
    },
    // The two-storey annexe behind it stands on Mawson Road.
    {
      ...pair,
      type: 'stoneBayRow',
      road: 'w143954794',
      quoins: false,
      roof: 'gable',
      eaves: 5.7,
      ridge: 7.3,
      bay: false,
      porch: 'none',
      doorStyle: 'half',
      paint: '#33493d',
      stack: 'none',
      lower: [
        [0.2, 0.9, 1],
        [0.8, 0.9, 1],
      ],
      upperWindows: [
        [0.2, 0.9, 1],
        [0.5, 0.9, 1],
        [0.8, 0.9, 1],
      ],
      garden: 'paved',
      homes: [['w134707036', 'C', { edge: 2 }]],
    },
    // Numbers 21 and 23, then 29 and 31: painted bays, a brick gable on the roof over each, and round
    // windows over the doors.
    {
      ...pair,
      roof: 'gable',
      eaves: 7.7,
      ridge: 10.1,
      ridgeAt: 4.5,
      heads: [2.75, 6.05],
      tall: [1.95, 1.8],
      crested: true,
      upstand: '#a08f6b',
      bay: { wide: 3, out: 0.85, top: 'parapet', at: 0.67, ...stone(white) },
      gables: [{ wide: 2.7, low: 8.1, top: 9.95, wall: gault, window: [0.85, 1, 1.15, 0.45] }],
      upperWindows: [[0.13, 0.75, 1]],
      stack: 'far',
      homes: [
        ['w134707031', 'R', { edge: 3, paint: '#27506b', add: [wing('R', 6.9, 3.6, 9, 16.5, 6.2, 8.6)] }],
        [
          'w430553288',
          'L',
          {
            edge: 3,
            paint: black,
            bay: { top: 'battlement' },
            add: [wing('L', 6.9, 3.6, 9, 16.5, 6.2, 8.6)],
          },
        ],
        [
          'w134707030',
          'R',
          {
            edge: 3,
            paint: '#dcd9cf',
            ridge: 9.6,
            trim: white,
            bay: stone(cream),
            gables: [{ wide: 2.7, low: 8, top: 9.45, wall: gault, window: [0.85, 1, 1, 0.4] }],
            garden: 'hedge',
            add: [wing('R', 7, 3.6, 9, 12.7, 5.7, 7.4)],
          },
        ],
        [
          'w430553322',
          'L',
          {
            edge: 3,
            paint: '#cfd2cf',
            ridge: 9.6,
            trim: white,
            bay: { ...stone('#dfcfc0'), top: 'battlement' },
            gables: [{ wide: 2.7, low: 8, top: 9.45, wall: gault, window: [0.85, 1, 1, 0.4] }],
            garden: 'rail',
            add: [wing('L', 7, 3.6, 9, 12.7, 5.7, 7.4)],
          },
        ],
      ],
    },
    // Numbers 25 and 27: square stone bays with a white sash dormer behind each parapet.
    {
      ...pair,
      quoins: false,
      dentil: undefined,
      roof: 'gable',
      lintel: 'render:#d2bd8d',
      arch: 'flat',
      porch: 'none',
      doorStyle: 'long',
      doorLintel: true,
      eaves: 7.4,
      ridge: 9.8,
      ridgeAt: 4.6,
      heads: [2.75, 5.95],
      tall: [1.95, 1.75],
      bay: { shape: 'square', wide: 2.9, out: 0.85, top: 'parapet', at: 0.7, lights: 3, ...stone(ochre) },
      dormers: [{ at: 0.7, wide: 1.6, lights: 2, high: 1.3, up: 0.3, roof: 'hip', wall: 'tile:#66686c' }],
      upperWindows: [[0.15, 0.95, 1]],
      loft: ['light'],
      stack: 'far',
      garden: 'privet',
      homes: [
        ['w134707035', 'R', { edge: 3, paint: white, add: [wing('R', 6.2, 3.3, 9.5, 15, 5.8, 7.6)] }],
        ['w430553300', 'L', { edge: 3, paint: '#4f7f86', add: [wing('L', 6.2, 3.3, 9.5, 15, 5.8, 7.6)] }],
      ],
    },
    // Numbers 22 and 20: a steep roof runs back over each house, and the doors are in the lower side parts.
    {
      ...pair,
      quoins: false,
      dentil: undefined,
      roof: 'gable',
      ridges: 'each',
      eaves: 6.8,
      ridge: 9.2,
      heads: [2.7, 5.8],
      tall: [1.85, 1.65],
      lintel: `render:${white}`,
      arch: 'flat',
      doorStyle: 'none',
      bay: {
        shape: 'square',
        wide: 2.5,
        out: 0.55,
        at: 0.72,
        top: 'hood',
        walls: gault,
        lights: 2,
        paint: white,
      },
      hood: white,
      gableWindows: [[0.55, 0.85, 1, 8.15, 1.1]],
      upperWindows: [[0.2, 0.95, 1]],
      lower: [[0.2, 0.95, 1]],
      stack: 'none',
      homes: [
        [
          'w430553286',
          'L',
          {
            door: -1.2,
            edge: 1,
            add: [
              {
                at: [-2.4, 0, 4, 9.5],
                wing: {
                  eaves: 5.6,
                  ridge: 7,
                  roof: 'lean',
                  paint: '#33493d',
                  walls: { front: { door: 0.5, upper: [[0.5, 0.8, 1]] } },
                },
              },
              { at: [0, 2.6, 9.5, 14.4], wing: { eaves: 5.8, ridge: 6.8, roof: 'gable' } },
            ],
          },
        ],
        [
          'w134700804',
          'R',
          {
            door: -0.9,
            edge: 1,
            add: [
              {
                at: [6.6, 8.4, 4, 9.5],
                wing: {
                  eaves: 5.4,
                  ridge: 6.9,
                  roof: 'lean',
                  paint: black,
                  walls: { front: { door: 0.5, upper: [[0.5, 0.8, 1]] } },
                },
              },
              { at: [4, 6.6, 9.5, 15.5], wing: 3.5 },
            ],
            // The left half of the ground floor lies behind the low wing.
            walls: {
              rear: {
                lower: [[0.74, 1.15]],
                upper: [
                  [0.3, 1.25],
                  [0.75, 0.8],
                ],
              },
            },
          },
        ],
      ],
    },
    // Numbers 26 and 24: timber bays from corner to corner and timbered dormers of nearly full height.
    {
      ...outer,
      eaves: 7.3,
      ridge: 9.3,
      depth: 10.1,
      crested: false,
      heads: [2.7, 5.9],
      tall: [1.9, 1.7],
      lintel: gault,
      arch: 'segment',
      doorStyle: 'none',
      bay: {
        shape: 'square',
        wide: 2.7,
        out: 0.75,
        at: 0.73,
        top: 'hip',
        lights: 3,
        pier: 0,
        moulded: false,
        base: gault,
        paint: white,
        apron: 'board:#e6e2d4',
      },
      gables: [{ at: 0.73, wide: 2.5, low: 8, top: 9.2, wall: 'tile:#66686c', window: [1, 2, 0.95, 0.35] }],
      upperWindows: [[0.28, 1.1, 2]],
      lower: [[0.28, 1.1, 2]],
      stack: 'far',
      stackHigh: 1.6,
      homes: [
        [
          'w430553296',
          'L',
          {
            door: -0.8,
            edge: 1,
            paint: white,
            walls: { left: { door: 0.45, upper: [[0.3, 0.8, 1]] } },
            add: [{ at: [0.6, 4.2, 10.1, 16.4], wing: 3.7 }],
          },
        ],
        [
          'w134700806',
          'R',
          {
            edge: 1,
            paint: '#33493d',
            frame: '#3b5246',
            bay: { paint: '#3b5246', apron: 'board:#8d8a66' },
            garden: 'wall',
            drive: 'side',
            paving: 'block',
            walls: { right: { door: 0.55, upper: [[0.7, 0.8, 1]] } },
            add: [
              { at: [4.4, 8, 10.1, 16.4], wing: 3.7 },
              {
                at: [9.1, 11.7, 9, 14.5],
                wing: { eaves: 2.4, ridge: 3.3, roof: 'gable', garage: true, paint: white },
              },
            ],
          },
        ],
      ],
    },
    // Numbers 30 and 28: a gable with white openwork over each stone bay.
    {
      ...pair,
      roof: 'gable',
      band: red,
      bandAt: [3.05, 6.4],
      trim: white,
      crested: true,
      finial: '#8f4c3a',
      eaves: 7.1,
      ridge: 9.95,
      ridgeAt: 5,
      depth: 9.6,
      rear: [5.1, 6.2, 'lean'],
      heads: [2.75, 5.95],
      tall: [1.95, 1.8],
      bay: { wide: 2.9, out: 0.85, top: 'parapet', at: 0.6, ...stone(ochre), roundels: true },
      gables: [{ wide: 5, low: 7.1, top: 9.75, timber: white, window: [0.8, 1, 1.25, 0.55] }],
      upperWindows: [[0.13, 0.8, 1]],
      stack: 'middle',
      garden: 'privet',
      gardenWall: red,
      homes: [
        ['w430553318', 'R', { edge: 1, paint: '#33493d' }],
        ['w134700799', 'L', { edge: 1, paint: black }],
      ],
    },
    // Numbers 34 and 32, then 38 and 36: stone arches at the outer ends and small white dormers.
    {
      ...outer,
      eaves: 7.65,
      ridge: 9.9,
      depth: 9.6,
      heads: [2.75, 6.05],
      tall: [1.95, 1.8],
      bay: { wide: 2.8, out: 0.85, top: 'parapet', at: 0.7, ...stone(ochre) },
      dormers: [{ at: 0.7, wide: 1.5, lights: 2, high: 0.95, up: 0.45, roof: 'hip', wall: `render:${white}` }],
      upperWindows: [[0.14, 0.95, 1]],
      stack: 'far',
      homes: [
        [
          'w430553346',
          'L',
          { edge: 1, paint: '#a9b0a2', garden: 'privet', add: [{ at: [0.2, 3.2, 9.6, 14], wing: 3.1 }] },
        ],
        ['w134700797', 'R', { edge: 1, paint: '#2c2f45', add: [{ at: [4.2, 7, 9.6, 14.5], wing: 3.1 }] }],
        [
          'w430553358',
          'L',
          {
            edge: 1,
            wall: yellow,
            ridge: 10.1,
            depth: 9.9,
            paint: '#33493d',
            bay: { top: 'battlement' },
            garden: 'privet',
            add: [{ at: [0.2, 3.6, 9.9, 14.8], wing: 3.2 }],
          },
        ],
        [
          'w134700798',
          'R',
          {
            edge: 1,
            wall: yellow,
            ridge: 10.1,
            depth: 9.9,
            paint: '#2f4d9a',
            bay: { top: 'battlement' },
            drive: 'side',
            paving: 'block',
            add: [{ at: [4.4, 7.4, 9.9, 14.6], wing: 3.2 }],
            walls: {
              rear: {
                lower: [[0.74, 1.15]],
                upper: [
                  [0.3, 1.25],
                  [0.75, 0.8],
                ],
              },
            },
          },
        ],
      ],
    },
    // Numbers 42 and 40: square stone bays side by side under brick gables, and lower wings with the doors.
    {
      ...outer,
      eaves: 7.7,
      ridge: 10,
      depth: 10.3,
      heads: [2.75, 6.05],
      tall: [1.95, 1.8],
      doorStyle: 'none',
      bay: { shape: 'square', wide: 2.8, out: 0.85, at: 0.73, top: 'parapet', lights: 3, ...stone(ochre) },
      gables: [{ at: 0.73, wide: 2.7, low: 8.1, top: 9.85, wall: gault, window: [0.85, 1, 1.15, 0.45] }],
      upperWindows: [[0.22, 0.85, 1]],
      lower: [[0.22, 0.85, 1]],
      stack: 'far',
      garden: 'privet',
      homes: [
        [
          'w430553377',
          'L',
          {
            door: -0.95,
            edge: 1,
            add: [
              {
                at: [-1.9, 0, 3.6, 10.3],
                wing: {
                  eaves: 7.5,
                  ridge: 9.4,
                  roof: 'hip',
                  paint: '#33493d',
                  walls: { front: { door: 0.5, upper: [[0.5, 0.8, 1]] } },
                },
              },
            ],
          },
        ],
        [
          'w134700796',
          'R',
          {
            door: -1.05,
            edge: 1,
            add: [
              {
                at: [6.6, 8.6, 3.6, 10],
                wing: {
                  eaves: 5.7,
                  ridge: 7.6,
                  roof: 'hip',
                  paint: '#4f7f86',
                  walls: { front: { door: 0.5, upper: [[0.5, 0.8, 1]] } },
                },
              },
            ],
          },
        ],
      ],
    },
    // 124 Tenison Road and number 44: pale brick with red courses. The door and the bay of 124 are in its
    // end wall to Tenison Road.
    {
      ...pair,
      wall: yellow,
      sides: yellow,
      quoins: false,
      dentil: undefined,
      roof: 'gable',
      lintel: 'render:#cbb98e',
      arch: 'flat',
      band: red,
      bandAt: [3.1, 6.1, 6.5],
      eaves: 7.4,
      ridge: 10.1,
      ridgeAt: 6,
      rearEaves: 6.2,
      depth: 11.5,
      heads: [2.7, 5.85],
      tall: [1.9, 1.5],
      stackWall: dark,
      stackHigh: 1.3,
      homes: [
        [
          'w134700793',
          'L',
          {
            edge: 1,
            doorStyle: 'none',
            paint: black,
            bay: { wide: 2.6, out: 0.75, storeys: 1, top: 'parapet', at: 0.4, ...stone(ochre) },
            gables: [{ at: 0.4, wide: 3.4, low: 7.5, top: 9.6, wall: yellow, window: [0.7, 1, 0.9, 0.5] }],
            upperWindows: [
              [0.8, 0.85, 1],
              [0.4, 1.6, 2],
            ],
            lower: [[0.8, 0.85, 1]],
            stack: 'none',
            flank: 'wall',
            walls: {
              left: {
                door: 0.52,
                lower: [[0.32, 0.6, 1]],
                upper: [
                  [0.34, 0.85, 1],
                  [0.52, 0.85, 1],
                  [0.8, 0.8, 1],
                ],
                gable: [[0.62, 0.85, 1]],
                bay: { shape: 'canted', storeys: 1, wide: 2.1, out: 0.65, top: 'hip', at: 0.81, paint: ochre },
              },
            },
          },
        ],
        [
          'w251670724',
          'L',
          {
            edge: 1,
            paint: '#33493d',
            bay: { wide: 2.7, out: 0.8, top: 'parapet', at: 0.72, ...stone(ochre) },
            gables: [
              { at: 0.72, wide: 3.4, low: 7.5, top: 9.6, wall: yellow, window: [0.7, 1, 0.9, 0.5] },
              { at: 0.14, wide: 2, low: 7.5, top: 8.9, wall: yellow },
            ],
            upperWindows: [[0.14, 0.8, 1]],
            stack: 'both',
          },
        ],
      ],
    },
    // 112 and 110 Mawson Road: stone bays with a brick panel and a slate top, and slate dormers.
    {
      ...pair,
      road: 'w143954794',
      wall: gault,
      roof: 'gable',
      quoins: false,
      band: red,
      bandAt: [3.05, 5.2, 6.2],
      dentil: undefined,
      porch: 'none',
      doorStyle: 'panel',
      eaves: 7,
      ridge: 9,
      ridgeAt: 4,
      heads: [2.7, 5.9],
      tall: [1.9, 1.75],
      bay: { wide: 2.7, out: 0.75, top: 'hip', at: 0.72, paint: ochre, base: 'render:#d2bd8d', apron: gault },
      dormers: [{ at: 0.72, wide: 1.6, lights: 2, high: 0.95, up: 0.45, wall: 'tile:#66686c' }],
      upperWindows: [[0.15, 0.8, 1]],
      stack: 'far',
      stackWall: dark,
      garden: 'rail',
      homes: [
        [
          'w134824038',
          'RL',
          {
            edge: 0,
            each: {
              0: { paint: '#4f7f86', add: [wing('R', 6.6, 3.4, 8.1, 14, 6, 8)] },
              1: {
                paint: white,
                bay: { paint: white, base: `render:${white}` },
                add: [wing('L', 6.6, 3.4, 8.1, 14, 6, 8)],
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
