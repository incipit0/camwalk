import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Girton, around the service lane behind the Thornton Way shops. The two
// long stretches of Thornton Road and The Brambles already have their own
// street surfaces in thorntonVerges and thorntonSouth. Offsets to the new
// front gardens allow for those verges and the asymmetric pavement.
// OSM outlines and EA 1 m heights (2022 regional composite). Flight dates
// for individual roofs uncertain. The ranges include roof tiles, so the
// fitted eaves are sometimes lower. Missing profiles follow the same row.
// Bay windows, hipped roofs, stacks and low walls follow the neighbouring
// studies of Thornton Road. Keith Edkins, 10 August 2009:
// https://www.geograph.org.uk/photo/1436633
// Thornton estate chronology in Girton's parish history, June 2025:
// https://www.girton-cambs.org.uk/wp-content/uploads/2025/06/About-Girton-Report.pdf#page=5
// The Brambles, later detached homes and bungalows (EPC age bands checked
// December 2026): https://www.streetlist.co.uk/cb/cb3/cb3-0/the-brambles
// Estimated: individual bays, window and door layouts, extensions, gardens,
// the small ranges at the backs of the plots and the use of the service yard.
const red = 'brick:#a15f49'
const plum = 'brick:#815446'
const brown = 'brick:#90614f'
const light = 'render:#e6dfcf'
const white = 'render:#eeeae0'
const warm = 'dash:#c4b097'
const buff = 'gault:#b19875'
const clay = 'plain:#704c3d'
const soot = 'concrete:#554c47'
const blue = '#345369'
const green = '#445842'
const garage = { eaves: 2.48, garage: true, paint: '#e3e1d9' } satisfies Wing
const glazed = { eaves: 2.38, ridge: 3.18, roof: 'lean', glazed: true } satisfies Wing
const straight = {
  road: 'w4076056',
  footway: 6.45,
  flatBacks: true,
  garden: 'hedge',
  drive: 'front',
  paving: 'gravel',
} satisfies HomeChange
const slope = {
  road: 'w4076057',
  footway: 7.05,
  flatBacks: true,
  garden: 'privet',
  drive: 'front',
  paving: 'block',
} satisfies HomeChange
const centre = {
  lower: [
    [0.2, 2.44, 3],
    [0.8, 2.08, 3],
  ],
  upperWindows: [
    [0.2, 2.09, 3],
    [0.5, 0.95, 1],
    [0.8, 1.92, 3],
  ],
  doorStyle: 'panel',
  porch: 'hood',
} satisfies HomeChange

export default {
  // The inside of this L opens to the back of the shops. Keep blank brick
  // towards the houses and put the garage doors in the long return.
  blocks: [
    [
      'w171572721',
      'store',
      {
        front: 4,
        eaves: 2.62,
        ridge: 2.62,
        wall: brown,
        parapet: 0.12,
        garageDoor: '#758084',
        usual: ['.'],
        walls: { 4: ['GGGGGGG'], 5: ['LGLG'] },
      },
    ],
  ],
  homes: [
    // North-east side of the straight. At the first join the hedge of the
    // previous garden finishes at station 366.8 and its rear fence at 367.4.
    {
      type: 'gabletSemi',
      ...straight,
      wall: plum,
      upper: white,
      stackWall: plum,
      quoins: false,
      sides: plum,
      bay: { base: plum, apron: white, wide: 2.84 },
      homes: [
        [
          'w171767407',
          'L',
          {
            edge: 6,
            eaves: 5.58,
            ridge: 7.6,
            depth: 8,
            rear: [2.54, 3.6, 'gable'],
            garden: 'open',
            paving: 'block',
            paint: blue,
          },
        ],
        [
          'w171767434',
          'L',
          {
            edge: 9,
            eaves: 5.55,
            ridge: 7.6,
            depth: 8.04,
            rear: 2.66,
            wall: red,
            upper: warm,
            porch: 'glazed',
            upperWindows: [
              [0.19, 1.27, 2],
              [0.46, 1.55, 2],
            ],
            lower: [[0.42, 1.72, 2]],
            garden: 'wall',
            gardenWall: red,
            door: 3.02,
          },
        ],
      ],
    },
    // Two separate semi tags meeting at the front corner. The map draws a
    // fine wedge between them. Their eaves have a common height.
    {
      type: 'tiledSemi',
      ...straight,
      wall: red,
      stackWall: red,
      cover: clay,
      eaves: 5.7,
      ridge: 8.3,
      depth: 9.2,
      bay: { wide: 2.85, apron: 'tile:#88513a' },
      homes: [
        [
          'w1368814698',
          'L',
          {
            edge: 3,
            paint: green,
            garden: 'privet',
            gardenWall: brown,
            door: 1.32,
            lower: [[0.4, 1.2, 2]],
            upperWindows: [
              [0.2, 1.2, 2],
              [0.49, 1.32, 2],
            ],
          },
        ],
        [
          'w171767390',
          'R',
          { edge: 5, rear: glazed, garden: 'wall', gardenWall: red, drive: 'side', paint: blue, upper: light },
        ],
      ],
    },
    // The outlines of two pairs leave 35 to 40 cm between the fronts.
    // Split the narrow join between the houses so the walls under the
    // shared roof and their walking boundaries meet.
    {
      type: 'baySemi',
      ...straight,
      edge: 5,
      depth: 10,
      wall: brown,
      upper: light,
      sides: brown,
      quoins: false,
      stackWall: brown,
      homes: [
        [
          'w171767411',
          'R',
          {
            stretch: [0, 0.175],
            eaves: 5.6,
            ridge: 7.8,
            rear: [2.53, 3.44, 'gable'],
            bay: { base: brown, top: 'hip' },
            garden: 'beds',
            paving: 'concrete',
          },
        ],
        [
          'w171767447',
          'L',
          {
            stretch: [0.175, 0],
            eaves: 5.6,
            ridge: 7.8,
            rear: [2.5, 3.43, 'gable'],
            paint: green,
            door: 1.54,
            porch: 'glazed',
            garden: 'wall',
            gardenWall: brown,
          },
        ],
        [
          'w171767450',
          'R',
          {
            edge: 3,
            eaves: 5.6,
            ridge: 7.8,
            garden: 'hedge',
            door: 3.65,
            porch: 'hood',
            lower: [
              [0.1, 1.54, 2],
              [0.49, 1.52, 2],
            ],
            upperWindows: [
              [0.13, 1.6, 2],
              [0.36, 1.2, 2],
              [0.54, 1.24, 2],
            ],
            paving: 'block',
          },
        ],
      ],
    },
    {
      type: 'tallBaySemi',
      ...straight,
      wall: red,
      upper: white,
      quoins: false,
      cover: clay,
      side: garage,
      drive: 'full',
      homes: [
        [
          'w171572718',
          'L',
          { edge: 1, eaves: 5.6, ridge: 7.8, depth: 8.2, rear: glazed, porch: 'glazed', paint: blue },
        ],
        [
          'w171572762',
          'R',
          {
            edge: 5,
            eaves: 5.52,
            ridge: 7.5,
            depth: 8.3,
            rear: [2.4, 3.22, 'lean'],
            paint: green,
            upper: warm,
            paving: 'block',
          },
        ],
      ],
    },
    // The corner garden turns with the street. The narrow projection and
    // recessed garage line up with the houses on Thornton Road.
    {
      type: 'postWarSemi',
      ...straight,
      wall: brown,
      stackWall: brown,
      homes: [
        [
          'w171572710',
          'L',
          {
            edge: 1,
            eaves: 5.8,
            ridge: 7.5,
            depth: 10.95,
            side: { ...garage, ridge: 3.35, roof: 'lean' },
            paint: green,
            roof: 'hip',
            drive: 'full',
            paving: 'block',
            walls: {
              right: {
                lower: [
                  [0.23, 1.6, 2],
                  [0.73, 1.88, 3],
                ],
                upper: [
                  [0.23, 1.6, 2],
                  [0.53, 0.89, 1],
                  [0.73, 1.5, 2],
                ],
              },
            },
          },
        ],
      ],
    },
    // Opposite, across the end of Girton Footpath 12.
    {
      type: 'paleSemi',
      ...straight,
      wall: light,
      stackWall: red,
      cover: clay,
      bay: { shape: 'square', wide: 2.66, top: 'hip', at: 0.74 },
      homes: [
        [
          'w171767426',
          'R',
          {
            edge: 1,
            eaves: 5.55,
            ridge: 7.7,
            depth: 8.6,
            rear: [2.58, 3.45, 'gable'],
            garden: 'open',
            paving: 'tarmac',
          },
        ],
        [
          'w171767420',
          'L',
          {
            edge: 5,
            stretch: [0.18, 0],
            eaves: 5.6,
            ridge: 7.7,
            depth: 9.15,
            rear: 2.7,
            wall: plum,
            upper: white,
            porch: 'glazed',
            garden: 'wall',
            paint: green,
            paving: 'block',
          },
        ],
        [
          'w171767410',
          'L',
          {
            edge: 5,
            stretch: [0, 0.18],
            eaves: 5.6,
            ridge: 7.7,
            depth: 9.15,
            rear: glazed,
            paint: blue,
            door: 1.44,
            garden: 'privet',
            gardenWall: red,
          },
        ],
        [
          'w171767419',
          'L',
          {
            edge: 5,
            eaves: 5.5,
            ridge: 7.6,
            depth: 9.04,
            rear: [2.54, 3.65, 'gable'],
            wall: red,
            upper: warm,
            porch: 'recess',
            garden: 'beds',
            paving: 'concrete',
          },
        ],
      ],
    },
    {
      type: 'gabletSemi',
      ...straight,
      wall: brown,
      upper: white,
      stackWall: brown,
      quoins: false,
      sides: brown,
      homes: [
        [
          'w171767398',
          'R',
          {
            edge: 1,
            eaves: 5.7,
            ridge: 7.9,
            depth: 9.3,
            rear: 2.63,
            door: 1.55,
            paving: 'block',
            garden: 'wall',
            gardenWall: red,
          },
        ],
        [
          'w171767396',
          'R',
          {
            edge: 3,
            eaves: 5.55,
            ridge: 7.5,
            depth: 7.45,
            rear: glazed,
            paint: blue,
            porch: 'glazed',
            garden: 'hedge',
          },
        ],
        [
          'w171767452',
          'R',
          {
            edge: 3,
            eaves: 5.56,
            ridge: 7.5,
            depth: 8.1,
            rear: [2.5, 3.4, 'lean'],
            paving: 'concrete',
            wall: plum,
            paint: green,
            garden: 'open',
          },
        ],
      ],
    },
    // Set behind the short service arm of St Margaret's Road. Its path
    // stays on this side of the boarded pedestrian link to Thornton Road.
    {
      type: 'detached',
      road: 'w238559418',
      flatBacks: true,
      homes: [
        [
          'w172912828',
          'C',
          {
            ...centre,
            edge: 2,
            eaves: 5.8,
            ridge: 7.8,
            wall: red,
            upper: light,
            cover: clay,
            bay: false,
            paint: blue,
            plot: 8.9,
            garden: 'beds',
            drive: 'front',
            paving: 'block',
          },
        ],
      ],
    },
    // On the outside of the bend the footway recedes from 4.43 m to 6.8 m.
    {
      type: 'lowSemi',
      ...slope,
      wall: plum,
      cover: soot,
      homes: [
        // Beside the service lane. The drive falls just over the line of
        // the junction onto Thornton Way, the postal street is Thornton Road.
        [
          'w171572727',
          'C',
          {
            ...centre,
            edge: 4,
            crossing: 6.05,
            eaves: 6,
            ridge: 7.8,
            depth: 8.86,
            side: 2.62,
            roof: 'hip',
            paint: green,
            wall: brown,
            garden: 'open',
            paving: 'gravel',
            plot: 9.1,
          },
        ],
        [
          'w171572763',
          'C',
          {
            ...centre,
            edge: 2,
            crossing: 4.62,
            eaves: 5.7,
            ridge: 7.4,
            footway: 4.76,
            roof: 'hip',
            garden: 'beds',
            paving: 'gravel',
          },
        ],
        [
          'w171572712',
          'C',
          {
            ...centre,
            edge: 4,
            crossing: 4.62,
            eaves: 5.88,
            ridge: 7.6,
            depth: 8.3,
            rear: [2.47, 3.26, 'lean'],
            footway: 4.75,
            upper: white,
            porch: 'glazed',
            paint: green,
          },
        ],
        [
          'w171572748',
          'L',
          {
            edge: 6,
            crossing: 4.47,
            eaves: 5.6,
            ridge: 7.52,
            depth: 9.1,
            rear: [2.6, 3.54, 'gable'],
            footway: 5.8,
            wall: brown,
            porch: 'recess',
            garden: 'hedge',
            plot: 7.6,
          },
        ],
      ],
    },
    // Beyond the mouth of Thornton Close are the deepest gardens in this run.
    // The left-hand garage on the first house stands ahead of a recess.
    {
      type: 'lowSemi',
      ...slope,
      ...centre,
      wall: red,
      cover: soot,
      homes: [
        // The long face follows Thornton Road across the corner. Its
        // short end faces the Close.
        [
          'w171570892',
          'C',
          {
            edge: 2,
            eaves: 5.1,
            ridge: 7.6,
            depth: 8.2,
            roof: 'hip',
            paving: 'gravel',
            garden: 'beds',
            lower: [
              [0.12, 2.48, 0],
              [0.32, 2.12, 3],
              [0.72, 2.48, 3],
              [0.9, 1.4, 2],
            ],
            upperWindows: [
              [0.12, 2.1, 3],
              [0.32, 1.75, 2],
              [0.5, 1.1, 2],
              [0.72, 2.12, 3],
              [0.9, 1.36, 2],
            ],
          },
        ],
        [
          'w171570901',
          'L',
          {
            edge: 8,
            eaves: 5.5,
            ridge: 7.1,
            depth: 8.64,
            side: garage,
            rear: 2.65,
            drive: 'full',
            door: 1.19,
            lower: [[0.68, 1.93, 3]],
            upperWindows: [
              [0.23, 0.94, 1],
              [0.68, 1.85, 3],
            ],
            garden: 'open',
          },
        ],
        [
          'w171570893',
          'C',
          {
            edge: 6,
            eaves: 5.5,
            ridge: 7.6,
            depth: 7.48,
            rear: [
              [6.08, [5.14, 6.5, 'hip']],
              [12.75, [2.6, 3.65, 'gable']],
            ],
            roof: 'hip',
            paint: green,
            garden: 'hedge',
            paving: 'gravel',
            wall: plum,
          },
        ],
        [
          'w171570890',
          'C',
          {
            edge: 8,
            eaves: 5.3,
            ridge: 7.6,
            depth: 6.43,
            rear: 2.62,
            paint: blue,
            lower: [
              [0.12, 2.47, 4],
              [0.32, 1.4, 2],
              [0.73, 2.48, 3],
              [0.9, 1.31, 2],
            ],
            upperWindows: [
              [0.13, 2.05, 3],
              [0.35, 1.84, 3],
              [0.55, 1.33, 2],
              [0.81, 2.5, 3],
            ],
            garden: 'beds',
            paving: 'gravel',
          },
        ],
        [
          'w171570905',
          'C',
          {
            edge: 6,
            eaves: 5.6,
            ridge: 7.75,
            depth: 9.3,
            rear: [
              [3.11, [2.5, 3.4, 'lean']],
              [8.83, 2.57],
            ],
            wall: brown,
            roof: 'hip',
            porch: 'glazed',
          },
        ],
        [
          'w171570894',
          'C',
          {
            edge: 4,
            eaves: 5.4,
            ridge: 8,
            depth: 7.96,
            rear: [2.46, 3.42, 'gable'],
            wall: plum,
            upper: white,
            stack: 'far',
            stackWall: plum,
            paint: blue,
            loft: ['light'],
            paving: 'concrete',
          },
        ],
        [
          'w171570889',
          'C',
          {
            edge: [2, 4],
            eaves: 5.65,
            ridge: 7.7,
            depth: 9.53,
            front: garage,
            drive: 'garage',
            porch: 'recess',
            lower: [[0.8, 2.65, 3]],
            garden: 'hedge',
          },
        ],
        [
          'w171570896',
          'C',
          {
            edge: 4,
            eaves: 5.6,
            ridge: 7.4,
            depth: 8.1,
            rear: glazed,
            upper: light,
            wall: brown,
            paint: green,
            garden: 'beds',
          },
        ],
        [
          'w171570898',
          'R',
          {
            edge: 6,
            eaves: 5.6,
            ridge: 7.6,
            side: [5.15, 6.74, 'cross'],
            door: 1.06,
            lower: [[0.68, 1.8, 3]],
            upperWindows: [
              [0.22, 0.92, 1],
              [0.68, 1.68, 2],
            ],
            drive: 'full',
            wall: plum,
          },
        ],
        [
          'w171570903',
          'C',
          {
            edge: 2,
            eaves: 5.7,
            ridge: 8,
            side: garage,
            drive: 'full',
            wall: red,
            cover: clay,
            stack: 'middle',
            stackWall: red,
            porch: 'glazed',
          },
        ],
      ],
    },
    // North-west kerb of the same street. Keep the footway at its existing
    // 4.43 m offset, including the last house by the Thornton Court turn.
    {
      type: 'postWarSemi',
      ...slope,
      footway: 4.68,
      cover: soot,
      wall: brown,
      stackWall: brown,
      homes: [
        [
          'w171572734',
          'C',
          {
            ...centre,
            edge: 2,
            eaves: 5.8,
            ridge: 7.5,
            depth: 5.4,
            rear: 2.6,
            garden: 'open',
            paving: 'gravel',
            roof: 'hip',
          },
        ],
        [
          'w171572720',
          'R',
          {
            edge: 0,
            eaves: 5.75,
            ridge: 7.6,
            depth: 8.3,
            side: garage,
            rear: glazed,
            drive: 'full',
            paint: green,
          },
        ],
        [
          'w171572746',
          'C',
          {
            ...centre,
            edge: 2,
            eaves: 5.8,
            ridge: 7.8,
            depth: 10.1,
            rear: [2.5, 3.43, 'gable'],
            upper: light,
            garden: 'hedge',
            paving: 'gravel',
          },
        ],
        [
          'w171572724',
          'L',
          { edge: 0, eaves: 5.85, ridge: 7.8, garden: 'wall', gardenWall: red, porch: 'glazed', paint: blue },
        ],
        [
          'w171572729',
          'R',
          { edge: 0, eaves: 5.85, ridge: 7.8, wall: red, paint: green, garden: 'beds', paving: 'concrete' },
        ],
        [
          'w171572736',
          'L',
          { edge: 0, eaves: 5.9, ridge: 8.1, porch: 'gable', loft: ['light'], wall: plum, garden: 'hedge' },
        ],
        [
          'w171572767',
          'R',
          { edge: 0, eaves: 5.85, ridge: 7.9, paint: blue, paving: 'gravel', garden: 'picket' },
        ],
        [
          'w171572715',
          'C',
          {
            ...centre,
            edge: 0,
            eaves: 5.6,
            ridge: 7.4,
            depth: 6.52,
            rear: 2.65,
            lower: [
              [0.14, 2.34, 3],
              [0.35, 1.6, 2],
              [0.76, 3.22, 4],
            ],
            upperWindows: [
              [0.13, 2.18, 3],
              [0.36, 1.65, 2],
              [0.56, 1.27, 2],
              [0.81, 2.46, 3],
            ],
            roof: 'hip',
            garden: 'beds',
          },
        ],
        [
          'w171572751',
          'C',
          {
            ...centre,
            edge: 0,
            eaves: 5.6,
            ridge: 7.64,
            depth: 8.7,
            rear: glazed,
            wall: red,
            paint: green,
            garden: 'hedge',
            paving: 'gravel',
          },
        ],
        [
          'w171572716',
          'C',
          {
            ...centre,
            edge: 0,
            crossing: 4.43,
            eaves: 5.7,
            ridge: 7.7,
            wall: plum,
            upper: light,
            porch: 'recess',
            garden: 'open',
            plot: 3.64,
          },
        ],
      ],
    },
    // The Brambles. Two low roofs along the west side. The recess of the
    // wider one sits between a pair of projecting ranges.
    {
      type: 'lowBungalow',
      road: 'w4076058',
      cover: soot,
      wall: buff,
      garden: 'beds',
      drive: 'front',
      paving: 'gravel',
      flatBacks: true,
      homes: [
        [
          'w171764968',
          'C',
          {
            edge: [2, 6],
            crossing: 4.02,
            eaves: 3.2,
            ridge: 4.7,
            depth: 5.3,
            rear: [2.4, 3.35, 'cross'],
            front: [2.75, 4.24, 'hip'],
            door: 14.42,
            lower: [
              [0.46, 1.72, 2],
              [0.65, 2.17, 3],
            ],
            porch: 'recess',
            plot: 6.95,
          },
        ],
        [
          'w171764980',
          'C',
          {
            footway: 4.94,
            crossing: 4.43,
            edge: [0, 2],
            eaves: 3.1,
            ridge: 5.1,
            depth: 8.68,
            front: garage,
            drive: 'garage',
            lower: [
              [0.21, 2.42, 3],
              [0.64, 1.24, 2],
            ],
            porch: 'hood',
            wall: red,
            paint: green,
            garden: 'hedge',
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      road: 'w4076058',
      wall: brown,
      cover: soot,
      garden: 'open',
      flatBacks: true,
      paving: 'block',
      homes: [
        [
          'w172910546',
          'C',
          {
            ...centre,
            edge: 6,
            eaves: 5.4,
            ridge: 6.7,
            depth: 7.77,
            side: garage,
            rear: [2.46, 3.15, 'lean'],
            drive: 'full',
            panels: 'board:#cfcebe',
            paint: blue,
          },
        ],
        [
          'w172910547',
          'C',
          {
            ...centre,
            edge: 6,
            eaves: 5.3,
            ridge: 6.6,
            depth: 7.38,
            side: garage,
            rear: 2.55,
            drive: 'full',
            wall: red,
            porch: 'glazed',
          },
        ],
        [
          'w171764958',
          'L',
          {
            edge: 4,
            eaves: 5.6,
            ridge: 6.6,
            depth: 4.2,
            rear: [5.2, 6.5, 'cross'],
            porch: 'hood',
            wall: buff,
            garden: 'paved',
            paint: green,
            drive: 'none',
            plot: 1.05,
          },
        ],
        [
          'w171764952',
          'C',
          {
            ...centre,
            edge: 4,
            eaves: 4.75,
            ridge: 6.7,
            depth: 7.7,
            heads: [2.12, 4.58],
            side: [2.6, 3.6, 'cross'],
            rear: 2.56,
            wall: brown,
            porch: 'recess',
            garden: 'open',
            plot: 6.4,
          },
        ],
        [
          'w171764969',
          'C',
          {
            ...centre,
            edge: 1,
            eaves: 4.9,
            ridge: 6.7,
            depth: 7,
            side: garage,
            rear: 2.68,
            wall: red,
            drive: 'full',
            porch: 'glazed',
            plot: 7.7,
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
