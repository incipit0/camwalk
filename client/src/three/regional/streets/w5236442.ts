import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Trinity Hall, Wychfield. Private residential buildings around the north
// court. The later pair turn through a right angle. Red walls, cast-stone
// plinths and uprights, and two levels of gables follow Buildings of England,
// Cambridgeshire, p. 344, reproduced at Appendix G of the 2022 evidence:
// https://www.scambs.gov.uk/media/22314/133-heritage-lpa-proof-of-evidence.pdf
// Compare the Fleming House photograph, 19 April 2005, which identifies
// Walter Christie House as its twin.
// https://www.cambridge2000.com/cambridge2000/html/2005/P41917314.html
// OSM supplies steps, entrances to the court and the plan of the two earlier
// ranges by Huntingdon Road. EA roof ranges where available. Window counts,
// frame colours, Dean House heights and the roofs over recesses are estimates.
// Boulton House and the two cycle sheds are in the wychfieldNorth place.
const twins: BlockOptions = {
  wall: 'brick:#9e5846',
  panel: 'render:#d8c9ac',
  eaves: 8,
  roof: 'gable',
  cover: 'slate:#5c5d61',
  piers: 0.13,
  trim: '#d2c5a8',
  frame: '#e4dcce',
  gutter: '#594942',
  door: '#3c4d4a',
  canopy: 'slab',
  slab: '#d0c09d',
  bands: [
    [0.43, 0.45, 'render:#cfbea2'],
    [2.62, 0.14, 'render:#d4c8b2'],
    [5.28, 0.14, 'render:#d4c8b2'],
  ],
  sizes: { w: [1.25, 1.54, 2], W: [2.05, 1.55, 3], n: [0.65, 1.5, 1] },
  usual: ['wnw'],
}
export default {
  blocks: [
    [
      'w4938368',
      'courtFlats',
      {
        ...twins,
        mitrePaths: true,
        front: 11,
        ridge: 10.3,
        walls: {
          11: ['wWwn', 'wWwn'],
          1: ['g', 'D'],
          3: ['nwWw'],
          4: ['wnw'],
          6: ['ww'],
          7: ['wWwwWw'],
          8: ['ww'],
          10: ['wnw'],
        },
        bars: [
          { at: [-0.14, 24.8, -0.08, 10.65], ridges: 'along', ridge: 10.3 },
          { at: [3.5, 21.35, 5.4, 15.65], ridges: 'along', eaves: 7.8, ridge: 9.8 },
        ],
      },
    ],
    [
      'w4938370',
      'courtFlats',
      {
        ...twins,
        front: 6,
        ridge: 10.8,
        // The court door is on return 19. Meet the north-south arm of w4938001.
        paths: [
          [
            [10.79, 15.55],
            [10.79, 18.79],
          ],
        ],
        walls: {
          6: ['wwWwwWww'],
          3: ['nWn'],
          9: ['nWn'],
          12: ['wn'],
          14: ['Www'],
          17: ['s'],
          19: ['wwW', 'DwW'],
          0: ['nw'],
        },
        bars: [
          { at: [-1.1, 25.55, -0.05, 10.35], ridges: 'along', ridge: 10.8 },
          { at: [-0.1, 24.6, 5.85, 15.35], ridges: 'along', eaves: 7.85, ridge: 10.05 },
        ],
      },
    ],

    // Dean House. A projecting centre stair faces the path and cycle shelter.
    [
      'w4939535',
      'councilFlats',
      {
        front: 8,
        floors: 3,
        eaves: 8.1,
        ridge: 10.15,
        wall: 'gault:#b19270',
        cover: 'concrete:#685349',
        gutter: '#484341',
        frame: '#d7d5ca',
        panel: 'board:#54483e',
        canopy: 'slab',
        walls: {
          8: ['wwwwnsnwwwww'],
          7: ['sw'],
          6: ['wwww'],
          4: ['wgW', 'wDW'],
          3: ['sn'],
          2: ['wwww'],
          11: ['ww'],
        },
        bars: [
          { at: [-0.1, 35.3, -0.05, 6.83], roof: 'gable' },
          { at: [13, 20.6, 4.1, 13.45], roof: 'hip', ridge: 9.4 },
        ],
      },
    ],
    // The low L at the Huntingdon Road entrance.
    [
      'w103374553',
      'councilFlats',
      {
        mitrePaths: true,
        front: 3,
        floors: 2,
        eaves: 5.5,
        ridge: 7.4,
        wall: 'brick:#995e49',
        cover: 'plain:#765041',
        trim: '#e3d8c3',
        gutter: '#403c39',
        frame: '#eae5d8',
        glazing: 'bars',
        canopy: 'none',
        walls: { 3: ['nwwwwn'], 1: ['wWw', 'wDw'], 5: ['ww'], 2: ['sn'] },
        bars: [
          { at: [-0.06, 14.95, -0.08, 3.15], ridge: 6.7 },
          { at: [-0.06, 9, -0.08, 6.2], ridge: 7.4 },
        ],
      },
    ],
  ],
} satisfies StreetStudy
