import type { StreetStudy } from '../streetStudies'

// Tenison Road from the bend south of St Barnabas to the station end, with the
// backs of the same block on St Barnabas Road. Most of it was built between
// 1880 and 1900.
//
// Measured: eaves, ridges, chimneys, party lines, gables and rear wings, from
// the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen, west side: stone bays with discs on their parapets, round doors with
// keystones and beams with a small cross, and the white north end house with
// its purple door.
// https://www.geograph.org.uk/photo/4370240 (February 2015)
// https://www.geograph.org.uk/photo/4904885 (October 2015)
// https://www.geograph.org.uk/photo/4904889 (October 2015)
// Seen, east side: Nos 59 to 65 with tall cream bays, the small house of 1900
// in front of Wilkin Street, and the gable beside the church.
// https://www.geograph.org.uk/photo/7873403 (July 2023)
// https://www.geograph.org.uk/photo/5513954 (August 2017)
// https://www.geograph.org.uk/photo/1989368 (July 2010)
// https://www.geograph.org.uk/photo/4813624 (June 2015)
// https://www.geograph.org.uk/photo/829605 (June 2008)
// Seen, St Barnabas Road: white bays under steep white or timbered gables,
// red ridge tiles and clipped hedges.
// https://www.geograph.org.uk/photo/7651939 (November 2023)
// https://www.geograph.org.uk/photo/6532354 (July 2020)
//
// Estimates: which house of a row has which door colour or paint, the ground
// floor of the gallery and workshop at No. 71, and all backs apart from their
// heights. The three-storey pair is seen only from a distance.
const red = 'brick:#94604c',
  gault = 'gault:#b7a37a',
  pale = 'gault:#cbb98f',
  dark = 'gault:#94846a',
  cream = '#e6e0d0',
  white = '#efede5',
  blue = '#2f4a6b',
  crimson = '#6a2f2c',
  black = '#26282a',
  green = '#33453f',
  teal = '#3f747a'

export default {
  // The pole in front of the church in 2025.
  posts: [[1, -1, 141.4, 'pole']],
  parking: [
    [1, 101, 1.9, 3],
    [1, 113, 1.9, 0],
    [1, 119.5, 1.9, 6],
    [1, 126, -1.9, 2],
    [1, 158, 1.9, 5],
    [2, 27, -1.9, 1],
    [2, 45, 1.9, 7],
  ],
  homes: [
    // West side, from the south. 38.9 m of eight houses up to the public house
    // and 87 m of seventeen north of Wilkin Street.
    {
      type: 'stoneBayRow',
      edge: 0,
      depth: 8.2,
      eaves: 5.9,
      ridge: 8,
      wall: dark,
      heads: [2.6, 5.25],
      tall: [1.75, 1.65],
      bay: { roundels: true, wide: 2.3, paint: cream },
      lintel: 'render:#efede5',
      motif: true,
      gardenWall: gault,
      homes: [
        [
          'w134707040',
          'RLRLRLLR',
          {
            // The pavement of the map runs up to these fronts.
            garden: 'paved',
            outrigger: { two: 5.2, one: 0, wide: 2.9, eaves: 5, ridge: 5.9 },
            each: {
              0: { paint: teal, loft: ['box'] },
              1: { paint: crimson, bay: { paint: white } },
              2: { paint: blue, wall: gault },
              3: { paint: black, wall: gault, bay: { paint: white } },
              4: { paint: crimson, coat: 'painted:#ebe8de' },
              5: { paint: blue, wall: gault },
              6: { paint: black, wall: gault },
              7: { paint: green, wall: pale },
            },
          },
        ],
        [
          'w134707626',
          'LRLRLRLLRLRLRLRLL',
          {
            at: [5.5, 10.2, 15, 19.8, 24.6, 29.3, 34, 39.9, 44.8, 49.8, 54.4, 59.1, 64.1, 69.1, 74.3, 79.5],
            outrigger: { two: 4.6, one: 0, wide: 2.9, eaves: 4.8, ridge: 5.8 },
            each: {
              0: { paint: blue, coat: 'painted:#ebe8de', sides: 'painted:#ebe8de', bay: { paint: white } },
              1: { paint: green, wall: gault },
              2: { paint: crimson, wall: gault, garden: 'privet' },
              3: { paint: black, loft: ['box'] },
              4: { paint: blue, loft: ['box'], bay: { paint: white } },
              5: { paint: crimson, wall: gault },
              6: { paint: teal, wall: gault, coat: 'painted:#ebe8de' },
              7: { paint: black, loft: ['box'], garden: 'privet' },
              8: { paint: green },
              9: { paint: blue, bay: { paint: white } },
              10: { paint: crimson, wall: gault, garden: 'privet' },
              11: { paint: black, wall: gault },
              12: { paint: teal, coat: 'painted:#ebe8de', bay: { paint: white } },
              13: { paint: crimson },
              14: { paint: green, garden: 'privet' },
              15: { paint: blue, wall: pale, bay: { paint: white } },
              // The white end house, October 2015.
              16: {
                paint: '#43306b',
                coat: 'painted:#ebe8de',
                sides: 'painted:#ebe8de',
                garden: 'rail',
                bay: { storeys: 2, top: 'hip', wide: 2.8, out: 0.75, paint: white, at: 0.74 },
                lower: [],
                upperWindows: [[0.24, 0.95, 1]],
                plaque: [0.46, 4.35, 0.6, 0.3],
              },
            },
          },
        ],
      ],
    },

    // East side, from the north: a tall pair of three storeys.
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 2,
      floors: 3,
      eaves: 10.3,
      ridge: 14.9,
      depth: 9.5,
      ridgeAt: 4.9,
      roof: 'half',
      wall: dark,
      quoins: red,
      heads: [3, 6.1],
      tall: [2, 1.85],
      bay: { at: 0.68, top: 'flat' },
      gables: [{ wide: 4, top: 12.6, wall: dark, window: [0.8, 1, 1.2] }],
      gardenWall: gault,
      homes: [['w134746678', 'LR', { each: { 0: { paint: green }, 1: { paint: crimson } } }]],
    },
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 4,
      depth: 10.2,
      wall: dark,
      quoins: red,
      heads: [2.85, 6.2],
      tall: [1.95, 1.85],
      garden: 'privet',
      gardenWall: gault,
      homes: [
        [
          'w134746668',
          'RL',
          {
            at: [7],
            each: {
              0: {
                eaves: 7,
                ridge: 9,
                bay: { at: 0.7, top: 'flat' },
                gables: [{ wide: 4.6, top: 9.6, wall: dark, window: [0.7, 1, 0.95] }],
                add: [{ at: [1, 5, 10.2, 16], wing: [5.4, 6.6, 'gable'] }],
                paint: black,
              },
              1: {
                eaves: 7,
                ridge: 8.6,
                roof: 'hip',
                gables: [],
                bay: { at: 0.68, top: 'hip' },
                rear: [6.4, 7, 'lean'],
                paint: blue,
              },
            },
          },
        ],
      ],
    },
    // The house beside the church, 2008: a red diamond in its gable.
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 2,
      eaves: 6.3,
      ridge: 8.5,
      depth: 10.15,
      ridgeAt: 5,
      wall: gault,
      quoins: red,
      bay: { at: 0.7, top: 'flat', paint: white, base: 'render:#efede5', apron: 'render:#efede5' },
      gables: [{ wide: 4.6, top: 8.45, wall: red, window: [0.6, 1, 0.8] }],
      add: [{ at: [0.4, 4.4, 10.15, 16], wing: [5.2, 6.4, 'gable'] }],
      garden: 'privet',
      gardenWall: gault,
      homes: [['w134746676', 'R', { paint: crimson }]],
    },
    // Nos 59 to 65.
    {
      type: 'tallBayRow',
      edge: 2,
      depth: 7.7,
      eaves: 6,
      ridge: 7.9,
      wall: pale,
      lintel: red,
      arch: 'gauged',
      porch: 'round',
      dentil: red,
      cogged: 'eaves',
      band: red,
      bandAt: [2.95],
      bandHigh: 0.15,
      bandOn: 'front',
      heads: [2.6, 5.3],
      tall: [1.75, 1.65],
      bay: { top: 'hip', wide: 2.6, out: 0.75, paint: cream },
      stackHigh: 1.5,
      gardenWall: gault,
      outrigger: { two: 6, one: 0, wide: 3.6, eaves: 5.7, ridge: 7.7 },
      homes: [
        [
          'w134746682',
          'RLRL',
          {
            each: {
              0: { paint: crimson },
              1: { paint: blue, garden: 'privet' },
              2: { paint: crimson },
              3: {
                paint: blue,
                garden: 'privet',
                outrigger: { two: 5, one: 0, wide: 3.6, eaves: 5, ridge: 6.6 },
              },
            },
          },
        ],
      ],
    },
    // One storey with its gable to the street, dated 1900, at the end of the
    // view along Wilkin Street.
    {
      type: 'lintelRow',
      edge: 2,
      // The plain painter draws the toothed red sides of the windows.
      thrift: false,
      floors: 1,
      ridges: 'across',
      eaves: 3,
      ridge: 5.8,
      depth: 10.8,
      wall: pale,
      quoins: red,
      jambs: red,
      keys: true,
      crest: '#a8674e',
      trim: '#94604c',
      heads: [2.55, 5],
      tall: [1.7, 1.2],
      lower: [
        [0.46, 1, 1],
        [0.77, 1, 1],
      ],
      upperWindows: [],
      patches: [[0.5, 1.1, 3.75, 4.25, 'render:#efede5']],
      outrigger: false,
      garden: 'wall',
      gardenWall: gault,
      homes: [['w134746673', 'R', { paint: black }]],
    },
    // Nos 69 and 71, with rooms over a former shop, and the narrow house south
    // of Tenison Court.
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 2,
      eaves: 7,
      ridge: 9.5,
      depth: 8.6,
      wall: gault,
      quoins: red,
      heads: [2.8, 6],
      tall: [1.9, 1.75],
      lower: [
        [0.6, 1.1, 1],
        [0.85, 1.1, 1],
      ],
      upperWindows: [
        [0.08, 0.9, 1],
        [0.6, 1, 1],
        [0.85, 1, 1],
      ],
      bay: { at: 0.3, top: 'flat' },
      gables: [{ wide: 4.6, top: 10.4, wall: gault, window: [0.7, 1, 1.2] }],
      rear: [3.4, 4.6, 'lean'],
      garden: 'wall',
      gardenWall: gault,
      homes: [['w134748006', 'R', { paint: green }]],
    },
    {
      type: 'tallBayRow',
      edge: 4,
      eaves: 6.2,
      ridge: 8.5,
      depth: 8.8,
      wall: gault,
      lintel: red,
      arch: 'gauged',
      dentil: red,
      cogged: 'eaves',
      heads: [2.6, 5.4],
      tall: [1.75, 1.65],
      bay: { top: 'hip', wide: 2.6, out: 0.7, paint: cream },
      outrigger: false,
      rear: [5.4, 6.3, 'gable'],
      gardenWall: gault,
      homes: [['w134748007', 'R', { paint: blue }]],
    },

    // West side of St Barnabas Road, from the north. Doors stand together
    // between two gables.
    {
      type: 'gabledVilla',
      road: 'w3987074',
      edge: 2,
      eaves: 6.5,
      ridge: 9.2,
      depth: 9.8,
      ridgeAt: 4.8,
      wall: gault,
      quoins: red,
      crest: '#a8674e',
      bay: { at: 0.68, top: 'flat', paint: white, base: 'render:#efede5', apron: 'render:#efede5' },
      gables: [{ wide: 4.3, top: 9.1, wall: 'render:#efede5', window: [1.1, 2, 0.95] }],
      rear: [5.9, 7.6, 'gable'],
      garden: 'hedge',
      homes: [
        [
          'w134751130',
          'RL',
          {
            each: { 0: { paint: black }, 1: { paint: green, garden: 'open', drive: 'front', paving: 'block' } },
          },
        ],
        [
          'w134751140',
          'RL',
          {
            gables: [{ wide: 4.3, top: 9, wall: 'render:#efede5', timber: '#3a322c', window: [1.1, 2, 0.95] }],
            each: { 0: { paint: crimson }, 1: { paint: blue } },
          },
        ],
        [
          'w134751129',
          'RL',
          {
            each: { 0: { paint: blue, garden: 'open', drive: 'front', paving: 'block' }, 1: { paint: black } },
          },
        ],
        [
          'w134751136',
          'RL',
          {
            ridge: 9.5,
            gables: [{ wide: 4.4, top: 9.4, wall: 'render:#efede5', timber: '#3a322c', window: [1.1, 2, 1] }],
            each: { 0: { paint: green }, 1: { paint: crimson } },
          },
        ],
        [
          'w134751141',
          'RL',
          {
            edge: 0,
            eaves: 6.7,
            ridge: 9.7,
            depth: 10,
            bay: { at: 0.7, wide: 2.5 },
            gables: [{ wide: 3.9, top: 9.5, wall: 'render:#efede5', window: [1, 2, 1] }],
            rear: [
              [3, 5.6],
              [4.3, [5.2, 7.2, 'cross']],
            ],
            each: { 0: { paint: black }, 1: { paint: crimson } },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
