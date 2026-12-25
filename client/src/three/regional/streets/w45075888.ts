import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'
import { cream, doors, gault, pale, red, stone, victoria, white } from '../victoriaParkParts'

// Victoria Road between Garden Walk and Beaconsfield Terrace, south side, with
// the corners of Fisher Street and Holland Street and the garages of Hilda Street.
//
// The conservation area appraisal of June 2012 describes St Luke's Terrace west of
// Fisher Street (1878): two storeys of gault brick, some houses with bays, now and
// then painted brick, new windows and lost front walls, which it finds wherever
// there are shops.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Bacchanalia: 79 Victoria Road, at the corner of Holland Street, on the shop's
// own page read in December 2026 (https://winegod.co.uk/pages/our-shops).
// Photographs from inside show red window frames with small panes and a red door
// across the corner (https://indiecambridge.com/indies/bacchanalia/, uploaded in
// March 2021). The board over the window is an estimate.
//
// Measured: eaves, ridges, dormers, rear wings and the places of the tall gabled
// bays and party walls of Beaconsfield Terrace, from the Environment Agency 1 m
// height survey flown on 11 December 2019. The wings give the party walls
// of St Luke's Terrace.
//
// No photograph of these fronts was found. Shopfronts follow the use on the map and
// have no names. Windows, doors, colours, front gardens and the garage doors are
// estimates.
const hilda = 'w3994570'

/** Finishes of the older houses drawn as blocks, those of the terraces beside them. */
const old: BlockOptions = {
  wall: gault,
  cover: 'slate:#66686c',
  crest: '#5e5f62',
  gutter: '#2f3132',
  frame: '#eeece4',
  sill: '#ddd8ca',
  lintel: stone,
  glazing: 'plain',
  sizes: { w: [0.95, 1.5, 1], n: [0.7, 1.5, 1] },
  usual: ['.'],
  canopy: 'none',
}

export default {
  homes: [
    // St Luke's Terrace from Fisher Street, from the left as seen from the road.
    {
      type: 'stoneBayRow',
      road: victoria,
      eaves: 5.7,
      ridge: 7.9,
      depth: 8.2,
      wall: gault,
      lintel: stone,
      panes: [2, 1],
      bay: { paint: '#e6e1d5', base: gault },
      rear: false,
      outrigger: { two: 4.4, one: 2 },
      gardenWall: pale,
      homes: [
        [
          'w136618763',
          'RLRRL',
          {
            edge: 1,
            each: {
              0: {
                paint: doors[0],
                // Garden wall along Fisher Street, on a line 2 m high in the survey, and boards
                // between the garages of Hilda Street.
                fences: [
                  ['wall', [0, 8.3], [-3.2, 8.3]],
                  ['wall', [-3.2, 8.3], [2.4, 31.2]],
                  ['fence', [2.4, 31.2], [4.3, 31.2]],
                  ['fence', [10.1, 31.3], [15.4, 31.3]],
                  ['fence', [26.6, 31.4], [43, 31.4]],
                ],
              },
              1: { paint: doors[1], bay: false, lower: [[0.68, 1.1, 1]], coat: white },
              2: { paint: doors[2], garden: 'privet' },
              3: { paint: doors[4], garden: 'open' },
              4: { paint: doors[3] },
            },
          },
        ],
        ['w136620480', 'L', { edge: 1, paint: doors[1], outrigger: { two: 4, side: 'left' } }],
      ],
    },
    // Two shops and a taller one with a dormer.
    {
      type: 'shopRow',
      road: victoria,
      eaves: 5.7,
      ridge: 8.5,
      depth: 8.2,
      wall: gault,
      lintel: stone,
      panes: [2, 1],
      garden: 'open',
      paving: 'tarmac',
      drive: 'full',
      outrigger: false,
      homes: [
        [
          'w136620476',
          'LR',
          {
            edge: 5,
            rear: false,
            each: {
              0: {
                paint: doors[3],
                shop: { paint: '#2f3f4a', door: 'right' },
                add: [{ at: [0, 3.4, 8.2, 16.8], wing: [4.8, 5.4, 'gable'] }],
              },
              1: {
                paint: doors[2],
                shop: { paint: '#ece9e0', door: 'left' },
                add: [{ at: [1.1, 5.6, 8.2, 12.8], wing: [4.6, 5.5, 'lean'] }],
              },
            },
          },
        ],
        [
          'w136620477',
          'R',
          {
            edge: 2,
            coat: cream,
            paint: doors[0],
            shop: { paint: '#33453f', door: 'left' },
            dormers: [{ at: 0.7, wide: 2.2, lights: 2, high: 1.1, roof: 'flat' }],
            loft: ['box'],
            rear: 5.4,
          },
        ],
      ],
    },

    // From Holland Street to Fisher Street under one roof, with the wine shop first.
    {
      type: 'cornerShop',
      road: victoria,
      edge: 1,
      eaves: 5.9,
      ridge: 8.5,
      depth: 8.2,
      wall: gault,
      lintel: stone,
      panes: [2, 1],
      heads: [2.5, 5.1],
      outrigger: false,
      shop: {
        paint: '#b02a30',
        door: 'left',
        round: 3,
        stall: 0.6,
        text: 'BACCHANALIA',
        ink: '#efd48a',
      },
      // The real door stands across the corner. A splay gives the solid outline a fifth
      // corner, which the colliders of homeGround.ts cannot hold yet.
      splay: false,
      homes: [['w136615543', 'L', { paint: '#b02a30' }]],
    },
    {
      type: 'stoneBayRow',
      road: victoria,
      eaves: 5.9,
      ridge: 8.5,
      depth: 8.2,
      wall: gault,
      lintel: stone,
      panes: [2, 1],
      heads: [2.5, 5.1],
      bay: { paint: '#e6e1d5', base: gault },
      outrigger: { two: 3.6, one: 2.4 },
      gardenWall: pale,
      homes: [
        [
          'w136615537',
          'RL',
          {
            edge: 1,
            each: {
              0: {
                paint: doors[4],
                // Yards behind, closed towards Fisher Street, the club and Holland Street.
                fences: [
                  ['wall', [17.3, 16.1], [20.5, 28.4]],
                  ['fence', [20.5, 28.4], [5.9, 25]],
                  ['wall', [-4.4, 18.5], [-2, 24.9]],
                ],
              },
              1: { paint: doors[1] },
            },
          },
        ],
      ],
    },

    // Beaconsfield Terrace, from the east. Its bays stand in pairs under gables of their own.
    {
      type: 'gabledVilla',
      thrift: true,
      road: victoria,
      eaves: 5.8,
      ridge: 8.5,
      depth: 8.2,
      wall: gault,
      lintel: stone,
      band: red,
      bandAt: [3.1],
      bandHigh: 0.14,
      bandOn: 'front',
      crested: false,
      crest: '#5e5f62',
      finial: '#5e5f62',
      heads: [2.5, 5.05],
      tall: [1.7, 1.55],
      panes: [1, 1],
      doorStyle: 'panel',
      bay: { wide: 2.6, out: 0.7, paint: '#e6e1d5', base: gault, apron: stone },
      gables: [{ wide: 3, top: 8.3, wall: gault }],
      gardenWall: pale,
      divider: 'wall',
      screen: true,
      paving: 'flags',
      stackRows: 2,
      pots: 8,
      homes: [
        [
          'w176486644',
          'RRLRLRL',
          {
            edge: 15,
            at: [6.4, 12, 17.6, 23.2, 28.8, 34.4],
            rear: false,
            outrigger: { two: 4, one: 2.4 },
            each: {
              0: { paint: doors[1], gables: [{ wide: 3.8, top: 8.4, wall: gault }] },
              1: { paint: doors[0] },
              2: { paint: doors[3] },
              3: { paint: doors[2] },
              4: { paint: doors[5], coat: white },
              5: { paint: doors[4] },
              6: { paint: doors[1] },
            },
          },
        ],
        [
          'w176486643',
          'R',
          {
            edge: 3,
            paint: doors[3],
            // The end wall stands clear of Holland Street, as in the survey.
            main: [0, 4.3],
            bay: { wide: 2.3 },
            gables: [{ wide: 2.7, top: 8.3, wall: gault }],
            upperWindows: [[0.22, 0.7, 1]],
            side: false,
            rear: false,
            outrigger: false,
            add: [
              { at: [0, 3.4, 8.2, 11.8], wing: [4.9, 5.8, 'lean'] },
              { at: [0, 3.2, 11.8, 17], wing: 2.4 },
            ],
            walls: { right: { lower: [[0.3, 1, 1]], upper: [[0.3, 0.9, 1]] } },
            fences: [['wall', [2.1, 17.1], [2.1, 25.2]]],
          },
        ],
      ],
    },

    // Garages of Hilda Street.
    {
      type: 'garage',
      road: hilda,
      edge: 3,
      wall: gault,
      homes: [
        ['w1267055944', 'C'],
        ['w1267055935', 'C', { wall: 'brick:#8d6351' }],
      ],
    },
  ],
  blocks: [
    // Flats at the corner of Fisher Street, once perhaps a shop with its door in the splay.
    [
      'w136615536',
      'councilFlats',
      {
        front: 4,
        floors: 2,
        eaves: 5.9,
        ridge: 8.5,
        bars: [
          { edge: 2, deep: 8.2, more: [0, 4.5], eaves: 5.9, ridge: 8.5 },
          { edge: 4, deep: 6, more: [0, 0.6], eaves: 4.9, ridge: 6 },
        ],
        ...old,
        walls: {
          2: ['w', 'w'],
          3: ['n', 'D'],
          4: ['ww.w', 'wwdw'],
          5: ['w', '.'],
        },
        door: doors[1],
        stacks: [[1.2, 4.1, 4]],
      },
    ],
    // Low house behind the wine shop, on Holland Street.
    [
      'w136615538',
      'councilFlats',
      {
        front: 0,
        floors: 2,
        eaves: 4.9,
        ridge: 6,
        ...old,
        walls: { 0: ['w.w.w', 'w.d.w'], 2: ['.w.', 'w.w'] },
        door: doors[2],
        fences: [
          ['wall', [0, -1.25], [4, -1.25], 0.8],
          ['wall', [5.4, -1.25], [9.5, -1.25], 0.8],
        ],
      },
    ],
    [
      'w1267055942',
      'store',
      { front: 3, eaves: 2.5, wall: gault, walls: { 3: ['GGGG'] }, usual: ['.'], garageDoor: '#6d7a80' },
    ],
  ],
} satisfies StreetStudy
