import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Marshall Road. The Rock estate plots were sold piecemeal. The terrace
// near No. 53 shows red and yellow brick, a fanlight, sashes and a low
// bay with a tiled front path. See the 2019 history and the sale sheet
// (undated, consulted 26 December 2026).
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2019/07/19_know_your_place_quiz.pdf
// https://alto2-live.s3.amazonaws.com/LIBBrc2QFTr1GA5MGOIsOxYcJeg/xfnrP-ePUKEGHkydjjNIuLF7Xu4/Brochure/%5B0%5D/CVsc5CJe8k6gWFO2Xn6KiA.pdf
// December 2026 OSM and EA regional ranges. Set the party lines near
// the paired outriggers. Window details, loft changes, paints, gardens,
// rear heights and the position of lamps and poles are estimates.
const red = 'brick:#9e5948'
const buff = 'gault:#b49d74'
const green = '#304d43'
const navy = '#2d4352'
const cream = 'painted:#e9e2d7'
const bayed = {
  garden: 'wall',
  divider: 'wall',
  paving: 'tiles',
  gardenWall: buff,
  wall: 'gault:#b5a17c',
  doorStyle: 'fan',
  heads: [2.53, 5.16],
  bay: { wide: 2.18, top: 'hip', paint: '#e9dfca' },
  rear: [
    [3.87, [5.14, 6.23, 'shed']],
    [14, 2.49],
  ],
  outrigger: false,
} satisfies HomeChange
const flush = {
  edge: 0,
  garden: 'paved',
  outrigger: false,
  wall: 'gault:#b7a67e',
  doorStyle: 'fan',
  rear: [
    [3.4, [4.92, 5.9, 'shed']],
    [10, 2.54],
  ],
} satisfies HomeChange

export default {
  // Asphalt behind the stone kerbs in the west, middle and east views
  // (April 2026). Keep both walks on the existing swept kerb lines.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=u6iAi8pmvKayBu3NwQ68ng&heading=250.68
  // https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=52.1864707%2C0.1415752&heading=259.58
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=O1rBMHyHGBlvQn8GTNHiKg&heading=73.85
  footway: 1.48,
  tarmac: true,
  posts: [
    [0, 1, 71, 'lamp'],
    [1, 1, 25.7, 'pole'],
    [2, 1, 23.1, 'lamp'],
    [2, 1, 55, 'pole'],
    [2, 1, 84, 'lamp'],
  ],
  homes: [
    // North side, from the west. Leave a clear approach beside the low
    // building which returns behind the first four cottages.
    {
      ...flush,
      type: 'redArchRow',
      eaves: 5.8,
      ridge: 7.9,
      depth: 8.34,
      homes: [
        [
          'w176978719',
          'LRRL',
          {
            each: {
              0: { paint: green },
              1: { paint: navy },
              2: { garden: 'wall' },
              3: { garden: 'wall', paint: '#712b32' },
            },
          },
        ],
      ],
    },
    {
      ...bayed,
      type: 'stoneBayRow',
      eaves: 6,
      ridge: 7.8,
      depth: 8.1,
      homes: [
        ['w176978716', 'R', { edge: 2, wall: red, paint: navy }],
        ['w176978722', 'L', { edge: 0, paint: '#435f54' }],
      ],
    },
    {
      ...flush,
      type: 'bandedRow',
      eaves: 5.9,
      ridge: 8.2,
      depth: 7.93,
      homes: [
        [
          'w172167216',
          'RLRL',
          {
            each: {
              0: { garden: 'wall', paint: green },
              1: { garden: 'rail' },
              2: { garden: 'wall', paint: '#633c2d' },
              3: { paint: navy },
            },
          },
        ],
      ],
    },
    {
      ...flush,
      type: 'lintelRow',
      eaves: 5.75,
      ridge: 8.16,
      depth: 7.1,
      wall: red,
      motif: true,
      homes: [
        ['w176978717', 'R', { paint: '#275263' }],
        ['w176978718', 'L', { paint: green }],
      ],
    },
    {
      ...flush,
      type: 'redArchRow',
      eaves: 5.5,
      ridge: 7.8,
      depth: 8.3,
      homes: [['w172167348', 'L', { paint: '#762d29' }]],
    },
    {
      ...flush,
      type: 'bandedRow',
      eaves: 5.8,
      ridge: 8.1,
      depth: 8.21,
      homes: [
        [
          'w172167219',
          'RLRL',
          {
            each: {
              1: { paint: navy, coat: cream },
              2: { paint: '#632f2b', loft: ['light'] },
              3: { paint: green },
            },
          },
        ],
      ],
    },
    {
      ...flush,
      type: 'redArchRow',
      eaves: 5.6,
      ridge: 7.9,
      depth: 7.96,
      homes: [['w172167255', 'RLR', { each: { 0: { paint: navy }, 2: { coat: 'painted:#d0cabb' } } }]],
    },
    {
      ...flush,
      type: 'plainRow',
      eaves: 5,
      ridge: 7.4,
      depth: 8.47,
      homes: [['w172167318', 'L', { paint: green }]],
    },
    {
      ...flush,
      type: 'redArchRow',
      eaves: 5.5,
      ridge: 7.7,
      depth: 8.06,
      band: red,
      homes: [
        [
          'w172167243',
          'RLRLRLRLR',
          {
            at: [4.42, 8.68, 12.93, 17.46, 22.03, 26.21, 30.48, 35.94],
            each: {
              0: { paint: '#4c6654' },
              1: { coat: cream },
              2: { paint: navy },
              3: { wall: red, lintel: 'render:#ece8df' },
              4: { loft: ['light'], paint: '#762d29' },
              6: { paint: '#395958' },
              7: { coat: 'painted:#d4dbd1' },
              8: { paint: navy },
            },
          },
        ],
      ],
    },

    // South faces, looking west along the count of the stored vertices.
    {
      ...bayed,
      type: 'stoneBayRow',
      edge: 16,
      eaves: 6.1,
      ridge: 8.2,
      depth: 7.91,
      homes: [
        [
          'w172167281',
          'RLRLRLR',
          {
            at: [4.18, 8.84, 12.98, 17.79, 22.5, 27.12],
            each: {
              0: { paint: green },
              1: { garden: 'rail' },
              2: { wall: red, paint: navy },
              3: { wall: red, loft: ['light'] },
              4: { garden: 'privet', paint: '#6f3f2b' },
              5: { paint: green },
              6: { garden: 'hedge' },
            },
          },
        ],
      ],
    },
    {
      ...bayed,
      type: 'redBayRow',
      edge: 16,
      eaves: 6.1,
      ridge: 8.1,
      depth: 8.55,
      homes: [
        [
          'w172167257',
          'RLRLRLR',
          {
            at: [4.35, 8.93, 13.51, 17.98, 22.12, 26.66],
            each: {
              0: { paint: navy },
              1: { garden: 'privet', paint: '#3b665d' },
              3: { paint: '#7c3633', loft: ['light'] },
              4: { garden: 'rail' },
              5: { wall: 'gault:#c2ab87', paint: navy },
              6: { paint: green },
            },
          },
        ],
      ],
    },
    {
      ...bayed,
      type: 'stoneBayRow',
      edge: 54,
      eaves: 5.8,
      ridge: 8.2,
      depth: 8.13,
      homes: [
        [
          'w172167325',
          'RLRLRLRLRLRLRLRLRLRL',
          {
            at: [
              5.38, 9.51, 13.56, 17.61, 22.29, 26.98, 31.48, 35.97, 40.53, 45.56, 50.63, 55.4, 60.1, 64.7,
              69.09, 73.13, 77.78, 82.26, 86.82,
            ],
            each: {
              0: { garden: 'privet', paint: '#4c584d' },
              1: { garden: 'rail', paint: navy },
              2: { loft: ['light'] },
              3: { paint: '#73383d' },
              4: { coat: cream, garden: 'hedge' },
              5: { paint: green, wall: red },
              6: { wall: red, bay: { top: 'parapet' } },
              7: { paint: '#424658', garden: 'rail' },
              8: { garden: 'privet', paint: '#752c24', loft: ['lights'] },
              9: { wall: 'gault:#bdaa85' },
              10: { paint: navy, garden: 'hedge' },
              11: { paint: green },
              12: { garden: 'privet', paint: '#3d4635' },
              13: { paint: '#784f38', bay: { top: 'parapet' } },
              14: { garden: 'rail' },
              15: { wall: red, paint: navy },
              16: { wall: red, loft: ['light'] },
              17: { paint: green },
              18: { garden: 'hedge', coat: 'painted:#e2e4de' },
              19: { paint: navy },
            },
          },
        ],
      ],
    },

    // The rear wings of the Blinco Grove terrace meet the short gardens
    // above. Leave the mapped passages clear at both ends. The row fronts
    // w3811741 on the next street, facing south.
    {
      ...bayed,
      type: 'redBayRow',
      road: 'w3811741',
      edge: 0,
      depth: 7.99,
      eaves: 6,
      ridge: 8.3,
      band: red,
      heads: [2.54, 5.29],
      homes: [
        [
          'w172167264',
          'LRLRLRLRLRLRLRLRLRLRLRL',
          {
            at: [
              4.47, 9.18, 13.44, 17.73, 22.53, 27.58, 32.02, 36.66, 41.63, 46.31, 50.47, 54.7, 59.23, 63.63,
              68.52, 73.74, 77.91, 81.99, 86.33, 90.73, 95.17, 100.21,
            ],
            each: {
              0: { paint: green, wall: red },
              1: { wall: red, garden: 'privet', crossing: 4.43 },
              2: { paint: '#7e3938' },
              3: { garden: 'rail' },
              4: { paint: navy, loft: ['light'] },
              5: { garden: 'hedge' },
              6: { paint: '#6d4034' },
              7: { paint: green, garden: 'privet' },
              8: { wall: 'gault:#bfad84' },
              9: { paint: '#444453', loft: ['light'] },
              10: { coat: cream },
              11: { paint: navy, garden: 'privet' },
              12: { paint: green },
              13: { wall: red },
              14: { wall: red, garden: 'rail' },
              15: { paint: '#6e3528', garden: 'hedge' },
              16: { garden: 'rail' },
              17: { paint: green, loft: ['lights'] },
              18: { paint: '#393738' },
              19: { coat: 'painted:#ece5d4' },
              20: { paint: navy, garden: 'privet' },
              21: { paint: '#803e35', garden: 'rail' },
              22: { garden: 'hedge', paint: green },
            },
          },
        ],
      ],
    },
    // Six sheds fit the narrow plots behind w172167325. From the east,
    // their centres line up 15, 24, 58, 62, 66 and 72 m along that row.
    // Face them back into those gardens. EA has no roof fits this small.
    // Felt pitches, timber and doors are estimates.
    {
      type: 'shed',
      edge: 2,
      eaves: 2.19,
      ridge: 2.55,
      ridges: 'across',
      cover: 'felt:#464748',
      wall: 'plank:#775d45',
      paint: '#654d39',
      homes: [
        ['w1436227487', 'C', { depth: 2.02, ridges: 'along', ridge: 2.46, wall: 'board:#676856' }],
        ['w1436227486', 'C', { ridges: 'along', wall: 'board:#84664d' }],
        ['w1436227485', 'C', { paint: '#324e42' }],
        [
          'w1436227484',
          'R',
          {
            eaves: 2.24,
            ridge: 2.79,
            ridges: 'along',
            lower: [[0.665, 1.26, 2, 1.81, 0.56]],
            wall: 'board:#6c6851',
          },
        ],
        ['w1436227488', 'C', { ridge: 2.48, paint: '#654831' }],
        ['w1436227489', 'C', { wall: 'board:#657263', paint: '#555340' }],
      ],
    },
  ],
  blocks: [
    // Narrow access to the low L-shaped rear range, then a double garage.
    [
      'w1436227807',
      'store',
      {
        front: 2,
        wall: 'gault:#a9936c',
        roof: 'gable',
        eaves: 3.2,
        ridge: 5.9,
        cover: 'slate:#5a5c61',
        walls: { 0: ['W'], 2: ['wDw'], 6: ['L'], 8: ['sw.ws'] },
        usual: ['.'],
        canopy: 'hood',
      },
    ],
    [
      'w1436227664',
      'store',
      {
        front: 0,
        wall: 'brick:#976757',
        garageDoor: '#625f58',
        walls: { 0: ['GG'] },
        eaves: 2.61,
        ridge: 2.61,
      },
    ],
    // Detached shed standing end-on to the grass path behind the long row.
    [
      'w1419250742',
      'store',
      {
        front: 1,
        roof: 'gable',
        eaves: 2.38,
        ridge: 3.19,
        ridges: 'across',
        wall: 'plank:#755b48',
        cover: 'felt',
        walls: { 1: ['L.'], 2: ['s.s'] },
      },
    ],
  ],
} satisfies StreetStudy
