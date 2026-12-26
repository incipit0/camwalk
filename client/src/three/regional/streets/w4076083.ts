import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Richmond Road, from Huntingdon Road through Wentworth Road towards St Augustine's.
// The 2012 Castle and Victoria Road appraisal with 2013 addendum describes low garden
// walls, gault terraces, bays and older villas here. It records Harold Terrace by
// 1886 and Herbert Terrace by 1892. Keep the name stones blank where unidentified.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf#page=29
// The 3 November 2011 West/Central committee report on 82 Richmond Road describes
// both yard entrances and the 18 m commercial extension behind the house.
// https://democracy.cambridge.gov.uk/documents/g870/Public%20reports%20pack%2003rd-Nov-2011%2019.00%20West%20Central%20Area%20Committee.pdf?T=10#page=63
// The extension had gone when the yard was photographed on 27 April 2014.
// https://cambridge2000.com/cambridge2000/html/2014/P42719031.html
//
// OSM supplies street sides and individual returns. Eaves and ridges follow
// the EA 1 m survey where fitted, averaged on party lines (local flight date
// unknown). Doors, divisions of broad outlines, colours, garden treatments,
// bay and dormer positions, lamp and parking locations are estimates.

const dark = 'gault:#a49373'
const buff = 'gault:#bdae87'
const white = 'painted:#edeae4'
const ivory = 'painted:#e6decb'
const green = '#335044'
const black = '#282b30'
const blue = '#2c445c'
const wine = '#803934'
const gate: HomeChange = { garden: 'wall', gardenWall: buff, divider: 'wall', paving: 'tiles', piers: 'cap' }
const kitchen: HomeChange['rear'] = [
  [3.6, [4.95, 6.25, 'shed']],
  [11, [2.4, 3.1, 'lean']],
]
const returnRoof: HomeChange['rear'] = [5, 6.2, 'shed']
const twoBays: HomeChange = {
  thrift: true,
  bay: { twin: true, wide: 2.5, at: 0.8 },
  upperWindows: [[0.5, 0.86, 1]],
  stack: 'both',
}
const plain: HomeChange = {
  bay: false,
  lower: [[0.68, 1, 1]],
  upperWindows: [
    [0.24, 0.8, 1],
    [0.67, 1, 1],
  ],
  porch: 'none',
}

export default {
  footway: 1.65,
  posts: [
    [0, -1, 42, 'lamp'],
    [1, 1, 14, 'lamp'],
    [1, -1, 52, 'lamp'],
    [1, 1, 95, 'lamp'],
    [2, -1, 19, 'lamp'],
    [2, 1, 68, 'lamp'],
    [3, -1, 23.8, 'lamp'],
    [4, 1, 27.2, 'lamp'],
  ],
  parking: [
    [1, 12, -3.2, 6],
    [1, 18, -3.2, 3],
    [2, 12, 3.2, 4],
    [2, 18, 3.2, 1],
    [2, 65, -3.2, 0],
    [2, 72, -3.2, 2],
    [2, 88, 3.2, 6],
    [3, 17, -3.2, 3],
    [3, 23, -3.2, 6],
    [4, 17, 3.2, 2],
  ],
  homes: [
    // North-west. Individual villas give way to narrower joined plots.
    {
      type: 'tallBayRow',
      ...gate,
      edge: 0,
      eaves: 6.85,
      ridge: 9.1,
      depth: 8,
      wall: buff,
      porch: 'round',
      outrigger: false,
      homes: [
        ['w1549994537', 'R', { paint: black }],
        ['w161718624', 'L', { paint: green, loft: ['lights'] }],
      ],
    },
    {
      type: 'gabledVilla',
      ...gate,
      edge: 0,
      eaves: 6.65,
      ridge: 9.65,
      depth: 8.35,
      rear: returnRoof,
      homes: [
        [
          'w161718675',
          'C',
          {
            ...twoBays,
            gables: [{ wide: 3.45, window: [1, 2], wall: 'render:#e6dcc4' }],
            paint: wine,
            garden: 'privet',
          },
        ],
      ],
    },
    {
      type: 'stoneBayVilla',
      ...gate,
      edge: 2,
      eaves: 6.2,
      ridge: 8.55,
      depth: 8.6,
      wall: dark,
      rear: kitchen,
      homes: [
        ['w1549994538', 'L', { paint: green, garden: 'rail' }],
        ['w161718730', 'R', { edge: 0, paint: blue, loft: ['box'] }],
        ['w1549994539', 'L', { paint: black }],
      ],
    },
    {
      type: 'tallBayRow',
      ...gate,
      edge: 2,
      eaves: 6.45,
      ridge: 8.75,
      depth: 8.2,
      wall: buff,
      rear: kitchen,
      homes: [
        ['w161718754', 'R', { paint: blue, coat: ivory }],
        ['w1549994540', 'L', { edge: 0, paint: wine, garden: 'privet', loft: ['light'] }],
      ],
    },
    {
      type: 'stoneBayVilla',
      ...gate,
      edge: 2,
      eaves: 6.95,
      ridge: 9.5,
      depth: 7.8,
      wall: buff,
      rear: returnRoof,
      homes: [
        ['w161718814', 'C', { ...twoBays, paint: black, dormers: [{ wide: 1.6, lights: 2 }], piers: 'ball' }],
      ],
    },

    // The middle of the road continues outside these batches.
    {
      type: 'redBayRow',
      ...gate,
      edge: 2,
      eaves: 5.8,
      ridge: 8.25,
      depth: 9.65,
      wall: dark,
      rear: returnRoof,
      homes: [
        ['w1549994547', 'R', { paint: green }],
        ['w1549994548', 'L', { paint: wine, coat: white }],
      ],
    },
    {
      type: 'tallBayRow',
      ...gate,
      edge: 2,
      eaves: 6.45,
      ridge: 8.7,
      depth: 9.6,
      wall: buff,
      rear: returnRoof,
      homes: [
        ['w1549994549', 'R', { paint: blue, loft: ['lights'] }],
        ['w161719086', 'L', { edge: 0, paint: green, garden: 'privet' }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...gate,
      edge: 0,
      eaves: 5.95,
      ridge: 8.4,
      depth: 9.17,
      wall: dark,
      rear: returnRoof,
      homes: [
        ['w1549994550', 'R', { edge: 2, paint: green }],
        ['w1549994551', 'L', { paint: black, coat: ivory, bay: { wide: 1.8 } }],
        ['w1549994552', 'R', { paint: wine, loft: ['light'] }],
        ['w1549994553', 'L', { paint: blue }],
        ['w1549994554', 'R', { edge: 2, paint: black, loft: ['box'] }],
      ],
    },
    {
      type: 'lintelRow',
      ...gate,
      edge: 0,
      eaves: 6.4,
      ridge: 8.7,
      depth: 9.1,
      wall: buff,
      rear: kitchen,
      homes: [
        [
          'w1549994556',
          'L',
          {
            garden: 'open',
            paint: green,
            walls: {
              right: {
                upper: [
                  [0.25, 0.83, 1],
                  [0.74, 0.83, 1],
                ],
                lower: [[0.7, 1, 1]],
              },
            },
          },
        ],
      ],
    },

    // First six east of Wentworth. Three deep pairs of rear wings on the map.
    {
      type: 'redBayRow',
      ...gate,
      edge: 0,
      eaves: 5.6,
      ridge: 8,
      depth: 8.05,
      wall: buff,
      rear: returnRoof,
      homes: [
        [
          'w161719168',
          'RLRLRL',
          {
            at: [4.65, 9.5, 14.15, 18.85, 23.8],
            each: {
              0: {
                paint: green,
                garden: 'open',
                bay: false,
                lower: [[0.67, 1.61, 2]],
                walls: { left: { upper: [[0.37, 0.78, 1]] } },
              },
              1: { paint: blue, coat: white },
              2: { paint: black, plaque: [0.17, 3.3] },
              3: { paint: wine, loft: ['box'] },
              4: { paint: blue, garden: 'privet', footway: 6.5, crossing: 6.19 },
              5: { paint: green, loft: ['lights'] },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...gate,
      edge: 2,
      eaves: 5.9,
      ridge: 8.04,
      depth: 8.65,
      wall: dark,
      rear: kitchen,
      homes: [
        [
          'w161719258',
          'RLR',
          {
            at: [4.8, 9.6],
            each: {
              0: { paint: blue },
              1: { paint: black, coat: ivory },
              2: { paint: wine, garden: 'privet' },
            },
          },
        ],
      ],
    },
    {
      type: 'tallBayRow',
      ...gate,
      edge: 0,
      eaves: 5.8,
      ridge: 7.8,
      depth: 7.1,
      wall: buff,
      rear: kitchen,
      homes: [
        [
          'w161719259',
          'RLRLRL',
          {
            each: {
              0: { paint: blue },
              1: { paint: green, loft: ['box'] },
              2: { paint: wine, coat: ivory },
              3: { paint: blue },
              4: { paint: black, loft: ['light'] },
              5: { paint: green, garden: 'rail' },
            },
          },
        ],
      ],
    },
    {
      type: 'bandedRow',
      edge: 0,
      eaves: 5.5,
      ridge: 8,
      depth: 7.95,
      wall: dark,
      rear: kitchen,
      garden: 'wall',
      divider: 'wall',
      homes: [
        [
          'w161719295',
          'RLRLRL',
          {
            each: {
              0: { paint: black, loft: ['box'] },
              1: { paint: blue },
              2: { paint: wine, plaque: [0.21, 3.28] },
              3: { paint: green, coat: white },
              4: { paint: blue, loft: ['lights'] },
              5: { paint: black },
            },
          },
        ],
      ],
    },
    // Broad L behind a short forward arm.
    {
      type: 'infill',
      edge: [0, 2],
      eaves: 5.5,
      ridge: 7.45,
      depth: 10,
      wall: buff,
      garden: 'privet',
      drive: 'none',
      rear: 2.65,
      front: { eaves: 5.42, ridge: 7.3, roof: 'gable', wall: buff },
      homes: [
        [
          'w161719301',
          'R',
          {
            paint: blue,
            lower: [[0.34, 1.9, 3]],
            upperWindows: [
              [0.14, 1.1, 2],
              [0.36, 1.55, 2],
            ],
          },
        ],
      ],
    },

    // South-east. The tall pair is set well back from the road.
    {
      type: 'stoneBayVilla',
      edge: 2,
      eaves: 6.3,
      ridge: 8.9,
      depth: 9.75,
      wall: buff,
      homes: [
        ['w161720349', 'C', { ...twoBays, paint: green, piers: 'cap' }],
        ['w161720357', 'R', { paint: blue, garden: 'privet' }],
      ],
    },
    {
      type: 'stoneBayVilla',
      edge: 4,
      eaves: 6.6,
      ridge: 8.9,
      depth: 10.45,
      wall: dark,
      rear: kitchen,
      homes: [['w161720359', 'C', { ...twoBays, paint: wine, loft: ['lights'] }]],
    },
    {
      type: 'gabledVilla',
      edge: 6,
      eaves: 6.8,
      ridge: 9.8,
      depth: 10.45,
      wall: buff,
      rear: kitchen,
      homes: [
        [
          'w161720362',
          'RL',
          { piers: 'ball', each: { 0: { paint: black }, 1: { paint: green, garden: 'privet' } } },
        ],
      ],
    },

    // Halifax Road to the recreation ground path. Five pairs under one roof.
    {
      type: 'redBayRow',
      ...gate,
      edge: 18,
      eaves: 5.8,
      ridge: 8,
      depth: 8.2,
      wall: buff,
      rear: returnRoof,
      homes: [
        [
          'w161720315',
          'RLRLRLRLRL',
          {
            at: [4.3, 8.7, 13, 17.4, 21.5, 25.8, 30, 34.45, 38.6],
            each: {
              0: { paint: green },
              1: { paint: blue, loft: ['lights'] },
              2: { paint: black, coat: white },
              3: { paint: green },
              4: { paint: wine, plaque: [0.2, 3.22] },
              5: { paint: blue, garden: 'rail' },
              6: { paint: green, loft: ['box'] },
              7: { paint: wine, coat: ivory },
              8: { paint: blue },
              9: {
                paint: black,
                garden: 'open',
                bay: false,
                lower: [[0.67, 1.61, 2]],
                walls: { right: { upper: [[0.5, 0.83, 1]] } },
              },
            },
          },
        ],
      ],
    },
    {
      type: 'bandedRow',
      ...gate,
      edge: 4,
      eaves: 5.8,
      ridge: 7.4,
      depth: 9.9,
      wall: dark,
      rear: 2.6,
      homes: [['w161720272', 'RL', { each: { 0: { paint: green }, 1: { paint: wine, garden: 'privet' } } }]],
    },
    {
      type: 'stoneBayRow',
      ...gate,
      edge: 2,
      eaves: 5.38,
      ridge: 7.9,
      depth: 8.2,
      wall: buff,
      rear: returnRoof,
      homes: [['w161720253', 'RL', { each: { 0: { paint: blue, coat: ivory }, 1: { paint: green } } }]],
    },
    {
      type: 'stoneBayRow',
      ...gate,
      edge: 14,
      eaves: 5.6,
      ridge: 8.3,
      depth: 9.65,
      wall: dark,
      rear: kitchen,
      homes: [
        [
          'w161720250',
          'LRLRL',
          {
            each: {
              0: { paint: wine, loft: ['light'], crossing: 6.15 },
              1: { paint: black },
              2: { paint: blue, coat: white },
              3: { paint: green, loft: ['box'] },
              4: { paint: black },
            },
          },
        ],
      ],
    },
    // The old outline still includes the workshop behind 82. Set the house a
    // hand's breadth back and stop its solid footprint at the original rear wall.
    {
      type: 'stoneBayRow',
      ...gate,
      edge: 4,
      eaves: 5.9,
      ridge: 8.05,
      depth: 8.6,
      wall: buff,
      setBack: 0.12,
      rear: false,
      outrigger: false,
      homes: [
        [
          'w161720224',
          'L',
          {
            paint: green,
            upperWindows: [
              [0.18, 0.87, 1],
              [0.67, 1.23, 1],
            ],
            walls: { right: { upper: [[0.65, 1, 1]] } },
          },
        ],
      ],
    },
    // Between the two entrances to the yard.
    {
      type: 'tallBayRow',
      ...gate,
      edge: 2,
      eaves: 6.1,
      ridge: 8,
      depth: 8.05,
      wall: buff,
      outrigger: { two: 3.8, one: 2 },
      homes: [
        [
          'w161720197',
          'RLRL',
          {
            each: {
              0: { paint: blue, loft: ['light'] },
              1: { paint: green },
              2: { paint: wine, coat: ivory },
              3: { paint: black, garden: 'privet' },
            },
          },
        ],
      ],
    },
    {
      type: 'redBayRow',
      ...gate,
      edge: 2,
      eaves: 6,
      ridge: 8.7,
      depth: 8.6,
      wall: dark,
      rear: returnRoof,
      homes: [
        [
          'w161720196',
          'RLR',
          {
            each: {
              0: { paint: green },
              1: { paint: blue, loft: ['lights'] },
              2: { paint: wine, coat: white },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...gate,
      edge: 6,
      eaves: 5.85,
      ridge: 8.1,
      depth: 6.4,
      wall: buff,
      rear: kitchen,
      homes: [
        ['w161720190', 'RL', { each: { 0: { ...plain, paint: wine }, 1: { paint: black, loft: ['box'] } } }],
      ],
    },
    {
      type: 'postWarSemi',
      edge: 6,
      eaves: 5.9,
      ridge: 7.2,
      depth: 8.9,
      wall: buff,
      rear: 2.6,
      homes: [
        [
          'w161720117',
          'LR',
          { garden: 'hedge', drive: 'none', each: { 0: { paint: green }, 1: { paint: blue, garden: 'beds' } } },
        ],
      ],
    },
  ],
} satisfies StreetStudy
