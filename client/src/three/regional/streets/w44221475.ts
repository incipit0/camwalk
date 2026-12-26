import { archedDoor, brown, cream, doors, red, stone, white, yellow } from '../canterburyParts'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Canterbury Street, from the spur by the rec around Piggy Lane to the
// Priory Street junction, including the fronts east of it on w4076093.
// The older pavement terraces belong with the next run at Benson Street.
// The council records this change of scale and the decorated lintels here.
// June 2012, pp. 28–30, Castle and Victoria Road conservation appraisal.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// OSM addresses and rear steps, EA 1 m roof ranges. Divisions, door colours,
// garden details, shop display and unmeasured heights are estimates. No
// evidence for a current shop name or the precise ornament on each lintel.

const older: HomeChange = {
  road: 'w4076093',
  ...archedDoor,
  wall: brown,
  eaves: 5.8,
  ridge: 8,
  depth: 8.6,
  garden: 'paved',
  stackRows: 1,
  pots: 4,
  motif: true,
  outrigger: false,
  rear: [4.75, 5.6, 'gable'],
  lower: [[0.68, 1.06, 1]],
  upperWindows: [
    [0.22, 0.84, 1],
    [0.68, 1.02, 1],
  ],
}
const short: HomeChange = {
  garden: 'hedge',
  drive: 'side',
  paving: 'flags',
  wall: 'gault:#b59d76',
  gutter: '#454445',
  cover: 'concrete:#645950',
  upperWindows: [
    [0.24, 1.14, 2],
    [0.69, 1.86, 3],
  ],
  flatBacks: true,
}
export default {
  tarmac: true,
  // OSM records lighting. Approximate positions at breaks in the frontages.
  posts: [
    [3, 1, 13.35, 'lamp'],
    [6, -1, 19.9, 'lamp'],
    [8, -1, 29.6, 'lamp'],
  ],
  homes: [
    // Row along the footpath to the rec. The short end looks onto the close.
    {
      type: 'leanPorch',
      edge: 2,
      depth: 9.35,
      eaves: 6,
      ridge: 7.8,
      wall: 'gault:#ad9876',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      flatBacks: true,
      homes: [
        [
          'w161768116',
          'LRLRLR',
          {
            each: {
              0: { paint: doors[3] },
              1: { paint: doors[1], garden: 'wall' },
              2: { paint: doors[4], panels: 'board:#e3dbcd' },
              3: { paint: doors[2] },
              4: { paint: doors[0], garden: 'hedge' },
              5: { paint: doors[3], garden: 'open' },
            },
          },
        ],
      ],
    },
    {
      type: 'postWarSemi',
      ...short,
      edge: 0,
      homes: [
        [
          'w161765507',
          'LR',
          {
            eaves: 5.7,
            ridge: 7.4,
            each: {
              0: { paint: doors[3], garden: 'wall' },
              1: { paint: doors[4], upper: 'render:#e2e1d6', split: 2.9 },
            },
          },
        ],
      ],
    },
    {
      type: 'bungalow',
      edge: 0,
      eaves: 3.8,
      ridge: 7,
      roof: 'gable',
      wall: 'brick:#946c54',
      porch: 'hood',
      paint: doors[1],
      garden: 'hedge',
      paving: 'gravel',
      drive: 'side',
      stack: 'far',
      pots: 3,
      lower: [
        [0.1, 2.14, 3],
        [0.32, 1.88, 3],
        [0.68, 1.88, 3],
        [0.9, 2.14, 3],
      ],
      dormers: [
        { at: 0.22, roof: 'hip', wide: 1.78, lights: 2 },
        { at: 0.77, roof: 'hip', wide: 1.78, lights: 2 },
      ],
      homes: [['w161765503', 'C']],
    },
    // Two sides of the wider run south of Canterbury Close.
    {
      type: 'lowSemi',
      ...short,
      edge: 0,
      eaves: 5.7,
      ridge: 6.9,
      homes: [
        [
          'w161764275',
          'R',
          { eaves: 5.6, ridge: 6.6, paint: doors[5], garden: 'beds', lower: [[0.69, 2.58, 4]], porch: 'hood' },
        ],
        ['w161764773', 'L', { ridge: 6.8, paint: doors[0], garden: 'wall' }],
        ['w161764775', 'R', { paint: doors[3], depth: 7.9, rear: 2.78, upper: 'render:#dfddce', split: 2.85 }],
        ['w161764276', 'L', { paint: doors[1], garden: 'privet', porch: 'canopy' }],
        [
          'w161768114',
          'R',
          {
            edge: 4,
            crossing: 5.13,
            ridge: 7.2,
            depth: 6,
            paint: doors[2],
            rear: [3.1, 3.7, 'lean'],
            garden: 'open',
            drive: 'front',
            paving: 'block',
          },
        ],
        [
          'w161768130',
          'RL',
          {
            edge: 2,
            eaves: 5.6,
            ridge: 7.3,
            each: {
              0: { paint: doors[0], garden: 'beds' },
              1: { paint: doors[1], garden: 'wall' },
            },
          },
        ],
      ],
    },
    {
      type: 'postWarSemi',
      ...short,
      edge: 0,
      eaves: 5.7,
      ridge: 7.6,
      homes: [
        [
          'w161764267',
          'LR',
          {
            depth: 7.75,
            rear: [3.3, 3.8, 'lean'],
            each: { 0: { paint: doors[4], garden: 'privet' }, 1: { paint: doors[3] } },
          },
        ],
        // The simple EA fit places eaves on the long sides of this pair.
        [
          'w161764263',
          'RL',
          {
            eaves: 5.1,
            ridge: 8.1,
            ridges: 'across',
            porch: 'hood',
            heads: [2.2, 4.68],
            lower: [[0.71, 1.56, 2]],
            upperWindows: [
              [0.23, 0.8, 1],
              [0.71, 1.4, 2],
            ],
            stack: 'none',
            road: 'w44221476',
            drive: 'none',
            each: {
              0: { paint: doors[1], garden: 'open', crossing: 1.72 },
              1: { paint: doors[2], garden: 'open' },
            },
          },
        ],
      ],
    },
    {
      type: 'detached',
      edge: 2,
      wall: 'render:#e3dccf',
      stack: 'both',
      stackIn: 3.4,
      eaves: 5.6,
      ridge: 8.1,
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      bay: false,
      lower: [
        [0.23, 1.9, 3],
        [0.77, 1.9, 3],
      ],
      upperWindows: [
        [0.23, 1.8, 3],
        [0.5, 1.1, 2],
        [0.77, 1.8, 3],
      ],
      homes: [['w161768106', 'C', { paint: doors[3] }]],
    },

    // Low gabled shop. OSM has one floor and a loft, with the short front
    // on the east side of the street, across from the houses above.
    {
      type: 'shopRow',
      edge: 4,
      floors: 1,
      eaves: 3.8,
      ridge: 6.55,
      ridges: 'across',
      wall: 'gault:#b7a787',
      depth: 9.1,
      side: 3.05,
      rear: [3.05, 4, 'gable'],
      gableWindows: [[0.5, 1.16, 2]],
      stack: 'none',
      outrigger: false,
      doorStyle: 'none',
      shop: { door: 'left', paint: '#314d4c', fascia: '#445b57', high: 3.12, stall: 0.55 },
      homes: [['w161768127', 'L']],
    },

    // The corner cottage on Piggy Lane addresses Canterbury Street. Keep
    // its side wall clear of the narrow lane.
    {
      type: 'lintelRow',
      ...archedDoor,
      wall: yellow,
      lintel: stone,
      motif: true,
      garden: 'paved',
      outrigger: false,
      homes: [
        [
          // Addressed to Canterbury Street, but its short front meets
          // the very first metres of Piggy Lane on the inside corner.
          'w161768128',
          'L',
          {
            edge: 1,
            road: 'w44221476',
            garden: 'open',
            plot: 0.87,
            eaves: 5.6,
            ridge: 7.5,
            paint: doors[3],
            lower: [[0.66, 1.66, 2]],
            upperWindows: [
              [0.18, 0.9, 1],
              [0.65, 1.34, 2],
            ],
          },
        ],
        [
          'w161768118',
          'R',
          {
            edge: 3,
            eaves: 5.7,
            ridge: 7.6,
            paint: doors[0],
            depth: 7.5,
            side: [4.85, 5.95, 'gable'],
            rear: [3, 3.6, 'lean'],
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 3,
      wall: yellow,
      lintel: stone,
      motif: true,
      eaves: 5.7,
      ridge: 8,
      panes: [2, 1],
      gardenWall: yellow,
      bay: { wide: 2.28, lights: 2, roundels: true },
      paving: 'tiles',
      outrigger: false,
      homes: [
        [
          'w161768109',
          'RL',
          {
            each: {
              0: { paint: doors[2], garden: 'privet' },
              1: { paint: doors[3], garden: 'wall', loft: ['light'] },
            },
          },
        ],
        [
          'w161768121',
          'L',
          {
            depth: 8.4,
            ridge: 7.9,
            rear: [
              [3.25, [4.7, 5.6, 'gable']],
              [3, 2.6],
            ],
            paint: doors[0],
            garden: 'rail',
          },
        ],
      ],
    },

    // Beyond Priory Street, the long north-east front. Eight bays in the
    // east run, then nine around the four repeating slots in the other rear.
    {
      type: 'lintelRow',
      ...older,
      homes: [
        [
          'w161768108',
          'RLRLRLRLL',
          {
            edge: [20, 0],
            eaves: 5.9,
            ridge: 7.9,
            each: {
              0: { wall: yellow, paint: doors[1] },
              1: { paint: doors[4], loft: ['light'], door: 1.45 },
              2: { paint: doors[3], coat: white },
              3: { paint: doors[2], loft: ['box'] },
              4: { paint: doors[0] },
              5: { paint: doors[5], coat: cream },
              6: { paint: doors[1], arch: 'segment', lintel: red },
              7: { paint: doors[0], loft: ['light'] },
              8: { paint: doors[3] },
            },
          },
        ],
        [
          'w161768104',
          'RLRLRLRL',
          {
            edge: 15,
            depth: 9.35,
            eaves: 5.7,
            ridge: 8.2,
            each: {
              0: { paint: doors[3], loft: ['box'] },
              1: { paint: doors[1] },
              2: { paint: doors[2], coat: cream },
              3: { paint: doors[0], scraper: true },
              4: { paint: doors[4], loft: ['light'] },
              5: { paint: doors[1], coat: white },
              6: { paint: doors[3] },
              7: { paint: doors[2], loft: ['box'] },
            },
          },
        ],
        // Broad front opposite with a stepped rear.
        [
          'w161768105',
          'C',
          {
            edge: 3,
            depth: 7.65,
            eaves: 5.75,
            ridge: 7.95,
            lower: [
              [0.22, 1.4, 2],
              [0.78, 1.4, 2],
            ],
            upperWindows: [
              [0.22, 1.14, 1],
              [0.5, 0.92, 1],
              [0.78, 1.14, 1],
            ],
            stack: 'both',
            paint: doors[1],
            wall: yellow,
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
