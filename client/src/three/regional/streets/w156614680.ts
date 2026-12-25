import type { StreetStudy } from '../streetStudies'

// Radegund Road, south side, opposite Coleridge Community College. The file is
// named after the school's entrance road, which belongs to the same batch.
// Pairs of the 1930s with a small steep gable over each tall bay. The road had
// been built by 1938:
// https://capturingcambridge.org/coleridge/coleridge-road/coleridge-road/
//
// Measured in the Environment Agency 1 m height survey flown on 11 December
// 2019: ridges, hips, depth of the main roof and everything behind the houses.
// Seen in https://www.geograph.org.uk/photo/7929508 (25 November 2024): the
// fronts from w172783944 to w172783997, the fence before the first and the red
// wall before w173141568, and the loft of w173141570. The survey still has a
// hip there, so the loft is newer.
// Seen in https://www.geograph.org.uk/photo/7655891 (20 November 2023): the
// cream and white pairs at the east end. Further off, w173141558 and its twin
// look white with dark gables. The end walls which face the camera are blank.
// Estimated: the fronts of w173141566, w173141567, w172783952, w173141561 and
// w172783951, all doors, paving and the other front boundaries. Those follow
// the low hedges and parked cars in the survey where it shows any.
const roughcast = 'dash:#a69477'
const white = 'render:#e6e4db'
const cream = 'render:#ddd0b4'
// Stained bargeboards.
const stained = '#43352d'
const blank = { lower: [], upper: [] }
// The gables over the bays are painted with the front.
const painted = { upper: white, bay: { gable: white } } as const

export default {
  homes: [
    {
      type: 'gabletSemi',
      road: 'w3733133',
      edge: 1,
      depth: 7.6,
      cover: 'plain:#5b4d3a',
      crest: '#755a48',
      upper: roughcast,
      bay: { gable: roughcast },
      pipe: '#33302d',
      // The 2023 view shows red dwarf walls all along this side.
      gardenWall: 'brick:#8d6351',
      walls: { left: blank, right: blank },
      homes: [
        [
          'w172783993',
          'R',
          {
            rear: false,
            add: [{ at: [2.2, 5.96, 7.6, 8.7], wing: [5.1, 5.8, 'hip'] }],
            garden: 'hedge',
            drive: 'side',
          },
        ],
        [
          'w173141570',
          'L',
          {
            roof: 'gable',
            loft: ['box', 'light'],
            rear: 3.4,
            add: [{ at: [0, 4.4, 8.7, 11.7], wing: 3.4 }],
            garden: 'hedge',
            drive: 'side',
          },
        ],

        [
          'w173141569',
          'L',
          {
            depth: 8,
            trim: stained,
            gutter: stained,
            porch: 'lean',
            hood: 'slate:#3d4148',
            add: [{ at: [3.8, 6.6, 8.4, 12.4], wing: 2.7 }],
            garden: 'open',
            drive: 'front',
            bins: false,
          },
        ],
        [
          'w172783997',
          'R',
          {
            edge: 3,
            depth: 8,
            trim: stained,
            gutter: stained,
            rear: [5.1, 6.6, 'hip'],
            garden: 'wall',
            drive: 'side',
          },
        ],

        ['w173141568', 'L', { upperWindows: [[0.17, 0.95, 2]], garden: 'wall', drive: 'side' }],
        ['w172783941', 'R', { rear: [2.2, 3.2], garden: 'wall', drive: 'side' }],

        ['w173141566', 'L', { garden: 'open', drive: 'front' }],
        [
          'w172783944',
          'R',
          {
            edge: 3,
            upperWindows: [[0.17, 1.05, 2]],
            rear: [5.1, 6.2, 'hip'],
            garden: 'fence',
            drive: 'side',
          },
        ],

        ['w173141567', 'L', { garden: 'open', drive: 'front' }],
        ['w172783952', 'R', { garden: 'hedge', drive: 'none' }],

        // The survey has this ridge 0.2 to 0.3 m above the others.
        [
          'w173141561',
          'L',
          {
            ridge: 8.3,
            rear: 3.6,
            add: [{ at: [0, 5.4, 9.7, 12.3], wing: 3.6 }],
            garden: 'open',
            drive: 'front',
            paving: 'block',
          },
        ],
        ['w172783951', 'R', { ridge: 8.3, garden: 'wall', drive: 'side' }],

        [
          'w173141558',
          'L',
          { roof: 'gable', loft: ['box'], ...painted, trim: stained, garden: 'wall', drive: 'side' },
        ],
        [
          'w172783968',
          'R',
          {
            ...painted,
            trim: stained,
            rear: 2.7,
            add: [{ at: [1.4, 6.2, 10.4, 12.3], wing: 2.7 }],
            garden: 'hedge',
            drive: 'side',
          },
        ],

        ['w173141556', 'L', { ...painted, rear: 2.7, garden: 'wall', drive: 'front' }],
        ['w172783955', 'R', { edge: 3, ...painted, rear: 2.7, garden: 'wall', drive: 'side' }],

        [
          'w173141553',
          'L',
          {
            wall: cream,
            upper: cream,
            bay: { gable: cream, base: cream },
            sides: cream,
            quoins: false,
            lintel: cream,
            rear: 2.7,
            garden: 'wall',
            drive: 'side',
          },
        ],
        [
          'w172783990',
          'R',
          {
            wall: cream,
            upper: cream,
            bay: { gable: cream, base: cream },
            rear: 2.7,
            garden: 'hedge',
            drive: 'side',
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
