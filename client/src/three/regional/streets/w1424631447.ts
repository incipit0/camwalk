import { cream, doors, red, stone, white, yellow } from '../canterburyParts'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The return of Halifax Road to Richmond Road, including the Richmond fronts
// around this junction. OSM supplies the outlines, including the central rear
// wings of the pairs. Heights are from the EA 1 m composite, rounded together
// over party walls. Detail follows the 2012 Castle and Victoria Road appraisal,
// pp. 27–28, particularly the low front walls, bays, gault and red brick trim.
// https://www.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CASTLE%20CAA.pdf
// Divisions within long outlines, bay heights, paint, planting, rear pitches
// and the extent of the asphalt on the footways are estimates.
const richmond = 'w4076083'
const pairs: HomeChange = {
  road: richmond,
  edge: 6,
  eaves: 6.1,
  ridge: 8.6,
  wall: 'gault:#b09f7d',
  gardenWall: 'gault:#ac9974',
  paving: 'tiles',
  bay: { wide: 2.5, lights: 2, roundels: true },
  divider: 'wall',
  piers: 'cap',
  stackHead: 'corbel',
  rear: [
    [3.4, [4.95, 6, 'gable']],
    [4, [2.45, 3.1, 'lean']],
  ],
}

export default {
  tarmac: true,
  // OSM records lighting. Approximate positions at breaks in the frontages.
  posts: [
    [1, 1, 19.8, 'lamp'],
    [1, 1, 46.2, 'lamp'],
  ],
  homes: [
    // Richmond Road, north-west side. Keep the taller first pair together.
    // The canted projection of the second house is already in the outline.
    {
      type: 'tallTownRow',
      road: richmond,
      eaves: 7.55,
      ridge: 9.75,
      depth: 7.3,
      raise: 0.32,
      heads: [2.5, 4.7],
      tall: [1.52, 1.4],
      wall: 'gault:#b8a886',
      gardenWall: yellow,
      paving: 'tiles',
      stack: 'door',
      outrigger: false,
      rear: [5.3, 6.4, 'gable'],
      homes: [
        ['w1549994542', 'R', { edge: 0, paint: doors[1], loft: ['light'] }],
        [
          'w1549994541',
          'R',
          {
            edge: [0, 4],
            door: 0.69,
            paint: doors[3],
            lower: [],
            front: { eaves: 5.15, ridge: 5.7, roof: 'hip', wall: stone },
            cellar: [],
            raise: 0,
            stack: 'far',
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      road: richmond,
      depth: 8.7,
      eaves: 5.9,
      ridge: 8.3,
      wall: yellow,
      gardenWall: yellow,
      paving: 'tiles',
      panes: [2, 1],
      rear: [5.1, 6, 'gable'],
      outrigger: false,
      homes: [
        [
          'w161718838',
          'R',
          {
            edge: 2,
            eaves: 6.2,
            ridge: 8.4,
            depth: 9.6,
            bay: { wide: 2.6, lights: 2 },
            paint: doors[2],
            garden: 'privet',
          },
        ],
        ['w1549994544', 'R', { edge: 2, paint: doors[0], loft: ['box'], garden: 'rail' }],
        ['w1549994543', 'L', { edge: 0, paint: doors[5], coat: cream }],
        [
          'w161718839',
          'L',
          {
            edge: 2,
            eaves: 6,
            ridge: 8.7,
            bay: { top: 'hip', wide: 2.45 },
            garden: 'privet',
            paint: doors[3],
            loft: ['lights'],
          },
        ],
      ],
    },
    {
      type: 'lintelRow',
      road: richmond,
      edge: 0,
      garden: 'wall',
      gardenWall: yellow,
      panes: [2, 1],
      wall: 'gault:#af9b73',
      arch: 'gauged',
      stackRows: 1,
      pots: 4,
      homes: [
        [
          'w1549994545',
          'L',
          {
            eaves: 5.6,
            ridge: 7.3,
            depth: 7.4,
            lower: [[0.67, 1.6, 2]],
            paint: doors[1],
            rear: [3, 3.6, 'lean'],
            garden: 'beds',
          },
        ],
        [
          'w161718857',
          'R',
          {
            eaves: 5.7,
            ridge: 7.7,
            depth: 9.2,
            stack: 'door',
            paint: doors[2],
            rear: [3.1, 3.75, 'lean'],
            side: { eaves: 4.95, ridge: 5.7, roof: 'lean' },
            coat: white,
          },
        ],
      ],
    },
    {
      type: 'redBayRow',
      road: richmond,
      edge: 2,
      depth: 9.1,
      eaves: 5.9,
      ridge: 8.45,
      wall: yellow,
      gardenWall: yellow,
      paving: 'tiles',
      rear: [4.9, 5.7, 'gable'],
      homes: [
        ['w161718860', 'R', { paint: doors[1], loft: ['light'], garden: 'privet' }],
        ['w1549994546', 'L', { paint: doors[3], garden: 'wall' }],
      ],
    },

    // South-east side. Two broader houses with a narrow bay-fronted one between.
    {
      type: 'stoneBayRow',
      road: richmond,
      edge: 2,
      eaves: 6,
      ridge: 7.9,
      gardenWall: yellow,
      paving: 'tiles',
      outrigger: false,
      wall: 'gault:#beac87',
      bay: { twin: true, wide: 2.15, at: 0.8 },
      stack: 'both',
      panes: [2, 1],
      upperWindows: [
        [0.2, 1.17, 1],
        [0.5, 0.86, 1],
        [0.8, 1.17, 1],
      ],
      homes: [
        ['w161720462', 'C', { garden: 'privet', paint: doors[0], frame: '#ece5d8' }],
        [
          'w161720400',
          'R',
          {
            edge: 4,
            eaves: 6.3,
            ridge: 8.3,
            depth: 8.3,
            paint: doors[3],
            bay: { twin: false, wide: 2.45, at: 0.68 },
            stack: 'far',
            garden: 'wall',
            upperWindows: [
              [0.19, 0.9, 1],
              [0.68, 1.32, 2],
            ],
            rear: [5.2, 6.1, 'gable'],
          },
        ],
        ['w161720392', 'C', { ridge: 8.4, garden: 'rail', paint: doors[2], loft: ['light'] }],
      ],
    },
    // Broad paired wings and garden paths converge at the middle of each pair.
    {
      type: 'stoneBayRow',
      ...pairs,
      homes: [
        [
          'w161720528',
          'RL',
          {
            depth: 7.55,
            ridge: 8.5,
            each: {
              0: { paint: doors[3], loft: ['box'], garden: 'privet' },
              1: { paint: doors[2], coat: white },
            },
          },
        ],
        [
          'w161720497',
          'RL',
          {
            depth: 8.55,
            eaves: 6,
            each: {
              0: { paint: doors[4], garden: 'rail' },
              1: { paint: doors[1], loft: ['lights'] },
            },
          },
        ],
        [
          'w161720470',
          'RL',
          {
            depth: 8.2,
            eaves: 6.4,
            ridge: 8.7,
            band: red,
            bandAt: [3.14],
            each: { 0: { paint: doors[2], loft: ['light'] }, 1: { paint: doors[0], garden: 'privet' } },
          },
        ],
        [
          'w161720463',
          'RL',
          {
            depth: 8.9,
            ridge: 8.7,
            each: {
              0: { paint: doors[5], garden: 'beds' },
              1: { paint: doors[3], loft: ['box'] },
            },
          },
        ],
      ],
    },
    {
      type: 'tallBayRow',
      road: richmond,
      edge: 2,
      depth: 8.2,
      eaves: 5.9,
      ridge: 8.3,
      wall: yellow,
      garden: 'wall',
      gardenWall: yellow,
      outrigger: false,
      rear: [
        [3.4, [4.9, 6, 'gable']],
        [4, 2.6],
      ],
      homes: [
        [
          'w161720534',
          'L',
          {
            paint: doors[3],
            garden: 'privet',
            bay: { wide: 2.8, lights: 2, at: 0.71 },
            upperWindows: [
              [0.17, 1.1, 1],
              [0.37, 0.96, 1],
            ],
            loft: ['light'],
          },
        ],
        [
          'w161720597',
          'RL',
          {
            eaves: 5.5,
            ridge: 8.2,
            bay: { storeys: 1, top: 'hip' },
            upperWindows: [
              [0.19, 0.82, 1],
              [0.71, 1.1, 1],
            ],
            each: {
              0: {
                paint: doors[2],
                bay: false,
                lower: [[0.71, 1.53, 2]],
                garden: 'open',
                plot: 2.4,
                crossing: 5.59,
              },
              1: { paint: doors[0], coat: cream },
            },
          },
        ],
      ],
    },

    // The short return facing the recreation ground edge, with two garage
    // courts opposite. George's Terrace is the lower group at Richmond Road.
    {
      type: 'redBayRow',
      edge: 7,
      wall: 'gault:#ac9f84',
      gardenWall: red,
      paving: 'tiles',
      bay: { wide: 2.1, lights: 1 },
      arch: 'flat',
      doorStyle: 'long',
      piers: 'cap',
      outrigger: false,
      rear: [
        [3, [4.9, 5.8, 'gable']],
        [4, [2.4, 3.15, 'lean']],
      ],
      homes: [
        [
          'w161765570',
          'RLRL',
          {
            depth: 8.7,
            eaves: 6.1,
            ridge: 8.3,
            each: {
              // Follow the splay of the footway on the outside of the bend.
              0: { paint: doors[1], plot: 3.45, garden: 'beds', crossing: 3.9 },
              1: { paint: doors[3], garden: 'privet', crossing: 5.83 },
              // The last two doors return to the bend via halifaxCourt.
              2: { paint: doors[4], loft: ['light'] },
              3: { paint: doors[2] },
            },
          },
        ],
        [
          'w161765568',
          'RLRL',
          {
            crossing: 5.45,
            depth: 9.9,
            eaves: 6,
            ridge: 8.1,
            each: {
              0: { paint: doors[3], loft: ['box'] },
              1: { paint: doors[0] },
              2: { paint: doors[1], garden: 'rail' },
              3: { paint: doors[4], coat: white },
            },
          },
        ],
        [
          'w161765571',
          'RLRL',
          {
            crossing: 5.32,
            depth: 8.3,
            eaves: 5.3,
            ridge: 7.9,
            heads: [2.34, 4.76],
            bay: { wide: 1.97 },
            stackRows: 1,
            pots: 4,
            each: {
              0: { paint: doors[3] },
              1: { paint: doors[2], garden: 'privet' },
              2: { paint: doors[5], loft: ['light'] },
              3: { paint: doors[0] },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    ['w161765569', 'store', { front: 3, wall: yellow, garageDoor: '#526263', walls: { 3: ['GG'] } }],
    ['w162797447', 'store', { front: 1, wall: 'brick:#976953', garageDoor: '#69695f', walls: { 1: ['GGG'] } }],
  ],
} satisfies StreetStudy
