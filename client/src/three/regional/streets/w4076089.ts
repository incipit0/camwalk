import { cream, doors, red, white, yellow } from '../canterburyParts'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Halifax Road from Huntingdon Road to its elbow by the recreation ground.
// Compare the 2012 Castle and Victoria Road appraisal, pp. 27–28, for the
// transition from villas with basements and dormers to red bays and rectangular
// fanlights against gault. The two flanks of this junction are particularly
// clear in the council's 2009 Huntingdon Road study, pp. 16–17 (Nos. 100–116).
// https://www.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CASTLE%20CAA.pdf
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20090430/Agenda/Item%208%20-%20PRO-ACTIVE%20CONSERVATION_1.pdf
// OSM outlines and EA regional height ranges. Estimate the roof behind the
// trees, bay and door positions, exact terrace divisions, paint and gardens.
// Some spot heights and garage widths include the rear ranges.

const raised: HomeChange = {
  garden: 'rail',
  gardenWall: 'gault:#a99a78',
  paving: 'tiles',
  piers: 'cap',
  raise: 0.5,
  cellar: [[0.7, 0.94]],
  panes: [2, 1],
  heads: [2.95, 5.54],
  bay: { wide: 2.46, lights: 2, top: 'parapet' },
  stackHead: 'corbel',
  wall: 'gault:#b5a384',
  outrigger: false,
  rear: [5.05, 6.25, 'gable'],
}
const paired: HomeChange = {
  depth: 8.6,
  eaves: 5.9,
  ridge: 8.5,
  edge: 6,
  wall: yellow,
  gardenWall: 'gault:#ab996b',
  paving: 'tiles',
  doorStyle: 'long',
  rear: [
    [3.8, [5.05, 5.9, 'gable']],
    [6.5, [2.4, 3.15, 'lean']],
  ],
  piers: 'cap',
  bay: { wide: 2.4, lights: 2, roundels: true },
  outrigger: false,
}

export default {
  tarmac: true,
  // OSM records lighting. Approximate positions at breaks in the frontages.
  posts: [
    [0, -1, 58, 'lamp'],
    [0, -1, 91.7, 'lamp'],
    [0, -1, 130.5, 'lamp'],
    [0, -1, 165.1, 'lamp'],
  ],
  homes: [
    // North-west side. The first long roof has a much deeper last wing.
    // The estimated taper from Huntingdon Road ends at 82 m. Carry the
    // first two pairs of door paths across the narrowing verge.
    {
      type: 'stoneBayRow',
      depth: 8.2,
      eaves: 5.9,
      ridge: 8.6,
      wall: yellow,
      gardenWall: yellow,
      paving: 'tiles',
      bay: { wide: 2.23, lights: 2 },
      outrigger: false,
      rear: [
        [3.95, [5.15, 6.25, 'gable']],
        [7.8, 2.5],
      ],
      homes: [
        [
          'w161762732',
          'RLRLRL',
          {
            edge: 2,
            each: {
              0: { paint: doors[0], loft: ['lights'], garden: 'privet', crossing: 5.7 },
              1: { paint: doors[3], coat: cream, stack: 'door', crossing: 5.76 },
              2: { paint: doors[1], garden: 'rail', loft: ['box'], crossing: 6 },
              3: { paint: doors[5], garden: 'wall', crossing: 6.06 },
              4: { paint: doors[2], garden: 'beds' },
              5: {
                paint: doors[0],
                loft: ['light'],
                rear: [
                  [4, [5.15, 6.25, 'gable']],
                  [8, [2.5, 3.2, 'lean']],
                ],
              },
            },
          },
        ],
        [
          'w161762740',
          'R',
          {
            edge: 0,
            eaves: 6.1,
            ridge: 8.4,
            depth: 8.7,
            paint: doors[3],
            bay: { wide: 2.85, at: 0.71 },
            garden: 'privet',
            upperWindows: [
              [0.16, 0.92, 1],
              [0.37, 0.9, 1],
              [0.71, 1.42, 2],
            ],
          },
        ],
        [
          'w161762794',
          'RL',
          {
            edge: 0,
            depth: 7.85,
            eaves: 6,
            ridge: 7.8,
            rear: [3.1, 3.6, 'lean'],
            each: { 0: { paint: doors[2] }, 1: { paint: doors[1], garden: 'rail' } },
          },
        ],
      ],
    },
    {
      type: 'redBayRow',
      wall: 'gault:#a99d84',
      arch: 'flat',
      doorStyle: 'long',
      gardenWall: yellow,
      paving: 'tiles',
      outrigger: false,
      rear: [
        [3.6, [5, 5.95, 'gable']],
        [4.2, [2.5, 3.05, 'lean']],
      ],
      homes: [
        [
          'w161763157',
          'LRLR',
          {
            edge: 0,
            depth: 8,
            eaves: 5.9,
            ridge: 8,
            each: {
              0: { paint: doors[3], garden: 'privet' },
              1: { paint: doors[4] },
              2: { paint: doors[0], loft: ['light'] },
              3: { paint: doors[2], coat: white },
            },
          },
        ],
        [
          'w161763310',
          'RLRL',
          {
            edge: 2,
            depth: 8.5,
            eaves: 6.1,
            ridge: 8.7,
            each: {
              0: { paint: doors[1] },
              1: { paint: doors[4], garden: 'rail' },
              2: { paint: doors[2], loft: ['box'] },
              3: { paint: doors[3], garden: 'privet' },
            },
          },
        ],
        [
          'w161763484',
          'RLRL',
          {
            edge: 2,
            depth: 8.5,
            eaves: 6.5,
            ridge: 8.9,
            heads: [2.72, 5.65],
            bay: { wide: 2.35 },
            bandAt: [3.2],
            each: {
              0: { paint: doors[4], garden: 'privet' },
              1: { paint: doors[2], loft: ['light'] },
              2: { paint: doors[1], plaque: [0.44, 4.45, 0.64, 0.25] },
              3: { paint: doors[0] },
            },
          },
        ],
        [
          'w161763707',
          'RLRL',
          {
            edge: 0,
            depth: 8.1,
            eaves: 6.1,
            ridge: 8,
            each: {
              // Carry the tiled paths to the inside of the Halifax Road bend.
              0: { paint: doors[1], crossing: 6.21 },
              1: { paint: doors[3], coat: cream, crossing: 6.21 },
              2: { paint: doors[2], garden: 'rail', crossing: 5.77 },
              3: { paint: doors[5], loft: ['light'], crossing: 5.65 },
            },
          },
        ],
        // The end pair faces the long run, presenting its flank to the return.
        [
          'w161764283',
          'RL',
          {
            edge: 2,
            depth: 7.6,
            eaves: 6.2,
            ridge: 8.8,
            bay: { wide: 2.4, lights: 2 },
            each: {
              0: { paint: doors[2], garden: 'privet', crossing: 5.1 },
              1: {
                paint: doors[3],
                garden: 'open',
                plot: 2.87,
                crossing: 4.97,
                loft: ['light'],
                bay: false,
                lower: [[0.69, 1.65, 2]],
              },
            },
          },
        ],
      ],
    },

    // South-east side, back towards Huntingdon Road. The six fronts of
    // Sydenham Terrace correspond to three conjoined pairs of rear wings.
    {
      type: 'redBayRow',
      edge: 14,
      eaves: 5.8,
      ridge: 8.2,
      depth: 8.3,
      wall: 'gault:#b4a580',
      gardenWall: red,
      paving: 'tiles',
      doorStyle: 'long',
      arch: 'flat',
      stack: 'door',
      rear: [4.8, 5.8, 'gable'],
      outrigger: false,
      bay: { wide: 2.25, out: 0.68 },
      homes: [
        [
          'w161765509',
          'RLRLRL',
          {
            each: {
              // The two open plots have different walks to the splayed footway.
              0: { paint: doors[3], garden: 'open', plot: 2.35, crossing: 0.96 },
              1: { paint: doors[4], loft: ['light'], garden: 'open', plot: 2.35, crossing: 2.38 },
              2: { paint: doors[2], garden: 'privet' },
              3: { paint: doors[0] },
              4: { paint: doors[5], loft: ['box'] },
              5: { paint: doors[1], garden: 'rail' },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...paired,
      homes: [
        [
          'w161764265',
          'RL',
          {
            depth: 8.1,
            eaves: 5.7,
            ridge: 8.4,
            each: {
              0: { paint: doors[2], garden: 'wall' },
              1: { paint: doors[3], loft: ['box'] },
            },
          },
        ],
        [
          'w161764284',
          'RL',
          {
            depth: 8.8,
            eaves: 5.7,
            each: {
              0: { paint: doors[1], coat: cream, loft: ['lights'] },
              1: { paint: doors[5], garden: 'privet' },
            },
          },
        ],
        [
          'w161764282',
          'RL',
          {
            depth: 8.55,
            eaves: 6.1,
            each: {
              0: { paint: doors[2], garden: 'rail', loft: ['light'] },
              1: { paint: doors[0], garden: 'hedge' },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...raised,
      eaves: 6.15,
      ridge: 10.2,
      depth: 8.65,
      dormers: [{ at: 0.62, wide: 1.46, lights: 2, roof: 'gable', wall: 'board:#e4dfd4' }],
      homes: [
        [
          'w161764287',
          'RLRL',
          {
            edge: 10,
            each: {
              0: { paint: doors[2], garden: 'privet' },
              1: { paint: doors[0] },
              2: { paint: doors[3], dormers: [], loft: ['lights'] },
              3: { paint: doors[1] },
            },
          },
        ],
      ],
    },
    {
      type: 'lintelRow',
      wall: yellow,
      outrigger: false,
      homes: [
        [
          'w161764277',
          'R',
          {
            edge: 2,
            depth: 7.55,
            eaves: 5.1,
            ridge: 7.9,
            heads: [2.3, 4.64],
            rear: [
              [3.25, [4.4, 5.1, 'gable']],
              [4, [2.4, 2.95, 'lean']],
            ],
            paint: doors[2],
            lower: [[0.65, 1.75, 2]],
            garden: 'privet',
            gardenWall: yellow,
          },
        ],
      ],
    },
    {
      type: 'tallTownRow',
      ...raised,
      edge: 4,
      eaves: 8.55,
      ridge: 10.5,
      depth: 9.45,
      lower: [],
      homes: [
        [
          'w161764269',
          'RL',
          {
            crossing: 6.09,
            each: {
              0: { paint: doors[1], garden: 'wall' },
              1: { paint: doors[0], loft: ['light'] },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 2,
      eaves: 5.9,
      ridge: 8,
      wall: 'gault:#bdac87',
      garden: 'privet',
      bay: { twin: true, wide: 2.65, at: 0.79, lights: 2 },
      stack: 'both',
      paving: 'tiles',
      outrigger: false,
      upperWindows: [
        [0.21, 1.42, 2],
        [0.5, 0.94, 1],
        [0.79, 1.42, 2],
      ],
      homes: [['w161764271', 'C', { paint: doors[3], crossing: 5.81 }]],
    },
  ],

  blocks: [
    // Long narrow infill, with windows down both sides of the rear wing.
    [
      'w372029038',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.8,
        ridge: 7.4,
        wall: 'gault:#b9a980',
        cover: 'slate:#626669',
        gutter: '#373937',
        walls: { 2: ['wnW', 'wDW'], 1: ['wswwsww'], 3: ['wwswwsw'], 0: ['wW'] },
        canopy: 'hood',
        door: '#39525a',
        paths: [
          [
            [4.15, 0],
            [4.15, -6.6],
          ],
        ],
      },
    ],
    [
      'w161764279',
      'store',
      {
        front: 2,
        eaves: 2.5,
        ridge: 3.6,
        roof: 'gable',
        cover: 'slate:#75757a',
        wall: 'gault:#a99978',
        garageDoor: '#455157',
        walls: { 2: ['GGGG'], 1: ['.s.'] },
      },
    ],
  ],
} satisfies StreetStudy
