import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wellbrook Way, Girton. The short northern arm and the curl of w4076052.
// The setts, granite strips, kerbs and paving continue from wellbrookGround.
// Hugh Venables, 1 September 2012, and Keith Edkins, 9 May 2010, as in
// wellbrookRows: buff brick, tiled gables, white hoods and casements.
// https://www.geograph.org.uk/photo/3154134
// https://www.geograph.org.uk/photo/1849491
// OSM outlines and the EA 1 m regional composite (2022) give the steps,
// spans and ridge heights. Date of individual roof samples uncertain.
// Eaves allow for tiles in wall samples. Missing heights, exact finishes,
// windows, door hands, the use of the end garage and planted edges estimated.
const stock = 'gault:#9e815b'
const straw = 'gault:#a98d68'
const ochre = 'gault:#93764e'
const warm = 'concrete:#51483e'
const red = '#823b35'
const sage = '#587267'
const dark = '#303d49'
const pair = {
  wall: stock,
  lintel: ochre,
  cover: 'concrete:#4e4840',
  gutter: '#25272a',
  trim: '#efeeea',
  sill: '#e3ded1',
  frame: '#efeeea',
  glazing: 'plain',
  overhang: 0.2,
  doorStyle: 'panel',
  paint: dark,
  door: 0.98,
  porch: 'hood',
  hood: '#efeeea',
  garden: 'beds',
  drive: 'none',
  paving: 'flags',
  tall: [1.35, 1.22],
  heads: [2.16, 4.68],
  flatBacks: true,
  lower: [[0.72, 1.5, 2]],
  upperWindows: [
    [0.2, 0.58, 1],
    [0.72, 1.25, 2],
  ],
} satisfies HomeChange
const hall = {
  ...pair,
  road: 'w4076052',
  lower: [
    [0.21, 1.63, 2],
    [0.79, 1.63, 2],
  ],
  upperWindows: [
    [0.21, 1.42, 2],
    [0.5, 0.87, 1],
    [0.79, 1.42, 2],
  ],
  paving: 'block',
} satisfies HomeChange

export default {
  homes: [
    // The end house on the west side, then the pair nearer the corner.
    {
      type: 'infill',
      ...pair,
      homes: [
        [
          'w1098930175',
          'L',
          {
            edge: 0,
            depth: 9.35,
            eaves: 5.03,
            ridge: 8.1,
            cover: warm,
            paint: sage,
            walls: { left: { upper: [[0.43, 0.85, 1]] } },
            garden: 'open',
          },
        ],
        ['w486142373', 'R', { edge: 2, eaves: 5.15, ridge: 8.05, paint: red, wall: straw }],
        ['w1098930180', 'L', { edge: 2, eaves: 5.15, ridge: 8.05, wall: straw }],
      ],
    },
    // The first half of the cranked pair with w728028065. The diagonally
    // shared wall runs in under the roof, between the two front doors.
    {
      type: 'infill',
      ...hall,
      road: 'w1369938892',
      homes: [
        [
          'w486142410',
          'C',
          {
            edge: 3,
            crossing: 4.48,
            // Meet the other ridge halfway down the diagonal party wall.
            depth: 7.305,
            ridgeAt: 3.6525,
            levels: [18.17, 20.8],
            roof: 'hip',
            wall: ochre,
            cover: warm,
            plot: 2.32,
            garden: 'open',
            paint: red,
            walls: { left: { lower: [[0.44, 1.7, 2]], upper: [[0.44, 1.35, 2]] } },
          },
        ],
      ],
    },
    // The broad front of the L faces the path across the carriageway.
    // The return looks along the open verge at the top of the bend.
    {
      type: 'infill',
      ...hall,
      homes: [
        [
          'w486142316',
          'C',
          {
            edge: 3,
            crossing: 4.17,
            depth: 5.55,
            garden: 'open',
            plot: 2.08,
            eaves: 5.12,
            ridge: 7.95,
            rear: [5.1, 7.8, 'gable'],
            paint: sage,
            lower: [
              [0.16, 1.72, 2],
              [0.34, 0.8, 1],
              [0.77, 1.7, 2],
            ],
            upperWindows: [
              [0.16, 1.52, 2],
              [0.34, 0.85, 1],
              [0.5, 0.78, 1],
              [0.77, 1.52, 2],
            ],
            walls: { left: { lower: [[0.53, 1.43, 2]], upper: [[0.53, 1.43, 2]] } },
          },
        ],
        [
          'w486142369',
          'C',
          {
            footway: 4.92,
            crossing: 3.19,
            edge: 2,
            eaves: 5.04,
            ridge: 7.9,
            cover: warm,
            roof: 'hip',
            wall: straw,
            paint: red,
            drive: 'front',
            garden: 'hedge',
            porch: 'lean',
            hood: warm,
          },
        ],
      ],
    },
    // Along the outside of the bend, the gardens become much shallower.
    {
      type: 'infill',
      ...pair,
      road: 'w4076052',
      edge: 2,
      homes: [
        [
          'w486142395',
          'R',
          {
            crossing: 4.41,
            eaves: 5.04,
            ridge: 7.9,
            plot: 0.94,
            door: 1.4,
            porch: 'lean',
            hood: warm,
            lower: [[0.67, 1.83, 3]],
            upperWindows: [
              [0.2, 0.93, 1],
              [0.67, 1.59, 2],
            ],
            garden: 'open',
          },
        ],
        [
          'w486142416',
          'R',
          {
            eaves: 5.21,
            ridge: 8,
            paint: sage,
            door: 1.2,
            upperWindows: [
              [0.2, 0.79, 1],
              [0.72, 1.52, 2],
            ],
            garden: 'rail',
          },
        ],
        [
          'w486142391',
          'L',
          {
            eaves: 5.06,
            ridge: 8.1,
            paint: red,
            wall: straw,
            door: 1.28,
            cover: warm,
            porch: 'lean',
            hood: warm,
            lower: [[0.7, 1.82, 3]],
            garden: 'open',
          },
        ],
        [
          'w486142344',
          'C',
          {
            ...hall,
            eaves: 5.06,
            ridge: 7.9,
            garden: 'none', // Short return at the end of the kerb in wellbrookEnds.
            roof: 'hip',
            walls: { right: { upper: [[0.33, 0.9, 1]] } },
          },
        ],
      ],
    },
    // Opposite. The pair has space for drives, the end house sits further out.
    {
      type: 'infill',
      ...pair,
      road: 'w4076052',
      edge: 0,
      wall: ochre,
      cover: warm,
      door: 1.22,
      drive: 'front',
      paving: 'block',
      garden: 'open',
      homes: [
        // The side hedge closes only the corner beside the front door.
        [
          'w486142404',
          'R',
          {
            eaves: 5.08,
            ridge: 8.05,
            paint: red,
            drive: 'none',
            paving: 'flags',
            fences: [['hedge', [6.33, 0], [6.33, -3.75], 0.83]],
          },
        ],
        ['w1098930179', 'L', { eaves: 5.08, ridge: 8.05, paint: sage }],
        [
          'w486142330',
          'C',
          {
            plot: 4.48,
            ...hall,
            eaves: 5.1,
            ridge: 8.17,
            wall: straw,
            porch: 'lean',
            hood: warm,
            garden: 'beds',
            walls: { left: { lower: [[0.7, 1.45, 2]], upper: [[0.7, 1.3, 2]] } },
          },
        ],
      ],
    },
  ],
  // Faces the head of the lane. Space for two doors on the short end.
  blocks: [
    [
      'w486142414',
      'store',
      {
        front: 1,
        eaves: 2.57,
        ridge: 4.24,
        roof: 'gable',
        wall: stock,
        cover: warm,
        walls: { 1: ['GG'] },
        usual: ['.'],
        garageDoor: '#e4e0d7',
      },
    ],
  ],
} satisfies StreetStudy
