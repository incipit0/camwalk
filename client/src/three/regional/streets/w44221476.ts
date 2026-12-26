import { brown, cream, doors, red, stone, white, yellow } from '../canterburyParts'
import type { StreetStudy } from '../streetStudies'

// Piggy Lane and the houses beyond it between Canterbury Street and Westfield
// Lane. Addresses in the OSM extract resolve both corners of Priory Street.
// The north side was already partly built by 1886, the other side later.
// See the council's June 2012 Castle and Victoria Road appraisal, pp. 28–30.
// https://www.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CASTLE%20CAA.pdf
// Roof ranges from the regional EA survey. Estimate the number and handedness
// of cottages, lintels, paint, planting, rear wings and newer infill on the lane.
const priory = 'w4076097'
export default {
  homes: [
    // North-west side from the lane junction to Canterbury Street.
    {
      type: 'lintelRow',
      road: priory,
      edge: 2,
      depth: 8.5,
      panes: [2, 1],
      wall: brown,
      arch: 'flat',
      garden: 'wall',
      gardenWall: brown,
      divider: 'wall',
      outrigger: false,
      rear: [
        [2.85, [4.85, 5.65, 'gable']],
        [4.35, [2.35, 3.2, 'lean']],
      ],
      homes: [
        [
          'w161768124',
          'RLRLRL',
          {
            eaves: 5.4,
            ridge: 8.1,
            depth: 8.35,
            heads: [2.32, 4.85],
            stackRows: 1,
            pots: 4,
            each: {
              0: { paint: doors[1], garden: 'beds' },
              1: { paint: doors[3], coat: cream },
              2: { paint: doors[0], loft: ['box'] },
              3: { paint: doors[4], garden: 'rail' },
              4: { paint: doors[2], loft: ['light'] },
              5: { paint: doors[3], garden: 'privet' },
            },
          },
        ],
        ['w161768119', 'L', { edge: 0, eaves: 5.5, ridge: 8, paint: doors[2], garden: 'rail', coat: white }],
        [
          'w161768120',
          'R',
          { eaves: 5.7, ridge: 7, depth: 9.2, paint: doors[1], lintel: red, arch: 'segment', garden: 'privet' },
        ],
        [
          'w161768126',
          'RL',
          {
            eaves: 5.7,
            ridge: 8.5,
            depth: 8.65,
            wall: yellow,
            porch: 'round',
            keystone: true,
            motif: true,
            each: { 0: { paint: doors[0], loft: ['box'] }, 1: { paint: doors[3] } },
          },
        ],
        [
          'w161768113',
          'L',
          {
            edge: 0,
            eaves: 5.8,
            ridge: 7.1,
            depth: 7.7,
            paint: doors[4],
            lower: [[0.64, 1.83, 2]],
            upperWindows: [
              [0.18, 0.96, 1],
              [0.65, 1.33, 2],
            ],
            garden: 'privet',
          },
        ],
        [
          'w161768111',
          'R',
          {
            edge: 0,
            eaves: 6,
            ridge: 7.3,
            depth: 8.25,
            paint: doors[3],
            walls: { right: { lower: [[0.58, 0.84, 1]], upper: [[0.58, 0.76, 1]] } },
            wall: yellow,
            arch: 'segment',
            lintel: red,
            garden: 'beds',
          },
        ],
      ],
    },

    // The side joining Canterbury Street at the taller end. The long front
    // of the first outline follows Priory Street, with its return on the bend.
    {
      type: 'stoneBayRow',
      road: priory,
      edge: 2,
      depth: 8.3,
      eaves: 5.85,
      ridge: 8.25,
      wall: yellow,
      panes: [2, 1],
      lintel: stone,
      gardenWall: yellow,
      outrigger: false,
      rear: [
        [3.5, [5.1, 6.15, 'gable']],
        [5, [2.45, 3.1, 'lean']],
      ],
      homes: [
        [
          'w161768125',
          'RLRL',
          {
            edge: 8,
            eaves: 5.7,
            ridge: 8,
            depth: 7.85,
            bay: false,
            lower: [[0.68, 1.08, 1]],
            motif: true,
            each: {
              0: { paint: doors[1], garden: 'paved' },
              1: { paint: doors[4], garden: 'rail' },
              2: { paint: doors[2], coat: cream },
              3: { paint: doors[3], garden: 'privet' },
            },
          },
        ],
        [
          'w161768115',
          'L',
          {
            eaves: 6.7,
            ridge: 8.5,
            depth: 8.5,
            heads: [2.75, 5.75],
            paint: doors[0],
            garden: 'rail',
            bay: { wide: 2.7, lights: 2, roundels: true },
          },
        ],
        [
          'w161768103',
          'RL',
          {
            each: {
              0: { paint: doors[2], loft: ['light'] },
              1: { paint: doors[3], garden: 'privet' },
            },
          },
        ],
        [
          'w161768112',
          'RL',
          {
            eaves: 5.8,
            ridge: 8.3,
            each: {
              0: { paint: doors[1], garden: 'wall' },
              1: { paint: doors[5], garden: 'beds' },
            },
          },
        ],
      ],
    },
  ],

  blocks: [
    [
      'w1125752209',
      'slopeFlats',
      {
        front: 2,
        floors: 2,
        roof: 'gable',
        eaves: 5.75,
        ridge: 8.05,
        wall: 'gault:#c0b192',
        cover: 'zinc:#626b70',
        gutter: '#40474a',
        walls: { 2: ['JwFwJ', 'wwDww'], 3: ['nwwn'], 1: ['wJwF', 'wwww'], 5: ['wF'], 9: ['sww'] },
        usual: ['sww'],
        canopy: 'slab',
        door: '#3b5151',
        sizes: { F: [1.26, 1.95, 2], J: [1.32, 2, 2] },
      },
    ],
    [
      'w1388870065',
      'store',
      {
        front: 1,
        eaves: 2.65,
        ridge: 2.65,
        wall: 'gault:#b5a580',
        walls: { 1: ['.LL'], 2: ['.'], 3: ['s.s'] },
        door: '#536164',
      },
    ],
  ],
} satisfies StreetStudy
