import type { StreetStudy } from '../streetStudies'

// West side of Hills Road between St Paul's Road and Russell Street: three tall
// houses behind front gardens and the shops south of Coronation Street.
//
// Measured: eaves, ridges, set-backs, flat roofs and the changes along each front,
// from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: the row of shops on 16 September 2013 and its south end on 5 October 2020.
// https://www.geograph.org.uk/photo/3656308 /photo/6963994
// The dark green house and the brown one at either side of Cintra House on 28 August
// 2016. https://commons.wikimedia.org/wiki/File:Cintra_House,_Hills_Road,_Cambridge.jpg
// The list entries of number 10 and number 22, both Grade II, give the windows, doors
// and ironwork. https://historicengland.org.uk/listing/the-list/list-entry/1331851
// https://historicengland.org.uk/listing/the-list/list-entry/1126199
//
// Estimates: the woodwork of single shops, the position of the doors in them, every
// back and the depth of the front gardens. The shops carry no names, because no
// source of 2025 or later shows them.
const gault = 'gault:#ab9a76',
  dim = 'gault:#94846a',
  white = 'render:#ebe8de',
  dark = 'slate:#55585d',
  iron = '#232526'

export default {
  homes: [
    // Tall houses. The ground floor stands over a basement.
    {
      type: 'tallTownRow',
      wall: dim,
      cover: dark,
      eaves: 11,
      ridge: 13,
      depth: 9.2,
      ridgeAt: 4.6,
      overhang: 0.06,
      raise: 0.55,
      heads: [3.45, 6.9],
      tall: [1.95, 2.05],
      panes: [3, 2],
      band: white,
      bandAt: [10.75],
      bandHigh: 0.24,
      bandOn: 'front',
      juliet: iron,
      outrigger: false,
      garden: 'rail',
      divider: 'rail',
      footway: 9.75,
      homes: [
        [
          'w345311240',
          'L',
          {
            edge: 1,
            porch: 'round',
            paint: '#26282a',
            bay: {
              shape: 'square',
              storeys: 1,
              wide: 2.9,
              out: 0.6,
              top: 'flat',
              lights: 3,
              at: 0.66,
              paint: '#e6e2d6',
            },
            lower: [],
            cellar: [],
            upperWindows: [
              [0.17, 0.95, 1],
              [0.5, 0.95, 1],
              [0.83, 0.95, 1],
            ],
          },
        ],
        [
          'w345311239',
          'R',
          {
            edge: 1,
            eaves: 10.3,
            ridge: 12.3,
            heads: [3.35, 6.6],
            bandAt: [10.05],
            porch: 'none',
            doorStyle: 'fan',
            paint: '#26282a',
            lintel: white,
            lower: [[0.7, 1.3, 2]],
            upperWindows: [
              [0.24, 1.2, 1],
              [0.74, 1.2, 1],
            ],
          },
        ],
        // Number 10, painted dark green, north of Cintra House.
        [
          'w169704335',
          'L',
          {
            edge: 1,
            eaves: 11.6,
            ridge: 14.6,
            depth: 10.8,
            ridgeAt: 5.4,
            coat: 'painted:#27474a',
            sides: gault,
            band: white,
            bandAt: [10.4],
            porch: 'round',
            paint: '#ebe8de',
            lintel: 'painted:#27474a',
            lower: [[0.72, 1.1, 1]],
            upperWindows: [
              [0.3, 1.05, 1],
              [0.76, 1.05, 1],
            ],
            stack: 'both',
          },
        ],
      ],
    },
    // Shops from Coronation Street. A flat brick block of the 1960s comes first.
    {
      type: 'shopRow',
      wall: gault,
      cover: dark,
      outrigger: false,
      doorStyle: 'none',
      stackHigh: 1.5,
      panes: [2, 2],
      homes: [
        [
          'w225443051',
          'R',
          {
            edge: 1,
            wall: 'brick:#8f5544',
            sides: 'brick:#8f5544',
            floors: 3,
            eaves: 9,
            ridge: 9,
            parapet: 0.2,
            depth: 10.4,
            stack: 'none',
            panes: [1, 1],
            lintel: 'brick:#8f5544',
            shop: { paint: '#5a1f22', door: 'middle', stall: 0.3 },
            upperWindows: [
              [0.14, 1.05, 1],
              [0.38, 1.05, 1],
              [0.62, 1.05, 1],
              [0.86, 1.05, 1],
            ],
            rear: 2.9,
          },
        ],
        // Shopfronts of one storey stand in front of these. The house in the middle
        // has three floors, red tiles and green joinery.
        [
          'w225443055',
          'RLRL',
          {
            edge: 5,
            at: [6.2, 12.3, 19],
            setBack: 2.6,
            depth: 10.6,
            eaves: 6.4,
            ridge: 9,
            rear: 3.2,
            shop: false,
            heads: [2.6, 5.8],
            tall: [1.65, 1.55],
            lintel: gault,
            upperWindows: [
              [0.26, 1, 1],
              [0.74, 1, 1],
            ],
            each: {
              0: {
                add: [
                  {
                    at: [0, 6.2, -2.6, 0],
                    wing: {
                      eaves: 4,
                      wall: 'board:#ddd8ca',
                      trim: '#ddd8ca',
                      walls: { front: { door: 0.82, lower: [[0.38, 3.4, 3, 2.75, 1.85]] } },
                    },
                  },
                ],
                stack: 'door',
              },
              1: {
                add: [
                  {
                    at: [0, 6.1, -2.6, 0],
                    wing: {
                      eaves: 4,
                      wall: 'board:#33493d',
                      trim: '#33493d',
                      walls: { front: { door: 0.18, lower: [[0.62, 3.4, 3, 2.75, 1.85]] } },
                    },
                  },
                ],
                stack: 'none',
              },
              2: {
                floors: 3,
                eaves: 8.8,
                ridge: 11.2,
                cover: 'plain:#8a5341',
                frame: '#3c6b56',
                heads: [2.6, 6.5],
                add: [
                  {
                    at: [0, 6.7, -2.6, 0],
                    wing: {
                      eaves: 4,
                      wall: 'board:#e4ded0',
                      trim: '#e4ded0',
                      walls: { front: { door: 0.84, lower: [[0.4, 4, 4, 2.75, 1.85]] } },
                    },
                  },
                ],
                stack: 'far',
              },
              3: {
                main: [0, 3.02],
                side: false,
                ridge: 9.1,
                add: [
                  {
                    at: [0, 3.11, -2.6, 0],
                    wing: {
                      eaves: 4,
                      wall: 'board:#7b2d28',
                      trim: '#7b2d28',
                      walls: { front: { door: 0.24, lower: [[0.68, 1.6, 2, 2.75, 1.85]] } },
                    },
                  },
                ],
                stack: 'none',
                upperWindows: [[0.5, 1, 1]],
              },
            },
          },
        ],
        // A shop which stands forward below a white bay, and a taller flat-topped front.
        [
          'w225443053',
          'RL',
          {
            edge: 1,
            at: [7],
            depth: 10.6,
            rear: 3.2,
            ridge: 9.45,
            lower: [],
            each: {
              0: {
                setBack: 2,
                eaves: 6.5,
                heads: [2.6, 5.85],
                shop: false,
                add: [
                  {
                    at: [0, 7, -2, 0],
                    wing: {
                      eaves: 3.8,
                      wall: 'board:#2b2f31',
                      trim: '#2b2f31',
                      walls: {
                        front: {
                          door: 0.5,
                          lower: [
                            [0.24, 2.4, 2, 2.7, 1.8],
                            [0.76, 2.4, 2, 2.7, 1.8],
                          ],
                        },
                      },
                    },
                  },
                ],
                patches: [[0.5, 3.1, 3.8, 6.3, white]],
                upperWindows: [[0.5, 2.5, 3]],
                panes: [1, 1],
                stack: 'far',
              },
              1: {
                rear: false,
                eaves: 6.9,
                shop: { paint: '#b4567c', door: 'left', stall: 0.35 },
                patches: [[0.5, 3, 3.6, 6.6, white]],
                upperWindows: [[0.5, 2.4, 3]],
                panes: [1, 1],
                stack: 'far',
              },
            },
          },
        ],
        // Cream and dark brick, each with a dormer. A passage runs between the two.
        [
          'w225443049',
          'RL',
          {
            edge: 1,
            at: [6.3],
            eaves: 6.2,
            ridge: 9.4,
            ridgeAt: 4.5,
            depth: 7.8,
            rear: 3.5,
            dormers: [{ at: 0.6, wide: 1.4, high: 1 }],
            each: {
              0: {
                coat: 'painted:#e3dab9',
                sides: 'painted:#e3dab9',
                frame: '#2c3f6e',
                shop: { paint: '#31456f', door: 'middle', stall: 0.5 },
                stack: 'door',
              },
              1: {
                wall: dim,
                shop: { paint: '#2b2f31', door: 'left', stall: 0.5 },
                stack: 'far',
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
