import type { StreetStudy } from '../streetStudies'

// East side of Mowbray Road from the terraces to the footpath to Hulatt Road,
// about 200 to 330 m beyond the walk. It is distant scenery, so the homes drop
// their gardens and small parts. The rest of the road is in w56213864.ts.
//
// Measured: roof forms, heights, stacks, dormers and extensions, from the
// Environment Agency 1 m height survey of 2022. Its roofs stand about 1 m east
// and 4 m south of the map outlines (1.7 m south at the footpath).
// Seen in photographs: bays, windows and wall colours where a row says so.
// https://www.geograph.org.uk/photo/5693007 (February 2018, looking north)
// https://www.geograph.org.uk/photo/3296569 (January 2013, looking south)
// https://www.geograph.org.uk/photo/5348397 (April 2017, looking south)
// https://www.geograph.org.uk/photo/5170523 (October 2016, looking north)
// https://www.geograph.org.uk/photo/795552 (April 2008, looking north)
// https://www.geograph.org.uk/photo/7905589 (October 2024, looking north)
// https://www.geograph.org.uk/photo/7714534 (February 2024, looking north)
// Estimated: door colours, the rear walls and any colour noted below.
const brick = 'brick:#6f4e42'
/** The same render from the ground to the eaves, without corner bricks. */
const plain = (colour: `render:#${string}`) => ({ wall: colour, upper: colour, quoins: colour })

export default {
  homes: [
    // Long terrace, eight homes. The survey has a stack on every other party
    // wall and the bays stand in pairs below them, which gives the count. The
    // bays have small tiled roofs with dark brick above (5693007, 3296569).
    {
      type: 'hoodedRow',
      road: 'w56213864',
      edge: 2,
      eaves: 5.5,
      ridge: 8.3,
      depth: 7.7,
      wall: brick,
      sides: 'render:#d9d3c5',
      quoins: 'brick:#8f5a49',
      cover: 'concrete:#62554b',
      crest: '#5b4e45',
      stackWall: 'brick:#7d5647',
      pots: 6,
      gutter: '#4a4744',
      panels: brick,
      upperWindows: [
        [0.2, 0.9, 2],
        [0.66, 1.5, 3],
      ],
      homes: [
        [
          'w172927770',
          'LRLRLRLR',
          {
            each: {
              // The first four from the north follow the photograph of 2018.
              0: {
                upper: 'render:#cdc5b4',
                add: [{ at: [0, 3, 7.7, 13], wing: [3, 3.9] }],
              },
              1: { upper: 'render:#ebe9e3', porch: 'glazed', cover: 'concrete:#695a4e' },
              2: {
                wall: 'render:#d8cdb3',
                upper: 'render:#d8cdb3',
                sill: '#7c4a3d',
                loft: ['box', 'light'],
                cover: 'concrete:#5a5049',
                add: [{ at: [0.7, 5.5, 7.7, 11.5], wing: 3 }],
              },
              3: { upper: 'render:#ebe8e1', add: [{ at: [0.3, 5.5, 7.7, 11], wing: 3 }] },
              // The south half follows the photographs of 2013 and 2017.
              4: { upper: 'render:#dccbb6', cover: 'concrete:#66584d' },
              5: { upper: 'render:#e9e6dd', add: [{ at: [0.8, 5.5, 7.7, 11], wing: 3 }] },
              6: { upper: 'render:#c9bd84' },
              7: { upper: 'render:#d2bfa4', cover: 'concrete:#5d5149' },
            },
          },
        ],
      ],
    },

    // Two shallow rows of four. Each pair of bays stands on a part which comes
    // forward under its own hip with a stack on the party wall, and the doors
    // are in the plain wall beside it (survey, 5170523).
    {
      type: 'hoodedRow',
      road: 'w56213864',
      eaves: 5.3,
      ridge: 7.3,
      cover: 'concrete:#62554b',
      crest: '#5b4e45',
      stackWall: 'brick:#7d5647',
      gutter: '#4a4744',
      hood: '#4b433d',
      lower: [],
      upperWindows: [[0.2, 0.7, 1]],
      // The kit places bays on the main wall, so these reach through the part
      // in front of it.
      bay: { shape: 'square', wide: 2.1, top: 'hood', at: 0.81 },
      homes: [
        // North row. The outline lacks the forward parts. Its yellow south end
        // is in the photograph of 2018. The survey has a two-storey addition
        // behind that end and a long garage behind the addition.
        [
          'w172927825',
          'LRLR',
          {
            edge: 4,
            depth: 6.26,
            bay: { out: 2.2 },
            each: {
              0: {
                ...plain('render:#e4e0d5'),
                add: [
                  {
                    at: [3.7, 10.8, -1.6, 0],
                    wing: {
                      eaves: 5.3,
                      ridge: 7.6,
                      roof: 'hip',
                      walls: {
                        front: {
                          upper: [
                            [0.27, 0.95, 2],
                            [0.73, 0.95, 2],
                          ],
                        },
                      },
                    },
                  },
                ],
              },
              1: { ...plain('render:#e4e0d5') },
              2: {
                ...plain('render:#cdbf7e'),
                add: [
                  {
                    at: [3.7, 10.8, -1.6, 0],
                    wing: {
                      eaves: 5.3,
                      ridge: 7.6,
                      roof: 'hip',
                      walls: {
                        front: {
                          upper: [
                            [0.27, 0.95, 2],
                            [0.73, 0.95, 2],
                          ],
                        },
                      },
                    },
                  },
                ],
              },
              3: {
                ...plain('render:#cdbf7e'),
                rear: [
                  [2.4, [5.2, 6.4, 'hip']],
                  [9, [2.7, 3.3, 'gable']],
                ],
              },
            },
          },
        ],
        // South row, whose outline shows both forward parts.
        [
          'w177306020',
          'LRLR',
          {
            edge: [6, 0],
            depth: 5.9,
            at: [7.5, 14.8, 21.5],
            bay: { out: 2.5 },
            front: {
              eaves: 5.3,
              ridge: 7.7,
              roof: 'hip',
              walls: { front: { upper: [[0.5, 0.95, 2]] } },
            },
            each: {
              0: { ...plain('render:#e7e5de'), add: [{ at: [3.6, 7.2, 5.9, 9.4], wing: 2.9 }] },
              1: { ...plain('render:#dcd6c8'), add: [{ at: [0.3, 6, 5.9, 8.9], wing: 2.9 }] },
              2: { ...plain('render:#d3ccbc') },
              3: { ...plain('render:#cdc6b5') },
            },
          },
        ],
      ],
    },

    // Three hipped pairs of about 1930 with one stack each. The bays meet at
    // the party wall under flat dark hoods, and each home has two narrow
    // casements upstairs (5170523, 7905589).
    {
      type: 'paleSemi',
      road: 'w56213864',
      edge: 2,
      eaves: 5.5,
      ridge: 8.4,
      depth: 8.1,
      cover: 'concrete:#64554b',
      crest: '#5f4f45',
      gutter: '#c9c5ba',
      hood: '#45474a',
      bay: { top: 'hood', wide: 2.2 },
      upperWindows: [
        [0.24, 0.75, 1],
        [0.68, 0.9, 2],
      ],
      homes: [
        ['w172927753', 'L', { wall: 'render:#e8e7e1', stackWall: 'gault:#b3a07c' }],
        // Buff pebbledash. The survey has something 2.3 m high along its south
        // side, where the photograph of 2016 shows a side garage.
        [
          'w172927787',
          'R',
          {
            wall: 'dash:#b3a07c',
            stackWall: 'gault:#b3a07c',
            add: [{ at: [5.75, 7.8, 0.5, 6.8], wing: { eaves: 2.4, garage: true } }],
          },
        ],
        // Both cream in the photograph of 2008.
        [
          'w172927733',
          'L',
          {
            ridge: 8.2,
            depth: 7.7,
            wall: 'render:#e2dbc6',
            add: [{ at: [0.3, 5.2, 7.7, 11.6], wing: [2.8, 3.4] }],
          },
        ],
        // The loft box with its brown side is in the photograph of 2024.
        [
          'w172927768',
          'R',
          {
            ridge: 8.2,
            depth: 7.7,
            wall: 'render:#e6e0cf',
            loft: ['box'],
            add: [
              { at: [0.3, 5.9, 7.7, 13], wing: 3.1 },
              { at: [5.95, 7.4, 1, 7.7], wing: 2.9 },
            ],
          },
        ],
        ['w172927731', 'L', { depth: 7.4, wall: 'dash:#cdbd94' }],
        ['w172927723', 'R', { depth: 7.4, wall: 'render:#efeeea' }],
      ],
    },

    // Rendered house with plain gables and a timber hood near the middle
    // (7905589, 7714534). The addition beside its south gable is in the second
    // photograph and in the survey. Its ridge height is read from the picture.
    {
      type: 'cottage',
      road: 'w56213864',
      edge: 2,
      eaves: 5.4,
      ridge: 8.3,
      depth: 8.7,
      wall: 'render:#e6decb',
      cover: 'concrete:#67594c',
      crest: '#5f5146',
      gutter: '#e3e0d8',
      porch: 'gable',
      hood: 'plain:#6b5a4a',
      door: 5.3,
      doorStyle: 'plank',
      paint: '#7a5236',
      stack: 'none',
      lower: [
        [0.15, 1, 2],
        [0.82, 1.3, 3],
      ],
      upperWindows: [
        [0.15, 1, 2],
        [0.5, 1, 2],
        [0.85, 1.3, 3],
      ],
      homes: [
        [
          'w172927778',
          'C',
          {
            walls: { right: { lower: [[0.17, 0.6, 1]] } },
            add: [
              {
                at: [11.4, 13.4, 3.4, 8.7],
                wing: {
                  eaves: 5.3,
                  ridge: 7.2,
                  roof: 'gable',
                  walls: { front: { upper: [[0.5, 0.8, 2]] }, right: {} },
                },
              },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
