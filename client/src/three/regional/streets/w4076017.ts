import type { StreetStudy } from '../streetStudies'

// Garden Walk, north of the early villas. The change to later pairs is
// described by Cambridge City Council, 26 June 2012, p. 137.
// https://democracy.cambridge.gov.uk/documents/g712/Public%20reports%20pack%2026th-Jun-2012%2016.00%20Environment%20Scrutiny%20Committee.pdf?T=10#page=145
// OSM, 16 Dec 2026, records two storeys along the west side,
// brick and hips at w430114151, and the three-storey brick apartment
// building. EA regional height ranges are reconciled across the pairs.
// Bays, colours, gates, individual rear roof forms, lamps and poles are
// estimates. The pavement takes its surface from the two mapped paths.
const buff = 'gault:#c2ab81'
const brick = 'brick:#985e4e'
const cream = 'render:#e3dfd4'
const plain = 'plain:#5c4a40'
const brown = 'plain:#704e3d'
const lowBay = { shape: 'canted', top: 'hip', lights: 3, wide: 2.32 } as const
// Another 36 cm reaches the separate pavements w1448085389 and
// w1448310106. Past the bend the raised walk is closer to the west
// gates, with the change in alignment partway along the short terrace.
const crossing = 3.52
const west = { crossing, edge: 0, cover: plain, drive: 'front', garden: 'wall', porch: 'hood' } as const
const east = { crossing, edge: 4, cover: brown, wall: brick, drive: 'front', garden: 'wall' } as const

export default {
  tarmac: true,
  posts: [
    [0, 1, 14, 'lamp'],
    [1, 1, 11, 'pole'],
    [3, 1, 3.3, 'lamp'],
    [4, 1, 12, 'pole'],
    // The paths to the south run too close to both kerbs for posts.
  ],
  homes: [
    // From the bend down the west side. The verge opens out here
    // before the houses step towards the road opposite Michaelmas.
    {
      type: 'councilRow',
      ...west,
      wall: buff,
      eaves: 5.5,
      ridge: 7.4,
      depth: 7.95,
      homes: [
        ['w430114029', 'R', { garden: 'hedge', paving: 'gravel', flank: 'hedge', paint: '#465545' }],
        ['w161613794', 'L', { wall: cream, paving: 'block', porch: 'glazed' }],
      ],
    },
    {
      type: 'paleSemi',
      ...west,
      eaves: 5.65,
      ridge: 7.45,
      depth: 7.45,
      homes: [
        ['w430114027', 'R', { garden: 'hedge', paving: 'concrete', paint: '#3d434b' }],
        ['w161613788', 'L', { garden: 'picket', paving: 'gravel', paint: '#823c31' }],
      ],
    },
    {
      type: 'councilRow',
      ...west,
      wall: buff,
      bay: lowBay,
      eaves: 5.85,
      ridge: 7.7,
      depth: 7.55,
      homes: [
        ['w430114159', 'R', { paving: 'block', loft: ['box'], paint: '#4a5548' }],
        ['w161613806', 'L', { wall: cream, garden: 'hedge', paving: 'concrete' }],
      ],
    },
    {
      type: 'councilPlain',
      ...west,
      wall: 'render:#ded4bf',
      eaves: 5.7,
      ridge: 7.4,
      depth: 8.1,
      homes: [
        ['w430114156', 'R', { garden: 'privet', paving: 'gravel' }],
        ['w161613818', 'L', { wall: buff, paving: 'block', porch: 'glazed', paint: '#5d3832' }],
      ],
    },
    {
      type: 'paleSemi',
      ...west,
      bay: lowBay,
      eaves: 5.8,
      ridge: 7.75,
      depth: 7.7,
      homes: [
        ['w430114153', 'R', { wall: brick, garden: 'hedge', paving: 'block', paint: '#343b49', loft: ['box'] }],
        ['w161613797', 'L', { garden: 'privet', paving: 'concrete', paint: '#374a3a' }],
      ],
    },
    {
      type: 'paleSemi',
      ...west,
      wall: buff,
      cover: brown,
      eaves: 5.75,
      ridge: 7.5,
      depth: 7.8,
      rear: 2.75,
      homes: [
        ['w166588880', 'R', { garden: 'hedge', paving: 'gravel', wall: cream }],
        ['w191212692', 'L', { paving: 'block', bay: { top: 'hip' }, paint: '#554639' }],
      ],
    },
    {
      type: 'quoinedSemi',
      ...west,
      eaves: 6,
      ridge: 7.9,
      depth: 8.1,
      rear: [2.6, 3.35, 'lean'],
      homes: [
        ['w166588939', 'R', { garden: 'privet', paint: '#394e4c', loft: ['lights'] }],
        ['w191212697', 'L', { garden: 'open', paving: 'concrete', loft: ['box'] }],
      ],
    },
    // A single 17.8 m terrace outline between the pairs. The two rear
    // additions and front width suggest three homes. Count estimated.
    {
      type: 'hoodedRow',
      edge: 0,
      eaves: 5.9,
      ridge: 8,
      depth: 8,
      cover: brown,
      wall: brick,
      upper: cream,
      porch: 'hood',
      rear: 2.7,
      homes: [
        [
          'w166588850',
          'LRL',
          {
            at: [5.5, 11.65],
            each: {
              0: { crossing: 3.77, garden: 'hedge', drive: 'front', paint: '#314959' },
              1: { crossing: 3.62, garden: 'wall', drive: 'none', porch: 'glazed', upper: 'dash:#cbbb9d' },
              2: { crossing: 3.55, garden: 'open', drive: 'front', paving: 'block', paint: '#57705c' },
            },
          },
        ],
      ],
    },
    {
      type: 'quoinedSemi',
      ...west,
      crossing: 3.78,
      eaves: 6.1,
      ridge: 8.1,
      depth: 7.8,
      homes: [
        ['w166588930', 'R', { garden: 'hedge', drive: 'none', flank: 'fence', paint: '#48563d' }],
        ['w191212694', 'L', { garden: 'wall', paint: '#773c35' }],
      ],
    },
    {
      type: 'quoinedSemi',
      ...west,
      crossing: 3.74,
      eaves: 6.2,
      ridge: 8,
      depth: 7.7,
      cover: brown,
      homes: [
        ['w166588798', 'R', { garden: 'privet', paint: '#42545e' }],
        ['w191212693', 'L', { crossing: 3.66, wall: cream, quoins: false, paving: 'gravel', garden: 'hedge' }],
      ],
    },
    // East side, at the head of the bend. The small secondary
    // rectangle set back at the north end faces the loop.
    {
      type: 'councilPlain',
      ...east,
      wall: cream,
      eaves: 5.5,
      ridge: 7.3,
      depth: 8.85,
      porch: 'hood',
      homes: [
        [
          'w430114026',
          'L',
          { edge: 6, side: { eaves: 2.6, garage: true, paint: '#69716e' }, paving: 'concrete', garden: 'open' },
        ],
        [
          'w161613805',
          'R',
          { crossing: 3.43, rear: [2.6, 3.4, 'lean'], garden: 'hedge', paving: 'block', paint: '#764638' },
        ],
      ],
    },
    // Low extensions at the outer ends of successive pairs.
    {
      type: 'paleSemi',
      ...east,
      wall: cream,
      eaves: 5.4,
      ridge: 7.5,
      depth: 7.9,
      rear: 2.7,
      bay: lowBay,
      homes: [
        ['w430114158', 'L', { garden: 'hedge', paving: 'gravel', paint: '#445448' }],
        ['w161613785', 'R', { paving: 'block', wall: buff, loft: ['box'] }],
      ],
    },
    {
      type: 'hoodedRow',
      ...east,
      eaves: 5.4,
      ridge: 7.35,
      depth: 8,
      upper: cream,
      homes: [
        ['w430114155', 'L', { edge: 2, garden: 'privet', drive: 'none', paint: '#374459' }],
        ['w161613795', 'R', { paving: 'concrete', rear: [2.6, 3.55, 'lean'], porch: 'hood' }],
      ],
    },
    {
      type: 'councilRow',
      ...east,
      eaves: 5.55,
      ridge: 7.35,
      depth: 8.35,
      roof: 'hip',
      bay: lowBay,
      porch: 'hood',
      rear: 2.7,
      homes: [
        ['w430114151', 'L', { paving: 'block', paint: '#3c4546' }],
        ['w161613800', 'R', { paving: 'gravel', garden: 'hedge', flank: 'hedge', paint: '#774834' }],
      ],
    },
    // South of the flats. The measured footprint steps forward 90 cm
    // in front of a single window. Keep the door in the recessed half.
    {
      type: 'hoodedRow',
      crossing,
      edge: [8, 0],
      depth: 11.4,
      eaves: 5.65,
      ridge: 7.9,
      wall: brick,
      upper: brick,
      cover: brown,
      bay: false,
      front: [2.55, 3.3, 'hip'],
      rear: [
        [2.15, 2.7],
        [5.2, 2.5],
      ],
      garden: 'wall',
      drive: 'front',
      paving: 'gravel',
      homes: [['w166588928', 'L', { paint: '#454a42' }]],
    },
    {
      type: 'baySemi',
      ...east,
      eaves: 5.8,
      ridge: 8.05,
      depth: 8.95,
      upper: cream,
      rear: [2.6, 3.4, 'lean'],
      homes: [
        ['w191212703', 'L', { garden: 'hedge', drive: 'none', paint: '#3c504c' }],
        ['w191212698', 'R', { loft: ['box'], paving: 'block', paint: '#764136' }],
      ],
    },
    {
      type: 'baySemi',
      crossing,
      edge: 2,
      eaves: 5.8,
      ridge: 8.1,
      depth: 8.9,
      cover: plain,
      upper: cream,
      rear: 2.6,
      homes: [['w166588878', 'L', { garden: 'wall', drive: 'front', paving: 'gravel' }]],
    },
  ],
  // Michaelmas Place. The 1980s character is an estimate informed by
  // CB4 3ED, introduced in Feb 1990. https://www.checkmypostcode.uk/cb43ed
  // The 42 m west wall faces Garden Walk. A return at the north end
  // and six shallow rear projections break up the car-park side. The
  // stair windows, entrances, brick bands and glazing are estimated.
  // Service way w916405693 crosses from 30 m along edge 30 to edge 6.
  // The wide bay marked T keeps that route to the rear court open.
  blocks: [
    [
      'w161613949',
      'courtFlats',
      {
        front: 30,
        roof: 'hip',
        floors: 3,
        eaves: 7.5,
        ridge: 10.2,
        cover: 'concrete:#674f45',
        bars: [
          { at: [-0.35, 42.35, -0.12, 15.85], ridges: 'along' },
          { at: [-8.4, 6.4, 4.3, 18.1], ridges: 'across', ridge: 9.85 },
        ],
        wall: 'brick:#a4755e',
        bands: [
          [2.4, 0.12, 'brick:#824f41'],
          [4.9, 0.12, 'brick:#824f41'],
        ],
        lintel: 'brick:#784d42',
        sill: '#d9cdb9',
        trim: '#e3dbcd',
        frame: '#f0eadd',
        gutter: '#47423f',
        door: '#314942',
        canopy: 'hood',
        panel: 'board:#5c4840',
        glazing: 'top',
        walls: {
          30: ['WwnIwnWWnWInwW', 'WwnDwnWWnTDnwW'],
          31: ['sWwnw', 'sWwnw'],
          27: ['nwWwn', 'nwWwn'],
          28: ['wnw', 'wDw'],
          2: ['W'],
          6: ['W'],
          10: ['W'],
          14: ['W'],
          18: ['W'],
          22: ['W'],
          4: ['wn'],
          12: ['wn'],
          20: ['nw'],
        },
        widths: { 30: [3, 3, 3, 3.5, 3, 3, 3.5, 3.5, 3, 4, 2.5, 2.5, 2.5, 2.25] },
        sizes: { W: [1.95, 1.28, 3], w: [1.27, 1.28, 2], n: [0.78, 1.18, 1] },
      },
    ],
  ],
} satisfies StreetStudy
