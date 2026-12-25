import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Guest Road, both sides, and the west side of Mackenzie Road behind it.
//
// Measured: eaves, ridges, chimneys, rear wings and four of the front gables of
// 1 to 23, from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: the Mill Road Area Conservation Area Appraisal (Cambridge City Council,
// 2011), a sale photograph of 2021 which shows 8 to 14, and the street from
// its ends on geograph.org.uk 3809714, 4904905 and 5889725.
//
// Estimates: which of 17 to 23 have gables, the fronts of Mackenzie Road, all
// backs and most door colours.
const gault = 'gault:#b7a37a',
  brown = 'gault:#ab9a76',
  red = 'brick:#94604c',
  slate = 'slate:#66686c',
  white = 'painted:#ebe8de'
const gabled: HomeChange = {
  dormers: [],
  gables: [{ wide: 3.1, top: 8.95, wall: gault, window: [0.8, 1, 1.1] }],
}
/** The two taller houses at the Mill Road end of the even side. */
const tall: HomeChange = {
  eaves: 7,
  ridge: 9.7,
  heads: [2.65, 5.8],
  wall: gault,
  bay: { storeys: 1, top: 'parapet', base: gault },
  dormers: [{ at: 0.5, wide: 1.4, high: 1.1, up: 0.5, wall: 'render:#e4ded0' }],
  upperWindows: [
    [0.2, 0.75, 1],
    [0.7, 1.6, 2],
  ],
  outrigger: { two: 5, one: 2.4, eaves: 5.4, ridge: 7.2 },
}

export default {
  homes: [
    // 1 to 23: some with a gable over the bay and the others with a dormer.
    {
      type: 'gabledVilla',
      thrift: true,
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 6.4,
      ridge: 9.2,
      heads: [2.55, 5.3],
      tall: [1.7, 1.5],
      lintel: red,
      arch: 'gauged',
      doorLintel: true,
      porch: 'gable',
      hood: slate,
      doorStyle: 'panel',
      band: red,
      bandAt: [2.95, 5.5],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: red,
      finial: undefined,
      bay: { wide: 2.3, out: 0.65, skirt: true, base: gault, apron: gault, moulded: false },
      gables: [],
      dormers: [{ at: 0.66, wide: 1.25, high: 1, up: 0.75, wall: 'render:#e4ded0' }],
      upperWindows: [[0.2, 0.8, 1]],
      outrigger: { two: 5, one: 2.4, eaves: 5.4, ridge: 7.2 },
      divider: 'wall',
      gardenWall: gault,
      homes: [
        [
          'w134558492',
          'RLRLRLRLRLRL',
          {
            edge: 0,
            each: {
              0: { ...gabled, paint: '#33493d' },
              1: { paint: '#26282a' },
              2: { paint: '#7b2d28' },
              3: { ...gabled, paint: '#31455c' },
              4: { paint: '#26282a' },
              5: { ...gabled, paint: '#33493d' },
              6: { paint: '#e2ded2' },
              7: { ...gabled, paint: '#26282a' },
              8: { paint: '#31455c' },
              9: { ...gabled, paint: '#7b2d28' },
              10: { paint: '#33493d' },
              11: { ...gabled, paint: '#26282a' },
            },
          },
        ],
      ],
    },
    // The even side: white bays through both floors under slate hips. The two
    // houses at the Mill Road end are taller, with low stone bays.
    {
      type: 'tallBayRow',
      wall: brown,
      stackWall: brown,
      cover: slate,
      eaves: 6.2,
      ridge: 8.4,
      lintel: red,
      arch: 'gauged',
      heads: [2.55, 5.3],
      dentil: red,
      cogged: 'none',
      band: red,
      bandAt: [3, 3.65],
      bandHigh: 0.15,
      bandOn: 'front',
      bay: { wide: 2.4, out: 0.7, top: 'hip', base: brown, apron: brown, paint: '#eceae2' },
      upperWindows: [[0.2, 0.75, 1]],
      outrigger: { two: 4.6, one: 2.6, eaves: 4.9, ridge: 6.4 },
      gardenWall: gault,
      homes: [
        [
          'w134558490',
          'LRLRLRLRLRLRL',
          {
            edge: 2,
            each: {
              0: { paint: '#26282a' },
              1: { paint: '#33493d' },
              2: { paint: '#7b2d28' },
              3: { paint: '#31455c' },
              4: { paint: '#26282a', coat: white },
              5: { paint: '#e2ded2' },
              6: { paint: '#33493d' },
              7: { paint: '#e2ded2', coat: white },
              8: { paint: '#31455c', coat: white },
              9: { paint: '#7b2d28' },
              10: { paint: '#26282a' },
              11: { ...tall, paint: '#33493d' },
              12: { ...tall, paint: '#26282a' },
            },
          },
        ],
      ],
    },
    // Mackenzie Road, west side.
    {
      type: 'redBayRow',
      road: 'w3987086',
      wall: brown,
      stackWall: brown,
      cover: slate,
      eaves: 5.9,
      ridge: 8.2,
      heads: [2.45, 5.1],
      band: red,
      bandAt: [3.2],
      gardenWall: gault,
      outrigger: { two: 4.4, one: 2.6, eaves: 4.9, ridge: 6.6 },
      homes: [
        [
          'w134558504',
          'RLRLRLRLRLRL',
          {
            edge: 0,
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#7b2d28' },
              2: { paint: '#26282a', coat: white },
              3: { paint: '#31455c' },
              4: { paint: '#e2ded2' },
              5: { paint: '#33493d' },
              6: { paint: '#26282a' },
              7: { paint: '#7b2d28', coat: white },
              8: { paint: '#31455c' },
              9: { paint: '#26282a' },
              10: { paint: '#33493d' },
              // Estimated windows in the end wall towards Collier Road.
              11: {
                paint: '#e2ded2',
                walls: { right: { lower: [[0.68, 0.9, 1]], upper: [[0.68, 0.85, 1]] } },
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
