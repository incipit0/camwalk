import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Howes Place. Greater Cambridge Planning's conservation area appraisal
// (February 2024), pp 9–16, records the group built in 1921 for the seed
// institute, and three later houses towards Huntingdon Road.
// https://www.greatercambridgeplanning.org/media/gbmartkj/howes-place-conservation-area-appraisal.pdf
// Pale brick, blue doors, small panes, tall stacks and hipped tiled roofs.
// EA eaves and ridges except the west H, matched to its opposite.
// Window counts, paint, paths and boundaries are estimates.
// The tree avenue, green, two early pairs with round windows and
// the former offices are in places/howesPlace.
const brick = 'gault:#d2c7ac'
const tile = 'plain:#755546'
const blue = '#2d4d63'
const white = '#f1efe8'
const cottages = {
  edge: 2,
  wall: brick,
  cover: tile,
  crest: '#805c4e',
  roof: 'hip',
  overhang: 0.33,
  stack: 'middle',
  stackWall: brick,
  stackHead: 'corbel',
  pots: 3,
  glazing: 'bars',
  panes: [3, 2],
  frame: white,
  trim: white,
  gutter: '#424240',
  porch: 'hood',
  hood: white,
  paint: blue,
  doorStyle: 'half',
  door: 1.1,
  garden: 'hedge',
  gardenWall: brick,
  paving: 'gravel',
  footway: 7.3,
  crossing: 4.2,
  tall: [1.55, 1.42],
  heads: [2.48, 5.25],
} satisfies HomeChange
const wings = {
  floors: 2,
  eaves: 6.2,
  ridge: 7.8,
  roof: 'hip',
  overhang: 0.33,
  wall: brick,
  cover: tile,
  door: blue,
  glazing: 'bars',
  trim: white,
  frame: white,
  gutter: '#424240',
  canopy: 'hood',
  head: 2.46,
  usual: ['ww'],
  sizes: { w: [1.09, 1.46, 2], n: [0.72, 1.1, 1] },
} satisfies BlockOptions

export default {
  homes: [
    {
      type: 'flatFront',
      ...cottages,
      eaves: 5.9,
      ridge: 7.4,
      drive: 'side',
      lower: [
        [0.14, 1.48, 2],
        [0.32, 1.28, 2],
        [0.68, 1.28, 2],
        [0.86, 1.48, 2],
      ],
      upperWindows: [
        [0.14, 1.35, 2],
        [0.32, 1.18, 2],
        [0.5, 0.84, 1],
        [0.68, 1.18, 2],
        [0.86, 1.35, 2],
      ],
      homes: [
        [
          'w166961545',
          'C',
          {
            lower: [
              [0.21, 2.04, 3],
              [0.79, 2.04, 3],
            ],
            upperWindows: [
              [0.21, 1.86, 3],
              [0.5, 0.89, 1],
              [0.79, 1.86, 3],
            ],
            paint: '#40534d',
          },
        ],
        ['w166961543', 'C', { paving: 'block' }],
        ['w166961551', 'C', { ridge: 7.5, paint: '#3f5147' }],
      ],
    },
  ],
  // Three roofs each. The Hs frame the approach to the green. Both
  // dwellings in each pair have a door facing the middle of the H.
  blocks: [
    [
      'w166961542',
      'gardenCourt',
      {
        ...wings,
        front: 10,
        bars: [
          { edge: 10, deep: 6.65 },
          { edge: 7, deep: 5.96, more: [1.95, 2.1], ridge: 7.66 },
          { edge: 4, deep: 6.69 },
        ],
        walls: {
          10: ['wwww'],
          9: ['ww'],
          7: ['nn', 'dd'],
          5: ['ww'],
          4: ['wwww'],
          1: ['wnw'],
          0: ['.'],
          2: ['.'],
        },
        // Meet the gravel shoulder on the inside of the bend.
        paths: [
          [
            [3.97, 10.88],
            [-0.53, 10.57],
          ],
          [
            [3.91, 7.93],
            [-0.55, 8],
          ],
        ],
        stacks: [
          [3.5, 3.1, 4],
          [3.7, 15, 4],
        ],
        fences: [['hedge', [1.2, -3.35], [11, -3.35], 0.82]],
      },
    ],
    [
      'w830373311',
      'gardenCourt',
      {
        ...wings,
        front: 4,
        bars: [
          { edge: 4, deep: 7.1 },
          { edge: 7, deep: 4.74, more: [2, 2], ridge: 7.48 },
          { edge: 10, deep: 7.58 },
        ],
        walls: { 4: ['wwww'], 5: ['ww'], 7: ['nn', 'dd'], 9: ['ww'], 10: ['wwww'], 1: ['ww'], 3: ['ww'] },
        // One path meets the side of the drive and one meets the end.
        mitrePaths: true,
        paths: [
          [
            [7.34, 8.09],
            [12.72, 7.95],
          ],
          [
            [7.36, 11.64],
            [10.65, 11.64],
            [13.63, 9.84],
            [13.63, 8.63],
          ],
        ],
        stacks: [
          [7.9, 3.3, 4],
          [7.7, 16.3, 4],
        ],
        fences: [['hedge', [0.35, -4.9], [10.4, -4.9], 0.82]],
      },
    ],
  ],
} satisfies StreetStudy
