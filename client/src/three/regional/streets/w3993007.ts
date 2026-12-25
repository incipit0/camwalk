import type { StreetStudy } from '../streetStudies'

// Croft Holme Lane, now one side of the gyratory at Mitcham's Corner. Its three
// old houses are Nos. 1 and 2, a gault pair with hipped ends, and Woodford
// Cottage with a battlement bay and a later boarded wing over the garage.
//
// Seen: https://www.geograph.org.uk/photo/5116062 (April 2016),
//   https://www.geograph.org.uk/photo/6666976 (September 2019) and
//   https://www.geograph.org.uk/photo/7109295 (February 2022).
// Measured: eaves, ridges and the depth of each roof, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
// Estimates: the doors of the pair, the front of the newer brick house at the
// south end, the yard buildings and every rear wall.
const red = 'brick:#85564a',
  gault = 'gault:#a08e6b'
export default {
  homes: [
    {
      type: 'redBayRow',
      depth: 7.2,
      eaves: 5.8,
      ridge: 7.4,
      roof: 'hip',
      wall: gault,
      lintel: red,
      heads: [2.6, 5.2],
      upperWindows: [
        [0.2, 0.85, 1],
        [0.7, 1.1, 1],
      ],
      bay: { shape: 'square', wide: 2.3, out: 0.7, lights: 2 },
      rear: [5.6, 6.8, 'hip'],
      garden: 'hedge',
      homes: [
        ['w176494089', 'R', { edge: 3, paint: '#33453a' }],
        ['w176494088', 'L', { edge: 1, paint: '#26313d' }],
      ],
    },
    {
      type: 'battlementVilla',
      edge: 1,
      thrift: true,
      main: [-0.4, 5],
      depth: 7.4,
      eaves: 6,
      ridge: 8.3,
      wall: 'gault:#c3b183',
      lintel: red,
      sill: '#e0d8c4',
      camber: true,
      heads: [2.75, 5.5],
      tall: [1.75, 1.6],
      bay: { at: 0.39, wide: 2.4, out: 0.7, lights: 1, paint: '#dccfb4' },
      doorStyle: 'panel',
      paint: '#5c2a30',
      gardenWall: 'gault:#c3b183',
      stack: 'door',
      drive: 'full',
      paving: 'tarmac',
      upperWindows: [
        [0.11, 0.8, 1],
        [0.37, 1.5, 2],
      ],
      side: {
        eaves: 4.7,
        ridge: 5.9,
        roof: 'gable',
        wall: 'board:#33475f',
        garage: true,
        paint: '#a59c84',
        walls: { front: { upper: [[0.3, 0.9, 1]] } },
      },
      rear: [3.4, 4.2, 'lean'],
      homes: [['w166456167', 'L']],
    },
    // Buff brick with a high gable to the north and small square windows.
    {
      type: 'infill',
      edge: 1,
      depth: 5.9,
      eaves: 6.7,
      ridge: 8.5,
      wall: 'gault:#c7a877',
      cover: 'slate:#66686c',
      gutter: '#3a3d40',
      frame: '#4a4d50',
      lower: [
        [0.45, 1.2, 2],
        [0.8, 2.3],
      ],
      upperWindows: [
        [0.2, 1.1, 2],
        [0.5, 1.1, 2],
        [0.8, 1.1, 2],
      ],
      walls: {
        right: { upper: [[0.35, 1.3, 2]], gable: [[0.5, 0.7, 1]] },
        left: { gable: [[0.5, 0.7, 1]] },
      },
      paint: '#4a4d50',
      garden: 'open',
      drive: 'front',
      homes: [['w166456184', 'L']],
    },
    {
      type: 'shed',
      edge: 1,
      eaves: 2.5,
      ridge: 4.4,
      wall: gault,
      cover: 'slate:#66686c',
      homes: [['w166456154', 'C']],
    },
  ],
} satisfies StreetStudy
