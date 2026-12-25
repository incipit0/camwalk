import type { StreetStudy } from '../streetStudies'

// Glisson Road from Gresham Road to Lyndewode Road and on to Cambridge Place: numbers 18, 20, 24, 26,
// 28 and 31 to 41. Number 25, the old warehouse, has a model.
//
// Seen: photographs of April and May 2020 on the house pages of Capturing Cambridge, for numbers 18,
// 20, 28, 31 to 37, 39 and 41. They show bays, gables, turrets, red dressings, doors, solar panels and
// front gardens. The house numbers follow the positions on the same pages.
// Measured: eaves, ridges and rear parts, from the Environment Agency 1 m height survey flown on
// 11 December 2019.
//
// Estimates: the front of number 24, of 1903. Only its red brick, white mullioned windows and hipped
// slates show at the edge of a photograph. The Highsett terrace, by Eric Lyons for Span about 1960,
// has a measured height and an estimated front. Backs and garden depths are estimates too, and the round
// heads of the small middle windows are drawn as flat arches.
const gault = 'gault:#958b72',
  pale = 'gault:#b0a47f',
  red = 'brick:#94604c',
  south = 'w43868018'
const white = '#eceae3',
  ochre = '#cda873',
  greige = '#ddd0b0'
const stone = (paint: `#${string}`) => ({ paint, base: `render:${paint}`, apron: `render:${paint}` }) as const

/** Gault pair with a steep gable and a tall stone bay on each outer half, round doors in the middle. */
const pair = {
  type: 'stoneBayVilla',
  thrift: true,
  outrigger: false,
  roof: 'hip',
  eaves: 7.2,
  ridge: 9.6,
  wall: gault,
  quoins: red,
  lintel: red,
  arch: 'segment',
  band: red,
  bandAt: [3.05],
  dentil: red,
  trim: '#6b4a3c',
  gutter: '#2f3132',
  heads: [2.75, 5.95],
  tall: [1.95, 1.8],
  upperWindows: [[0.13, 0.75, 1]],
  stackWall: 'brick:#94604c',
  stackHigh: 1.7,
  garden: 'privet',
  gardenWall: 'gault:#b0a47f',
} satisfies Partial<import('../homeTypes').HomeRow>
/** Lower pair with slate turrets over tall bays. */
const turrets = {
  type: 'turretVilla',
  thrift: true,
  outrigger: false,
  wall: gault,
  quoins: red,
  lintel: red,
  arch: 'gauged',
  band: red,
  dentil: red,
  heads: [2.65, 5.55],
  tall: [1.85, 1.7],
  porch: 'none',
  doorStyle: 'panel',
  doorLintel: true,
  upperWindows: [[0.17, 0.95, 1]],
  stack: 'far',
  garden: 'hedge',
  piers: 'cap',
  gardenWall: red,
} satisfies Partial<import('../homeTypes').HomeRow>

export default {
  homes: [
    // Numbers 20 and 18.
    {
      ...pair,
      road: south,
      bay: { wide: 3.1, out: 0.9, top: 'parapet', roundels: true, at: 0.67, ...stone(ochre) },
      gables: [{ wide: 5.5, top: 9.5, window: [0.85, 1, 1.15, 0.75] }],
      piers: 'cap',
      homes: [
        ['w430553272', 'R', { edge: 2, paint: '#27335c' }],
        ['w134799588', 'L', { edge: 2, paint: '#2f6a68' }],
      ],
    },
    // Numbers 28 and 26, then number 24 in the same outline: red brick under a hipped roof. A low part
    // set back from the road joins them.
    {
      ...pair,
      homes: [
        [
          'w134822937',
          'RLC',
          {
            edge: [6, 10],
            fill: true,
            at: [7.2, 14.6],
            each: {
              0: {
                depth: 8.7,
                rear: false,
                paint: '#232527',
                garden: 'wall',
                bay: { wide: 3.1, lights: 2, top: 'parapet', at: 0.64, ...stone(greige), apron: gault },
                gables: [{ wide: 5, top: 9.5, window: [0.8, 1, 1.1, 0.8] }],
                eaves: 7,
                ridge: 9.6,
              },
              1: {
                depth: 8.7,
                rear: false,
                paint: '#232527',
                garden: 'wall',
                bay: { wide: 3.1, lights: 2, top: 'parapet', at: 0.64, ...stone(greige), apron: gault },
                gables: [{ wide: 5, top: 9.5, window: [0.8, 1, 1.1, 0.8] }],
                eaves: 7,
                ridge: 9.6,
              },
              2: {
                main: [3.7, 24],
                side: false,
                depth: 10.4,
                rear: false,
                eaves: 7.5,
                ridge: 10.3,
                wall: 'brick:#94604c',
                quoins: false,
                dentil: 'brick:#94604c',
                lintel: 'render:#e4ded0',
                arch: 'flat',
                keystone: false,
                band: 'render:#e4ded0',
                bandAt: [3.3],
                trim: white,
                glazing: 'plain',
                bay: {
                  shape: 'canted',
                  storeys: 2,
                  wide: 3.2,
                  out: 0.8,
                  top: 'hip',
                  lights: 3,
                  paint: white,
                  base: 'brick:#94604c',
                  apron: 'brick:#94604c',
                  moulded: false,
                  at: 0.3,
                },
                door: 13.4,
                footway: 5.5,
                porch: 'hood',
                doorStyle: 'fan',
                paint: '#2c3b34',
                heads: [2.75, 5.9],
                lower: [
                  [0.7, 1.9, 3],
                  [0.86, 1.9, 3],
                ],
                upperWindows: [
                  [0.47, 1.3, 2],
                  [0.62, 1.3, 2],
                  [0.76, 1.9, 3],
                  [0.9, 1.3, 2],
                ],
                stack: 'far',
                add: [
                  { at: [0, 3.7, 4.2, 8.8], wing: { eaves: 5, roof: 'flat', wall: gault } },
                  { at: [3.8, 13, 10.4, 13.1], wing: [5.2, 6.6, 'lean'] },
                ],
              },
            },
          },
        ],
      ],
    },
    // Numbers 31 and 33: white bays, dormers in the slates and solar panels on 33.
    {
      ...turrets,
      eaves: 6.7,
      ridge: 8.8,
      rear: [5.2, 7.6, 'gable'],
      depth: 8.4,
      roof: ['gable', 'gable'],
      bay: { wide: 2.8, rise: 1.15, ...stone(white), apron: gault, base: gault, moulded: false },
      dormers: [{ at: 0.42, wide: 1.2, lights: 3, high: 0.55, up: 0.75, roof: 'hip' }],
      homes: [
        [
          'w134811799',
          'RL',
          { edge: 2, each: { 0: { paint: '#26282a' }, 1: { paint: '#2a86b4', loft: ['solar'] } } },
        ],
      ],
    },
    // Numbers 35 and 37: low square bays and one lintel over both red doors.
    {
      type: 'battlementVilla',
      thrift: true,
      outrigger: false,
      eaves: 6.2,
      ridge: 8.2,
      depth: 8.2,
      rear: [5.6, 7.1, 'gable'],
      wall: pale,
      band: pale,
      dentil: pale,
      keystone: false,
      lintel: 'render:#cda873',
      arch: 'flat',
      heads: [2.65, 5.5],
      tall: [1.85, 1.65],
      porch: 'none',
      doorStyle: 'long',
      doorHead: 'render:#cda873',
      paint: '#a3262b',
      bay: {
        shape: 'square',
        wide: 2.6,
        out: 0.75,
        top: 'parapet',
        roundels: true,
        lights: 3,
        ...stone(ochre),
        base: pale,
      },
      upperWindows: [
        [0.17, 0.8, 1],
        [0.7, 1.75, 2],
      ],
      stackWall: pale,
      garden: 'privet',
      gardenWall: pale,
      homes: [['w134811795', 'RL', { edge: 2 }]],
    },
    // Numbers 39 and 41: stone bays with brick between the floors, below slate turrets.
    {
      ...turrets,
      eaves: 6.8,
      ridge: 8.9,
      depth: 8.6,
      rear: [5.3, 6.6, 'gable'],
      bay: { wide: 2.6, rise: 1.15, ...stone(ochre), apron: gault, base: gault, moulded: false },
      loft: ['light'],
      paint: '#26282a',
      homes: [['w134811800', 'RL', { edge: 2, footway: 5.5 }]],
    },
    // The two-storey terrace of Highsett beside the footpath behind number 18, with flat roofs.
    {
      type: 'lintelRow',
      road: 'w134796137',
      outrigger: false,
      roof: 'gable',
      eaves: 5.55,
      ridge: 5.55,
      parapet: 0.15,
      cover: 'felt:#77787a',
      wall: 'gault:#c4b083',
      upper: 'board:#e6e4da',
      split: 2.75,
      band: 'board:#e6e4da',
      bandAt: [2.75],
      lintel: 'board:#e6e4da',
      frame: white,
      trim: '#e6e4da',
      glazing: 'plain',
      panes: [1, 1],
      heads: [2.35, 5],
      tall: [1.5, 1.35],
      doorStyle: 'panel',
      lower: [[0.64, 2.3, 3]],
      upperWindows: [
        [0.25, 1.1, 1],
        [0.68, 2.1, 3],
      ],
      stack: 'none',
      garden: 'open',
      homes: [
        [
          'w134796147',
          'LLLLLL',
          {
            edge: 0,
            depth: 6.6,
            each: {
              0: { paint: '#26282a' },
              1: { paint: '#e6e4dc' },
              2: { paint: '#26282a' },
              3: { paint: '#3f5d6b' },
              4: { paint: '#7d3a31' },
              5: { paint: '#26282a' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
