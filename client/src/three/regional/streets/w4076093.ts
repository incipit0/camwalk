import { archedDoor, brown, cream, discBay, doors, histon, red, stone, white, yellow } from '../canterburyParts'
import type { StreetStudy } from '../streetStudies'

// Canterbury Street between Histon Road and Benson Street, and Histon Road from the
// public house to the cemetery: the south ends of both terraces, the tyre
// workshop and the shop on the east side.
//
// Measured: eaves, ridges, off-centre roofs, box dormers and rear wings from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen in photographs:
//   Histon Road, west side north of Canterbury Street, 9 April 2026: paint, doors,
//   blind window, chimneys, solar panels and front walls. One house is behind a tree.
//   https://www.geograph.org.uk/photo/8293023
//   Histon Road south of the tyre workshop: doors, chimneys and fences,
//   27 April 2024 and 2 August 2020.
//   https://www.geograph.org.uk/photo/7796845
//   https://www.geograph.org.uk/photo/6557353
//   Canterbury Street from Benson Street, 17 July 2024: round door heads, one white
//   house, the villa with its bay at the corner.
//   https://www.geograph.org.uk/photo/7823929
//   Canterbury Street and North Street, 9 April 2026: lower house at the end of the
//   terrace with its chimney, box dormers behind Benson Street.
//   https://www.geograph.org.uk/photo/8297862
//   The shop on Histon Road, 19 April 2008: four windows over a wide shopfront with
//   a green blind. https://www.geograph.org.uk/photo/769713
//
// Estimates: the east side of Histon Road, seen only at night (3 October 2020,
// https://www.geograph.org.uk/photo/6949972): its division into fifteen and four
// homes follows steps and chimneys in the survey, and doors and paint are chosen.
// So are the row of four opposite, all rears, and most door colours.
const row = { eaves: 5.6, ridge: 7.9, depth: 7.1, thrift: true } as const

export default {
  tarmac: true,
  homes: [
    // North side. Seven homes, the last two under a lower roof with a gable chimney.
    {
      type: 'lintelRow',
      ...archedDoor,
      eaves: 5.7,
      ridge: 8.1,
      depth: 7.6,
      garden: 'paved',
      lower: [[0.68, 0.95, 1]],
      stack: 'far',
      stackRows: 1,
      pots: 2,
      rear: [5, 5.9, 'gable'],
      homes: [
        [
          'w161768132',
          'RRRRRRR',
          {
            edge: [20, 0],
            each: {
              0: { coat: white, paint: doors[4] },
              1: { paint: doors[5] },
              2: { paint: doors[0] },
              3: { paint: doors[3] },
              4: { paint: doors[4] },
              5: { eaves: 5.3, ridge: 6.9, paint: doors[2], wall: yellow },
              6: { eaves: 5.3, ridge: 6.9, paint: doors[1], wall: yellow, stack: 'door' },
            },
          },
        ],
      ],
    },
    // Benson Street, from the corner.
    {
      type: 'stoneBayRow',
      road: 'w4076096',
      wall: brown,
      lintel: stone,
      bay: discBay,
      porch: 'none',
      eaves: 5.8,
      ridge: 8.1,
      depth: 9,
      ridgeAt: 4,
      rearEaves: 5.4,
      lower: [],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.72, 0.95, 1],
      ],
      outrigger: false,
      homes: [
        [
          'w1355669924',
          'L',
          {
            edge: 4,
            ridge: 7.7,
            paint: doors[4],
            loft: ['lights'],
            plaque: [0.46, 4.55, 0.55, 0.26],
            garden: 'beds',
            stack: 'far',
            rear: [2.6, 3.4, 'lean'],
          },
        ],
        ['w1355669922', 'R', { edge: 2, paint: doors[3], loft: ['box'], rear: 2.4 }],
        ['w1355669923', 'L', { edge: 2, paint: doors[0], loft: ['box'], rear: 2.4 }],
      ],
    },
    // Row of four on the south side, from the east.
    {
      type: 'lintelRow',
      wall: yellow,
      ...row,
      edge: 1,
      depth: 7.9,
      panes: [2, 1],
      lower: [[0.68, 1.35, 2]],
      stackRows: 1,
      pots: 4,
      outrigger: { two: 2, one: 3, eaves: 4.9, wide: 2.75 },
      yard: { deep: 11, kind: 'fence', gate: 'none' },
      homes: [
        ['w136197421', 'R', { paint: doors[1] }],
        ['w1211137535', 'L', { paint: doors[3], loft: ['light'] }],
        ['w1211137534', 'R', { paint: doors[0] }],
        ['w1211137533', 'L', { paint: doors[2], stack: 'none' }],
      ],
    },

    // Histon Road, west side from Canterbury Street to the north. The left house comes first.
    {
      type: 'lintelRow',
      road: histon,
      eaves: 5.5,
      ridge: 7.2,
      depth: 7.4,
      overhang: 0.2,
      panes: [2, 1],
      stackRows: 1,
      pots: 2,
      garden: 'wall',
      divider: 'wall',
      gardenWall: 'painted:#ebe9e2',
      heads: [2.4, 4.95],
      lower: [[0.7, 0.95, 1]],
      outrigger: { one: 3.4 },
      homes: [
        [
          'w1211137527',
          'L',
          {
            edge: 0,
            ridge: 7,
            coat: white,
            sides: white,
            doorStyle: 'none',
            lower: [[0.62, 1, 1]],
            upperWindows: [[0.62, 1, 1]],
            walls: { left: { door: 0.42, lower: [[0.72, 0.8, 1]] } },
            stack: 'none',
          },
        ],
        // Behind the evergreen in the photograph.
        [
          'w1211137526',
          'L',
          {
            edge: 0,
            coat: white,
            paint: doors[0],
            stack: 'door',
            pots: 1,
            loft: ['solar'],
            garden: 'fence',
            outrigger: { two: 4, one: 0, eaves: 4.9 },
          },
        ],
        [
          'w1211137525',
          'R',
          {
            edge: 0,
            coat: cream,
            paint: doors[1],
            stack: 'far',
            upperWindows: [
              [0.24, 0.75, 1],
              [0.74, 0.85, 1],
            ],
          },
        ],
        [
          'w1211137524',
          'L',
          { edge: 0, coat: white, porch: 'round', paint: '#b5854f', stack: 'door', pots: 4 },
        ],
        [
          'w1211137523',
          'L',
          {
            edge: 0,
            coat: cream,
            porch: 'round',
            keystone: true,
            paint: '#6f7d80',
            stack: 'door',
            pots: 1,
            upperWindows: [[0.7, 0.95, 1]],
          },
        ],
        [
          'w136197420',
          'L',
          {
            edge: 0,
            wall: brown,
            lintel: 'gault:#bd9a6c',
            arch: 'gauged',
            paint: '#7d9dc4',
            eaves: 5.7,
            ridge: 7.3,
            ridgeAt: 3.2,
            rearEaves: 5.4,
            stack: 'door',
            pots: 1,
            loft: ['light', 'solar'],
            garden: 'fence',
            lower: [[0.7, 1.05, 1]],
          },
        ],
        // The double-fronted house.
        [
          'w1211137522',
          'C',
          {
            edge: 0,
            wall: brown,
            lintel: 'gault:#94846a',
            arch: 'gauged',
            band: brown,
            bandAt: [3.1],
            bandHigh: 0.12,
            eaves: 6.1,
            ridge: 7.7,
            ridgeAt: 3,
            rearEaves: 5.5,
            porch: 'round',
            paint: '#5f78a8',
            stack: 'both',
            stackHigh: 1.7,
            heads: [2.55, 5.4],
            tall: [1.7, 1.75],
            lower: [
              [0.17, 1.05, 1],
              [0.83, 1.05, 1],
            ],
            upperWindows: [
              [0.17, 1.05, 1],
              [0.5, 1.15, 1],
              [0.83, 1.05, 1],
            ],
            garden: 'privet',
            gardenWall: brown,
            piers: 'cap',
            outrigger: false,
          },
        ],
      ],
    },
    // The five of about 1890 south of Canterbury Street, from the workshop.
    {
      type: 'redArchRow',
      road: histon,
      ...row,
      wall: yellow,
      lintel: red,
      band: red,
      dentil: red,
      cogged: 'eaves',
      lower: [[0.7, 1.45, 2]],
      upperWindows: [
        [0.17, 0.7, 1],
        [0.7, 0.95, 1],
      ],
      ridge: 8,
      stackRows: 2,
      garden: 'wall',
      divider: 'fence',
      gardenWall: 'brick:#80574a',
      outrigger: { two: 3.2, one: 1.2, eaves: 5 },
      homes: [
        ['w136196113', 'L', { edge: 0, paint: '#1f5a50', gardenWall: yellow }],
        ['w1211137532', 'R', { edge: 0, paint: doors[2] }],
        ['w1211137531', 'L', { edge: 0, paint: doors[4] }],
        ['w1211137530', 'R', { edge: 0, paint: doors[2], outrigger: { two: 1.8, one: 1.8, eaves: 5 } }],
        ['w1211137529', 'L', { edge: 0, paint: doors[4], outrigger: { two: 1.8, one: 1.8, eaves: 5 } }],
      ],
    },
    // Between the public house and the workshop.
    {
      type: 'lintelRow',
      road: histon,
      wall: yellow,
      lintel: 'painted:#e6dec6',
      eaves: 6,
      ridge: 7.6,
      depth: 7,
      panes: [2, 2],
      porch: 'round',
      heads: [2.5, 5.2],
      tall: [1.75, 1.6],
      lower: [[0.7, 1.05, 1]],
      stack: 'door',
      stackRows: 1,
      pots: 4,
      garden: 'fence',
      divider: 'fence',
      rear: 2.6,
      outrigger: { one: 3 },
      homes: [
        ['w136196110', 'L', { edge: 0, paint: doors[0], stack: 'far', pots: 2 }],
        ['w1211137495', 'R', { edge: 0, paint: doors[3], pots: 2 }],
        ['w1211137494', 'L', { edge: 0, paint: doors[1], garden: 'wall', gardenWall: yellow }],
        ['w1211137493', 'R', { edge: 0, paint: doors[4], garden: 'wall', gardenWall: yellow }],
        [
          'w1211137492',
          'L',
          {
            edge: 0,
            paint: doors[4],
            garden: 'wall',
            gardenWall: yellow,
            lower: [
              [0.55, 1.05, 1],
              [0.92, 0.8, 0],
            ],
          },
        ],
      ],
    },

    // East side, from the cemetery to the shop. Fifteen homes and four.
    {
      type: 'lintelRow',
      road: histon,
      wall: brown,
      eaves: 5.5,
      ridge: 7.4,
      depth: 6.6,
      panes: [2, 1],
      stackRows: 1,
      pots: 4,
      lower: [[0.7, 1, 1]],
      garden: 'wall',
      divider: 'wall',
      gardenWall: brown,
      outrigger: { two: 2.4, one: 2.6, eaves: 5 },
      homes: [
        [
          'w136313986',
          'LRLR',
          {
            edge: 4,
            ridge: 7,
            outrigger: false,
            rear: [4.8, 5.6, 'gable'],
            each: {
              0: { paint: doors[1] },
              1: { coat: cream, paint: doors[3] },
              2: { coat: 'painted:#e6dec6', paint: doors[0] },
              3: { paint: doors[2] },
            },
          },
        ],
        [
          'w136313985',
          'LRLRLRLRLRLRLRL',
          {
            edge: 2,
            at: [4.94, 9.88, 14.82, 19.76, 24.7, 29.1, 33.5, 37.9, 42.3, 46.6, 50.9, 55.2, 59.5, 63.8],
            each: {
              0: { paint: doors[3] },
              1: { paint: doors[0] },
              2: { coat: cream, paint: doors[1] },
              3: { coat: cream, paint: doors[2] },
              4: { paint: doors[4], loft: ['light'] },
              5: { ridge: 6.9, coat: white, paint: doors[0], outrigger: { one: 3 } },
              6: { ridge: 6.9, paint: doors[3] },
              7: { ridge: 6.9, paint: doors[1], outrigger: { two: 3, one: 1.6, eaves: 5 } },
              8: { ridge: 6.9, coat: 'painted:#e6dec6', paint: doors[5], outrigger: { one: 3.4 } },
              9: { eaves: 5.8, ridge: 7.1, paint: doors[2] },
              10: { eaves: 5.8, ridge: 7.1, paint: doors[4], loft: ['light'] },
              11: { eaves: 5.8, ridge: 7.1, coat: white, paint: doors[1] },
              12: { eaves: 5.8, ridge: 7.1, paint: doors[0], outrigger: { two: 3.4, one: 1.4, eaves: 5 } },
              13: { eaves: 5.8, ridge: 7.1, paint: doors[3] },
              14: { eaves: 5.8, ridge: 7.1, paint: doors[2], loft: ['light'] },
            },
          },
        ],
      ],
    },
    // Shop with rooms above it and a flat-roofed store as far as the back lane.
    {
      type: 'shopRow',
      road: histon,
      wall: yellow,
      eaves: 5.7,
      ridge: 7.2,
      depth: 6.4,
      ridgeAt: 2.9,
      rearEaves: 5.5,
      shop: { paint: '#e8e6df', fascia: '#1f4d3c', door: 'middle', awning: '#2c7a62' },
      paint: doors[4],
      stack: 'none',
      lintel: yellow,
      arch: 'gauged',
      roofLights: [0.35, 0.6, 0.82],
      loft: ['light'],
      upperWindows: [
        [0.12, 1.25, 2],
        [0.4, 1.05, 1],
        [0.64, 1.05, 1],
        [0.86, 1.05, 1],
      ],
      tall: [1.65, 1.25],
      rear: [
        [3.6, 5.4],
        [40, 3],
      ],
      outrigger: false,
      homes: [['w162153184', 'L', { edge: 3 }]],
    },
  ],

  blocks: [
    // The Grapes. Its sign, lamps and door are in blocks/w136196114.ts.
    [
      'w136196114',
      'store',
      {
        front: 2,
        floors: 2,
        eaves: 5.1,
        wall: 'render:#b9bdb2',
        cover: 'slate:#5c6064',
        trim: '#d7d8d0',
        gutter: '#2b2d2f',
        frame: '#6b665c',
        sill: '#d7d8d0',
        glazing: 'bars',
        bars: [
          { at: [0, 12.3, 0, 7.2], roof: 'gable', ridges: 'along', eaves: 5.1, ridge: 7.4, ridgeAt: 3.3 },
          { at: [12.2, 18.3, -0.5, 14.5], roof: 'flat', eaves: 3.1, parapet: 0.35 },
          { at: [0, 12.3, 7.1, 14.5], roof: 'flat', eaves: 2.9 },
        ],
        walls: {
          1: ['.', '.'],
          2: ['.', '.'],
          3: ['.'],
          4: ['w.w'],
        },
        usual: ['.'],
        stacks: [[0.7, 3.3, 4]],
      },
    ],
    // Tyre workshop: a long gabled hall beside a flat roof. The shaped brick front is in
    // blocks/w136196111.ts.
    [
      'w136196111',
      'store',
      {
        front: 2,
        floors: 1,
        eaves: 5.2,
        wall: 'brick:#80574a',
        cover: 'zinc:#a9aeac',
        overhang: 0,
        trim: '#7b7f7e',
        gutter: '#55595a',
        frame: '#c9c8c0',
        bars: [
          { at: [6.8, 18.6, 1, 40], roof: 'gable', ridges: 'across', eaves: 5.3, ridge: 7.6 },
          { at: [-1, 6.9, 1, 40], roof: 'flat', eaves: 5.2 },
        ],
        walls: { 2: ['.'], 4: ['..G.'], 3: ['.'], 5: ['...w.w.'], 0: ['...w.w.'] },
        sizes: { G: [3.6, 3.4, 1], w: [1.4, 1, 2] },
        garageDoor: '#6f7678',
        usual: ['.'],
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
