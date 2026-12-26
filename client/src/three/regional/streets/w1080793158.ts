import type { StreetStudy } from '../streetStudies'

// East Akeman and the west side of Stretten Avenue. Akeman pair materials
// after the c.1930 example in fig 31, https://capturingcambridge.org/wp-content/uploads/2021/06/1315CCR100AMC217AnneCooper7.pdf#page=12
// OSM at 60b48e4c gives the hip and plaster at the Darwin corner, gabled
// brick at w136869003. EA 1 m ranges reconciled across each pair. Upper
// lights, porch and gate positions, finishes and individual gardens inferred.
//
// At the kink opposite Darwin Drive the old 3.9 / 8.7 m profile predates
// the replacement. Gables, dormers and layout follow §§2.2–4 and 8.9 of
// https://democracy.cambridge.gov.uk/documents/s46525/190261FUL%20-%20Report.pdf (2019)
// and the two buildings and uses were confirmed in March 2023, see
// https://www.ip-cambridge.co.uk/news/new-council-homes-named-in-honour-of-former-cambridge-mayor/
// Six upper maisonettes above the three shops and community centre.
// OSM 16 Dec 2026 puts the centre (n8923299536) at the eastern end.
// The second block has four flats each side of the floor slab. Heights,
// opening sizes, roof lights and position of the stairs are estimates.

const buff = 'gault:#bdac89'
const clay = 'plain:#58493f'
const pale = 'render:#e6e1d6'
const brick = 'brick:#9c6954'
const green = '#3f574d'
const blue = '#324960'
const mews = 'gault:#b59978'
const yellow = 'board:#edbe48'
const iron = '#3f4648'

export default {
  tarmac: true,
  posts: [[2, -1, 30, 'lamp']],
  homes: [
    // East corner pair canted to face into the junction. The long face
    // of each half at right angles to it is the return. The path at
    // each end crosses a different width of verge to w126946611.
    {
      type: 'councilPlain',
      edge: 3,
      eaves: 5.7,
      ridge: 7.9,
      wall: pale,
      cover: clay,
      depth: 7.7,
      roof: 'hip',
      stackWall: buff,
      porch: 'hood',
      garden: 'hedge',
      paving: 'flags',
      plot: 5,
      homes: [
        [
          'w136869007',
          'LR',
          {
            each: {
              0: { paint: blue, crossing: 2.07 },
              1: { garden: 'wall', paint: '#6f302b', crossing: 1.1 },
            },
          },
        ],
      ],
    },
    // Two pairs with a kitchen wing astride each party wall.
    // Lap the last few centimetres onto the parallel footway, easing
    // out at the east end where it turns toward Stretten.
    {
      type: 'postWarSemi',
      edge: 7,
      crossing: 4.33,
      depth: 7.5,
      wall: buff,
      cover: clay,
      stackWall: buff,
      stackBand: 'brick:#95694e',
      pots: 4,
      porch: 'hood',
      gutter: '#373534',
      garden: 'hedge',
      drive: 'none',
      rear: [2.55, 3.35, 'lean'],
      homes: [
        [
          'w136869010',
          'LR',
          {
            eaves: 5.8,
            ridge: 7.9,
            each: { 0: { garden: 'wall', paint: '#8e3d32' }, 1: { wall: pale, drive: 'front', paint: green } },
          },
        ],
        [
          'w136869003',
          'LR',
          {
            eaves: 5.9,
            ridge: 8.1,
            each: {
              0: { garden: 'picket', paint: blue },
              1: { paint: '#ecece4', paving: 'flags', crossing: 4.12 },
            },
          },
        ],
      ],
    },
    // South side, outward doors. Keep the eaves together at the turn.
    {
      type: 'councilPlain',
      edge: 3,
      crossing: 4.3,
      eaves: 5.4,
      ridge: 7.2,
      depth: 7.8,
      wall: buff,
      cover: clay,
      stackWall: buff,
      porch: 'hood',
      garden: 'hedge',
      paving: 'flags',
      rear: [2.55, 3.35, 'lean'],
      homes: [
        ['w136859286', 'R', { paint: green, drive: 'front', paving: 'concrete', crossing: 3.97 }],
        ['w430114150', 'L', { paint: '#e0ded5', garden: 'picket' }],
        ['w136859289', 'R', { eaves: 5.8, ridge: 7.85, paint: '#6f3033', garden: 'wall' }],
        ['w430114154', 'L', { eaves: 5.8, ridge: 7.85, paint: blue, wall: pale, loft: ['light'] }],
        ['w136859293', 'R', { edge: 5, eaves: 5.75, ridge: 7.75, paint: green, drive: 'front' }],
        ['w430114157', 'L', { eaves: 5.75, ridge: 7.75, paint: '#ece9d9', porch: 'lean', garden: 'fence' }],
      ],
    },
    {
      type: 'councilPlain',
      road: 'w4076011',
      edge: 3,
      eaves: 5.65,
      ridge: 7.65,
      depth: 7.45,
      roof: 'gable',
      wall: buff,
      cover: clay,
      stackWall: buff,
      porch: 'hood',
      garden: 'hedge',
      paving: 'concrete',
      rear: [2.6, 3.4, 'lean'],
      plot: 6,
      // The two walks meet the splayed footway on either side of
      // the join between w128363752 and w1443813994.
      homes: [
        ['w136859292', 'R', { edge: 1, paint: blue, crossing: 3.3 }],
        ['w1458489373', 'L', { paint: green, wall: pale, garden: 'picket', crossing: 3.19 }],
      ],
    },
    // The first three west-side pairs on Stretten south of the bend.
    {
      type: 'councilRow',
      road: 'w4076011',
      crossing: 4.97,
      edge: 0,
      depth: 7.4,
      wall: buff,
      stackWall: buff,
      cover: 'concrete:#594941',
      garden: 'hedge',
      drive: 'none',
      porch: 'hood',
      paving: 'flags',
      eaves: 5.5,
      ridge: 7.5,
      homes: [
        ['w169347593', 'R', { paint: green, drive: 'front', crossing: 5.1 }],
        ['w175583602', 'L', { paint: '#84372e', garden: 'wall' }],
        ['w175583593', 'R', { eaves: 5.4, ridge: 7.4, wall: pale, paint: '#aaa79e', garden: 'picket' }],
        ['w169347583', 'L', { eaves: 5.4, ridge: 7.4, paint: blue, wall: brick, drive: 'front' }],
        ['w175583591', 'R', { ridge: 7.65, paint: '#eeeeec', garden: 'privet' }],
        ['w169347587', 'L', { ridge: 7.65, paint: green, garden: 'open', drive: 'full', paving: 'gravel' }],
      ],
    },
  ],
  blocks: [
    [
      'w964691958',
      'cityFlats',
      {
        front: 1,
        floors: 2,
        ground: 3.55,
        eaves: 6.45,
        ridge: 10.65,
        roof: 'gable',
        ridges: 'along',
        parapet: 0,
        wall: mews,
        cover: 'plain:#594b45',
        trim: iron,
        gutter: iron,
        frame: iron,
        overhang: 0.18,
        dormers: [5.95, 1.8, 1.35],
        dormerWall: 'zinc:#595958',
        roofLights: 6,
        // Both rooms open on the rear patio. See places/akemanForecourt
        // for the shared level paving on both sides of this block.
        paths: false,
        canopy: 'none',
        door: '#dbc04a',
        balcony: [1.18],
        rail: iron,
        walls: {
          0: ['.nw.', 'w.s.', 'Xw.X'],
          1: ['WnWnWnWnWnWn', 'XXXDXXDXDXDX'],
          2: ['.wn.', '.ws.', 'Xg.n'],
          3: ['BAABAA', 'XXwXDD'],
        },
        sizes: { D: [2.12, 2.4, 2], W: [2.4, 1.7, 3], n: [0.95, 1.5, 1] },
        clad: { 1: ['............', 'yyyyy.......'] },
        finishes: { y: yellow },
        bands: [[3.23, 0.2, 'brick:#96785b']],
      },
    ],
    [
      'w964691959',
      'cityFlats',
      {
        front: 1,
        floors: 2,
        eaves: 5.85,
        ridge: 8.2,
        roof: 'gable',
        ridges: 'along',
        parapet: 0,
        wall: mews,
        cover: 'plain:#5b4d47',
        frame: iron,
        gutter: iron,
        overhang: 0.2,
        door: '#ddb752',
        // Gate to the west. Turn across the court beyond the deck posts.
        mitrePaths: true,
        paths: [
          [
            [5.58, 0],
            [5.58, -2.8],
            [36.2, -2.8],
          ],
          [
            [13.03, 0],
            [13.03, -2.8],
          ],
          [
            [20.48, 0],
            [20.48, -2.8],
          ],
          [
            [27.92, 0],
            [27.92, -2.8],
          ],
        ],
        pitch: 3.1,
        canopy: 'slab',
        slab: '#646363',
        rail: '#434a48',
        balcony: [1.1],
        walls: {
          0: ['sn', 'sw'],
          1: ['sAwAwAwAs', 'sdwdwdwdw'],
          2: ['.w.', 'ns.'],
          3: ['BwBwBwBw', 'FwFwFwFw'],
        },
      },
    ],
  ],
} satisfies StreetStudy
