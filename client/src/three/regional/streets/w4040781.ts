import type { StreetStudy } from '../streetStudies'

// Coronation Street from Hills Road to George IV Street.
//
// Measured: eaves, ridges, flat roofs and the parts of each building, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: the office block at the north corner in brown brick, which the Hills Road
// suburbs study of 2012 calls uninspired, and the white building at the south
// corner, from Hills Road on 16 September 2013.
// https://www.geograph.org.uk/photo/3656308
// https://www.greatercambridgeplanning.org/media/1627/hills-road-suburbs-and-approaches-study.pdf
//
// Estimates: the elevations towards Coronation Street, the flats beside Hanover
// Court and the art block, of which no photograph was found. The shops at the south
// corner carry no names, because no source of 2025 or later shows them.
const brown = 'brick:#a98a66',
  buff = 'brick:#b39a72',
  dark = 'slate:#55585d',
  white = 'render:#e6e2d6'

export default {
  homes: [
    // Two shops at the south corner of Hills Road, with a hipped end. The range
    // behind them runs down Coronation Street to three storeys of brick.
    {
      type: 'shopRow',
      road: 'w4276099',
      wall: white,
      sides: white,
      cover: dark,
      eaves: 6.8,
      ridge: 9.2,
      depth: 8,
      roof: ['gable', 'hip'],
      stack: 'none',
      outrigger: false,
      panes: [1, 1],
      doorStyle: 'none',
      upperWindows: [
        [0.24, 0.95, 1],
        [0.76, 0.95, 1],
      ],
      homes: [
        [
          'w225443050',
          'LR',
          {
            edge: 3,
            at: [6.9],
            rear: [
              [10.5, [5.4, 8.4, 'gable']],
              [4, 4.7],
              [12, { eaves: 11.1, wall: brown }],
            ],
            each: {
              0: { shop: { paint: '#3d6b58', door: 'middle', stall: 0.5 } },
              1: { shop: { paint: '#31455c', door: 'left', stall: 0.5, round: 2.6 } },
            },
          },
        ],
      ],
    },
    // Two storeys between the flats and Hanover Court.
    {
      type: 'infill',
      wall: buff,
      cover: dark,
      thrift: true,
      eaves: 5.3,
      ridge: 7,
      depth: 6.9,
      stack: 'none',
      outrigger: false,
      garden: 'paved',
      homes: [
        [
          'w151077287',
          'L',
          {
            edge: 2,
            paint: '#31455c',
            porch: 'hood',
            lower: [[0.7, 1.3, 2]],
            upperWindows: [
              [0.25, 0.9, 1],
              [0.7, 1.2, 2],
            ],
          },
        ],
      ],
    },
  ],
  blocks: [
    // Office block. The slates of its two top storeys face Hills Road.
    [
      'w169704336',
      'cityFlats',
      {
        front: 0,
        floors: 4,
        eaves: 13.6,
        ridge: 13.6,
        parapet: 0.35,
        wall: brown,
        cover: 'slate:#5c5f64',
        frame: '#e9e6dc',
        sill: '#cfc9b9',
        lintel: brown,
        canopy: 'slab',
        slab: '#dcd8cb',
        usual: ['w'],
        sizes: { w: [1.5, 1.5, 2], n: [0.8, 1.5, 1], W: [2.3, 1.7, 3], F: [2.2, 2.3, 3] },
        bars: [
          { at: [0, 20.4, 0, 15.7], roof: 'flat', eaves: 13.6 },
          { at: [12.8, 28, 0, 15.7], roof: 'gable', ridges: 'across', eaves: 9.4, ridge: 13.7 },
        ],
        walls: {
          0: ['wwwwwwww', 'wwwwwwww', 'wwwwwwww', 'wwDwWWWW'],
          1: ['....', 'wwww', 'wwww', 'FFDF'],
          2: ['wwwwwwww'],
          3: ['www'],
        },
        plant: [
          [19.6, 13.4, 3.4, 3, 2.7],
          [8, 8, 4, 3, 1.4],
        ],
      },
    ],
    // Flats of the same estate as St George's Court across the road.
    [
      'w151077284',
      'courtFlats',
      {
        front: 3,
        eaves: 8.4,
        ridge: 10.9,
        wall: buff,
        cover: dark,
        lintel: buff,
        bands: [],
        sill: '#e4dfd2',
        gablePosts: false,
        canopy: 'slab',
        slab: '#e4dfd2',
        walls: {
          3: ['wnwwnw', 'wnDwnw'],
          1: ['wwnww'],
          0: ['w.w'],
          2: ['.w.'],
        },
        gablets: [
          [3, 0.09, 2.8, 1.9],
          [3, 0.91, 2.8, 1.9],
        ],
      },
    ],
    // The map calls it the art block of a school. No source of 2025 or later confirms that, so it
    // stays without a name or a search result. Its look is an estimate.
    [
      'w169855818',
      'councilFlats',
      {
        front: 4,
        floors: 2,
        eaves: 6.9,
        ridge: 9.4,
        wall: buff,
        cover: dark,
        frame: '#4a4d50',
        gutter: '#2f3132',
        trim: '#4a4d50',
        lintel: 'brick:#8d6351',
        bars: [
          { at: [-1.8, 13, 0, 8.4], ridge: 9.4 },
          { at: [1, 13.2, 7, 21], ridges: 'across', eaves: 4.6, ridge: 8.3 },
        ],
        sizes: { W: [2.4, 1.6, 4], F: [2.4, 2.4, 4], w: [1.2, 1.6, 2] },
        walls: {
          4: ['WWWW', 'WFDW'],
          3: ['.w.'],
          1: ['....', 'WWWW'],
          5: ['w....', 'w.WWW'],
          0: ['.w.', '.F.'],
        },
        roofLights: 3.4,
      },
    ],
  ],
} satisfies StreetStudy
