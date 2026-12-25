import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// French's Road from the lane behind Histon Road Cemetery to the houses north of
// the lane at 56, with the ends of Bermuda Road and Bermuda Terrace, one pair of
// Linden Close and the west side of Harvey Goodwin Avenue.
//
// Measured: eaves, ridges, hips, rear wings, stacks of the two terraces and the
// lines of the fronts, from the Environment Agency 1 m height survey flown on
// 11 December 2019. It puts the east side between 12 and 34 about 2 m behind the
// mapped outlines, which leave hardly any footway. `setBack` follows it at 28 to 34.
//
// Seen in photographs of house sales, for which no dates were found:
// - 12, 14 and the back of the terrace: rightmove.co.uk/properties/152642201
// - 20 to 30: onthemarket.com/details/16307598
// - A hipped pair and its rendered neighbour on the odd side:
//   onthemarket.com/details/17757778
// - 33 to 37 Bermuda Terrace: onthemarket.com/details/16827564, and its last
//   house: onthemarket.com/details/14898778
// - Linden Close: onthemarket.com/details/18809741
// - 40 Harvey Goodwin Avenue of 1924: onthemarket.com/details/17386165, and a pair
//   with timbered wings: onthemarket.com/details/12387438
// Energy certificates put 56A to 56C in 2007 to 2011.
//
// Estimates: which of these house types stands on which outline away from 12 to
// 30, all other fronts, doors, colours, gardens and sheds, the end house of
// Bermuda Terrace, the terrace on Bermuda Road and 56A to 56D.
const buff = 'gault:#c4b080'
const brown = 'gault:#95866c'
const red = 'brick:#94604c'
const white = 'render:#e6e3d9'
const stone = 'render:#cbb189'
const clay = 'plain:#80503f'
const tiles = 'plain:#54473e'
const harvey = 'w4076019'
const linden = 'w4076026'
const mint = '#a9c6b4',
  navy = '#22304a',
  black = '#26282b',
  green = '#3f5d4c',
  scarlet = '#94302a'

/** Gabled wing of a pair on Harvey Goodwin Avenue. Its windows are in the bay. */
const wing = (eaves: number, ridge: number): Wing => ({
  eaves,
  ridge,
  roof: 'gable',
  timber: '#322d29',
  walls: { front: {}, left: {}, right: {} },
})
/** Square bay through both floors, from its left side and how far the wing comes forward. */
const bay = (left: number, out: number): Pick<HomeChange, 'add'> => ({
  add: [
    {
      at: [left, left + 2.4, -out - 0.55, 0.02 - out],
      wing: {
        eaves: 4.85,
        wall: white,
        walls: { front: { lower: [[0.5, 2.1, 4]], upper: [[0.5, 2.1, 4, 4.55, 1.25]] } },
      },
    },
  ],
})
const winged: HomeChange = {
  road: harvey,
  roof: 'gable',
  cover: clay,
  crest: '#87523f',
  wall: white,
  upper: white,
  quoins: red,
  stackWall: red,
  doorStyle: 'half',
  garden: 'hedge',
  drive: 'none',
  paving: 'tiles',
  flatBacks: true,
}

export default {
  // No parked cars: they need both footways clear along the whole street, and the mapped
  // outlines on the east side cover part of theirs.
  tarmac: true,
  posts: [
    [1, 1, 87.4, 'lamp'],
    [1, -1, 52, 'lamp'],
    [5, -1, 24, 'lamp'],
  ],
  homes: [
    // 12 to 26, from the north. The stone in the front of 24 is too small to read.
    // They have narrow front gardens. `setBack` cannot open one outline with several
    // homes for walkers, so they stand on the mapped line with their doors on the
    // pavement.
    {
      type: 'lintelRow',
      edge: 22,
      eaves: 5.3,
      ridge: 7.2,
      depth: 7.4,
      wall: brown,
      stackWall: brown,
      lintel: stone,
      upperWindows: [
        [0.2, 0.62, 1],
        [0.7, 1, 1],
      ],
      rear: [
        [2.9, { eaves: 4.3, ridge: 5.3, roof: 'lean', wall: white }],
        [9, 2.5],
      ],
      yard: { deep: 18, kind: 'fence', shed: true },
      homes: [
        [
          'w167062608',
          'RRRLRLRL',
          {
            each: {
              0: {
                eaves: 5.5,
                ridge: 7.3,
                arch: 'segment',
                lintel: brown,
                sides: red,
                upperWindows: [[0.62, 1, 1]],
                lower: [[0.62, 1, 1]],
                paint: black,
              },
              1: {
                coat: 'render:#8f8c8c',
                upperWindows: [[0.6, 1, 1]],
                lower: [[0.6, 1, 1]],
                plaque: [0.2, 4.6, 0.32, 0.32],
                paint: '#d793a8',
              },
              2: { paint: scarlet },
              3: { paint: mint },
              4: { paint: navy },
              5: { paint: green },
              6: { lintel: white, paint: mint },
              7: { paint: navy },
            },
          },
        ],
      ],
    },
    // 28 and 30.
    {
      type: 'lintelRow',
      setBack: 2.1,
      eaves: 5.6,
      ridge: 7.5,
      depth: 7.35,
      wall: buff,
      stackWall: red,
      lintel: stone,
      lower: [[0.7, 1.35, 2]],
      upperWindows: [
        [0.19, 0.95, 1],
        [0.72, 0.95, 1],
      ],
      outrigger: { two: 4.3, eaves: 5.1, ridge: 6.5, wall: buff },
      yard: { deep: 18, kind: 'fence', shed: true },
      paving: 'tiles',
      homes: [
        ['w176321031', 'R', { edge: 2, garden: 'rail', paint: navy }],
        ['w176321035', 'L', { edge: 4, garden: 'picket', paint: '#e6e4dc' }],
      ],
    },
    // 32 and 34.
    {
      type: 'plainRow',
      setBack: 2.4,
      eaves: 5.4,
      ridge: 7.4,
      depth: 6.9,
      wall: brown,
      stackWall: brown,
      lintel: brown,
      outrigger: { two: 2.6, one: 2, eaves: 4.4, ridge: 5.4, roof: 'lean', wall: brown },
      yard: { deep: 18, kind: 'fence', shed: true },
      garden: 'hedge',
      paving: 'tiles',
      homes: [
        ['w176321018', 'R', { edge: 4, paint: black }],
        ['w176321027', 'L', { edge: 2, coat: 'painted:#e6e3d9', garden: 'picket', paint: green }],
      ],
    },
    // The pair south of the lane.
    {
      type: 'lintelRow',
      edge: 2,
      eaves: 5.5,
      ridge: 7.1,
      depth: 7.9,
      wall: brown,
      stackWall: brown,
      lintel: stone,
      outrigger: { one: 2.6, low: 2.4, wall: white },
      garden: 'hedge',
      paving: 'tiles',
      homes: [
        ['w176321029', 'R', { paint: scarlet, flank: 'hedge' }],
        ['w176321015', 'L', { paint: navy, garden: 'picket' }],
      ],
    },
    // Three houses which stand alone between 34 and the lane at 56.
    {
      type: 'infill',
      edge: [2, 4],
      eaves: 5.6,
      ridge: 7.3,
      depth: 6.6,
      front: {
        eaves: 5.6,
        ridge: 7.2,
        roof: 'gable',
        walls: { front: { lower: [[0.5, 2.2, 3]], upper: [[0.5, 1.9, 3]] }, left: {}, right: {} },
      },
      door: 0.8,
      doorStyle: 'fan',
      porch: 'hood',
      wall: buff,
      cover: tiles,
      lower: [],
      upperWindows: [[0.13, 0.7, 1]],
      drive: 'front',
      garden: 'hedge',
      thrift: true,
      homes: [['w167062612', 'L', { paint: green }]],
    },
    {
      type: 'infill',
      edge: 2,
      eaves: 5.5,
      ridge: 8.2,
      depth: 11.6,
      ridgeAt: 6.4,
      wall: white,
      cover: tiles,
      porch: 'canopy',
      hood: '#e2dfd6',
      lower: [[0.66, 2.5, 4]],
      upperWindows: [
        [0.22, 1.1, 2],
        [0.7, 1.9, 3],
      ],
      loft: ['box', 'solar'],
      rear: 3,
      drive: 'front',
      garden: 'open',
      thrift: true,
      homes: [['w167062615', 'L', { paint: navy }]],
    },
    {
      type: 'lintelRow',
      edge: 2,
      eaves: 5.6,
      ridge: 7.7,
      depth: 8.4,
      wall: buff,
      stackWall: buff,
      lintel: stone,
      lower: [
        [0.19, 1, 1],
        [0.81, 1, 1],
      ],
      upperWindows: [
        [0.19, 1, 1],
        [0.5, 0.8, 1],
        [0.81, 1, 1],
      ],
      stack: 'both',
      pots: 4,
      stackRows: 1,
      outrigger: { one: 2.6, side: 'both', wall: buff },
      garden: 'hedge',
      flank: 'hedge',
      paving: 'tiles',
      homes: [['w167062620', 'C', { paint: black }]],
    },
    // 56A to 56D along their lane. Two fronts each come forward beside a pair of
    // sheltered doors, and one roof runs low over all.
    {
      type: 'infill',
      road: 'w176321023',
      edge: 3,
      floors: 1,
      eaves: 3.6,
      ridge: 6,
      wall: buff,
      cover: 'slate:#66686c',
      frame: '#4b4c4c',
      porch: 'recess',
      lower: [
        [0.4, 0.8, 1],
        [0.73, 2, 3],
      ],
      upperWindows: [],
      heads: [2.3, 5],
      loft: ['lights'],
      garden: 'open',
      thrift: true,
      homes: [
        [
          'w167062611',
          'R',
          { paint: green, walls: { left: { lower: [[0.3, 1.2, 2]], gable: [[0.5, 1.4, 2]] } } },
        ],
        ['w1211137587', 'L', { paint: green }],
        ['w1211137586', 'R', { paint: navy }],
        ['w1211137585', 'L', { paint: navy, walls: { right: { gable: [[0.5, 1.4, 2]] } } }],
      ],
    },
    // Hipped bungalows under one roof.
    {
      type: 'bungalow',
      edge: 4,
      eaves: 3,
      ridge: 5.3,
      depth: 7.8,
      wall: buff,
      cover: tiles,
      stackWall: buff,
      stack: 'far',
      pots: 2,
      bay: { wide: 2.4, out: 0.6, top: 'flat', at: 0.66, base: red },
      lower: [],
      garden: 'hedge',
      drive: 'front',
      paving: 'concrete',
      thrift: true,
      homes: [
        ['w176321017', 'L', { rear: 2.7, paint: green }],
        ['w176321025', 'R', { rear: 2.7, wall: white, paint: navy }],
      ],
    },
    // Hipped pairs of about 1930 with their doors at the outer ends. One more
    // stands on the even side.
    {
      type: 'councilPlain',
      eaves: 5.5,
      ridge: 7.9,
      depth: 7.2,
      wall: buff,
      stackWall: buff,
      cover: tiles,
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
      paving: 'concrete',
      drive: 'front',
      rear: 2.7,
      thrift: true,
      homes: [
        ['w176318988', 'L', { edge: 0, loft: ['box'], wall: white, garden: 'fence', paint: navy }],
        ['w176318970', 'R', { edge: 0, garden: 'hedge', paint: green }],
        ['w176318987', 'L', { edge: 0, garden: 'open', paint: scarlet }],
        ['w176318971', 'R', { edge: 0, garden: 'hedge', paint: black, wall: white }],
        ['w176318979', 'L', { edge: 2, garden: 'hedge', paint: green }],
        ['w176318993', 'R', { edge: 0, garden: 'picket', paint: navy }],
        ['w176318973', 'L', { edge: 0, depth: 6.85, garden: 'picket', wall: white, paint: black }],
        [
          'w176318975',
          'R',
          { edge: 0, depth: 6.85, garden: 'open', loft: ['box'], rear: [4.7, 5.5, 'lean'], paint: green },
        ],
        ['w176318974', 'L', { edge: 2, garden: 'hedge', paint: mint }],
        ['w176321021', 'L', { edge: 2, garden: 'fence', depth: 8, rear: 2.8, paint: navy }],
        ['w176321030', 'R', { edge: 4, garden: 'hedge', depth: 8, wall: white, paint: scarlet }],
      ],
    },
    // The corner of Bermuda Road: a pair and the house north of the bungalow.
    {
      type: 'lintelRow',
      edge: 0,
      eaves: 5.6,
      ridge: 7.7,
      depth: 7,
      wall: buff,
      stackWall: buff,
      lintel: stone,
      outrigger: { one: 2.4, wall: buff },
      garden: 'wall',
      gardenWall: buff,
      divider: 'wall',
      paving: 'tiles',
      homes: [
        ['w176318969', 'R', { paint: navy }],
        ['w176318982', 'L', { paint: scarlet, stretch: [0, -1] }],
      ],
    },
    {
      type: 'redArchRow',
      edge: 2,
      eaves: 5.9,
      ridge: 8.2,
      depth: 7.6,
      wall: buff,
      stackWall: buff,
      lower: [
        [0.2, 1.3, 2],
        [0.8, 1.3, 2],
      ],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.5, 0.8, 1],
        [0.8, 0.95, 1],
      ],
      stack: 'both',
      stackRows: 1,
      pots: 4,
      garden: 'wall',
      gardenWall: buff,
      divider: 'wall',
      paving: 'tiles',
      homes: [
        [
          'w167079850',
          'C',
          {
            paint: black,
            rear: [
              [2.2, 5.5],
              [12, 2.4],
            ],
          },
        ],
      ],
    },

    // Bermuda Road.
    {
      type: 'bungalow',
      road: 'w4076032',
      eaves: 2.9,
      ridge: 5,
      wall: buff,
      cover: tiles,
      glazing: 'plain',
      porch: 'recess',
      garden: 'hedge',
      drive: 'front',
      paving: 'concrete',
      thrift: true,
      homes: [
        ['w168151371', 'C', { edge: 3, paint: green }],
        [
          'w167079861',
          'C',
          {
            edge: 5,
            depth: 7.6,
            main: [4.2, 13.6],
            side: 2.6,
            add: [{ at: [0.2, 4.1, -0.5, 0.02], wing: { eaves: 2.6, garage: true } }],
            drive: 'garage',
            rear: 2.5,
            door: 8.9,
            lower: [
              [0.47, 2, 3],
              [0.84, 2, 3],
            ],
            paint: navy,
          },
        ],
      ],
    },
    {
      type: 'mansardRow',
      road: 'w4076032',
      edge: [7, 1],
      eaves: 5.5,
      ridge: 8.3,
      knee: [2, 0.8],
      ridgeAt: 3.8,
      rearEaves: 5.2,
      depth: 9,
      wall: buff,
      rear: 2.8,
      garden: 'rail',
      thrift: true,
      homes: [
        [
          'w168151377',
          'RLRL',
          { at: [4.65, 9.3, 13.2], each: { 1: { paint: scarlet }, 2: { paint: green }, 3: { paint: navy } } },
        ],
      ],
    },

    // Bermuda Terrace on its footpath, from the west, with the lower end house.
    {
      type: 'bandedRow',
      road: 'w4076035',
      edge: 19,
      eaves: 5.6,
      ridge: 7.8,
      depth: 7.6,
      wall: buff,
      stackWall: buff,
      lintel: red,
      arch: 'gauged',
      panes: [2, 1],
      lower: [[0.69, 1.35, 2]],
      upperWindows: [
        [0.2, 0.8, 1],
        [0.7, 0.95, 1],
      ],
      rear: [
        [3, [4.4, 5.6, 'lean']],
        [9, 2.6],
      ],
      yard: { deep: 12, kind: 'fence', gate: 'left', shed: true },
      garden: 'rail',
      paving: 'tiles',
      homes: [
        [
          'w168151378',
          'RLRLRLRLRL',
          {
            at: [4.9, 9.7, 13.7, 17.7, 21.7, 25.8, 29.9, 33.9, 38.2],
            each: {
              0: { paint: navy },
              1: { paint: '#4fa5b0' },
              2: { paint: black },
              3: { paint: green },
              4: { paint: scarlet },
              5: { paint: '#4fa5b0' },
              6: { paint: black },
              7: { paint: navy },
              8: { paint: green },
              9: { paint: scarlet, eaves: 5.4, ridge: 6.8, depth: 4.8, yard: false, flank: 'hedge' },
            },
          },
        ],
      ],
    },

    // Linden Close.
    {
      type: 'councilPlain',
      road: linden,
      edge: 4,
      eaves: 5.5,
      ridge: 7.8,
      depth: 7.5,
      wall: buff,
      stackWall: buff,
      cover: tiles,
      crest: '#4f433a',
      porch: 'lean',
      hood: tiles,
      rear: [2.5, 3.3],
      garden: 'picket',
      paving: 'flags',
      thrift: true,
      homes: [
        ['w169224317', 'L', { wall: white, paint: navy }],
        ['w175257279', 'R', { paint: green }],
      ],
    },

    // Harvey Goodwin Avenue, west side, from the north.
    // A pair between two timbered wings, and two more on which one slope of the
    // roof runs down to the doors.
    {
      ...winged,
      type: 'wingPair',
      eaves: 5.1,
      ridge: 6.9,
      depth: 5.8,
      front: wing(5.2, 6.7),
      upperWindows: [[0.16, 0.9, 2]],
      porch: 'hood',
      rear: [5.2, 6.4, 'shed'],
      homes: [
        ['w175719321', 'R', { edge: [2, 4], ...bay(1.04, 1.44), paint: scarlet }],
        [
          'w175719320',
          'L',
          { edge: [0, 2], ...bay(2.15, 1.97), door: 0.6, upperWindows: [[0.11, 0.7, 1]], paint: green },
        ],
      ],
    },
    {
      ...winged,
      type: 'wingPair',
      eaves: 3.3,
      ridge: 7.2,
      ridgeAt: 5.2,
      rearEaves: 5.4,
      depth: 7.6,
      front: wing(5.4, 7.1),
      upperWindows: [],
      dormers: [{ at: 0.17, wide: 1.4, lights: 2, high: 0.9, roof: 'flat', up: 1.2 }],
      homes: [
        ['w175719318', 'R', { edge: [4, 6], ...bay(1, 1.1), paint: navy, garden: 'privet', rear: 3 }],
        [
          'w175719317',
          'L',
          {
            edge: [1, 3],
            ...bay(3.2, 1.6),
            paint: scarlet,
            garden: 'fence',
            yard: { deep: 8, kind: 'fence', gate: 'none' },
          },
        ],
        [
          'w175719314',
          'R',
          {
            edge: [1, 3],
            ...bay(1.15, 1.88),
            paint: black,
            wall: buff,
            upper: buff,
            depth: 8.1,
            yard: { deep: 8, kind: 'fence', gate: 'none' },
          },
        ],
        [
          'w175719322',
          'L',
          {
            edge: [3, 5],
            ...bay(3.9, 1.4),
            paint: green,
            wall: buff,
            upper: buff,
            garden: 'fence',
            depth: 8.1,
            rear: [5.2, 6.8, 'gable'],
            yard: { deep: 8, kind: 'fence', gate: 'none' },
          },
        ],
      ],
    },
    // Pairs with a small gable over each tall bay, as at 40.
    {
      type: 'timberedSemi',
      road: harvey,
      edge: 0,
      eaves: 5.5,
      ridge: 8.2,
      roof: 'gable',
      depth: 7.1,
      cover: clay,
      crest: '#87523f',
      wall: buff,
      upper: buff,
      quoins: red,
      stackWall: red,
      bay: { apron: buff, base: red },
      porch: 'lean',
      hood: clay,
      paving: 'tiles',
      garden: 'wall',
      gardenWall: red,
      piers: 'cap',
      homes: [
        ['w175719323', 'L', { paint: navy, loft: ['box'] }],
        ['w166961541', 'R', { paint: green }],
        [
          'w175719324',
          'L',
          { ridge: 7.7, ridgeAt: 3.55, wall: white, upper: white, bay: { apron: white }, paint: scarlet },
        ],
        [
          'w166961556',
          'R',
          {
            ridge: 7.7,
            ridgeAt: 3.55,
            wall: white,
            upper: white,
            bay: { apron: white },
            garden: 'hedge',
            paint: black,
          },
        ],
      ],
    },
    {
      type: 'bungalow',
      road: harvey,
      edge: 0,
      eaves: 2.9,
      ridges: 'across',
      cover: clay,
      crest: '#87523f',
      stackWall: red,
      garden: 'wall',
      gardenWall: red,
      drive: 'front',
      paving: 'concrete',
      thrift: true,
      homes: [
        [
          'w166961538',
          'C',
          { yard: { deep: 8, kind: 'fence', gate: 'none' }, ridge: 5.2, wall: buff, paint: green },
        ],
        [
          'w166961554',
          'C',
          { yard: { deep: 8, kind: 'fence', gate: 'none' }, ridge: 4.9, wall: white, paint: navy },
        ],
      ],
    },
    {
      type: 'infill',
      road: harvey,
      edge: 1,
      floors: 1,
      eaves: 3.3,
      ridge: 5.9,
      ridges: 'across',
      wall: white,
      cover: clay,
      crest: '#87523f',
      porch: 'hood',
      hood: '#e2dfd6',
      lower: [[0.68, 2.1, 3]],
      upperWindows: [],
      gableWindows: [[0.5, 1.4, 2]],
      garden: 'hedge',
      drive: 'front',
      paving: 'concrete',
      thrift: true,
      homes: [['w166961544', 'L', { paint: scarlet, yard: { deep: 8, kind: 'fence', gate: 'none' } }]],
    },

    // The small house at the end of the lane behind. The survey carries it 4 m
    // further north than the outline.
    {
      type: 'infill',
      road: 'w309247662',
      edge: 3,
      eaves: 4.9,
      ridge: 6.6,
      ridges: 'across',
      wall: buff,
      cover: 'slate:#66686c',
      frame: '#4b4c4c',
      lower: [[0.7, 2.3, 0]],
      upperWindows: [
        [0.3, 0.95, 2, 4.6],
        [0.7, 0.95, 2, 4.6],
      ],
      garden: 'open',
      thrift: true,
      homes: [
        ['w309247665', 'L', { paint: navy, add: [{ at: [0.1, 8.5, 4.4, 8.4], wing: [4.9, 6.5, 'gable'] }] }],
      ],
    },
    // No shed of the kit is narrower than 1.9 m. `stretch` makes the three smallest
    // 0.1 to 0.3 m wider than they are mapped.
    {
      type: 'shed',
      homes: [
        ['w1573844786', 'C', { edge: 0 }],
        ['w1573844790', 'C', { edge: 0 }],
        ['w1573844791', 'C', { edge: 0, stretch: [0.3, 0] }],
        ['w1573844792', 'C', { edge: 0 }],
        ['w1573844793', 'C', { edge: 0 }],
        ['w1573844787', 'C', { edge: 2 }],
        ['w1573844788', 'C', { edge: 2 }],
        ['w1573844789', 'C', { edge: 2, eaves: 2.1, ridge: 2.6 }],
        ['w1573844794', 'C', { edge: 2, stretch: [0, 0.1] }],
        ['w1573844795', 'C', { edge: 2, stretch: [0, 0.3] }],
        ['w1573844796', 'C', { edge: 2, eaves: 2.1, ridge: 2.6 }],
      ],
    },
  ],
} satisfies StreetStudy
