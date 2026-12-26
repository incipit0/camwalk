import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// New Court, the staggered yellow brick houses and blocks on the north side
// of Church Street. May 2022 Chesterton appraisal, §4.4.28.
// https://www.greatercambridgeplanning.org/media/5zpfllyt/chesterton-ferry-lane-conservation-area-appraisal-final-may-2022.pdf
// Two storeys under the shallow roofs in the EA 2022 composite. Window
// groups, entrance positions, coverings and the foot links are estimates.
const yellow = 'gault:#d5b470'
const court = {
  floors: 2,
  wall: yellow,
  cover: 'concrete:#635748',
  gutter: '#61574a',
  trim: '#ebe3cf',
  frame: '#f0eee4',
  door: '#486263',
  pitch: 3.2,
  glazing: 'top',
  canopy: 'slab',
} satisfies BlockOptions
export default {
  homes: [
    {
      type: 'infill',
      wall: yellow,
      cover: 'concrete:#635748',
      edge: 0,
      road: 'w4008086',
      eaves: 5.7,
      ridge: 7.4,
      porch: 'hood',
      // A single strip meets the oblique Church Street pavement. The
      // near and far corners of the back edge are 8.41 and 9.16 m out.
      garden: 'open',
      plot: 8.95,
      paving: 'flags',
      drive: 'none',
      homes: [['w131311045', 'L', { paint: '#405456' }]],
    },
  ],
  blocks: [
    [
      'w131311016',
      'councilFlats',
      { ...court, front: 1, eaves: 6, ridge: 7.2, walls: { 1: ['WsW', 'WDW'], 0: ['ws'], 3: ['WwW'] } },
    ],
    [
      'w131311019',
      'councilFlats',
      {
        ...court,
        front: 1,
        eaves: 6.4,
        ridge: 7.3,
        paths: [
          [
            [8.08, 0],
            [10.85, -4.06],
          ],
        ],
        walls: { 1: ['WwswW', 'WwDwW'], 3: ['WwWwW'], 0: ['wsw'] },
      },
    ],
    [
      'w131311042',
      'councilFlats',
      {
        ...court,
        front: 5,
        eaves: 6.3,
        ridge: 7.2,
        walls: { 1: ['WwW'], 2: ['Ws'], 3: ['WwWWwW'], 5: ['WgW', 'WDW'] },
      },
    ],
    [
      'w131311052',
      'councilFlats',
      {
        ...court,
        front: 2,
        eaves: 6,
        ridge: 7.3,
        // Turn across the head of New Court and meet the side of the
        // shorter path at w131311019 above the public footway.
        mitrePaths: true,
        paths: [
          [
            [5.37, 0],
            [11.592, -18.108],
            [15.337, -23.785],
          ],
        ],
        walls: { 2: ['WsWwW', 'WDWwW'], 0: ['WwWWwW'], 3: ['sW'] },
      },
    ],
  ],
} satisfies StreetStudy
