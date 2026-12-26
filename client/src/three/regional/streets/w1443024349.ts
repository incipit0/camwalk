import type { StreetStudy } from '../streetStudies'

// Blinco Grove, last two pairs and detached end before the school drive.
// Continue the buff brick and slate recorded further west in w1443024336.
// The east edge of Hinton Lodge has been altered since the original house,
// which was entered from the Cavendish Avenue side. Reception moved across
// the street with the 2018 works. Keep the old villa unlettered.
// https://capturingcambridge.org/queen-ediths/blinco-grove/hinton-lodge-morley-memorial-school-early-years/
// https://www.morley.cambs.sch.uk/our-school/building-redevelopment/
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf#page=5
// Scale from EA regional ranges, with shared heights for each pair.
// Bays, colours, lights, stacks and present door positions are estimates.
const buff = 'gault:#bcaa81'
const red = 'brick:#a86149'
export default {
  posts: [
    [0, -1, 15.5, 'lamp'],
    [0, 1, 33.9, 'lamp'],
  ],
  homes: [
    {
      type: 'stoneBayVilla',
      edge: 0,
      depth: 9.08,
      eaves: 6.34,
      ridge: 8.86,
      wall: buff,
      lintel: red,
      porch: 'round',
      bay: { wide: 2.63 },
      rear: [5.33, 6.16, 'gable'],
      homes: [
        ['w176963028', 'R', { garden: 'rail', paint: '#314e46', loft: ['lights'] }],
        ['w176963040', 'L', { garden: 'wall', paint: '#593631', piers: 'cap' }],
      ],
    },
    {
      type: 'redBayRow',
      edge: 0,
      depth: 8.03,
      eaves: 5.93,
      ridge: 8,
      wall: buff,
      band: red,
      garden: 'wall',
      rear: [5.17, 6.28, 'gable'],
      homes: [
        ['w176963055', 'R', { garden: 'privet', paint: '#863d34', paving: 'tiles' }],
        ['w176963033', 'L', { paint: '#39435a', bay: { lights: 2, wide: 2.54 } }],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 0,
      depth: 7.53,
      eaves: 6.7,
      ridge: 9,
      wall: 'gault:#c7b38e',
      heads: [2.74, 5.64],
      lintel: red,
      homes: [
        [
          'w172167253',
          'L',
          {
            garden: 'privet',
            flank: 'wall',
            paint: '#346351',
            rear: [
              [3.49, [5.44, 6.36, 'gable']],
              [2.8, 2.63],
            ],
          },
        ],
      ],
    },
    {
      type: 'gaultBay',
      edge: 2,
      depth: 9.96,
      eaves: 5.6,
      ridge: 7.7,
      wall: buff,
      lintel: red,
      bay: { twin: true, wide: 2.64 },
      upperWindows: [
        [0.2, 1.62, 2],
        [0.5, 1.03, 1],
        [0.8, 1.62, 2],
      ],
      homes: [['w172167174', 'C', { paint: '#613d32', garden: 'wall', drive: 'front', paving: 'gravel' }]],
    },
  ],
  blocks: [
    [
      'w172167245',
      'gardenCourt',
      {
        front: 4,
        floors: 2,
        eaves: 6.8,
        ridge: 8.5,
        roof: 'hip',
        cover: 'slate:#585c61',
        wall: 'gault:#b7a079',
        lintel: red,
        bands: [
          [3.28, 0.14, red],
          [6.42, 0.18, red],
        ],
        glazing: 'bars',
        frame: '#ece8dc',
        head: 2.72,
        canopy: 'hood',
        door: '#28473d',
        sizes: { w: [1.26, 1.86, 2], W: [2.21, 1.84, 3] },
        bay: [2.92, 0.68],
        walls: {
          0: ['CwwwC', 'CwdwC'],
          1: ['n'],
          2: ['ww', 'wd'],
          3: ['ww.'],
          4: ['wwWwnww', 'wwWwDww'],
          5: ['www', 'sww'],
        },
        // The school drive is across the road. Only the north entrance
        // has a walk to this pavement, not the two rear garden doors.
        paths: [
          [
            [12.98, 0],
            [12.98, -7.6],
          ],
        ],
        stacks: [
          [4.5, 4.5, 5],
          [15.1, 4.5, 5],
        ],
      },
    ],
  ],
} satisfies StreetStudy
