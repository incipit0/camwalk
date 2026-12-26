import { cream, doors, stone } from '../canterburyParts'
import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Westfield Road and Lane, and the way into the development behind the long
// Huntingdon Road frontage. The 2009 assessment places the way in on St
// Christopher's Avenue. The Castle appraisal (June 2012, p. 28) describes
// the later cream brick mews with round heads and slate along the south lane.
// https://files.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-180/HUNTINGDON%20SAS.pdf
// https://www.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CASTLE%20CAA.pdf
// The pitched runs, setbacks and rear yard steps follow EA heights and OSM.
// Entrances, garage count, wall and window colours and planting are estimates.
const lane = 'w108508527'
const court: BlockOptions = {
  eaves: 8.55,
  ridge: 11.2,
  wall: 'gault:#b4946c',
  cover: 'concrete:#695449',
  bands: [
    [2.85, 0.12, 'brick:#975f49'],
    [5.65, 0.12, 'brick:#975f49'],
  ],
  canopy: 'hood',
  trim: '#e0ddd3',
  gutter: '#383531',
  frame: '#ebe8dd',
  sizes: { W: [1.94, 1.32, 3], w: [1.06, 1.32, 2] },
  usual: ['sWw'],
  door: '#365256',
}
export default {
  tarmac: true,
  blocks: [
    // Westfield Road return. Both long blocks open onto the internal avenue.
    [
      'w158286828',
      'courtFlats',
      {
        ...court,
        eaves: 8,
        front: 1,
        walls: { 0: ['wsW'], 1: ['wwWwgWwwW', 'wwWwDWwwW'], 2: ['.s.'], 3: ['WwWwWwWwW'] },
        gablets: [
          [3, 0.165, 4.8, 2.45],
          [3, 0.835, 4.8, 2.45],
        ],
      },
    ],
    [
      'w161613459',
      'courtFlats',
      {
        ...court,
        eaves: 8.7,
        front: 1,
        walls: { 0: ['wWw'], 1: ['WwwWgwwWw', 'WwwWDwwWw'], 2: ['wsw'], 3: ['wWwWwWwWw'] },
        gablets: [
          [3, 0.28, 4.7, 2.25],
          [3, 0.725, 4.7, 2.25],
        ],
      },
    ],
  ],
  homes: [
    // The last garage and its two upper rows stand back at the bend.
    {
      type: 'garageTown',
      edge: [5, 1],
      eaves: 8.5,
      ridge: 11.1,
      wall: 'gault:#b3956c',
      cover: 'concrete:#64524a',
      band: 'brick:#994f3e',
      bandAt: [2.8, 5.67],
      paving: 'block',
      garden: 'open',
      heads: [2.2, 5.05],
      trim: '#e4e3dc',
      gutter: '#3e3934',
      homes: [
        [
          'w161764280',
          'LRLRL',
          {
            at: [8.25, 14.3, 20.3, 26.3],
            each: {
              0: { paint: doors[3], garden: 'beds', side: [8.5, 9.65, 'hip'] },
              1: { paint: doors[1], crossing: 4.21 },
              2: { paint: doors[4] },
              3: { paint: doors[3] },
              4: { paint: doors[0], garden: 'beds' },
            },
          },
        ],
      ],
    },

    // Westfield Lane. Keep this wall flush to the pavement.
    {
      type: 'roundDoorRow',
      road: lane,
      wall: 'gault:#d3c09a',
      lintel: stone,
      eaves: 6.35,
      ridge: 8.45,
      heads: [2.55, 5.46],
      stack: 'none',
      arch: 'flat',
      lower: [[0.68, 1.35, 2]],
      upperWindows: [
        [0.22, 0.88, 1],
        [0.7, 1.12, 1],
      ],
      panes: [2, 1],
      outrigger: false,
      garden: 'paved',
      frame: '#6d7a6b',
      homes: [
        [
          'w161764273',
          'L',
          {
            edge: 2,
            road: 'w4076103',
            eaves: 7.4,
            ridge: 8.7,
            heads: [2.85, 6.05],
            paint: doors[1],
            garden: 'beds',
            lower: [[0.66, 2.15]],
          },
        ],
        [
          'w161764274',
          'LRL',
          {
            edge: [7, 8],
            depth: 5.5,
            rear: [4.8, 5.75, 'gable'],
            at: [5.5, 10.8],
            each: {
              0: { paint: doors[3] },
              1: { paint: doors[1], loft: ['light'] },
              2: { paint: doors[2] },
            },
          },
        ],
        [
          'w169212641',
          'L',
          {
            edge: 1,
            eaves: 6.15,
            ridge: 8.4,
            depth: 8.05,
            paint: doors[3],
            rear: [3.05, 3.75, 'lean'],
            lower: [[0.6, 1.85, 2]],
            coat: cream,
          },
        ],
        [
          'w169212640',
          'RL',
          {
            edge: [1, 2],
            eaves: 7,
            ridge: 8.5,
            heads: [2.72, 5.75],
            each: { 0: { paint: doors[1] }, 1: { paint: doors[0], loft: ['light'] } },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
