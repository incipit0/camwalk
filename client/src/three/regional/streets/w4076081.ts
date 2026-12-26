import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Oxford Road, from Australia Court to the short rows beyond the college drive.
// Cambridge City Council, Castle and Victoria Road appraisal (June 2012 with
// 2013 addendum), p. 28, identifies the gault and limestone, red dressings,
// low garden walls, interwar houses at the west end, grey lamps and the red
// terrace at 67–73. The four joined plots before the wide pair fit that group.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf#page=29
// The drive between 89 and 93 and the dormers opposite are described in
// the September 2026 committee report. Keep the existing cottages and store.
// https://democracy.cambridge.gov.uk/documents/s73363/25.04484.FUL%2B87-93%2BOXFORD%2BROAD%2BFITZWILLIAM%2BSPORTSGROUND%2B-%2BMEC.pdf
// The 2025 heritage statement illustrates the range of rear extensions.
// https://docs.planning.org.uk/20250821/179/T0VUCSDXIR700/0fyqiozih4vaoffy.pdf
//
// Footprints and access from OSM. The EA 1 m regional survey has gaps and
// varying eaves within a row. The flight date here is unconfirmed. Use a
// common line between breaks and infer missing heights from adjacent houses.
// Bay positions and heights, individual finishes, windows, lamp and parked
// car positions, dormers and planting are estimates. The lamps are simplified.

const pale = 'gault:#bead89'
const soot = 'gault:#a39577'
const cream = 'painted:#eae3d2'
const white = 'painted:#edeee8'
const red = 'brick:#9c5742'
const blue = '#294059'
const green = '#284c42'
const wine = '#77342f'
const charcoal = '#323239'

// A two-storey outrigger, dropping to a shallow kitchen roof past the return.
const kitchen: HomeChange['rear'] = [
  [3.6, [4.95, 6.2, 'shed']],
  [14, [2.35, 3, 'lean']],
]
const short: HomeChange['rear'] = [4.9, 6.15, 'shed']
const stone: HomeChange = { gardenWall: pale, divider: 'wall', paving: 'tiles', piers: 'cap' }
const plain: HomeChange = {
  bay: false,
  lower: [[0.68, 1.05, 1]],
  upperWindows: [
    [0.23, 0.78, 1],
    [0.69, 1.02, 1],
  ],
  porch: 'none',
}
const double: HomeChange = {
  bay: { twin: true, at: 0.8, wide: 2.7 },
  upperWindows: [[0.5, 0.9, 1]],
  stack: 'both',
}

export default {
  tarmac: true,
  footway: 1.7,
  posts: [
    [0, -1, 31, 'lamp'],
    [1, -1, 25, 'lamp'],
    [1, -1, 66, 'lamp'],
    [2, -1, 17.6, 'lamp'],
    [2, -1, 63.2, 'lamp'],
    [3, -1, 24.9, 'lamp'],
    [4, 1, 18, 'lamp'],
    [5, -1, 25.7, 'lamp'],
    [5, 1, 68, 'lamp'],
    [5, -1, 103, 'lamp'],
  ],
  // Leave the entrances to the flats, Wentworth Road and the playing
  // field clear, including both sides of the junction mouths.
  parking: [
    [1, 69, -3.3, 6],
    [1, 74.8, -3.3, 4],
    [2, 12, 3.3, 1],
    [2, 18, 3.3, 0],
    [2, 45, -3.3, 2],
    [2, 52, -3.3, 3],
    [3, 17, 3.3, 4],
    [3, 23.5, 3.3, 2],
    [5, 23, 3.3, 3],
    [5, 31, 3.3, 2],
    [5, 63, -3.3, 4],
    [5, 69, -3.3, 5],
    [5, 98, -3.3, 6],
  ],
  homes: [
    // North-west side. Tall villas at the breaks in the building line.
    {
      type: 'stoneBayVilla',
      edge: 0,
      eaves: 6.7,
      ridge: 9.1,
      depth: 9.7,
      homes: [
        [
          'w161648653',
          'C',
          { ...double, roof: 'hip', garden: 'privet', wall: pale, piers: 'ball', paint: blue },
        ],
      ],
    },
    {
      type: 'gabledVilla',
      edge: 0,
      eaves: 6.35,
      ridge: 9.1,
      depth: 9.7,
      rear: kitchen,
      piers: 'cap',
      homes: [
        ['w1419723473', 'R', { paint: wine }],
        ['w161648684', 'L', { paint: green, loft: ['box'] }],
        [
          'w1419723474',
          'R',
          { paint: charcoal, wall: soot, gables: [], dormers: [{ wide: 1.5, lights: 2 }], garden: 'rail' },
        ],
      ],
    },
    {
      type: 'stoneBayVilla',
      edge: 0,
      eaves: 6.1,
      ridge: 8.8,
      depth: 8.6,
      rear: kitchen,
      garden: 'privet',
      homes: [
        ['w161648898', 'R', { paint: green }],
        ['w1419723446', 'L', { paint: blue, loft: ['light'] }],
      ],
    },
    {
      type: 'gabledVilla',
      edge: 0,
      eaves: 6.4,
      ridge: 9.7,
      depth: 10.9,
      wall: pale,
      piers: 'cap',
      homes: [
        ['w1419723448', 'L', { paint: charcoal }],
        ['w161648921', 'R', { paint: wine, loft: ['box'] }],
        ['w1419723447', 'L', { paint: blue, garden: 'privet' }],
      ],
    },
    // Deep plot at the footpath. Leave the side wall clear for access.
    {
      type: 'stoneBayRow',
      ...stone,
      eaves: 5.75,
      ridge: 8,
      depth: 8.1,
      wall: soot,
      homes: [
        [
          'w100841088',
          'R',
          {
            edge: 2,
            paint: green,
            rear: [
              [4, [5, 6.25, 'shed']],
              [14, 2.7],
            ],
            side: 2.7,
          },
        ],
        ['w100841091', 'L', { edge: 0, paint: blue, rear: short }],
      ],
    },

    // The continuous run opposite the middle of the straight.
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 0,
      eaves: 5.85,
      ridge: 8.45,
      depth: 8.4,
      rear: kitchen,
      wall: pale,
      stackWall: soot,
      homes: [
        ['w1419723440', 'R', { paint: wine, loft: ['light'] }],
        ['w1419723439', 'L', { paint: green, coat: white }],
        ['w1419723438', 'R', { paint: blue, garden: 'rail' }],
        ['w1419723437', 'L', { paint: '#826556', loft: ['box'] }],
        ['w1419723436', 'R', { paint: charcoal, bay: { lights: 2 }, garden: 'privet' }],
        ['w1419723435', 'L', { paint: green, bay: { lights: 2 }, plaque: [0.21, 3.1], loft: ['lights'] }],
        ['w1419723434', 'R', { paint: wine, coat: cream, porch: 'none' }],
        ['w1419723433', 'L', { paint: charcoal, loft: ['box'], porch: 'none' }],
        ['w1419723432', 'R', { paint: blue, wall: soot, garden: 'privet', loft: ['light'] }],
        ['w1419723431', 'L', { paint: wine, wall: soot }],
        ['w1419723430', 'R', { paint: '#425957', coat: white }],
        ['w1419723429', 'L', { paint: blue, loft: ['lights'] }],
        ['w1419723428', 'R', { paint: green, bay: { top: 'hip' }, garden: 'rail' }],
        ['w161649061', 'L', { paint: charcoal, bay: { top: 'hip' }, loft: ['box'] }],
        ['w1419723427', 'R', { paint: wine, loft: ['dormer'], garden: 'privet' }],
      ],
    },
    // Detached pair of plots opposite Wentworth. The first has a half-width wing.
    {
      type: 'quoinedSemi',
      edge: [0, 2],
      eaves: 5.65,
      ridge: 8.1,
      depth: 9,
      drive: 'none',
      garden: 'hedge',
      front: { eaves: 5.45, ridge: 7.55, roof: 'hip', wall: pale },
      homes: [
        [
          'w162299502',
          'L',
          {
            paint: green,
            bay: false,
            door: 1.45,
            lower: [[0.35, 1.75, 3]],
            upperWindows: [
              [0.18, 0.9, 2],
              [0.37, 1.45, 2],
            ],
            rear: 2.7,
          },
        ],
      ],
    },
    {
      type: 'gabledDetached',
      edge: 0,
      eaves: 5.45,
      ridge: 8.45,
      depth: 10.8,
      wall: red,
      footway: 6.8,
      drive: 'none',
      homes: [['w162299501', 'R', { paint: blue, garden: 'privet', crossing: 6.38 }]],
    },

    // Red-brick quartet, then the pair sharing the wide footprint to its east.
    {
      type: 'redBayRow',
      edge: 2,
      eaves: 5.55,
      ridge: 8.45,
      depth: 9.8,
      wall: red,
      stackWall: red,
      lintel: 'brick:#803d2f',
      gardenWall: red,
      paving: 'tiles',
      rear: kitchen,
      homes: [
        ['w1419723472', 'R', { paint: green, plaque: [0.18, 3.2], bay: { lights: 2 } }],
        ['w161649238', 'L', { paint: charcoal, loft: ['light'] }],
        ['w1419723471', 'R', { edge: 0, paint: wine, loft: ['box'] }],
        ['w1419723470', 'L', { edge: 0, paint: blue, bay: { wide: 1.55 }, porch: 'none' }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 2,
      eaves: 5.8,
      ridge: 8.65,
      depth: 8.8,
      wall: pale,
      rear: short,
      homes: [
        [
          'w161649305',
          'RL',
          { at: [4.65], each: { 0: { paint: green }, 1: { paint: wine, loft: ['lights'] } } },
        ],
      ],
    },
    {
      type: 'infill',
      edge: 0,
      eaves: 5.65,
      ridge: 8.15,
      depth: 8.1,
      garden: 'wall',
      gardenWall: pale,
      homes: [['w161649346', 'L', { paint: blue, cover: 'slate', porch: 'hood', frame: '#edeae0' }]],
    },
    {
      type: 'tallBayRow',
      ...stone,
      eaves: 6.25,
      ridge: 8.65,
      edge: 0,
      depth: 9.8,
      wall: soot,
      rear: short,
      homes: [
        ['w1419723451', 'R', { paint: blue, crossing: 6.33 }],
        ['w161649402', 'L', { paint: green, loft: ['box'] }],
        [
          'w1419723450',
          'R',
          {
            ...plain,
            eaves: 6.65,
            ridge: 9.3,
            paint: charcoal,
            wall: 'gault:#c8b691',
            dormers: [{ wide: 1.6, lights: 2 }],
            stack: 'none',
          },
        ],
      ],
    },
    // 87 and 89, with the lower store on the drive.
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 0,
      eaves: 6.15,
      ridge: 8.8,
      depth: 7.8,
      wall: pale,
      homes: [
        ['w1419723449', 'R', { paint: blue, outrigger: false }],
        [
          'w161649405',
          'L',
          {
            edge: 2,
            paint: green,
            upperWindows: [
              [0.14, 0.9, 1],
              [0.48, 1.16, 1],
              [0.8, 1.1, 1],
            ],
            lower: [[0.48, 1.16, 1]],
            rear: kitchen,
          },
        ],
      ],
    },

    // East of the field access. These returns alternate along the party walls.
    {
      type: 'redBayRow',
      ...stone,
      eaves: 6,
      ridge: 8.1,
      edge: 2,
      depth: 7.8,
      rear: short,
      wall: pale,
      homes: [
        ['w162299506', 'R', { paint: '#394e43' }],
        ['w162299504', 'L', { edge: 0, paint: wine, loft: ['box'] }],
        ['w1354963646', 'R', { paint: blue, garden: 'privet' }],
        ['w1354963645', 'L', { edge: 0, paint: charcoal, coat: white }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      eaves: 6.05,
      ridge: 8.12,
      depth: 7.6,
      edge: 2,
      rear: short,
      wall: soot,
      porch: 'none',
      homes: [
        ['w1354963636', 'R', { paint: green, garden: 'rail' }],
        ['w1354963635', 'L', { edge: 0, paint: charcoal, loft: ['lights'] }],
        ['w1354963634', 'R', { paint: blue, coat: cream }],
        ['w1354963633', 'L', { edge: 0, paint: wine }],
        ['w1354963632', 'R', { paint: green, loft: ['box'] }],
      ],
    },
    {
      type: 'bandedRow',
      edge: 0,
      eaves: 5.45,
      ridge: 7.55,
      depth: 8.65,
      rear: short,
      garden: 'wall',
      wall: pale,
      homes: [
        ['w162299508', 'L', { paint: charcoal }],
        ['w1354963631', 'R', { paint: '#436579', garden: 'privet' }],
      ],
    },
    {
      type: 'tallBayRow',
      ...stone,
      eaves: 6.1,
      ridge: 8,
      edge: 2,
      depth: 8.5,
      wall: pale,
      rear: kitchen,
      homes: [
        ['w162299503', 'R', { paint: blue, loft: ['light'] }],
        ['w1354963637', 'L', { edge: 0, paint: green }],
      ],
    },
    {
      type: 'roofedBayRow',
      edge: 2,
      eaves: 5.95,
      ridge: 7.8,
      depth: 7.55,
      wall: soot,
      rear: short,
      homes: [
        ['w1354963638', 'R', { paint: wine }],
        ['w162299505', 'L', { edge: 0, paint: charcoal, coat: cream }],
        ['w1354963639', 'R', { paint: green, garden: 'privet', loft: ['light'] }],
      ],
    },
    {
      type: 'redArchRow',
      edge: 0,
      eaves: 5.48,
      ridge: 7.4,
      depth: 7.65,
      wall: pale,
      garden: 'wall',
      divider: 'wall',
      rear: short,
      homes: [
        ['w1354963640', 'R', { paint: blue }],
        ['w162299507', 'L', { paint: green, coat: cream }],
        ['w1354963641', 'R', { edge: 2, paint: charcoal, loft: ['lights'] }],
        ['w1354963642', 'L', { paint: wine }],
        ['w1354963643', 'R', { edge: 2, paint: blue, garden: 'privet' }],
        ['w1354963644', 'L', { paint: charcoal, loft: ['box'] }],
      ],
    },

    // South-east side, where the front wall runs the other way.
    // The hedges stand behind the separate footway w1549989758. At the
    // ordinary gates a further 35 cm of paving reaches its back edge.
    // The three set-back hedges need longer paths to the same footway.
    {
      type: 'stoneBayVilla',
      edge: 2,
      eaves: 6.08,
      ridge: 8,
      depth: 8.9,
      crossing: 6.1,
      homes: [
        ['w1419723445', 'R', { paint: green }],
        ['w161614376', 'L', { paint: blue, piers: 'cap' }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 4,
      eaves: 5.95,
      ridge: 7.8,
      depth: 8.45,
      rear: short,
      homes: [
        ['w1419723444', 'L', { paint: charcoal, crossing: 6.1 }],
        ['w161614386', 'R', { paint: wine, garden: 'privet', footway: 7.16, crossing: 6.72 }],
      ],
    },
    {
      type: 'gabledVilla',
      edge: 4,
      eaves: 6.3,
      ridge: 9.2,
      depth: 10.1,
      wall: pale,
      crossing: 6.1,
      homes: [
        [
          'w161614391',
          'C',
          {
            ...double,
            paint: blue,
            piers: 'ball',
            gables: [{ wide: 3.55, wall: 'render:#e7dece', window: [0.9, 2] }],
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 6,
      eaves: 5.85,
      ridge: 8.3,
      depth: 6.5,
      rear: kitchen,
      crossing: 6.1,
      homes: [
        ['w161614409', 'L', { paint: green }],
        ['w1419723475', 'R', { edge: 4, paint: wine, depth: 8.1, loft: ['box'] }],
      ],
    },
    {
      type: 'detached',
      edge: 2,
      eaves: 5.75,
      ridge: 7.55,
      depth: 7.45,
      drive: 'none',
      crossing: 6.58,
      homes: [['w161614455', 'R', { paint: blue, garden: 'privet', footway: 7.1, wall: 'dash:#e4ded0' }]],
    },
    {
      type: 'tallBayRow',
      ...stone,
      edge: 2,
      eaves: 6.45,
      ridge: 8.5,
      depth: 6.3,
      rear: kitchen,
      wall: soot,
      crossing: 6.1,
      homes: [
        ['w161614507', 'R', { edge: 4, paint: charcoal }],
        [
          'w1419723476',
          'L',
          {
            paint: green,
            lower: [[0.47, 1.15, 1]],
            upperWindows: [
              [0.14, 0.85, 1],
              [0.46, 1.15, 1],
            ],
            loft: ['light'],
          },
        ],
      ],
    },
    {
      type: 'quoinedSemi',
      edge: 8,
      eaves: 5.7,
      ridge: 7.55,
      depth: 10.6,
      rear: 2.7,
      drive: 'none',
      crossing: 6.45,
      homes: [
        [
          'w161614545',
          'L',
          { paint: wine, garden: 'hedge', footway: 7.12, lower: [[0.43, 1.25, 2]], wall: pale },
        ],
      ],
    },
    {
      type: 'stoneBayVilla',
      edge: 6,
      eaves: 6.35,
      ridge: 8.45,
      depth: 8.4,
      wall: pale,
      homes: [
        ['w161614568', 'R', { paint: blue, loft: ['light'], rear: 2.7, crossing: 6.1 }],
        [
          'w161614609',
          'C',
          { edge: 4, ...double, paint: green, depth: 7.6, piers: 'cap', rear: kitchen, crossing: 6.13 },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 4,
      eaves: 6.25,
      ridge: 8.33,
      depth: 7.6,
      rear: kitchen,
      // The offset from the road narrows towards Wentworth.
      crossing: 6.23,
      homes: [
        ['w1419723442', 'L', { paint: wine, bay: { wide: 1.85 } }],
        ['w1419723443', 'R', { edge: 2, paint: blue, loft: ['lights'] }],
        ['w161614632', 'L', { paint: green, coat: white }],
      ],
    },
    {
      type: 'lowSemi',
      edge: 6,
      eaves: 5.3,
      ridge: 6.8,
      depth: 6.1,
      rear: 2.5,
      wall: pale,
      crossing: 6.33,
      homes: [['w161614732', 'L', { paint: charcoal, drive: 'none', garden: 'beds', porch: 'hood' }]],
    },
    {
      type: 'redBayRow',
      ...stone,
      edge: 4,
      eaves: 5.8,
      ridge: 8.15,
      depth: 6.45,
      wall: pale,
      rear: kitchen,
      homes: [
        ['w1419723477', 'L', { edge: 2, paint: blue }],
        ['w161614770', 'R', { paint: wine, loft: ['box'], crossing: 6.33 }],
      ],
    },
    // Keep both corner houses facing Oxford Road, with smaller lights on the returns.
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 2,
      eaves: 5.65,
      ridge: 7.75,
      depth: 7.8,
      wall: soot,
      rear: kitchen,
      homes: [
        [
          'w1419723494',
          'R',
          {
            paint: green,
            loft: ['light'],
            walls: { left: { lower: [[0.45, 0.84, 1]], upper: [[0.5, 0.82, 1]] } },
          },
        ],
        ['w1419723493', 'L', { paint: wine, coat: cream, loft: ['lights'] }],
        ['w1419723492', 'R', { paint: blue, loft: ['box'] }],
        ['w1419723491', 'L', { paint: charcoal, garden: 'rail', loft: ['light'] }],
        [
          'w161614776',
          'R',
          {
            edge: 6,
            paint: green,
            loft: ['box'],
            bay: { lights: 2 },
            lower: [[0.46, 0.84, 1]],
            upperWindows: [
              [0.16, 0.83, 1],
              [0.45, 0.95, 1],
              [0.8, 1.1, 1],
            ],
          },
        ],
      ],
    },
    // The narrow run east of Wentworth is just 3.7 to 4.6 m per house.
    // Use shallow projections here. Each garden path clears the end of its bay.
    {
      type: 'stoneBayRow',
      edge: 4,
      eaves: 5.66,
      ridge: 7.9,
      depth: 7.45,
      wall: pale,
      gardenWall: soot,
      rear: short,
      bay: { wide: 1.94, out: 0.52 },
      porch: 'none',
      paving: 'flags',
      homes: [
        ['w1419723481', 'R', { paint: blue, loft: ['lights'] }],
        ['w1419723482', 'L', { paint: green, coat: white, crossing: 6.37 }],
        ['w1419723483', 'R', { paint: charcoal }],
        ['w1419723484', 'L', { paint: wine, garden: 'privet' }],
        ['w1419723485', 'R', { paint: blue, loft: ['box'] }],
        ['w1419723486', 'L', { paint: green }],
        ['w1419723487', 'R', { paint: '#775d43', coat: cream }],
        ['w1419723488', 'L', { paint: wine }],
        ['w1419723441', 'R', { paint: blue, loft: ['light'] }],
        ['w1419723489', 'L', { paint: charcoal }],
        [
          'w1419723490',
          'R',
          { edge: 2, paint: green, garden: 'open', walls: { right: { upper: [[0.65, 0.86, 1]] } } },
        ],
      ],
    },
    {
      type: 'bandedRow',
      edge: 2,
      eaves: 5.6,
      ridge: 7.95,
      depth: 7.95,
      garden: 'wall',
      divider: 'wall',
      rear: kitchen,
      wall: soot,
      homes: [
        ['w1419723478', 'R', { edge: 4, paint: blue, plaque: [0.19, 3.25], loft: ['box'] }],
        ['w162312061', 'L', { edge: 4, coat: cream, paint: wine }],
        ['w1419723479', 'R', { paint: green }],
        ['w1419723480', 'L', { paint: charcoal, loft: ['lights'] }],
      ],
    },
    // Flat-topped dormers seen across the street from the playing-field drive.
    {
      type: 'lintelRow',
      edge: 4,
      eaves: 5.6,
      ridge: 7.8,
      depth: 7.9,
      wall: pale,
      rear: kitchen,
      garden: 'wall',
      divider: 'wall',
      homes: [
        [
          'w1419723454',
          'R',
          { paint: green, crossing: 6.33, dormers: [{ wide: 1.75, lights: 2, roof: 'flat', up: 0.44 }] },
        ],
        ['w1419723453', 'L', { paint: blue, loft: ['box'], crossing: 6.33 }],
        ['w162312063', 'R', { paint: charcoal, coat: white }],
        ['w1419723452', 'L', { edge: 2, paint: wine, loft: ['light'], garden: 'privet' }],
      ],
    },
    {
      type: 'redBayRow',
      edge: 4,
      eaves: 5.98,
      ridge: 8.27,
      depth: 8.5,
      wall: pale,
      rear: kitchen,
      gardenWall: soot,
      homes: [
        ['w1419723460', 'R', { ...plain, edge: 2, paint: wine }],
        ['w1419723459', 'L', { paint: blue, bay: { wide: 1.95 } }],
        [
          'w1419723458',
          'R',
          { edge: 6, paint: green, dormers: [{ wide: 1.7, lights: 2, roof: 'flat', up: 0.5 }] },
        ],
        ['w1419723457', 'L', { edge: 2, paint: charcoal, outrigger: false }],
        ['w1419723456', 'R', { paint: wine, garden: 'privet' }],
        ['w1419723455', 'L', { paint: green, coat: cream }],
      ],
    },
    {
      type: 'bandedRow',
      edge: 2,
      eaves: 5.75,
      ridge: 7.55,
      depth: 8,
      garden: 'wall',
      divider: 'wall',
      rear: kitchen,
      wall: soot,
      homes: [
        ['w1419723466', 'R', { paint: blue, outrigger: false }],
        ['w1419723467', 'L', { paint: wine, outrigger: false }],
        ['w1419723468', 'R', { edge: 4, paint: green, coat: white }],
        ['w1419723469', 'L', { edge: 3, paint: charcoal, loft: ['light'] }],
      ],
    },
    {
      type: 'plainRow',
      edge: 2,
      eaves: 5.36,
      ridge: 7.62,
      depth: 7.65,
      wall: pale,
      garden: 'wall',
      divider: 'wall',
      rear: kitchen,
      homes: [
        ['w1419723461', 'R', { paint: wine }],
        ['w161650252', 'L', { paint: green, garden: 'privet' }],
        ['w1419723462', 'R', { paint: charcoal, coat: cream, loft: ['light'] }],
        ['w1419723463', 'L', { paint: blue }],
        ['w1419723464', 'R', { paint: green }],
        ['w1419723465', 'L', { paint: wine, loft: ['box'] }],
      ],
    },
    {
      type: 'garage',
      edge: 2,
      wall: soot,
      garden: 'open',
      drive: 'garage',
      paving: 'concrete',
      crossing: 6.1,
      homes: [['w213842623', 'C', { paint: '#4a5e5a' }]],
    },
  ],
  blocks: [
    [
      'w1354963647',
      'store',
      { front: 0, wall: red, eaves: 2.6, ridge: 2.6, garageDoor: '#455b4b', walls: { 0: ['GGL'] } },
    ],
  ],
} satisfies StreetStudy
