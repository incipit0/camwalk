import type { StreetStudy } from '../streetStudies'

// Hills Road between Harvey Road and Union Road: numbers 4 to 8 with the row behind them in Union
// Road, number 7, Nine Hills Road, and the villa between Harvey Road and Drosier Road.
//
// Measured: eaves, ridges and flat roofs from the Environment Agency 1 m height survey flown on 11
// December 2019. It does not cover the villa, whose heights come from the coarser summary.
//
// Seen: number 4 and the row in Union Road, geograph.org.uk/photo/5781973 of 10 February 2018 and
// 4147340 of 28 May 2014. Number 7, /photo/4303105 of 29 October 2014. The villa's end wall in
// /photo/6100833 of 26 March 2019. Nine Hills Road: the pictures with the Cambridge Independent's
// report on its new rooms, cambridgeindependent.co.uk/business/mantle-s-unveils-newly-refurbished-nine-hills-road-workspace-9460535
// The New Town and Glisson Road appraisal of 2012 describes number 7 and the offices beside it.
//
// Estimates: numbers 6 and 8, all backs, the doors of the row in Union Road and how many homes it
// holds, the front of the villa, the far sides of Nine Hills Road and every colour of a door. No
// tenant is named, because no source of 2025 or later shows one.
const gault = 'gault:#ab9a76',
  pale = 'gault:#c9bfa2',
  white = 'render:#ebe8de',
  dark = 'slate:#55585d',
  iron = '#232526',
  buff = 'brick:#bd8a63',
  brown = '#4b352c'

export default {
  homes: [
    // Numbers 4 to 8. White ground floors over a basement.
    {
      type: 'tallTownRow',
      road: 'w4276099',
      edge: 1,
      wall: white,
      upper: gault,
      split: 4.05,
      sides: gault,
      cover: dark,
      eaves: 11.4,
      ridge: 13.1,
      depth: 10.8,
      ridgeAt: 5.4,
      overhang: 0.1,
      raise: 0.9,
      heads: [3.55, 6.9],
      tall: [2, 1.95],
      panes: [3, 2],
      band: white,
      bandAt: [4.05],
      bandHigh: 0.24,
      bandOn: 'front',
      lintel: gault,
      arch: 'gauged',
      outrigger: false,
      garden: 'rail',
      divider: 'rail',
      footway: 9.75,
      porch: 'none',
      doorStyle: 'fan',
      paint: '#26282a',
      stackHigh: 1.5,
      homes: [
        [
          'w345304722',
          'R',
          {
            lower: [[0.68, 1.3, 2]],
            upperWindows: [
              [0.26, 1, 1],
              [0.76, 1, 1],
            ],
            stack: 'far',
            // The yard lies lower than the street, so the side windows keep a sill.
            rear: {
              eaves: 2.7,
              walls: {
                left: {
                  lower: [
                    [0.25, 1.2, 1, 2.45, 1.4],
                    [0.75, 1.2, 1, 2.45, 1.4],
                  ],
                },
              },
            },
          },
        ],
        [
          'w345304723',
          'R',
          {
            lower: [[0.68, 1.4, 2]],
            upperWindows: [
              [0.26, 1.05, 1],
              [0.76, 1.05, 1],
            ],
            stack: 'far',
            rear: 11,
          },
        ],
        [
          'w169704334',
          'R',
          {
            lower: [
              [0.44, 1.35, 2],
              [0.8, 1.35, 2],
            ],
            upperWindows: [
              [0.3, 1.15, 1],
              [0.72, 1.15, 1],
            ],
            stack: 'both',
          },
        ],
      ],
    },
    // Plain three-storey row on the narrow pavement of Union Road.
    {
      type: 'plainRow',
      road: 'w4040778',
      edge: 2,
      floors: 3,
      wall: 'render:#cdb797',
      cover: dark,
      eaves: 10.5,
      ridge: 12,
      depth: 8.7,
      heads: [2.45, 5.6],
      tall: [1.45, 1.5],
      panes: [2, 2],
      raise: 0,
      outrigger: false,
      lintel: 'render:#cdb797',
      garden: 'paved',
      paint: '#26282a',
      stack: 'far',
      homes: [
        [
          'w151074178',
          'RLRL',
          {
            sides: gault,
            lower: [[0.66, 0.95, 1]],
            upperWindows: [
              [0.2, 0.9, 1],
              [0.7, 0.9, 1],
            ],
            each: { 3: { wall: gault, lintel: gault } },
          },
        ],
      ],
    },
    // Number 7. A square porch with an arched door between two pairs of sashes.
    {
      type: 'tallTownRow',
      road: 'w1551594091',
      edge: 5,
      wall: pale,
      cover: dark,
      roof: 'hip',
      eaves: 11.4,
      ridge: 13.2,
      depth: 9.4,
      overhang: 0.4,
      raise: 0,
      cellar: [],
      heads: [3.2, 7],
      tall: [2, 1.9],
      panes: [2, 1],
      band: pale,
      bandAt: [4.4],
      dentil: pale,
      lintel: 'gault:#d8cba4',
      arch: 'gauged',
      keys: true,
      outrigger: false,
      stack: 'both',
      garden: 'rail',
      doorStyle: 'none',
      porch: 'none',
      homes: [
        [
          'w766250276',
          'C',
          {
            lower: [
              [0.1, 1.05, 1],
              [0.28, 1.05, 1],
              [0.72, 1.05, 1],
              [0.9, 1.05, 1],
            ],
            upperWindows: [
              [0.1, 1.05, 1],
              [0.28, 1.05, 1],
              [0.5, 1.05, 1],
              [0.72, 1.05, 1],
              [0.9, 1.05, 1],
            ],
            add: [
              {
                at: [5.7, 8.9, -1.5, 0],
                wing: {
                  eaves: 4,
                  wall: pale,
                  trim: '#d9cfb4',
                  paint: '#1f3f9a',
                  walls: { front: { door: 0.5 }, left: {}, right: {} },
                },
              },
            ],
            rear: [7.4, 9, 'lean'],
          },
        ],
      ],
    },
    // Villa at the corner of Drosier Road, with a broad stack up its end wall.
    {
      type: 'gabledVilla',
      road: 'w4235417',
      edge: 0,
      wall: pale,
      lintel: pale,
      cover: 'plain:#7b5140',
      eaves: 6.4,
      ridge: 10.3,
      depth: 7.5,
      stack: 'both',
      stackWall: pale,
      stackHigh: 1.7,
      paint: '#5e3423',
      garden: 'privet',
      bay: { twin: true, wide: 2.3 },
      gables: [{ wide: 3 }],
      upperWindows: [[0.5, 1, 1]],
      homes: [['w171234469', 'C', { rear: [6.2, 8.8, 'gable'] }]],
    },
  ],
  blocks: [
    // Nine Hills Road: a long range at the back and a wing towards the street under steep slopes.
    [
      'w119881102',
      'courtFlats',
      {
        front: 11,
        paths: [
          [
            [9.7, 17.1],
            [-2.5, 17.1],
            [-2.5, -15],
          ],
        ],
        floors: 4,
        eaves: 11.7,
        ridge: 15.2,
        roof: 'hip',
        wall: buff,
        bands: [],
        lintel: buff,
        sill: brown,
        frame: brown,
        trim: '#4a3c33',
        gutter: '#e2ded2',
        cover: 'slate:#77736c',
        door: '#5b7480',
        canopy: 'slab',
        pitch: 3.1,
        sizes: { w: [1.05, 1.6, 1], W: [2.9, 1.5, 3], n: [0.7, 1.6, 1], X: [4.4, 2.8, 4] },
        usual: ['w.w'],
        bars: [
          { at: [-28.3, 23.8, 19.4, 41], roof: 'hip', eaves: 11.7, ridge: 15.2 },
          { at: [0, 17.4, 0, 15], roof: 'mansard', eaves: 9, ridge: 14.2, knee: [4.8, 1.7] },
          { at: [10.3, 15.2, 14.9, 19.7], roof: 'flat', eaves: 8.4 },
        ],
        walls: {
          11: ['w.w.w', 'w.w.w', 'w.w.w'],
          10: ['ww..w', 'ww..w', 'ww..w'],
          0: ['w.w.w', 'w.w.w', 'w.w.w'],
          8: ['W', 'W', 'D'],
          7: ['w.W.w.W.w.W.w', 'w.W.w.W.w.W.w', 'w.W.w.W.w.W.w', 'w.W.w.W.w.W.w'],
        },
      },
    ],
  ],
} satisfies StreetStudy
