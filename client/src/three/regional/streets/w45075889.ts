import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Carlyle Road between Alpha Road and Alexandra Gardens, and Alpha Road itself
// from the river side up to Searle Street. The corner house w136107245 and the
// eight-sided hut in the gardens are painted by places/searle.ts.
//
// The council's appraisal of 2012 describes villas and terraces of the 1880s and
// 1890s: gault brick with red dressings and bays in Carlyle Road, gault and slate
// behind small garden walls in Alpha Road.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// Colours, bays, doors, heads and dormers are read off photographs at
// https://www.geograph.org.uk/photo/ : 783672, 783674, 783676, 783677, 783679,
// 783681 and 783683 (April 2008), 5488000 and 5488001 (July 2017), 5743634
// (April 2018, the former lodge), 6057551 (February 2019), 6834064 (May 2021)
// and 4734568 (July 2007, the bowls pavilion).
//
// Measured: eaves, ridges, mansards, stacks, rear wings and most party lines,
// from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: a coat or a bay can be one house out in the middle of the long rows,
// which the photographs show at an angle. Doors which are hidden behind cars and
// bushes, w136107232, w166456172, all backs, the heights of the lodge and what
// has been repainted since the photographs.

const alpha = 'w3994576'
const red = 'brick:#94604c',
  stone = 'render:#e4ded0',
  umber = 'gault:#8c7b5e',
  boarding = 'board:#2c2b29'
const white = 'painted:#ebe7dc',
  cream = 'painted:#e3d8b9',
  lilac = 'painted:#c6c1cd',
  olive = 'painted:#8f9675'
const navy = '#2c3b52' as const,
  blue = '#4f8fa3',
  green = '#39513f' as const,
  oxblood = '#6b2c27' as const,
  ink = '#26282a' as const,
  chalk = '#e8e5dc'
/** Row of sunk discs along the parapet of a bay. */
const discs = { roundels: true, top: 'parapet' } as const
const castle = { top: 'battlement' } as const
const pair: HomeChange['upperWindows'] = [
  [0.2, 0.78, 1],
  [0.7, 1.5, 2],
]
/** Red heads with a pale block in the middle, on the older half of Carlyle Road. */
const dressed: HomeChange = {
  lintel: red,
  arch: 'gauged',
  keys: true,
  band: red,
  bandAt: [3.05],
  bandHigh: 0.15,
  bandOn: 'front',
  dentil: red,
  cogged: 'eaves',
}

export default {
  footway: 1.3,
  homes: [
    // Carlyle Road, north-west side, from Alpha Road.
    {
      type: 'stoneBayRow',
      ...dressed,
      depth: 7.6,
      eaves: 6.6,
      ridge: 8.3,
      heads: [2.6, 5.75],
      tall: [1.7, 1.6],
      upperWindows: pair,
      bay: { top: 'flat', wide: 2.1 },
      stackHead: 'corbel',
      stackBand: red,
      rear: [
        [3.4, [5.2, 6.3, 'gable']],
        [9, 2.7],
      ],
      yard: { deep: 13.2, gate: 'right' },
      homes: [
        [
          'w175718339',
          'RLRLRLRLRRRL',
          {
            edge: 0,
            at: [4.7, 9.7, 14.9, 20.1, 25.2, 30.2, 35.2, 40.3, 45.2, 49.6, 54.8],
            each: {
              0: { paint: blue },
              1: { paint: chalk },
              2: { paint: navy, loft: ['light'] },
              3: { paint: oxblood },
              4: {
                coat: olive,
                paint: chalk,
                bay: castle,
                ridge: 9.1,
                knee: [1.7, 0.6],
                roofLights: [0.3, 0.7],
                loft: ['lights'],
              },
              5: { paint: green, bay: castle },
              6: { paint: ink, eaves: 6.2, ridge: 7.7, lintel: stone, bay: castle, heads: [2.6, 5.5] },
              7: { paint: navy, eaves: 6.2, ridge: 7.7, heads: [2.6, 5.5] },
              8: { paint: ink, coat: white, eaves: 6.2, ridge: 8, heads: [2.6, 5.5] },
              9: { paint: green, coat: white, yard: { deep: 10.2 }, eaves: 6.2, ridge: 8, heads: [2.6, 5.5] },
              10: { paint: oxblood, yard: false, eaves: 5.9, ridge: 7, heads: [2.5, 5.3] },
              11: {
                yard: false,
                paint: blue,
                eaves: 5.9,
                ridge: 7,
                heads: [2.5, 5.3],
                rear: [5, 5.8, 'gable'],
              },
            },
          },
        ],
      ],
    },
    // South-east side, from the gardens. The survey has the row a little further
    // from the road than the map.
    {
      type: 'stoneBayRow',
      ...dressed,
      depth: 7.6,
      setBack: 0.7,
      eaves: 6.1,
      ridge: 7.7,
      heads: [2.55, 5.4],
      tall: [1.65, 1.55],
      upperWindows: pair,
      bay: { top: 'flat', wide: 2.1 },
      stackHead: 'corbel',
      stackBand: red,
      outrigger: { two: 4.6, one: 2, eaves: 5.2, ridge: 6.3 },
      yard: { deep: 10, gate: 'none' },
      homes: [
        [
          'w166456156',
          'RLRLRLRL',
          {
            edge: 24,
            at: [5.6, 10.5, 15.8, 20.9, 26.2, 31.8, 37.3],
            each: {
              0: { paint: ink, yard: false },
              1: { paint: green, bay: castle },
              2: { paint: oxblood },
              3: { paint: chalk, bay: castle },
              4: { paint: navy, eaves: 6.8, ridge: 8.6, heads: [2.6, 5.85], loft: ['box'] },
              5: { paint: blue, eaves: 6.8, ridge: 8.6, heads: [2.6, 5.85], loft: ['light'] },
              6: { paint: ink, eaves: 6.8, ridge: 8.6, heads: [2.6, 5.85], loft: ['box'] },
              7: {
                paint: oxblood,
                fences: [['fence', [5.85, 0.8], [16, 1.2], 1.8, '#7b6c55']],
                eaves: 6.8,
                ridge: 8.6,
                heads: [2.6, 5.85],
                loft: ['box'],
              },
            },
          },
        ],
      ],
    },
    // Pair on the corner. The house at the junction has its door and its stone bay
    // towards Carlyle Road, with teal joinery and a path of red and black tiles.
    {
      type: 'stoneBayRow',
      road: alpha,
      wall: umber,
      eaves: 5.9,
      ridge: 8.1,
      depth: 8,
      heads: [2.5, 5.2],
      upperWindows: pair,
      dentil: red,
      cogged: 'eaves',
      stackHead: 'corbel',
      bay: { top: 'flat' },
      paving: 'tiles',
      flank: 'wall',
      rear: [5, 6.2, 'gable'],
      homes: [
        [
          'w136107233',
          'LR',
          {
            edge: 8,
            at: [5.6],
            each: {
              0: {
                fill: true,
                main: [-1.3, 5.6],
                doorStyle: 'none',
                bay: false,
                lower: [[0.5, 1.02, 1]],
                paint: '#2f6d72',
                frame: '#3f7f83',
                band: red,
                bandAt: [3.05],
                bandHigh: 0.2,
                walls: {
                  left: {
                    door: 0.84,
                    bay: { at: 0.4, wide: 2.3, top: 'flat' },
                    upper: [
                      [0.4, 1, 1],
                      [0.84, 0.85, 1],
                    ],
                  },
                },
              },
              1: { paint: ink, coat: white },
            },
          },
        ],
      ],
    },
    // Detached house in the gap by the lower corner, between low walls.
    {
      type: 'stoneBayRow',
      road: alpha,
      eaves: 6.5,
      ridge: 8.6,
      depth: 9,
      heads: [2.6, 5.7],
      tall: [1.7, 1.6],
      door: 4.75,
      upperWindows: [
        [0.16, 1, 1],
        [0.5, 0.8, 1],
        [0.84, 1, 1],
      ],
      bay: { top: 'flat', twin: true, wide: 2.3 },
      stack: 'both',
      pots: 6,
      rear: 3,
      homes: [['w136107232', 'C', { edge: 3, paint: green }]],
    },

    // Alpha Road, west side from the river end.
    {
      type: 'stoneBayRow',
      road: alpha,
      eaves: 6.4,
      ridge: 7.6,
      depth: 7.3,
      heads: [2.65, 5.6],
      tall: [1.75, 1.6],
      upperWindows: [
        [0.22, 0.8, 1],
        [0.7, 0.95, 1],
      ],
      bay: { wide: 2.3, ...discs },
      divider: 'rail',
      outrigger: { two: 3.4, one: 2 },
      homes: [
        [
          'w136107266',
          'RLRLRL',
          {
            edge: 1,
            depth: 7.5,
            each: {
              0: {
                coat: white,
                paint: navy,
                ridge: 8.6,
                knee: [1.6, 0.55],
                dormers: [
                  [0.26, 0.75, 1],
                  [0.74, 0.75, 1],
                ],
              },
              1: {
                wall: umber,
                paint: oxblood,
                ridge: 8.6,
                knee: [1.6, 0.55],
                dormers: [
                  [0.26, 0.75, 1],
                  [0.74, 0.75, 1],
                ],
                bay: { roundels: false },
              },
              2: { coat: cream, paint: green, bay: { roundels: false } },
              3: { wall: umber, paint: ink },
              4: { wall: umber, paint: chalk, bay: { roundels: false } },
              5: { coat: lilac, paint: oxblood },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      road: alpha,
      eaves: 6.9,
      ridge: 8.4,
      depth: 7.8,
      heads: [2.65, 5.75],
      tall: [1.75, 1.6],
      upperWindows: [
        [0.22, 0.8, 1],
        [0.7, 0.95, 1],
      ],
      rear: [5.2, 6.4, 'gable'],
      outrigger: { two: 3.4, one: 2 },
      homes: [
        [
          'w136107260',
          'RL',
          {
            edge: 3,
            each: {
              0: {
                paint: navy,
                ridge: 8.6,
                knee: [1.2, 0.45],
                dormers: [
                  [0.26, 0.8, 1],
                  [0.74, 0.8, 1],
                ],
              },
              1: { wall: umber, paint: green, bay: castle },
            },
          },
        ],
        [
          'w136107254',
          'RLR',
          {
            edge: 1,
            at: [5.5, 10.8],
            ridge: 8.6,
            dormers: [{ at: 0.5, wide: 1.2, lights: 2, high: 0.95, up: 0.35 }],
            each: { 0: { paint: ink, door: 0.7 }, 1: { paint: oxblood }, 2: { paint: blue } },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      road: alpha,
      eaves: 6.6,
      ridge: 8.2,
      depth: 7.2,
      heads: [2.6, 5.65],
      tall: [1.7, 1.6],
      upperWindows: [
        [0.22, 0.8, 1],
        [0.7, 0.95, 1],
      ],
      outrigger: { two: 3.4, one: 2, eaves: 5.2, ridge: 6.4 },
      homes: [
        [
          'w136107238',
          'LRLRLRLRLRL',
          {
            edge: 1,
            at: [5.4, 10.4, 15.4, 21.2, 27.2, 31.8, 36.3, 40.1, 43.9, 47.9],
            each: {
              0: { coat: white, paint: navy },
              1: { paint: ink, bay: castle },
              2: { paint: green },
              3: { paint: oxblood, bay: discs },
              4: { paint: chalk, coat: cream },
              5: { paint: ink, ...dressed, keys: false, ridge: 7.9 },
              6: { paint: navy, ...dressed, keys: false, ridge: 7.9 },
              // Four narrow flat fronts with one window over two sashes side by side.
              ...Object.fromEntries(
                [oxblood, green, ink, navy].map((paint, i): [number, HomeChange] => [
                  7 + i,
                  {
                    paint,
                    wall: umber,
                    eaves: 6.3,
                    ridge: 7.6,
                    heads: [2.5, 5.5],
                    bay: false,
                    porch: 'none',
                    lower: [[0.68, 1.5, 2]],
                    upperWindows: [[0.62, 0.98, 1]],
                  },
                ])
              ),
            },
          },
        ],
      ],
    },
    // East side from Searle Street.
    {
      type: 'stoneBayRow',
      road: alpha,
      eaves: 6.1,
      ridge: 8.4,
      depth: 6.9,
      heads: [2.5, 5.3],
      tall: [1.65, 1.5],
      divider: 'rail',
      side: false,
      rear: [
        [5.4, [5.1, 6.3, 'gable']],
        [9, 2.6],
      ],
      yard: { deep: 11.5, kind: 'fence', gate: 'none' },
      homes: [
        [
          'w166456180',
          'RLLRLRLRL',
          {
            edge: 20,
            at: [4.3, 8.6, 15.6, 20.6, 25.6, 30.3, 35, 40.5],
            each: {
              0: {
                yard: false,
                wall: umber,
                paint: chalk,
                garden: 'paved',
                bay: false,
                lower: [[0.66, 1.02, 1]],
                ridge: 9.1,
                knee: [1.7, 0.6],
                loft: ['lights'],
              },
              1: {
                yard: false,
                wall: umber,
                paint: navy,
                garden: 'paved',
                bay: false,
                lower: [[0.66, 1.02, 1]],
                loft: ['light'],
              },
              // The wide one has the doors of a coach house at its right end.
              2: {
                coat: cream,
                paint: navy,
                garden: 'paved',
                bay: false,
                porch: 'none',
                door: 2.85,
                lower: [
                  [0.17, 1.02, 1],
                  [0.77, 2.5, 0],
                ],
                upperWindows: [
                  [0.17, 0.85, 1],
                  [0.42, 0.85, 1],
                  [0.77, 1.7, 3],
                ],
                dormers: [{ at: 0.3, wide: 1.2, lights: 2, high: 0.95, up: 0.45 }],
              },
              3: {
                door: 0.7,
                coat: cream,
                paint: ink,
                lintel: red,
                garden: 'paved',
                bay: { storeys: 2, out: 0.5, top: 'flat', brick: red, base: red },
                upperWindows: [[0.2, 0.78, 1]],
                dormers: [{ at: 0.6, wide: 1.2, lights: 2, high: 0.95, up: 0.45 }],
              },
              4: { ...dressed, paint: green, bay: { top: 'hip' } },
              5: {
                coat: white,
                paint: oxblood,
                bay: discs,
                dormers: [{ at: 0.6, wide: 1.2, lights: 2, high: 0.95, up: 0.45 }],
              },
              6: { coat: cream, paint: navy, bay: discs },
              7: { coat: white, paint: ink, eaves: 5.7, ridge: 7.7, heads: [2.45, 5] },
              8: { yard: false, paint: green, eaves: 5.7, ridge: 7.7, heads: [2.45, 5] },
            },
          },
        ],
      ],
    },

    // House behind the end of the terrace, across the corner of the road.
    {
      type: 'lintelRow',
      wall: umber,
      eaves: 5.5,
      ridge: 7.3,
      depth: 8.5,
      setBack: 0.9,
      heads: [2.42, 4.95],
      lower: [
        [0.2, 1.02, 1],
        [0.8, 1.02, 1],
      ],
      upperWindows: [
        [0.2, 0.9, 1],
        [0.5, 0.78, 1],
        [0.8, 0.9, 1],
      ],
      outrigger: false,
      garden: 'hedge',
      homes: [['w166456172', 'C', { edge: 2, paint: green }]],
    },
    // Former park-keeper's lodge, painted white, with a bay through both floors.
    {
      type: 'tallBayRow',
      road: 'w3994582',
      coat: white,
      sides: white,
      eaves: 5.3,
      ridge: 7,
      depth: 7.6,
      heads: [2.4, 4.85],
      bay: { wide: 3, out: 1.1, at: 0.5, lights: 1 },
      upperWindows: [
        [0.1, 0.8, 1],
        [0.88, 0.8, 1],
      ],
      outrigger: false,
      garden: 'open',
      homes: [
        [
          'w166456186',
          'L',
          { edge: [3, 7], setBack: 1.34, fill: true, main: [0, 9.4], side: false, paint: '#7a2a2b' },
        ],
      ],
    },
    // Bowls pavilion in Alexandra Gardens: black boards, brick piers and a door
    // between two white windows of small panes, looking over the green.
    {
      type: 'shed',
      road: 'w3994582',
      eaves: 2.7,
      ridge: 5.2,
      roof: 'hip',
      cover: 'plain:#96593f',
      crest: '#96593f',
      wall: boarding,
      quoins: red,
      trim: chalk,
      gutter: ink,
      frame: chalk,
      overhang: 0.4,
      glazing: 'bars',
      doorStyle: 'half',
      paint: chalk,
      heads: [2.2, 5],
      tall: [1.3, 1.2],
      lower: [
        [0.2, 1.9, 3],
        [0.8, 1.9, 3],
      ],
      homes: [['w158220619', 'C', { edge: 0 }]],
    },
  ],
} satisfies StreetStudy
