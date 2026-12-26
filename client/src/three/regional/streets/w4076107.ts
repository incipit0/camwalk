import type { StreetStudy } from '../streetStudies'

// Lingholme Close. The southern terrace and the lower homes across the
// green follow the different EA 1 m roof profiles at 60b48e4c. A plan
// and rear photograph of No. 28 give the three-storey type, brick below
// render, boards under the windows, enclosed porch and integral garage.
// https://media.onthemarket.com/properties/9909032/1337934419/document-0.pdf
// The detached townhouse also has three storeys and its own drive:
// https://rah.co.uk/property/lingholme-close-cambridge-2/
// Both brochures undated. EPC age bands chiefly 1967–75:
// https://checkmypostcode.uk/cb43hw
// Door positions, garage colours, individual finishes, height of the
// detached house and the gardens either side of the paths are estimates.
const warm = 'brick:#976449'
const cream = 'render:#e6e3d8'
const dark = 'board:#634a3d'
const tiles = 'concrete:#564e49'
const buff = 'gault:#b89b72'

export default {
  tarmac: true,
  homes: [
    // Detached, with a ground-floor living room in place of a garage.
    {
      type: 'garageTown',
      edge: 1,
      depth: 8.2,
      eaves: 8.05,
      ridge: 9.1,
      wall: warm,
      upper: cream,
      panels: dark,
      cover: tiles,
      porch: 'glazed',
      garden: 'beds',
      lower: [[0.68, 2.15, 3]],
      drive: 'front',
      paving: 'block',
      flatBacks: true,
      homes: [['w126946672', 'L', { paint: '#334546' }]],
    },
    // Five garages and porches front the close along the longer leg.
    {
      type: 'garageTown',
      edge: 1,
      depth: 8.3,
      eaves: 8.2,
      ridge: 9.2,
      wall: warm,
      upper: cream,
      panels: dark,
      cover: tiles,
      porch: 'glazed',
      garden: 'open',
      drive: 'front',
      paving: 'concrete',
      flatBacks: true,
      lower: [[0.68, 2.45, 0]],
      upperWindows: [
        [0.21, 1.4, 2],
        [0.67, 2.85, 4],
      ],
      homes: [
        ['w430114084', 'L', { paint: '#473734', garden: 'beds' }],
        ['w430114079', 'L', { paint: '#3e484c', paving: 'block' }],
        ['w430114078', 'L', { crossing: 3.92, paint: '#6c4b3a', panels: 'board:#795848' }],
        ['w430114075', 'L', { crossing: 3.89, paint: '#3b4c45', paving: 'block' }],
        ['w126946655', 'L', { crossing: 4.02, paint: '#55544d', garden: 'beds' }],
      ],
    },
    // The lower rows opposite step past one another by about two metres.
    // The panels and broad windows carry on at the new level.
    {
      type: 'lowSemi',
      crossing: 3.99,
      edge: 3,
      depth: 7.05,
      eaves: 4.95,
      ridge: 6.5,
      wall: buff,
      cover: tiles,
      panels: 'board:#ded9cd',
      porch: 'canopy',
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      heads: [2.15, 4.52],
      tall: [1.28, 1.12],
      flatBacks: true,
      homes: [
        ['w885693267', 'L', { paint: '#334b51', garden: 'beds', flank: 'hedge' }],
        ['w885693268', 'R', { paint: '#693d38', panels: dark }],
        ['w885693269', 'L', { paint: '#42443c', garden: 'hedge' }],
        ['w885693264', 'R', { paint: '#3e5249', garden: 'beds' }],
        ['w885693265', 'L', { paint: '#344252', porch: 'glazed' }],
        ['w885693266', 'R', { crossing: 3.88, paint: '#6f4233', panels: dark }],
        ['w885693270', 'L', { paint: '#3d3e3b', garden: 'beds' }],
      ],
    },
    // The upper run is reached via the transverse asphalt footway, with
    // backs to the grass path. The TL4060 1 m surface (EA 2022
    // composite) has one continuous high ridge along all five plans.
    // Keep the doors recessed beside the projecting ground-floor rooms.
    // Extend the paths to w126289973, further where it turns at the end.
    {
      type: 'steppedRow',
      crossing: 0.76,
      edge: 1,
      road: 'w126289973',
      depth: 7.95,
      eaves: 5.5,
      ridge: 6.55,
      wall: warm,
      cover: tiles,
      panels: 'board:#e2dfd6',
      porch: 'hood',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w885693263', 'R', { edge: 3, paint: '#6d3e33', rear: [2.45, 3, 'lean'] }],
        [
          'w885693262',
          'L',
          {
            setBack: 2.2,
            paint: '#434c50',
            garden: 'open',
            lower: [],
            add: [
              { at: [2.92, 6.37, -2.16, 0], wing: [2.64, 3.12, 'lean'] },
              { at: [0.09, 6.32, 7.95, 10.39], wing: [2.68, 3.18, 'lean'] },
            ],
          },
        ],
        ['w885693261', 'R', { paint: '#314844', garden: 'open' }],
        [
          'w885693260',
          'R',
          { edge: [1, 3], paint: '#3c4041', front: [2.6, 3.05, 'lean'], lower: [[0.35, 1.2, 2]] },
        ],
        [
          'w885693259',
          'L',
          {
            crossing: 0.02,
            edge: [3, 5],
            paint: '#684332',
            front: [2.6, 3.05, 'lean'],
            rear: 2.6,
            lower: [[0.35, 1.15, 2]],
          },
        ],
      ],
    },
  ],
  // The garage row faces the mapped access off the western turning head.
  blocks: [
    [
      'w185133390',
      'store',
      { front: 0, wall: buff, garageDoor: '#dad8cf', walls: { 0: ['GGGGGGG'] }, cover: 'felt:#555a5b' },
    ],
  ],
} satisfies StreetStudy
