import type { StreetStudy } from '../streetStudies'

// Windsor Road, between the two cycle links. No. 45 was described as
// detached on the Oxford Road corner in September 2006.
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20060928/Agenda/Item%208.1%20-%2045%20Windsor%20Road%20%28Castle%29.pdf
// White-framed bays, arched porches and tiled roofs along this road:
// https://media.onthemarket.com/properties/715870/doc_0_3.pdf (undated).
// Plans follow OSM and EA 1 m roof ranges at 60b48e4c. The hips, individual
// finishes, side drives, low garden walls and room divisions are estimates.
// The paths beside the road are mapped in their own right.
const red = 'brick:#955e4b'
const buff = 'dash:#d4c6ad'
// Join both sets of drives to the separate mapped footways, about
// 0.28 m beyond the paving at a square entrance.
const west = {
  crossing: 4.98,
  edge: 1,
  flatBacks: true,
  wall: red,
  cover: 'plain:#645047',
  porch: 'arch',
  stackWall: red,
  drive: 'side',
  garden: 'wall',
  gardenWall: red,
} as const
const east = {
  ...west,
  edge: 3,
  flatBacks: true,
  cover: 'plain:#705145',
  paving: 'block',
} as const

export default {
  tarmac: true,
  footway: 2.1,
  // Verge parking was discussed by the council on 13 December 2007.
  // https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20071213/Agenda/2007-minutes-1213AREAW.pdf#page=6
  // OSM records lighting. Grass lengths, birches and lamp positions
  // are estimated between drives, clear of the junctions.
  verges: [
    [0, -1, 48, 52],
    [0, -1, 87.25, 92, 6.1],
    [0, -1, 107, 112],
    [0, -1, 125.5, 130.5, 5.2],
    [0, 1, 32, 36.5, 5.8],
    [0, 1, 51, 55],
    [0, 1, 82.5, 87],
    [0, 1, 103, 108, 6.3],
    [0, 1, 124, 128],
  ],
  posts: [
    [0, -1, 13, 'lamp'],
    [0, -1, 50, 'lamp'],
    [0, 1, 85, 'lamp'],
    [0, -1, 109, 'lamp'],
    [0, 1, 126, 'lamp'],
  ],
  homes: [
    // North-east side. The long undivided outlines after the crossing
    // run through to lower rooms on the garden side.
    {
      type: 'detached',
      ...east,
      depth: 9.2,
      eaves: 5.85,
      ridge: 7.8,
      bay: { shape: 'bow', wide: 3.1, out: 0.68, top: 'hip' },
      homes: [
        ['w161887783', 'L', { paint: '#30414b', garden: 'privet', rear: [2.4, 3.2, 'lean'] }],
        [
          'w161887799',
          'R',
          { paint: '#59352e', garden: 'hedge', rear: 2.7, wall: 'render:#e2dfd3', paving: 'gravel' },
        ],
      ],
    },
    // The EA fit places the eave of the second half quite low. Follow
    // the taller front of its mate over the pair, keeping the deep plan.
    {
      type: 'baySemi',
      ...east,
      eaves: 5.85,
      ridge: 8.35,
      depth: 11.25,
      upper: buff,
      sides: red,
      bay: { wide: 2.75, apron: buff },
      homes: [
        ['w161887787', 'L', { paint: '#2d463a', garden: 'beds' }],
        ['w886042284', 'R', { paint: '#443536', garden: 'privet', paving: 'concrete' }],
      ],
    },
    {
      type: 'detached',
      ...east,
      eaves: 5.9,
      ridge: 7.9,
      depth: 9.2,
      homes: [
        ['w161887768', 'L', { paint: '#28324b', paving: 'concrete', garden: 'hedge' }],
        [
          'w161887771',
          'R',
          {
            edge: 5,
            paint: '#5b2f29',
            garden: 'open',
            ridge: 7.65,
            wall: 'render:#e0d8c7',
            rear: [2.65, 3.55, 'hip'],
          },
        ],
      ],
    },
    {
      type: 'tallBaySemi',
      ...east,
      quoins: false,
      eaves: 6.1,
      ridge: 8.45,
      depth: 8.9,
      bay: { wide: 2.85, apron: 'tile:#8a523d', skirt: true },
      homes: [
        ['w161887803', 'L', { paint: '#2e4b3f', garden: 'privet' }],
        [
          'w886042285',
          'R',
          { paint: '#2c3846', garden: 'open', drive: 'front', paving: 'concrete', loft: ['box'] },
        ],
      ],
    },
    {
      type: 'timberedSemi',
      ...east,
      eaves: 6.1,
      ridge: 8.4,
      depth: 9,
      gables: [{ wide: 3.1, top: 7.68, out: 0.72, wall: 'render:#eae5d7', timber: '#463833' }],
      homes: [
        ['w161887796', 'L', { paint: '#29494f', garden: 'beds', paving: 'gravel' }],
        ['w886042286', 'R', { paint: '#4a3e32', garden: 'privet' }],
      ],
    },
    {
      type: 'baySemi',
      ...east,
      upper: red,
      sides: red,
      eaves: 6,
      ridge: 8.4,
      depth: 8.8,
      homes: [
        ['w886042287', 'L', { edge: 7, paint: '#3b4855', rear: [2.55, 3.35, 'lean'], garden: 'hedge' }],
        ['w161887790', 'R', { paint: '#32403d', paving: 'concrete', garden: 'wall' }],
      ],
    },
    {
      type: 'detached',
      ...east,
      eaves: 6.15,
      ridge: 8,
      depth: 9.4,
      homes: [
        ['w161887782', 'R', { paint: '#4e3834', garden: 'privet', flank: 'hedge', wall: 'render:#e2dfce' }],
      ],
    },
    // South-west side. The turn into the path is flanked by detached houses.
    {
      type: 'detached',
      ...west,
      depth: 9.5,
      eaves: 5.8,
      ridge: 7.75,
      homes: [
        ['w161887785', 'R', { paint: '#343737', garden: 'hedge', paving: 'gravel', flank: 'fence' }],
        [
          'w161887781',
          'L',
          { edge: 3, paint: '#754536', garden: 'beds', paving: 'block', rear: [2.5, 3.4, 'lean'] },
        ],
      ],
    },
    {
      type: 'tallBaySemi',
      ...west,
      eaves: 6.15,
      ridge: 8.35,
      depth: 9,
      quoins: false,
      bay: { wide: 2.8, apron: red },
      homes: [
        ['w161887786', 'R', { paint: '#294843', garden: 'privet', paving: 'concrete' }],
        ['w886042257', 'L', { edge: 3, paint: '#27334a', paving: 'block', rear: [2.5, 3.25, 'lean'] }],
        ['w161887778', 'R', { paint: '#663638', garden: 'beds', paving: 'gravel' }],
        ['w886042258', 'L', { paint: '#47463d', garden: 'wall', paving: 'block', loft: ['box'] }],
      ],
    },
    {
      type: 'detached',
      ...west,
      depth: 9,
      eaves: 6.05,
      ridge: 7.85,
      homes: [['w161887805', 'L', { paint: '#2e4247', porch: 'glazed', paving: 'concrete', garden: 'hedge' }]],
    },
    {
      type: 'baySemi',
      ...west,
      eaves: 6.1,
      ridge: 8.25,
      depth: 8.7,
      sides: red,
      upper: buff,
      bay: { wide: 2.8, apron: buff },
      homes: [
        ['w161887773', 'R', { paint: '#2f4853', paving: 'block' }],
        ['w886042259', 'L', { paint: '#263734', garden: 'hedge', paving: 'gravel', loft: ['box'] }],
      ],
    },
    {
      type: 'tallBaySemi',
      ...west,
      eaves: 6,
      ridge: 8.2,
      depth: 8.9,
      quoins: false,
      bay: { wide: 2.85, apron: 'tile:#7f483a' },
      homes: [
        ['w161887767', 'R', { paint: '#423030', garden: 'privet', paving: 'gravel' }],
        ['w886042260', 'L', { paint: '#344d4e', paving: 'concrete', garden: 'open', drive: 'front' }],
        ['w161887788', 'R', { paint: '#333933', garden: 'hedge', paving: 'block' }],
        ['w886042261', 'L', { paint: '#6c3933', paving: 'block', porch: 'glazed' }],
      ],
    },
    {
      type: 'detached',
      ...west,
      depth: 9,
      eaves: 6,
      ridge: 7.8,
      homes: [
        [
          'w161887774',
          'L',
          {
            paint: '#354354',
            garden: 'wall',
            paving: 'gravel',
            flank: 'privet',
            walls: {
              left: {
                lower: [[0.31, 1.6, 3]],
                upper: [
                  [0.31, 1.5, 3],
                  [0.75, 0.85, 1],
                ],
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
