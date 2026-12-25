import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Bermuda Road from its dead end by the flats to Chelsea Mews, and five pairs of
// Linden Close behind it. The houses further east are in w4076027.
//
// Measured: eaves, ridges, depths, rear wings, box dormers, the stacks between 16 and
// 17 and beside 18, and the garages, from the Environment Agency 1 m height survey
// flown on 11 December 2019. The map lies about 1.6 m west of it.
//
// Seen in photographs of house sales, none of them dated:
// - 15 to 18 with the arched passage, and the white front of 19:
//   rightmove.co.uk/properties/89035458
// - Chelsea Mews, three houses between brick cross walls with white boards and
//   window bands, and the right end of 23. The survey has a roof which is level and
//   then rises to the rear: brochure of Redmayne Arnold & Harris for number 2.
// - A pair of Linden Close, one half brick and one half white:
//   rightmove.co.uk/properties/161912579
// Capturing Cambridge names 12 to 14 as old cottages, and an energy certificate puts
// number 9, an end terrace, before 1900.
//
// Estimates: how many houses stand in the outlines of 8 to 10 and 19 to 22, and with
// them their numbers, the fronts of 8 to 14, 20 to 22 and most of 23, which halves of
// Linden Close are white, doors, colours, gardens and the garage doors.
const buff = 'gault:#c4b080'
const white = 'render:#e6e3d9'
const tan = 'gault:#a27c5c' as const
const boards = 'board:#e6e4dc' as const
const tiles = 'plain:#54473e'
const slate = 'slate:#66686c'
const green = 'w136312592'
const navy = '#22304a',
  black = '#26282b',
  sage = '#3f5d4c',
  sky = '#b4cfd8',
  scarlet = '#94302a'

/** The cottages and rows of the late nineteenth century on the north side. */
const old: HomeChange = {
  eaves: 5.6,
  ridge: 7.6,
  wall: buff,
  stackWall: buff,
  cover: slate,
  lintel: white,
  heads: [2.35, 4.85],
  garden: 'beds',
  paving: 'tiles',
  yard: { deep: 10, kind: 'fence', gate: 'none' },
}
/** Brick cross wall which stands in front of the boards of Chelsea Mews. */
const pier = (u: number): NonNullable<HomeChange['add']>[number] => ({
  at: [u - 0.15, u + 0.15, -0.3, 0.02],
  wing: { eaves: 5.5, wall: buff, walls: { front: {}, left: {}, right: {} } },
})
/** Low wing with a lean-to roof at the back of a pair in Linden Close. */
const low = { rear: [2.4, 3.2, 'lean'] } satisfies HomeChange

export default {
  tarmac: true,
  homes: [
    // 8 to 10 behind the turning place, two of them with their back rooms side by side.
    {
      ...old,
      type: 'plainRow',
      edge: 5,
      eaves: 5.4,
      ridge: 7.4,
      depth: 7.3,
      rear: [5.2, 6, 'lean'],
      plot: 2.2,
      homes: [
        ['w168151370', 'LRL', { each: { 0: { paint: sage }, 1: { paint: navy }, 2: { paint: scarlet } } }],
      ],
    },
    // The cottage which stands alone, and 13 and 14.
    {
      ...old,
      type: 'plainRow',
      eaves: 5.6,
      ridge: 7.2,
      depth: 7.2,
      lower: [[0.68, 1.2, 2]],
      stack: 'far',
      homes: [['w168151384', 'L', { edge: 3, rear: [4.7, 5.8, 'gable'], paint: black, flank: 'fence' }]],
    },
    {
      ...old,
      type: 'plainRow',
      edge: 5,
      ridge: 7.5,
      depth: 7.2,
      homes: [
        ['w168151373', 'R', { rear: [5.6, 6.8, 'shed'], paint: sage }],
        ['w175260684', 'L', { rear: [5.6, 6.8, 'shed'], coat: 'painted:#e6e3d9', paint: navy }],
      ],
    },
    // 15 to 18: round stone heads with keystones over the doors and a passage beside 16.
    {
      ...old,
      type: 'lintelRow',
      edge: 11,
      ridge: 7.7,
      depth: 7.4,
      dentil: buff,
      cogged: 'eaves',
      garden: 'paved',
      porch: 'round',
      keystone: true,
      panes: [2, 1],
      lower: [[0.7, 1.35, 2]],
      upperWindows: [
        [0.2, 0.85, 1],
        [0.7, 0.95, 1],
      ],
      rear: [5.5, 6.8, 'gable'],
      homes: [
        [
          'w175260679',
          'RLRL',
          {
            at: [4.5, 10.1, 14.6],
            each: {
              0: { paint: '#3d4c5c' },
              1: {
                paint: sky,
                passage: [0.86, 1.15, 'arch'],
                lower: [[0.52, 1.35, 2]],
                upperWindows: [
                  [0.14, 0.85, 1],
                  [0.52, 0.95, 1],
                ],
                loft: ['box', 'lights'],
              },
              2: { paint: '#2f5f8f' },
              3: { paint: '#24408a', loft: ['box'] },
            },
          },
        ],
      ],
    },
    // 19 to 22, the first one painted white.
    {
      ...old,
      type: 'lintelRow',
      edge: 9,
      ridge: 7.5,
      depth: 7.2,
      garden: 'paved',
      lower: [[0.69, 1.2, 2]],
      upperWindows: [[0.62, 0.95, 1]],
      rear: [4.6, 5.6, 'lean'],
      homes: [
        [
          'w175260682',
          'LRLR',
          {
            each: {
              0: { coat: 'painted:#e6e3d9', paint: black },
              1: { paint: sage },
              2: { paint: navy, loft: ['box'] },
              3: { paint: scarlet },
            },
          },
        ],
      ],
    },
    // 23, about 1980, with its door in the right half and a set-back part beside it.
    {
      type: 'infill',
      edge: 3,
      eaves: 5.6,
      ridge: 7.4,
      depth: 7.8,
      main: [0, 5],
      side: false,
      rear: false,
      wall: buff,
      cover: tiles,
      frame: '#f0efea',
      lower: [[0.74, 1.6, 2]],
      upperWindows: [
        [0.38, 0.9, 1],
        [0.74, 1.5, 2],
      ],
      add: [
        {
          at: [5, 6.75, 3.8, 7.8],
          wing: { eaves: 5.4, walls: { front: { lower: [[0.5, 0.5, 1]], upper: [[0.5, 0.5, 1]] } } },
        },
        { at: [2.6, 6.75, 7.8, 13.2], wing: [5.1, 6.3, 'gable'] },
      ],
      garden: 'open',
      drive: 'front',
      paving: 'block',
      thrift: true,
      homes: [['w175260685', 'R', { door: 2.5, paint: '#eceae3' }]],
    },
    // Chelsea Mews.
    {
      type: 'lowSemi',
      edge: 7,
      eaves: 5.6,
      ridge: 6.1,
      mono: 'rear',
      depth: 11.3,
      overhang: 0.12,
      wall: buff,
      cover: 'felt:#56585a',
      trim: '#eceae3',
      gutter: '#3a3d40',
      porch: 'none',
      doorStyle: 'half',
      paint: '#eceae3',
      heads: [2.2, 4.85],
      tall: [1.35, 1.05],
      lower: [[0.66, 1.85, 2]],
      upperWindows: [[0.5, 2.9, 3]],
      patches: [
        [0.5, 3.2, 2.32, 3.72, 'board:#e9e8e3'],
        [0.66, 1.95, 0.05, 0.84, 'board:#e9e8e3'],
      ],
      flatBacks: true,
      garden: 'open',
      drive: 'full',
      paving: 'block',
      rear: 2.5,
      homes: [
        [
          'w168151372',
          'LLL',
          { each: { 0: { add: [pier(0)] }, 1: { add: [pier(0)] }, 2: { add: [pier(0), pier(3.61)] } } },
        ],
      ],
    },
    // Garages: one row across the road from 19, and two on the lane to the north.
    {
      type: 'garage',
      edge: 1,
      eaves: 2.55,
      ridge: 2.55,
      wall: tan,
      thrift: true,
      homes: [['w167079854', 'CCCCCC']],
    },
    {
      type: 'garage',
      road: 'w4076034',
      eaves: 2.4,
      ridge: 3.35,
      wall: buff,
      cover: tiles,
      thrift: true,
      homes: [
        ['w1211137574', 'CCCC', { edge: 0 }],
        ['w1211137573', 'CCCC', { edge: 2 }],
      ],
    },

    // Linden Close, council pairs with narrow windows over the doors at the outer ends.
    {
      type: 'councilPlain',
      road: green,
      eaves: 5.5,
      ridge: 7.8,
      depth: 7.8,
      wall: buff,
      stackWall: buff,
      stack: 'far',
      cover: tiles,
      crest: '#4f433a',
      lower: [[0.7, 1.35, 2]],
      upperWindows: [
        [0.13, 0.42, 1],
        [0.7, 1.35, 2],
      ],
      tall: [1.2, 1.15],
      ...low,
      garden: 'fence',
      paving: 'flags',
      thrift: true,
      yard: { deep: 9, kind: 'fence', gate: 'none' },
      homes: [
        ['w175257282', 'L', { edge: 3, road: 'w4076025', drive: 'front', paving: 'gravel', paint: black }],
        ['w169224337', 'R', { edge: 3, road: 'w4076025', wall: white, loft: ['box'], paint: navy }],
        ['w175257293', 'L', { edge: 3, garden: 'hedge', paint: sage }],
        ['w169224335', 'R', { edge: 3, garden: 'picket', paint: scarlet }],
        ['w175257304', 'L', { edge: 3, wall: white, garden: 'picket', paint: navy }],
        ['w169224333', 'R', { edge: 3, garden: 'hedge', paint: black }],
        ['w175257294', 'L', { edge: 3, plot: 5, rear: [5.1, 6.4, 'hip'], garden: 'open', paint: scarlet }],
        ['w169224323', 'R', { edge: 3, wall: white, garden: 'hedge', paint: sage }],
        [
          'w175257310',
          'R',
          { edge: 4, road: 'w4076026', plot: 5, garden: 'open', drive: 'front', paint: navy },
        ],
        ['w169224346', 'L', { edge: 4, road: 'w4076026', wall: white, garden: 'hedge', paint: black }],
      ],
    },
  ],
  // Flats for students with families behind the hall at 100 Histon Road, by Bidwells
  // for Lucy Cavendish College, 2013 to 2014. The hall in front has pale brick over a
  // grey ground floor, larch panels and dark frames, on photographs of 2014 and 2015:
  // cambridge2000.com/cambridge2000/html/2014/P80419118.html, geograph.org.uk/photo/4357291.
  // The survey has a flat roof at 5.9 m. The windows of this wing are estimates.
  blocks: [
    // Gibbons House. The map takes the lane to the garages through it. Eaves, the terrace
    // before the top storey, both decks and the hall towards Daniels House are measured.
    // Ten addresses make five bays. Openings, garages and piers are estimates. Its look
    // follows Spencer House, see places/bermudaFlats.
    [
      'w136643130',
      'deckFlats',
      {
        front: 0,
        floors: 3,
        eaves: 8.1,
        ridge: 8.1,
        parapet: 0.7,
        wall: tan,
        trim: '#e6e4dc',
        frame: '#efeee8',
        cover: 'felt:#6b6e70',
        rail: '#5c6165',
        slab: '#d3cfc4',
        piers: 0.1,
        bands: [
          [2.42, 0.28, boards],
          [5.12, 0.28, boards],
        ],
        walls: {
          0: ['WWWWWWWWWW', 'WWWWWWWWWW', 'dwwdTdwwdw'],
          1: ['.'],
          2: ['AAAAAAAAAA', 'wwwwwwwwww', 'GGGGGTGGGG'],
          3: ['.'],
        },
        clad: { 0: ['a', 'a', '.'] },
        finishes: { a: boards },
        sizes: { W: [2.5, 1.25, 3], T: [2.6, 2.3, 1], G: [2.35, 2.1, 1] },
        garageDoor: '#b9bab4',
        top: {
          back: 1.9,
          high: 3.4,
          keep: [1, 2, 3],
          usual: ['.'],
          walls: { 0: ['XXXXXXXXXX'], 2: ['wwwwwwwwww'] },
          overhang: 0.35,
        },
        add: [
          {
            type: 'store',
            at: [0, 29.7, 10.12, 14],
            above: 2.45,
            eaves: 3.5,
            ridge: 3.5,
            street: ['.'],
            wall: tan,
          },
          ...[0.2, 6.1, 18.6, 23.8, 29.1].map((u) => ({
            type: 'store' as const,
            at: [u, u + 0.3, 13.7, 14] as [number, number, number, number],
            eaves: 2.45,
            ridge: 2.45,
            street: ['.'],
            wall: tan,
            trim: '#8a6a4e',
          })),
          {
            type: 'store',
            at: [29.75, 35.2, 1.4, 9.4],
            eaves: 5.4,
            ridge: 5.4,
            street: ['w', 'D'],
            usual: ['.'],
            floors: 2,
            wall: tan,
          },
        ],
      },
    ],
    [
      'w394403081',
      'boxFlats',
      {
        front: 11,
        floors: 2,
        eaves: 5.6,
        ridge: 5.6,
        top: undefined,
        wall: buff,
        base: 'render:#75787b',
        trim: '#45494c',
        frame: '#3b3f43',
        street: ['wF', 'wD'],
        usual: ['Fw', 'wF'],
        pitch: 3.2,
        usualClad: ['.a', '..'],
        streetClad: ['.a', '..'],
        finishes: { a: 'plank:#b98652' },
        slab: '#45494c',
      },
    ],
  ],
} satisfies StreetStudy
