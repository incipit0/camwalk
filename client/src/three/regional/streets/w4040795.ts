import type { StreetStudy } from '../streetStudies'

// Russell Court: The Alma, the courts of flats and the terrace of 1974.
//
// Measured: eaves, ridges and the extent of the taller parts, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: The Alma with its white painted front of three storeys, four windows
// wide, the dark board and the bare brick gable with one large chimney, the low
// white part beside it and the brown brick house next to that, in 2017.
// https://pintsandpubs.wordpress.com/2017/02/20/cambridge-pubs-alma/
// The local CAMRA branch lists it as open in a survey of 14 February 2025.
// The flats with their brown brick, white windows on projecting sills and a
// stair behind dark boards, on a sales page of 2026.
// https://www.rightmove.co.uk/properties/174883169
// The flat on the second floor of the small block, with its window of three
// lights, on a sales page of 2018. https://www.onthemarket.com/details/16813930/
//
// Estimates: the terrace, all backs, and the windows of the flats away from the
// one view.
const brown = 'brick:#a98a66',
  dark = 'slate:#55585d',
  white = 'painted:#ebe8de',
  tall = { floors: 3, eaves: 7.7, ridge: 9.2 } as const

export default {
  homes: [
    // From the east: a brown house, the low part and The Alma. The pub has rooms
    // behind it under a flat roof.
    {
      type: 'lintelRow',
      wall: brown,
      cover: dark,
      depth: 6.6,
      outrigger: false,
      rear: 3.2,
      homes: [
        [
          'w151073510',
          'LRC',
          {
            edge: 6,
            at: [6.6, 9.9],
            each: {
              0: {
                eaves: 5.3,
                ridge: 6.8,
                stack: 'none',
                glazing: 'plain',
                paint: '#31455c',
                lintel: brown,
                lower: [[0.66, 1.5, 2]],
                upperWindows: [
                  [0.22, 0.8, 1],
                  [0.68, 1.5, 2],
                ],
              },
              1: {
                eaves: 5.6,
                ridge: 6.8,
                stack: 'none',
                coat: white,
                paint: '#26282a',
                lower: [],
                upperWindows: [[0.5, 0.9, 1]],
              },
              2: {
                floors: 3,
                eaves: 8.8,
                ridge: 10.4,
                coat: white,
                plinth: 'render:#26282a',
                paint: '#26282a',
                heads: [2.45, 5.2],
                tall: [1.4, 1.4],
                // The board and the sign over these belong to the place pantonSouth.
                lower: [
                  [0.24, 1.9, 4],
                  [0.76, 1.2, 2],
                ],
                upperWindows: [
                  [0.12, 0.85, 1],
                  [0.36, 0.85, 1],
                  [0.64, 0.85, 1],
                  [0.88, 0.85, 1],
                ],
                stack: 'far',
                pots: 8,
              },
            },
          },
        ],
      ],
    },
    // Terrace along the footpath, with gardens and boards towards the road.
    {
      type: 'lowSemi',
      wall: brown,
      cover: dark,
      gutter: '#2f3132',
      eaves: 5.2,
      ridge: 6.7,
      stack: 'none',
      thrift: true,
      outrigger: false,
      lower: [[0.62, 1.7, 3]],
      upperWindows: [
        [0.22, 0.8, 1],
        [0.68, 1.7, 3],
      ],
      garden: 'paved',
      footway: 0.95,
      drive: 'none',
      homes: [
        [
          'w151073509',
          'LRLRLRL',
          {
            edge: 2,
            road: 'w4040798',
            at: [6.1, 13.2, 20, 26.8, 33.6, 41.4],
            yard: { deep: 6, kind: 'fence', gate: 'left' },
            each: {
              0: { paint: '#33493d' },
              1: { ...tall, paint: '#7b2d28' },
              2: { paint: '#31455c' },
              3: { paint: '#26282a' },
              4: { paint: '#e2ded2' },
              5: { ...tall, paint: '#33493d' },
              6: { paint: '#7b2d28' },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Three storeys at the mews and two behind.
    [
      'w151072474',
      'councilFlats',
      {
        front: 4,
        eaves: 9,
        ridge: 11.7,
        wall: brown,
        cover: dark,
        gutter: '#2f3132',
        usual: ['w'],
        sizes: { W: [2.4, 1.25, 3], w: [1.1, 1.2, 1], n: [0.6, 1, 1] },
        walls: { 5: ['nWw', 'nWw'], 4: ['Wn', 'Dn'], 0: ['wWnwW', 'wWnwW'] },
        bars: [
          { at: [-0.4, 10.5, -0.1, 10.9], ridges: 'across' },
          { at: [-9.3, 0.4, 2.9, 11], eaves: 5.4, ridge: 6.8 },
        ],
      },
    ],
    // Long low courts on both sides of the footpath, with one taller end.
    [
      'w151072469',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.3,
        ridge: 6.7,
        wall: brown,
        cover: dark,
        gutter: '#2f3132',
        lintel: brown,
        pitch: 3.6,
        street: ['nnWnnWnnWnn', 'nnWDnWnDWnn'],
        usual: ['w'],
        sizes: { W: [1.7, 1.15, 2], w: [1.3, 1.1, 2], n: [0.75, 1, 1] },
        bars: [
          { at: [-7, 45.2, 0, 6.9] },
          { at: [-7, 0, -2.3, 12.9] },
          { at: [-7, 0, 4, 12.9], eaves: 7.4, ridge: 9.1 },
          { at: [38.6, 45.5, -21.5, 11.6] },
          { at: [26.1, 47.7, -21.5, -14.3] },
          { at: [45, 50.2, -6.9, -1.2] },
          { at: [48.4, 56.5, -11.6, 8.6] },
          { at: [49.9, 59, 1, 8.6] },
        ],
      },
    ],
  ],
} satisfies StreetStudy
