import type { StreetStudy } from '../streetStudies'

// Fisher Street, the pair at the end of Hilda Street and the lower end of
// Searle Street.
//
// The conservation area appraisal of June 2012 describes short terraces on or
// close to the pavement in Fisher Street, and gault brick, slate and sashes set
// four inches back hard on the pavement in Searle Street.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// Eaves and ridges come from the Environment Agency 1 m height survey flown on
// 11 December 2019. It has none for w162154014. No photograph of these fronts
// was found, so doors, windows, courses, colours and gardens follow the types
// of the neighbouring streets. How deep the main roofs run is an estimate too.
const red = 'brick:#a05b41',
  gault = 'gault:#a3916d',
  stone = 'render:#e6e1d5'
const searle = 'w45075887'
const green = '#2f6a45',
  blue = '#2b3a55',
  coal = '#3a3d40',
  wine = '#6f2f2c',
  sage = '#94ab98',
  white = '#e8e5dc'

export default {
  homes: [
    // North side of Searle Street down to Fisher Street. The map has these fronts
    // on the kerb. The survey shows them up to a metre farther back, in line with
    // the row to the west.
    {
      type: 'lintelRow',
      road: searle,
      eaves: 5.7,
      ridge: 8,
      depth: 7.2,
      wall: gault,
      lintel: stone,
      rear: [
        [3.6, [4.9, 6, 'shed']],
        [9, [2.4, 3.1]],
      ],
      homes: [
        ['w158220591', 'L', { edge: 3, setBack: 1, paint: blue }],
        ['w158220571', 'R', { edge: 3, setBack: 0.8, paint: coal }],
        ['w158220616', 'L', { edge: 5, setBack: 0.7, paint: green, coat: 'painted:#ece8dc' }],
        ['w175576355', 'R', { edge: 3, setBack: 0.7, paint: wine }],
        ['w175576357', 'L', { edge: 3, setBack: 0.7, depth: 6.6, paint: white }],
        ['w175576353', 'R', { edge: 3, setBack: 0.7, depth: 6.5, paint: blue, rear: 2.6 }],
      ],
    },
    // South side. The two houses at the lower end stand farther back.
    {
      type: 'redArchRow',
      road: searle,
      edge: [21, 23],
      eaves: 5.8,
      ridge: 8.2,
      depth: 7.4,
      wall: gault,
      lintel: red,
      band: red,
      garden: 'wall',
      gardenWall: 'gault:#b9a676',
      rear: [5, 6.2, 'gable'],
      homes: [
        [
          'w175573309',
          'RLRLRLRL',
          {
            at: [5.9, 11.8, 17.07, 22.34, 27.6, 32.87, 38.14],
            each: {
              0: { paint: coal },
              1: { paint: sage },
              2: { paint: blue },
              3: { paint: wine, coat: 'painted:#ece8dc' },
              4: { paint: green },
              5: { paint: white },
              6: { paint: coal },
              7: { paint: blue },
            },
          },
        ],
      ],
    },
    // Pair at the corner of Hilda Street.
    {
      type: 'lintelRow',
      eaves: 5.8,
      ridge: 7.8,
      depth: 6.6,
      wall: gault,
      lintel: stone,
      rear: [4.6, 5.8, 'lean'],
      garden: 'wall',
      gardenWall: 'gault:#b9a676',
      homes: [
        ['w175717989', 'R', { edge: 2, paint: green }],
        ['w158220620', 'L', { edge: 0, paint: coal }],
      ],
    },
    // East side, from the north. The first is a low building in a yard.
    {
      type: 'plainRow',
      eaves: 3.4,
      ridge: 5.6,
      floors: 1,
      wall: gault,
      stack: 'none',
      outrigger: false,
      heads: [2.35, 4],
      lower: [[0.68, 1.5, 2]],
      upperWindows: [],
      homes: [['w162154014', 'L', { edge: 2, paint: sage, doorStyle: 'plank' }]],
    },
    {
      type: 'lintelRow',
      eaves: 5.8,
      ridge: 8,
      wall: gault,
      lintel: stone,
      outrigger: false,
      homes: [['w162154009', 'L', { edge: 2, paint: wine, depth: 6.8, rear: [2.6, 3.4] }]],
    },
    {
      type: 'lintelRow',
      eaves: 5.8,
      ridge: 7.9,
      depth: 7.6,
      wall: gault,
      lintel: stone,
      rear: [4.8, 5.8, 'lean'],
      homes: [
        ['w162154026', 'R', { edge: 4, paint: blue }],
        ['w175717988', 'L', { edge: 4, paint: white }],
      ],
    },
  ],
} satisfies StreetStudy
