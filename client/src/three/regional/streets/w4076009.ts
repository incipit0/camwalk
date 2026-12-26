import type { StreetStudy } from '../streetStudies'
import type { BlockOptions } from '../homeBlocks'

// Francis Darwin Court, including the return to Akeman Street on Darwin Drive.
// OSM steps, entrances inferred from the paths. Heights are from the EA 2022
// regional composite. The long outlines in the court are mapped as terraces but
// the CB4 3HA records describe flats from around 1990. Brick, gabled bays,
// exact openings, garden treatments and the number of doors are estimates.
// https://www.streetlist.co.uk/cb/cb4/cb4-3/francis-darwin-court
// https://www.bricksandlogic.co.uk/place/street/francis-darwin-court-cambridge-cb4
// The older rows continue the neighbouring interwar council housing.
// https://capturingcambridge.org/wp-content/uploads/2021/06/1315CCR100AMC217AnneCooper7.pdf#page=12
const court = {
  floors: 2,
  wall: 'gault:#c8b38f',
  cover: 'concrete:#614d43',
  frame: '#ece7da',
  door: '#4f4740',
  bands: [[2.88, 0.15, 'brick:#954f40']],
  canopy: 'hood',
  pitch: 3.18,
  usual: ['Ww'],
  trim: '#edeade',
} satisfies BlockOptions
export default {
  blocks: [
    // South-facing range, read round the four steps from west to east.
    [
      'w122106966',
      'courtFlats',
      {
        ...court,
        front: 1,
        // The eastern pair open beside the elbow of the service road.
        mitrePaths: true,
        paths: [
          [
            [1.36, -0.02],
            [1.36, -4.8],
          ],
          [
            [16.82, 0.31],
            [16.82, -4.92],
          ],
          [
            [26.65, 0.58],
            [26.65, -4.61],
          ],
          [
            [41.9, 0.82],
            [41.9, -0.96],
            [39.81, -2.99],
            [39.85, -4.24],
          ],
        ],
        eaves: 6,
        ridge: 7.5,
        bars: [{ edge: 17, deep: 10.8, more: [0.25, 0.25] }],
        gablets: [
          [1, 0.5, 5.25, 1.1],
          [5, 0.5, 5.35, 1.1],
          [9, 0.5, 5.2, 1.1],
          [13, 0.5, 5, 1.1],
        ],
        walls: {
          19: ['w'],
          1: ['ww', 'Dw'],
          3: ['WnW'],
          5: ['ww', 'wD'],
          7: ['WnW'],
          9: ['ww', 'Dw'],
          11: ['WnW'],
          13: ['ww', 'wD'],
          15: ['w'],
          16: ['s.'],
          18: ['.s'],
        },
      },
    ],
    // West side with the end stair standing forward beside the footpath.
    [
      'w122106995',
      'courtFlats',
      {
        ...court,
        front: 6,
        eaves: 5.8,
        ridge: 7.4,
        bars: [{ edge: 16, deep: 10.9, more: [0.2, 0.2] }],
        gablets: [
          [2, 0.5, 4.65, 1],
          [6, 0.5, 5, 1],
          [10, 0.5, 5, 1],
          [14, 0.5, 5.9, 1.25],
        ],
        walls: {
          0: ['W'],
          2: ['ww', 'wD'],
          4: ['WnW'],
          6: ['ww', 'Dw'],
          8: ['WnW'],
          10: ['ww', 'wD'],
          12: ['WnW', 'WDW'],
          14: ['ww'],
          15: ['sns'],
          17: ['s.'],
        },
      },
    ],
    // The oblique third side folds at the end of the footway.
    [
      'w122106991',
      'courtFlats',
      {
        ...court,
        front: 4,
        eaves: 5.8,
        ridge: 7.4,
        roof: 'hip',
        bars: [
          { edge: 0, deep: 10.2, more: [5.4, 0.6] },
          { edge: 11, deep: 10.8, more: [0.3, 4.4] },
        ],
        gablets: [[7, 0.5, 5, 1.1]],
        walls: {
          0: ['wWwwWwwWwwW'],
          1: ['.s'],
          2: ['wWw', 'wDw'],
          3: ['.'],
          4: ['WwWwWwWwW', 'WDWwWwWDW'],
          5: ['Ww'],
          7: ['ww', 'wD'],
          9: ['W'],
          10: ['.n'],
          11: ['WwwWwwW'],
        },
      },
    ],
  ],
  homes: [
    // Darwin Drive. The gap to the walk narrows along the first row
    // and widens at the bend opposite.
    {
      type: 'councilPlain',
      crossing: 4.33,
      road: 'w4076007',
      edge: 0,
      eaves: 5.8,
      ridge: 7.5,
      depth: 7.75,
      wall: 'gault:#b9a985',
      cover: 'plain:#58493f',
      garden: 'hedge',
      porch: 'hood',
      homes: [
        [
          'w136865456',
          'RLRLRL',
          {
            each: {
              0: { paint: '#58453f', garden: 'picket' },
              1: { wall: 'render:#e2dfd3', garden: 'beds' },
              2: { paint: '#324f4b', garden: 'fence' },
              3: { garden: 'privet', paint: '#763a2f' },
              4: { crossing: 4.4, garden: 'wall', drive: 'front', paving: 'flags' },
              5: { crossing: 4.44, wall: 'painted:#d6d1be', paint: '#515d60' },
            },
          },
        ],
        [
          'w136865458',
          'RLRLRL',
          {
            edge: 2,
            ridge: 7.7,
            depth: 7.6,
            each: {
              0: { wall: 'render:#eee9d9', drive: 'front', garden: 'wall' },
              1: { garden: 'picket', paint: '#30445b' },
              2: { crossing: 4.18, garden: 'fence', paving: 'flags' },
              3: { crossing: 4.18, paint: '#763a35', porch: 'hood' },
              4: { wall: 'painted:#ddd6c0', garden: 'open', drive: 'front' },
              5: { garden: 'hedge', paint: '#3e4739' },
            },
          },
        ],
      ],
    },
    // At the turn the entire long sides face the junction.
    {
      type: 'councilPlain',
      road: 'w4076007',
      edge: 3,
      eaves: 5.95,
      ridge: 7.75,
      depth: 7.55,
      wall: 'gault:#bdac89',
      cover: 'plain:#58493f',
      porch: 'hood',
      garden: 'hedge',
      drive: 'none',
      homes: [
        [
          'w136861157',
          'LR',
          { each: { 0: { paint: '#393c44' }, 1: { crossing: 4.33, paint: '#68443e', garden: 'picket' } } },
        ],
        [
          'w136861156',
          'LR',
          {
            edge: 0,
            road: 'w4076006',
            depth: 7.1,
            each: { 0: { paint: '#355b51', garden: 'fence' }, 1: { crossing: 4.23, paint: '#ece8dc' } },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
