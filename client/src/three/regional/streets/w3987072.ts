import type { HomeRow } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Tenison Road beside the triangular green: the terrace 94 to 122 on the west and 75 to 95 on the east.
//
// Seen: house pages of Capturing Cambridge with photographs of 11 May 2020 (75 to 97), and
// https://www.geograph.org.uk/photo/1989371 (July 2010), 4370240 (February 2015) and 4904884
// (October 2015) for the terrace, its paired doors and its painted fronts.
// Measured: eaves, ridges, gables, chimneys, party lines and rear wings, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// Estimates: which house of the terrace has which paint away from the junction, the garden walls of
// 83 to 87, and all backs apart from their heights. Red relieving arches in the gables of 83 to 87 and
// the carved capitals of 93 and 95 are left out.
const red = 'brick:#94604c',
  gault = 'gault:#b7a57c',
  pale = 'gault:#cbb98f',
  dark = 'gault:#90816a',
  brown = 'gault:#9c8c6c',
  stone = '#d9c9a4',
  cream = '#e6e0d0',
  white = '#efede5',
  blue = '#2f4a6b',
  crimson = '#6a2f2c',
  black = '#26282a',
  green = '#33453f'

/** Detached house with a gable at one end and a tall bay at the other. */
const gabled = {
  type: 'gabledVilla',
  thrift: true,
  road: 'w143954797',
  wall: brown,
  quoins: red,
  lintel: 'render:#d9c9a4',
  arch: 'flat',
  band: red,
  bandAt: [3.1, 6.05],
  dentil: red,
  crest: '#a5553f',
  crested: true,
  trim: '#94604c',
  gutter: '#2f3132',
  roof: 'gable',
  eaves: 6.45,
  ridge: 8.4,
  heads: [2.7, 5.75],
  tall: [1.85, 1.7],
  porch: 'none',
  doorStyle: 'half',
  door: 5.7,
  bay: {
    wide: 2.7,
    out: 0.75,
    top: 'hip',
    at: 0.84,
    paint: stone,
    base: 'render:#d9c9a4',
    apron: 'render:#d9c9a4',
  },
  gables: [{ at: 0.21, wide: 4.5, low: 6.45, top: 8.35, wall: brown }],
  lower: [[0.21, 2.1, 2]],
  upperWindows: [
    [0.14, 0.95, 1],
    [0.28, 0.95, 1],
    [0.53, 0.95, 1],
  ],
  stack: 'both',
  stackWall: brown,
  stackHigh: 1.6,
  garden: 'privet',
  gardenWall: red,
  piers: 'cap',
} satisfies Partial<HomeRow>

export default {
  homes: [
    // 122 to 100 and 98 to 94, from the south. The doors stand in pairs.
    {
      type: 'stoneBayRow',
      edge: 0,
      depth: 8,
      eaves: 5.9,
      ridge: 8.2,
      wall: dark,
      heads: [2.6, 5.25],
      tall: [1.75, 1.65],
      bay: { roundels: true, wide: 2.3, paint: cream },
      lintel: 'render:#ece8dd',
      motif: true,
      gardenWall: gault,
      outrigger: { two: 5.2, one: 0, wide: 2.9, eaves: 5, ridge: 6.4 },
      homes: [
        [
          'w134707044',
          'RLRLRLRLRLRL',
          {
            at: [4.6, 9.3, 14.4, 19.1, 24.6, 29.9, 35, 40.3, 45, 49.8, 54.6],
            each: {
              0: { paint: green, garden: 'privet' },
              1: { paint: crimson, wall: gault },
              2: { paint: black, bay: { paint: white } },
              3: { paint: blue, wall: gault, garden: 'privet' },
              4: { paint: crimson, coat: 'painted:#e6dfcb' },
              5: { paint: green, wall: gault },
              6: { paint: black, garden: 'privet' },
              7: { paint: '#2b4f8f', wall: gault },
              8: { paint: black, bay: { paint: white }, garden: 'rail', loft: ['light'] },
              9: { paint: '#8c9ca0', wall: pale, bay: { paint: '#d9c08a' }, garden: 'rail', loft: ['lights'] },
              10: { paint: '#2f5b3e', wall: pale, bay: { paint: '#d9c08a' }, garden: 'rail', loft: ['lights'] },
              11: { paint: '#3a86a8', wall: gault, bay: { paint: white }, loft: ['light'] },
            },
          },
        ],
        [
          'w134707041',
          'RLR',
          {
            road: 'w143954797',
            at: [4.6, 9.2],
            each: {
              0: {
                paint: blue,
                coat: 'painted:#efede6',
                sides: 'painted:#efede6',
                garden: 'privet',
                loft: ['lights'],
                // The chimney on this party wall belongs to number 100.
                stack: 'none',
              },
              1: { paint: black, wall: gault, bay: { paint: white } },
              2: { paint: '#3c5a43', wall: pale, bay: { paint: '#d9c9a4', roundels: false } },
            },
          },
        ],
      ],
    },

    // 75 to 81 from the north: red courses and corbels, and low slate bays with an iron crest.
    {
      type: 'redBayRow',
      edge: 2,
      road: 'w143954797',
      depth: 9.1,
      eaves: 6.4,
      ridge: 8.5,
      ridgeAt: 4.4,
      wall: brown,
      lintel: 'render:#c9a877',
      arch: 'flat',
      band: red,
      bandAt: [4.05, 4.6, 5.35],
      dentil: red,
      heads: [2.65, 5.75],
      tall: [1.8, 1.7],
      bay: { wide: 2.8, out: 0.75, top: 'hip', at: 0.68, brick: undefined, paint: '#c9a877', base: brown },
      upperWindows: [
        [0.2, 0.95, 1],
        [0.56, 0.95, 1],
        [0.8, 0.95, 1],
      ],
      stackWall: dark,
      stackHigh: 1.5,
      garden: 'privet',
      gardenWall: gault,
      outrigger: { two: 7.5, one: 0, wide: 3.4, eaves: 6, ridge: 7.1 },
      homes: [
        [
          'w134748015',
          'LRLL',
          {
            at: [5.6, 12.5, 19.8],
            each: {
              0: {
                paint: green,
                stack: 'far',
                passage: [0.89, 0.95],
                bay: { at: 0.52, wide: 2.3 },
                upperWindows: [
                  [0.2, 0.9, 1],
                  [0.62, 0.95, 1],
                ],
                outrigger: false,
              },
              1: { paint: white, stack: 'far' },
              2: { paint: white, stack: 'far', gardenWall: gault },
              // Lighter brick, with a gable over the bay at the end.
              3: {
                paint: crimson,
                wall: gault,
                sides: gault,
                bandAt: [],
                dentil: undefined,
                stack: 'none',
                bay: { at: 0.79, wide: 2.2, base: gault },
                gables: [{ at: 0.79, wide: 2.9, top: 8.2, wall: gault }],
                lower: [[0.38, 0.9, 1]],
                upperWindows: [
                  [0.17, 0.85, 1],
                  [0.36, 0.85, 1],
                  [0.72, 0.75, 1],
                  [0.86, 0.75, 1],
                ],
              },
            },
          },
        ],
      ],
    },

    // 83, 85 and 87. Number 83 has its gable at the north end and the others at the south end.
    {
      ...gabled,
      homes: [
        [
          'w134748002',
          'L',
          {
            edge: 5,
            paint: green,
            depth: 5,
            ridgeAt: 2.9,
            rear: [6.3, 8, 'gable'],
            drive: 'side',
            paving: 'gravel',
          },
        ],
        [
          'w134748004',
          'R',
          {
            edge: 5,
            paint: black,
            depth: 5.2,
            ridgeAt: 2.9,
            rear: [6.3, 8, 'gable'],
            drive: 'side',
            paving: 'gravel',
          },
        ],
        [
          'w134748011',
          'R',
          { edge: 5, paint: crimson, depth: 6.3, ridgeAt: 3.1, rear: [6.2, 7.9, 'gable'], drive: 'side' },
        ],
      ],
    },

    // 89 and 91: gables at both ends over tall stone bays, and twin round doors and windows between.
    {
      type: 'stoneBayVilla',
      thrift: true,
      road: 'w143954797',
      wall: gault,
      quoins: red,
      lintel: red,
      arch: 'segment',
      band: red,
      bandAt: [3.1, 6.3],
      dentil: red,
      crested: true,
      finial: '#8f4c3a',
      trim: '#94604c',
      roof: 'gable',
      eaves: 7.3,
      ridge: 9.6,
      ridgeAt: 5,
      depth: 10.1,
      heads: [2.8, 6],
      tall: [2, 1.85],
      bay: {
        wide: 2.9,
        out: 0.85,
        top: 'parapet',
        at: 0.6,
        paint: stone,
        base: 'render:#d9c9a4',
        apron: 'render:#d9c9a4',
        roundels: true,
      },
      gables: [{ at: 0.6, wide: 5.6, low: 7.2, top: 9.5, wall: gault, window: [0.85, 1, 1.2, 0.6] }],
      upperWindows: [[0.12, 0.9, 1]],
      stack: 'far',
      stackHigh: 1.7,
      stackWall: dark,
      garden: 'wall',
      gardenWall: red,
      piers: 'cap',
      homes: [
        [
          'w134748014',
          'RL',
          {
            edge: 3,
            each: {
              0: {
                paint: blue,
                drive: 'front',
                paving: 'gravel',
                add: [{ at: [5, 8.45, 10.1, 15.5], under: [5, 11.9], wing: [5.2, 7, 'gable'] }],
              },
              1: {
                paint: '#8e2338',
                bay: { paint: '#e4dcc6' },
                add: [{ at: [0, 3.45, 10.1, 15.5], under: [-3.45, 3.45], wing: [5.2, 7, 'gable'] }],
              },
            },
          },
        ],
      ],
    },

    // 93 and 95: a tall pair of pale brick with red courses, its two doors up a flight of steps.
    {
      type: 'gabledVilla',
      thrift: true,
      road: 'w43666139',
      wall: 'gault:#d6c79c',
      lintel: red,
      arch: 'segment',
      band: red,
      bandAt: [1.35, 4.35, 5.1, 7.9, 9.2],
      dentil: red,
      trim: '#94503c',
      finial: '#8f4c3a',
      crested: true,
      porch: 'round',
      doorStyle: 'half',
      glazing: 'top',
      raise: 1.05,
      roof: 'gable',
      eaves: 9.6,
      ridge: 13.3,
      ridgeAt: 6.8,
      depth: 13.4,
      rear: [9.2, 12, 'gable'],
      heads: [4.1, 7.65],
      tall: [2.2, 1.9],
      bay: {
        wide: 3.1,
        out: 0.9,
        top: 'hip',
        at: 0.64,
        paint: '#cdb88c',
        base: 'gault:#d6c79c',
        apron: 'brick:#a4513f',
      },
      gables: [{ at: 0.64, wide: 5.1, low: 9.5, top: 12.7, wall: 'gault:#d6c79c', window: [1, 1, 1.3, 0.75] }],
      dormers: [
        { shared: true, wide: 2.6, lights: 3, high: 1.05, up: 0.5, roof: 'flat', wall: 'render:#efede5' },
      ],
      upperWindows: [[0.15, 1.7, 2]],
      stack: 'far',
      stackHigh: 1.3,
      stackWall: 'gault:#d6c79c',
      garden: 'wall',
      gardenWall: pale,
      paint: white,
      homes: [
        [
          'w899457229',
          'R',
          {
            edge: [5, 0],
            flank: 'wall',
            pots: 2,
            walls: {
              left: {
                lower: [[0.72, 0.9, 1]],
                upper: [[0.72, 0.9, 1]],
                bay: {
                  shape: 'square',
                  storeys: 2,
                  wide: 3.5,
                  out: 0.45,
                  top: 'hip',
                  at: 0.38,
                  lights: 2,
                  paint: '#cdb88c',
                },
              },
            },
          },
        ],
        [
          'w899457228',
          'L',
          {
            edge: 4,
            gables: [
              { at: 0.64, wide: 5.1, low: 9.5, top: 12.5, wall: 'gault:#d6c79c', window: [1.6, 2, 1.2, 0.75] },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
