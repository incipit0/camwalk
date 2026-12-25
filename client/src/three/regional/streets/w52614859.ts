import type { StreetStudy } from '../streetStudies'

// Gresham Road and the south end of Glisson Road round Fenner's cricket ground.
//
// Seen: Gresham Road in geograph.org.uk photos 971674, 971696 and 974595 (September 2008), 2777803
// (January 2012), 4337874 (January 2015), 6329354 (November 2019), 7145992 (April 2022) and
// 7930322; Glisson Road in 971801 (July 2008), 1164651 (December 2008), 4874423, 7727595, 7120916
// and 8272118; the corner of St Paul's Road on Cambridge 2000 (P8292243, P8292248, P8292249).
// Dates and uses: New Town and Glisson Road Conservation Area Appraisal (2012), Historic England
// list entry 1349031 for numbers 3 and 3A.
// Measured: eaves, ridges, gables, wings and twin roofs, from the Environment Agency 1 m height
// survey flown on 11 December 2019. Several houses stand 2 to 3 m off their mapped outline. They
// stay on the outline here, because the footways follow it.
//
// Estimates: doors and their colours where a hedge hides them, backs, end walls and garden depths.
// The houses w134814883, w134814867, w134814882, w134814873, w134802636 and w171236160 were not seen
// from the front and follow their neighbours. The kit draws the curved gables of w134822933 straight.
const gault = 'gault:#958b72',
  dark = 'gault:#8b8069',
  yellow = 'gault:#a2946f',
  red = 'brick:#84503f',
  slate = 'slate:#66686c',
  tiles = 'concrete:#5a4a42'
const white = '#eceae3',
  coping = '#e9e7df',
  boards = '#2b2724',
  cream = '#dfd2b2',
  terracotta = '#8f4c3a'
const glisson = 'w43868017',
  harvey = 'w4235417',
  mews = 'w4235426'

type Row = Partial<import('../homeTypes').HomeRow>
/** Joinery and the dressings of a bay in one colour. */
const coat = (paint: `#${string}`) => ({ paint, base: `render:${paint}`, apron: `render:${paint}` }) as const

/** Gault villa of the 1890s with red dressings: a tall bay under a gable, then the door. */
const villa = {
  type: 'stoneBayVilla',
  thrift: true,
  outrigger: false,
  road: glisson,
  roof: 'gable',
  eaves: 7.2,
  ridge: 9.1,
  cover: slate,
  crest: terracotta,
  crested: true,
  wall: gault,
  quoins: red,
  lintel: red,
  arch: 'segment',
  band: red,
  bandAt: [3.1],
  dentil: red,
  trim: white,
  gutter: '#2f3132',
  heads: [2.75, 5.95],
  tall: [1.95, 1.8],
  upperWindows: [[0.17, 0.85, 1]],
  stackWall: 'brick:#754a3d',
  stackHigh: 1.6,
  garden: 'privet',
  gardenWall: 'gault:#a8976f',
} satisfies Row
const attic: [number, number, number, number] = [0.85, 1, 1.1, 0.35]
const ends = {
  lower: [[0.3, 1, 1]],
  upper: [
    [0.3, 0.95, 1],
    [0.7, 0.95, 1],
  ],
} as { lower: [number, number, number][]; upper: [number, number, number][] }
const two: [number, number, number][] = [
  [0.3, 1.2, 1],
  [0.72, 1.2, 1],
]
const pairs = { lower: two, upper: two }

/** Tall house of the 1880s: gable, door above its steps, gable, with low tiled bays. */
const tall = {
  type: 'stoneBayVilla',
  thrift: true,
  outrigger: false,
  roof: 'gable',
  eaves: 9.2,
  ridge: 12.5,
  cover: tiles,
  crest: '#5a4a42',
  overhang: 0.35,
  trim: boards,
  gutter: '#232526',
  wall: dark,
  band: 'gault:#776d58',
  bandAt: [5.1, 8.05],
  dentil: dark,
  lintel: 'gault:#9a8d70',
  arch: 'gauged',
  keystone: false,
  sill: coping,
  heads: [4.15, 7.55],
  tall: [2, 1.75],
  raise: 1.44,
  porch: 'round',
  doorStyle: 'long',
  paint: '#5e3423',
  stack: 'both',
  stackWall: 'gault:#a08d63',
  stackHigh: 1.8,
  garden: 'wall',
  gardenWall: dark,
  divider: 'wall',
  paving: 'concrete',
} satisfies Row

export default {
  homes: [
    // Glisson Road, north-west side. The Gables of 1896 at the corner of Gresham Road: a splayed bay
    // under a timbered gable, plain gables on both streets and a gabled porch.
    {
      ...villa,
      homes: [
        [
          'w134814871',
          'L',
          {
            edge: 2,
            crested: false,
            depth: 7,
            ridge: 10.3,
            door: 5.75,
            porch: 'gable',
            paint: '#5e3423',
            hood: slate,
            bay: { shape: 'canted', wide: 3.4, out: 0.9, at: 0.2, top: 'flat', ...coat(cream) },
            gables: [
              {
                wide: 4.2,
                at: 0.2,
                top: 10.2,
                out: 0.9,
                wall: 'render:#e8e3d4',
                timber: boards,
                window: attic,
              },
              { wide: 3.9, at: 0.77, top: 10, window: attic },
            ],
            lower: [[0.77, 1.5, 2]],
            upperWindows: [
              [0.77, 1.5, 2],
              [0.47, 0.85, 1],
            ],
            rear: [
              [4.4, { eaves: 7.2, ridge: 10.4, roof: 'cross' }],
              [8, { eaves: 5.8, ridge: 7.4, roof: 'gable' }],
            ],
            walls: { left: { ...ends, gable: [[0.5, 0.8, 1]] }, right: ends },
            finial: terracotta,
            stack: 'both',
            pots: 2,
            stackHigh: 2.2,
            piers: 'cap',
          },
        ],
      ],
    },
    // The pair on the other corner, behind a tall hedge.
    {
      ...villa,
      edge: 0,
      eaves: 6.8,
      ridge: 8.9,
      depth: 7,
      rear: [6.4, 7.6, 'shed'],
      bay: { wide: 2.6, out: 0.7, top: 'hip', storeys: 1, lights: 2, ...coat(white) },
      gables: [{ wide: 3.6, at: 0.7, top: 8.8, window: [0.75, 1, 0.9, 0.35] }],
      upperWindows: [
        [0.17, 0.85, 1],
        [0.7, 1.6, 2],
      ],
      garden: 'hedge',
      stack: 'far',
      homes: [
        ['w134814873', 'R', { edge: 0, paint: '#26282a' }],
        ['w134814874', 'L', { edge: 0, paint: '#33453f', stack: 'both' }],
      ],
    },
    {
      ...villa,
      edge: 0,
      depth: 7.2,
      rear: [
        [2.4, [5.4, 6.8, 'gable']],
        [4, 3.4],
      ],
      bay: { wide: 2.9, out: 0.8, top: 'parapet', at: 0.66, ...coat(cream) },
      gables: [{ wide: 4.3, at: 0.66, top: 9, window: attic }],
      homes: [['w134814883', 'LR', { each: { 0: { paint: '#27335c' }, 1: { paint: '#6a2f2c' } } }]],
    },
    {
      ...villa,
      edge: 0,
      eaves: 7.7,
      ridge: 10.2,
      depth: 8.4,
      ridgeAt: 4,
      rearEaves: 7,
      heads: [2.9, 6.35],
      rear: [4, 5.4, 'lean'],
      bay: { wide: 2.8, out: 0.8, top: 'hip', at: 0.66, ...coat(white) },
      gables: [{ wide: 4.2, at: 0.66, top: 10, window: attic }],
      homes: [['w134814867', 'LR', { each: { 0: { paint: '#33453f' }, 1: { paint: '#26282a' } } }]],
    },
    // A single house with a low part beside it.
    {
      ...villa,
      eaves: 7.6,
      ridge: 10.2,
      depth: 8.4,
      heads: [2.9, 6.3],
      homes: [
        [
          'w134814882',
          'L',
          {
            edge: 2,
            main: [4.7, 15.1],
            side: { eaves: 3.1, ridge: 4.1, roof: 'lean', walls: { front: { lower: [[0.5, 1.4, 2]] } } },
            rear: [6.4, 8.8, 'gable'],
            door: 9.9,
            paint: '#2f4a6b',
            bay: { wide: 2.9, out: 0.8, top: 'flat', at: 0.83, ...coat(cream) },
            gables: [
              { wide: 4.1, at: 0.83, top: 9.9, window: attic },
              { wide: 3.3, at: 0.45, top: 9.3, window: attic },
            ],
            lower: [[0.45, 1.5, 2]],
            upperWindows: [
              [0.45, 1.5, 2],
              [0.653, 0.85, 1],
            ],
            stack: 'far',
          },
        ],
      ],
    },

    // South-east side. White bays under gables at the outer ends and two blue doors in the middle.
    {
      ...villa,
      edge: 2,
      eaves: 7.1,
      ridge: 8.8,
      porch: 'round',
      doorStyle: 'panel',
      paint: '#27437a',
      bay: {
        shape: 'canted',
        wide: 3,
        out: 0.8,
        top: 'parapet',
        roundels: true,
        at: 0.63,
        lights: 1,
        ...coat(white),
      },
      gables: [{ wide: 3.9, at: 0.63, top: 8.75, window: [0.7, 1, 0.85, 0.3] }],
      rear: false,
      garden: 'wall',
      homes: [['w134822935', 'RL']],
    },
    {
      ...villa,
      edge: 2,
      eaves: 7,
      ridge: 9.2,
      depth: 8.8,
      rear: [6, 6.8, 'lean'],
      porch: 'round',
      bay: { wide: 2.9, out: 0.8, top: 'parapet', at: 0.66, lights: 1, ...coat(cream) },
      gables: [{ wide: 4.2, at: 0.66, top: 9.1, window: attic }],
      upstand: '#d8cfb6',
      garden: 'wall',
      homes: [['w134822933', 'LR', { each: { 0: { paint: '#26282a' }, 1: { paint: '#6a2f2c' } } }]],
    },

    // Gresham Road. Number 4: a gable at each end, a dormer between them and low bays with tiled roofs.
    {
      ...tall,
      eaves: 7.9,
      ridge: 10.3,
      depth: 8,
      band: 'gault:#776d58',
      bandAt: [3.7],
      heads: [3.05, 6.35],
      tall: [1.95, 1.75],
      raise: 0.32,
      trim: white,
      paint: '#26282a',
      homes: [
        [
          'w171236162',
          'L',
          {
            edge: 1,
            door: 6.45,
            bay: {
              shape: 'canted',
              storeys: 1,
              wide: 3,
              out: 0.85,
              top: 'hip',
              at: 0.23,
              twin: true,
              ...coat(white),
              base: dark,
            },
            gables: [
              { wide: 4.4, at: 0.23, top: 10.2, window: [1, 2, 1.15, 0.25] },
              { wide: 4.4, at: 0.77, top: 10.2, window: [1, 2, 1.15, 0.25] },
            ],
            dormers: [{ at: 0.5, wide: 1.5, lights: 2, high: 0.95, up: 0.4, roof: 'gable' }],
            lower: [],
            upperWindows: [
              [0.16, 0.95, 1],
              [0.3, 0.95, 1],
              [0.5, 0.9, 1],
              [0.7, 0.95, 1],
              [0.84, 0.95, 1],
            ],
            rear: [7.2, 9.6, 'gable'],
            walls: { left: ends, right: ends },
            stackHigh: 1.5,
          },
        ],
      ],
    },
    // Numbers 5 and 6: a gable over each house and tall red brick bays with a parapet.
    {
      ...tall,
      ridges: 'each',
      eaves: 9,
      ridge: 11.6,
      depth: 13.6,
      cover: slate,
      crest: '#5e5f62',
      wall: yellow,
      quoins: red,
      lintel: red,
      band: red,
      bandAt: [4.2, 7.9],
      dentil: undefined,
      heads: [3.45, 7.1],
      tall: [2.2, 2],
      raise: 0.5,
      trim: '#6b4a3c',
      bay: {
        shape: 'square',
        storeys: 2,
        wide: 3.3,
        out: 0.9,
        at: 0.66,
        top: 'parapet',
        walls: red,
        lights: 3,
        moulded: true,
        paint: '#7d4b3c',
        base: red,
        apron: red,
      },
      upperWindows: [[0.17, 0.85, 1]],
      gableWindows: [[0.5, 1.4, 1]],
      stackWall: red,
      rear: [6.8, 8.8, 'gable'],
      side: {
        eaves: 7.6,
        ridge: 8.8,
        roof: 'lean',
        walls: { left: { upper: [[0.5, 0.9, 1]] }, rear: {}, front: {} },
      },
      pots: 2,
      homes: [['w171236161', 'LR', { edge: 7, each: { 0: { paint: '#26282a' }, 1: { paint: '#33453f' } } }]],
    },
    // The corner of Harvey Road: two houses, each with a door between its gables.
    {
      ...tall,
      road: harvey,
      depth: 5.9,
      door: 6.5,
      bay: {
        shape: 'canted',
        storeys: 1,
        wide: 3.3,
        out: 0.9,
        at: 0.25,
        twin: true,
        top: 'hip',
        walls: dark,
        lights: 1,
        base: dark,
        moulded: false,
        paint: '#b39a63',
      },
      gables: [
        { wide: 5, at: 0.25, top: 12.4, window: [1.05, 2, 1.3, 1.15] },
        { wide: 5, at: 0.77, top: 12.4, window: [1.05, 2, 1.3, 1.15] },
      ],
      lower: [
        [0.25, 1.05, 1, 1.1, 0.75],
        [0.75, 1.05, 1, 1.1, 0.75],
      ],
      upperWindows: [
        [0.18, 1.05, 1],
        [0.32, 1.05, 1],
        [0.5, 0.95, 1],
        [0.7, 1.05, 1],
        [0.84, 1.05, 1],
      ],
      walls: {
        left: { lower: [[0.5, 1, 1]], upper: [[0.5, 1, 1]] },
        right: { lower: [[0.5, 1, 1]], upper: [[0.5, 1, 1]] },
      },
      rear: [
        [6.8, [9.2, 12.5, 'cross']],
        [12, [8.9, 12.2, 'shed']],
      ],
      homes: [['w171234467', 'LL', { edge: 0, at: [13] }]],
    },
    // Red brick of 1895 at the corner of St Paul's Road, between two turreted bays. To keep it light
    // only the one at the corner has its turret here. The other is the part of the outline in front.
    {
      ...villa,
      road: 'w3128570',
      roof: 'hip',
      eaves: 7.7,
      ridge: 10.3,
      depth: 12.5,
      wall: red,
      quoins: false,
      lintel: 'render:#d8cba9',
      arch: 'flat',
      band: 'render:#d8cba9',
      dentil: red,
      heads: [2.9, 6.3],
      stackHigh: 2,
      garden: 'wall',
      homes: [
        [
          'w171236163',
          'L',
          {
            edge: 8,
            main: [-5.4, 12.5],
            overhang: 0,
            side: { eaves: 7, ridge: 8.4, roof: 'gable', walls: { left: pairs } },
            front: {
              eaves: 7.1,
              roof: 'flat',
              walls: { front: { lower: [[0.5, 1.2, 1]], upper: [[0.5, 1.2, 1]] } },
            },
            rear: {
              eaves: 7,
              ridge: 8.4,
              roof: 'gable',
              walls: { left: { upper: [[0.5, 1.1, 1]] }, right: {}, rear: {} },
            },
            door: 4.4,
            porch: 'hood',
            paint: '#33453f',
            bay: {
              shape: 'canted',
              wide: 3.8,
              out: 1.1,
              at: 1.16,
              top: 'turret',
              rise: 1.9,
              ...coat(cream),
              walls: red,
            },
            lower: [
              [0.36, 0.9, 1],
              [0.66, 0.9, 1],
            ],
            upperWindows: [
              [0.36, 0.9, 1],
              [0.51, 1.2, 2],
              [0.66, 0.9, 1],
            ],
            panes: [1, 1],
            walls: {
              right: pairs,
              rear: {
                upper: [
                  [0.2, 1.1, 1],
                  [0.65, 1.1, 1],
                ],
              },
            },
            stack: 'far',
            pots: 3,
          },
        ],
      ],
    },
    // Numbers 3 and 3A of about 1830: a low range on the footway and a taller block with a blank front.
    {
      type: 'flatFront',
      thrift: true,
      outrigger: false,
      wall: yellow,
      cover: slate,
      crest: '#5e5f62',
      band: 'gault:#8f8260',
      bandAt: [2.75],
      lintel: 'gault:#b09f74',
      arch: 'gauged',
      glazing: 'bars',
      panes: [2, 2],
      frame: '#f2f0ea',
      heads: [2.2, 4.75],
      tall: [1.4, 1.15],
      stackWall: 'gault:#b5a67c',
      stackHigh: 1.4,
      garden: 'paved',
      road: 'w3128570',
      homes: [
        [
          'w137147882',
          'LL',
          {
            edge: 3,
            at: [16.4],
            each: {
              0: {
                depth: 5.6,
                eaves: 5.3,
                ridge: 6.7,
                roof: 'gable',
                door: 6.1,
                porch: 'round',
                paint: '#2c4a78',
                rear: 3.1,
                lower: [
                  [0.1, 0.85, 1],
                  [0.24, 0.85, 1],
                  [0.56, 0.85, 1],
                  [0.93, 0.9],
                ],
                upperWindows: [
                  [0.1, 0.8, 1],
                  [0.3, 0.8, 1],
                  [0.52, 0.8, 1],
                  [0.84, 0.95, 1],
                ],
                stack: 'both',
              },
              1: {
                eaves: 6.2,
                ridge: 7.9,
                roof: 'hip',
                doorStyle: 'none',
                lower: [],
                upperWindows: [],
                walls: {
                  right: {
                    lower: [
                      [0.25, 1, 1],
                      [0.7, 1, 1],
                    ],
                    upper: [
                      [0.2, 1, 1, 5.5, 1.6],
                      [0.5, 1, 1, 5.5, 1.6],
                      [0.8, 1, 1, 5.5, 1.6],
                    ],
                  },
                },
                stack: 'far',
              },
            },
          },
        ],
      ],
    },
    // Number 2 looks towards Gonville Place across its own garden.
    {
      type: 'flatFront',
      thrift: true,
      outrigger: false,
      wall: yellow,
      sides: yellow,
      cover: slate,
      crest: '#5e5f62',
      roof: 'hip',
      eaves: 6,
      ridge: 7.6,
      depth: 5.9,
      lintel: 'render:#ddd4bd',
      arch: 'flat',
      heads: [2.65, 5.45],
      tall: [1.7, 1.5],
      front: {
        eaves: 2.7,
        roof: 'flat',
        wall: `render:${cream}`,
        walls: { front: { lower: [[0.5, 1.5, 3]] } },
      },
      upperWindows: [
        [0.2, 1.05, 1],
        [0.5, 0.9, 1],
        [0.8, 1.05, 1],
      ],
      lower: [],
      porch: 'hood',
      paint: '#33453f',
      stack: 'both',
      stackWall: yellow,
      garden: 'open',
      plot: 5,
      homes: [
        [
          'w137148789',
          'L',
          {
            edge: [10, 14],
            main: [0, 9.9],
            door: 4.95,
            side: 3.1,
            rear: [6, 7.7, 'cross'],
          },
        ],
      ],
    },

    // Cambridge Place: two old workshops under twin roofs.
    {
      type: 'flatFront',
      thrift: true,
      outrigger: false,
      road: mews,
      wall: yellow,
      cover: slate,
      crest: '#5e5f62',
      lintel: red,
      arch: 'segment',
      eaves: 5.6,
      ridge: 6.7,
      depth: 5.5,
      rear: { eaves: 5.6, ridge: 6.5, roof: 'cross' },
      heads: [2.4, 4.9],
      tall: [1.5, 1.25],
      paint: '#2f4a3c',
      stack: 'none',
      garden: 'none',
      lower: [
        [0.24, 1.6, 3],
        [0.76, 1.6, 3],
      ],
      upperWindows: [
        [0.24, 1.6, 3],
        [0.5, 1.1, 2],
        [0.76, 1.6, 3],
      ],
      homes: [
        ['w171236160', 'L', { edge: 3, door: 5.5 }],
        [
          'w134802636',
          'L',
          {
            edge: 0,
            door: 5,
            eaves: 7.4,
            ridge: 8.9,
            rear: { eaves: 7.4, ridge: 8.7, roof: 'cross' },
            heads: [2.6, 5.9],
            tall: [1.6, 1.5],
            paint: '#26282a',
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
