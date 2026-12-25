import type { StreetStudy } from '../streetStudies'

// Mawson Road between Mill Road and Lyndewode Road: gault terraces of about
// 1880 to 1900 on Corpus Christi land.
//
// Measured: eaves, ridges, chimneys, party lines, rear wings and rear dormers,
// from the Environment Agency 1 m height survey flown on 11 December 2019. The
// chimneys and the paired wings give the widths of the houses.
//
// Seen: the west side with bays through both floors, red heads and cogged
// courses, broad stacks and white dormers, and the east side of dark brick
// with low white bays and discs on their parapets.
// https://www.geograph.org.uk/photo/8441187 (2026)
// https://www.geograph.org.uk/photo/8441188 (2026)
// https://www.geograph.org.uk/photo/6924236 (August 2021)
// https://www.geograph.org.uk/photo/6349307 (December 2019)
// https://www.geograph.org.uk/photo/4305170 (January 2015)
//
// Estimates: which house has which door colour, dormer, hedge or painted
// front, and the backs apart from their heights. The rows of three to five
// houses north of Wilkin Street follow the long rows opposite and south.
const red = 'brick:#94604c',
  gault = 'gault:#b7a37a',
  dark = 'gault:#94846a',
  cream = '#e6e0d0',
  white = '#efede5',
  blue = '#2f4a6b',
  crimson = '#6a2f2c',
  black = '#26282a',
  green = '#33453f',
  teal = '#3f747a'
const dormer = { at: 0.62, wide: 1.25, lights: 1, high: 1.15, roof: 'gable', wall: 'render:#efede5' } as const

export default {
  tarmac: true,
  // The photographs show low walls and hedges in front of every house. With
  // the usual width the pavement of the map would cover those gardens.
  footway: 1.2,
  // Read off against the houses in the views of 2019, 2021 and 2026, to about
  // ten metres.
  posts: [
    [3, -1, 44, 'pole'],
    [4, -1, 9, 'limit'],
    [4, -1, 20, 'pole'],
  ],
  parking: [
    [3, 17.4, 1.95, 2],
    [3, 31, -1.95, 5],
    [3, 37.5, -1.95, 1],
    [3, 58, 1.95, 7],
    [3, 74, -1.95, 3],
    [3, 97, -1.95, 0],
    [4, 28, -1.95, 6],
    [4, 34.5, -1.95, 2],
  ],
  homes: [
    // West side, north and south of the bend. Doors stand in pairs in front
    // of the shared wings, and bays in pairs below the chimneys.
    {
      type: 'tallBayRow',
      edge: 0,
      depth: 8.5,
      wall: gault,
      lintel: red,
      arch: 'gauged',
      band: red,
      bandAt: [2.95],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: red,
      cogged: 'eaves',
      heads: [2.6, 5.35],
      tall: [1.75, 1.65],
      bay: { top: 'hip', wide: 2.5, out: 0.6, apron: gault, base: gault, paint: cream },
      stackHigh: 1.5,
      gardenWall: gault,
      homes: [
        [
          'w134834422',
          'RLRLRLRLRLRLRL',
          {
            eaves: 6.2,
            ridge: 8.9,
            outrigger: { two: 7.2, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.4 },
            each: {
              0: { paint: crimson, garden: 'privet' },
              1: { paint: black },
              2: { paint: blue, dormers: [dormer] },
              3: { paint: green, garden: 'privet' },
              4: { paint: teal },
              5: { paint: crimson, bay: { paint: white } },
              6: { paint: black, loft: ['box'] },
              7: { paint: teal, jambs: red, dormers: [dormer], loft: ['box'] },
              8: {
                ridge: 8.1,
                paint: blue,
                garden: 'privet',
                loft: ['box'],
                bay: { paint: white },
                outrigger: { two: 5.8, one: 2.2, wide: 3.7, eaves: 5.4, ridge: 7.6 },
              },
              9: {
                ridge: 8.1,
                paint: crimson,
                bay: { paint: white },
                outrigger: { two: 5.8, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.6 },
              },
              10: {
                ridge: 8.1,
                paint: green,
                bay: { paint: white },
                dormers: [dormer],
                outrigger: { two: 6, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.4 },
              },
              11: {
                ridge: 8.1,
                paint: black,
                garden: 'privet',
                loft: ['box'],
                outrigger: { two: 6, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.4 },
              },
              12: {
                ridge: 8.1,
                paint: teal,
                bay: { paint: white },
                outrigger: { two: 6, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.4 },
              },
              13: {
                ridge: 8.1,
                paint: blue,
                loft: ['box'],
                outrigger: { two: 6, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.4 },
              },
            },
          },
        ],
        [
          'w134824039',
          'RLRLRLRLRLRLRL',
          {
            depth: 8.7,
            eaves: 6.1,
            ridge: 8.4,
            outrigger: { two: 8, one: 0, wide: 4, eaves: 5.7, ridge: 7.9 },
            each: {
              0: { paint: green },
              1: { paint: crimson, garden: 'privet' },
              2: { paint: blue },
              3: { paint: black, garden: 'privet' },
              4: { paint: crimson, loft: ['box'] },
              5: { paint: teal, bay: { paint: white } },
              6: { paint: black },
              7: { paint: green, garden: 'privet', bay: { paint: white } },
              8: { paint: blue, loft: ['box'], dormers: [dormer] },
              9: { paint: crimson, loft: ['box'] },
              10: {
                paint: black,
                garden: 'privet',
                outrigger: { two: 6, one: 1.8, wide: 3.8, eaves: 5.4, ridge: 7.1 },
              },
              11: {
                paint: teal,
                loft: ['box'],
                bay: { paint: white },
                outrigger: { two: 6, one: 1.8, wide: 3.8, eaves: 5.4, ridge: 7.1 },
              },
              12: { paint: blue, outrigger: { two: 6, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.1 } },
              13: {
                paint: crimson,
                bay: { paint: white },
                outrigger: { two: 6, one: 0, wide: 3.7, eaves: 5.4, ridge: 7.1 },
              },
            },
          },
        ],
        // Three houses and one opposite, of the same family.
        [
          'w134834430',
          'L',
          {
            eaves: 6.2,
            ridge: 8.3,
            depth: 8.8,
            paint: black,
            garden: 'paved',
            outrigger: false,
          },
        ],
      ],
    },
    {
      type: 'tallBayRow',
      edge: 2,
      depth: 7.8,
      wall: gault,
      lintel: red,
      arch: 'gauged',
      band: red,
      bandAt: [2.95],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: red,
      cogged: 'eaves',
      heads: [2.6, 5.35],
      tall: [1.75, 1.65],
      bay: { top: 'hip', wide: 2.2, out: 0.55, apron: gault, base: gault, paint: white },
      gardenWall: gault,
      homes: [
        [
          'w134835369',
          'RLRL',
          {
            eaves: 6.4,
            ridge: 8.7,
            depth: 8,
            each: {
              0: { paint: blue },
              1: { paint: black, dormers: [dormer] },
              2: { paint: crimson, dormers: [dormer], garden: 'privet' },
              3: { paint: green },
            },
          },
        ],
        [
          'w134835380',
          'LRL',
          {
            eaves: 6.4,
            ridge: 8.7,
            each: { 0: { paint: green }, 1: { paint: crimson, dormers: [dormer] }, 2: { paint: black } },
          },
        ],
      ],
    },

    // East side: dark brick, stone beams and low bays with a row of discs.
    {
      type: 'stoneBayRow',
      edge: 2,
      depth: 8.2,
      eaves: 6,
      ridge: 8.1,
      wall: dark,
      heads: [2.6, 5.3],
      tall: [1.75, 1.7],
      bay: { roundels: true, wide: 2.3, paint: white },
      lintel: 'render:#efede5',
      gardenWall: gault,
      homes: [
        ['w134835377', 'R', { depth: 8.6, eaves: 5.8, ridge: 8.4, wall: gault, paint: teal, garden: 'paved' }],
        [
          'w134835379',
          'RLRL',
          {
            depth: 8,
            eaves: 6.1,
            garden: 'paved',
            outrigger: { two: 3, one: 2, eaves: 4.8, ridge: 5.8 },
            each: {
              0: { paint: blue },
              1: { paint: black },
              2: { paint: crimson, loft: ['box'] },
              3: { paint: green, loft: ['box'], coat: 'painted:#ebe8de', sides: 'painted:#ebe8de' },
            },
          },
        ],
        // The long row south of Wilkin Street. The corner house turns its
        // back wing along that street.
        [
          'w134835371',
          'LRLRLRLRLRLRLRLRLRLRLLRL',
          {
            edge: 4,
            depth: 8.5,
            at: [
              7.6, 12.48, 17.35, 22.23, 27.1, 31.98, 36.85, 41.73, 46.6, 51.48, 56.35, 61.23, 66.1, 70.98,
              75.85, 80.73, 85.6, 90.48, 95.35, 100.23, 105.1, 111.2, 115.7,
            ],
            garden: 'rail',
            outrigger: { two: 5, one: 0, wide: 2.8, eaves: 4.7, ridge: 5.6 },
            each: {
              0: { paint: green, garden: 'wall', outrigger: false, rear: [4.4, 5.4, 'gable'] },
              1: { paint: crimson },
              2: { paint: blue },
              3: { paint: black, garden: 'wall' },
              4: { paint: green, garden: 'wall' },
              5: { paint: crimson, loft: ['box'] },
              6: { paint: black, loft: ['box'] },
              7: { paint: teal, loft: ['box'], coat: 'painted:#ebe8de' },
              8: { paint: blue, garden: 'wall' },
              9: { paint: crimson, garden: 'wall' },
              10: { paint: green },
              11: { paint: black, loft: ['box'] },
              12: { paint: blue },
              13: { paint: crimson, garden: 'wall' },
              14: { paint: black, garden: 'wall' },
              15: { paint: green },
              16: { paint: teal },
              17: { paint: crimson },
              18: { paint: blue, garden: 'wall' },
              19: { paint: black, garden: 'wall' },
              20: { paint: crimson, loft: ['box'], door: 1.1 },
              // Wider houses with a higher roof and taller wings.
              21: {
                eaves: 6.2,
                ridge: 8.6,
                paint: green,
                loft: ['box'],
                outrigger: { two: 6.5, one: 0, wide: 3, eaves: 5.4, ridge: 6.3 },
              },
              22: {
                eaves: 6.2,
                ridge: 8.6,
                paint: blue,
                loft: ['box'],
                outrigger: { two: 6.8, one: 0, wide: 2.9, eaves: 6, ridge: 7.3 },
              },
              23: {
                eaves: 6.2,
                ridge: 8.6,
                paint: crimson,
                outrigger: { two: 6.8, one: 0, wide: 2.9, eaves: 5.8, ridge: 7.3 },
              },
            },
          },
        ],
      ],
    },
    // The house on the north corner of Wilkin Street, with a gable to it.
    {
      type: 'lintelRow',
      edge: 4,
      depth: 8.1,
      eaves: 5.7,
      ridge: 8.3,
      wall: gault,
      lintel: red,
      arch: 'gauged',
      paint: blue,
      garden: 'wall',
      gardenWall: gault,
      outrigger: false,
      dormers: [dormer],
      lower: [
        [0.3, 1.05, 1],
        [0.68, 1.05, 1],
      ],
      upperWindows: [
        [0.24, 0.95, 1],
        [0.5, 0.95, 1],
        [0.78, 0.95, 1],
      ],
      rear: [5, 6, 'gable'],
      walls: { right: { lower: [[0.7, 0.9, 1]], upper: [[0.7, 0.85, 1]] } },
      homes: [['w134835374', 'L']],
    },
    // Clinic in 2026, read as an altered house: two storeys on the street with
    // a long lower range behind.
    {
      type: 'lintelRow',
      edge: 0,
      depth: 9.5,
      ridgeAt: 5,
      eaves: 5.7,
      ridge: 7.6,
      wall: gault,
      paint: '#4a4d50',
      garden: 'paved',
      gardenWall: gault,
      stack: 'none',
      outrigger: false,
      lower: [
        [0.4, 1.1, 1],
        [0.76, 1.1, 1],
      ],
      upperWindows: [
        [0.16, 1, 1],
        [0.5, 1, 1],
        [0.84, 1, 1],
      ],
      rear: [
        [5.5, [4.9, 6.1, 'gable']],
        [6, 3.6],
      ],
      homes: [['w134834417', 'L']],
    },
  ],
} satisfies StreetStudy
