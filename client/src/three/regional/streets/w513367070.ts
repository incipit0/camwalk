import type { StreetStudy } from '../streetStudies'

// Terrington House, 13 to 15 Hills Road, on the corner of St Paul's Road.
//
// Measured: the flat roof at 13.5 m, the plant on it and the two shallow bays towards
// St Paul's Road, from the Environment Agency 1 m height survey flown on 11 December
// 2019.
// Dated: four storeys of offices of 1982, refurbished in 2005.
// https://www.loopnet.co.uk/Listing/13-15-Hills-Rd-Cambridge/21390088/
// The Hills Road suburbs study of 2012 calls it a very industrial looking office.
// https://www.greatercambridgeplanning.org/media/1627/hills-road-suburbs-and-approaches-study.pdf
//
// No photograph was found. The bands of brick and glass, all colours and the entrance
// are estimates after offices of those years.
const brick = 'brick:#8f6550',
  frame = '#4a4038'

export default {
  blocks: [
    [
      'w45826776',
      'cityFlats',
      {
        front: 0,
        floors: 4,
        eaves: 13.1,
        ridge: 13.1,
        parapet: 0.4,
        wall: brick,
        frame,
        sill: '#5a4c42',
        trim: '#4a4038',
        lintel: brick,
        slab: '#4a4038',
        canopy: 'slab',
        pitch: 4.1,
        sizes: { W: [3.5, 1.7, 4], F: [3.4, 2.6, 4], w: [1.7, 1.7, 2] },
        walls: {
          0: ['WWWWWWWWWWWW', 'WWWWWWWWWWWW', 'WWWWWWWWWWWW', 'WWWWWWWWWWWW'],
          1: ['WWW'],
          2: ['WWWWWWWWWWWW'],
          3: ['WWW', 'WWW', 'WWW', 'FFF'],
        },
        bands: [
          [3.15, 0.28, 'render:#b9ad9b'],
          [6.4, 0.28, 'render:#b9ad9b'],
          [9.7, 0.28, 'render:#b9ad9b'],
        ],
        plant: [
          [14.5, 6.4, 12.5, 6, 2.6],
          [36, 6.4, 3, 3, 1.2],
        ],
        add: [
          {
            type: 'cityFlats',
            at: [23.2, 31, -1.2, -0.02],
            floors: 4,
            eaves: 13.1,
            ridge: 13.1,
            parapet: 0.4,
            wall: brick,
            frame,
            trim: '#4a4038',
            sizes: { W: [3.3, 1.7, 4], D: [1.8, 2.4, 2] },
            walls: { 0: ['WW', 'WW', 'WW', '.D'], 1: ['.'], 3: ['.'], 2: ['.'] },
          },
          {
            type: 'cityFlats',
            at: [41, 49.2, -1.2, -0.02],
            floors: 4,
            eaves: 13.1,
            ridge: 13.1,
            parapet: 0.4,
            wall: brick,
            frame,
            trim: '#4a4038',
            sizes: { W: [3.3, 1.7, 4] },
            walls: { 0: ['WW'], 1: ['.'], 3: ['.'], 2: ['.'] },
          },
        ],
      },
    ],
  ],
} satisfies StreetStudy
