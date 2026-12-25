import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Searle Street from Victoria Road to St Luke's Street: numbers 73 to 91 with Norwich
// Terrace of 1881 at the north end, 65 to 71, 76 to 88, and the houses behind them
// towards Hilda Street.
//
// Seen: agents' photographs of 75, 78, 84, 85, 86, 86a, 87, 88, 88a and 89 on the sold prices
//   pages of rightmove.co.uk, looked up in December 2026 and not dated there. The
//   order of doors and windows from 73 to 91 follows the overlap of four of them.
//   Conservation area appraisal of June 2012: gault brick on the pavement, slates, white
//   stone heads, sashes set 100 mm into the wall.
//   https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// Measured: eaves, ridges, rear wings and the loft of 83, Environment Agency 1 m height
//   survey flown on 11 December 2019. It has 65 at the corner a metre above the others.
//
// Estimates: 65 to 71 and 76, their doors, all backs and garden fences, the plan of 88a,
// whose outline is a bare triangle, and the small house between Hilda Street and the shops.
const grey = 'gault:#9f9070',
  dark = 'gault:#8f8268',
  pale = 'gault:#c4b48a',
  buff = 'gault:#bfa57a',
  pink = 'gault:#b58d72',
  stone = 'render:#e6e1d4',
  red = 'brick:#94604c'
const ink = '#26282a',
  navy = '#2b3f63',
  green = '#2f4b3a',
  scarlet = '#a3302c',
  brown = '#57352b'
const box: HomeChange = { loft: ['box'] }

export default {
  homes: [
    // South-west side, 73 at Hale Street to 91 at Arthur Street. Both corner houses have their
    // doors round the corner.
    {
      type: 'lintelRow',
      edge: 3,
      eaves: 5.9,
      ridge: 7.5,
      depth: 6.8,
      wall: grey,
      stackWall: grey,
      panes: [2, 2],
      heads: [2.55, 5.2],
      outrigger: { two: 3, one: 2, eaves: 4.8, ridge: 5.7 },
      upperWindows: [[0.7, 0.98, 1]],
      yard: { deep: 9, kind: 'fence', gate: 'none' },
      homes: [
        [
          'w144217624',
          'LLRLRLRLRR',
          {
            at: [2.9, 7.3, 11.7, 16.1, 20.6, 25.1, 29.6, 34.1, 38.6],
            each: {
              0: {
                doorStyle: 'none',
                doorLintel: false,
                frame: '#4d7a68',
                lower: [[0.52, 0.95, 1]],
                upperWindows: [[0.52, 0.9, 1]],
                stack: 'none',
                outrigger: false,
                rear: [5, 6.2, 'gable'],
              },
              1: { coat: 'render:#d8cbb0', lintel: 'render:#d8cbb0', frame: navy, paint: navy },
              2: { paint: brown },
              3: { paint: '#9c3560' },
              4: { paint: brown },
              5: { ...box, paint: scarlet },
              6: { paint: navy },
              7: { paint: '#7d8286' },
              8: { paint: ink },
              9: {
                wall: dark,
                doorStyle: 'none',
                doorLintel: false,
                stack: 'none',
                lower: [[0.62, 1.7, 2]],
                upperWindows: [[0.62, 0.98, 1]],
                outrigger: false,
              },
            },
          },
        ],
      ],
    },
    // 65 to 71 from the corner of St Luke's Street.
    {
      type: 'lintelRow',
      edge: 5,
      eaves: 5.7,
      ridge: 7.4,
      depth: 6.6,
      wall: grey,
      stackWall: grey,
      rear: 5,
      outrigger: false,
      homes: [
        [
          'w166456183',
          'RLRL',
          {
            at: [5, 10.4, 15.7],
            each: {
              0: { eaves: 6.3, ridge: 8.4, wall: dark, paint: green },
              1: { paint: ink },
              2: { paint: scarlet },
              3: { paint: navy },
            },
          },
        ],
      ],
    },
    // 76 at the other corner, with a low wing along St Luke's Street.
    {
      type: 'lintelRow',
      edge: 3,
      eaves: 5.6,
      ridge: 7.1,
      depth: 5.6,
      wall: dark,
      stackWall: dark,
      stack: 'door',
      upperWindows: [
        [0.2, 0.9, 1],
        [0.76, 0.98, 1],
      ],
      lower: [[0.72, 1.5, 2]],
      outrigger: false,
      homes: [['w175614798', 'R', { paint: navy }]],
    },
    {
      type: 'infill',
      road: 'w44961507',
      thrift: true,
      edge: 4,
      depth: 3.3,
      rear: false,
      eaves: 3.9,
      ridge: 5.1,
      floors: 1,
      wall: dark,
      cover: 'slate:#66686c',
      lower: [[0.7, 1, 1]],
      upperWindows: [],
      porch: 'none',
      stack: 'none',
      garden: 'paved',
      homes: [['w166456181', 'L', { paint: green }]],
    },
    // 78 to 84 with stone bays behind small gardens.
    {
      type: 'stoneBayRow',
      edge: 11,
      eaves: 5.6,
      ridge: 7.8,
      depth: 8,
      wall: dark,
      stackWall: dark,
      porch: 'none',
      keystone: false,
      gardenWall: grey,
      bay: { moulded: true },
      upperWindows: [
        [0.22, 0.8, 1],
        [0.7, 1.05, 1],
      ],
      rear: [5, 6, 'lean'],
      outrigger: false,
      yard: { deep: 14, kind: 'fence', gate: 'left' },
      homes: [
        [
          'w166456179',
          'RLRL',
          { each: { 0: { paint: green }, 1: { paint: ink }, 2: { paint: navy }, 3: { paint: '#9c3560' } } },
        ],
      ],
    },
    // 86, a brick house of about 1990 with a long slate lean-to over the carport and the door.
    {
      type: 'infill',
      thrift: true,
      edge: 5,
      setBack: 2.2,
      depth: 8.4,
      eaves: 4.7,
      ridge: 6.6,
      wall: pink,
      cover: 'slate:#66686c',
      gutter: ink,
      frame: '#eeece4',
      doorStyle: 'none',
      porch: 'none',
      stack: 'none',
      lower: [],
      upperWindows: [],
      dormers: [[0.62, 1.7, 2]],
      dormerWall: 'zinc:#4b5056',
      loft: ['lights'],
      garden: 'open',
      add: [
        {
          at: [0, 2.9, -2.2, 0],
          wing: { eaves: 2.5, ridge: 3.6, roof: 'lean', wall: buff, open: 2.15 },
        },
        {
          at: [0, 0.3, -2.2, -1.9],
          wing: { eaves: 2.3, wall: buff, walls: { front: {}, left: {}, right: {} } },
        },
        {
          at: [2.9, 9.4, -2.2, 0],
          wing: {
            eaves: 2.5,
            ridge: 3.6,
            roof: 'lean',
            wall: buff,
            walls: {
              front: {
                door: 0.13,
                lower: [
                  [0.48, 1, 1],
                  [0.84, 0.8, 1, 2.3, 2.1],
                ],
              },
            },
          },
        },
      ],
      homes: [['w166456155', 'L', { paint: ink }]],
    },
    // 86a and the house beside it look at Hilda Street over a gravel court.
    {
      type: 'infill',
      road: 'w3994570',
      thrift: true,
      edge: 1,
      depth: 8.1,
      eaves: 5.2,
      ridge: 6.9,
      wall: buff,
      sides: pink,
      cover: 'slate:#66686c',
      porch: 'none',
      stack: 'none',
      lower: [[0.7, 1.1, 2]],
      upperWindows: [
        [0.22, 1.05, 2],
        [0.76, 1.05, 2],
      ],
      garden: 'open',
      paving: 'gravel',
      drive: 'full',
      homes: [['w175574480', 'L', { paint: ink }]],
    },
    // 88 on the corner of Hilda Street, behind a tall hedge.
    {
      type: 'stoneBayRow',
      edge: 2,
      eaves: 5.6,
      ridge: 7.9,
      wall: dark,
      stackWall: dark,
      porch: 'round',
      lintel: red,
      arch: 'segment',
      keystone: false,
      gutter: ink,
      bay: { paint: '#cbb891', moulded: true },
      stack: 'far',
      pots: 4,
      stackRows: 1,
      garden: 'hedge',
      plot: 3.5,
      outrigger: false,
      fences: [['hedge', [1.6, -2.4], [3.5, -0.35], 1.9]],
      homes: [['w166456163', 'L', { paint: navy }]],
    },
    {
      type: 'infill',
      road: 'w3994570',
      thrift: true,
      edge: 0,
      floors: 1,
      eaves: 4,
      ridge: 5.1,
      wall: pale,
      cover: 'slate:#66686c',
      porch: 'none',
      stack: 'none',
      lower: [[0.7, 1.1, 2]],
      upperWindows: [],
      garden: 'open',
      homes: [['w175574481', 'L', { paint: green }]],
    },
  ],
  blocks: [
    // 88a. The outline ends in a point, so the walls follow it and one slope leans on 88.
    [
      'w175574479',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 4.7,
        ridge: 6.3,
        wall: grey,
        cover: 'slate:#66686c',
        lintel: grey,
        trim: ink,
        gutter: ink,
        door: scarlet,
        canopy: 'none',
        walls: { 2: ['w.....', 'd..s..'], 0: ['.w.', '...'] },
        sizes: { w: [0.9, 1.35, 1], s: [0.45, 1, 1] },
      },
    ],
  ],
} satisfies StreetStudy
