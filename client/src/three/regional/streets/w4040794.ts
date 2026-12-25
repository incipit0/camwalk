import type { StreetStudy } from '../streetStudies'

// Coronation Mews and the terrace on the south side of Coronation Street, part
// of the housing of 1974 which the New Town and Glisson Road appraisal praises
// for its small scale. Two houses of the terrace rise to three storeys.
//
// Measured: eaves, ridges and the width of the taller houses, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
// Seen: 34 Coronation Street with its cream render, dark slates and low wall
// between brick neighbours, in January 2019. Which house of the row it is, is
// inferred from the taller one beside it.
// https://capturingcambridge.org/newtown/coronation-street/34-coronation-street/
// The brick follows the flats of Russell Court. Doors, windows and backs of the
// others are estimates.
const tall = { floors: 3, eaves: 7.7, ridge: 9.2 } as const

export default {
  homes: [
    {
      type: 'lowSemi',
      wall: 'brick:#a98a66',
      cover: 'slate:#55585d',
      gutter: '#2f3132',
      eaves: 5.2,
      ridge: 6.7,
      stack: 'none',
      lower: [[0.62, 1.7, 3]],
      upperWindows: [
        [0.22, 0.8, 1],
        [0.68, 1.7, 3],
      ],
      homes: [
        [
          'w151072494',
          'LRLRLRLR',
          {
            edge: 2,
            road: 'w148699121',
            garden: 'wall',
            gardenWall: 'brick:#a98a66',
            drive: 'none',
            at: [6.7, 13.4, 20.6, 27.1, 33.6, 40.1, 47.3],
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#7b2d28' },
              2: { ...tall, paint: '#31455c' },
              3: { paint: '#26282a' },
              4: { paint: '#e2ded2' },
              5: { paint: '#7b2d28', wall: 'render:#e3dcc6', glazing: 'bars' },
              6: { ...tall, paint: '#33493d' },
              7: { paint: '#31455c' },
            },
          },
        ],
        ['w151072497', 'RL', { edge: 3, garden: 'paved', drive: 'none', each: { 0: { paint: '#33493d' } } }],
      ],
    },
  ],
} satisfies StreetStudy
