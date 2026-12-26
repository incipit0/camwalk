import type { StreetStudy } from '../streetStudies'

// Harvey Goodwin Court, the north end of French's Road and Linden
// Close. The through path w27137182 runs north of the flat-roof block.
// Use the short end for access to French's Road. The courts at the
// rear of the paired garages are only a few metres wide.
//
// OSM 16 Dec 2026 and EA 1 m regional ranges at 60b48e4c. Match the
// gault pairs in w4076027, in particular the last roof on the west
// pavement, shared with w176318974. Compare the hipped pair on
// https://www.onthemarket.com/details/17757778/ and the Linden Close
// detail at https://www.onthemarket.com/details/18809741/ (undated).
// Rear wing heights, individual glazing, gardens and later infill
// are estimates. The unsampled backs of the five court houses share
// a high line with the matching east faces in the adjacent batch.

const french = 'w4076027'
const linden = 'w4076026'
const buff = 'gault:#c4b080'
const clay = 'brick:#965e48'
const chalk = 'render:#e6e3d9'
const tile = 'plain:#54473e'
const blue = '#22304a'
const green = '#3f5d4c'

export default {
  tarmac: true,
  homes: [
    // Western half of the back-to-back run, from north to south.
    // Narrow paths from the staggered doors to the shared walk in
    // akemanApproaches. Leave its turn into the court open.
    {
      type: 'leanPorch',
      edge: 2,
      eaves: 5.55,
      ridge: 7.65,
      mono: 'rear',
      wall: 'brick:#b58365',
      garden: 'open',
      paving: 'flags',
      plot: 2.68,
      screen: false,
      bins: false,
      drive: 'none',
      cover: 'concrete:#54463d',
      homes: [
        ['w176321028', 'L', { paint: green }],
        ['w176321032', 'R', { paint: '#e9e4dc', plot: 1.7 }],
        ['w176321024', 'L', { paint: blue }],
        ['w176321036', 'R', { paint: '#813f35', plot: 1.35 }],
        ['w176318989', 'L', { paint: '#3e403e', frame: '#e7e4dd' }],
      ],
    },
    // West pavement at the lane by the school, looking across the
    // terraces' outer doors. The last half continues into the next file.
    {
      type: 'councilPlain',
      road: french,
      edge: 0,
      eaves: 5.6,
      ridge: 7.9,
      depth: 7.5,
      wall: buff,
      stackWall: buff,
      cover: tile,
      crest: '#4f433a',
      trim: '#2f3132',
      overhang: 0.36,
      arch: 'segment',
      lintel: buff,
      heads: [2.3, 5],
      lower: [[0.6, 1.9, 3]],
      upperWindows: [
        [0.46, 0.8, 1],
        [0.76, 0.8, 1],
      ],
      tall: [1.35, 1.3],
      rear: 2.7,
      garden: 'hedge',
      paving: 'concrete',
      drive: 'front',
      thrift: true,
      homes: [
        ['w176318972', 'R', { depth: 7.85, paint: blue, garden: 'picket' }],
        ['w176318981', 'L', { depth: 7.85, paint: '#802d26', wall: chalk, drive: 'none' }],
        ['w176318991', 'R', { depth: 7.2, paint: green, garden: 'fence' }],
        ['w176318984', 'L', { depth: 7.2, paint: '#26282b', paving: 'flags' }],
        ['w176318986', 'R', { paint: '#e9e7df', loft: ['light'], garden: 'open' }],
        ['w176318983', 'L', { paint: blue, garden: 'privet', drive: 'none' }],
        ['w176318976', 'R', { depth: 7.2, eaves: 5.5, paint: green, garden: 'hedge' }],
      ],
    },
    // East side facing French's Road. At the narrower bungalow the
    // two-storey eaves give way to a 3.4 m wall.
    {
      type: 'lowSemi',
      road: french,
      wall: 'brick:#ab7761',
      upper: chalk,
      cover: 'concrete:#534b46',
      paving: 'concrete',
      garden: 'beds',
      homes: [
        ['w167062628', 'L', { edge: 2, eaves: 5.4, ridge: 7.2, depth: 8.65, paint: blue, rear: 2.75 }],
        [
          'w167062630',
          'R',
          {
            edge: 4,
            eaves: 5.5,
            ridge: 7,
            depth: 8.6,
            paint: '#6b3333',
            garden: 'wall',
            rear: [
              [2.65, [4.85, 5.65, 'lean']],
              [4, 2.65],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowBungalow',
      road: french,
      edge: 2,
      eaves: 3.4,
      ridge: 5.2,
      wall: buff,
      roof: 'hip',
      cover: tile,
      paint: green,
      garden: 'open',
      drive: 'front',
      paving: 'gravel',
      homes: [['w167062623', 'L']],
    },
    {
      type: 'detached',
      road: french,
      edge: 2,
      eaves: 6.1,
      ridge: 8.4,
      depth: 8.8,
      wall: clay,
      upper: chalk,
      cover: 'plain:#6f5041',
      rear: [2.65, 3.45, 'lean'],
      garden: 'hedge',
      drive: 'front',
      paving: 'block',
      paint: green,
      homes: [['w167062622', 'R']],
    },
    {
      type: 'councilPlain',
      road: french,
      edge: 4,
      eaves: 5.6,
      ridge: 7.2,
      depth: 8.15,
      wall: buff,
      cover: tile,
      porch: 'lean',
      rear: 2.65,
      garden: 'picket',
      paving: 'concrete',
      paint: blue,
      homes: [['w167062631', 'L']],
    },
    // East side of Linden Close and the east half at its head. Open
    // frontages share the flagged approach in akemanApproaches where
    // the first two doors meet.
    {
      type: 'councilPlain',
      road: linden,
      edge: 4,
      eaves: 5.85,
      ridge: 7.65,
      depth: 7.65,
      wall: buff,
      stackWall: buff,
      cover: tile,
      crest: '#4f433a',
      porch: 'lean',
      hood: tile,
      rear: [2.5, 3.3],
      garden: 'picket',
      paving: 'flags',
      thrift: true,
      homes: [
        [
          'w175257299',
          'R',
          {
            edge: 5,
            eaves: 5.8,
            ridge: 7.7,
            depth: 8.8,
            plot: 1.85,
            garden: 'open',
            drive: 'none',
            paint: green,
          },
        ],
        ['w169224312', 'L', { paint: blue, porch: 'hood', garden: 'open', drive: 'none' }],
        ['w175257280', 'R', { paint: '#eceae3', paving: 'concrete', drive: 'front' }],
        ['w169224310', 'L', { ridge: 7.6, depth: 7.45, paint: '#743938', rear: 2.65, garden: 'fence' }],
        ['w175257284', 'R', { ridge: 7.6, depth: 7.45, paint: green, wall: chalk }],
        ['w169224334', 'L', { eaves: 5.6, ridge: 7.7, depth: 7.85, paint: '#25252d', drive: 'front' }],
        ['w175257302', 'R', { eaves: 5.6, ridge: 7.7, depth: 7.85, paint: blue, garden: 'hedge' }],
      ],
    },
    {
      type: 'shed',
      edge: 3,
      wall: 'board:#72634d',
      homes: [
        ['w1573844785', 'C'],
        ['w1573844798', 'C', { edge: 1, paint: '#485b4c' }],
      ],
    },
  ],
  blocks: [
    [
      'w167062614',
      'councilFlats',
      {
        front: 2,
        eaves: 8.3,
        ridge: 8.3,
        roof: 'flat',
        parapet: 0.22,
        cover: 'felt:#494847',
        wall: 'brick:#9c725a',
        frame: '#eeede6',
        trim: '#5a5553',
        door: blue,
        canopy: 'slab',
        slab: '#c8c5b9',
        walls: { 0: ['.ws'], 1: ['WwnWwnWw'], 2: ['wgW', 'wDW'], 3: ['WwWwWwWw'] },
        clad: { 3: ['a.a.a.a.', 'a.a.a.a.', '........'] },
        finishes: { a: 'board:#c7c8bb' },
      },
    ],
    [
      'w167062634',
      'councilFlats',
      {
        front: 2,
        eaves: 5.3,
        ridge: 7.6,
        floors: 2,
        wall: buff,
        cover: tile,
        door: green,
        canopy: 'hood',
        gutter: '#43453f',
        walls: { 0: ['WwwWwwW'], 1: ['.n.'], 2: ['WnwWwnW', 'WdWwWdW'], 3: ['w.'] },
      },
    ],
    // North and south banks face the same yard.
    [
      'w167062632',
      'store',
      { front: 3, eaves: 2.45, wall: 'brick:#98684f', garageDoor: '#deddd7', walls: { 3: ['GGGGG'] } },
    ],
    [
      'w167062635',
      'store',
      { front: 1, eaves: 2.45, wall: 'brick:#98684f', garageDoor: '#c2c9c7', walls: { 1: ['GGGGG'] } },
    ],
  ],
} satisfies StreetStudy
