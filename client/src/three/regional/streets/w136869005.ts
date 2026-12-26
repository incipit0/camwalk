import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Erasmus Close. The short east arm faces the two bungalows. Beyond
// them the upper flats open into the shared court off the other arm.
// Yellow brick, small balconies, a red door, dark joinery, hipped turn
// and paving after the details for no. 9 (undated, checked 26 Dec 2026):
// https://alto3-alto-media.s3.amazonaws.com/Hc9BvD_P1m36BO2-QHtP1xHU5mI/SqgNf124z7v6SQ83kYcFM5BNnPE/Brochure/%5B0%5D/yxM6z8wCQkKSsGri-db_dw.pdf
// EA regional 1 m estimates at 60b48e4c put the two narrow stair bays
// and the adjoining flats under a similar ridge. Link roofs, openings,
// exact colours, shared steps and the two unsampled plots are inferred.

const brick = 'gault:#ccb788'
const tiles = 'concrete:#52473f'
const iron = '#3a3735'
const red = '#92392c'
const court: BlockOptions = {
  wall: brick,
  floors: 2,
  eaves: 5.95,
  ridge: 7.8,
  roof: 'gable',
  cover: tiles,
  frame: iron,
  trim: iron,
  gutter: iron,
  overhang: 0.18,
  canopy: 'none',
  door: red,
  rail: '#363733',
  slab: '#bdb5a6',
  balcony: [1],
  sizes: { W: [2.05, 1.43, 3], w: [1.4, 1.37, 2] },
  usual: ['w'],
}

export default {
  tarmac: true,
  homes: [
    // The service spur behind the west pair leads past the short end.
    {
      type: 'lowBungalow',
      wall: brick,
      cover: tiles,
      frame: iron,
      trim: iron,
      gutter: iron,
      porch: 'hood',
      garden: 'beds',
      paving: 'flags',
      eaves: 3.55,
      ridge: 5.05,
      homes: [
        [
          'w136867984',
          'R',
          { road: 'w4076008', edge: 0, paint: red, garden: 'open', plot: 0.6, drive: 'none' },
        ],
        // A short run of flags from the side door to the pavement
        // where the road narrows between this house and the flats.
        [
          'w430114048',
          'L',
          { edge: 1, ridges: 'across', paint: '#526258', garden: 'open', plot: 1.1, drive: 'none' },
        ],
        [
          'w136867980',
          'R',
          {
            road: 'w4076008',
            edge: 2,
            eaves: 3.7,
            ridge: 5.3,
            roof: 'hip',
            paint: '#384862',
            // The last metre from the step to the north arm.
            garden: 'open',
            plot: 0.86,
            drive: 'none',
          },
        ],
      ],
    },
  ],
  // Join the paths in the grass court, with one outlet beside the west
  // stair and a separate connection to the service spur at the elbow.
  blocks: [
    // West to east over the top of the court. Windows open to the court
    // and gardens. Leave the very close gables and the stair returns blank.
    [
      'w136867985',
      'councilFlats',
      {
        ...court,
        mitrePaths: true,
        paths: [
          [
            [4.18, 0],
            [2.98, -5.75],
            [0.05, -5.99],
          ],
        ],
        front: 0,
        roof: 'hip',
        eaves: 5.95,
        ridge: 7.9,
        walls: { 0: ['wB', 'Fd'], 1: ['Ww', 'Wn'], 2: ['.'], 3: ['WwW'], 4: ['wnW'], 5: ['.s.', 'wns'] },
      },
    ],
    [
      'w136867983',
      'councilFlats',
      {
        ...court,
        mitrePaths: true,
        paths: [
          [
            [1.62, 0],
            [1.62, -2.69],
            [-0.52, -6.24],
            [1.78, -10.38],
          ],
        ],
        front: 3,
        roof: 'gable',
        ridges: 'across',
        overhang: 0.06,
        walls: { 3: ['g', 'D'], 1: ['s'] },
        usual: ['.'],
      },
    ],
    [
      'w136867982',
      'councilFlats',
      {
        ...court,
        paths: [
          [
            [3.91, 0],
            [4.05, -8.24],
          ],
        ],
        front: 3,
        ridges: 'along',
        walls: { 3: ['WBn', 'Fdn'], 1: ['WnW'] },
        usual: ['.'],
      },
    ],
    // Inner return of the elbow at the back of the turning head.
    [
      'w136867981',
      'councilFlats',
      {
        ...court,
        mitrePaths: true,
        paths: [
          [
            [1.3, 0],
            [1.3, -1.35],
            [5.71, -3.63],
            [9.09, -8.81],
            [8.02, -14.89],
            [7.22, -20.2],
          ],
        ],
        front: 0,
        roof: 'hip',
        walls: { 0: ['Bn', 'dn'], 2: ['WwW'], 3: ['nWw'], 5: ['wn', 'Fn'] },
        usual: ['.'],
      },
    ],
    [
      'w136867988',
      'councilFlats',
      {
        ...court,
        mitrePaths: true,
        paths: [
          [
            [4.16, 0],
            [4.16, -3],
            [8.04, -5.25],
            [7.91, -8.03],
            [3.8, -8.32],
          ],
        ],
        front: 2,
        ridges: 'along',
        walls: { 2: ['wBw', 'Fdn'], 0: ['wnW'] },
        usual: ['.'],
      },
    ],
    [
      'w136867987',
      'councilFlats',
      {
        ...court,
        mitrePaths: true,
        paths: [
          [
            [1.38, 0],
            [1.41, -6.81],
            [3.07, -8.88],
            [-0.22, -11.61],
          ],
        ],
        front: 2,
        ridges: 'across',
        overhang: 0.06,
        walls: { 2: ['g', 'D'], 0: ['s'] },
        usual: ['.'],
      },
    ],
    // South end folds back towards the bungalow. Keep both short
    // faces on the open angle rather than across the narrow join.
    [
      'w136867986',
      'councilFlats',
      {
        ...court,
        paths: [
          [
            [4.41, 0],
            [4.4, -2.2],
          ],
        ],
        front: 5,
        eaves: 5.8,
        ridge: 7.8,
        roof: 'hip',
        walls: { 0: ['wWw'], 1: ['Wnw'], 2: ['.'], 3: ['wn', 'Wn'], 4: ['sn'], 5: ['WBw', 'Fdn'] },
      },
    ],
  ],
} satisfies StreetStudy
